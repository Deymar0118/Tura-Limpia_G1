import uuid
from typing import TYPE_CHECKING

from sqlalchemy import CheckConstraint, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.core.database import Base

if TYPE_CHECKING:
    from .programacion_dia import ProgramacionDia


class DiaSemana(Base):
    __tablename__ = "dias_semana"
    __table_args__ = (
        CheckConstraint("numero >= 1 AND numero <= 7", name="ck_dias_semana_numero_valido"),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()), nullable=False)
    nombre: Mapped[str] = mapped_column(String(20), unique=True, nullable=False, index=True)
    numero: Mapped[int] = mapped_column(Integer, unique=True, nullable=False)

    programaciones_dias: Mapped[list["ProgramacionDia"]] = relationship("ProgramacionDia", back_populates="dia_semana")
