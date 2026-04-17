"""Merge heads d2470a3f47b6 and ee260f21d1de

Revision ID: 104b9ba10508
Revises: d2470a3f47b6, ee260f21d1de
Create Date: 2025-03-25 13:56:56.051938

"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision: str = "104b9ba10508"
down_revision: Union[str, None] = ("d2470a3f47b6", "ee260f21d1de")
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
