"""Colegio de Farmacéuticos de Huesca. Ver tests/fixtures/raw/22_NOTAS.md."""

from __future__ import annotations

import datetime as dt
from typing import Any

import httpx
from bs4 import BeautifulSoup

from ..http import cached_bytes, client, pedir_json
from .comun import elegir, farmacia, no_vacia

URL = "https://www.cofhuesca.com/farmacias-de-guardia"
API = "https://www.cofhuesca.com/Procesar/procesar.php?controller=ControllerFarmaciaGuardia&seleccionFarmacia=1"
FUENTE = "Colegio Oficial de Farmacéuticos de Huesca"
PROVINCIAS = {"22"}


def poblaciones(html: bytes) -> list[tuple[str, str]]:
    """El código lleva también la zona de salud, que la consulta necesita: 'poblacion|zona'."""
    sel = BeautifulSoup(html.decode("utf-8", errors="replace"), "html.parser").find("select", id="idPoblacion")
    return [(f"{o['value']}|{o.get('data-zonasalud', '')}", " ".join(o.get_text().split()))
            for o in (sel.find_all("option") if sel else []) if o.get("value")]


def parsear(datos: Any, dia: dt.date) -> list[dict[str, Any]]:
    return [farmacia(
        nombre=d.get("nombre"), direccion=d.get("direccion"), municipio=d.get("poblacion"), zona=d.get("zona"),
        telefono=d.get("telefono"), lat=d.get("latitud"), lon=d.get("longitud"),
        tipo="localizada" if d.get("guardiaLocalizada") == "1" else "presencial", id_fuente=d.get("id"))
        for d in datos or [] if d.get("fecha") == dia.strftime("%d/%m/%Y")]  # a veces añade la del día anterior


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    nombre = None
    poblacion = zona = ""
    with client(transport) as c:
        if municipio:
            form = cached_bytes(c, URL, fuente=FUENTE, ttl=7 * 86400, clave="huesca_form.html")
            codigo, nombre = elegir(poblaciones(form), municipio, prov)
            poblacion, zona = codigo.split("|")
        datos = pedir_json(c, API, fuente=FUENTE, method="POST", data={
            "idPoblacion": poblacion, "idZona": zona, "fecha": dia.strftime("%d/%m/%Y")})
    return {"farmacias": no_vacia(parsear(datos, dia), FUENTE), "municipio_fuente": nombre, "fuente": {"nombre": FUENTE, "url": URL},
            "avisos": ["Las guardias son por zona de salud: puede salir una farmacia de otro municipio.",
                       "Esta fuente no da el horario de la guardia."]}
