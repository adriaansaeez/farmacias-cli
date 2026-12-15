"""Colegio de Farmacéuticos de Cantabria: JSON con el calendario por zonas. Ver tests/fixtures/raw/39_NOTAS.md."""

from __future__ import annotations

import datetime as dt
import re
from typing import Any

import httpx

from ..http import cached_bytes, client, leer_json
from .comun import FormatoDesconocido, SinCobertura, del_municipio, farmacia, hhmm, sin_repetidas, tramo

URL = "https://cofcantabria.org/cofguardiasclient/"
FUENTE = "Colegio Oficial de Farmacéuticos de Cantabria"
PROVINCIAS = {"39"}


def parsear(datos: Any, telefonos: Any, dia: dt.date) -> list[dict[str, Any]]:
    tels = {(t["name"], t["address"]): t.get("phone") for t in telefonos or []}
    vistas: dict[tuple[Any, ...], dict[str, Any]] = {}
    for z in datos.get("zones") or []:
        for d in (z.get("schedule") or {}).get(dia.isoformat()) or []:
            # La localidad va delante de la dirección: "(SANTANDER) CL. ALTA, 80".
            localidad, dire = re.match(r"^(?:\(([^)]*)\))?\s*(.*)$", d.get("address") or "").groups()
            horas = hhmm(d.get("hours") or "")
            t = tramo(dia, *(horas[:2] if len(horas) >= 2 else (None, None)))
            f = farmacia(nombre=d.get("name"), direccion=dire, municipio=localidad, zona=z.get("name"),
                         telefono=d.get("phone") or tels.get((d.get("name"), d.get("address"))),
                         horario=d.get("hours"), inicio=t["inicio"], fin=t["fin"], id_fuente=d.get("n"))
            # La misma farmacia puede cubrir varias zonas.
            previa = vistas.setdefault((f["id_fuente"], t["inicio"], d.get("hours")), f)
            if previa is not f:
                previa["zona"] += f", {f['zona']}"
    return sin_repetidas(list(vistas.values()))


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    with client(transport) as c:
        datos, telefonos = (leer_json(cached_bytes(c, f"{URL}data/{n}.json", fuente=FUENTE, ttl=6 * 3600,
                                                   clave=f"cantabria_{n}.json"), fuente=FUENTE)
                            for n in ("guardias", "telefonos"))
    if not isinstance(datos, dict) or not datos.get("zones"):
        raise FormatoDesconocido(FUENTE, 'la lista "zones"')
    farmacias = parsear(datos, telefonos, dia)
    if not farmacias:
        raise SinCobertura(f"El calendario de Cantabria no trae guardias para el {dia.isoformat()}.")
    farmacias, avisos = del_municipio(farmacias, municipio, prov)
    return {"farmacias": farmacias, "fuente": {"nombre": FUENTE, "url": URL}, "avisos": avisos}
