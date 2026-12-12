from datetime import datetime, time
from enum import Enum

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    computed_field,
    field_validator,
    model_validator,
)


class EstadoTurnoEnum(str, Enum):
    ACTIVO = "activo"
    INACTIVO = "inactivo"


def _limpiar_texto_opcional(valor: str | None) -> str | None:
    if valor is None:
        return None
    limpio = valor.strip()
    return limpio if limpio else None


class TurnoBase(BaseModel):
    nombre: str = Field(..., min_length=2, max_length=60)
    hora_inicio: time
    hora_fin: time
    descripcion: str | None = Field(default=None, max_length=200)

    @field_validator("nombre")
    @classmethod
    def validar_nombre(cls, valor: str) -> str:
        limpio = valor.strip()
        if len(limpio) < 2:
            raise ValueError("El nombre del turno debe tener al menos 2 caracteres")
        return limpio

    @field_validator("descripcion")
    @classmethod
    def validar_descripcion(cls, valor: str | None) -> str | None:
        return _limpiar_texto_opcional(valor)

    @model_validator(mode="after")
    def validar_rango_horas(self) -> "TurnoBase":
        if self.hora_fin <= self.hora_inicio:
            raise ValueError("hora_fin debe ser mayor que hora_inicio")
        return self


class TurnoCreate(TurnoBase):
    pass


class TurnoUpdate(BaseModel):
    nombre: str | None = Field(default=None, min_length=2, max_length=60)
    hora_inicio: time | None = None
    hora_fin: time | None = None
    descripcion: str | None = Field(default=None, max_length=200)

    @field_validator("nombre")
    @classmethod
    def validar_nombre_opcional(cls, valor: str | None) -> str | None:
        if valor is None:
            return None
        limpio = valor.strip()
        if len(limpio) < 2:
            raise ValueError("El nombre del turno debe tener al menos 2 caracteres")
        return limpio

    @field_validator("descripcion")
    @classmethod
    def validar_descripcion_opcional(cls, valor: str | None) -> str | None:
        return _limpiar_texto_opcional(valor)

    @model_validator(mode="after")
    def validar_horas_parciales(self) -> "TurnoUpdate":
        if (
            self.hora_inicio is not None
            and self.hora_fin is not None
            and self.hora_fin <= self.hora_inicio
        ):
            raise ValueError("hora_fin debe ser mayor que hora_inicio")
        return self


class TurnoEstadoUpdate(BaseModel):
    is_active: bool | None = None
    estado: EstadoTurnoEnum | None = None

    @model_validator(mode="after")
    def validar_estado_entrada(self) -> "TurnoEstadoUpdate":
        if self.is_active is None and self.estado is None:
            raise ValueError("Debe enviar 'estado' ('activo' o 'inactivo') o 'is_active'")
        if self.is_active is not None and self.estado is not None:
            esperado = self.estado == EstadoTurnoEnum.ACTIVO
            if self.is_active is not esperado:
                raise ValueError("Los campos 'estado' e 'is_active' no coinciden")
        return self

    @property
    def resolved_is_active(self) -> bool:
        if self.is_active is not None:
            return self.is_active
        return self.estado == EstadoTurnoEnum.ACTIVO


class TurnoResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    nombre: str
    hora_inicio: time
    hora_fin: time
    descripcion: str | None
    is_active: bool
    created_at: datetime | None = None
    updated_at: datetime | None = None

    @computed_field
    @property
    def estado(self) -> EstadoTurnoEnum:
        return EstadoTurnoEnum.ACTIVO if self.is_active else EstadoTurnoEnum.INACTIVO


class TurnoPaginadoResponse(BaseModel):
    items: list[TurnoResponse]
    total: int = Field(..., ge=0)
    has_next: bool
