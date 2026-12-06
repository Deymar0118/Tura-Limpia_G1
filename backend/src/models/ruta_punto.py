import uuid
from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    UniqueConstraint,
    func,
    text,
)
from sqlalchemy import CheckConstraint, DateTime, Float, ForeignKey, Integer, String, UniqueConstraint, func, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.core.database import Base

if TYPE_CHECKING:
    from .barrio import Barrio
    from .ruta import Ruta


class RutaPunto(Base):
    __tablename__ = "ruta_puntos"

    __table_args__ = (
        UniqueConstraint(
            "ruta_id",
            "orden",
            name="uq_ruta_puntos_ruta_orden",
        ),
        CheckConstraint(
            "orden >= 1",
            name="ck_ruta_puntos_orden_positivo",
        ),
        CheckConstraint(
            "latitud >= -90 AND latitud <= 90",
            name="ck_ruta_puntos_latitud_valida",
        ),
        CheckConstraint(
            "longitud >= -180 AND longitud <= 180",
            name="ck_ruta_puntos_longitud_valida",
        ),
        CheckConstraint(
            "tipo_punto IN ('inicio', 'paso', 'parada', 'fin')",
            name="ck_ruta_puntos_tipo_valido",
        ),
        UniqueConstraint("ruta_id", "orden", name="uq_ruta_puntos_ruta_orden"),
        CheckConstraint("orden >= 1", name="ck_ruta_puntos_orden_positivo"),
        CheckConstraint("latitud >= -90 AND latitud <= 90", name="ck_ruta_puntos_latitud_valida"),
        CheckConstraint("longitud >= -180 AND longitud <= 180", name="ck_ruta_puntos_longitud_valida"),
        CheckConstraint("tipo_punto IN ('inicio', 'paso', 'parada', 'fin')", name="ck_ruta_puntos_tipo_valido"),
    )

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        nullable=False,
    )
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()), nullable=False)
    ruta_id: Mapped[str] = mapped_column(String(36), ForeignKey("rutas.id", ondelete="CASCADE"), nullable=False, index=True)
    barrio_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("barrios.id", ondelete="SET NULL"), nullable=True, index=True)
    orden: Mapped[int] = mapped_column(Integer, nullable=False)
    latitud: Mapped[float] = mapped_column(Float, nullable=False)
    longitud: Mapped[float] = mapped_column(Float, nullable=False)
    tipo_punto: Mapped[str] = mapped_column(String(20), nullable=False, default="paso", server_default=text("'paso'"))
    etiqueta: Mapped[str | None] = mapped_column(String(120), nullable=True, default=None)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    ruta_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("rutas.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    barrio_id: Mapped[str | None] = mapped_column(
        String(36),
        ForeignKey("barrios.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    orden: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    latitud: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    longitud: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    tipo_punto: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="paso",
        server_default=text("'paso'"),
    )

    etiqueta: Mapped[str | None] = mapped_column(
        String(120),
        nullable=True,
        default=None,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    ruta: Mapped["Ruta"] = relationship(
        "Ruta",
        back_populates="puntos",
    )

    barrio: Mapped["Barrio | None"] = relationship(
        "Barrio",
        back_populates="puntos_ruta",
    )
    ruta: Mapped["Ruta"] = relationship("Ruta", back_populates="puntos")
    barrio: Mapped["Barrio | None"] = relationship("Barrio", back_populates="puntos_ruta")
