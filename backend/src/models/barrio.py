import uuid
from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, CheckConstraint, DateTime, Float, String, func, true
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.core.database import Base

if TYPE_CHECKING:
    from .ruta_punto import RutaPunto


class Barrio(Base):
    __tablename__ = "barrios"
    __table_args__ = (
        CheckConstraint("latitud_centro IS NULL OR (latitud_centro >= -90 AND latitud_centro <= 90)", name="ck_barrios_latitud_valida"),
        CheckConstraint("longitud_centro IS NULL OR (longitud_centro >= -180 AND longitud_centro <= 180)", name="ck_barrios_longitud_valida"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()), nullable=False)
    nombre: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    descripcion: Mapped[str | None] = mapped_column(String(300), nullable=True, default=None)
    comuna: Mapped[str | None] = mapped_column(String(50), nullable=True, index=True, default=None)
    latitud_centro: Mapped[float | None] = mapped_column(Float, nullable=True, default=None)
    longitud_centro: Mapped[float | None] = mapped_column(Float, nullable=True, default=None)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, server_default=true(), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), onupdate=func.now(), default=None)

    puntos_ruta: Mapped[list["RutaPunto"]] = relationship("RutaPunto", back_populates="barrio")
