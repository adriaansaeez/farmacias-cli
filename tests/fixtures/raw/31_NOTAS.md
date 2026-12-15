# Navarra (31)

Capturado el 15/12/2026 con curl, sin login. **Dificultad: fácil.**

Formulario ASP.NET en `https://administracionelectronica.navarra.es/FarmaciasGuardia/`.

1. `GET` del formulario: `__VIEWSTATE`, `__VIEWSTATEGENERATOR`, `__EVENTVALIDATION`.
2. Código de localidad: `GET Servicio/ctaLocalidad.aspx/ObtenerLocalidad?nombre="Tudela"` con `Content-Type: application/json` → JSON dentro de `d` (Pamplona 733, Tudela 791).
3. `POST` al formulario con los campos ocultos y `ctl00$cphCuerpoPagina$codLocalidad`, `$txtNombreLocalidad`, `$dtpFecha$ctl00_cphCuerpoPagina_dtpFecha_txt=15/12/2026`, `$btnBuscar=Buscar por localidad`.

- No ha hecho falta enviar cookies.
- HTML UTF-8: nombre, localidad, horario («De 21 a 10 h»), teléfono, dirección y si es presencial. Sin coordenadas.
- Responde por zona de guardia: para Pamplona incluye Artica, Mutilva, Sarriguren...
- Otras fechas: sí. La lista completa de localidades no está en el HTML, solo en el autocompletado.
