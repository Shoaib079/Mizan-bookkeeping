"""Attribute apply-advance amounts to open pay periods (FIFO).

Auto-settle used to post SALARY_PAYMENT / ADVANCE_APPLIED with no period tags.
Pay salary then showed month remaining > 0 after the books were already
settled — owner saw 12k still due when Salary owed was 0.
"""

from __future__ import annotations

import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.staff.ledger import period_accrued_minor, period_paid_minor
from app.core.staff.models import StaffLedgerEntry
from app.core.staff.types import StaffMovementType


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
            StaffLedgerEntry.movement_type == StaffMovementType.SALARY_ACCRUED,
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
        paid = period_paid_minor(
            session, employee_id, period_year=year, period_month=month
        )
        remaining = max(0, accrued - paid)
        if remaining > 0:
            remainders.append((year, month, remaining))
    remainders.sort(key=lambda row: (row[0], row[1]))
    return remainders


def allocate_apply_across_periods(
    session: Session,
    employee_id: uuid.UUID,
    apply_minor: int,
) -> list[tuple[int | None, int | None, int]]:
    """Split apply_minor into (period_year, period_month, amount) slices.

    Period-tagged first (FIFO). Leftover (extra-days / unperiodized owed) keeps
    null period so remaining_accrual still clears without inventing a month.
    """
    if apply_minor <= 0:
        return []
    left = apply_minor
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
