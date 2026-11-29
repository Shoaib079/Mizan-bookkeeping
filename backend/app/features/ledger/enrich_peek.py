"""Peek-only enrichment for a single journal entry (account labels + related note)."""

from __future__ import annotations

import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.chart_of_accounts.models import Account
from app.core.ledger.models import JournalEntrySource
from app.features.expenses.models import ExpenseEntry
from app.features.ledger.schema import JournalEntryOut


def _account_labels(
    session: Session, account_ids: list[uuid.UUID]
) -> dict[uuid.UUID, str]:
    if not account_ids:
        return {}
    rows = session.scalars(select(Account).where(Account.id.in_(account_ids))).all()
    return {row.id: f"{row.code} · {row.name_en}" for row in rows}


def _expense_related_note(
    session: Session, journal_entry_id: uuid.UUID
) -> tuple[str | None, str | None]:
    expense = session.scalar(
        select(ExpenseEntry).where(ExpenseEntry.journal_entry_id == journal_entry_id)
    )
    if expense is None:
        return None, None
    note = (expense.notes or "").strip() or None
    if note is None:
        return None, None
    return note, "Notes"


def enrich_journal_entry_peek(session: Session, out: JournalEntryOut) -> None:
    """Mutate a single JournalEntryOut for the transaction peek surface."""
    labels = _account_labels(session, [line.account_id for line in out.lines])
    for line in out.lines:
        line.account_label = labels.get(line.account_id)

    if out.source == JournalEntrySource.EXPENSE_ENTRY:
        note, label = _expense_related_note(session, out.id)
        out.related_note = note
        out.related_note_label = label
