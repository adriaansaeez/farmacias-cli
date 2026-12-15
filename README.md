# farmacias-cli

CLI y servidor MCP para consultar **farmacias, farmacias de guardia y medicamentos en España** a partir de
fuentes públicas oficiales. Pensado para que un agente lo use: todos los comandos escriben JSON en stdout y los
errores van a stderr con un código de salida estable.

> **No oficial.** No tiene relación con el CGCOF, los colegios de farmacéuticos ni la AEMPS.
> **No da consejo médico.** Solo datos administrativos y del registro público de medicamentos. En una urgencia, 112.

## Instalar

Necesitas Python 3.12+ y [uv](https://docs.astral.sh/uv/).

```sh
uv tool install git+https://github.com/adriaansaeez/farmacias-cli
farmacias --help
```

## Comandos

| Comando | Qué hace | Fuente |
|---|---|---|
| `medicamento NOMBRE [--todos] [--pagina N]` | Busca por nombre comercial o principio activo | CIMA (AEMPS), API REST abierta |
| `medicamento --nregistro N` / `--cn CN` | Detalle: presentaciones, principios activos, prospecto, ficha técnica, problemas de suministro | CIMA |
| `provincias` | Las 52 provincias (código INE), la web oficial de guardias y si el CLI lee sus turnos (`lee_turnos`) | Reconocimiento propio |
| `guardia -m MUNICIPIO [-p PROVINCIA] [--fecha YYYY-MM-DD]` | Farmacias de guardia con dirección, horario (`inicio`/`fin`) y, según la fuente, nombre, teléfono y coordenadas. Donde no se pueden leer, da la web oficial (`cobertura: "enlace_oficial"`, `farmacias: null`) | Ver tabla de cobertura |
| `mcp` | Arranca el servidor MCP por stdio con las mismas funciones | – |

## Cobertura de guardias (47 de 52 provincias)

Comprobado contra las webs reales el 15/12/2026. «Fechas» es lo que publica la fuente, no un límite del CLI.

| Adaptador | Provincias | Nombre | Teléfono | Coordenadas | Fechas |
|---|---|---|---|---|---|
| `cgcof` (motor del Consejo General) | Badajoz, Burgos, La Rioja, Málaga, Salamanca, Zaragoza, Ceuta, Melilla | no | no | no | cualquiera |
| `cofcam` (API de Castilla-La Mancha) | Albacete, Ciudad Real, Cuenca, Guadalajara, Toledo | sí | sí | sí | cualquiera |
| `vcomm` (plugin de WordPress compartido) | Almería, Cádiz, Las Palmas, Ourense, Sevilla | sí | sí | salvo Almería | cualquiera |
| `madrid` (datos abiertos, CC BY 4.0) | Madrid capital | no (nº de farmacia) | sí | no | año en curso |
| `madrid` (buscador del colegio) | Resto de la Comunidad de Madrid | no | sí | sí | **solo hoy** |
| `castellon` | Castellón | sí | sí | sí | cualquiera (hoy, datos abiertos CC BY; otras, el colegio) |
| `coruna`, `pontevedra`, `gipuzkoa`, `huesca`, `valladolid` | Una cada uno | sí | sí | sí | cualquiera |
| `alava` | Álava | sí | sí | sí | las del calendario publicado |
| `asturias`, `balears`, `bizkaia`, `girona`, `lleida`, `navarra` | Una cada uno | sí | sí | no | cualquiera |
| `cantabria` | Cantabria | sí | sí | no | las del calendario publicado |
| `tarragona` | Tarragona | sí | sí | no | año en curso |
| `alicante`, `teruel` | Una cada uno | sí | no | no | cualquiera |
| `cordoba` | Córdoba | no | sí | no | año en curso |
| `soria` | Soria | no | no | no | cualquiera |
| `murcia` | Murcia | sí | sí | no | hoy; otras fechas, solo en municipios con pocas farmacias |
| `valencia` | Valencia | no | sí | sí | cualquiera: son las **abiertas a las 23:00** |
| `caceres` | Cáceres | sí | sí | sí | **solo ahora**: son las abiertas en este momento |
| `tenerife` (PDF mensual por zona) | Santa Cruz de Tenerife, **salvo la capital** | sí | sí | no | meses publicados |
| `avila` | Ávila capital (PDF mensual) y otras nueve poblaciones (solo la noche de hoy) | sí | sí | no | meses publicados; fuera de la capital, hoy |
| `segovia` (PDF) | **Solo** Segovia capital | sí | sí | no | año publicado |
| `zamora` | **Solo** Zamora capital | sí | sí | no | las del calendario publicado |
| `jaen`, `huelva` (PDF mensual) | **Solo** las capitales | no | no | no | meses publicados |

Sin lectura de turnos, con enlace a la web oficial y el motivo en `avisos`:

| Provincia | Por qué |
|---|---|
| Barcelona | Su web rechaza las consultas automáticas (HTTP 403) |
| Lugo | Su buscador pide un captcha |
| León | El servicio de guardias del colegio no respondía |
| Granada | Un PDF por localidad, con excepciones en texto libre |
| Palencia | PDF con columnas mezcladas |

Las consultas fuera de lo que publica cada fuente también devuelven la web oficial y el motivo. Muchos pueblos no
salen en la web de su colegio porque no tienen farmacia de guardia propia: en ese caso el error lista las poblaciones que sí
están, o el aviso dice dónde las hay ese día. Si una web cambia o responde sin ninguna farmacia, tampoco se da por «ninguna de
guardia»: sale el enlace oficial.

Las peticiones a cada web van a una por segundo como mucho, y lo que cambia poco (CSV anual de Madrid, listas de
municipios) se guarda en caché en `~/.cache/farmacias` (`FARMACIAS_CACHE_DIR`).

Basta el nombre del municipio (`farmacias guardia -m Marbella`): la provincia sale de la relación de municipios
del INE a 1/1/2026 (incluida en el paquete, vía [codeforspain](https://github.com/codeforspain/ds-organizacion-administrativa)).
Si hay varios con ese nombre (Arroyomolinos está en Cáceres y en Madrid), el error lista las candidatas.

## Servidor MCP

```json
{
  "mcpServers": {
    "farmacias": { "command": "farmacias", "args": ["mcp"] }
  }
}
```

Herramientas: `medicamento_buscar`, `medicamento_detalle`, `provincias`, `farmacias_guardia`. Un error vuelve
como JSON con `error`, `message` y `hint`.

## Códigos de salida

| Código | `error` | Cuándo |
|---|---|---|
| 0 | – | Bien |
| 2 | `usage` | Parámetros incorrectos |
| 4 | `not_found` / `unavailable` | No existe, o la fuente no se puede leer todavía |
| 5 | `upstream` | La web de origen falla o no responde |

## Fuentes y hoja de ruta

El estudio de fuentes está en [docs/reconocimiento-fuentes.md](docs/reconocimiento-fuentes.md) y las capturas
reales de cada portal, con notas de cómo se consultan, en [tests/fixtures/raw](tests/fixtures/raw). Siguiente paso:
`buscar --cerca-de` con OpenStreetMap + Nominatim y las provincias que faltan.

## Desarrollo

```sh
uv sync
uv run pytest                    # sin red
FARMACIAS_LIVE=1 uv run pytest   # también contra las webs reales
```
