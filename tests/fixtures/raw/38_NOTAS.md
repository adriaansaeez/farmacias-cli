# Santa Cruz de Tenerife (38)

Capturado el 15/12/2026 con curl, sin login. **Dificultad: media.**

Un PDF por zona y mes, con texto que se extrae bien.

1. `GET https://www.coftenerife.es/wp-admin/admin-ajax.php?action=getguardias` → `38_zonas_2026-12.json`, 32 zonas.
2. `GET https://www.coftenerife.es/wp-admin/admin-post.php?action=getPdf&guardias=ADEJE Y ARONA/2026/12` → un script con `file=guardias/zona....pdf`.
3. `GET https://www.coftenerife.es/wp-content/plugins/pdfjs-viewer-shortcode/pdfjs/web/guardias/zona....pdf`. El nombre es de un solo uso aparente: cambia en cada petición.

- Cada turno ocupa dos líneas: día y tramo con nombre y teléfono, y debajo la dirección.
- Otras fechas: sí, por año y mes en la ruta (solo se ha probado diciembre de 2026). El PDF del mes cubre hoy y mañana.
- `wp-json/mpf/v1/farmacias?servicio=guardia` devuelve `[]`.
- La zona agrupa municipios por el nombre («ARICO y FASNIA»); La Cuesta, Taco y Valle Guerra son zonas sin municipio propio.
