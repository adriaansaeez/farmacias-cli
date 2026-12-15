# A Coruña (15)

Capturado el 15/12/2026 hacia las 16:30 con curl, sin login. **Dificultad: fácil.**

1. `GET https://www.cofc.es/farmacia/index` → `15_form.html`. Guardar la cookie `.AspNetCore.Antiforgery.*` y el `__RequestVerificationToken` del `<form class="... busqueda-farmacias">` (hay otros formularios con token en la página).
2. `POST` a la misma URL con esa cookie, `X-Requested-With: XMLHttpRequest` y `IdPoblacionFiltro=2137`, `FechaBusqueda=15/12/2026`, `LatitudFiltro=`, `LongitudFiltro=`, `__RequestVerificationToken=<token>`.

No se ha probado sin token. Los códigos de municipio están en el `<select name="IdPoblacionFiltro">` (93 y "0" = todos): A Coruña 2137, Santiago 2216, Ferrol 2174.

- Ficheros: `15_coruna_2026-12-15`, `15_santiago_2026-12-15`, `15_coruna_2026-12-16`.
- JSON UTF-8. `listadoTodas[]`: `nombre`, `direccion`, `direccionAnexo`, `telefono`, `latitud`, `longitud`, `nombrePoblacion`, `horario` (texto: "00:00 - 09:30 (día posterior)"), `nombreGuardiaTipoTurno`. `formulario` es HTML y se puede ignorar.
- Otras fechas: sí.
