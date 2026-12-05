"""crear_tabla_rutas

Revision ID: 13d9a0e7864a
Revises: 3fe0e0098a99
Create Date: 2026-12-04 13:53:45.610111

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '13d9a0e7864a'
down_revision: Union[str, Sequence[str], None] = '3fe0e0098a99'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table(
        'rutas',
        sa.Column('id', sa.String(length=36), nullable=False),
        sa.Column(
            'numero',
            sa.Integer(),
            sa.Identity(always=False, start=1, increment=1),
            nullable=False,
        ),
        sa.Column('nombre', sa.String(length=100), nullable=False),
        sa.Column('descripcion', sa.String(length=500), nullable=True),
        sa.Column('tipo_servicio', sa.String(length=50), nullable=False),
        sa.Column(
            'estado',
            sa.String(length=20),
            server_default=sa.text("'activa'"),
            nullable=False,
        ),
        sa.Column(
            'created_at',
            sa.DateTime(timezone=True),
            server_default=sa.text('now()'),
            nullable=False,
        ),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.CheckConstraint(
            "estado IN ('activa', 'suspendida')",
            name='ck_rutas_estado_valido',
        ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('numero', name='uq_rutas_numero'),
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_table('rutas')
