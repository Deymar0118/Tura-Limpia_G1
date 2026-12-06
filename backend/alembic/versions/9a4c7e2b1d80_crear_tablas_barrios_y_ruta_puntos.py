"""crear tablas barrios y ruta_puntos

Revision ID: 9a4c7e2b1d80
Revises: 13d9a0e7864a
Create Date: 2026-12-05 13:26:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '9a4c7e2b1d80'
down_revision: Union[str, Sequence[str], None] = '13d9a0e7864a'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table(
        'barrios',
        sa.Column('id', sa.String(length=36), nullable=False),
        sa.Column('nombre', sa.String(length=100), nullable=False),
        sa.Column('descripcion', sa.String(length=300), nullable=True),
        sa.Column('comuna', sa.String(length=50), nullable=True),
        sa.Column('latitud_centro', sa.Float(), nullable=True),
        sa.Column('longitud_centro', sa.Float(), nullable=True),
        sa.Column(
            'is_active',
            sa.Boolean(),
            server_default=sa.true(),
            nullable=False,
        ),
        sa.Column(
            'created_at',
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.CheckConstraint(
            'latitud_centro IS NULL OR (latitud_centro >= -90 AND latitud_centro <= 90)',
            name='ck_barrios_latitud_valida',
        ),
        sa.CheckConstraint(
            'longitud_centro IS NULL OR (longitud_centro >= -180 AND longitud_centro <= 180)',
            name='ck_barrios_longitud_valida',
        ),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index(op.f('ix_barrios_comuna'), 'barrios', ['comuna'], unique=False)
    op.create_index(op.f('ix_barrios_nombre'), 'barrios', ['nombre'], unique=True)

    op.create_table(
        'ruta_puntos',
        sa.Column('id', sa.String(length=36), nullable=False),
        sa.Column('ruta_id', sa.String(length=36), nullable=False),
        sa.Column('barrio_id', sa.String(length=36), nullable=True),
        sa.Column('orden', sa.Integer(), nullable=False),
        sa.Column('latitud', sa.Float(), nullable=False),
        sa.Column('longitud', sa.Float(), nullable=False),
        sa.Column(
            'tipo_punto',
            sa.String(length=20),
            server_default=sa.text("'paso'"),
            nullable=False,
        ),
        sa.Column('etiqueta', sa.String(length=120), nullable=True),
        sa.Column(
            'created_at',
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.CheckConstraint(
            'latitud >= -90 AND latitud <= 90',
            name='ck_ruta_puntos_latitud_valida',
        ),
        sa.CheckConstraint(
            'longitud >= -180 AND longitud <= 180',
            name='ck_ruta_puntos_longitud_valida',
        ),
        sa.CheckConstraint(
            'orden >= 1',
            name='ck_ruta_puntos_orden_positivo',
        ),
        sa.CheckConstraint(
            "tipo_punto IN ('inicio', 'paso', 'parada', 'fin')",
            name='ck_ruta_puntos_tipo_valido',
        ),
        sa.ForeignKeyConstraint(['barrio_id'], ['barrios.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['ruta_id'], ['rutas.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('ruta_id', 'orden', name='uq_ruta_puntos_ruta_orden'),
    )
    op.create_index(
        op.f('ix_ruta_puntos_barrio_id'),
        'ruta_puntos',
        ['barrio_id'],
        unique=False,
    )
    op.create_index(
        op.f('ix_ruta_puntos_ruta_id'),
        'ruta_puntos',
        ['ruta_id'],
        unique=False,
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_index(op.f('ix_ruta_puntos_ruta_id'), table_name='ruta_puntos')
    op.drop_index(op.f('ix_ruta_puntos_barrio_id'), table_name='ruta_puntos')
    op.drop_table('ruta_puntos')

    op.drop_index(op.f('ix_barrios_nombre'), table_name='barrios')
    op.drop_index(op.f('ix_barrios_comuna'), table_name='barrios')
    op.drop_table('barrios')
