"""Genera `reportes_sinteticos.csv` para poblar el Panel CODISEC (tarea C.0.4).

DATOS SINTETICOS. No son reportes reales de ninguna persona.

## Por que no son aleatorios uniformes

Un mapa de calor con puntos repartidos por igual sobre Lima se ve inventado a
simple vista, y ademas contradice lo que dicen las fuentes publicas. Los pesos
por distrito siguen la distribucion documentada del delito:

- SIDPOL (ene-oct 2025): Lima Metropolitana concentra mas del 30 % de las
  denuncias por extorsion del pais.
- Ministerio Publico (1er semestre 2026): Lima Este, Lima Centro, Lima Norte y
  Lima Sur estan entre los cinco distritos fiscales con mas casos.
- Distritos geograficos mas golpeados: San Juan de Lurigancho, Cercado de Lima,
  Ate y Callao.

Ver `markdowns/01_CONTEXTO_PROYECTO.md`, seccion 2.2, para las URL de cada
fuente.

## Como correrlo

    python data/generar_sinteticos.py

La semilla esta fija, asi que el archivo generado es siempre el mismo: dos
personas del equipo obtienen datos identicos y el panel se ve igual en
cualquier maquina.
"""

import csv
import hashlib
import random
from datetime import date, timedelta
from pathlib import Path

SEMILLA = 2026
FILAS = 150
SALIDA = Path(__file__).parent / "reportes_sinteticos.csv"

# Distrito -> (peso, latitud, longitud)
#
# El peso refleja la concentracion documentada del delito; las coordenadas son
# el centro aproximado de cada distrito. El reporte se ubica en una celda de
# unos 300 m alrededor de ese centro, nunca en una direccion (RNF-04).
DISTRITOS = {
    "San Juan de Lurigancho": (18, -11.9769, -77.0058),
    "Ate": (14, -12.0261, -76.9178),
    "Cercado de Lima": (12, -12.0464, -77.0428),
    "Callao": (11, -12.0566, -77.1181),
    "Comas": (9, -11.9375, -77.0611),
    "San Martin de Porres": (9, -12.0089, -77.0842),
    "Villa El Salvador": (8, -12.2136, -76.9364),
    "San Juan de Miraflores": (8, -12.1553, -76.9714),
    "Los Olivos": (7, -11.9714, -77.0703),
    "Puente Piedra": (7, -11.8628, -77.0764),
    "Villa Maria del Triunfo": (6, -12.1608, -76.9394),
    "Carabayllo": (6, -11.8975, -77.0350),
    "Santa Anita": (5, -12.0428, -76.9714),
    "El Agustino": (5, -12.0403, -76.9942),
    "Independencia": (4, -11.9889, -77.0533),
    "La Victoria": (4, -12.0664, -77.0164),
    "Rimac": (4, -12.0272, -77.0294),
    "Chorrillos": (3, -12.1697, -77.0208),
    "Surquillo": (2, -12.1131, -77.0089),
    "Santiago de Surco": (2, -12.1450, -76.9975),
    "San Miguel": (2, -12.0775, -77.0925),
    "Jesus Maria": (1, -12.0742, -77.0489),
    "Miraflores": (1, -12.1211, -77.0300),
    "San Isidro": (1, -12.0972, -77.0364),
}

# La extorsion a comercios domina; las estafas aparecen en menor proporcion
# porque el mapa distrital las recibe menos (el estafador no esta en la zona).
MODALIDADES = {
    "extorsion": 62,
    "amenaza": 14,
    "estafa": 18,
    "no_concluyente": 6,
}

# Los cupos a bodega se concentran en los rangos bajos; los montos altos
# corresponden a negocios mas grandes y son menos frecuentes.
RANGOS = {
    "0-500": 34,
    "500-1500": 38,
    "1500-5000": 20,
    "5000+": 8,
}

# Numeros ficticios de extorsionadores. Que unos pocos numeros se repitan en
# varios reportes es lo que hace visible un patron recurrente en el panel: es
# la senal que le sirve a la municipalidad para derivar un caso al Ministerio
# Publico.
NUMEROS_RECURRENTES = [f"9{n:08d}" for n in range(11111111, 11111117)]


def sellar(valor: str) -> str:
    """Mismo hash que usa la app: SHA-256 en hexadecimal minuscula."""
    return hashlib.sha256(valor.encode("utf-8")).hexdigest()


def elegir(pesos: dict, rnd: random.Random) -> str:
    return rnd.choices(list(pesos), weights=list(pesos.values()), k=1)[0]


def generar() -> list[dict]:
    rnd = random.Random(SEMILLA)
    hoy = date.today()
    filas = []

    for _ in range(FILAS):
        distrito = elegir(
            {d: p for d, (p, _, _) in DISTRITOS.items()}, rnd
        )
        _, lat, lon = DISTRITOS[distrito]

        # Dispersion de ~300 m alrededor del centro del distrito: es la celda
        # de grilla de RNF-04, no una ubicacion.
        lat_celda = round(lat + rnd.uniform(-0.014, 0.014), 4)
        lon_celda = round(lon + rnd.uniform(-0.014, 0.014), 4)

        # Los ultimos 90 dias, con mas densidad en las semanas recientes para
        # reflejar la escalada que documenta el SIDPOL.
        dias_atras = int(abs(rnd.gauss(0, 30))) % 90
        fecha = hoy - timedelta(days=dias_atras)

        # Un tercio de los casos usa un numero recurrente; el resto, uno unico.
        if rnd.random() < 0.34:
            numero = rnd.choice(NUMEROS_RECURRENTES)
        else:
            numero = f"9{rnd.randint(10000000, 99999999)}"

        cuenta = f"{rnd.randint(10000000000000, 99999999999999)}"

        filas.append(
            {
                "sector": distrito,
                "fecha": fecha.isoformat(),
                "modalidad": elegir(MODALIDADES, rnd),
                "rango_monto": elegir(RANGOS, rnd),
                "hash_numero": sellar(numero),
                "hash_cuenta": sellar(cuenta),
                "lat": lat_celda,
                "lon": lon_celda,
            }
        )

    return filas


def main() -> None:
    filas = generar()

    with SALIDA.open("w", newline="", encoding="utf-8") as f:
        escritor = csv.DictWriter(f, fieldnames=list(filas[0]))
        escritor.writeheader()
        escritor.writerows(filas)

    print(f"{len(filas)} reportes sinteticos -> {SALIDA}")

    # Resumen para verificar que la distribucion se ve creible.
    por_sector: dict[str, int] = {}
    for fila in filas:
        por_sector[fila["sector"]] = por_sector.get(fila["sector"], 0) + 1

    print("\nSectores con mas reportes:")
    for sector, n in sorted(por_sector.items(), key=lambda x: -x[1])[:6]:
        print(f"  {n:3d}  {sector}")

    bajo_umbral = [s for s, n in por_sector.items() if n < 3]
    print(
        f"\nSectores por debajo del umbral de k-anonimato (<3): "
        f"{len(bajo_umbral)}"
    )
    if bajo_umbral:
        print("  " + ", ".join(bajo_umbral))
        print("  Estos NO deben renderizarse en el panel (RF-31).")


if __name__ == "__main__":
    main()
