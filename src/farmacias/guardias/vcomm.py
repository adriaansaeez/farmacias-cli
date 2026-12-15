"""Motor «vcomm» de WordPress, en sus dos versiones. Da toda la provincia en una petición.

- Nueva (admin-ajax.php con un nonce público de la página): Almería, Las Palmas y Sevilla.
- Antigua (API REST /wp-json/vcomm con un uuid de cliente que está en la página): Cádiz y Ourense.

Peticiones documentadas en tests/fixtures/raw/04_NOTAS.md, 11_NOTAS.md, 32_NOTAS.md, 35_NOTAS.md y 41_NOTAS.md.
"""

from __future__ import annotations

import datetime as dt
import re
from collections.abc import Iterator
from typing import Any
from urllib.parse import urlsplit

import httpx

from ..errors import UpstreamError
from ..http import client, get_bytes, pedir_json
from .comun import del_municipio, farmacia, no_vacia, sin_repetidas, tramo

NUEVA = {
    "04": ("Colegio Oficial de Farmacéuticos de Almería",
           "https://www.cofalmeria.com/buscador-de-farmacias/?activo_guardias=on"),
    "35": ("Colegio Oficial de Farmacéuticos de Las Palmas", "https://www.coflaspalmas.es/es/buscador-de-farmacias/"),
    "41": ("Real e Ilustre Colegio Oficial de Farmacéuticos de Sevilla",
           "https://www.farmaceuticosdesevilla.es/buscador-de-farmacias/"),
}
ANTIGUA = {
    "11": ("Colegio Oficial de Farmacéuticos de Cádiz", "https://www.cofcadiz.es/farmacias-de-guardia/",
           "soe DESC,hora_entrada ASC"),
    "32": ("Colegio Oficial de Farmacéuticos de Ourense",
           "https://www.cofourense.es/buscador-de-farmacias-de-guardia/", "salida_dia_siguiente DESC,soe ASC"),
}
PROVINCIAS = set(NUEVA) | set(ANTIGUA)


def _fichas(o: Any) -> Iterator[dict[str, Any]]:
    """Las farmacias vienen agrupadas por estado a varios niveles: recorre el JSON y saca las que traen guardias."""
    if isinstance(o, dict):
        if "guardias" in o:
            yield o
        else:
            for v in o.values():
                yield from _fichas(v)
    elif isinstance(o, list):
        for v in o:
            yield from _fichas(v)


def _iso(s: str | None) -> str | None:
    return dt.datetime.fromisoformat(s).isoformat(timespec="minutes") if s else None


def parsear_nueva(datos: Any, dia: dt.date) -> list[dict[str, Any]]:
    out = []
    for d in _fichas(datos):
        for g in d["guardias"] or []:
            ini, fin = _iso(g.get("guardia_horario_fecha_inicio")), _iso(g.get("guardia_horario_fecha_fin"))
            # Cada ficha puede traer también el turno de anoche o el de mañana.
            if not ini or ini[:10] != dia.isoformat():
                continue
            lat, lon = d.get("coordenadas") or (None, None)
            out.append(farmacia(
                nombre=d.get("nombre"), direccion=d.get("direccion"), municipio=d.get("municipio"),
                codigo_postal=d.get("codigo_postal"), telefono=d.get("guardias_telefono") or d.get("telefono"),
                lat=lat, lon=lon, horario=f"De {ini[11:]} a {fin[11:]}" if fin else None, inicio=ini, fin=fin,
                tipo=g.get("tipo_guardia") or "presencial", id_fuente=d.get("uuid")))
    return sin_repetidas(out)


def parsear_antigua(datos: Any, dia: dt.date) -> list[dict[str, Any]]:
    out = []
    for d in (datos or {}).get("informacion") or []:
        c = (d.get("contactos_profesionales") or [{}])[0]
        lat, _, lon = (c.get("coordenadas") or "").strip("[]").partition(",")
        for h in d.get("horarios") or [{}]:
            t = tramo(dia, (h.get("hora_apertura") or "")[:5], (h.get("hora_cierre") or "")[:5])
            out.append(farmacia(
                nombre=d.get("nombre"), direccion=c.get("direccion"), municipio=c.get("municipio"),
                zona=d.get("zona_guardia"), codigo_postal=c.get("codigo_postal"), telefono=c.get("telefono"),
                lat=lat, lon=lon, horario=h.get("tipo"), inicio=t["inicio"], fin=t["fin"], id_fuente=d.get("soe")))
    return sin_repetidas(out)


def _buscar(patron: str, pagina: bytes, fuente: str) -> str:
    m = re.search(patron, pagina.decode("utf-8", errors="replace").replace("\\/", "/"))
    if not m:
        raise UpstreamError(f"La página de {fuente} ha cambiado: no encuentro los datos para consultarla.",
                            hint="Mientras tanto, usa guardias_url.")
    return m.group(1)


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    cod = prov["codigo"]
    with client(transport) as c:
        if cod in NUEVA:
            fuente, url = NUEVA[cod]
            nonce = _buscar(r'vbf_vars\s*=\s*\{\s*"nonce"\s*:\s*"([^"]+)"', get_bytes(c, url, fuente=fuente), fuente)
            base = urlsplit(url)
            farmacias = parsear_nueva(pedir_json(
                c, f"{base.scheme}://{base.netloc}/wp-admin/admin-ajax.php", fuente=fuente, method="POST", data={
                    "action": "bearer_authentication_with_params", "nonce": nonce,
                    "vbf_req_endpoint": "/farmacias-abiertas", "vbf_req_municipio": "",
                    "vbf_req_es_listado_geo": "false", "vbf_req_latitud": "null", "vbf_req_longitud": "null",
                    "vbf_req_solo_guardias": "true", "vbf_req_aplica_filtro_fecha": "true",
                    "vbf_req_fecha": dia.isoformat(), "vbf_req_lang": "es-ES"}), dia)
        else:
            fuente, url, orden = ANTIGUA[cod]
            uuid = _buscar(r"wp-json/vcomm/v1/farmacias/[^\"']*uuid=([^&\"']+)", get_bytes(c, url, fuente=fuente), fuente)
            base = urlsplit(url)
            farmacias = parsear_antigua(pedir_json(
                c, f"{base.scheme}://{base.netloc}/wp-json/vcomm/v1/farmacias/guardia", fuente=fuente, params={
                    "estilo": "completo", "servicios": "", "tipo": "", "orden": orden, "uuid": uuid,
                    "fecha": dia.isoformat(), "limit": 999}), dia)
    farmacias, avisos = del_municipio(no_vacia(farmacias, fuente), municipio, prov)
    return {"farmacias": farmacias, "fuente": {"nombre": fuente, "url": url}, "avisos": avisos}
