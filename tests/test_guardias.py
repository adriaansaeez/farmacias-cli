"""Adaptadores de guardias contra respuestas reales capturadas el 15/12/2026 (tests/fixtures/raw)."""

import datetime as dt
from pathlib import Path

import httpx
import pytest

from farmacias import guardias
from farmacias.errors import UpstreamError, UsageError
from farmacias.guardias import asturias, castellon, cgcof, cofm, comun, madrid

RAW = Path(__file__).parent / "fixtures" / "raw"
DIA = dt.date(2026, 12, 15)


def raw(nombre: str) -> bytes:
    return (RAW / nombre).read_bytes()


def transporte(rutas: dict[str, bytes]):
    """Responde según la primera clave contenida en la URL; guarda las peticiones."""
    llamadas = []

    def handler(req: httpx.Request) -> httpx.Response:
        llamadas.append(req)
        for clave, cuerpo in rutas.items():
            if clave in str(req.url):
                return httpx.Response(200, content=cuerpo)
        return httpx.Response(404)
    return httpx.MockTransport(handler), llamadas


def fijar_ahora(monkeypatch, momento: dt.datetime):
    for mod in (comun, castellon, asturias, madrid, guardias):
        monkeypatch.setattr(mod, "hoy", lambda: momento.date(), raising=False)
    monkeypatch.setattr(guardias, "_ahora", lambda: momento)
    monkeypatch.setattr(cofm, "ahora", lambda: momento)


@pytest.fixture
def hoy_es_15(monkeypatch):
    fijar_ahora(monkeypatch, dt.datetime(2026, 12, 15, 14, 10))


# --- CGCOF -------------------------------------------------------------------------------------------

def test_cgcof_marbella():
    t, llamadas = transporte({"Provincia_pNew.asp?id=29": raw("cgcof_29_form.html"),
                              "GuardiasNew.asp": raw("cgcof_29_resultado_marbella.html")})
    r = guardias.guardia("malaga", "2026-12-15", "Marbella", transport=t)
    assert r["cobertura"] == "turnos" and r["adaptador"] == "cgcof"
    assert r["municipio_fuente"] == "MARBELLA"
    assert r["total"] == 6  # 7 enlaces en la web, uno repetido
    f = r["farmacias"][0]
    assert f["direccion"] == "PZ. PUENTE DE MALAGA" and f["nombre"] is None and f["telefono"] is None
    assert f["horario"] == {"texto": "De 9:30 a 22:00", "inicio": "2026-12-15T09:30", "fin": "2026-12-15T22:00"}
    assert r["farmacias"][-1]["horario"]["fin"] == "2026-12-16T09:30"
    q = llamadas[-1].url.params
    assert q["date"] == "15/12/2026" and q["vpoblacion"] == "29009092" and q["provincia"] == "29"


def test_cgcof_malaga_capital_por_zona():
    t, llamadas = transporte({"Provincia_pNew.asp?id=29": raw("cgcof_29_form.html"),
                              "GuardiasNew.asp": raw("cgcof_29_resultado_malaga_capital.html")})
    r = guardias.guardia("29", "2026-12-15", "Málaga", transport=t)
    assert llamadas[-1].url.params["vzona"] == "29000001"
    assert r["total"] > 50 and all(f["id_fuente"] for f in r["farmacias"])
    # Las de noche van en <li> dentro de <tr> sin cerrar: antes se perdían.
    noche = [f for f in r["farmacias"] if f["horario"]["inicio"] == "2026-12-15T22:00"]
    assert len(noche) == 6 and all(f["horario"]["fin"] == "2026-12-16T09:30" for f in noche)


def test_cgcof_pide_municipio_y_sugiere():
    t, _ = transporte({"Provincia_pNew.asp?id=29": raw("cgcof_29_form.html")})
    with pytest.raises(UsageError) as e:
        guardias.guardia("malaga", "2026-12-15", transport=t)
    assert "MARBELLA" in e.value.details["poblaciones"]
    with pytest.raises(UsageError) as e:
        guardias.guardia("malaga", "2026-12-15", "bailen", transport=t)
    assert "SECTOR BAILEN-MARMOLES" in e.value.details["candidatas"]


def test_cgcof_mismo_motor_en_zaragoza_y_la_rioja():
    for cod in ("50", "26"):
        ops = cgcof.opciones(raw(f"cgcof_{cod}_form.html"))
        assert ops["vpoblacion"] or ops["vzona"]


def test_cgcof_formulario_en_cache():
    t, llamadas = transporte({"Provincia_pNew.asp?id=29": raw("cgcof_29_form.html"),
                              "GuardiasNew.asp": raw("cgcof_29_resultado_marbella.html")})
    guardias.guardia("malaga", "2026-12-15", "Marbella", transport=t)
    guardias.guardia("malaga", "2026-12-16", "Marbella", transport=t)
    assert sum("Provincia_pNew" in str(r.url) for r in llamadas) == 1


# --- COFCAM ------------------------------------------------------------------------------------------

def test_cofcam_toledo():
    t, llamadas = transporte({"api.php": raw("cofcam_toledo_2026-12-15.json")})
    r = guardias.guardia("toledo", "2026-12-15", "Toledo", transport=t)
    assert r["adaptador"] == "cofcam" and r["total"] == 7
    q = llamadas[0].url.params
    assert q["action"] == "list" and q["fecha"] == "2026-12-15" and q["provincia"] == "Toledo"
    noche = [f for f in r["farmacias"] if f["horario"]["inicio"] == "2026-12-14T21:30"]
    assert noche and noche[0]["horario"]["fin"] == "2026-12-15T09:30"
    f = r["farmacias"][-1]
    assert f["nombre"] and f["telefono"] and f["lat"] and f["lon"]


def test_cofcam_tambien_ciudad_real_y_guadalajara():
    assert guardias.adaptador_de("13") == "cofcam" and guardias.adaptador_de("19") == "cofcam"


# --- Madrid ------------------------------------------------------------------------------------------

def test_madrid_capital(hoy_es_15):
    t, _ = transporte({"datos.madrid.es": raw("madrid_guardias.csv")})
    r = guardias.guardia("madrid", "2026-12-15", transport=t)
    assert r["adaptador"] == "madrid" and r["total"] == 63
    assert r["fuente"]["licencia"] == "CC BY 4.0"
    assert any("Solo Madrid capital" in a for a in r["avisos"])
    f24 = [f for f in r["farmacias"] if "24 HORAS" in f["horario"]["texto"]][0]
    assert f24["horario"]["inicio"] == "2026-12-15T09:30" and f24["horario"]["fin"] == "2026-12-16T09:30"
    assert f24["nombre"] is None and f24["telefono"]


def test_de_madrugada_incluye_las_de_ayer_que_siguen_abiertas(monkeypatch):
    fijar_ahora(monkeypatch, dt.datetime(2026, 12, 15, 2, 0))
    t, _ = transporte({"datos.madrid.es": raw("madrid_guardias.csv")})
    r = guardias.guardia("madrid", transport=t)
    de_ayer = [f for f in r["farmacias"] if f["horario"]["inicio"] == "2026-12-14T09:30"]
    assert de_ayer and all(f["horario"]["fin"] == "2026-12-15T09:30" for f in de_ayer)
    assert all(f["abierta_ahora"] for f in de_ayer)
    assert not any(f["abierta_ahora"] for f in r["farmacias"] if f["horario"]["inicio"] == "2026-12-15T09:30")


def test_con_fecha_de_hoy_de_madrugada_tambien_incluye_las_de_ayer(monkeypatch):
    fijar_ahora(monkeypatch, dt.datetime(2026, 12, 15, 2, 0))
    t, _ = transporte({"datos.madrid.es": raw("madrid_guardias.csv")})
    assert guardias.guardia("madrid", "2026-12-15", transport=t)["total"] == 87
    # Otra fecha no mezcla días.
    assert guardias.guardia("madrid", "2026-12-16", transport=t)["total"] == 71


def test_madrid_otro_municipio_por_el_colegio(hoy_es_15):
    t, _ = transporte({"cofm.es/rest/farmacias": raw("cofm_farmacias_2026-12-15.json")})
    r = guardias.guardia("madrid", "2026-12-15", "Tres Cantos", transport=t)
    assert r["cobertura"] == "turnos" and {f["municipio"] for f in r["farmacias"]} == {"TRES CANTOS"}
    f = next(f for f in r["farmacias"] if f["id_fuente"] == "3049")
    assert f["direccion"].startswith("AV COMUNIDAD VALENCIANA, 19") and f["telefono"] == "914596275"
    assert f["horario"]["inicio"] == "2026-12-15T09:30" and f["horario"]["fin"] == "2026-12-16T09:30"


def test_madrid_otro_municipio_de_madrugada_sigue_la_de_ayer(monkeypatch):
    fijar_ahora(monkeypatch, dt.datetime(2026, 12, 16, 3, 0))
    t, _ = transporte({"cofm.es/rest/farmacias": raw("cofm_farmacias_2026-12-15.json")})
    r = guardias.guardia("madrid", None, "Getafe", transport=t)
    assert r["cobertura"] == "turnos" and r["total"] == 1
    f = r["farmacias"][0]
    assert f["direccion"].startswith("CL ESTUDIANTES, 4") and f["abierta_ahora"]


def test_madrid_de_madrugada_sin_publicar_las_de_hoy(monkeypatch):
    fijar_ahora(monkeypatch, dt.datetime(2026, 12, 17, 0, 7))
    t, _ = transporte({"cofm.es/rest/farmacias": raw("cofm_2026-12-17_madrugada.json")})
    r = guardias.guardia("madrid", None, "Getafe", transport=t)
    assert r["cobertura"] == "turnos" and r["total"] == 1 and r["farmacias"][0]["abierta_ahora"]
    assert r["farmacias"][0]["horario"]["inicio"] == "2026-12-16T09:30"
    assert any("todavía no ha publicado" in a for a in r["avisos"])
    # Sin las de hoy, un municipio sin ninguna abierta es «no lo sé», no una lista vacía.
    r = guardias.guardia("madrid", None, "Aranjuez", transport=t)
    assert r["cobertura"] == "enlace_oficial" and r["farmacias"] is None


def test_madrid_guardia_de_dos_dias_en_un_solo_tramo(monkeypatch):
    fijar_ahora(monkeypatch, dt.datetime(2026, 12, 17, 14, 10))
    t, _ = transporte({"cofm.es/rest/farmacias": raw("cofm_2026-12-17.json")})
    r = guardias.guardia("madrid", None, "Getafe", transport=t)
    assert r["total"] == 1 and r["farmacias"][0]["abierta_ahora"]
    assert r["farmacias"][0]["horario"]["fin"] == "2026-12-18T09:30"


def test_madrid_no_da_como_de_hoy_una_guardia_que_empieza_manana(hoy_es_15):
    # Sintético: la captura del 15/12 con una guardia más de Getafe que empieza el 16.
    t, _ = transporte({"cofm.es/rest/farmacias": raw("cofm_sintetico_guardia_manana.json")})
    r = guardias.guardia("madrid", None, "Getafe", transport=t)
    assert r["total"] == 1 and "99999" not in {f["id_fuente"] for f in r["farmacias"]}


def test_madrid_otro_municipio_otra_fecha_da_enlace(hoy_es_15):
    t, llamadas = transporte({})
    r = guardias.guardia("madrid", "2026-12-20", "Tres Cantos", transport=t)
    assert r["cobertura"] == "enlace_oficial" and r["farmacias"] is None and not llamadas


# --- Castellón ---------------------------------------------------------------------------------------

def test_castellon_hoy(hoy_es_15):
    t, _ = transporte({"dipcas.opendatasoft.com": raw("castellon_guardias.csv")})
    r = guardias.guardia("castellon", None, "Benicasim", transport=t)
    assert r["adaptador"] == "castellon" and r["total"] >= 1
    f = r["farmacias"][0]
    assert f["nombre"] == "FARMACIA MARTI BENICASIM, C.B." and f["lat"] == pytest.approx(40.0533142)
    assert f["horario"]["inicio"] == "2026-12-15T09:00" and f["horario"]["fin"] == "2026-12-16T09:00"


def test_castellon_capital_con_el_nombre_de_la_diputacion(hoy_es_15):
    t, _ = transporte({"dipcas.opendatasoft.com": raw("castellon_guardias.csv")})
    r = guardias.guardia("castellon", None, "Castelló de la Plana", transport=t)
    assert r["total"] == 1 and r["farmacias"][0]["municipio"] == "Castellón"


def test_castellon_fichero_de_ayer_pregunta_al_colegio(monkeypatch):
    fijar_ahora(monkeypatch, dt.datetime(2026, 12, 17, 0, 7))
    t, llamadas = transporte({"dipcas.opendatasoft.com": raw("castellon_2026-12-16.csv"),
                              "cofcastellon.org/Farmacias": raw("castellon_todos_2026-12-16.json")})
    r = guardias.guardia("castellon", None, "Castelló de la Plana", transport=t)
    assert llamadas[-1].method == "POST" and b"fecha=17%2F12%2F2026" in llamadas[-1].content
    assert not any("LIDON" in f["direccion"] for f in r.get("farmacias") or [])


def test_castellon_ares_del_maestrat(monkeypatch):
    fijar_ahora(monkeypatch, dt.datetime(2026, 12, 16, 14, 10))
    t, _ = transporte({"dipcas.opendatasoft.com": raw("castellon_2026-12-16.csv")})
    r = guardias.guardia("castellon", None, "Ares del Maestrat", transport=t)
    assert r["total"] == 1 and r["farmacias"][0]["municipio"] == "Ares del Maestre"


def test_castellon_otra_fecha_por_el_colegio(hoy_es_15):
    t, llamadas = transporte({"cofcastellon.org/Farmacias": raw("castellon_todos_2026-12-16.json")})
    r = guardias.guardia("castellon", "2026-12-16", "Vinaròs", transport=t)
    assert llamadas[0].method == "POST" and b"fecha=16%2F12%2F2026" in llamadas[0].content
    f = r["farmacias"][-1]
    assert f["nombre"] == "VALLS GOMBAU , TERESA" and f["telefono"] == "964453366"
    assert f["horario"]["inicio"] == "2026-12-16T09:00" and f["horario"]["fin"] == "2026-12-17T09:00"
    assert 40 < f["lat"] < 41 and 0 < f["lon"] < 1  # la web los da cambiados


# --- Asturias ----------------------------------------------------------------------------------------

def test_asturias_oviedo(hoy_es_15):
    t, llamadas = transporte({"farmasturias.org": raw("asturias_form.html")})
    r = guardias.guardia("asturias", None, "Oviedo", transport=t)
    assert llamadas[0].method == "GET" and r["total"] >= 3
    assert {f["municipio"] for f in r["farmacias"]} == {"OVIEDO"}
    f = next(f for f in r["farmacias"] if f["nombre"] == "BERAMENDI MARTURET, LUCIA")
    assert f["telefono"] == "985204199"
    assert f["direccion"] == "C/ SACRAMENTO 17" and f["codigo_postal"] == "33008" and f["id_fuente"] == "243"
    assert f["horario"]["inicio"] == "2026-12-14T22:00" and f["horario"]["fin"] == "2026-12-15T09:30"
    assert f["abierta_ahora"] is False  # a las 14:10 ese turno ya acabó


def test_asturias_toda_la_region_y_otra_fecha_por_post(hoy_es_15):
    t, llamadas = transporte({"farmasturias.org": raw("asturias_form.html")})
    r = guardias.guardia("33", "2026-12-16", transport=t)
    assert llamadas[0].method == "POST" and b"Fecha=16%2F12%2F2026" in llamadas[0].content
    assert len({f["municipio"] for f in r["farmacias"]}) > 20


# --- Comunes -----------------------------------------------------------------------------------------

@pytest.mark.parametrize("provincia,motivo", [
    ("barcelona", "rechaza"), ("lugo", "captcha"), ("leon", "no respondía"), ("palencia", "PDF"), ("granada", "PDF"),
])
def test_sin_adaptador_da_enlace_y_dice_por_que(provincia, motivo):
    r = guardias.guardia(provincia, "2026-12-15")
    assert r["cobertura"] == "enlace_oficial" and r["adaptador"] is None and r["farmacias"] is None
    assert motivo in r["aviso"] and "112" in r["aviso"]


def test_fallo_de_la_fuente_es_upstream():
    t = httpx.MockTransport(lambda req: httpx.Response(503))
    with pytest.raises(UpstreamError):
        guardias.guardia("toledo", "2026-12-15", transport=t)


@pytest.mark.parametrize("nombre,codigo", [("Baleares", "07"), ("Vizcaya", "48"), ("Guipúzcoa", "20"), ("Lérida", "25"),
                                           ("Gerona", "17"), ("Orense", "32"), ("La Coruña", "15")])
def test_provincias_en_castellano(nombre, codigo):
    from farmacias.territorio import provincia
    assert provincia(nombre)["codigo"] == codigo


def test_resumen_de_provincias():
    p = guardias.provincias()
    assert p["total"] == 52 and p["con_turnos"] == 47


@pytest.mark.parametrize("texto,esperado", [
    ("De 9,30 horas a 10 de la noche", ["09:30", "10:00"]),
    ("SERVICIO DIURNO (09:30-23:00 H)", ["09:30", "23:00"]),
    ("De 9 mañana a 23:30h.", ["09:00", "23:30"]),
])
def test_hhmm(texto, esperado):
    assert comun.hhmm(texto) == esperado


def test_coincide_por_palabras():
    assert comun.coincide("Toledo", "TOLEDO (PALOMAREJOS)")
    assert comun.coincide("Santa María de Benquerencia", "TOLEDO-STA Mª BENQUERENCIA") is False
    assert not comun.coincide("Siero", "SIEROSA")
    assert not comun.coincide("", "OVIEDO")


def test_norm_articulos():
    assert comun.norm("ACEBRON, EL") == comun.norm("El Acebrón")


# --- Solo con el municipio ---------------------------------------------------------------------------

def test_basta_el_municipio():
    t, llamadas = transporte({"Provincia_pNew.asp?id=29": raw("cgcof_29_form.html"),
                              "GuardiasNew.asp": raw("cgcof_29_resultado_marbella.html")})
    r = guardias.guardia(None, "2026-12-15", "marbella", transport=t)
    assert r["provincia"]["codigo"] == "29" and r["municipio_ine"] == {"codigo": "29069", "nombre": "Marbella"}
    assert r["total"] == 6


def test_municipio_con_articulo_o_bilingue():
    from farmacias.territorio import provincia_de_municipio
    assert provincia_de_municipio("Las Rozas de Madrid")[0]["codigo"] == "28"
    assert provincia_de_municipio("Alacant")[0]["codigo"] == "03"
    assert provincia_de_municipio("el bonillo")[1]["nombre"] == "Bonillo, El"


def test_municipio_en_varias_provincias_pide_provincia():
    with pytest.raises(UsageError) as e:
        guardias.guardia(None, "2026-12-15", "Arroyomolinos")
    assert {c["provincia"] for c in e.value.details["candidatas"]} == {"Cáceres", "Madrid"}
    r = guardias.guardia("caceres", "2020-01-01", "Arroyomolinos")  # otra fecha: no llega a consultar la web
    assert r["municipio_ine"]["codigo"].startswith("10")


def test_municipio_desconocido_sugiere():
    from farmacias.errors import NotFound
    with pytest.raises(NotFound) as e:
        guardias.guardia(None, "2026-12-15", "Marbela")
    with pytest.raises(NotFound) as e:
        guardias.guardia(None, "2026-12-15", "Rozas")
    assert e.value.details["parecidos"]


def test_sin_municipio_ni_provincia():
    with pytest.raises(UsageError):
        guardias.guardia(None, "2026-12-15", None)


# --- Una web que no sabemos leer no es "ninguna de guardia" (issue #3) ---------------------------------

def test_cgcof_sin_estructura_da_enlace_y_no_lista_vacia():
    t, _ = transporte({"Provincia_pNew.asp?id=29": raw("cgcof_29_form.html"),
                       "GuardiasNew.asp": b"<html><body><p>Nueva web</p></body></html>"})
    r = guardias.guardia("malaga", "2026-12-15", "Marbella", transport=t)
    assert r["cobertura"] == "enlace_oficial" and r["farmacias"] is None
    assert "estructura esperada" in r["aviso"] and "ninguna farmacia de guardia" not in r["aviso"]


def test_cgcof_listado_vacio_de_verdad_si_es_turnos():
    html = b'<div class="row"><h2>MARBELLA 15/12/2026</h2></div><div class="accordion"></div>'
    t, _ = transporte({"Provincia_pNew.asp?id=29": raw("cgcof_29_form.html"), "GuardiasNew.asp": html})
    r = guardias.guardia("malaga", "2026-12-15", "Marbella", transport=t)
    assert r["cobertura"] == "turnos" and r["total"] == 0


def test_cgcof_items_sin_farmacias_es_formato_desconocido():
    html = b'<div class="accordion"><div class="accordion-item"><a>GUARDIAS DE DIA</a>' \
           b'<div class="accordion-content"><p>cambiado</p></div></div></div>'
    with pytest.raises(comun.FormatoDesconocido):
        cgcof.parsear(html, DIA)


def test_cgcof_todo_el_dia_sin_horas_no_se_supone(hoy_es_15):
    html = raw("cgcof_29_resultado_marbella.html").replace(b"De 9:30 de hoy a 9:30 de ma&#241;ana", b"Todo el dia")
    t, _ = transporte({"Provincia_pNew.asp?id=29": raw("cgcof_29_form.html"), "GuardiasNew.asp": html})
    r = guardias.guardia("malaga", "2026-12-15", "Marbella", transport=t)
    sin_horas = [f for f in r["farmacias"] if f["horario"]["inicio"] is None]
    assert sin_horas and all(f["abierta_ahora"] is None for f in sin_horas)
    assert comun.HORAS_SUPUESTAS in r["avisos"]


def test_asturias_sin_estructura_da_enlace(hoy_es_15):
    t, _ = transporte({"farmasturias.org": b"<html><body>Mantenimiento</body></html>"})
    r = guardias.guardia("asturias", None, "Oviedo", transport=t)
    assert r["cobertura"] == "enlace_oficial" and r["farmacias"] is None


def test_asturias_24_horas_sin_horas_supuestas():
    fs = asturias.parsear(raw("asturias_form.html"), DIA)
    f = next(f for f in fs if f["nombre"] == "OCAÑA SANCHEZ, CARLOS")
    assert f["horario"]["inicio"] is None and f["horario"]["fin"] is None and f["tipo"] == "presencial"


def test_cofcam_sin_data_da_enlace():
    t, _ = transporte({"api.php": b'{"success": false, "error": "cambiado"}'})
    r = guardias.guardia("toledo", "2026-12-15", "Toledo", transport=t)
    assert r["cobertura"] == "enlace_oficial" and r["farmacias"] is None


def test_cofcam_provincia_sin_ninguna_no_es_ninguna_de_guardia():
    t, _ = transporte({"api.php": b'{"success": true, "total": 0, "data": []}'})
    r = guardias.guardia("toledo", "2026-12-15", "Toledo", transport=t)
    assert r["cobertura"] == "enlace_oficial" and r["farmacias"] is None


def test_de_madrugada_si_falla_ayer_lo_avisa(monkeypatch):
    fijar_ahora(monkeypatch, dt.datetime(2026, 12, 15, 2, 0))

    def handler(req: httpx.Request) -> httpx.Response:
        url = str(req.url)
        if "Provincia_pNew.asp" in url:
            return httpx.Response(200, content=raw("cgcof_29_form.html"))
        if "14%2F12%2F2026" in url or "14/12/2026" in url:
            return httpx.Response(503)
        return httpx.Response(200, content=raw("cgcof_29_resultado_marbella.html"))
    r = guardias.guardia("malaga", None, "Marbella", transport=httpx.MockTransport(handler))
    assert r["cobertura"] == "turnos" and r["total"] == 6
    assert any("empezaron ayer" in a for a in r["avisos"])


def test_cofcam_pide_toda_la_provincia_y_encuentra_el_acebron(hoy_es_15):
    # Sintético: una guardia en «ACEBRON, EL», que la API no encuentra si se le pide «EL ACEBRÓN».
    t, llamadas = transporte({"api.php": raw("cofcam_sintetico_acebron.json")})
    r = guardias.guardia("cuenca", None, "El Acebrón", transport=t)
    assert r["cobertura"] == "turnos" and r["total"] == 1 and "localidad" not in str(llamadas[0].url)
    r = guardias.guardia("cuenca", None, "Tarancón", transport=t)
    assert r["cobertura"] == "enlace_oficial" and "No encuentro Tarancón" in r["aviso"]


def test_de_madrugada_si_ayer_queda_fuera_de_la_fuente_lo_avisa(monkeypatch):
    fijar_ahora(monkeypatch, dt.datetime(2026, 12, 15, 8, 0))
    t, _ = transporte({"api/pharmacies": raw("30_region_2026-12-15.json")})
    r = guardias.guardia("murcia", None, None, transport=t)
    assert r["cobertura"] == "turnos"
    assert any("No he podido leer las guardias que empezaron ayer" in a for a in r["avisos"])


def test_fuente_alamo_de_murcia(hoy_es_15):
    t, _ = transporte({"api/pharmacies": raw("30_region_2026-12-15.json")})
    r = guardias.guardia("murcia", None, "Fuente Álamo de Murcia", transport=t)
    assert r["cobertura"] == "turnos" and r["total"] == 1


def test_madrid_otro_municipio_un_dia_pasado_es_no_lo_se(monkeypatch):
    fijar_ahora(monkeypatch, dt.datetime(2026, 12, 17, 14, 10))
    t, _ = transporte({"cofm.es/rest/farmacias": raw("cofm_2026-12-17.json")})
    r = guardias.guardia("madrid", "2026-12-16", "Getafe", transport=t)
    assert r["cobertura"] == "enlace_oficial" and r["farmacias"] is None


def test_canarias_usa_su_hora_para_abierta_ahora(monkeypatch):
    # 22:30 en Madrid son las 21:30 en Canarias: la guardia sintética de 9:30 a 22:00 sigue abierta.
    fijar_ahora(monkeypatch, dt.datetime(2026, 12, 15, 22, 30))
    t, _ = transporte({"admin-ajax": raw("35_sintetico_telde.json"), "buscador": raw("35_form.html")})
    r = guardias.guardia("las palmas", None, "Telde", transport=t)
    assert r["fecha"] == "2026-12-15" and r["farmacias"][0]["abierta_ahora"] is True
