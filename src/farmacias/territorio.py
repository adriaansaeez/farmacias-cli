"""Provincias (códigos INE) y la web oficial donde cada una publica sus farmacias de guardia.

`familia` dice qué tipo de portal es, y por tanto qué adaptador podrá leerlo:
  cgcof           motor del Consejo General (farmaciasguardia.farmaceuticos.com)
  cofcam          API común de los colegios de Castilla-La Mancha
  madrid          datos abiertos del Ayuntamiento de Madrid (solo la capital)
  castellon       datos abiertos de la Diputación de Castellón (solo hoy)
  asturias        buscador del colegio de Asturias
  colegio         portal propio del colegio provincial
"""

from __future__ import annotations

import unicodedata

from .errors import NotFound

PROVINCIAS: list[dict[str, str]] = [
    {"codigo": "01", "nombre": "Araba/Álava", "comunidad": "País Vasco", "familia": "colegio",
     "guardias_url": "https://cofalava.org/farmacias-de-guardia/?idmenu=1014"},
    {"codigo": "02", "nombre": "Albacete", "comunidad": "Castilla-La Mancha", "familia": "cofcam",
     "guardias_url": "https://farmaciasdeguardia.cofcam.es/"},
    {"codigo": "03", "nombre": "Alicante/Alacant", "comunidad": "Comunitat Valenciana", "familia": "colegio",
     "guardias_url": "https://www.cofalicante.com/farmacias-de-guardia/"},
    {"codigo": "04", "nombre": "Almería", "comunidad": "Andalucía", "familia": "colegio",
     "guardias_url": "https://www.cofalmeria.com/farmacias-guardia"},
    {"codigo": "05", "nombre": "Ávila", "comunidad": "Castilla y León", "familia": "cgcof",
     "guardias_url": "https://farmaciasguardia.farmaceuticos.com/web_guardias/publico/Provincia_pNew.asp?id=05"},
    {"codigo": "06", "nombre": "Badajoz", "comunidad": "Extremadura", "familia": "cgcof",
     "guardias_url": "https://farmaciasguardia.farmaceuticos.com/web_guardias/publico/Provincia_pNew.asp?id=06"},
    {"codigo": "07", "nombre": "Illes Balears", "comunidad": "Illes Balears", "familia": "colegio",
     "guardias_url": "https://www.cofib.es/es/llistat_guardies.aspx"},
    {"codigo": "08", "nombre": "Barcelona", "comunidad": "Cataluña", "familia": "colegio",
     "guardias_url": "https://www.farmaguia.net/desktop/"},
    {"codigo": "09", "nombre": "Burgos", "comunidad": "Castilla y León", "familia": "cgcof",
     "guardias_url": "https://farmaciasguardia.farmaceuticos.com/web_guardias/publico/Provincia_pNew.asp?id=09"},
    {"codigo": "10", "nombre": "Cáceres", "comunidad": "Extremadura", "familia": "colegio",
     "guardias_url": "https://farmacias.cofcaceres.es/"},
    {"codigo": "11", "nombre": "Cádiz", "comunidad": "Andalucía", "familia": "colegio",
     "guardias_url": "https://www.cofcadiz.es/farmacias-de-guardia/"},
    {"codigo": "12", "nombre": "Castellón/Castelló", "comunidad": "Comunitat Valenciana", "familia": "castellon",
     "guardias_url": "https://www.cofcastellon.org/farmaciasGuardia.jsp"},
    {"codigo": "13", "nombre": "Ciudad Real", "comunidad": "Castilla-La Mancha", "familia": "cofcam",
     "guardias_url": "https://www.cofciudadreal.com/buscador-farmacias-de-guardia/"},
    {"codigo": "14", "nombre": "Córdoba", "comunidad": "Andalucía", "familia": "colegio",
     "guardias_url": "https://www.cofco.org/"},
    {"codigo": "15", "nombre": "A Coruña", "comunidad": "Galicia", "familia": "colegio",
     "guardias_url": "https://www.cofc.es/farmacia/index"},
    {"codigo": "16", "nombre": "Cuenca", "comunidad": "Castilla-La Mancha", "familia": "cofcam",
     "guardias_url": "https://farmaciasdeguardia.cofcam.es/"},
    {"codigo": "17", "nombre": "Girona", "comunidad": "Cataluña", "familia": "colegio",
     "guardias_url": "https://www.cofgi.org/farmacies/farmacies-de-guardia"},
    {"codigo": "18", "nombre": "Granada", "comunidad": "Andalucía", "familia": "colegio",
     "guardias_url": "https://www.cofgranada.com/Paginas/Farmacias_Guardia.asp"},
    {"codigo": "19", "nombre": "Guadalajara", "comunidad": "Castilla-La Mancha", "familia": "cofcam",
     "guardias_url": "https://www.cofguadalajara.es/cofgu/cms/repositorios/RepositorioFicha.asp?IdMenu=156&IdRepositorio=36"},
    {"codigo": "20", "nombre": "Gipuzkoa", "comunidad": "País Vasco", "familia": "colegio",
     "guardias_url": "https://www.cofgipuzkoa.eus/ciudadano/farmacias-gipuzkoa/farmacias-de-guardia-2/"},
    {"codigo": "21", "nombre": "Huelva", "comunidad": "Andalucía", "familia": "colegio",
     "guardias_url": "https://cofhuelva.org/cuadro-de-guardias"},
    {"codigo": "22", "nombre": "Huesca", "comunidad": "Aragón", "familia": "colegio",
     "guardias_url": "https://www.cofhuesca.com/farmacias-de-guardia"},
    {"codigo": "23", "nombre": "Jaén", "comunidad": "Andalucía", "familia": "colegio",
     "guardias_url": "https://www.farmaceuticosdejaen.es/Paginas/Farmacias_Guardia.asp"},
    {"codigo": "24", "nombre": "León", "comunidad": "Castilla y León", "familia": "colegio",
     "guardias_url": "https://www.cofleon.es/farmacias-de-guardia/"},
    {"codigo": "25", "nombre": "Lleida", "comunidad": "Cataluña", "familia": "colegio",
     "guardias_url": "https://www.coflleida.cat/cat/farmacies/farmacies.asp"},
    {"codigo": "26", "nombre": "La Rioja", "comunidad": "La Rioja", "familia": "cgcof",
     "guardias_url": "https://farmaciasguardia.farmaceuticos.com/web_guardias/publico/Provincia_pNew.asp?id=26"},
    {"codigo": "27", "nombre": "Lugo", "comunidad": "Galicia", "familia": "colegio",
     "guardias_url": "https://www.coflugo.org/farmacia-guardia"},
    {"codigo": "28", "nombre": "Madrid", "comunidad": "Comunidad de Madrid", "familia": "madrid",
     "guardias_url": "https://www.cofm.es/es/buscador-de-farmacias/"},
    {"codigo": "29", "nombre": "Málaga", "comunidad": "Andalucía", "familia": "cgcof",
     "guardias_url": "https://farmaciasguardia.farmaceuticos.com/web_guardias/publico/Provincia_pNew.asp?id=29"},
    {"codigo": "30", "nombre": "Murcia", "comunidad": "Región de Murcia", "familia": "colegio",
     "guardias_url": "https://web.cofrm.com/buscador-de-farmacias/"},
    {"codigo": "31", "nombre": "Navarra", "comunidad": "Comunidad Foral de Navarra", "familia": "colegio",
     "guardias_url": "https://administracionelectronica.navarra.es/FarmaciasGuardia/"},
    {"codigo": "32", "nombre": "Ourense", "comunidad": "Galicia", "familia": "colegio",
     "guardias_url": "https://www.cofourense.es/buscador-de-farmacias-de-guardia/"},
    {"codigo": "33", "nombre": "Asturias", "comunidad": "Principado de Asturias", "familia": "asturias",
     "guardias_url": "https://www.farmasturias.org/GESCOF/cms/Guardias/FarmaciaBuscar.asp?IdMenu=355"},
    {"codigo": "34", "nombre": "Palencia", "comunidad": "Castilla y León", "familia": "colegio",
     "guardias_url": "https://www.cofpalencia.org/PUBLICO/CALENDARIOS%20DE%20GUARDIA/menu_calendarios_guardia.htm"},
    {"codigo": "35", "nombre": "Las Palmas", "comunidad": "Canarias", "familia": "colegio",
     "guardias_url": "https://www.coflaspalmas.es/es/buscador-de-farmacias/"},
    {"codigo": "36", "nombre": "Pontevedra", "comunidad": "Galicia", "familia": "colegio",
     "guardias_url": "https://cofpo.org/inicio/farmacias/farmacias-de-guardia/"},
    {"codigo": "37", "nombre": "Salamanca", "comunidad": "Castilla y León", "familia": "cgcof",
     "guardias_url": "https://farmaciasguardia.farmaceuticos.com/web_guardias/publico/Provincia_pNew.asp?id=37"},
    {"codigo": "38", "nombre": "Santa Cruz de Tenerife", "comunidad": "Canarias", "familia": "colegio",
     "guardias_url": "https://www.coftenerife.es/ciudadanos/farmacias-de-guardia/"},
    {"codigo": "39", "nombre": "Cantabria", "comunidad": "Cantabria", "familia": "colegio",
     "guardias_url": "https://cofcantabria.org/cofguardiasclient/"},
    {"codigo": "40", "nombre": "Segovia", "comunidad": "Castilla y León", "familia": "colegio",
     "guardias_url": "https://cofsegovia.com/farmacias-de-guardia/"},
    {"codigo": "41", "nombre": "Sevilla", "comunidad": "Andalucía", "familia": "colegio",
     "guardias_url": "https://www.farmaceuticosdesevilla.es/ciudadanos/utilidades/localizador-de-farmacias/"},
    {"codigo": "42", "nombre": "Soria", "comunidad": "Castilla y León", "familia": "colegio",
     "guardias_url": "https://www.cofsoria.es/ciudadanos/farmaciasguardia/"},
    {"codigo": "43", "nombre": "Tarragona", "comunidad": "Cataluña", "familia": "colegio",
     "guardias_url": "https://www.coft.cat/font/guardies.php"},
    {"codigo": "44", "nombre": "Teruel", "comunidad": "Aragón", "familia": "colegio",
     "guardias_url": "https://www.cofteruel.org/ciudadanos/listado-de-farmacias/"},
    {"codigo": "45", "nombre": "Toledo", "comunidad": "Castilla-La Mancha", "familia": "cofcam",
     "guardias_url": "https://farmaciasdeguardia.cofcam.es/"},
    {"codigo": "46", "nombre": "Valencia/València", "comunidad": "Comunitat Valenciana", "familia": "colegio",
     "guardias_url": "https://www.micof.es/ver/124/?buscarGuardia=1"},
    {"codigo": "47", "nombre": "Valladolid", "comunidad": "Castilla y León", "familia": "colegio",
     "guardias_url": "https://ciudadanos.farmaceuticosdevalladolid.es/FarmaciasGuardia.aspx"},
    {"codigo": "48", "nombre": "Bizkaia", "comunidad": "País Vasco", "familia": "colegio",
     "guardias_url": "https://www.cofbizkaia.eus/farmacias_de_guardia/"},
    {"codigo": "49", "nombre": "Zamora", "comunidad": "Castilla y León", "familia": "colegio",
     "guardias_url": "https://cofzamora.es/"},
    {"codigo": "50", "nombre": "Zaragoza", "comunidad": "Aragón", "familia": "cgcof",
     "guardias_url": "https://farmaciasguardia.farmaceuticos.com/web_guardias/publico/Provincia_pNew.asp?id=50"},
    {"codigo": "51", "nombre": "Ceuta", "comunidad": "Ceuta", "familia": "cgcof",
     "guardias_url": "https://farmaciasguardia.farmaceuticos.com/web_guardias/publico/Provincia_pNew.asp?id=51"},
    {"codigo": "52", "nombre": "Melilla", "comunidad": "Melilla", "familia": "cgcof",
     "guardias_url": "https://farmaciasguardia.farmaceuticos.com/web_guardias/publico/Provincia_pNew.asp?id=52"},
]


def _norm(s: str) -> str:
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return " ".join(s.replace("-", " ").split())


def provincia(texto: str) -> dict[str, str]:
    """Busca una provincia por código INE ("29") o por nombre, sin tildes ni mayúsculas ("malaga", "Alacant")."""
    t = texto.strip()
    if t.isdigit():
        t = t.zfill(2)
        for p in PROVINCIAS:
            if p["codigo"] == t:
                return p
    else:
        q = _norm(t)
        for p in PROVINCIAS:
            if q in (_norm(x) for x in p["nombre"].split("/")) or q == _norm(p["nombre"]):
                return p
        candidatas = [p for p in PROVINCIAS if q in _norm(p["nombre"])]
        if len(candidatas) == 1:
            return candidatas[0]
    raise NotFound(f"No conozco la provincia {texto!r}.",
                   hint="Usa el código INE de dos cifras o el nombre; `farmacias provincias` las lista todas.")
