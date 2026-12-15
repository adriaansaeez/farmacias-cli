# Valencia (46)

Capturado el 15/12/2026 hacia las 16:30 con curl, sin login. Sin cookies ni tokens. **Dificultad: media.**

`GET https://www.micof.es/ver/124/?buscarLocalidadCp=Valencia&buscarDistrito=&buscarDireccion=&buscarFecha=15/12/2026+23:00&buscarGuardia=1&buscarLat=&buscarLng=`

- **`buscarGuardia` devuelve las farmacias abiertas a esa hora, no solo las de guardia.** A las 12:00 salen cientos en Valencia y las de horario normal en Gandia (`46_gandia_2026-12-15_1200`); a las 23:00 quedan 1 en Gandia y unas pocas en Valencia. Un adaptador tiene que preguntar por una hora concreta y explicarlo, o usar una hora nocturna.
- Ficheros a las 23:00: `46_valencia_2026-12-15_2300`, `46_gandia_2026-12-15_2300`, `46_valencia_2026-12-16_2300`. `46_form.html` es la búsqueda sin localidad.
- `buscarLocalidadCp` es texto (nombre o código postal). Autocompletado: `GET /MicofFarmacias/autocomplete_farmacias?query=gan` → `{"suggestions":[{"value":"Gandia"}]}`. No hay lista completa en el HTML, solo los distritos de Valencia.
- HTML UTF-8: dirección con localidad, teléfono, horario ("00:00-23:59", "09:00-14:00, 16:30-20:00"), coordenadas en el enlace de Google Maps e id en `/farmacia/ver/<id>/`. **Sin nombre** en el listado.
- Otras fechas: sí, con hora.
