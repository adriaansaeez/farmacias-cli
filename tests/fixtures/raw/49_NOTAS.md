# Zamora (49)

Capturado el 15/12/2026 con curl, sin login. **Dificultad: media (solo la capital).**

`https://cofzamora.es/admin/config/media/ver_mes_completo`. La ruta parece de administración, pero es la página pública que enlaza la portada y se abre sin login.

`GET` para leer `form_build_id` y `form_id`, y `POST` a la misma URL: `zonasGuardia` (15 zonas: `Zamora Capital`, `Benavente`, `Toro`...), `listaMeses=12`, `listaAnios=2026`, `formatoFolio=A4`, `op=Mostrar calendario`.

- HTML UTF-8 con el mes completo: por día, turno diurno y nocturno con dirección, nombre y teléfono. Sin hora exacta ni coordenadas.
- Otras fechas: sí, por mes, 2025 a 2027 en el select. El mismo fichero cubre hoy y mañana.
- **La zona no se aplica.** Con `zonasGuardia=Benavente` el select vuelve con Benavente marcado, pero el calendario es el de la capital. Se ha probado tres veces (solo con los campos básicos, desde el formulario ya reconstruido y con todos los campos y cookies) con el mismo resultado. No se sabe si es un fallo de la web o falta algo en la petición: hasta aclararlo, solo sirve para Zamora capital.
