# Bizkaia (48)

Capturado el 15/12/2026 con curl, sin login. **Dificultad: fácil.**

`GET https://www.cofbizkaia.eus/farmacias_de_guardia/?idmunicipio=48020&zonasalud=&horario=&fecha_guardia=15/12/2026&submitForm=1&orderby=farmacia&order=desc&pagetype=farmacias_de_guardia`. Sin cookies.

- `idmunicipio` está en el select del HTML (85 opciones); los mirados coinciden con el código INE (48020 Bilbao, 48013 Barakaldo), aunque hay alguno propio (48912 Alonsotegi). Vacío = toda la provincia.
- Tabla HTML UTF-8: municipio, zona, farmacia, horario, teléfono y dirección. Sin coordenadas.
- 72 en Bilbao, 21 en Barakaldo y 186 en la provincia; 74 en Bilbao el 16/12. Incluye las de horario ampliado (09:00 - 22:00). Las nocturnas son las de `22:00 - 09:00`.
- Otras fechas: sí.
