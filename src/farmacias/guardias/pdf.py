"""Texto de los PDF de guardias conservando las columnas de la página."""

from __future__ import annotations

import io
import logging

import pypdf
from pypdf.errors import PyPdfError

from ..errors import UpstreamError

MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre",
         "noviembre", "diciembre"]
DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]


def lineas(contenido: bytes, *, fuente: str) -> list[str]:
    logging.getLogger("pypdf").setLevel(logging.CRITICAL)  # avisa en stderr de defectos menores del PDF
    try:
        paginas = pypdf.PdfReader(io.BytesIO(contenido)).pages
        return [x for p in paginas for x in p.extract_text(extraction_mode="layout").split("\n")]
    except (PyPdfError, ValueError, KeyError) as e:
        raise UpstreamError(f"No se pudo leer el PDF de guardias de {fuente}.",
                            hint="Mientras tanto, usa guardias_url.") from e
