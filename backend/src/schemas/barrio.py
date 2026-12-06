from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


def _limpiar_opcional(valor: str | None) -> str | None:
    if valor is None:
        return None
    limpio = valor.strip()
    return limpio or None


def _validar_par_coordenadas(latitud: float | None, longitud: float | None) -> None:
    if (latitud is None) != (longitud is None):
        raise ValueError("Debes proporcionar tanto latitud_centro como longitud_centro")


class BarrioBase(BaseModel):
    nombre: str = Field(..., min_length=1, max_length=100)
    descripcion: str | None = Field(default=None, max_length=300)
    comuna: str | None = Field(default=None, max_length=50)
    latitud_centro: float | None = Field(default=None, ge=-90, le=90)
    longitud_centro: float | None = Field(default=None, ge=-180, le=180)

    @field_validator("nombre")
    @classmethod
    def limpiar_nombre(cls, valor: str) -> str:
        limpio = valor.strip()
        if not limpio:
            raise ValueError("El nombre del barrio no puede estar vacío")
        return limpio

    @field_validator("descripcion", "comuna")
    @classmethod
    def limpiar_campos_opcionales(cls, valor: str | None) -> str | None:
        return _limpiar_opcional(valor)

    @model_validator(mode="after")
    def validar_coordenadas(self):
        _validar_par_coordenadas(self.latitud_centro, self.longitud_centro)
        return self


class BarrioCreate(BarrioBase):
    pass


class BarrioUpdate(BaseModel):
    nombre: str | None = Field(default=None, min_length=1, max_length=100)
    descripcion: str | None = Field(default=None, max_length=300)
    comuna: str | None = Field(default=None, max_length=50)
    latitud_centro: float | None = Field(default=None, ge=-90, le=90)
    longitud_centro: float | None = Field(default=None, ge=-180, le=180)

    @field_validator("nombre")
    @classmethod
    def limpiar_nombre(cls, valor: str | None) -> str | None:
        if valor is None:
            return None
        limpio = valor.strip()
        if not limpio:
            raise ValueError("El nombre del barrio no puede estar vacío")
        return limpio

    @field_validator("descripcion", "comuna")
    @classmethod
    def limpiar_campos_opcionales(cls, valor: str | None) -> str | None:
        return _limpiar_opcional(valor)


class BarrioEstadoUpdate(BaseModel):
    is_active: bool


class BarrioResponse(BarrioBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    is_active: bool


class BarrioPaginadoResponse(BaseModel):
    items: list[BarrioResponse]
    total: int = Field(..., ge=0)
    has_next: bool