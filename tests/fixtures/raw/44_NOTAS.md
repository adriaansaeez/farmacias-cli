# Teruel (44)

Capturado el 15/12/2026 con curl, sin login. **Dificultad: fácil.**

`GET https://www.cofteruel.org/ciudadanos/listado-de-farmacias/?gl=0&localidad=Teruel&guardia=1&fecha=15/12/2026&horario=1`. Sin cookies.

- `localidad` va por nombre; la lista está en el select `localidad_farmacia` de las respuestas.
- HTML UTF-8 ordenado por distancia: nombre, localidad, kilómetros y desde cuándo está de guardia («De guardia 24 horas»). El listado no trae dirección ni teléfono.
- **Devuelve las más cercanas de la provincia**, no solo las de la localidad pedida. Hoy, para Teruel: Teruel, Villel (13,9 km), Alfambra...
- Otras fechas: sí.
- La planificación anual pide login. No se ha entrado.
