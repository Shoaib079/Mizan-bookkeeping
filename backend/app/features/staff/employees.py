"""Employee master CRUD + saved monthly salary (Decisions §16)."""

from __future__ import annotations

import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.listing import ListParams, fetch_paginated, text_search_filter
from app.db.session import entity_context, require_entity_context
from app.features.entities import service as entity_service
from app.features.staff.models import Employee
from app.features.staff.schema import EmployeeCreate, EmployeeUpdate


def set_monthly_salary(
    session: Session,
    entity_id: uuid.UUID,
    employee_id: uuid.UUID,
    monthly_salary_minor: int,
) -> None:
    """Remember the employee's default monthly salary (pay-currency minor units)."""
    if monthly_salary_minor <= 0:
        return
    with entity_context(session, entity_id):
        employee = session.get(Employee, employee_id)
        if employee is None:
            return
        employee.monthly_salary_minor = monthly_salary_minor
        session.commit()


def resolve_period_salary_target(
    *,
    period_salary_minor: int | None,
    accrued: int,
    monthly_salary_minor: int | None,
) -> int:
    """Prefer typed override, then accrued period amount, then saved monthly default."""
    if period_salary_minor is not None:
        return period_salary_minor
    if accrued > 0:
        return accrued
    return monthly_salary_minor or 0


def create_employee(
    session: Session, entity_id: uuid.UUID, payload: EmployeeCreate
) -> Employee:
    if entity_service.get_entity(session, entity_id) is None:
        raise LookupError("Entity not found")

    with entity_context(session, entity_id):
        employee = Employee(
            name=payload.name,
            pay_currency=payload.pay_currency,
            monthly_salary_minor=payload.monthly_salary_minor,
            notes=payload.notes,
        )
        session.add(employee)
        session.commit()
        session.refresh(employee)
        return employee


def list_employees(
    session: Session,
    entity_id: uuid.UUID,
    *,
    include_inactive: bool = False,
    q: str | None = None,
    list_params: ListParams | None = None,
) -> tuple[list[Employee], int]:
    if entity_service.get_entity(session, entity_id) is None:
        raise LookupError("Entity not found")

    params = list_params or ListParams()
    with entity_context(session, entity_id):
        require_entity_context()
        filters = []
        if not include_inactive:
            filters.append(Employee.is_active.is_(True))
        search = text_search_filter(q, Employee.name)
        if search is not None:
            filters.append(search)
        stmt = (
            select(Employee)
            .where(*filters)
            .order_by(Employee.is_active.desc(), Employee.name)
        )
        return fetch_paginated(session, stmt, params)


def get_employee(
    session: Session, entity_id: uuid.UUID, employee_id: uuid.UUID
) -> Employee:
    if entity_service.get_entity(session, entity_id) is None:
        raise LookupError("Entity not found")

    with entity_context(session, entity_id):
        employee = session.get(Employee, employee_id)
        if employee is None:
            raise LookupError("Employee not found")
        return employee


def update_employee(
    session: Session,
    entity_id: uuid.UUID,
    employee_id: uuid.UUID,
    payload: EmployeeUpdate,
) -> Employee:
    if entity_service.get_entity(session, entity_id) is None:
        raise LookupError("Entity not found")

    with entity_context(session, entity_id):
        employee = session.get(Employee, employee_id)
        if employee is None:
            raise LookupError("Employee not found")

        if payload.name is not None:
            employee.name = payload.name
        if payload.notes is not None:
            employee.notes = payload.notes
        if payload.is_active is not None:
            employee.is_active = payload.is_active
        if payload.monthly_salary_minor is not None:
            employee.monthly_salary_minor = payload.monthly_salary_minor

        session.commit()
        session.refresh(employee)
        return employee
