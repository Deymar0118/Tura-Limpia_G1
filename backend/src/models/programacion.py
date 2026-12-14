import uuid
from datetime import date, datetime
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, CheckConstraint, Date, DateTime, ForeignKey, Index, String, func, text, true
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.core.database import Base

if TYPE_CHECKING:
    from .conductor import Conductor
    from .programacion_dia import ProgramacionDia
    from .ruta import Ruta
    from .turno import Turno
    from .usuario import Usuario
    from .vehiculo import Vehiculo


class Programacion(Base):
    __tablename__ = "programaciones"
    __table_args__ = (
        CheckConstraint(
            "estado IN ('activa', 'cancelada', 'desactivada')",
            name="ck_programaciones_estado_valido",
        ),
        Index("ix_programaciones_fecha_estado", "fecha", "estado"),
        Index("ix_programaciones_fecha_conductor", "fecha", "conductor_id"),
        Index("ix_programaciones_fecha_vehiculo", "fecha", "vehiculo_id"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()), nullable=False)
    nombre: Mapped[str] = mapped_column(String(120), nullable=False)
    ruta_id: Mapped[str] = mapped_column(String(36), ForeignKey("rutas.id", ondelete="RESTRICT"), nullable=False, index=True)
    vehiculo_id: Mapped[str] = mapped_column(String(36), ForeignKey("vehiculos.id_vehiculo", ondelete="RESTRICT"), nullable=False, index=True)
    conductor_id: Mapped[str] = mapped_column(String(36), ForeignKey("conductores.id", ondelete="RESTRICT"), nullable=False, index=True)
    turno_id: Mapped[str] = mapped_column(String(36), ForeignKey("turnos.id", ondelete="RESTRICT"), nullable=False, index=True)
    fecha: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    estado: Mapped[str] = mapped_column(String(20), nullable=False, default="activa", server_default=text("'activa'"))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, server_default=true(), nullable=False)
    observaciones: Mapped[str | None] = mapped_column(String(300), nullable=True, default=None)
    created_by: Mapped[str | None] = mapped_column(String(36), ForeignKey("usuarios.id", ondelete="SET NULL"), nullable=True)
    updated_by: Mapped[str | None] = mapped_column(String(36), ForeignKey("usuarios.id", ondelete="SET NULL"), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), onupdate=func.now(), default=None)

    ruta: Mapped["Ruta"] = relationship("Ruta")
    vehiculo: Mapped["Vehiculo"] = relationship("Vehiculo")
    conductor: Mapped["Conductor"] = relationship("Conductor")
    turno: Mapped["Turno"] = relationship("Turno", back_populates="programaciones")
    dias: Mapped[list["ProgramacionDia"]] = relationship("ProgramacionDia", back_populates="programacion", cascade="all, delete-orphan")
    creador: Mapped["Usuario | None"] = relationship("Usuario", foreign_keys=[created_by])
    editor: Mapped["Usuario | None"] = relationship("Usuario", foreign_keys=[updated_by])
