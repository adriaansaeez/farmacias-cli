"""Cliente HTTP común: User-Agent propio, tiempos de espera y errores traducidos a CLIError."""

from __future__ import annotations

from typing import Any

import httpx

from . import USER_AGENT
from .errors import NotFound, UpstreamError

TIMEOUT = httpx.Timeout(20.0, connect=10.0)


def client(transport: httpx.BaseTransport | None = None) -> httpx.Client:
    return httpx.Client(headers={"User-Agent": USER_AGENT, "Accept": "application/json"},
                        timeout=TIMEOUT, follow_redirects=True, transport=transport)


def get_json(c: httpx.Client, url: str, params: dict[str, Any] | None = None, *, fuente: str) -> Any:
    try:
        r = c.get(url, params={k: v for k, v in (params or {}).items() if v is not None})
    except httpx.HTTPError as e:
        raise UpstreamError(f"No se pudo conectar con {fuente}: {type(e).__name__}: {e}",
                            hint="Comprueba la conexión a internet o un proxy que bloquee el dominio.") from e
    if r.status_code == 404:
        raise NotFound(f"{fuente} no tiene ese recurso (HTTP 404).")
    if r.status_code == 204 or not r.content:
        return None
    if r.status_code >= 400:
        raise UpstreamError(f"{fuente} respondió HTTP {r.status_code}.", details=r.text[:500])
    try:
        return r.json()
    except ValueError as e:
        raise UpstreamError(f"{fuente} no devolvió JSON.", details=r.text[:500]) from e
