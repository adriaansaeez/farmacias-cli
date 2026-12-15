"""Farmacias de guardia. En esta versión solo devuelve la web oficial de cada provincia.

Los adaptadores que leen los turnos llegarán por familias de portal (ver docs/reconocimiento-fuentes.md).
Mientras tanto, el resultado deja claro que NO se ha consultado el turno, para que un agente no diga
"no hay farmacia de guardia" cuando en realidad no lo sabe.
"""

from __future__ import annotations

import datetime as dt
from typing import Any

from .errors import UsageError
from .territorio import provincia as buscar_provincia


def guardia(provincia: str, fecha: str | None = None, municipio: str | None = None) -> dict[str, Any]:
    p = buscar_provincia(provincia)
    if fecha:
        try:
            dia = dt.date.fromisoformat(fecha)
        except ValueError as e:
            raise UsageError("La fecha va en formato YYYY-MM-DD.") from e
    else:
        dia = dt.date.today()
    return {
        "provincia": {"codigo": p["codigo"], "nombre": p["nombre"], "comunidad": p["comunidad"]},
        "municipio": municipio,
        "fecha": dia.isoformat(),
        "cobertura": "enlace_oficial",
        "farmacias": None,
        "guardias_url": p["guardias_url"],
        "aviso": ("Todavía no leo los turnos de esta provincia: consulta la web oficial de guardias_url. "
                  "farmacias es null porque no se ha consultado, no porque no haya ninguna de guardia. "
                  "En una urgencia sanitaria, llama al 112."),
    }
