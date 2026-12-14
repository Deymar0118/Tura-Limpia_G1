import unicodedata
from datetime import date, datetime, time
from enum import Enum
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

DIAS_SEMANA_ORDEN: tuple[str, ...] = (
    "lunes",
    "martes",
    "miercoles",
    "jueves",
    "viernes",
    "sabado",
    "domingo",
)

DIAS_SEMANA_DISPLAY: dict[str, str] = {
    "lunes": "Lunes",
    "martes": "Martes",
    "miercoles": "Miércoles",
    "jueves": "Jueves",
    "viernes": "Viernes",
    "sabado": "Sábado",
    "domingo": "Domingo",
}


def normalizar_dia_semana(dia: str) -> str:
    if not isinstance(dia, str):
        raise ValueError("Cada día debe ser una cadena de texto")
    sin_tildes = "".join(
        c
        for c in unicodedata.normalize("NFD", dia.strip().lower())
        if unicodedata.category(c) != "Mn"
    )
    if sin_tildes not in DIAS_SEMANA_DISPLAY:
        validos = ", ".join(DIAS_SEMANA_DISPLAY.values())
        raise ValueError(f"Día inválido '{dia}'. Valores permitidos: {validos}")
    return sin_tildes


def _validar_lista_dias(dias: list[str]) -> list[str]:
    if not dias:
        raise ValueError("Debe seleccionar al menos un día de la semana")
    normalizados = [normalizar_dia_semana(dia) for dia in dias]
    unicos = list(dict.fromkeys(normalizados))
    orden_index = {nombre: idx for idx, nombre in enumerate(DIAS_SEMANA_ORDEN)}
    return sorted(unicos, key=lambda d: orden_index[d])


def _limpiar_texto_opcional(valor: str | None) -> str | None:
    if valor is None:
        return None
    limpio = valor.strip()
    return limpio if limpio else None


class EstadoProgramacionEnum(str, Enum):
    ACTIVA = "activa"
    CANCELADA = "cancelada"
    DESACTIVADA = "desactivada"


class ProgramacionCreate(BaseModel):
    ruta_id: UUID
    vehiculo_id: UUID
    conductor_id: UUID
    turno_id: UUID
    fecha: date
    dias: list[str] = Field(..., min_length=1)
    nombre: str | None = Field(default=None, max_length=120)
    observaciones: str | None = Field(default=None, max_length=300)

    @field_validator("dias")
    @classmethod
    def validar_dias(cls, valor: list[str]) -> list[str]:
        return _validar_lista_dias(valor)

    @field_validator("nombre", "observaciones")
    @classmethod
    def validar_textos_opcionales(cls, valor: str | None) -> str | None:
        return _limpiar_texto_opcional(valor)


class ProgramacionUpdate(BaseModel):
    ruta_id: UUID | None = None
    vehiculo_id: UUID | None = None
    conductor_id: UUID | None = None
    turno_id: UUID | None = None
    fecha: date | None = None
    dias: list[str] | None = None
    nombre: str | None = Field(default=None, max_length=120)
    observaciones: str | None = Field(default=None, max_length=300)

    @field_validator("dias")
    @classmethod
    def validar_dias_opcional(cls, valor: list[str] | None) -> list[str] | None:
        if valor is None:
            return None
        return _validar_lista_dias(valor)

    @field_validator("nombre", "observaciones")
    @classmethod
    def validar_textos_opcionales(cls, valor: str | None) -> str | None:
        return _limpiar_texto_opcional(valor)


class ProgramacionEstadoUpdate(BaseModel):
    estado: EstadoProgramacionEnum


class ProgramacionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    nombre: str
    ruta_id: str
    codigo_ruta: str
    nombre_ruta: str
    vehiculo_id: str
    placa_vehiculo: str
    conductor_id: str
    nombre_conductor: str
    turno_id: str
    nombre_turno: str
    hora_inicio: time
    hora_fin: time
    fecha: date
    dias: list[str]
    estado: EstadoProgramacionEnum
    is_active: bool
    observaciones: str | None = None
    created_at: datetime
    updated_at: datetime | None = None


class ProgramacionPaginadaResponse(BaseModel):
    items: list[ProgramacionResponse]
    total: int = Field(..., ge=0)
    offset: int = Field(..., ge=0)
    limit: int = Field(..., ge=1)
    has_next: bool
