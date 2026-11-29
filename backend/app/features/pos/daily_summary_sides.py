"""Same-day cash vs card side rules for POS daily summaries (Decisions §9).

One posted cash side and one posted card side may coexist for a business day.
A second post of the same side is blocked; a missing opposite side is a warning.
"""

from __future__ import annotations

import uuid
from dataclasses import dataclass
from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import entity_context
from app.features.pos.models import PosDailySummary, PosDailySummaryStatus


class PosDailySummarySideConflictError(Exception):
    """Raised when cash or card for this day is already posted."""


@dataclass(frozen=True, slots=True)
class PostedDaySides:
    cash_kurus: int
    card_kurus: int


def format_summary_date_tr(summary_date: date) -> str:
    return summary_date.strftime("%d.%m")


def duplicate_side_message(summary_date: date, *, side: str) -> str:
    """Product copy for a true same-side duplicate (matches historical 'already exists')."""
    label = "Cash sales" if side == "cash" else "Card sales"
    return f"{label} for {format_summary_date_tr(summary_date)} already exist"


def missing_side_warnings(
    *,
    day_cash_kurus: int,
    day_card_kurus: int,
) -> list[str]:
    """Warn when only one of cash/card is on the books for the day — never blocks."""
    warnings: list[str] = []
    if day_cash_kurus > 0 and day_card_kurus == 0:
        warnings.append("No card sales recorded for this day yet")
    if day_card_kurus > 0 and day_cash_kurus == 0:
        warnings.append("No cash sales recorded for this day yet")
    return warnings


def _effective_cash(row: PosDailySummary) -> int:
    if row.confirmed_cash_kurus is not None:
        return int(row.confirmed_cash_kurus)
    return int(row.cash_kurus)


def _effective_card(row: PosDailySummary) -> int:
    if row.confirmed_card_kurus is not None:
        return int(row.confirmed_card_kurus)
    return int(row.card_kurus)


def posted_day_sides(
    session: Session,
    entity_id: uuid.UUID,
    summary_date: date,
    *,
    exclude_id: uuid.UUID | None = None,
) -> PostedDaySides:
    """Sum posted cash/card amounts for a business day (excluding one summary)."""
    with entity_context(session, entity_id):
        query = select(PosDailySummary).where(
            PosDailySummary.summary_date == summary_date,
            PosDailySummary.status == PosDailySummaryStatus.POSTED.value,
        )
        if exclude_id is not None:
            query = query.where(PosDailySummary.id != exclude_id)
        rows = list(session.scalars(query))
    cash = sum(_effective_cash(row) for row in rows)
    card = sum(_effective_card(row) for row in rows)
    return PostedDaySides(cash_kurus=cash, card_kurus=card)


def assert_sales_sides_available(
    session: Session,
    entity_id: uuid.UUID,
    sales_date: date,
    *,
    cash_kurus: int,
    card_kurus: int,
    exclude_id: uuid.UUID | None = None,
) -> PostedDaySides:
    """Block when the requested side(s) already have a posted amount for the day."""
    existing = posted_day_sides(
        session, entity_id, sales_date, exclude_id=exclude_id
    )
    if cash_kurus > 0 and existing.cash_kurus > 0:
        raise PosDailySummarySideConflictError(
            duplicate_side_message(sales_date, side="cash")
        )
    if card_kurus > 0 and existing.card_kurus > 0:
        raise PosDailySummarySideConflictError(
            duplicate_side_message(sales_date, side="card")
        )
    return existing


def day_warnings_after_post(
    existing: PostedDaySides,
    *,
    cash_kurus: int,
    card_kurus: int,
) -> list[str]:
    """Warnings for the day after this post lands."""
    return missing_side_warnings(
        day_cash_kurus=existing.cash_kurus + cash_kurus,
        day_card_kurus=existing.card_kurus + card_kurus,
    )
