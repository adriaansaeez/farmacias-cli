"""Colegio de Farmacéuticos de Valencia: farmacias abiertas a una hora. Ver tests/fixtures/raw/46_NOTAS.md.

La web no distingue las de guardia: se pregunta por las 23:00, cuando ya han cerrado las de horario normal.
"""

from __future__ import annotations

import datetime as dt
import re
from typing import Any

import httpx
from bs4 import BeautifulSoup

from ..errors import UsageError
from ..http import client, get_bytes
from . import comun
from .comun import farmacia, hhmm, no_vacia, tramo, variantes

URL = "https://www.micof.es/ver/124/"
FUENTE = "Muy Ilustre Colegio Oficial de Farmacéuticos de Valencia"
PROVINCIAS = {"46"}
INCLUYE_NOCHE_ANTERIOR = True  # de madrugada se pregunta por la hora actual


def parsear(html: bytes, dia: dt.date, hora: str) -> list[dict[str, Any]]:
    soup = BeautifulSoup(html.decode("utf-8", errors="replace"), "html.parser")
    out = []
    for item in soup.select(".farmacia-resultados__item"):
        dire = item.select_one(".farmacia-resultados__direccion")
        lineas = [" ".join(p.get_text().split()) for p in item.select(".farmacia-detalle__horario")]
        tel = next((x[4:] for x in lineas if x.startswith("Tel")), None)
        horario = next((x for x in lineas if not x.startswith("Tel") and hhmm(x)), None)
        tramos = [p for p in (hhmm(x) for x in (horario or "").split(",")) if len(p) == 2]
        # El tramo que contiene la hora consultada; «23:59» es medianoche.
        actual = next((p for p in tramos if p[0] <= hora <= p[1]), None)
        t = tramo(dia, actual[0], "00:00" if actual[1] == "23:59" else actual[1]) if actual else tramo(dia, None, None)
        mapa = re.search(r"q=(-?[\d.]+),(-?[\d.]+)", str(item))
        fid = re.search(r"/farmacia/ver/(\d+)/", str(item))
        direccion, _, muni = (dire.get_text() if dire else "").strip().rpartition(". ")
        out.append(farmacia(
            direccion=direccion or muni, municipio=muni if direccion else None, telefono=tel,
            lat=mapa.group(1) if mapa else None, lon=mapa.group(2) if mapa else None, horario=horario,
            inicio=t["inicio"], fin=t["fin"], tipo="abierta", id_fuente=fid.group(1) if fid else None,
            url=f"https://www.micof.es/farmacia/ver/{fid.group(1)}/" if fid else None))
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    if not municipio:
        raise UsageError("Esta provincia necesita el municipio (--municipio).")
    ahora = comun.ahora()
    hora = ahora.strftime("%H:%M") if dia == ahora.date() and ahora.hour < 9 else "23:00"
    with client(transport) as c:
        for nombre in variantes(municipio, prov["codigo"]):
            farmacias = parsear(get_bytes(c, URL, fuente=FUENTE, params={
                "buscarLocalidadCp": nombre, "buscarDistrito": "", "buscarDireccion": "",
                "buscarFecha": f"{dia.strftime('%d/%m/%Y')} {hora}", "buscarGuardia": 1, "buscarLat": "",
                "buscarLng": ""}), dia, hora)
            if farmacias:
                break
    return {"farmacias": no_vacia(farmacias, FUENTE), "municipio_fuente": nombre,
            "fuente": {"nombre": FUENTE, "url": prov["guardias_url"]},
            "avisos": [f"Son las farmacias abiertas a las {hora}: la web no marca cuáles están de guardia y cuáles "
                       "tienen horario ampliado.", "Esta fuente no publica el nombre de la farmacia."]}
