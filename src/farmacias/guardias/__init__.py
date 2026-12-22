"""Farmacias de guardia: elige el adaptador de cada provincia y, si no hay, da la web oficial.

Cada adaptador lee una familia de portales (ver docs/reconocimiento-fuentes.md). Si no hay adaptador, o la
consulta queda fuera de lo que su fuente publica, la respuesta lo dice con `cobertura: "enlace_oficial"` y
`farmacias: null`, para que un agente nunca confunda "no lo sé" con "no hay ninguna de guardia".
"""

from __future__ import annotations

import datetime as dt
from types import ModuleType
from typing import Any

import httpx

from ..errors import CLIError, UsageError
from ..territorio import PROVINCIAS
from ..territorio import buscar_municipio, provincia_de_municipio
from ..territorio import provincia as buscar_provincia
from . import (
    alava, alicante, asturias, avila, balears, bizkaia, caceres, cantabria, castellon, cgcof, cofcam, cordoba,
    coruna, gipuzkoa, girona, huelva, huesca, jaen, lleida, madrid, murcia, navarra, pontevedra, segovia,
    soria, tarragona, tenerife, teruel, valencia, valladolid, vcomm, zamora)
from .comun import HORAS_SUPUESTAS, MADRID, FormatoDesconocido, SinCobertura

ADAPTADORES: list[ModuleType] = [
    cgcof, cofcam, vcomm, madrid, castellon, asturias, alava, alicante, avila, balears, bizkaia, caceres,
    cantabria, cordoba, coruna, gipuzkoa, girona, huelva, huesca, jaen, lleida, murcia, navarra, pontevedra,
    segovia, soria, tarragona, tenerife, teruel, valencia, valladolid, zamora]
POR_PROVINCIA: dict[str, ModuleType] = {cod: m for m in ADAPTADORES for cod in m.PROVINCIAS}

# Provincias sin adaptador en las que se sabe por qué.
MOTIVOS = {
    "08": "La web de guardias de Barcelona rechaza las consultas automáticas.",
    "18": "Granada publica un PDF por localidad, con excepciones en texto libre, que no se puede leer con seguridad.",
    "24": "El servicio de guardias de León no respondía cuando se estudió (15/12/2026) y todavía no se puede leer.",
    "27": "El buscador de Lugo exige un captcha, y esta herramienta no los resuelve.",
    "34": "Palencia publica un PDF por zona que no se puede leer con seguridad.",
}

CANARIAS = {"35", "38"}

# Antes de esta hora siguen abiertas guardias que empezaron ayer (los turnos cambian entre las 9:00 y las 10:00).
HORA_CAMBIO_TURNO = dt.time(10, 0)

AVISO_GENERAL = ("Los turnos pueden cambiar a última hora: si es importante, llama antes a la farmacia o consulta "
                 "guardias_url. En una urgencia sanitaria, llama al 112.")


def adaptador_de(codigo: str) -> str | None:
    m = POR_PROVINCIA.get(codigo)
    return m.__name__.rsplit(".", 1)[-1] if m else None


def guardia(provincia: str | None = None, fecha: str | None = None, municipio: str | None = None, *,
            transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    municipio = (municipio or "").strip() or None
    municipio_ine = None
    if provincia:
        p = buscar_provincia(provincia)
        candidatos = [m for m in buscar_municipio(municipio) if m["provincia"] == p["codigo"]] if municipio else []
        municipio_ine = candidatos[0] if candidatos else None
    elif municipio:
        p, municipio_ine = provincia_de_municipio(municipio)
    else:
        raise UsageError("Indica el municipio (--municipio), la provincia (--provincia) o los dos.")
    ahora = _ahora_en(p["codigo"])
    if fecha:
        try:
            dia = dt.date.fromisoformat(fecha)
        except ValueError as e:
            raise UsageError("La fecha va en formato YYYY-MM-DD.") from e
    else:
        dia = ahora.date()
    base: dict[str, Any] = {
        "provincia": {"codigo": p["codigo"], "nombre": p["nombre"], "comunidad": p["comunidad"]},
        "municipio": municipio,
        "municipio_ine": {"codigo": municipio_ine["codigo"], "nombre": municipio_ine["nombre"]} if municipio_ine else None,
        "fecha": dia.isoformat(),
        "guardias_url": p["guardias_url"],
    }
    modulo = POR_PROVINCIA.get(p["codigo"])
    motivo = MOTIVOS.get(p["codigo"], "Todavía no leo los turnos de esta provincia.")
    if modulo is not None:
        try:
            r = modulo.consultar(p, dia, municipio, transport=transport)
        except SinCobertura as e:
            motivo = e.motivo
        except FormatoDesconocido as e:
            # La web respondió algo que no sabemos leer: no es lo mismo que "no hay ninguna de guardia".
            motivo = f"No he podido leer la web de turnos. {e.message}"
        else:
            farmacias = r["farmacias"]
            avisos = list(r.get("avisos") or [])
            if (dia == ahora.date() and ahora.time() < HORA_CAMBIO_TURNO
                    and not getattr(modulo, "INCLUYE_NOCHE_ANTERIOR", False) and not r.get("incluye_noche_anterior")):
                de_ayer, aviso_ayer = _de_ayer_aun_abiertas(modulo, p, dia, municipio, transport, ahora)
                farmacias = de_ayer + farmacias
                if aviso_ayer:
                    avisos.append(aviso_ayer)
            if dia == ahora.date():
                for f in farmacias:
                    f["abierta_ahora"] = _abierta(f, ahora)
            if HORAS_SUPUESTAS not in avisos and any(
                    f["tipo"] == "presencial" and not f["horario"]["inicio"] for f in farmacias):
                avisos.append(HORAS_SUPUESTAS)
            if not farmacias:
                avisos.insert(0, "La fuente oficial no lista ninguna farmacia de guardia para esta consulta. "
                                 "Comprueba el municipio y la fecha, o consulta guardias_url.")
            return base | {
                "cobertura": "turnos",
                "adaptador": adaptador_de(p["codigo"]),
                "municipio_fuente": r.get("municipio_fuente"),
                "total": len(farmacias),
                "farmacias": farmacias,
                "fuente": r["fuente"],
                "avisos": avisos,
                "aviso": AVISO_GENERAL,
            }
    return base | {
        "cobertura": "enlace_oficial",
        "adaptador": None,
        "farmacias": None,
        "aviso": (f"{motivo} Consulta la web oficial de guardias_url. farmacias es null porque no se ha "
                  "consultado, no porque no haya ninguna de guardia. En una urgencia sanitaria, llama al 112."),
    }


def _ahora() -> dt.datetime:
    return dt.datetime.now(MADRID).replace(tzinfo=None)


def _ahora_en(provincia: str) -> dt.datetime:
    """La hora de pared de la provincia: Canarias va una hora por detrás de la península todo el año."""
    return _ahora() - dt.timedelta(hours=1) if provincia in CANARIAS else _ahora()


def _abierta(f: dict[str, Any], ahora: dt.datetime) -> bool | None:
    """True/False si se sabe por el horario; None si la fuente no da horas (p. ej. guardias localizadas)."""
    h = f["horario"]
    if not h["inicio"] or not h["fin"]:
        return None
    return dt.datetime.fromisoformat(h["inicio"]) <= ahora < dt.datetime.fromisoformat(h["fin"])


def _de_ayer_aun_abiertas(modulo: ModuleType, p: dict[str, str], dia: dt.date, municipio: str | None,
                          transport: httpx.BaseTransport | None,
                          ahora: dt.datetime) -> tuple[list[dict[str, Any]], str | None]:
    """De madrugada, las guardias de 24 h o de noche que empezaron ayer siguen abiertas: las añadimos.

    Si no se pueden leer, se dice en un aviso: puede faltar justo la que sigue abierta ahora.
    """
    try:
        r = modulo.consultar(p, dia - dt.timedelta(days=1), municipio, transport=transport)
    except (SinCobertura, CLIError) as e:
        motivo = e.motivo if isinstance(e, SinCobertura) else e.message
        return [], ("No he podido leer las guardias que empezaron ayer y pueden seguir abiertas ahora "
                    f"({motivo}). Puede faltar la de esta noche: consulta guardias_url o llama antes.")
    out = []
    for f in r["farmacias"]:
        h = f["horario"]
        if h["fin"]:
            if dt.datetime.fromisoformat(h["fin"]) > ahora:
                out.append(f)
        elif not (h["texto"] or "").lower().startswith("diurn"):
            # Sin hora de fin no se puede descartar: mejor enseñarla diciendo de qué día es.
            h["texto"] = f"{h['texto'] or 'Sin horario'} (guardia que empezó el {dia - dt.timedelta(days=1)})"
            out.append(f)
    return out, None


def provincias() -> dict[str, Any]:
    lista = [p | {"lee_turnos": p["codigo"] in POR_PROVINCIA} for p in PROVINCIAS]
    return {"total": len(lista), "con_turnos": sum(p["lee_turnos"] for p in lista), "provincias": lista}
