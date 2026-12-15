"""Gobierno de Navarra, farmacias de guardia (formulario ASP.NET). Ver tests/fixtures/raw/31_NOTAS.md."""

from __future__ import annotations

import datetime as dt
import json
from typing import Any

import httpx
from bs4 import BeautifulSoup

from ..errors import UsageError
from ..http import client, get_bytes, leer_json, pedir_json
from .comun import FormatoDesconocido, campos_ocultos, elegir, farmacia, hhmm, no_vacia, tramo, variantes

URL = "https://administracionelectronica.navarra.es/FarmaciasGuardia/"
FUENTE = "Gobierno de Navarra"
PROVINCIAS = {"31"}
CAMPO = "ctl00$cphCuerpoPagina$"


def localidades(datos: Any) -> list[tuple[str, str]]:
    if not isinstance(datos, dict):
        raise FormatoDesconocido(FUENTE, "el buscador de localidades")
    return [(str(x["Codigo"]), x["Nombre"]) for x in leer_json((datos.get("d") or "[]").encode(), fuente=FUENTE) or []]


def parsear(html: bytes, dia: dt.date) -> list[dict[str, Any]]:
    soup = BeautifulSoup(html.decode("utf-8", errors="replace"), "html.parser")
    out = []
    for card in soup.select(".card"):
        campos = {}
        for b in card.select(".card-body b"):
            campos[b.get_text().strip(" :")] = " ".join(b.parent.get_text().split(":", 1)[-1].split())
        if not campos.get("Localidad"):
            continue
        # "De 10 a 21 h y De 21 a 10 h": si los tramos se tocan son uno solo.
        tramos: list[list[str]] = []
        for parte in campos.get("Horario", "").split(" y "):
            h = hhmm(parte)
            if len(h) == 2 and tramos and tramos[-1][1] == h[0]:
                tramos[-1][1] = h[1]
            elif len(h) == 2:
                tramos.append(h)
        for h in tramos or [[]]:
            t = tramo(dia, *(h or (None, None)))
            out.append(farmacia(
                nombre=card.find("h3").get_text(), direccion=campos.get("Dirección"), municipio=campos["Localidad"],
                telefono=campos.get("Teléfono"), horario=campos.get("Horario"), inicio=t["inicio"], fin=t["fin"]))
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    if not municipio:
        raise UsageError("Esta provincia necesita el municipio (--municipio).")
    with client(transport) as c:
        encontradas: list[tuple[str, str]] = []
        for v in variantes(municipio, prov["codigo"]):
            encontradas = localidades(pedir_json(
                c, f"{URL}Servicio/ctaLocalidad.aspx/ObtenerLocalidad", fuente=FUENTE,
                params={"nombre": json.dumps(v, ensure_ascii=False)},
                headers={"Content-Type": "application/json; charset=utf-8"}))
            if encontradas:
                break
        cod, nombre = elegir(encontradas, municipio, prov)
        campos = campos_ocultos(BeautifulSoup(get_bytes(c, URL, fuente=FUENTE), "html.parser"))
        html = get_bytes(c, URL, fuente=FUENTE, method="POST", data=campos | {
            CAMPO + "codLocalidad": cod, CAMPO + "txtNombreLocalidad": nombre,
            CAMPO + "dtpFecha$ctl00_cphCuerpoPagina_dtpFecha_txt": dia.strftime("%d/%m/%Y"),
            CAMPO + "btnBuscar": "Buscar por localidad"})
    return {"farmacias": no_vacia(parsear(html, dia), FUENTE), "municipio_fuente": nombre, "fuente": {"nombre": FUENTE, "url": URL},
            "avisos": ["Las guardias son por zona: puede salir una farmacia de otro municipio.",
                       "Muchas guardias no son presenciales: llama antes de ir. Atienden con receta médica."]}
