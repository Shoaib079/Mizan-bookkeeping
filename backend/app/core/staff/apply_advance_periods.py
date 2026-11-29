"""Attribute salary settlements to open pay periods (FIFO).

Used by apply-advance and by cash/partner-funded period payments so
period_paid / month remaining match total owed after a multi-month clear.
"""

from __future__ import annotations

import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.staff.ledger import period_accrued_minor, period_paid_minor
from app.core.staff.models import StaffLedgerEntry
from app.core.staff.types import StaffMovementType


def _period_extra_days_accrued_minor(
    session: Session, employee_id: uuid.UUID, *, period_year: int, period_month: int
) -> int:
    from app.core.ledger.subledger_display import load_journals_for_rows
    from app.core.staff.ledger_effective import effective_amount_minor

    rows = session.scalars(
        select(StaffLedgerEntry).where(
            StaffLedgerEntry.employee_id == employee_id,
            StaffLedgerEntry.movement_type == StaffMovementType.EXTRA_DAYS_ACCRUED,
            StaffLedgerEntry.period_year == period_year,
            StaffLedgerEntry.period_month == period_month,
        )
    ).all()
    if not rows:
        return 0
    journals = load_journals_for_rows(session, [r.journal_entry_id for r in rows])
    return sum(effective_amount_minor(session, row, journals=journals) for row in rows)


def open_period_remainders(
    session: Session, employee_id: uuid.UUID
) -> list[tuple[int, int, int]]:
    """Oldest-first (year, month, remaining_minor) for periods with unpaid accrual."""
    pairs = session.execute(
        select(
            StaffLedgerEntry.period_year,
            StaffLedgerEntry.period_month,
        )
        .where(
            StaffLedgerEntry.employee_id == employee_id,
            StaffLedgerEntry.movement_type.in_(
                (
                    StaffMovementType.SALARY_ACCRUED,
                    StaffMovementType.EXTRA_DAYS_ACCRUED,
                )
            ),
            StaffLedgerEntry.period_year.is_not(None),
            StaffLedgerEntry.period_month.is_not(None),
        )
        .distinct()
    ).all()
    remainders: list[tuple[int, int, int]] = []
    for year, month in pairs:
        assert year is not None and month is not None
        accrued = period_accrued_minor(
            session, employee_id, period_year=year, period_month=month
        )
        extra = _period_extra_days_accrued_minor(
            session, employee_id, period_year=year, period_month=month
        )
        paid = period_paid_minor(
            session, employee_id, period_year=year, period_month=month
        )
        remaining = max(0, accrued + extra - paid)
        if remaining > 0:
            remainders.append((year, month, remaining))
    remainders.sort(key=lambda row: (row[0], row[1]))
    return remainders


def allocate_settlement_across_periods(
    session: Session,
    employee_id: uuid.UUID,
    amount_minor: int,
) -> list[tuple[int | None, int | None, int]]:
    """Split amount_minor into (period_year, period_month, amount) slices.

    Period-tagged first (FIFO). Leftover (extra-days / unperiodized owed) keeps
    null period so remaining_accrual still clears without inventing a month.
    """
    if amount_minor <= 0:
        return []
    left = amount_minor
    slices: list[tuple[int | None, int | None, int]] = []
    for year, month, remaining in open_period_remainders(session, employee_id):
        if left <= 0:
            break
        take = min(left, remaining)
        if take <= 0:
            continue
        slices.append((year, month, take))
        left -= take
    if left > 0:
        slices.append((None, None, left))
    return slices


# Back-compat name used by apply-advance.
allocate_apply_across_periods = allocate_settlement_across_periods
