"""crear tablas turnos, dias_semana, programaciones y programacion_dias

Revision ID: c4e8a1f3b792
Revises: 9a4c7e2b1d80
Create Date: 2026-12-11 17:03:00.000000

"""
from typing import Sequence, Union
import uuid

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'c4e8a1f3b792'
down_revision: Union[str, Sequence[str], None] = '9a4c7e2b1d80'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

DIAS_SEMANA_BASE = (
    (1, 'lunes'),
    (2, 'martes'),
    (3, 'miercoles'),
    (4, 'jueves'),
    (5, 'viernes'),
    (6, 'sabado'),
    (7, 'domingo'),
)


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table(
        'turnos',
        sa.Column('id', sa.String(length=36), nullable=False),
        sa.Column('nombre', sa.String(length=60), nullable=False),
        sa.Column('hora_inicio', sa.Time(), nullable=False),
        sa.Column('hora_fin', sa.Time(), nullable=False),
        sa.Column('descripcion', sa.String(length=200), nullable=True),
        sa.Column('is_active', sa.Boolean(), server_default=sa.true(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.CheckConstraint('hora_fin > hora_inicio', name='ck_turnos_rango_horas_valido'),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index(op.f('ix_turnos_nombre'), 'turnos', ['nombre'], unique=True)

    dias_table = op.create_table(
        'dias_semana',
        sa.Column('id', sa.String(length=36), nullable=False),
        sa.Column('nombre', sa.String(length=20), nullable=False),
        sa.Column('numero', sa.Integer(), nullable=False),
        sa.CheckConstraint('numero >= 1 AND numero <= 7', name='ck_dias_semana_numero_valido'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('numero', name='uq_dias_semana_numero'),
    )
    op.create_index(op.f('ix_dias_semana_nombre'), 'dias_semana', ['nombre'], unique=True)

    op.bulk_insert(
        dias_table,
        [
            {
                'id': str(uuid.uuid5(uuid.NAMESPACE_DNS, f'turalimpia.dia.{nombre}')),
                'nombre': nombre,
                'numero': numero,
            }
            for numero, nombre in DIAS_SEMANA_BASE
        ],
    )

    op.create_table(
        'programaciones',
        sa.Column('id', sa.String(length=36), nullable=False),
        sa.Column('ruta_id', sa.String(length=36), nullable=False),
        sa.Column('vehiculo_id', sa.String(length=36), nullable=False),
        sa.Column('conductor_id', sa.String(length=36), nullable=False),
        sa.Column('turno_id', sa.String(length=36), nullable=False),
        sa.Column('fecha', sa.Date(), nullable=False),
        sa.Column('estado', sa.String(length=20), server_default=sa.text("'programada'"), nullable=False),
        sa.Column('is_active', sa.Boolean(), server_default=sa.true(), nullable=False),
        sa.Column('observaciones', sa.String(length=300), nullable=True),
        sa.Column('created_by', sa.String(length=36), nullable=True),
        sa.Column('updated_by', sa.String(length=36), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.CheckConstraint(
            "estado IN ('programada', 'en_curso', 'completada', 'cancelada')",
            name='ck_programaciones_estado_valido',
        ),
        sa.ForeignKeyConstraint(['conductor_id'], ['conductores.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['created_by'], ['usuarios.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['ruta_id'], ['rutas.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['turno_id'], ['turnos.id'], ondelete='RESTRICT'),
        sa.ForeignKeyConstraint(['updated_by'], ['usuarios.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['vehiculo_id'], ['vehiculos.id_vehiculo'], ondelete='RESTRICT'),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index(op.f('ix_programaciones_conductor_id'), 'programaciones', ['conductor_id'], unique=False)
    op.create_index(op.f('ix_programaciones_fecha'), 'programaciones', ['fecha'], unique=False)
    op.create_index('ix_programaciones_fecha_conductor', 'programaciones', ['fecha', 'conductor_id'], unique=False)
    op.create_index('ix_programaciones_fecha_vehiculo', 'programaciones', ['fecha', 'vehiculo_id'], unique=False)
    op.create_index(op.f('ix_programaciones_ruta_id'), 'programaciones', ['ruta_id'], unique=False)
    op.create_index(op.f('ix_programaciones_turno_id'), 'programaciones', ['turno_id'], unique=False)
    op.create_index(op.f('ix_programaciones_vehiculo_id'), 'programaciones', ['vehiculo_id'], unique=False)

    op.create_table(
        'programacion_dias',
        sa.Column('programacion_id', sa.String(length=36), nullable=False),
        sa.Column('dia_semana_id', sa.String(length=36), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(['dia_semana_id'], ['dias_semana.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['programacion_id'], ['programaciones.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('programacion_id', 'dia_semana_id'),
    )
    op.create_index(op.f('ix_programacion_dias_dia_semana_id'), 'programacion_dias', ['dia_semana_id'], unique=False)
    op.create_index(op.f('ix_programacion_dias_programacion_id'), 'programacion_dias', ['programacion_id'], unique=False)


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_index(op.f('ix_programacion_dias_programacion_id'), table_name='programacion_dias')
    op.drop_index(op.f('ix_programacion_dias_dia_semana_id'), table_name='programacion_dias')
    op.drop_table('programacion_dias')

    op.drop_index(op.f('ix_programaciones_vehiculo_id'), table_name='programaciones')
    op.drop_index(op.f('ix_programaciones_turno_id'), table_name='programaciones')
    op.drop_index(op.f('ix_programaciones_ruta_id'), table_name='programaciones')
    op.drop_index('ix_programaciones_fecha_vehiculo', table_name='programaciones')
    op.drop_index('ix_programaciones_fecha_conductor', table_name='programaciones')
    op.drop_index(op.f('ix_programaciones_fecha'), table_name='programaciones')
    op.drop_index(op.f('ix_programaciones_conductor_id'), table_name='programaciones')
    op.drop_table('programaciones')

    op.drop_index(op.f('ix_dias_semana_nombre'), table_name='dias_semana')
    op.drop_table('dias_semana')

    op.drop_index(op.f('ix_turnos_nombre'), table_name='turnos')
    op.drop_table('turnos')
