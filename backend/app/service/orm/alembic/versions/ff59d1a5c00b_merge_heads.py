"""merge heads

Revision ID: ff59d1a5c00b
Revises: 60ff5c7274c2, fb01e3831dc5
Create Date: 2024-07-05 15:46:51.948535

"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision: str = "ff59d1a5c00b"
down_revision: Union[str, None] = ("60ff5c7274c2", "fb01e3831dc5")
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
