"""Provincia de Castellón: datos abiertos de la Diputación (Opendatasoft, CC BY) para hoy y, para otras fechas o si
el fichero aún es el de ayer, el buscador del Colegio. Ver tests/fixtures/raw/castellon_fechas_NOTAS.md."""

from __future__ import annotations

import csv
import datetime as dt
import io
from typing import Any

import httpx

from ..http import client, get_bytes, pedir_json
from .comun import del_municipio, farmacia, hhmm, hoy, no_vacia, tramo

DATASET = "ubicacion-y-disponibilidad-de-las-farmacias-de-guardia-en-la-provincia-de-castel"
CSV_URL = f"https://dipcas.opendatasoft.com/api/explore/v2.1/catalog/datasets/{DATASET}/exports/csv"
FUENTE = "Diputación de Castellón, datos abiertos"
LICENCIA = "CC BY"
COLEGIO_URL = "https://www.cofcastellon.org/Farmacias"
COLEGIO = "Colegio Oficial de Farmacéuticos de Castellón"
PROVINCIAS = {"12"}


def filas(contenido: bytes, dia: dt.date) -> list[dict[str, Any]]:
    out = []
    for r in csv.DictReader(io.StringIO(contenido.decode("utf-8-sig", errors="replace")), delimiter=";"):
        horario = (r.get("horario") or "").strip()
        con_fecha = horario[:2].isdigit() and horario[2:3] == "/"
        if con_fecha and horario[:10] != dia.strftime("%d/%m/%Y"):
            continue
        sin_fecha = horario[10:].strip() if con_fecha else horario
        horas = hhmm(sin_fecha)
        t = tramo(dia, *(horas[:2] if len(horas) >= 2 else (None, None)))
        lat, _, lon = (r.get("coordenadas") or "").partition(",")
        out.append(farmacia(
            nombre=r.get("farmacia"), direccion=r.get("direccion"), municipio=r.get("poblacion"),
            codigo_postal=r.get("codpostal"), telefono=r.get("telefono"), lat=lat, lon=lon.strip(),
            horario=sin_fecha, inicio=t["inicio"], fin=t["fin"]))
    return out


def del_colegio(datos: Any, dia: dt.date) -> list[dict[str, Any]]:
    out = []
    for d in (datos or {}).get("data") or []:
        horario = d.get("horario") or ""
        if horario[:10] != dia.strftime("%d/%m/%Y"):
            continue
        horas = hhmm(horario[10:])
        t = tramo(dia, *(horas[:2] if len(horas) >= 2 else (None, None)))
        out.append(farmacia(  # la fuente trae latitud y longitud intercambiadas
            nombre=d.get("farmacia"), direccion=d.get("direccion"), municipio=d.get("poblacion"),
            codigo_postal=d.get("codpostal"), telefono=d.get("telefono"), lat=d.get("longitud"), lon=d.get("latitud"),
            horario=horario[10:], inicio=t["inicio"], fin=t["fin"], id_fuente=d.get("id")))
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    with client(transport) as c:
        # De madrugada el fichero de la Diputación todavía trae las guardias de ayer: entonces se pregunta al Colegio.
        farmacias = filas(get_bytes(c, CSV_URL, fuente=FUENTE), dia) if dia == hoy() else []
        if farmacias:
            fuente = {"nombre": FUENTE, "url": CSV_URL, "licencia": LICENCIA}
        else:
            farmacias = del_colegio(pedir_json(
                c, COLEGIO_URL, fuente=COLEGIO, codificacion="iso-8859-1", method="POST",
                data={"fecha": dia.strftime("%d/%m/%Y"), "pob": "", "p_clave": "", "gua": "1", "search_more": "false"}), dia)
            fuente = {"nombre": COLEGIO, "url": prov["guardias_url"]}
    farmacias, avisos = del_municipio(no_vacia(farmacias, fuente["nombre"]), municipio, prov)
    return {"farmacias": farmacias, "fuente": fuente, "avisos": avisos + [
        "Los horarios de esta fuente son texto libre; inicio y fin son una interpretación."]}
