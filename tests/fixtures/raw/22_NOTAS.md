# Huesca (22)

Capturado el 15/12/2026 con curl, sin login. **Dificultad: fácil.**

`POST https://www.cofhuesca.com/Procesar/procesar.php?controller=ControllerFarmaciaGuardia&seleccionFarmacia=1`, form-urlencoded: `idPoblacion`, `idZona`, `fecha=15/12/2026`. Sin cookies.

- `idPoblacion` y su `data-zonasalud` (que va en `idZona`) están en el select de `22_form.html`: 78 poblaciones.
- Responde JSON aunque la cabecera diga `text/html`: `nombre`, `direccion`, `telefono`, `latitud`, `longitud`, `zona`, `poblacion`, `fecha`, `guardiaLocalizada`, `refuerzo`.
- Sin horario. La respuesta es por zona: para Jaca sale también Villanúa.
- Otras fechas: sí. **Al pedir el 16/12 vinieron una farmacia con `fecha` 16 y otra con `fecha` 15**: filtrar por `fecha`.
