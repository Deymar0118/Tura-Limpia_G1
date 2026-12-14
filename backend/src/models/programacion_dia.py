from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, ForeignKey, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.core.database import Base

if TYPE_CHECKING:
    from .dia_semana import DiaSemana
    from .programacion import Programacion


class ProgramacionDia(Base):
    __tablename__ = "programacion_dias"

    programacion_id: Mapped[str] = mapped_column(String(36), ForeignKey("programaciones.id", ondelete="CASCADE"), primary_key=True, index=True)
    dia_semana_id: Mapped[str] = mapped_column(String(36), ForeignKey("dias_semana.id", ondelete="CASCADE"), primary_key=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    programacion: Mapped["Programacion"] = relationship("Programacion", back_populates="dias")
    dia_semana: Mapped["DiaSemana"] = relationship("DiaSemana", back_populates="programaciones_dias")
