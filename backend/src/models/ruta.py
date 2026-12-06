import uuid
from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Identity,
    Integer,
    String,
    func,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.core.database import Base

if TYPE_CHECKING:
    from .ruta_punto import RutaPunto


class Ruta(Base):
    __tablename__ = "rutas"

    __table_args__ = (
        CheckConstraint(
            "estado IN ('activa', 'suspendida')",
            name="ck_rutas_estado_valido",
        ),
    )

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )

    numero: Mapped[int] = mapped_column(
        Integer,
        Identity(start=1, increment=1),
        unique=True,
        nullable=False,
    )

    nombre: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    descripcion: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True,
        default=None,
    )

    tipo_servicio: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )

    estado: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="activa",
        server_default=text("'activa'"),
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    updated_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        onupdate=func.now(),
        default=None,
    )

    puntos: Mapped[list["RutaPunto"]] = relationship("RutaPunto", back_populates="ruta", cascade="all, delete-orphan", order_by="RutaPunto.orden")
