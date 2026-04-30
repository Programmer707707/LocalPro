"""add purpose to otp_codes

Revision ID: 4d7f9f8d1c2b
Revises: 85b8e3dc1b75
Create Date: 2026-04-16 17:45:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "4d7f9f8d1c2b"
down_revision: Union[str, Sequence[str], None] = "9c3f0a8f5b7a"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


otp_purpose = sa.Enum("register", "password_reset", name="otp_purpose")


def upgrade() -> None:
    """Upgrade schema."""
    otp_purpose.create(op.get_bind(), checkfirst=True)
    op.add_column(
        "otp_codes",
        sa.Column(
            "purpose",
            otp_purpose,
            nullable=False,
            server_default="register",
        ),
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_column("otp_codes", "purpose")
    otp_purpose.drop(op.get_bind(), checkfirst=True)
