"""Contrato del canal de aporte anonimo."""
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

RangoMonto = Literal["0-500", "500-1500", "1500-5000", "5000+"]

class AporteAnonimo(BaseModel):
    model_config = ConfigDict(extra="forbid")
    sector: str = Field(max_length=64)
    fecha: str = Field(pattern=r"^^\d{4}-\d{2}-\d{2}$")
    modalidad: str = Field(max_length=64)
    rango_monto: RangoMonto
    hash_numero: str = Field(pattern=r"^^[a-f0-9]{64}$")
    hash_cuenta: str = Field(pattern=r"^^[a-f0-9]{64}$")
