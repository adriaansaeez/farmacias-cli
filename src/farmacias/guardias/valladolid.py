"""Colegio de Farmacéuticos de Valladolid (formulario DevExpress). Ver tests/fixtures/raw/47_NOTAS.md."""

from __future__ import annotations

import datetime as dt
import html as htmllib
import re
from typing import Any

import httpx
from bs4 import BeautifulSoup

from ..http import client, get_bytes
from .comun import campos_ocultos, coincide, del_municipio, farmacia, no_vacia, tramo

URL = "https://ciudadanos.farmaceuticosdevalladolid.es/FarmaciasGuardia.aspx"
FUENTE = "Colegio Oficial de Farmacéuticos de Valladolid"
PROVINCIAS = {"47"}
CAMPO = "ctl00$PageContent$"
BOTONES = {"capital": ("BtnCapital", "Guardia en la capital"),
           "nocturna": ("BtnNocturnaCapital", "Guardia nocturna en la capital"),
           "provincia": ("BtnProvincia", "Guardia en la provincia")}


def parsear(contenido: bytes, dia: dt.date, lista: str) -> list[dict[str, Any]]:
    """Los datos están en el array `markers` del mapa; el horario, en el título de cada lista de la página."""
    texto = contenido.decode("utf-8", errors="replace")
    cambio = "10:00" if dia.weekday() >= 5 else "09:30"
    horario, horas = {"capital": (f"De {cambio} a 22:00", (cambio, "22:00")),
                      "nocturna": (f"De 22:00 a {cambio}", ("22:00", cambio)),
                      "provincia": ("Guardia en la provincia (hasta las 22:00 o 24 horas, según la farmacia)",
                                    (None, None))}[lista]
    t = tramo(dia, *horas)
    out = []
    for lat, lon, desc in re.findall(
            r'"lat":\s*\'([^\']*)\',\s*"lng":\s*\'([^\']*)\',\s*"description":\s*\'([^\']*)\'', texto):
        partes = [" ".join(htmllib.unescape(x).split()) for x in re.split(r"<br\s*/?>", desc)]
        if len(partes) < 2:
            continue
        dire, _, muni = partes[1].rpartition(" , ")
        tel = re.search(r"\d{9}", partes[2]) if len(partes) > 2 else None
        out.append(farmacia(nombre=partes[0], direccion=dire.replace(" ,", ","), municipio=muni, lat=lat, lon=lon,
                            telefono=tel.group() if tel else None, horario=horario, inicio=t["inicio"], fin=t["fin"]))
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    if not municipio:
        listas = ["capital", "nocturna", "provincia"]
    else:
        listas = ["capital", "nocturna"] if coincide("Valladolid", municipio) else ["provincia"]
    milisegundos = int(dt.datetime.combine(dia, dt.time(), dt.UTC).timestamp() * 1000)
    farmacias = []
    with client(transport) as c:
        campos = campos_ocultos(BeautifulSoup(get_bytes(c, URL, fuente=FUENTE), "html.parser"))
        for lista in listas:
            boton, valor = BOTONES[lista]
            farmacias += no_vacia(parsear(get_bytes(c, URL, fuente=FUENTE, method="POST", data=campos | {
                CAMPO + boton: valor, CAMPO + "BtnFecha": dia.strftime("%d/%m/%Y"),
                # Sin este estado, el control de fecha de la web se queda en hoy.
                CAMPO + "BtnFecha$State": htmllib.escape(
                    f'{{"rawValue":"{milisegundos}","useMinDateInsteadOfNull":false}}')}), dia, lista), FUENTE)
    avisos: list[str] = []
    if listas == ["provincia"]:
        farmacias, avisos = del_municipio(farmacias, municipio, prov)
        avisos.append("La fuente no dice aquí si la guardia es solo diurna, de 24 horas o localizada: llama antes.")
    else:
        avisos.append("En la capital el cambio es a las 9:30 en laborables y a las 10:00 en fines de semana y "
                      "festivos; aquí no se tienen en cuenta los festivos entre semana.")
    return {"farmacias": farmacias, "fuente": {"nombre": FUENTE, "url": URL}, "avisos": avisos}
