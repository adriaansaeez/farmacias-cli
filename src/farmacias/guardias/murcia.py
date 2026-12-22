"""Colegio de Farmacéuticos de la Región de Murcia. Ver tests/fixtures/raw/30_NOTAS.md.

La API da el estado de hoy de las 582 farmacias. Para otro día hay que pedir el calendario de cada una, así que
solo se hace en municipios con pocas farmacias.
"""

from __future__ import annotations

import datetime as dt
from typing import Any

import httpx

from ..http import client, pedir_json
from . import comun
from .comun import (
    FormatoDesconocido, SinCobertura, coincide, del_municipio, farmacia, hhmm, no_vacia, tramo, variantes)

API = "https://guardias.cofrm.com/api/pharmacies"
FUENTE = "Colegio Oficial de Farmacéuticos de la Región de Murcia"
PROVINCIAS = {"30"}
MAX_CALENDARIOS = 12


def ficha(d: dict[str, Any], **kw: Any) -> dict[str, Any]:
    # `municipality` es "36 - San Pedro del Pinatar"; `town` es el pueblo o la pedanía.
    return farmacia(nombre=d.get("name"), direccion=d.get("address"), zona=d.get("town"),
                    municipio=(d.get("municipality") or "").partition(" - ")[2] or d.get("town"),
                    codigo_postal=d.get("postalCode"), telefono=d.get("phone"), id_fuente=d.get("pharmacyNumber"), **kw)


def parsear(datos: Any, dia: dt.date) -> list[dict[str, Any]]:
    """Hoy: las que están de guardia y las que abren las 24 horas, que la web no marca como guardia."""
    out = []
    for d in datos or []:
        texto = d.get("currentDaySchedule") or ""
        horas = hhmm(texto)
        todo_el_dia = horas == ["00:00", "23:59"]
        if not d.get("isOnCallRotation") and not todo_el_dia:
            continue
        fin = "00:00" if horas and horas[-1] == "23:59" else horas[-1] if horas else None
        t = tramo(dia, horas[0] if horas else None, fin)
        out.append(ficha(d, horario=texto, inicio=t["inicio"], fin=t["fin"],
                         tipo="presencial" if d.get("isOnCallRotation") else "24 horas"))
    return out


def de_calendario(d: dict[str, Any], calendario: Any, dia: dt.date) -> list[dict[str, Any]]:
    if not isinstance(calendario, list):
        raise FormatoDesconocido(FUENTE, "la lista del calendario")
    return [ficha(d, horario=f"De {x['start'][11:16]} a {x['end'][11:16]}", inicio=x["start"], fin=x["end"])
            for x in calendario
            if (x.get("title") or "").startswith("On-Call") and x["start"][:10] == dia.isoformat()]


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    fuente = {"nombre": FUENTE, "url": "https://guardias.cofrm.com/"}
    with client(transport) as c:
        if dia != comun.hoy() and not municipio:
            raise SinCobertura("Para otra fecha, la web de Murcia obliga a mirar farmacia por farmacia: indica el "
                               "municipio.")
        datos = no_vacia(pedir_json(c, API, fuente=FUENTE, params={"town": "MURCIA"}), FUENTE)  # devuelve toda la Región
        if dia == comun.hoy():
            farmacias, avisos = del_municipio(no_vacia(parsear(datos, dia), FUENTE), municipio, prov)
            return {"farmacias": farmacias, "fuente": fuente, "avisos": avisos + [
                "tipo «24 horas»: abre siempre, aunque la web no la marca de guardia.",
                "Si el horario acaba a medianoche, la guardia puede seguir hasta la mañana siguiente."]}
        vs = variantes(municipio or "", prov["codigo"])
        suyas = [d for d in datos or [] if any(coincide(v, (d.get("municipality") or "").partition(" - ")[2])
                                               or coincide(v, d.get("town") or "") for v in vs)]
        # Sin farmacias que coincidan no se sabe si no tiene o si la fuente escribe el nombre de otra manera.
        if not suyas:
            raise SinCobertura(f"No encuentro {municipio} entre las farmacias de la Región de Murcia.")
        if len(suyas) > MAX_CALENDARIOS:
            raise SinCobertura(f"Para otra fecha hay que mirar el calendario de las {len(suyas)} farmacias de "
                               f"{municipio}, y son demasiadas peticiones.")
        farmacias = []
        for d in suyas:
            farmacias += de_calendario(d, pedir_json(c, f"{API}/{d['id']}/calendar", fuente=FUENTE), dia)
    if not farmacias:
        raise SinCobertura(f"Los calendarios de las farmacias de {municipio} no traen guardias para el {dia}.")
    return {"farmacias": farmacias, "fuente": fuente, "avisos": []}
