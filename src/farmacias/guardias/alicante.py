"""Colegio de Farmacéuticos de Alicante: API JSON por zona de guardia. Ver tests/fixtures/raw/03_NOTAS.md."""

from __future__ import annotations

import datetime as dt
from typing import Any

import httpx

from ..http import cached_bytes, client, leer_json, pedir_json
from .comun import elegir, farmacia, no_vacia, tramo

API = "https://cofalicante.com/wp-json/wp-cofa/v2"
FUENTE = "Colegio Oficial de Farmacéuticos de la provincia de Alicante"
PROVINCIAS = {"03"}


def parsear(datos: Any, dia: dt.date) -> list[dict[str, Any]]:
    out = []
    for d in ((datos or {}).get("data") or {}).get("pharmacies") or []:
        if d.get("open") == "yesterday":  # la guardia de anoche, que acaba la mañana del día pedido
            continue
        t = tramo(dia, d.get("from"), d.get("until"))
        out.append(farmacia(
            nombre=d.get("name"), direccion=d.get("address"), municipio=d.get("location"), codigo_postal=d.get("pc"),
            telefono=d.get("phone"), horario=f"De {d.get('from')} a {d.get('until')}", inicio=t["inicio"],
            fin=t["fin"], id_fuente=d.get("code")))
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    with client(transport) as c:
        zonas = leer_json(cached_bytes(c, f"{API}/locations", fuente=FUENTE, ttl=7 * 86400,
                                       clave="alicante_zonas.json"), fuente=FUENTE)
        zona, nombre = elegir([(z["value"], z["name"]) for z in zonas], municipio, prov)
        datos = pedir_json(c, f"{API}/pharmacies", fuente=FUENTE, params={"d": dia.isoformat(), "l": zona})
    return {"farmacias": no_vacia(parsear(datos, dia), FUENTE), "municipio_fuente": nombre,
            "fuente": {"nombre": FUENTE, "url": prov["guardias_url"]},
            "avisos": ["Las guardias son por zona: puede salir una farmacia de un pueblo vecino.",
                       "Esta fuente no da el teléfono."]}
