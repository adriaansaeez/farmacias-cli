"""Servidor MCP: las mismas funciones que el CLI, como herramientas. Los errores vuelven como JSON con `error`."""

from __future__ import annotations

from typing import Any, Callable

from mcp.server.mcpserver import MCPServer
from mcp.types import ToolAnnotations

from . import __version__, cima, guardias
from .errors import CLIError

server = MCPServer(
    name="farmacias",
    version=__version__,
    instructions=(
        "Farmacias, farmacias de guardia y medicamentos de España a partir de fuentes públicas oficiales. "
        "Nunca des consejo médico: remite al farmacéutico o al médico, y al 112 en una urgencia. "
        "Si guardia devuelve cobertura 'enlace_oficial', no sabes qué farmacia está de guardia: da el enlace."
    ),
)

_LECTURA = ToolAnnotations(readOnlyHint=True, openWorldHint=True)


def _safe(fn: Callable[[], Any]) -> Any:
    try:
        return fn()
    except CLIError as e:
        return e.to_dict()


@server.tool(annotations=_LECTURA)
def medicamento_buscar(nombre: str, incluir_no_comercializados: bool = False, pagina: int = 1) -> dict[str, Any]:
    """Busca medicamentos autorizados en España (CIMA, AEMPS) por nombre comercial o principio activo."""
    return _safe(lambda: cima.buscar(nombre, solo_comercializados=not incluir_no_comercializados, pagina=pagina))


@server.tool(annotations=_LECTURA)
def medicamento_detalle(nregistro: str | None = None, cn: str | None = None) -> dict[str, Any]:
    """Detalle de un medicamento por número de registro AEMPS o código nacional: presentaciones,
    principios activos, prospecto, ficha técnica y problemas de suministro."""
    return _safe(lambda: cima.detalle(nregistro=nregistro, cn=cn))


@server.tool(annotations=_LECTURA)
def provincias() -> dict[str, Any]:
    """Las 52 provincias de España con su código INE y la web oficial de farmacias de guardia."""
    return guardias.provincias()


@server.tool(annotations=_LECTURA)
def farmacias_guardia(municipio: str | None = None, provincia: str | None = None,
                      fecha: str | None = None) -> dict[str, Any]:
    """Farmacias de guardia de un municipio (basta el nombre: la provincia se deduce) o de una provincia (código
    INE o nombre), en una fecha YYYY-MM-DD (hoy si se omite)."""
    return _safe(lambda: guardias.guardia(provincia, fecha, municipio))
