# Murcia (30)

Capturado el 15/12/2026 con curl, sin login. **Dificultad: media.**

`cofrm.com` redirige a `https://guardias.cofrm.com/`, una aplicación React con API abierta, sin login para estas rutas:

- `GET /api/pharmacies?town=MURCIA` → `30_region_2026-12-15.json`. **El filtro `town` no hace nada**: devuelve las 582 farmacias de la Región.
- `GET /api/locations` → `30_localizaciones.json` (municipios, zonas y pedanías).
- `GET /api/pharmacies/<id>/calendar` → calendario de una farmacia, 2025 y 2026 (`30_calendario_farmacia94.json`).

Campos: `name`, `address`, `town`, `postalCode`, `municipality`, `phone`, `coordinateX/Y` (UTM), `currentDaySchedule`, `isOnCallRotation`, `isYesterdayOnCallRotation`.

- Hoy hay 45 con `isOnCallRotation: true`. **Ninguna tiene `town` MURCIA**: en la capital hay 109 farmacias y algunas abren 24 h o hasta medianoche. Los nombres de `town` incluyen pedanías; para el municipio usar `municipality`.
- Otras fechas: solo con el calendario de cada farmacia (`title` que empieza por `On-Call`), es decir, una petición por farmacia.

Cambios: el campo `email` se ha sustituido por `EMAIL_OMITIDO`. Del calendario se han dejado diciembre de 2026 y los turnos `On-Call`.
