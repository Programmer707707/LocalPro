"""add cities table and city_id columns

Revision ID: 9c3f0a8f5b7a
Revises: 85b8e3dc1b75
Create Date: 2026-04-05
"""

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = "9c3f0a8f5b7a"
down_revision = "85b8e3dc1b75"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "cities",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name_hu", sa.String(length=120), nullable=False),
        sa.Column("name_en", sa.String(length=120), nullable=False),
        sa.Column("country_code", sa.String(length=2), nullable=False, server_default="HU"),
        sa.Column("place_id", sa.String(length=200), nullable=True, unique=True),
    )
    op.create_index(op.f("ix_cities_id"), "cities", ["id"], unique=False)
    op.create_index(op.f("ix_cities_name_hu"), "cities", ["name_hu"], unique=False)
    op.create_index(op.f("ix_cities_name_en"), "cities", ["name_en"], unique=False)

    op.add_column("customer_profiles", sa.Column("city_id", sa.Integer(), nullable=True))
    op.create_index(op.f("ix_customer_profiles_city_id"), "customer_profiles", ["city_id"], unique=False)
    op.create_foreign_key("fk_customer_profiles_city_id", "customer_profiles", "cities", ["city_id"], ["id"])

    op.add_column("professional_profiles", sa.Column("city_id", sa.Integer(), nullable=True))
    op.create_index(op.f("ix_professional_profiles_city_id"), "professional_profiles", ["city_id"], unique=False)
    op.create_foreign_key("fk_professional_profiles_city_id", "professional_profiles", "cities", ["city_id"], ["id"])


def downgrade() -> None:
    op.drop_constraint("fk_professional_profiles_city_id", "professional_profiles", type_="foreignkey")
    op.drop_index(op.f("ix_professional_profiles_city_id"), table_name="professional_profiles")
    op.drop_column("professional_profiles", "city_id")

    op.drop_constraint("fk_customer_profiles_city_id", "customer_profiles", type_="foreignkey")
    op.drop_index(op.f("ix_customer_profiles_city_id"), table_name="customer_profiles")
    op.drop_column("customer_profiles", "city_id")

    op.drop_index(op.f("ix_cities_name_en"), table_name="cities")
    op.drop_index(op.f("ix_cities_name_hu"), table_name="cities")
    op.drop_index(op.f("ix_cities_id"), table_name="cities")
    op.drop_table("cities")
