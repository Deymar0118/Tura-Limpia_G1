"""actualizar_programaciones_nombre_estados_indice

Revision ID: 6b28158d0fb8
Revises: c4e8a1f3b792
Create Date: 2026-12-12 17:49:47.600511

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '6b28158d0fb8'
down_revision: Union[str, Sequence[str], None] = 'c4e8a1f3b792'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column(
        'programaciones',
        sa.Column('nombre', sa.String(length=120), nullable=True),
    )
    op.execute(
        """
        UPDATE programaciones
        SET nombre = CONCAT('Programación ', id)
        WHERE nombre IS NULL
        """
    )
    op.alter_column(
        'programaciones',
        'nombre',
        existing_type=sa.String(length=120),
        nullable=False,
    )

    op.drop_constraint(
        'ck_programaciones_estado_valido',
        'programaciones',
        type_='check',
    )
    op.execute(
        """
        UPDATE programaciones
        SET estado = 'activa'
        WHERE estado IN ('programada', 'en_curso', 'completada')
        """
    )
    op.alter_column(
        'programaciones',
        'estado',
        existing_type=sa.String(length=20),
        existing_nullable=False,
        server_default=sa.text("'activa'"),
    )
    op.create_check_constraint(
        'ck_programaciones_estado_valido',
        'programaciones',
        "estado IN ('activa', 'cancelada', 'desactivada')",
    )

    op.create_index(
        'ix_programaciones_fecha_estado',
        'programaciones',
        ['fecha', 'estado'],
        unique=False,
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_index('ix_programaciones_fecha_estado', table_name='programaciones')

    op.drop_constraint(
        'ck_programaciones_estado_valido',
        'programaciones',
        type_='check',
    )
    op.execute(
        """
        UPDATE programaciones
        SET estado = 'programada'
        WHERE estado IN ('activa', 'desactivada')
        """
    )
    op.alter_column(
        'programaciones',
        'estado',
        existing_type=sa.String(length=20),
        existing_nullable=False,
        server_default=sa.text("'programada'"),
    )
    op.create_check_constraint(
        'ck_programaciones_estado_valido',
        'programaciones',
        "estado IN ('programada', 'en_curso', 'completada', 'cancelada')",
    )

    op.drop_column('programaciones', 'nombre')
