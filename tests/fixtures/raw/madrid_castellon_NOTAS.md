# Madrid y Castellón: datos abiertos

Capturado el 15/12/2026.

## Madrid: `madrid_guardias.csv`

`GET https://datos.madrid.es/dataset/214440-0-farmacias-guardia/resource/214440-3-farmacias-guardia-csv/download/farmacias.csv`

- UTF-8 con BOM, separador `;`, CRLF, 25.679 filas, del 01/01/2026 al 31/12/2026.
- Columnas: `Municipio;Barrio;Fecha;Farmacia;Dirección;Duración;Teléfono`. Fecha `DD/MM/YYYY`.
- `Farmacia` es un número, no el nombre.
- `Municipio` siempre es MADRID: **solo cubre la capital**, no la provincia.
- `Duración` tiene 4 valores: 24 horas (09:30-09:30), diurno 07:00-23:00, 09:30-21:30 y 09:30-23:00.
- 63 filas para el 15/12/2026.

## Castellón: `castellon_guardias.csv` y `castellon_catalogo.json`

- Catálogo: `GET https://dipcas.opendatasoft.com/api/explore/v2.1/catalog/datasets?where=search(%22farmacias%22)`
- Dataset: `ubicacion-y-disponibilidad-de-las-farmacias-de-guardia-en-la-provincia-de-castel`
- CSV: `GET https://dipcas.opendatasoft.com/api/explore/v2.1/catalog/datasets/<dataset>/exports/csv`
- UTF-8 con BOM, separador `;`, 37 filas. Licencia CC BY.
- Columnas: `direccion;horario;poblacion;farmacia;telefono;horariofin;codpostal;coordenadas` ("lat, lon").
- **Solo trae el día en curso** (todas las filas son del 15/12/2026; actualización diaria). No sirve para fechas futuras.
- `horario` es texto libre ("15/12/2026 De 9 a 9 del día siguiente", "De 9 mañana a 23:30h."). `horariofin` es un texto relativo al momento de actualización; no conviene usarlo.
