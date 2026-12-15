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
  **Málaga (29), Zaragoza (50), Burgos (09), Salamanca (37), Badajoz (06), La Rioja (26),
  Ceuta (51), Melilla (52)**. Un solo adaptador → 8 provincias. También tiene formulario de Ávila (05),
  pero responde «Datos no disponibles»: el colegio de Ávila publica sus guardias en su propia web.

### 2.2 Motores compartidos entre colegios

- API de `farmaciasdeguardia.cofcam.es` → **Albacete, Ciudad Real, Cuenca, Guadalajara, Toledo**.
- Plugin de WordPress «vcomm» → **Almería, Las Palmas, Sevilla** (versión nueva) y **Cádiz, Ourense** (antigua).
- `Paginas/Farmacias_Guardia.asp` → Granada y Jaén, pero solo lleva a un PDF por localidad.

### 2.3 Datos abiertos (lo más fiable, poco territorio)

| Fuente | Ámbito | Formato | Licencia | Frecuencia |
|---|---|---|---|---|
| datos.madrid.es dataset 214440 "Farmacias de guardia" (origen COFM) | Ciudad de Madrid | CSV/XLSX/PDF | CC BY 4.0 | Mensual |
| Diputación de Castellón (dipcas.opendatasoft.com) "Ubicación y disponibilidad de las farmacias de guardia" | Provincia de Castellón | CSV/JSON/GeoJSON/SHP + API Opendatasoft | CC BY | Actualizado 4/12/2026 |
| Navarra `administracionelectronica.navarra.es/FarmaciasGuardia/` | Navarra | web del Gobierno | – | – |

### 2.4 Resto: portal propio de cada colegio (HTML, buscadores, PDF)

Lista completa de URLs por provincia en `farmaguardias.es/fuentes/` (verificada el 15/12/2026), por
ejemplo Alicante `cofalicante.com/farmacias-de-guardia/`, Valencia `micof.es/ver/124/?buscarGuardia=1`,
Madrid `cofm.es/es/buscador-de-farmacias/`, Barcelona `farmaguia.net`, Bizkaia, Gipuzkoa, Álava (que
no pide login). Cada uno tiene su adaptador.

### 2.5 Agregadores privados (referencia, no fuente)

`farmacias-de-guardia.es` y `farmaguardias.es` dicen cubrir toda España importando cada mañana de los
colegios. Confirman que la vía es "un adaptador por familia de portal". No se usarán como fuente
(términos de uso, datos de terceros), solo para contrastar resultados en tests.

### 2.6 Estado de los adaptadores (15/12/2026)

47 de 52 provincias devuelven turnos leídos de su web oficial; el detalle por provincia está en el README y cómo se
consulta cada una, en `tests/fixtures/raw/<código>_NOTAS.md`.

| Situación | Provincias |
|---|---|
| Provincia entera, según lo que publica la web | 40 |
| Todo menos la capital (zonas en PDF) | Santa Cruz de Tenerife |
| Solo la capital | Segovia, Zamora, Jaén, Huelva |
| Capital y la noche de hoy en otras nueve poblaciones | Ávila |
| Solo las abiertas en este momento | Cáceres |
| Sin lectura: 403 (Barcelona), captcha (Lugo), servicio caído (León), PDF no fiable (Granada, Palencia) | 5 |

Los PDF se leen con `pypdf` conservando las columnas, y solo los que se pueden comprobar enteros: si un día no encaja con
el formato esperado, se devuelve el enlace oficial en vez de adivinar. Quedan fuera los PDF de los pueblos de Huelva, Jaén,
Segovia y Ávila (un formato por localidad).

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
- Algunas webs bloquean robots o piden captcha (Barcelona, Lugo) → marcar como "no disponible" con el enlace oficial.
- Datos sanitarios personales fuera de alcance (RGPD): solo datos administrativos de farmacias.

## Pendiente de comprobar en vivo (con curl, fuera de WebFetch)

1. Conteo de `amenity=pharmacy` en España en Overpass (≈22 000 farmacias reales como referencia).
