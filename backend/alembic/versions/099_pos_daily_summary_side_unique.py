"""Replace one-summary-per-day unique with per-side (cash / card) uniques.

Owner product ask: cash-only and card-only may both post for the same day;
a second post of the same side remains blocked.
"""

from typing import Sequence, Union

from alembic import op

revision: str = "099_pos_daily_summary_side_unique"
down_revision: Union[str, None] = "098_statement_bounce_pairs"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.drop_index(
        "uq_pos_daily_summaries_entity_date_posted",
        table_name="pos_daily_summaries",
    )
    op.execute(
        """
        CREATE UNIQUE INDEX uq_pos_daily_summaries_entity_date_posted_cash
        ON pos_daily_summaries (entity_id, summary_date)
        WHERE status = 'posted'
          AND COALESCE(confirmed_cash_kurus, cash_kurus) > 0
        """
    )
    op.execute(
        """
        CREATE UNIQUE INDEX uq_pos_daily_summaries_entity_date_posted_card
        ON pos_daily_summaries (entity_id, summary_date)
        WHERE status = 'posted'
          AND COALESCE(confirmed_card_kurus, card_kurus) > 0
        """
    )


def downgrade() -> None:
    op.drop_index(
        "uq_pos_daily_summaries_entity_date_posted_cash",
        table_name="pos_daily_summaries",
    )
    op.drop_index(
        "uq_pos_daily_summaries_entity_date_posted_card",
        table_name="pos_daily_summaries",
    )
    op.execute(
        """
        CREATE UNIQUE INDEX uq_pos_daily_summaries_entity_date_posted
        ON pos_daily_summaries (entity_id, summary_date)
        WHERE status = 'posted'
        """
    )
