"""Colegio de Farmacéuticos de Zamora: calendario mensual de la capital. Ver tests/fixtures/raw/49_NOTAS.md."""

from __future__ import annotations

import datetime as dt
from typing import Any

import httpx
from bs4 import BeautifulSoup

from ..http import client, get_bytes
from .comun import SinCobertura, coincide, farmacia

# La ruta parece de administración, pero es la página pública que enlaza la portada del colegio.
URL = "https://cofzamora.es/admin/config/media/ver_mes_completo"
FUENTE = "Colegio Oficial de Farmacéuticos de Zamora"
PROVINCIAS = {"49"}


def parsear(html: bytes, dia: dt.date) -> list[dict[str, Any]]:
    soup = BeautifulSoup(html.decode("utf-8", errors="replace"), "html.parser")
    anio = soup.select_one("select[name=listaAnios] option[selected]")
    mes = soup.select_one("select[name=listaMeses] option[selected]")
    if not anio or not mes or (int(anio["value"]), int(mes["value"])) != (dia.year, dia.month):
        return []  # la web no ha aplicado el mes pedido
    out = []
    for td in soup.select("table td"):
        etiquetas = td.find_all("label", recursive=False)
        if not etiquetas or etiquetas[0].get_text().strip() != str(dia.day):
            continue
        for d in td.find_all("details", recursive=False):
            turno = d.find_previous_sibling("label").get_text().strip()
            campos = dict(x.get_text().split(":", 1) for x in d.find_all("label") if ":" in x.get_text())
            out.append(farmacia(nombre=campos.get("Nombre"), direccion=campos.get("Dirección"), municipio="Zamora",
                                telefono=campos.get("Teléfono"), horario=turno))
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    if municipio and not coincide("Zamora", municipio):
        raise SinCobertura("La web de Zamora devuelve siempre las guardias de la capital, aunque se pida otra zona.")
    with client(transport) as c:
        soup = BeautifulSoup(get_bytes(c, URL, fuente=FUENTE), "html.parser")
        ocultos = {i["name"]: i.get("value", "") for i in soup.select("form.vista-mes-completo-settings input")
                   if i.get("name", "").startswith("form_")}
        html = get_bytes(c, URL, fuente=FUENTE, method="POST", data=ocultos | {
            "zonasGuardia": "Zamora Capital", "listaMeses": f"{dia.month:02d}", "listaAnios": str(dia.year),
            "formatoFolio": "A4", "op": "Mostrar calendario"})
    farmacias = parsear(html, dia)
    if not farmacias:
        raise SinCobertura(f"El calendario de Zamora no trae guardias para el {dia.isoformat()}.")
    return {"farmacias": farmacias, "fuente": {"nombre": FUENTE, "url": URL},
            "avisos": ["Solo Zamora capital.", "La fuente dice «Diurna» o «Nocturna», sin horas."]}
