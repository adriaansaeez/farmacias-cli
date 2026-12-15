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

## Cobertura de guardias (17 de 52 provincias)

| Adaptador | Provincias | Nombre | Teléfono | Coordenadas | Fechas |
|---|---|---|---|---|---|
| `cgcof` (motor del Consejo General) | Ávila, Badajoz, Burgos, La Rioja, Málaga, Salamanca, Zaragoza, Ceuta, Melilla | no | no | no | cualquiera; pide `--municipio` |
| `cofcam` (API de Castilla-La Mancha) | Albacete, Ciudad Real, Cuenca, Guadalajara, Toledo | sí | sí | sí | cualquiera |
| `madrid` (datos abiertos, CC BY 4.0) | Madrid **capital** | no (nº de farmacia) | sí | no | año en curso |
| `castellon` (datos abiertos, CC BY) | Castellón | sí | sí | sí | **solo hoy** |
| `asturias` (buscador del colegio) | Asturias | sí | sí | no | cualquiera |

El resto de provincias, y las consultas fuera de lo que publica cada fuente, devuelven la web oficial del colegio.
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
`buscar --cerca-de` con OpenStreetMap + Nominatim y más colegios provinciales.

## Desarrollo

```sh
uv sync
uv run pytest                    # sin red
FARMACIAS_LIVE=1 uv run pytest   # también contra las webs reales
```
