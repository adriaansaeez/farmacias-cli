# Soria (42)

Capturado el 15/12/2026 con curl, sin login. **Dificultad: fácil.**

La URL de `territorio.py` da 404. La buena es `https://www.cofsoria.es/ciudadanos/farmacias-de-guardia/`.

`GET ...?dia=16&mes=12&anio=2026`. Sin parámetros, el día de hoy (`42_form.html`). Sin cookies.

- HTML UTF-8 con toda la provincia, 15 farmacias los dos días: `farmacia-municipio`, `farmacia-direccion` y `farmacia-horario` (icono de sol = hasta las 22:00; sol y luna = 24 horas, de 9:00 a 9:00).
- **Sin nombre ni teléfono** en el listado; hay un enlace `?farmacia=<id>` a la ficha, que no se ha abierto.
- No hay consulta por municipio: no hacía falta otra captura. Otras fechas: sí.
