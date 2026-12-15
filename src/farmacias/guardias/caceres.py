"""Colegio de Farmacéuticos de Cáceres: farmacias abiertas ahora. Ver tests/fixtures/raw/10_NOTAS.md."""

from __future__ import annotations

import datetime as dt
import re
from typing import Any

import httpx
from bs4 import BeautifulSoup

from ..errors import UpstreamError
from ..http import client, get_bytes
from . import comun
from .comun import SinCobertura, elegir, farmacia, hhmm, no_vacia, opciones_select, tramo

URL = "https://farmacias.cofcaceres.es/"
FUENTE = "Colegio Oficial de Farmacéuticos de Cáceres"
PROVINCIAS = {"10"}
INCLUYE_NOCHE_ANTERIOR = True  # responde por el momento de la consulta
DIAS = ["Lunes a Viernes"] * 5 + ["Sábados", "Domingos"]


def parsear(html: bytes, ahora: dt.datetime) -> list[dict[str, Any]]:
    soup = BeautifulSoup(html.decode("utf-8", errors="replace"), "html.parser")
    out = []
    for item in soup.select(".row-item-listado-farmacia"):
        nombre = item.find("strong")
        marca = item.find("i", class_="fa-map-marker-alt")
        if not nombre or not marca:
            continue
        partes = [" ".join(p.split()) for p in marca.parent.get_text().split(",")]
        cp = next((i for i, p in enumerate(partes) if re.fullmatch(r"\d{5}", p)), None)
        tel = item.find("i", class_="fa-phone")
        tels = re.findall(r"\d{9}", tel.parent.get_text()) if tel else []
        tramos: list[list[str]] = []
        for li in item.find_all("li"):
            titulo = li.find("span", recursive=False)
            if titulo and " ".join(titulo.get_text().split()) == DIAS[ahora.weekday()] and li.find("ul"):
                tramos = [h for h in (hhmm(x.get_text()) for x in li.find("ul").find_all("li")) if len(h) == 2]
        hora = ahora.strftime("%H:%M")
        actual = next((h for h in tramos if h[0] <= hora <= h[1]), None)
        t = tramo(ahora.date(), actual[0], "00:00" if actual[1] == "23:59" else actual[1]) if actual \
            else tramo(ahora.date(), None, None)
        mapa = re.search(r"maps/dir//(-?[\d.]+),(-?[\d.]+)", str(item))
        out.append(farmacia(
            nombre=nombre.get_text(), direccion=", ".join(partes[:cp]) if cp else ", ".join(partes),
            codigo_postal=partes[cp] if cp else None, municipio=partes[cp + 1] if cp and cp + 1 < len(partes) else None,
            telefono=tels[0] if tels else None, lat=mapa.group(1) if mapa else None, lon=mapa.group(2) if mapa else None,
            horario=" y ".join(f"{a}-{b}" for a, b in tramos), inicio=t["inicio"], fin=t["fin"], tipo="abierta"))
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    ahora = comun.ahora()
    if dia != ahora.date():
        raise SinCobertura("La web de Cáceres solo dice qué farmacias están abiertas en este momento.")
    with client(transport) as c:  # guarda la cookie de sesión entre las dos peticiones
        soup = BeautifulSoup(get_bytes(c, URL, fuente=FUENTE), "html.parser")
        token = soup.find("input", attrs={"name": "_token"})
        if not token:
            raise UpstreamError(f"La página de {FUENTE} ha cambiado: no encuentro el formulario.",
                                hint="Mientras tanto, usa guardias_url.")
        cod, nombre = elegir(opciones_select(soup, name="municipio_id"), municipio, prov)
        html = get_bytes(c, f"{URL}buscar-farmacias-por-municipios", fuente=FUENTE, method="POST",
                         data={"_token": token["value"], "municipio_id": cod, "buscar_abiertas": "1"})
    return {"farmacias": no_vacia(parsear(html, ahora), FUENTE), "municipio_fuente": nombre, "fuente": {"nombre": FUENTE, "url": URL},
            "avisos": ["Son las farmacias abiertas en este momento, no una lista de guardias: la web no marca cuáles "
                       "lo están. Para saber cuál cubre la noche, consulta de noche."]}
