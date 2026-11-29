"""Manual create + correct intake for POS daily summaries (Decisions §9)."""

from __future__ import annotations

import uuid
from datetime import date

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.adapters.ocr_ai.pos_summary import math_valid
from app.core.pos.daily_summary_posting import PosDailySummaryPostError
from app.db.session import entity_context
from app.features.pos.daily_summary_sides import (
    PosDailySummarySideConflictError,
    assert_sales_sides_available,
    day_warnings_after_post,
    format_summary_date_tr,
    posted_day_sides,
)
from app.features.pos.models import PosDailySummary, PosDailySummaryStatus
from app.features.pos.schema import (
    ConfirmPosDailySummaryRequest,
    CorrectPosDailySummaryRequest,
    PosDailySummaryRead,
)


def _duplicate_date_review_reason(summary_date: date) -> str:
    return f"A summary for {format_summary_date_tr(summary_date)} already exists"


def _integrity_is_side_unique(exc: IntegrityError) -> bool:
    msg = str(exc.orig)
    return (
        "uq_pos_daily_summaries_entity_date_posted_cash" in msg
        or "uq_pos_daily_summaries_entity_date_posted_card" in msg
        or "uq_pos_daily_summaries_entity_date_posted" in msg
    )


def create_manual_daily_sales(
    session: Session,
    entity_id: uuid.UUID,
    payload,
) -> PosDailySummaryRead:
    """Typed cash + card daily sales without a POS photo — posts via shared confirm path."""
    from app.features.pos import daily_summary_service as intake
    from app.features.pos.schema import ManualDailySalesRequest

    if not isinstance(payload, ManualDailySalesRequest):
        payload = ManualDailySalesRequest.model_validate(payload)

    intake._require_entity(session, entity_id)

    if payload.cash_kurus == 0 and payload.card_kurus == 0:
        raise intake.PosDailySummaryConfirmError(
            "at least one of cash or card must be positive"
        )

    total_kurus = payload.cash_kurus + payload.card_kurus

    try:
        assert_sales_sides_available(
            session,
            entity_id,
            payload.sales_date,
            cash_kurus=payload.cash_kurus,
            card_kurus=payload.card_kurus,
        )
    except PosDailySummarySideConflictError as exc:
        raise intake.PosDailySummaryConfirmError(str(exc)) from exc

    fingerprint = f"manual:{uuid.uuid4()}"
    with entity_context(session, entity_id):
        summary = PosDailySummary(
            status=PosDailySummaryStatus.DRAFT,
            file_fingerprint=fingerprint,
            summary_date=payload.sales_date,
            cash_kurus=payload.cash_kurus,
            card_kurus=payload.card_kurus,
            total_kurus=total_kurus,
            z_report_kurus=payload.z_report_kurus,
            extraction_payload={"source": "manual_daily_sales"},
            review_reason=None,
            money_account_id=payload.money_account_id,
        )
        session.add(summary)
        session.commit()
        session.refresh(summary)

    confirm_payload = ConfirmPosDailySummaryRequest(
        money_account_id=payload.money_account_id,
        actor_id=payload.actor_id,
        cash_kurus=payload.cash_kurus,
        card_kurus=payload.card_kurus,
        summary_date=payload.sales_date,
        description=payload.description or "Manual daily sales",
        z_report_kurus=payload.z_report_kurus,
    )
    return intake.confirm_pos_daily_summary_intake(
        session, entity_id, summary.id, confirm_payload
    )


def assert_sales_date_available(
    session: Session,
    entity_id: uuid.UUID,
    sales_date: date,
    *,
    cash_kurus: int | None = None,
    card_kurus: int | None = None,
) -> None:
    """Raise if the requested cash/card side(s) are already posted for this date."""
    from app.features.pos import daily_summary_service as intake

    if cash_kurus is None and card_kurus is None:
        existing = posted_day_sides(session, entity_id, sales_date)
        if existing.cash_kurus > 0 or existing.card_kurus > 0:
            raise intake.PosDailySummaryConfirmError(
                _duplicate_date_review_reason(sales_date)
            )
        return
    try:
        assert_sales_sides_available(
            session,
            entity_id,
            sales_date,
            cash_kurus=cash_kurus or 0,
            card_kurus=card_kurus or 0,
        )
    except PosDailySummarySideConflictError as exc:
        raise intake.PosDailySummaryConfirmError(str(exc)) from exc


def correct_pos_daily_summary_intake(
    session: Session,
    entity_id: uuid.UUID,
    summary_id: uuid.UUID,
    payload: CorrectPosDailySummaryRequest,
) -> PosDailySummaryRead:
    """Correct a posted daily summary — void linked JEs and repost with new figures."""
    from app.core.ledger.correction import (
        PosDailySummaryCorrectionError,
        correct_pos_daily_summary,
    )
    from app.features.pos import daily_summary_service as intake

    intake._require_entity(session, entity_id)
    summary = intake._get_summary_row(session, entity_id, summary_id)
    status = PosDailySummaryStatus(summary.status)

    if status != PosDailySummaryStatus.POSTED:
        raise intake.PosDailySummaryImmutableError(
            f"Summary status {status.value!r} cannot be corrected"
        )

    sales_date = payload.summary_date or summary.summary_date or date.today()
    cash_kurus = (
        payload.cash_kurus
        if payload.cash_kurus is not None
        else summary.confirmed_cash_kurus or summary.cash_kurus
    )
    card_kurus = (
        payload.card_kurus
        if payload.card_kurus is not None
        else summary.confirmed_card_kurus or summary.card_kurus
    )

    try:
        existing_sides = assert_sales_sides_available(
            session,
            entity_id,
            sales_date,
            cash_kurus=cash_kurus,
            card_kurus=card_kurus,
            exclude_id=summary.id,
        )
    except PosDailySummarySideConflictError as exc:
        raise intake.PosDailySummaryConfirmError(str(exc)) from exc

    effective_total = cash_kurus + card_kurus
    if not math_valid(cash_kurus, card_kurus, effective_total):
        raise intake.PosDailySummaryConfirmError(
            "cash + card must equal total — provide consistent amounts"
        )

    z_report_kurus, z_review = intake._resolve_z_report(
        session, entity_id, summary, payload, card_kurus
    )
    if isinstance(z_review, intake._NeedsReview):
        raise intake.PosDailySummaryConfirmError(z_review.reason)

    description = payload.description or "POS daily summary"

    try:
        result = correct_pos_daily_summary(
            session,
            entity_id,
            summary,
            money_account_id=payload.money_account_id,
            cash_kurus=cash_kurus,
            card_kurus=card_kurus,
            summary_date=sales_date,
            actor_id=payload.actor_id,
            description=description,
            z_report_kurus=z_report_kurus,
            reason=payload.reason,
            void_date=payload.void_date,
            period_unlock_reason=payload.period_unlock_reason,
        )
    except PosDailySummaryCorrectionError as exc:
        raise intake.PosDailySummaryImmutableError(str(exc)) from exc
    except PosDailySummaryPostError as exc:
        raise intake.PosDailySummaryConfirmError(str(exc)) from exc
    except IntegrityError as exc:
        session.rollback()
        if _integrity_is_side_unique(exc):
            raise intake.PosDailySummaryConfirmError(
                _duplicate_date_review_reason(sales_date)
            ) from exc
        raise

    return intake._to_read(
        result.summary,
        warnings=day_warnings_after_post(
            existing_sides, cash_kurus=cash_kurus, card_kurus=card_kurus
        ),
    )
