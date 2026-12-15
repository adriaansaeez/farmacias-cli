# Granada y Asturias: cómo se consultan

Capturado el 15/12/2026 con curl, sin login y sin enviar cookies.

## Granada

La página `Farmacias_Guardia.asp` (`granada_form.html`) está vacía y se rellena con POST a `https://www.cofgranada.com/Paginas/`:

| POST | Campos | Fichero |
|---|---|---|
| `Farmacias_Guardia-Contenido.asp` | `Ubicacion=Paginas`, `AnchoFotoCabecera=1280`, `Pruebas=` | `granada_contenido.html` |
| `Farmacias_Guardia-Localidades.asp` | `Fecha=15/12/2026`, `Pruebas=no` | `granada_localidades.html` |
| `Farmacias_Guardia-Buscador.asp` | `BuscadorFarmaciasLocalidad=Granada`, `BuscadorFarmaciasFechaBuscar=15/12/2026`, `Ubicacion=Paginas`, `Pruebas=no` | `granada_resultado_granada_2026-12-15.html` |
| igual, con `Motril` | | `granada_resultado_motril_2026-12-15.html` |

**El resultado no lista farmacias.** En las dos localidades probadas es un enlace a un PDF (`MostrarDocumento.asp?Documento=...&Tipo=guardias`) con su periodo de validez. Los PDF no se han descargado.

En `granada_contenido.html` se ha sustituido la clave de Google Maps del colegio por `CLAVE_GOOGLE_MAPS_OMITIDA`.

## Asturias

`https://www.farmasturias.org/GESCOF/cms/Guardias/FarmaciaBuscar.asp?IdMenu=355`

- Un GET sin parámetros ya devuelve todas las guardias de hoy en Asturias (`asturias_form.html`).
- Para filtrar: POST a la misma URL con `&intPagina=1` y los campos `busqueda=1`, `Fecha=DD/MM/YYYY`, `txtMunicipio=<código>` (vacío = todos), `txtLocalidad=` y `btnBuscar=Buscar`. Oviedo es `343333044` → `asturias_oviedo_2026-12-15.html`. No se ha probado otra fecha.
- UTF-8. Estructura: `h4.MunicipioGuardias` > `h5.HorarioGuardias` > `h6.LocalidadGuardias` > `ul.ListadoResultados li`, con nombre, dirección, teléfono y número de farmacia.
- El `name` del ancla del horario da las horas ("09:30 - 22:00"), pero "00:00 - 00:00" acompaña a "Guardia no presencial" y "00:00 - 09:30" a la guardia que empezó anoche: hay que leer también el texto.
