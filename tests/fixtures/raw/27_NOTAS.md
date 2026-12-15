# Lugo (27)

Capturado el 15/12/2026 hacia las 16:30 con curl, sin login. **Dificultad: imposible sin saltarse el captcha.**

`https://www.coflugo.org/farmacia-guardia` → `27_form.html`. El formulario es un POST con `municipio`, `fecha` (YYYY-MM-DD) y `recaptcha_response`, un token de reCAPTCHA v3 que genera el navegador. No he enviado ninguna consulta, ni con token ni sin él.

- Los 67 municipios y sus códigos están en el `<select name="municipio">`.
- El listado general de farmacias (`/listado-farmacias`) usa el mismo reCAPTCHA.
- Opciones: enlace oficial o pedir los datos al colegio.
