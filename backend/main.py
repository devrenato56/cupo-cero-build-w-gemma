"""Endpoint de recepcion de aportes anonimos - Cupo Cero."""
import os
from fastapi import FastAPI, HTTPException
from google.cloud import firestore
from schemas import AporteAnonimo

app = FastAPI(title="Cupo Cero")
db = firestore.Client() if os.getenv("K_SERVICE") else None

@app.get("/health")
def health():
    return {"ok": True}

@app.post("/aporte", status_code=201)
def recibir_aporte(aporte: AporteAnonimo):
    if db is None:
        raise HTTPException(503, "Firestore no disponible en local")
    db.collection("reportes_agregados").add(aporte.model_dump())
    return {"registrado": True}
