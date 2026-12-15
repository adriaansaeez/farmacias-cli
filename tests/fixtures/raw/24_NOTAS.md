# León (24)

Capturado el 15/12/2026 con curl, sin login. **Dificultad: pendiente (servicio caído).**

La URL de `territorio.py` da 404. La buena es `https://www.cofleon.es/index.php/farmacias-de-guardia/`.

`POST` a esa misma URL con `zona` (27 opciones: -1 todas, 0 León, 1 Astorga, 2 Babia, 3 Bembibre...) y `date=2026-12-15`.

El 15/12/2026 la página respondió «No se ha podido consultar el servicio de farmacias de guardia», tanto al abrirla como al consultar León. **No hay datos capturados** ni se sabe qué campos trae. La primera petición tardó más de 60 s. Hay que repetir otro día.

Por el formulario, admite otras fechas y distingue diurnas y nocturnas.
