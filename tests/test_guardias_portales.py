"""Adaptadores de los portales provinciales contra las respuestas reales del 15/12/2026 (tests/fixtures/raw)."""

import datetime as dt

import httpx
import pytest

from .test_guardias import fijar_ahora, raw, transporte

from farmacias import guardias
from farmacias.errors import UpstreamError, UsageError
from farmacias.guardias import (avila, cantabria, comun, cordoba, girona, huelva, jaen, lleida, pdf, pontevedra, segovia,
                                tarragona, tenerife, teruel)
from farmacias.guardias.comun import SinCobertura


@pytest.fixture(autouse=True)
def hoy_es_15(monkeypatch):
    momento = dt.datetime(2026, 12, 15, 14, 10)
    fijar_ahora(monkeypatch, momento)
    monkeypatch.setattr(comun, "ahora", lambda: momento)
    for mod in (avila, cordoba, tarragona):
        monkeypatch.setattr(mod, "hoy", lambda: momento.date())


T9, T22 = "2026-12-15T09:00", "2026-12-15T22:00"
M9, M930 = "2026-12-16T09:00", "2026-12-16T09:30"

# provincia, municipio, {trozo de URL: captura}, texto que va en la última petición, total, farmacia esperada
CASOS = [
    ("alava", "Vitoria-Gasteiz", {"cofalava.org": "01_form.html"}, "", None,
     {"nombre": "LOPEZ DE HEREDIA ELOSEGUI, CAROLINA", "direccion": "C/ BULEVAR DE SALBURUA 5",
      "telefono": "945771543", "inicio": T9, "fin": T22}),
    ("alicante", "Benidorm", {"locations": "03_locations.json", "pharmacies": "03_benidorm_2026-12-15.json"},
     "d=2026-12-15&l=18", 1, {"nombre": "LOPEZ-GASCO GARCIA, CARMEN", "direccion": "AV. EUROPA, Nº12",
                              "inicio": "2026-12-15T09:30", "fin": M930}),
    ("almeria", "Roquetas de Mar", {"admin-ajax": "04_roquetas_2026-12-15.json", "buscador": "04_form.html"},
     "vbf_req_fecha=2026-12-15", 9, {"nombre": "RUBIO DAZA, MANUEL ALBERTO", "direccion": "AV. JUAN CARLOS I, 70",
                                     "telefono": "950326393", "inicio": T9, "fin": "2026-12-15T21:30"}),
    ("las palmas", "Valsequillo", {"admin-ajax": "35_provincia_2026-12-15.json", "buscador": "35_form.html"},
     "vbf_req_solo_guardias=true", 1, {"direccion": "Avenida de Los Almendros, 18 (La Barrera)",
                                       "telefono": "928570012", "tipo": "localizada", "inicio": T9, "fin": M9}),
    ("sevilla", "Sevilla", {"admin-ajax": "41_sevilla_2026-12-15.json", "buscador": "41_form.html"}, "", 37,
     {"nombre": "FARMACIA PARSI CB", "telefono": "954946711", "inicio": "2026-12-15T09:30", "fin": T22}),
    ("cadiz", "Jerez de la Frontera", {"wp-json/vcomm": "11_jerez_2026-12-15.json", "cofcadiz.es": "11_form.html"},
     "fecha=2026-12-15", 6, {"nombre": "Alonso Arcas, María José", "telefono": "956314415", "inicio": T9, "fin": T22}),
    ("ourense", "Verín", {"wp-json/vcomm": "32_verin_2026-12-15.json", "cofourense.es": "32_form.html"}, "", 1,
     {"nombre": "JOSE MARIO PEREZ JIMENEZ", "direccion": "AV. DE LAZA. Nº 2", "telefono": "988410845",
      "inicio": "2026-12-15T09:30", "fin": M930}),
    ("islas baleares", "Manacor", {"z=": "07_manacor_2026-12-15.html", "llistat": "07_form.html"},
     "data=15%2F12%2F2026", 1, {"nombre": "LLULL VILA", "direccion": "Ps. Antoni Maura, 72", "municipio": "MANACOR",
                                "telefono": "971551268", "inicio": T9, "fin": M9}),
    ("caceres", "Plasencia", {"buscar-farmacias": "10_plasencia_2026-12-15.html", "cofcaceres": "10_form.html"},
     "buscar_abiertas=1", 7, {"nombre": "VICENTE MUÑOZ ROSA Mª", "direccion": "PZA. MAYOR, 14",
                              "telefono": "927411699", "tipo": "abierta", "inicio": T9, "fin": T22}),
    ("cordoba", "Córdoba", {"farmacias2026.php": "14_cordoba_2026-12-15.html"}, None, 43, None),
    ("a coruña", "Santiago de Compostela", {"farmacia/index": "15_form.html"}, None, None, None),
    ("girona", "Figueres", {"farmacies-de-guardia": "17_figueres_2026-12-15.html"}, "date=2026-12-15", 1,
     {"nombre": "S. MALLOL PACREU", "direccion": "C/Gonzalez de Soto, 71", "telefono": "972567418",
      "inicio": T9, "fin": M9}),
    ("gipuzkoa", "Irun", {"festivos": "20_festivos_donostia_2026-12-15.json",
                          "buscarFarmaciasGuardia": "20_irun_2026-12-15.json", "": "20_form.html"},
     '"fecha":"2026-12-15"', 2, {"nombre": "BERROA GOMEZ, Mª EUGENIA", "telefono": "943623028",
                                 "inicio": T9, "fin": T22}),
    ("huesca", "Jaca", {"procesar.php": "22_jaca_2026-12-15.json", "cofhuesca.com": "22_form.html"},
     "fecha=15%2F12%2F2026", 2, {"nombre": "VILLAR FERNÁNDEZ, ISABEL", "direccion": "Mayor 18",
                                 "telefono": "974360146", "inicio": None, "fin": None}),
    ("lleida", "Lleida", {"Inicial=": "25_form_L.html", "Detall=Calendari": "25_lleida_2026-12-15.html"},
     "Dia=15", 4, {"nombre": "Barios Baquero, Rosalía", "direccion": "Riu Ebre, 10 (Dra. Castells)",
                   "telefono": "973211855", "inicio": T9, "fin": T22}),
    ("murcia", "Fortuna", {"api/pharmacies": "30_region_2026-12-15.json"}, "", 1,
     {"direccion": "CALLE SAN JOSE, Nº 28", "telefono": "968685007", "inicio": "2026-12-15T00:00",
      "fin": "2026-12-16T00:00"}),
    ("navarra", "Tudela", {"ObtenerLocalidad": "31_loc_tudela.json", "FarmaciasGuardia": "31_tudela_2026-12-15.html"},
     "15%2F12%2F2026", 1, {"nombre": "M. Acacio Mañas", "direccion": "C/ Don Miguel Eza, 4",
                           "telefono": "948789204", "inicio": T9, "fin": M9}),
    ("pontevedra", "Vigo", {"cofpo.org": "36_vigo_2026-12-15.json"}, "search_fecha=15%2F12%2F2026", 33,
     {"nombre": "Abril Gómez, José Luis", "direccion": "Travesia de Vigo, 156", "telefono": "986276949",
      "inicio": "2026-12-15T09:30", "fin": T22}),
    ("cantabria", "Santander", {"guardias.json": "39_guardias.json", "telefonos.json": "39_telefonos.json"},
     None, None, {"nombre": "VALDÉS GALLO, C.B., FARMACIA", "direccion": "CL. CALVO SOTELO, 2", "inicio": T9, "fin": T22}),
    ("tarragona", "Reus", {"gpobles.php": "43_reus_2026-12-15.html", "guardies.php": "43_form.html"},
     "MES=12&DIA=15", 3, {"nombre": "Guillen-Navàs-Sentis-Villanueva", "direccion": "Av. Paisos Catalans,116 dreta",
                          "municipio": "Reus", "telefono": "977322751", "inicio": T9, "fin": T22}),
    ("teruel", "Alcañiz", {"cofteruel.org": "44_alcaniz_2026-12-15.html"}, "fecha=15%2F12%2F2026", 8,
     {"nombre": "Dª Amparo Barberá Soldado", "municipio": "Peñarroya de Tastavins", "distancia_km": 35.6,
      "inicio": None}),
    ("valencia", "Gandia", {"micof.es": "46_gandia_2026-12-15_2300.html"}, "15%2F12%2F2026+23%3A00", 1,
     {"direccion": "Paseo de las Germanias, Nº 15", "telefono": "962871277", "tipo": "abierta",
      "inicio": "2026-12-15T00:00"}),
    ("bizkaia", "Barakaldo", {"cofbizkaia.eus": "48_provincia_2026-12-15.html"}, "fecha_guardia=15%2F12%2F2026", 21,
     {"nombre": "ANDRACA ITURBE, LEIRE", "direccion": "Polígono La Paz, bl 1º CRUCES", "telefono": "944994170",
      "inicio": T9, "fin": T22}),
    ("zamora", "Zamora", {"ver_mes_completo": "49_zamora_2026-12.html"}, "listaMeses=12", None, {}),
    ("jaen", "Jaén", {"MostrarDocumento": "23_guardias_jaen_2026-12.pdf", "Farmacias_Guardia": "23_jaen_2026-12-15.html"},
     "Documento=12-GUARDIAS%20JAEN%20DICIEMBRE%202026.pdf", 5,
     {"direccion": "Paseo de España nº 35", "inicio": T22, "fin": M930}),
    ("huelva", "Huelva", {"downloader.php": "21_guardias_huelva_2026-12.pdf", "cofhuelva.org": "21_form.html"},
     "Huelva%20Diciembre%202026", 16, {"direccion": "c/ San José, 29 (Esquina c/ Cala)",
                                       "inicio": "2026-12-15T09:30", "fin": T22}),
    ("avila", "Ávila", {".pdf": "05_guardias_avila_2026-12.pdf", "capital": "05_capital.html"},
     None, 1,
     {"nombre": "Sara De Fernando García", "direccion": "C/ Segovia, 20", "telefono": "920222858",
      "inicio": "2026-12-15T09:30", "fin": "2026-12-16T09:30"}),
    ("avila", "Candeleda", {"nocturno": "05_nocturnas_2026-12-15.html"}, None, 1,
     {"nombre": "Copropiedad Rico Moreno C.B.", "direccion": "Avda. Ramón y Cajal, 44", "telefono": "633348817"}),
    ("segovia", "Segovia", {".pdf": "40_segovia_2026.pdf", "cofsegovia.com": "40_form.html"}, None, 2,
     {"nombre": "FARMACIA HERRERO ISERN", "telefono": "921427938",
      "direccion": "CARRETERA . VILLACASTIN, 10 (Frente Estación Ferrocarril)", "inicio": T22,
      "fin": "2026-12-16T10:15"}),
]


@pytest.mark.parametrize("provincia,municipio,rutas,peticion,total,esperada", CASOS, ids=[f"{c[0]}-{c[1]}" for c in CASOS])
def test_portal(provincia, municipio, rutas, peticion, total, esperada):
    t, llamadas = transporte({clave: raw(f) for clave, f in rutas.items()})
    if provincia == "a coruña":  # formulario y consulta comparten URL: cambia el método
        t = _por_metodo("15_form.html", "15_santiago_2026-12-15.json", llamadas)
        peticion, total = "FechaBusqueda=15%2F12%2F2026", 8
        esperada = {"nombre": "GUTIÉRREZ DEL OLMO MIGUEL, RAMÓN A.", "direccion": "Restollal 47 (Frente Hipercor)",
                    "telefono": "981599225", "inicio": "2026-12-15T08:45", "fin": "2026-12-15T22:15"}
    if provincia == "cordoba":
        t = _por_metodo("14_form.html", "14_cordoba_2026-12-15.html", llamadas)
        peticion = "dia=15&mes=12&ano=2026"
        esperada = {"direccion": "LUCANO, 17 (Junto a Plaza `El Potro`)", "telefono": "957482404",
                    "inicio": "2026-12-15T09:30", "fin": T22}
    r = guardias.guardia(provincia, None, municipio, transport=t)
    assert r["cobertura"] == "turnos" and r["farmacias"] and r["fuente"]["nombre"]
    if total is not None:
        assert r["total"] == total
    plano = [{**f, **f["horario"]} for f in r["farmacias"]]
    assert any(esperada.items() <= f.items() for f in plano), plano[:3]
    assert all(f["direccion"] or f["url"] for f in plano)
    if peticion:
        ultima = llamadas[-1]
        assert peticion in f"{ultima.url.query.decode()} {ultima.content.decode()}"


def _por_metodo(formulario: str, resultado: str, llamadas: list):
    import httpx

    def handler(req):
        llamadas.append(req)
        return httpx.Response(200, content=raw(resultado if req.method == "POST" else formulario))
    return httpx.MockTransport(handler)


@pytest.mark.parametrize("municipio,captura,boton", [("Valladolid", "47_capital_2026-12-15.html", "BtnNocturnaCapital"),
                                                     ("Villarramiel", "47_provincia_2026-12-15.html", "BtnProvincia")])
def test_valladolid(municipio, captura, boton):
    llamadas = []
    r = guardias.guardia("valladolid", "2026-12-15", municipio, transport=_por_metodo("47_form.html", captura, llamadas))
    cuerpo = llamadas[-1].content.decode()
    assert boton in cuerpo and "1797292800000" in cuerpo  # la fecha va también en el estado del control
    f = r["farmacias"][-1]
    if municipio == "Valladolid":
        assert r["farmacias"][0]["nombre"] == "MARÍA TERESA RODRÍGUEZ MARTÍN"
        assert f["horario"]["inicio"] == T22 and f["horario"]["fin"] == M930
    else:
        assert f["direccion"] == "Plaza Dos de Mayo, 21" and f["telefono"] == "979837541"
        assert f["horario"]["inicio"] is None


def test_soria():
    t, _ = transporte({"cofsoria.es": raw("42_provincia_2026-12-16.html")})
    r = guardias.guardia("soria", "2026-12-16", "Soria", transport=t)
    f = r["farmacias"][0]
    assert f["direccion"] == "Calle TERUEL 2" and f["municipio"] == "Soria" and f["horario"]["texto"] == "24 horas"
    assert f["horario"]["fin"] == "2026-12-17T09:00"


@pytest.mark.parametrize("zona,captura,nombre,direccion,telefono,fin", [
    ("Adeje", "38_adeje_y_arona_2026-12.pdf", None, None, None, M9),
    ("La Cuesta", "38_la_cuesta_2026-12.pdf", None, None, None, "2026-12-15T23:00"),
    ("El Paso", "38_el_paso_2026-12.pdf", "Lcda. Dª. Elena Jurado Cordovez", "C/ Tanausú, 14 - El Paso", "922485077", None),
])
def test_tenerife(zona, captura, nombre, direccion, telefono, fin):
    t, llamadas = transporte({"getguardias": raw("38_zonas_2026-12.json"),
                              "getPdf": b"<script>window.open('viewer.html?file=guardias/zona123.pdf')</script>",
                              "zona123.pdf": raw(captura)})
    r = guardias.guardia("tenerife", "2026-12-15", zona, transport=t)
    assert "2026/12" in llamadas[1].url.params["guardias"] and r["total"] == 1
    f = r["farmacias"][0]
    assert f["horario"]["fin"] == fin and len(f["telefono"]) == 9 and f["nombre"].startswith("Lcd")
    if nombre:
        assert (f["nombre"], f["direccion"], f["telefono"]) == (nombre, direccion, telefono)


def test_tenerife_dos_columnas_y_todos_los_dias():
    texto = pdf.lineas(raw("38_la_orotava_los_realejos_2026-12.pdf"), fuente="x")
    media, entera = tenerife.parsear(texto, dt.date(2026, 12, 4), "LA OROTAVA - LOS REALEJOS")
    # La dirección de la izquierda sigue en la línea de abajo.
    assert media["direccion"] == "Carretera Gral. TF 320, Nº 35 Las Arenas, La Vera (LA OROTAVA)"
    assert media["telefono"] == "922375097" and media["horario"]["fin"] == "2026-12-05T00:00"
    assert entera["nombre"] == "Lcda. Dª. Margarita Máiquez Cháves." and entera["telefono"] == "922340217"
    assert entera["horario"]["fin"] == "2026-12-05T09:00"
    assert all(len(tenerife.parsear(texto, dt.date(2026, 12, d), "x")) == 2 for d in range(1, 32))


def test_tenerife_no_adivina():
    capital = pdf.lineas(raw("38_santa_cruz_de_tenerife_2026-12.pdf"), fuente="x")
    with pytest.raises(SinCobertura):
        tenerife.parsear(capital, dt.date(2026, 12, 15), "SANTA CRUZ DE TENERIFE")
    otra = pdf.lineas(raw("38_adeje_y_arona_2026-12.pdf"), fuente="x")
    with pytest.raises(SinCobertura):  # el PDF es de otro mes
        tenerife.parsear(otra, dt.date(2027, 1, 15), "ADEJE Y ARONA")


def test_segovia_lee_todo_el_calendario():
    texto = pdf.lineas(raw("40_segovia_2026.pdf"), fuente="x")
    dias = [dt.date(2026, 9, 6) + dt.timedelta(days=n) for n in range(117)]
    fichas = {(f["nombre"], f["direccion"], f["telefono"]) for d in dias for f in segovia.parsear(texto, d)}
    # Cada farmacia sale siempre con la misma dirección y teléfono: las columnas no se mezclan.
    assert len(fichas) == len({f[0] for f in fichas}) == 23
    with pytest.raises(SinCobertura):
        segovia.parsear(texto, dt.date(2027, 1, 1))


def test_jaen_todos_los_dias_del_mes():
    texto = pdf.lineas(raw("23_guardias_jaen_2026-12.pdf"), fuente="x")
    dias = [jaen.parsear(texto, dt.date(2026, 12, d)) for d in range(1, 32)]
    assert all(len(fs) == 5 for fs in dias)
    assert [f["direccion"] for f in dias[14]] == [
        "Millán de Priego nº 45", "Paseo de la Estación nº 11", "Paseo de la Estación nº 50",
        "Avda. de Andalucía nº 32", "Paseo de España nº 35"]


def test_huelva_segun_el_tipo_de_dia():
    texto = pdf.lineas(raw("21_guardias_huelva_2026-12.pdf"), fuente="x")
    n = {d: len(huelva.parsear(texto, dt.date(2026, 12, d))) - 2 for d in (15, 19, 20, 25)}
    assert n == {15: 14, 19: 6, 20: 3, 25: 5}  # laborable, sábado, domingo y Navidad, sin contar las dos de 24 h
    with pytest.raises(SinCobertura):
        huelva.parsear(texto, dt.date(2026, 11, 15))


def test_avila_todos_los_dias_del_mes():
    texto = pdf.lineas(raw("05_guardias_avila_2026-12.pdf"), fuente="x")
    n = {d: len(avila.parsear_capital(texto, dt.date(2026, 12, d))) for d in range(1, 32)}
    assert {d for d, k in n.items() if k == 3} == {6, 7, 8, 13, 20, 25, 27}  # domingos y festivos: día y noche aparte
    assert set(n.values()) == {1, 3}
    assert avila.parsear_capital(texto, dt.date(2026, 12, 27))[2]["telefono"] is None  # errata del PDF: 8 cifras
    with pytest.raises(SinCobertura):
        avila.parsear_noche(raw("05_nocturnas_2026-12-15.html"), dt.date(2026, 12, 16))


def test_consejo_general_sin_datos_da_enlace():
    from farmacias.guardias import cgcof
    from farmacias.territorio import provincia
    t = httpx.MockTransport(lambda r: httpx.Response(200, content=(
        raw("cgcof_29_form.html") if "Provincia_pNew" in r.url.path else b"<p>Error</p>Datos no disponibles")))
    with pytest.raises(SinCobertura, match="no disponibles"):
        cgcof.consultar(provincia("malaga"), dt.date(2026, 12, 15), "Marbella", transport=t)


@pytest.mark.parametrize("cuerpo", [b"<html><body><h1>En mantenimiento</h1></body></html>", b"{}", b"[]"],
                         ids=["html", "objeto", "lista"])
@pytest.mark.parametrize("provincia,municipio,rutas", [c[:3] for c in CASOS] + [
    ("castellon", "Benicasim", {}), ("madrid", "Móstoles", {}), ("soria", "Soria", {}), ("valladolid", "Valladolid", {}),
    ("asturias", "Oviedo", {}), ("toledo", "Toledo", {})], ids=lambda x: x if isinstance(x, str) else "")
def test_una_web_irreconocible_nunca_es_ninguna_de_guardia(provincia, municipio, rutas, cuerpo, tmp_path, monkeypatch):
    """La web se rompe en la primera petición, en la segunda…: hay error o enlace oficial, nunca una lista vacía."""
    for rota in (1, 2, 3):
        monkeypatch.setenv("FARMACIAS_CACHE_DIR", str(tmp_path / str(rota)))
        pedidas = []

        def responder(r, pedidas=pedidas, rota=rota):
            pedidas.append(r)
            nombre = next((f for k, f in rutas.items() if k in str(r.url)), None)
            return httpx.Response(200, content=cuerpo if len(pedidas) >= rota or not nombre else raw(nombre))
        try:
            r = guardias.guardia(provincia, None, municipio, transport=httpx.MockTransport(responder))
        except (UpstreamError, UsageError):
            continue
        assert r["farmacias"] or r["cobertura"] == "enlace_oficial", (rota, r)


def test_pdf_roto_es_upstream():
    with pytest.raises(UpstreamError):
        pdf.lineas(b"<html>no es un pdf</html>", fuente="x")


def test_provincia_de_segovia_y_zamora_dan_enlace():
    for prov, muni in (("segovia", "Cuéllar"), ("zamora", "Benavente"), ("caceres", None),
                       ("jaen", "Linares"), ("huelva", "Lepe")):
        r = guardias.guardia(prov, "2026-12-20", muni)
        assert r["cobertura"] == "enlace_oficial" and r["farmacias"] is None


def test_lleida_guardia_de_noche_y_pueblos():
    noche = lleida.parsear(raw("25_lleida_2026-12-15.html"), dt.date(2026, 12, 15))[-1]
    assert noche["direccion"] == "Prat de la Riba, 53" and noche["horario"]["inicio"] == T22
    pueblo, = lleida.parsear(raw("25_les-borges-blanques_2026-12-15.html"), dt.date(2026, 12, 15))
    assert pueblo["tipo"] == "localizada" and pueblo["telefono"] == "973142068"  # la web junta fijo y móvil


def test_cordoba_pueblo_sin_hora_de_inicio():
    fs = cordoba.parsear(raw("14_lucena_2026-12-15.html"), dt.date(2026, 12, 15), "LUCENA")
    assert len(fs) == 5 and fs[0]["direccion"] == "EL PESO, 17"
    assert fs[0]["horario"] == {"texto": "HASTA LAS 22:00 HORAS", "inicio": None, "fin": T22}
    assert fs[-1]["horario"]["texto"] == "TODA LA NOCHE"


def test_girona_solo_las_de_guardia():
    fs = girona.parsear(raw("17_girona_2026-12-15.html"), dt.date(2026, 12, 15))
    assert [f["nombre"] for f in fs] == ["A. NEBOT", "O. ALTARRIBA GARRIGA"]


def test_pontevedra_noche_sin_horas_y_sin_la_de_ayer():
    import json
    fs = pontevedra.parsear(json.loads(raw("36_vigo_2026-12-15.json")), dt.date(2026, 12, 15))
    noche = [f for f in fs if f["horario"]["texto"].startswith("Nocturno")]
    assert len(noche) == 2 and all(f["horario"]["inicio"] is None for f in noche)


def test_teruel_la_que_acaba_por_la_manana():
    f = teruel.parsear(raw("44_teruel_2026-12-16.html"), dt.date(2026, 12, 16))[0]
    assert f["horario"]["inicio"] == "2026-12-16T00:00" and f["horario"]["fin"] == "2026-12-16T10:00"


def test_cantabria_fuera_del_calendario():
    with pytest.raises(SinCobertura):
        t, _ = transporte({"guardias.json": raw("39_guardias.json"), "telefonos.json": raw("39_telefonos.json")})
        cantabria.consultar({"codigo": "39"}, dt.date(2031, 1, 1), None, t)


def test_murcia_otra_fecha_por_calendario():
    t, llamadas = transporte({"/calendar": raw("30_calendario_farmacia94.json"),
                              "api/pharmacies": raw("30_region_2026-12-15.json")})
    # El calendario capturado (farmacia 94) llega hasta 2025.
    r = guardias.guardia("murcia", "2025-12-16", "Fortuna", transport=t)
    assert r["cobertura"] == "turnos" and r["total"] == 2 and "/calendar" in str(llamadas[-1].url)
    r = guardias.guardia("murcia", "2031-01-01", "Fortuna", transport=t)  # fuera del calendario
    assert r["cobertura"] == "enlace_oficial" and r["farmacias"] is None
    r = guardias.guardia("murcia", "2026-12-16", "Murcia", transport=t)  # demasiadas farmacias
    assert r["cobertura"] == "enlace_oficial" and "demasiadas" in r["aviso"]


def test_municipio_que_no_aparece_es_no_lo_se_y_dice_donde_hay():
    t, _ = transporte({"cofbizkaia.eus": raw("48_provincia_2026-12-15.html")})
    r = guardias.guardia("bizkaia", None, "Ubide", transport=t)
    assert r["cobertura"] == "enlace_oficial" and r["farmacias"] is None and "Las hay en" in r["aviso"]


def test_poblacion_que_no_esta_en_la_web():
    t, _ = transporte({"locations": raw("03_locations.json")})
    with pytest.raises(UsageError) as e:
        guardias.guardia("alicante", None, "Famorca", transport=t)
    assert "Benidorm" in e.value.details["poblaciones"]


def test_de_madrugada_se_ve_la_de_anoche_aunque_no_tenga_horas(monkeypatch):
    fijar_ahora(monkeypatch, dt.datetime(2026, 12, 15, 3, 0))
    t, _ = transporte({"ver_mes_completo": raw("49_zamora_2026-12.html")})
    r = guardias.guardia("zamora", None, "Zamora", transport=t)
    anoche = [f for f in r["farmacias"] if "2026-12-14" in (f["horario"]["texto"] or "")]
    assert len(anoche) == 1 and anoche[0]["horario"]["texto"].startswith("Nocturna")


def test_elegir_y_nombres():
    al = {"codigo": "03"}
    ops = [("27", "Elche/Elx"), ("28", "Elche/Elx Costa"), ("9", "Campello (el)"), ("5", "Benejama")]
    assert comun.elegir(ops, "Elche", al)[0] == "27" and comun.elegir(ops, "Elx", al)[0] == "27"
    assert comun.elegir(ops, "El Campello", al)[0] == "9" and comun.elegir(ops, "Beneixama", al)[0] == "5"
    assert comun.norm("Castell, Es") == comun.norm("Es Castell") and comun.norm("L’Arboç") == comun.norm("Arboç, L'")


def test_del_municipio_prefiere_el_nombre_exacto():
    fs = [comun.farmacia(direccion=x, municipio=x) for x in ("CABRA", "CABRA DEL SANTO CRISTO", "CABRA (GAENA)")]
    assert [f["municipio"] for f in comun.del_municipio(fs, "Cabra", {"codigo": "14"})[0]] == ["CABRA", "CABRA (GAENA)"]
