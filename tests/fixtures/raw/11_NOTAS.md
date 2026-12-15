# Cádiz (11)

Capturado el 15/12/2026 hacia las 16:30 con curl, sin login. Sin cookies. **Dificultad: fácil** (mismo motor que Ourense).

API REST de WordPress, JSON UTF-8. La URL completa está en `11_form.html`, en un objeto JS con `"farmacias"` y `"municipios"`. Lleva un `uuid` de cliente que hay que leer de ahí (aquí `UUID_OMITIDO`).

| GET `https://www.cofcadiz.es/wp-json/vcomm/v1/farmacias/...` | Fichero |
|---|---|
| `guardia-zonas?b=&uuid=<uuid>` | `11_zonas.json` (47 zonas) |
| `guardia?estilo=completo&servicios=&tipo=&orden=soe+DESC,hora_entrada+ASC&uuid=<uuid>&fecha=2026-12-15&zona=Cádiz&limit=999` | `11_cadiz_2026-12-15.json` (4) |
| igual con `zona=JEREZ DE LA FRONTERA` | `11_jerez_2026-12-15.json` (6) |
| igual con `fecha=2026-12-16` y `zona=CADIZ` | `11_cadiz_2026-12-16.json` (3) |

- `zona` admite tildes y minúsculas ("Cádiz" funcionó igual que "CADIZ").
- En `informacion[]`: `nombre`, `nombre_fiscal`, `zona_guardia`, `contactos_profesionales[]` (dirección, municipio, código postal, teléfono, coordenadas como texto "[lat,lon]") y `horarios[]` (`tipo`, `hora_apertura`, `hora_cierre`, `cierre_dia_siguiente`).
- Otras fechas: sí.
