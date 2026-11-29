"""Add employees.monthly_salary_minor — saved default for Pay salary prefill."""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "099_employee_monthly_salary"
down_revision: Union[str, None] = "098_statement_bounce_pairs"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "employees",
        sa.Column("monthly_salary_minor", sa.Integer(), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("employees", "monthly_salary_minor")
