"""Colegio de Farmacéuticos de Pontevedra: JSON de toda la provincia. Ver tests/fixtures/raw/36_NOTAS.md."""

from __future__ import annotations

import datetime as dt
from typing import Any

import httpx

from ..http import client, pedir_json
from .comun import del_municipio, farmacia, hhmm, no_vacia, tramo

URL = "https://farmacias.cofpo.org/farmaciasguardia.php"
FUENTE = "Colegio Oficial de Farmacéuticos de Pontevedra"
PROVINCIAS = {"36"}


def parsear(datos: Any, dia: dt.date) -> list[dict[str, Any]]:
    out = []
    for d in datos or []:
        if d.get("fecha") != dia.isoformat():  # trae también el turno nocturno del día anterior
            continue
        horas = hhmm(d.get("observaciones") or "")
        obs = d.get("observaciones")
        if d.get("tipo") == "Nocturno" and horas and horas[0] < "20:00":
            horas, obs = [], None  # en los turnos de noche, a veces repite el horario de día
        t = tramo(dia, *(horas[:2] if len(horas) >= 2 else (None, None)))
        out.append(farmacia(
            nombre=d.get("nombre"), direccion=d.get("direccion"), municipio=d.get("municipio"),
            telefono=d.get("telefono"), lat=d.get("latitud"), lon=d.get("longitud"),
            horario=" ".join(x for x in (d.get("tipo"), obs) if x), inicio=t["inicio"],
            fin=t["fin"], id_fuente=d.get("id")))
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    with client(transport) as c:
        datos = pedir_json(c, URL, fuente=FUENTE, method="POST",
                           data={"search_idmunicipio": "", "search_fecha": dia.strftime("%d/%m/%Y")})
    farmacias, avisos = del_municipio(no_vacia(parsear(datos, dia), FUENTE), municipio, prov)
    return {"farmacias": farmacias, "fuente": {"nombre": FUENTE, "url": prov["guardias_url"]},
            "avisos": avisos + ["La fuente no da las horas del turno nocturno."]}
