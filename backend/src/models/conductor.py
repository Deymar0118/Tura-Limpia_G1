import uuid
from datetime import date, datetime
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, Date, DateTime, ForeignKey, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.core.database import Base

if TYPE_CHECKING:
    from .usuario import Usuario


class Conductor(Base):
    __tablename__ = "conductores"
    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4()), nullable=False
    )
    usuario_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("usuarios.id", ondelete="CASCADE"),
        unique=True, nullable=False, index=True,)
    
    created_by: Mapped[str | None] = mapped_column(String(36),
        ForeignKey("usuarios.id", ondelete="SET NULL"), nullable=True,)
    
    updated_by: Mapped[str | None] = mapped_column(String(36),
        ForeignKey("usuarios.id", ondelete="SET NULL"),nullable=True,)

    tipo_documento: Mapped[str] = mapped_column(String(10), nullable=False, default="CC")
    numero_documento: Mapped[str] = mapped_column(String(20), unique=True, nullable=False, index=True)
    numero_licencia: Mapped[str] = mapped_column(String(30), unique=True, nullable=False, index=True)
    categoria_licencia: Mapped[str] = mapped_column(String(5), nullable=False)
    fecha_vencimiento_licencia: Mapped[date] = mapped_column(Date, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False)
    
    updated_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), onupdate=func.now(), nullable=True)

    usuario: Mapped["Usuario"] = relationship(
        "Usuario", foreign_keys=[usuario_id], back_populates="conductor")
    
    creador: Mapped["Usuario | None"] = relationship("Usuario", foreign_keys=[created_by])
    editor: Mapped["Usuario | None"] = relationship("Usuario", foreign_keys=[updated_by])