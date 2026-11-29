"""Cash period payment stamps settlement across open months (FIFO)."""

from __future__ import annotations

from datetime import date

from app.core.staff import posting as staff_posting
from app.core.staff import ledger as staff_ledger
from app.db.session import entity_context

from tests.test_staff import ACTOR_ID, staff_setup  # noqa: F401
from tests.test_staff_apply_advance import _accrue


def test_period_payment_fifo_clears_older_month_first(db_session, staff_setup) -> None:
    entity_id = staff_setup["entity_id"]
    employee_id = staff_setup["employee_id"]
    drawer = staff_setup["drawer"]

    _accrue(db_session, entity_id, employee_id, 1_000_000, 2026, 9)
    _accrue(db_session, entity_id, employee_id, 500_000, 2026, 10)

    staff_posting.post_period_salary_payment(
        db_session,
        entity_id,
        employee_id,
        payment_date=date(2026, 10, 31),
        cash_minor=1_200_000,
        period_year=2026,
        period_month=10,
        period_salary_minor=500_000,
        description="October pay clearing prior too",
        actor_id=ACTOR_ID,
        payment_account_id=drawer.gl_account_id,
    )

    with entity_context(db_session, entity_id):
        assert staff_ledger.remaining_accrual_minor(db_session, employee_id) == 300_000
        assert staff_ledger.period_paid_minor(
            db_session, employee_id, period_year=2026, period_month=9
        ) == 1_000_000
        assert staff_ledger.period_remaining_minor(
            db_session,
            employee_id,
            period_year=2026,
            period_month=9,
            period_salary_minor=1_000_000,
        ) == 0
        assert staff_ledger.period_paid_minor(
            db_session, employee_id, period_year=2026, period_month=10
        ) == 200_000
        assert staff_ledger.period_remaining_minor(
            db_session,
            employee_id,
            period_year=2026,
            period_month=10,
            period_salary_minor=500_000,
        ) == 300_000
