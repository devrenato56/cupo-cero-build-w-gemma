"""Endpoint de recepcion de aportes anonimos — Cupo Cero.

Este servicio es el unico punto por el que entra informacion al dominio
institucional, y hace deliberadamente muy poco: valida contra el contrato de
`schemas.py`, agrega la marca de recepcion y escribe en Firestore.

Lo que NO hace, y es a proposito:

- No pide ni guarda identificadores del dispositivo. El aporte llega sin UID,
  sin IP almacenada y sin nada que permita agrupar dos envios de una misma
  persona.
- No acepta nada fuera del contrato. De eso se encarga `schemas.py`.
- No entrega nada que no haya pasado el umbral de k-anonimato, y el filtro se
  aplica **aca, en el servidor**.

Ese ultimo punto importa mas de lo que parece. Si el panel leyera Firestore
directamente, el navegador recibiria todos los reportes y el k-anonimato seria
decorativo: bastaria abrir las herramientas de desarrollo para ver los datos
crudos. Aplicandolo del lado del servidor, las celdas por debajo del umbral
nunca salen de la nube.

Casi todas las rutas de lectura devuelven agregados. La excepcion es
`/reportes`, que entrega una fila por aporte porque la bandeja de denuncias del
panel la necesita para poder derivar y asignar casos; ahi el umbral se aplica
igual —solo salen aportes de sectores que ya lo superan— y cada fila viaja sin
los hashes y sin la hora de recepcion. El razonamiento completo esta escrito en
el docstring de esa ruta.

El canal sigue siendo unidireccional en lo que importa: el panel nunca consulta
al movil, y ningun dato vuelve hacia un dispositivo.
"""

import logging
import os
import time
from collections import deque
from datetime import date, datetime, timedelta, timezone

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware

from schemas import AporteAnonimo

logging.basicConfig(level=logging.INFO)
log = logging.getLogger("cupo-cero")

app = FastAPI(
    title="Cupo Cero — canal de aporte anonimo",
    description=(
        "Recibe patrones agregados y anonimizados de extorsion. "
        "No recibe ni almacena datos personales."
    ),
    version="1.0.0",
)

# El panel es una web estatica servida desde otro origen, asi que necesita
# CORS. Se permite solo el metodo POST del aporte: no hay nada que consultar
# por aca, el panel lee de Firestore.
ORIGENES_PERMITIDOS = [
    o.strip()
    for o in os.getenv(
        "ORIGENES_PERMITIDOS",
        "https://cupo-cero-hackathon.web.app,https://cupo-cero-hackathon.firebaseapp.com",
    ).split(",")
    if o.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ORIGENES_PERMITIDOS,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

COLECCION = "reportes_agregados"

# Umbral de k-anonimato (RNF-05, RF-31).
#
# Ninguna celda con menos de esta cantidad de reportes se entrega al panel. Con
# uno o dos reportes en un sector pequeno, cruzar sector, fecha y modalidad
# podria bastar para que alguien de la zona reconozca de quien se trata.
#
# El filtro vive aca, no en el navegador: asi los reportes por debajo del
# umbral nunca salen del servidor.
K_ANONIMATO = 3

# --- Almacenamiento -------------------------------------------------------

# En Cloud Run se escribe en Firestore. Fuera de Cloud Run (desarrollo, tests)
# se usa una lista en memoria, para que el endpoint se pueda probar completo
# sin credenciales de nube. Antes devolvia 503 en local, lo que hacia imposible
# ejercitar el camino feliz.
_en_cloud_run = bool(os.getenv("K_SERVICE"))
_memoria: list[dict] = []

if _en_cloud_run:
    from google.cloud import firestore

    _db = firestore.Client()
else:
    _db = None
    log.warning(
        "Firestore no configurado: los aportes se guardan en memoria. "
        "Esto es normal en desarrollo y NO debe ocurrir en produccion."
    )


def guardar(registro: dict) -> None:
    if _db is not None:
        _db.collection(COLECCION).add(registro)
    else:
        _memoria.append(registro)


# --- Limite de tasa (RNF-19) ----------------------------------------------

# Objetivo: que nadie pueda inflar el mapa de un distrito enviando miles de
# reportes falsos. Se cuentan los envios recientes por IP.
#
# Limitacion conocida, que conviene decir en vez de esconder: el contador vive
# en la memoria de cada instancia de Cloud Run, asi que con varias instancias
# el limite efectivo se multiplica, y se reinicia en cada despliegue. Frena el
# abuso casual, no a un atacante decidido. Un limite serio necesitaria un
# contador compartido (Redis o Firestore), que queda como trabajo pendiente.
#
# La IP se usa solo para contar y nunca se almacena junto al aporte: no queda
# registrada en Firestore ni en los logs.
LIMITE_ENVIOS = int(os.getenv("LIMITE_ENVIOS", "20"))
VENTANA_SEGUNDOS = int(os.getenv("VENTANA_SEGUNDOS", "3600"))

_envios: dict[str, deque[float]] = {}


def excede_limite(huella: str) -> bool:
    ahora = time.monotonic()
    recientes = _envios.setdefault(huella, deque())

    while recientes and ahora - recientes[0] > VENTANA_SEGUNDOS:
        recientes.popleft()

    if len(recientes) >= LIMITE_ENVIOS:
        return True

    recientes.append(ahora)
    return False


# --- Rutas ----------------------------------------------------------------


@app.get("/health")
def health():
    """Sonda de salud para Cloud Run."""
    return {"ok": True, "firestore": _db is not None}


@app.post("/aporte", status_code=201)
def recibir_aporte(aporte: AporteAnonimo, request: Request):
    """Registra un patron agregado y anonimizado.

    El cuerpo tiene que traer exactamente los seis campos de [AporteAnonimo].
    Cualquier campo de mas hace que la peticion se rechace entera con 422, sin
    escribir nada.
    """
    huella = request.client.host if request.client else "desconocido"
    if excede_limite(huella):
        raise HTTPException(
            status_code=429,
            detail=(
                "Se recibieron demasiados aportes desde este origen. "
                "Intentalo mas tarde."
            ),
        )

    registro = aporte.model_dump()
    # Momento en que el servidor recibio el aporte. Es distinto de `fecha`, que
    # es cuando ocurrio el hecho, y le sirve al panel para armar las series por
    # periodo.
    registro["recibido_en"] = datetime.now(timezone.utc).isoformat()

    guardar(registro)

    # Se registra que llego un aporte, nunca su contenido ni su origen.
    log.info("Aporte registrado en el sector indicado")

    return {"registrado": True}


# --- Lectura para el panel -------------------------------------------------
#
# Todo lo que sigue entrega agregados, nunca reportes individuales, y aplica el
# umbral de k-anonimato antes de responder.


def _leer_todo() -> list[dict]:
    if _db is not None:
        return [doc.to_dict() for doc in _db.collection(COLECCION).stream()]
    return list(_memoria)


def _agrupar(registros: list[dict], clave: str) -> dict[str, list[dict]]:
    grupos: dict[str, list[dict]] = {}
    for r in registros:
        grupos.setdefault(r.get(clave, ""), []).append(r)
    return grupos


def _mas_comun(valores: list[str]) -> str:
    if not valores:
        return ""
    conteo: dict[str, int] = {}
    for v in valores:
        conteo[v] = conteo.get(v, 0) + 1
    return max(conteo, key=lambda k: conteo[k])


@app.get("/mapa")
def mapa():
    """Densidad de reportes por sector, para el mapa de calor (RF-24).

    Solo se devuelven sectores que alcanzan [K_ANONIMATO]. Los que no llegan
    se cuentan de forma agregada en `sectores_ocultos`, para que el panel pueda
    decir cuantos hay sin revelar cuales ni donde.
    """
    registros = _leer_todo()
    celdas = []
    ocultos = 0

    for sector, reportes in _agrupar(registros, "sector").items():
        if not sector:
            continue
        if len(reportes) < K_ANONIMATO:
            ocultos += 1
            continue

        celdas.append(
            {
                "sector": sector,
                "total": len(reportes),
                "modalidad_dominante": _mas_comun(
                    [r.get("modalidad", "") for r in reportes]
                ),
                "rango_dominante": _mas_comun(
                    [r.get("rango_monto", "") for r in reportes]
                ),
            }
        )

    celdas.sort(key=lambda c: -c["total"])
    return {
        "celdas": celdas,
        "sectores_ocultos": ocultos,
        "umbral": K_ANONIMATO,
    }


@app.get("/metricas")
def metricas(sector: str | None = None):
    """Resumen del periodo para el encabezado del panel (RF-26).

    Con `sector`, las cifras corresponden **solo a ese distrito**: es lo que
    necesita un comite distrital para decidir donde reforzar el serenazgo. Sin
    `sector`, se devuelve el agregado de todos los distritos.

    Si el distrito pedido no alcanza el umbral de k-anonimato, no se devuelven
    sus cifras. Un distrito con dos reportes no se convierte en un panel con
    dos reportes: se responde que no hay datos suficientes.
    """
    todos = _leer_todo()

    if sector:
        registros = [r for r in todos if r.get("sector") == sector]
        if len(registros) < K_ANONIMATO:
            return {
                "sector": sector,
                "datos_suficientes": False,
                "umbral": K_ANONIMATO,
                "total_historico": None,
                "reportes_periodo": None,
                "variacion_porcentual": None,
                "sector_mas_afectado": None,
                "rango_mas_frecuente": None,
                "modalidad_mas_frecuente": None,
                "reportes_sinteticos": None,
                "reportes_reales": None,
            }
    else:
        registros = todos

    hoy = date.today()
    hace_30 = hoy - timedelta(days=30)
    hace_60 = hoy - timedelta(days=60)

    def en_rango(r: dict, desde: date, hasta: date) -> bool:
        try:
            f = date.fromisoformat(r.get("fecha", ""))
        except ValueError:
            return False
        return desde < f <= hasta

    periodo = [r for r in registros if en_rango(r, hace_30, hoy)]
    anterior = [r for r in registros if en_rango(r, hace_60, hace_30)]

    variacion = None
    if anterior:
        variacion = round(
            (len(periodo) - len(anterior)) / len(anterior) * 100, 1
        )

    # El sector mas afectado solo se nombra si supera el umbral: si el sector
    # con mas casos tuviera dos, nombrarlo seria justo lo que el k-anonimato
    # evita.
    por_sector = _agrupar(registros, "sector")
    candidatos = {
        s: len(rs) for s, rs in por_sector.items() if len(rs) >= K_ANONIMATO
    }
    sector_critico = max(candidatos, key=lambda k: candidatos[k]) if candidatos else None

    # Los reportes de demostracion se cuentan aparte de los recibidos de
    # verdad. Presentar datos simulados como reales seria informacion falsa, y
    # el panel necesita poder decir la diferencia en pantalla.
    sinteticos = sum(1 for r in registros if r.get("sintetico"))

    return {
        "sector": sector,
        "datos_suficientes": True,
        "umbral": K_ANONIMATO,
        "total_historico": len(registros),
        "reportes_sinteticos": sinteticos,
        "reportes_reales": len(registros) - sinteticos,
        "reportes_periodo": len(periodo),
        "variacion_porcentual": variacion,
        # Con un sector pedido, este campo no aporta nada (seria el mismo
        # sector), asi que se omite.
        "sector_mas_afectado": None if sector else sector_critico,
        "rango_mas_frecuente": _mas_comun(
            [r.get("rango_monto", "") for r in registros]
        ),
        "modalidad_mas_frecuente": _mas_comun(
            [r.get("modalidad", "") for r in registros]
        ),
    }


@app.get("/reportes")
def reportes(sector: str | None = None):
    """Los aportes recibidos, uno por uno, para la bandeja de denuncias.

    ## Por que esta ruta existe, y en que se diferencia de las otras

    El resto del panel trabaja con agregados. Pero la bandeja de denuncias del
    panel necesita una fila por caso: es lo que un analista revisa, deriva a la
    PNP y le asigna un responsable. Sin esta ruta, esa pantalla solo podria
    mostrar datos sinteticos, y los aportes reales que manda la app se quedarian
    invisibles para la municipalidad —que es justamente para lo que se enviaron.

    ## Como se sostiene el k-anonimato aqui

    Solo se devuelven aportes de sectores que **ya superan el umbral**. Si un
    distrito tiene dos reportes, sus dos filas no salen del servidor: es la
    misma regla de `/mapa`, aplicada a la misma informacion en otra forma. Un
    sector con 40 reportes ya publica ese total en el mapa, asi que listar sus
    40 filas no revela nada nuevo sobre ninguna persona.

    Y cada fila trae **menos** de lo que llego:

    - `hash_numero` y `hash_cuenta` **no se devuelven**. El panel los necesita
      para agrupar patrones, y eso ya lo hace `/patrones` del lado del servidor,
      entregando solo doce caracteres enmascarados. Mandar el hash completo al
      navegador permitiria a cualquiera con una lista de numeros peruanos
      probarlos uno por uno hasta encontrar el que coincide: SHA-256 sobre un
      espacio de nueve digitos se recorre en minutos.
    - `recibido_en` tampoco viaja. La hora exacta en que llego un aporte,
      cruzada con el sector, acerca demasiado a un caso concreto.

    Queda entonces lo que el panel necesita y nada mas: sector, fecha del hecho,
    modalidad y rango del monto.
    """
    registros = _leer_todo()

    # Que sectores pasan el umbral. Se calcula sobre TODOS los registros, no
    # sobre los del sector pedido, porque el umbral es una propiedad del sector.
    por_sector = _agrupar(registros, "sector")
    publicables = {s for s, rs in por_sector.items() if s and len(rs) >= K_ANONIMATO}

    salida = []
    ocultos = 0

    for r in registros:
        s = r.get("sector", "")
        if s not in publicables:
            ocultos += 1
            continue
        if sector and s != sector:
            continue

        salida.append(
            {
                "sector": s,
                "fecha": r.get("fecha"),
                "modalidad": r.get("modalidad"),
                "rango_monto": r.get("rango_monto"),
                # El panel tiene que poder decir en pantalla cuales son de
                # demostracion. Presentar datos simulados como reales es causal
                # de descalificacion por informacion falsa.
                "sintetico": bool(r.get("sintetico")),
            }
        )

    # Del mas reciente al mas antiguo, que es como se revisa una bandeja.
    salida.sort(key=lambda r: r.get("fecha") or "", reverse=True)

    return {
        "reportes": salida,
        "sector": sector,
        "umbral": K_ANONIMATO,
        # Cuantos aportes no se entregaron por no alcanzar el umbral. El panel
        # lo dice en pantalla: es preferible declarar el hueco a que un comite
        # crea que su distrito no tiene casos.
        "reportes_ocultos": ocultos,
    }


@app.get("/patrones")
def patrones(sector: str | None = None):
    """Numeros que reaparecen en varios reportes (RF-28).

    Es la senal mas util para la municipalidad: un mismo numero operando en
    varios sectores es material para derivar al Ministerio Publico.

    Con `sector`, se devuelven los patrones que **tocan** ese distrito, sin
    recortar la lista de sectores donde tambien opera cada numero. Esa es
    justamente la informacion que un comite distrital no puede obtener por su
    cuenta: que el numero que extorsiona en su jurisdiccion esta operando
    tambien en otras cuatro. El conteo de repeticiones tampoco se recorta, por
    la misma razon.

    El identificador se entrega **enmascarado**. El servidor conoce el hash,
    no el numero —nunca lo tuvo—, y al panel le llegan solo doce caracteres de
    ese hash, suficientes para distinguir un patron de otro sin exponer el
    valor completo.
    """
    registros = _leer_todo()
    resultado = []

    for hash_numero, reportes in _agrupar(registros, "hash_numero").items():
        if not hash_numero or len(reportes) < K_ANONIMATO:
            continue

        fechas = sorted(r.get("fecha", "") for r in reportes if r.get("fecha"))
        sectores = sorted({r.get("sector", "") for r in reportes if r.get("sector")})

        if sector and sector not in sectores:
            continue

        resultado.append(
            {
                "id_enmascarado": f"{hash_numero[:6]}…{hash_numero[-6:]}",
                "modalidad": _mas_comun(
                    [r.get("modalidad", "") for r in reportes]
                ),
                "repeticiones": len(reportes),
                "primera_fecha": fechas[0] if fechas else None,
                "ultima_fecha": fechas[-1] if fechas else None,
                "sectores": sectores,
                # Cuantos distritos mas, aparte del propio, comparte este
                # numero. Es la cifra que justifica derivar el caso.
                "otros_sectores": max(0, len(sectores) - 1) if sector else None,
            }
        )

    resultado.sort(key=lambda p: -p["repeticiones"])
    return {"patrones": resultado, "umbral": K_ANONIMATO, "sector": sector}
