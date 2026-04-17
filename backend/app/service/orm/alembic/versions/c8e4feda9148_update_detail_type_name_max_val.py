"""update_detail_type_name_max_val

Revision ID: c8e4feda9148
Revises: eb76fecb86cc
Create Date: 2025-10-17 12:19:55.969633

"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision: str = "c8e4feda9148"
down_revision: Union[str, None] = "eb76fecb86cc"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.alter_column(
        "detail_type",
        "name",
        existing_type=sa.String(length=60),
        type_=sa.VARCHAR(length=128),
        existing_nullable=False,
    )


def downgrade() -> None:
    op.alter_column(
        "detail_type",
        "name",
        existing_type=ssa.VARCHAR(length=128),
        type_=sa.String(length=60),
        existing_nullable=False,
    )
