"""Colegio de Farmacéuticos de Madrid: toda la Comunidad, solo hoy. Ver tests/fixtures/raw/cofm_NOTAS.md."""

from __future__ import annotations

import datetime as dt
import re
from typing import Any

import httpx

from ..http import client, pedir_json
from .comun import del_municipio, farmacia, no_vacia

API = "https://www.cofm.es/rest/farmacias/es?direccion="
FUENTE = "Colegio Oficial de Farmacéuticos de Madrid"


def parsear(datos: Any) -> list[dict[str, Any]]:
    out = []
    for d in datos or []:
        h = re.match(r"(\S+) (\S+?)-(\d{4}-\S+) (\S+)$", d.get("horarioGuardia") or "")
        if not d.get("guardia") or not h:
            continue
        out.append(farmacia(
            direccion=d.get("direccion"), municipio=d.get("poblacion"), codigo_postal=d.get("codigoPostal"),
            telefono=d.get("telefono"), lat=d.get("latitud"), lon=d.get("longitud"),
            horario=d.get("horarioGuardiaDesc"), inicio=f"{h.group(1)}T{h.group(2)}", fin=f"{h.group(3)}T{h.group(4)}",
            id_fuente=d.get("identificador")))
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    with client(transport) as c:
        datos = pedir_json(c, API, fuente=FUENTE)
    del_dia = [f for f in no_vacia(parsear(datos), FUENTE) if f["horario"]["inicio"].startswith(dia.isoformat())]
    farmacias, avisos = del_municipio(del_dia, municipio, prov)
    return {"farmacias": farmacias, "fuente": {"nombre": FUENTE, "url": prov["guardias_url"]},
            "avisos": avisos + ["Esta fuente no publica el nombre de la farmacia: id_fuente es su número en el colegio."]}
