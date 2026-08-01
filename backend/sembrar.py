"""Carga los reportes sinteticos en Firestore y limpia los de prueba.

DATOS SINTETICOS. Los reportes que carga este script no corresponden a
personas reales: los genera `data/generar_sinteticos.py` a partir de la
distribucion documentada del delito en Lima.

Cada registro sembrado lleva `sintetico: true`. Gracias a eso el panel puede
decir en pantalla cuantos reportes son de demostracion y cuantos llegaron de
verdad, en vez de mezclarlos en un solo numero. Un panel que presenta datos
simulados como reales es exactamente la causal de descalificacion por
"informacion falsa".

Uso:

    python sembrar.py --listar     ver que hay ahora
    python sembrar.py --limpiar    borrar TODO lo que hay
    python sembrar.py --sembrar    cargar los sinteticos
"""

import argparse
import csv
import sys
from datetime import datetime, timezone
from pathlib import Path

from google.cloud import firestore

COLECCION = "reportes_agregados"
CSV_SINTETICOS = Path(__file__).parent.parent / "data" / "reportes_sinteticos.csv"

# Solo estos campos se escriben. Son los mismos seis del contrato de
# `schemas.py`, mas las dos marcas internas. Las columnas `lat` y `lon` del CSV
# NO se cargan: el servidor nunca almacena coordenadas (RNF-04), el panel las
# obtiene de su propia tabla de centroides de distrito.
CAMPOS = (
    "sector",
    "fecha",
    "modalidad",
    "rango_monto",
    "hash_numero",
    "hash_cuenta",
)


def cliente() -> firestore.Client:
    return firestore.Client(project="cupo-cero-hackathon")


def listar() -> None:
    docs = list(cliente().collection(COLECCION).stream())
    sinteticos = sum(1 for d in docs if d.to_dict().get("sintetico"))

    print(f"{len(docs)} reportes en la coleccion")
    print(f"  {sinteticos} sinteticos")
    print(f"  {len(docs) - sinteticos} recibidos de verdad")

    if docs:
        print("\nUltimos 5:")
        for doc in docs[:5]:
            d = doc.to_dict()
            marca = "[sintetico]" if d.get("sintetico") else "[real]     "
            print(
                f"  {marca} {d.get('fecha')}  {d.get('sector'):28} "
                f"{d.get('modalidad')}"
            )


def limpiar() -> None:
    db = cliente()
    docs = list(db.collection(COLECCION).stream())

    if not docs:
        print("La coleccion ya esta vacia.")
        return

    print(f"Se van a borrar {len(docs)} documentos de '{COLECCION}'.")
    if input("Escribe BORRAR para confirmar: ").strip() != "BORRAR":
        print("Cancelado. No se toco nada.")
        return

    for doc in docs:
        doc.reference.delete()
    print(f"{len(docs)} documentos borrados.")


def sembrar() -> None:
    if not CSV_SINTETICOS.exists():
        sys.exit(
            f"No existe {CSV_SINTETICOS}.\n"
            "Genera primero: python data/generar_sinteticos.py"
        )

    with CSV_SINTETICOS.open(encoding="utf-8") as f:
        filas = list(csv.DictReader(f))

    db = cliente()
    ahora = datetime.now(timezone.utc).isoformat()
    lote = db.batch()

    for i, fila in enumerate(filas, 1):
        registro = {campo: fila[campo] for campo in CAMPOS}
        registro["recibido_en"] = ahora
        # La marca que permite separarlos en el panel.
        registro["sintetico"] = True

        lote.set(db.collection(COLECCION).document(), registro)

        # Firestore admite hasta 500 operaciones por lote.
        if i % 400 == 0:
            lote.commit()
            lote = db.batch()

    lote.commit()
    print(f"{len(filas)} reportes sinteticos cargados en '{COLECCION}'.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--listar", action="store_true")
    parser.add_argument("--limpiar", action="store_true")
    parser.add_argument("--sembrar", action="store_true")
    args = parser.parse_args()

    if args.limpiar:
        limpiar()
    if args.sembrar:
        sembrar()
    if args.listar or not (args.limpiar or args.sembrar):
        listar()
