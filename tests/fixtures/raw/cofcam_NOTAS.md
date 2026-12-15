# COFCAM (Castilla-La Mancha): cómo se consulta

Capturado el 15/12/2026 con curl, sin cookies ni login. La web usa una API JSON (UTF-8) en `https://farmaciasdeguardia.cofcam.es/api.php`.

| Petición GET | Fichero |
|---|---|
| `?action=provincias` | `cofcam_provincias.json` |
| `?action=localidades` (la web añade `&fecha=YYYY-MM-DD`) | `cofcam_localidades.json` (555 nombres) |
| `?action=list&fecha=2026-12-15&localidad=Toledo&provincia=Toledo` | `cofcam_toledo_2026-12-15.json` |

Parámetros de `action=list` según el JS de la página:

- `fecha`: `YYYY-MM-DD`.
- `localidad`, `provincia`: opcionales, texto.
- `lat`, `lng`: opcionales (la web los manda si hay geolocalización).
- `abiertas=1&hora=HH:MM`: opcionales, solo las abiertas a esa hora. No probado.

## Formato

`{success, fecha, total, fuente, filtro_hora, data: [...]}`. Cada elemento trae `numero_farmacia`, `nombre`, `zona`, `localidad`, `domicilio`, `telefono`, `lat`/`lng` (cadenas), `fecha_inicio`, `fecha_fin`, `hora_inicio`, `hora_fin`, `guardia_localizada` y `provincia`.

## A tener en cuenta

- `localidad=Toledo` no es coincidencia exacta: devolvió 7 turnos de "TOLEDO (CASCO HISTÓRICO Y STA. BARBARA)", "TOLEDO (PALOMAREJOS)" y "TOLEDO-STA Mª BENQUERENCIA". La regla exacta del filtro no se ha comprobado.
- El día pedido incluye turnos que empezaron la noche anterior (14/12 21:30 a 15/12 09:30): hay que filtrar por hora.
- La lista de localidades tiene variantes del mismo sitio ("TOLEDO-STA Mª BENQUERENCIA" y "TOLEDO-STA. Mª BENQUERENCIA").
