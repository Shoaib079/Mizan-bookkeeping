"""GET /ledger/entries/{id} — peek payload for the transaction drawer."""

from __future__ import annotations

import uuid
from datetime import date

from sqlalchemy import select

from app.core.chart_of_accounts.default_chart import (
    ACCOUNTS_PAYABLE_CODE,
    GENERAL_EXPENSE_CODE,
)
from app.core.chart_of_accounts.models import Account
from app.core.chart_of_accounts.seed import seed_default_chart
from app.core.chart_of_accounts.types import AccountNormalBalance
from app.core.ledger.models import JournalEntrySource
from app.core.ledger.posting import PostingLine, prepare_journal_entry
from app.db.session import entity_context
from app.features.banking import service as banking_service
from app.features.banking.schema import MoneyAccountCreate, MoneyAccountKind
from app.features.expenses.schema import ExpenseCreate
from app.features.expenses.service import create_expense

ACTOR_ID = uuid.UUID("00000000-0000-4000-8000-000000000001")


def _post_manual(db_session, entity_id):
    with entity_context(db_session, entity_id):
        accounts = {a.code: a.id for a in db_session.scalars(select(Account))}
        entry = prepare_journal_entry(
            db_session,
            entity_id,
            date(2026, 7, 15),
            "Peek fixture note",
            [
                PostingLine(
                    account_id=accounts[GENERAL_EXPENSE_CODE],
                    amount_kurus=10_000,
                    side=AccountNormalBalance.DEBIT,
                ),
                PostingLine(
                    account_id=accounts[ACCOUNTS_PAYABLE_CODE],
                    amount_kurus=10_000,
                    side=AccountNormalBalance.CREDIT,
                ),
            ],
            actor_id=ACTOR_ID,
            source=JournalEntrySource.MANUAL,
        )
        entry_id = entry.id
        db_session.commit()
        return entry_id


def test_get_journal_entry_returns_lines_with_account_labels(
    client, db_session, restaurant_a
):
    seed_default_chart(db_session, restaurant_a.id)
    entry_id = _post_manual(db_session, restaurant_a.id)

    response = client.get(
        f"/entities/{restaurant_a.id}/ledger/entries/by-id/{entry_id}",
    )
    assert response.status_code == 200, response.text
    body = response.json()
    assert body["id"] == str(entry_id)
    assert body["description"] == "Peek fixture note"
    assert len(body["lines"]) == 2
    assert all(line.get("account_label") for line in body["lines"])
    assert " · " in body["lines"][0]["account_label"]
    assert body["related_note"] is None


def test_get_journal_entry_includes_expense_notes(client, db_session, restaurant_a):
    seed_default_chart(db_session, restaurant_a.id)
    drawer = banking_service.create_money_account(
        db_session,
        restaurant_a.id,
        MoneyAccountCreate(account_kind=MoneyAccountKind.CASH, name="Peek Drawer"),
    )
    with entity_context(db_session, restaurant_a.id):
        accounts = {a.code: a.id for a in db_session.scalars(select(Account))}

    created = create_expense(
        db_session,
        restaurant_a.id,
        ExpenseCreate(
            expense_date=date(2026, 7, 16),
            amount_kurus=5_000,
            expense_account_id=accounts[GENERAL_EXPENSE_CODE],
            money_account_id=drawer.id,
            description="Taxi to market",
            notes="Receipt in drawer — paid cash",
            actor_id=ACTOR_ID,
            has_source_document=False,
        ),
    )
    assert created.journal_entry_id is not None

    response = client.get(
        f"/entities/{restaurant_a.id}/ledger/entries/by-id/{created.journal_entry_id}",
    )
    assert response.status_code == 200, response.text
    body = response.json()
    assert body["related_note"] == "Receipt in drawer — paid cash"
    assert body["related_note_label"] == "Notes"


def test_get_journal_entry_404(client, restaurant_a):
    missing = uuid.uuid4()
    response = client.get(
        f"/entities/{restaurant_a.id}/ledger/entries/by-id/{missing}",
    )
    assert response.status_code == 404
