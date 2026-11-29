"""Failed replies must not stick to an Idempotency-Key."""

from __future__ import annotations

from app.core.idempotency.service import (
    is_successful_idempotency_status,
    store_record,
)


def test_only_2xx_count_as_cacheable_success() -> None:
    assert is_successful_idempotency_status(200)
    assert is_successful_idempotency_status(201)
    assert is_successful_idempotency_status(204)
    assert not is_successful_idempotency_status(400)
    assert not is_successful_idempotency_status(422)
    assert not is_successful_idempotency_status(500)


def test_store_record_skips_client_errors(db_session) -> None:
    assert (
        store_record(
            db_session,
            scope_user_id="user-1",
            method="POST",
            path="/entities/x/expenses",
            idempotency_key="11111111-1111-4111-8111-111111111111",
            status_code=422,
            response_body={"detail": "bad"},
        )
        is None
    )
