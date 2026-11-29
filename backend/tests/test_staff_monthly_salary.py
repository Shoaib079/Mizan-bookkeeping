"""Saved monthly salary — Pay salary prefill + remember on post (Decisions §16)."""

from __future__ import annotations

from datetime import date

from app.db.session import entity_context
from app.features.staff.models import Employee
from app.features.staff import service as staff_service
from app.features.staff.schema import EmployeeCreate, EmployeeUpdate, StaffPaymentCreate

from tests.test_staff import ACTOR_ID, staff_setup  # noqa: F401


def test_salary_period_status_prefills_saved_monthly(db_session, staff_setup) -> None:
    entity_id = staff_setup["entity_id"]
    employee_id = staff_setup["employee_id"]

    with entity_context(db_session, entity_id):
        employee = db_session.get(Employee, employee_id)
        assert employee is not None
        employee.monthly_salary_minor = 1_500_000
        db_session.commit()

    status = staff_service.get_salary_period_status(
        db_session,
        entity_id,
        employee_id,
        period_year=2026,
        period_month=11,
    )
    assert status.period_salary_minor == 1_500_000
    assert status.period_paid_minor == 0


def test_salary_period_status_empty_without_saved(db_session, staff_setup) -> None:
    entity_id = staff_setup["entity_id"]
    employee_id = staff_setup["employee_id"]

    status = staff_service.get_salary_period_status(
        db_session,
        entity_id,
        employee_id,
        period_year=2026,
        period_month=11,
    )
    assert status.period_salary_minor == 0


def test_record_payment_updates_saved_monthly(db_session, staff_setup) -> None:
    entity_id = staff_setup["entity_id"]
    employee_id = staff_setup["employee_id"]
    drawer = staff_setup["drawer"]

    staff_service.record_payment(
        db_session,
        entity_id,
        employee_id,
        StaffPaymentCreate(
            payment_date=date(2026, 11, 28),
            amount_minor=500_000,
            description="November salary part",
            actor_id=ACTOR_ID,
            payment_account_id=drawer.gl_account_id,
            period_year=2026,
            period_month=11,
            period_salary_minor=1_800_000,
        ),
    )

    with entity_context(db_session, entity_id):
        employee = db_session.get(Employee, employee_id)
        assert employee is not None
        assert employee.monthly_salary_minor == 1_800_000


def test_create_and_update_employee_monthly_salary(db_session, staff_setup) -> None:
    entity_id = staff_setup["entity_id"]

    created = staff_service.create_employee(
        db_session,
        entity_id,
        EmployeeCreate(name="Ayse", monthly_salary_minor=2_000_000),
    )
    assert created.monthly_salary_minor == 2_000_000

    updated = staff_service.update_employee(
        db_session,
        entity_id,
        created.id,
        EmployeeUpdate(monthly_salary_minor=2_200_000),
    )
    assert updated.monthly_salary_minor == 2_200_000


def test_partner_funded_payment_updates_saved_monthly(
    db_session, staff_setup
) -> None:
    from app.features.partners.models import Partner
    from app.features.staff.partner_funded_http import record_partner_funded_payment
    from app.features.staff.partner_funded_schema import PartnerFundedSalaryCreate

    entity_id = staff_setup["entity_id"]
    employee_id = staff_setup["employee_id"]
    with entity_context(db_session, entity_id):
        partner = Partner(name="Fronting Partner")
        db_session.add(partner)
        db_session.commit()
        db_session.refresh(partner)

    record_partner_funded_payment(
        db_session,
        entity_id,
        employee_id,
        PartnerFundedSalaryCreate(
            payment_date=date(2026, 11, 28),
            amount_minor=400_000,
            period_year=2026,
            period_month=11,
            period_salary_minor=1_650_000,
            partner_id=partner.id,
            description="Partner-funded Nov",
            actor_id=ACTOR_ID,
        ),
    )
    with entity_context(db_session, entity_id):
        employee = db_session.get(Employee, employee_id)
        assert employee is not None
        assert employee.monthly_salary_minor == 1_650_000


def test_api_employee_read_includes_monthly_salary(client, staff_setup, db_session) -> None:
    entity_id = staff_setup["entity_id"]
    employee_id = staff_setup["employee_id"]

    with entity_context(db_session, entity_id):
        employee = db_session.get(Employee, employee_id)
        assert employee is not None
        employee.monthly_salary_minor = 1_250_000
        db_session.commit()

    resp = client.get(f"/entities/{entity_id}/staff/employees/{employee_id}")
    assert resp.status_code == 200
    assert resp.json()["monthly_salary_minor"] == 1_250_000

    listed = client.get(f"/entities/{entity_id}/staff/employees")
    assert listed.status_code == 200
    match = next(row for row in listed.json()["items"] if row["id"] == str(employee_id))
    assert match["monthly_salary_minor"] == 1_250_000

    status = client.get(
        f"/entities/{entity_id}/staff/employees/{employee_id}/salary-periods/2026/12"
    )
    assert status.status_code == 200
    assert status.json()["period_salary_minor"] == 1_250_000
