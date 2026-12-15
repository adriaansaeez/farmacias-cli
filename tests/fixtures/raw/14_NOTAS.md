# Córdoba (14)

Capturado el 15/12/2026 hacia las 16:30 con curl, sin login. Sin cookies ni tokens. **Dificultad: fácil.**

El buscador diario es un iframe de `https://www.cofco.org/guardias-2026/` (`14_guardias2026.html`): `https://www.cofco.org/aplicaciones/guardias/farmacias2026.php` → `14_form.html`. **El año va en la URL**; ya existe la página guardias-2027.

Consulta: POST a esa misma URL con `dia=15`, `mes=12`, `ano=2026`, `sltCiudad=4`, `Submit=BUSCAR`. Los códigos de población están en el `<select name="sltCiudad">` (Córdoba 4, Lucena 13).

- Ficheros: `14_cordoba_2026-12-15`, `14_lucena_2026-12-15`, `14_cordoba_2026-12-16`.
- HTML UTF-8: un título por horario ("DE 9:30 DE LA MAÑANA A 22:00 DE LA NOCHE", "HASTA LAS 22:00 HORAS", "TODA LA NOCHE") y debajo dirección, zona y observación. **Sin nombre ni teléfono.**
- Otras fechas: sí; el colegio no responde de las consultas con más de 30 días de antelación.
- `https://www.cofco.org/buscador-de-farmacias/` incrusta otro directorio (iframe.farmagest.com) que no es de guardias.
