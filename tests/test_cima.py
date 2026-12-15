import httpx
import pytest

from farmacias import cima
from farmacias.errors import NotFound, UpstreamError, UsageError

IBU = {
    "nregistro": "80298",
    "nombre": "GRIPPOSTAD CON IBUPROFENO 200 MG/5 MG COMPRIMIDOS RECUBIERTOS CON PELICULA",
    "labtitular": "Laboratorio Stada S.L.",
    "cpresc": "Sin Receta",
    "comerc": True, "receta": False, "generico": False, "conduc": False, "psum": True,
    "docs": [{"tipo": 1, "url": "https://x/ft.pdf", "urlHtml": "https://x/ft.html"},
             {"tipo": 2, "url": "https://x/p.pdf"}],
    "viasAdministracion": [{"id": 48, "nombre": "VÍA ORAL"}],
    "formaFarmaceutica": {"id": 1, "nombre": "COMPRIMIDO RECUBIERTO CON PELÍCULA"},
    "formaFarmaceuticaSimplificada": {"id": 2, "nombre": "COMPRIMIDO"},
    "vtm": {"id": 1, "nombre": "ibuprofeno + fenilefrina"},
    "dosis": "200 mg/5 mg",
}
DETALLE = IBU | {
    "presentaciones": [{"cn": "680418", "nombre": "20 comprimidos", "estado": {}, "comerc": True, "psum": True},
                       {"cn": "111111", "nombre": "10 comprimidos", "estado": {}, "comerc": True, "psum": False}],
    "principiosActivos": [{"id": 1, "codigo": "x", "nombre": "IBUPROFENO", "cantidad": "200", "unidad": "mg", "orden": 1}],
}
PSUM = {"totalFilas": 1, "pagina": 1, "tamanioPagina": 25, "resultados": [
    {"cn": "680418", "nombre": "20 comprimidos", "tipoProblemaSuministro": 5,
     "fini": 1797289200000, "ffin": 1799967600000, "activo": True, "observ": "Hay alternativas. "}]}


def mock(routes):
    calls = []

    def handler(req: httpx.Request) -> httpx.Response:
        calls.append(req)
        key = req.url.path.split("/rest/")[-1]
        body = routes(key, dict(req.url.params)) if callable(routes) else routes.get(key)
        if isinstance(body, httpx.Response):
            return body
        if body is None:
            return httpx.Response(204)
        return httpx.Response(200, json=body)
    return httpx.MockTransport(handler), calls


def test_buscar_normaliza_y_pagina():
    t, calls = mock({"medicamentos": {"totalFilas": 137, "pagina": 1, "tamanioPagina": 25, "resultados": [IBU]}})
    out = cima.buscar("ibuprofeno", transport=t)
    assert out["total"] == 137 and out["hay_mas"] is True
    r = out["resultados"][0]
    assert r["principios_activos"] == "ibuprofeno + fenilefrina"
    assert r["forma"] == "COMPRIMIDO" and r["vias"] == ["VÍA ORAL"]
    assert r["documentos"] == {"ficha_tecnica": "https://x/ft.html", "prospecto": "https://x/p.pdf"}
    assert r["dispensacion"] == "Sin Receta"
    assert "No es consejo médico" in out["aviso"]
    assert calls[0].url.params["comerc"] == "1"
    assert calls[0].headers["user-agent"].startswith("farmacias-cli/")


def test_buscar_prueba_principio_activo_si_no_hay_por_nombre():
    def routes(key, params):
        if "nombre" in params:
            return {"totalFilas": 0, "pagina": 1, "tamanioPagina": 25, "resultados": []}
        return {"totalFilas": 1, "pagina": 1, "tamanioPagina": 25, "resultados": [IBU]}
    t, calls = mock(routes)
    out = cima.buscar("fenilefrina", transport=t)
    assert out["total"] == 1 and calls[1].url.params["practiv1"] == "fenilefrina"


def test_buscar_todos_no_filtra_comercializados():
    t, calls = mock({"medicamentos": {"totalFilas": 1, "resultados": [IBU]}})
    cima.buscar("ibuprofeno", solo_comercializados=False, transport=t)
    assert "comerc" not in calls[0].url.params


def test_buscar_valida_entrada():
    with pytest.raises(UsageError):
        cima.buscar("ib")


def test_detalle_con_suministro():
    t, calls = mock({"medicamento": DETALLE, "psuministro/680418": PSUM})
    out = cima.detalle(nregistro="80298", transport=t)
    assert [p["cn"] for p in out["presentaciones"]] == ["680418", "111111"]
    assert out["principios_activos_detalle"][0] == {"nombre": "IBUPROFENO", "cantidad": "200", "unidad": "mg"}
    s = out["suministro"][0]
    assert s["observaciones"] == "Hay alternativas." and s["inicio"] == "2026-12-15"
    assert len(calls) == 2  # solo pregunta por la presentación con problema


def test_detalle_suministro_que_falla_se_avisa():
    t, _ = mock({"medicamento": DETALLE, "psuministro/680418": httpx.Response(503, text="caído")})
    out = cima.detalle(nregistro="80298", transport=t)
    assert out["suministro"] == [] and out["suministro_incompleto"][0]["cn"] == "680418"
    assert "aviso_suministro" in out


def test_detalle_errores():
    with pytest.raises(UsageError):
        cima.detalle()
    with pytest.raises(UsageError):
        cima.detalle(nregistro="1", cn="2")
    t, _ = mock({})
    with pytest.raises(NotFound):
        cima.detalle(cn="000000", transport=t)
    t, _ = mock({"medicamento": httpx.Response(500, text="boom")})
    with pytest.raises(UpstreamError):
        cima.detalle(cn="1", transport=t)
