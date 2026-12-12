from datetime import time

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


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
    is_active: bool


class TurnoResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    nombre: str
    hora_inicio: time
    hora_fin: time
    descripcion: str | None
    is_active: bool


class TurnoPaginadoResponse(BaseModel):
    items: list[TurnoResponse]
    total: int = Field(..., ge=0)
    has_next: bool

