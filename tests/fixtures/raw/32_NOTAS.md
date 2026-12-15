# Ourense (32)

Capturado el 15/12/2026 hacia las 16:30 con curl, sin login. Sin cookies. **Dificultad: fácil** (mismo motor que Cádiz, ver `11_NOTAS.md`).

`uuid` de cliente leído de `32_form.html` (aquí `UUID_OMITIDO`).

| GET `https://www.cofourense.es/wp-json/vcomm/v1/farmacias/...` | Fichero |
|---|---|
| `municipios?b=&uuid=<uuid>` | `32_municipios.json` (99) |
| `guardia?estilo=completo&servicios=&tipo=&orden=salida_dia_siguiente+DESC,soe+ASC&uuid=<uuid>&fecha=2026-12-15&municipio=Ourense&limit=999` | `32_ourense_2026-12-15.json` (10) |
| igual con `municipio=Verín` | `32_verin_2026-12-15.json` |
| igual con `fecha=2026-12-16` | `32_ourense_2026-12-16.json` (10) |

- Aquí el parámetro es `municipio`; en Cádiz es `zona`.
- Mismos campos que Cádiz. Otras fechas: sí.
