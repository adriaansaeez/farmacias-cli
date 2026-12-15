# Barcelona (08)

Capturado el 15/12/2026 hacia las 16:30 con curl, sin login. **Dificultad: imposible por esta vía (403).**

- `https://www.farmaguia.net/desktop/` redirige a `/desktop/ca` → `08_form.html`. El mapa, `/desktop/ca/mapa` → `08_mapa.html`, solo carga a la segunda: la primera visita sin cookies acaba en una redirección rota (404).
- Los datos salen de `GET /desktop/api/pharmacies?lat=&lng=&lane=&lone=&lasw=&losw=&open=0&duty=1&date=YYYY-MM-DD` (ventana del mapa, `time=HH:MM` opcional), según `app-*.js`.
- Esa API respondió **403 con mensaje vacío** sin cookies y también con la sesión anónima que da la propia web → `08_barcelona_2026-12-15_403.json`. No he intentado hacerme pasar por el navegador ni por la página. El JS tiene además una verificación anti-robots (Turnstile/reCAPTCHA), aunque no aparece en el HTML capturado.
- No hay lista de farmacias ni de municipios en el HTML.
- Opciones: enlace oficial, pedir acceso al colegio o buscar otra fuente pública de la Generalitat (sin explorar).
