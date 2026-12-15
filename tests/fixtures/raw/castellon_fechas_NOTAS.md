# Castellón, otras fechas

Capturado el 15/12/2026 con curl, sin login. **Dificultad: fácil.**

El buscador `https://www.cofcastellon.org/farmaciasGuardia.jsp` sí admite fecha: `POST https://www.cofcastellon.org/Farmacias` con `fecha=16/12/2026`, `pob=`, `p_clave=`, `gua=1`, `search_more=false`. Sin cookies.

- JSON en **ISO-8859-1**: `farmacia`, `direccion`, `poblacion`, `codpostal`, `telefono`, `horario` (con fecha y horas) y coordenadas **intercambiadas** (`latitud` trae la longitud y al revés).
- `pob` vacío = toda la provincia. Códigos en `castellon_poblaciones.json` (`POST /Poblaciones`, `idProv=12`).
- 37 farmacias el 15/12, 39 el 16/12 y 17 el 15/01/2027.
