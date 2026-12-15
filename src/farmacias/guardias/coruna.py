"""Colegio de Farmacéuticos de A Coruña. Ver tests/fixtures/raw/15_NOTAS.md."""

from __future__ import annotations

import datetime as dt
from typing import Any

import httpx
from bs4 import BeautifulSoup

from ..errors import UpstreamError
from ..http import client, get_bytes, pedir_json
from .comun import elegir, farmacia, hhmm, opciones_select, tramo

URL = "https://www.cofc.es/farmacia/index"
FUENTE = "Colegio Oficial de Farmacéuticos de A Coruña"
PROVINCIAS = {"15"}


def parsear(datos: Any, dia: dt.date) -> list[dict[str, Any]]:
    out = []
    for d in (datos or {}).get("listadoTodas") or []:
        horas = hhmm(d.get("horario") or "")
        t = tramo(dia, *(horas[:2] if len(horas) >= 2 else (None, None)))
        if t["fin"] and "posterior" in d["horario"] and t["fin"][:10] == dia.isoformat():
            # "00:00 - 09:30 (día posterior)": todo el día y hasta la mañana siguiente.
            t["fin"] = f"{dia + dt.timedelta(days=1)}{t['fin'][10:]}"
        if "24 horas" in (d.get("horario") or "").lower():
            t = tramo(dia, "00:00", "00:00")
        dire = " ".join(x for x in (d.get("direccion"), f"({d['direccionAnexo']})" if d.get("direccionAnexo") else "") if x)
        out.append(farmacia(
            nombre=d.get("nombre"), direccion=dire, municipio=d.get("nombrePoblacion"),
            zona=d.get("nombreParroquia") or d.get("nombreLugar"), telefono=d.get("telefono"), lat=d.get("latitud"),
            lon=d.get("longitud"), horario=d.get("horario"), inicio=t["inicio"], fin=t["fin"],
            id_fuente=d.get("numFarmacia")))
    return out


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    with client(transport) as c:  # el cliente guarda la cookie antifalsificación entre las dos peticiones
        soup = BeautifulSoup(get_bytes(c, URL, fuente=FUENTE), "html.parser")
        sel = soup.find("select", attrs={"name": "IdPoblacionFiltro"})
        form = sel.find_parent("form") if sel else None
        token = form.find("input", attrs={"name": "__RequestVerificationToken"}) if form else None
        if not token:
            raise UpstreamError(f"La página de {FUENTE} ha cambiado: no encuentro el formulario.",
                                hint="Mientras tanto, usa guardias_url.")
        cod, nombre = elegir([o for o in opciones_select(soup, name="IdPoblacionFiltro") if o[0] != "0"], municipio, prov)
        datos = pedir_json(c, URL, fuente=FUENTE, method="POST", headers={"X-Requested-With": "XMLHttpRequest"}, data={
            "IdPoblacionFiltro": cod, "FechaBusqueda": dia.strftime("%d/%m/%Y"), "LatitudFiltro": "",
            "LongitudFiltro": "", "__RequestVerificationToken": token["value"]})
    return {"farmacias": parsear(datos, dia), "municipio_fuente": nombre,
            "fuente": {"nombre": FUENTE, "url": URL}, "avisos": []}
