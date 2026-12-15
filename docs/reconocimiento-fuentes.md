# Reconocimiento de fuentes (diciembre 2026)

Objetivo: cubrir **todos los municipios de España** con tres consultas: directorio de farmacias
(`buscar`, `contacto`), farmacias de guardia (`guardia`) y medicamentos (`medicamento`).

Conclusión corta: **no existe una fuente nacional única con API para las guardias.** Hay una capa
nacional de enlaces (CGCOF) que reparte en ~52 portales provinciales, y unas pocas familias de
motores comunes. El directorio de farmacias sí puede salir de fuentes nacionales/abiertas
(OpenStreetMap + registros autonómicos). Medicamentos tiene API oficial (CIMA).

## 1. Medicamentos: CIMA (AEMPS) — API REST oficial, abierta

- Base: `https://cima.aemps.es/cima/rest/`
- Probado: `GET medicamentos?nombre=ibuprofeno` → JSON `{totalFilas, pagina, tamanioPagina, resultados[]}`
  (137 resultados). Cada resultado trae `nregistro`, `nombre`, `labtitular`, `cpresc` ("Sin Receta"…),
  `estado`, `comerc`, `receta`, `generico`, `docs[]` (ficha técnica / prospecto en PDF y HTML),
  `fotos[]`, `viasAdministracion`, `formaFarmaceutica`, `vtm`, `dosis`.
- Otros endpoints conocidos: `medicamento?nregistro=`, `presentaciones`, `psuministro` (problemas de
  suministro), `buscarEnFichaTecnica`, `docSegmentado/contenido`.
- Sin autenticación. **Es la fuente más estable: primer comando del MVP.**

## 2. Farmacias de guardia

### 2.1 Capa nacional: CGCOF (farmaceuticos.com)

- `https://www.farmaceuticos.com/farmacias-de-guardia/<provincia>/` existe para las 52 provincias,
  pero **no muestra guardias**: es un botón "Consultar" que lleva al portal de cada colegio.
- El CGCOF sí aloja un motor propio para algunas provincias:
  `https://farmaciasguardia.farmaceuticos.com/web_guardias/publico/Provincia_pNew.asp?id=<INE prov>`
  (formulario fecha + zona + población; ASP clásico, sin API). Usado por:
  **Málaga (29), Zaragoza (50), Ávila (05), Burgos (09), Salamanca (37), Badajoz (06), La Rioja (26),
  Ceuta (51), Melilla (52)**. Un solo adaptador → 9 provincias. Pendiente: capturar el HTML del
  formulario y de la respuesta (WebFetch no lo da; hay que hacerlo con curl/navegador).

### 2.2 Motores compartidos entre colegios

- `https://farmaciasdeguardia.cofcam.es/` → **Albacete, Cuenca, Toledo** (un adaptador, 3 provincias).
- Familia "GESCOF/cms" (ASP) → Asturias, Guadalajara (probablemente comparten software).
- Familia "Paginas/Farmacias_Guardia.asp" → Granada, Jaén.

### 2.3 Datos abiertos (lo más fiable, poco territorio)

| Fuente | Ámbito | Formato | Licencia | Frecuencia |
|---|---|---|---|---|
| datos.madrid.es dataset 214440 "Farmacias de guardia" (origen COFM) | Ciudad de Madrid | CSV/XLSX/PDF | CC BY 4.0 | Mensual |
| Diputación de Castellón (dipcas.opendatasoft.com) "Ubicación y disponibilidad de las farmacias de guardia" | Provincia de Castellón | CSV/JSON/GeoJSON/SHP + API Opendatasoft | CC BY | Actualizado 4/12/2026 |
| Navarra `administracionelectronica.navarra.es/FarmaciasGuardia/` | Navarra | web del Gobierno | – | – |

### 2.4 Resto: portal propio de cada colegio (HTML, buscadores, PDF)

Lista completa de URLs por provincia en `farmaguardias.es/fuentes/` (verificada el 15/12/2026), por
ejemplo Alicante `cofalicante.com/farmacias-de-guardia/`, Valencia `micof.es/ver/124/?buscarGuardia=1`,
Madrid `cofm.es/es/buscador-de-farmacias/`, Barcelona `farmaguia.net`, Bizkaia, Gipuzkoa, Álava (este
último pedía login según la investigación inicial). Cada uno requiere un adaptador.

### 2.5 Agregadores privados (referencia, no fuente)

`farmacias-de-guardia.es` y `farmaguardias.es` dicen cubrir toda España importando cada mañana de los
colegios. Confirman que la vía es "un adaptador por familia de portal". No se usarán como fuente
(términos de uso, datos de terceros), solo para contrastar resultados en tests.

### Estimación de cobertura por adaptadores

| Adaptador | Provincias |
|---|---|
| CGCOF `web_guardias` | 9 |
| COFCAM | 3 |
| Castellón (Opendatasoft) | 1 |
| Madrid ciudad (datos abiertos) + COFM para el resto de la Comunidad | 1 |
| Familias ASP compartidas (por confirmar) | ~4 |
| **Subtotal con ~5 adaptadores** | **~18 de 52** |
| Resto: un adaptador por colegio | ~34 |

## 3. Directorio de farmacias (no guardias)

- **OpenStreetMap** (`amenity=pharmacy`, vía Overpass): cobertura nacional, ODbL, con coordenadas y a
  menudo horario (`opening_hours`). Hubo importaciones oficiales en Madrid y Cataluña (wiki OSM).
  Calidad desigual fuera de esas zonas. Base para `buscar --cerca-de`.
- **Registros autonómicos abiertos**: Castilla y León (datosabiertos.jcyl.es, CSV/XML, diario, CC BY),
  Comunidad de Madrid (datos.comunidad.madrid, "oficinas_farmacia"). Más fiables que OSM donde existen.
- **REGCESS** (Ministerio de Sanidad): registro general de establecimientos sanitarios; no ofrece
  descarga abierta de oficinas de farmacia (hay una petición sin resolver en datos.gob.es).

## 4. Geocodificación y territorio

- **Nominatim** (OSM): sin clave; política de uso 1 petición/s, User-Agent propio, sin uso masivo →
  cachear resultados en local.
- **CartoCiudad** (IGN, CC BY 4.0): geocodificador oficial español, alternativa/respaldo a Nominatim.
- Municipios y provincias: códigos INE (provincia = 2 dígitos, que coinciden con el `id` del motor CGCOF).

## 5. Riesgos

- Los portales de colegios cambian sin aviso → tests de contrato por adaptador y comando `fuentes`
  que diga qué adaptador falla.
- Algunas webs bloquean robots o piden login (Álava) → marcar como "no disponible" con el enlace oficial.
- Datos sanitarios personales fuera de alcance (RGPD): solo datos administrativos de farmacias.

## Pendiente de comprobar en vivo (con curl, fuera de WebFetch)

1. HTML del formulario y respuesta de `web_guardias/publico/Provincia_pNew.asp`.
2. Columnas del CSV de Madrid y de Castellón.
3. Conteo de `amenity=pharmacy` en España en Overpass (≈22 000 farmacias reales como referencia).
