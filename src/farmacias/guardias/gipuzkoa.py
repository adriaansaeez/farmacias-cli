"""Colegio de Farmacéuticos de Gipuzkoa. Ver tests/fixtures/raw/20_NOTAS.md."""

from __future__ import annotations

import datetime as dt
from typing import Any

import httpx
from bs4 import BeautifulSoup

from ..http import cached_bytes, client, pedir_json
from .comun import elegir, farmacia, hhmm, no_vacia, opciones_select, tramo

API = "https://cofgipuzkoa.pretools.net"
FUENTE = "Colegio Oficial de Farmacéuticos de Gipuzkoa"
PROVINCIAS = {"20"}


def parsear(datos: Any, dia: dt.date) -> list[dict[str, Any]]:
    out = []
    for d in datos or []:
        if d.get("tipo") == "13h":  # horario ampliado de 9:00 a 22:00, no es guardia
            continue
        horas = hhmm(d.get("horario") or "")
        t = tramo(dia, *(horas[:2] if len(horas) >= 2 else (None, None)))
        out.append(farmacia(
            nombre=d.get("nombre"), direccion=d.get("direccion"), municipio=d.get("poblacion"),
            telefono=d.get("telefono"), lat=d.get("latitud"), lon=d.get("longitud"), horario=d.get("horario"),
            inicio=t["inicio"], fin=t["fin"], id_fuente=d.get("id")))
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    with client(transport) as c:
        form = cached_bytes(c, prov["guardias_url"], fuente=FUENTE, ttl=7 * 86400, clave="gipuzkoa_form.html")
        # El código es el par de zonas (día, noche) del municipio.
        soup = BeautifulSoup(form.decode("utf-8", errors="replace"), "html.parser")
        zonas, nombre = elegir(opciones_select(soup, id="municipio"), municipio, prov)
        festivos: list[Any] = []
        for z in dict.fromkeys(zonas.split(",")):
            festivos += pedir_json(c, f"{API}/festivos/{z}", fuente=FUENTE, method="POST",
                                   json={"fechaInicio": dia.isoformat(), "fechaFin": dia.isoformat()}) or []
        datos = pedir_json(c, f"{API}/buscarFarmaciasGuardia", fuente=FUENTE, method="POST",
                           json={"municipio": zonas, "fecha": dia.isoformat(), "festivos": festivos})
    return {"farmacias": no_vacia(parsear(datos, dia), FUENTE), "municipio_fuente": nombre,
            "fuente": {"nombre": FUENTE, "url": prov["guardias_url"]},
            "avisos": ["Las guardias son por zona: puede salir una farmacia de otro municipio.",
                       "No se incluyen las farmacias con horario ampliado de 9:00 a 22:00."]}
