"""Contrato del canal de aporte anonimo.

ESTE ARCHIVO ES LA GARANTIA DE PRIVACIDAD DEL SISTEMA.

Todo lo que Cupo Cero promete sobre privacidad se sostiene en una linea de este
archivo: `extra="forbid"`. Con ella, el endpoint rechaza cualquier peticion que
traiga un campo que no este declarado abajo. No lo ignora ni lo descarta en
silencio: devuelve 422 y no escribe nada.

Eso convierte la promesa en algo verificable. Si una version futura de la app
intentara mandar el texto del mensaje, la imagen, el UID del dispositivo o la
coordenada exacta, el servidor la rechazaria. La privacidad no depende de que
el codigo de la app se porte bien, sino de que el servidor no acepte otra cosa.

Los seis campos de abajo son, literalmente, todo lo que puede salir de un
telefono con Cupo Cero.
"""

from datetime import date

from pydantic import BaseModel, ConfigDict, Field, field_validator
from typing import Literal

# Rangos de monto. El monto exacto NO viaja: una cifra precisa, cruzada con
# sector y fecha, podria volver identificable un caso concreto.
RangoMonto = Literal["0-500", "500-1500", "1500-5000", "5000+"]

# Modalidades reconocidas. Es una lista cerrada y no texto libre para que nadie
# —ni una version futura de la app, ni alguien golpeando el endpoint a mano—
# use este campo como canal para colar informacion que no corresponde.
Modalidad = Literal["extorsion", "amenaza", "estafa", "no_concluyente"]

# Formato de fecha del contrato.
PATRON_FECHA = r"^\d{4}-\d{2}-\d{2}$"

# SHA-256 en hexadecimal minuscula: 64 caracteres exactos.
PATRON_HASH = r"^[a-f0-9]{64}$"


class AporteAnonimo(BaseModel):
    """El unico paquete que el sistema acepta desde un dispositivo."""

    # La linea que hace cumplir todo lo anterior.
    model_config = ConfigDict(extra="forbid")

    # Celda geografica, nunca una coordenada (RNF-04). La app la elige de una
    # lista de distritos; el GPS no se consulta en ningun momento.
    sector: str = Field(min_length=2, max_length=64)

    # Fecha del hecho, no del envio.
    fecha: str = Field(pattern=PATRON_FECHA)

    modalidad: Modalidad

    rango_monto: RangoMonto

    # El numero del extorsionador y la cuenta de destino viajan sellados con
    # SHA-256, nunca en claro (RNF-06). El panel puede reconocer que dos
    # reportes comparten el mismo numero —que es como se detecta un patron
    # recurrente— sin llegar a conocer ese numero.
    hash_numero: str = Field(pattern=PATRON_HASH)
    hash_cuenta: str = Field(pattern=PATRON_HASH)

    @field_validator("fecha")
    @classmethod
    def fecha_debe_existir(cls, valor: str) -> str:
        """Rechaza fechas con formato correcto que no existen.

        El patron acepta "2026-02-31", que tiene la forma correcta y no es una
        fecha. Sin esta validacion, ese registro entraria a Firestore y
        aparecerian huecos raros en el mapa del panel.
        """
        try:
            date.fromisoformat(valor)
        except ValueError:
            raise ValueError(f"'{valor}' no es una fecha real") from None
        return valor

    @field_validator("fecha")
    @classmethod
    def fecha_no_puede_ser_futura(cls, valor: str) -> str:
        """Un hecho no puede haber ocurrido manana.

        Evita que un error de configuracion del reloj de un telefono, o un
        envio malintencionado, contamine las series temporales del panel.
        """
        if date.fromisoformat(valor) > date.today():
            raise ValueError("la fecha del hecho no puede estar en el futuro")
        return valor

    @field_validator("sector")
    @classmethod
    def sector_limpio(cls, valor: str) -> str:
        """Normaliza el sector y descarta caracteres que no corresponden.

        El sector se muestra tal cual en el panel de la municipalidad. Limitar
        los caracteres aceptados evita que este campo sirva para inyectar
        contenido en esa pantalla.
        """
        limpio = " ".join(valor.split())
        if not all(c.isalnum() or c in " .-'" for c in limpio):
            raise ValueError("el sector tiene caracteres no permitidos")
        return limpio
