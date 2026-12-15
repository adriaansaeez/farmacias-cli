"""Provincia de Castellón: datos abiertos de la Diputación (Opendatasoft), CC BY. Solo el día en curso."""

from __future__ import annotations

import csv
import datetime as dt
import io
from typing import Any

import httpx

from ..http import client, get_bytes
from .comun import SinCobertura, coincide, farmacia, hhmm, hoy, tramo

DATASET = "ubicacion-y-disponibilidad-de-las-farmacias-de-guardia-en-la-provincia-de-castel"
CSV_URL = f"https://dipcas.opendatasoft.com/api/explore/v2.1/catalog/datasets/{DATASET}/exports/csv"
FUENTE = "Diputación de Castellón, datos abiertos"
LICENCIA = "CC BY"
PROVINCIAS = {"12"}


def filas(contenido: bytes, dia: dt.date) -> list[dict[str, Any]]:
    out = []
    for r in csv.DictReader(io.StringIO(contenido.decode("utf-8-sig", errors="replace")), delimiter=";"):
        horario = (r.get("horario") or "").strip()
        sin_fecha = horario[10:].strip() if horario[:2].isdigit() and horario[2:3] == "/" else horario
        horas = hhmm(sin_fecha)
        t = tramo(dia, *(horas[:2] if len(horas) >= 2 else (None, None)))
        lat, _, lon = (r.get("coordenadas") or "").partition(",")
        out.append(farmacia(
            nombre=r.get("farmacia"), direccion=r.get("direccion"), municipio=r.get("poblacion"),
            codigo_postal=r.get("codpostal"), telefono=r.get("telefono"), lat=lat, lon=lon.strip(),
            horario=sin_fecha, inicio=t["inicio"], fin=t["fin"]))
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    if dia != hoy():
        raise SinCobertura("Los datos abiertos de Castellón solo traen las guardias de hoy.")
    with client(transport) as c:
        contenido = get_bytes(c, CSV_URL, fuente=FUENTE)
    farmacias = filas(contenido, dia)
    if municipio:
        farmacias = [f for f in farmacias if coincide(municipio, f["municipio"] or "")]
    return {"farmacias": farmacias, "fuente": {"nombre": FUENTE, "url": CSV_URL, "licencia": LICENCIA},
            "avisos": ["Esta fuente solo trae los turnos que empiezan hoy: de madrugada puede faltar la guardia que "
                       "empezó ayer y sigue abierta. Consulta guardias_url.",
                       "Los horarios de esta fuente son texto libre; inicio y fin son una interpretación."]}
