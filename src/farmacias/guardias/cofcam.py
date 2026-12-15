"""API JSON de guardias de los colegios de Castilla-La Mancha (farmaciasdeguardia.cofcam.es).

Cubre Albacete, Ciudad Real, Cuenca, Guadalajara y Toledo, con nombre, teléfono y coordenadas.
Peticiones documentadas en tests/fixtures/raw/cofcam_NOTAS.md.
"""

from __future__ import annotations

import datetime as dt
from typing import Any

import httpx

from ..http import client, get_json
from .comun import FormatoDesconocido, coincide, farmacia

API = "https://farmaciasdeguardia.cofcam.es/api.php"
FUENTE = "Colegios de Farmacéuticos de Castilla-La Mancha (COFCAM)"
# La fuente ya incluye los turnos que empezaron la noche anterior.
INCLUYE_NOCHE_ANTERIOR = True
PROVINCIAS = {"02": "Albacete", "13": "Ciudad Real", "16": "Cuenca", "19": "Guadalajara", "45": "Toledo"}


def convertir(d: dict[str, Any]) -> dict[str, Any]:
    ini = f"{d.get('fecha_inicio')}T{d.get('hora_inicio')}" if d.get("fecha_inicio") and d.get("hora_inicio") else None
    fin = f"{d.get('fecha_fin')}T{d.get('hora_fin')}" if d.get("fecha_fin") and d.get("hora_fin") else None
    if ini and fin and fin <= ini:  # por si algún turno trae la fecha de fin sin avanzar
        fin = (dt.datetime.fromisoformat(fin) + dt.timedelta(days=1)).isoformat(timespec="minutes")
    texto = f"De {d.get('hora_inicio')} a {d.get('hora_fin')}" if d.get("hora_inicio") else None
    return farmacia(
        nombre=d.get("nombre"), direccion=d.get("domicilio"), municipio=d.get("localidad"), zona=d.get("zona"),
        telefono=d.get("telefono"), lat=d.get("lat"), lon=d.get("lng"), horario=texto, inicio=ini, fin=fin,
        tipo="localizada" if d.get("guardia_localizada") else "presencial", id_fuente=d.get("numero_farmacia"))


def consultar(prov: dict[str, str], dia: dt.date, municipio: str | None,
              transport: httpx.BaseTransport | None = None) -> dict[str, Any]:
    provincia = PROVINCIAS[prov["codigo"]]
    with client(transport) as c:
        data = get_json(c, API, {"action": "list", "fecha": dia.isoformat(), "provincia": provincia,
                                 "localidad": municipio.upper() if municipio else None}, fuente=FUENTE)
    # Un día sin guardias llega como "data": []. Si falta "data" (o no es una lista) la API ha cambiado.
    filas = data.get("data") if isinstance(data, dict) else None
    if not isinstance(filas, list):
        raise FormatoDesconocido(FUENTE, 'la lista "data" del JSON')
    if municipio:
        # La API filtra por subcadena ("Toledo" trae también sus barrios); quitamos lo que no es del municipio.
        filas = [d for d in filas if coincide(municipio, d.get("localidad") or "")
                 or coincide(municipio, d.get("zona") or "")]
    farmacias = sorted((convertir(d) for d in filas), key=lambda f: f["horario"]["inicio"] or "")
    return {
        "farmacias": farmacias,
        "fuente": {"nombre": FUENTE, "url": prov["guardias_url"]},
        "avisos": ["Incluye los turnos de la noche anterior que acaban esa mañana: mira horario.inicio y horario.fin."],
    }
