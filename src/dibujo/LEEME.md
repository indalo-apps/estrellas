# Kit de dibujo

Código común de las apps de dibujo geométrico de indalo-apps (Estrellas y Rosetas; Mosaicos pasará después). Es el paso 2 del plan de la app unificada: un solo código para colorear, «En papel», la plantilla en PDF y en hojas A4, la pantalla encendida y el zoom.

**La fuente buena es `estrellas/src/dibujo`.** Las demás apps llevan una copia exacta: no se edita a mano (la prueba `node herramientas/kit-dibujo.js --ver` falla si se toca).

## Qué hay

| Archivo | Qué hace |
| --- | --- |
| `geometria.js` | `GEO`: puntos, rectas, circunferencias y cortes con regla y compás (también en node, para las pruebas) |
| `acuarela.js` | `CARTAS` (Van Gogh, Daniel Smith, Cotman) y `ACUARELA` (la pintura más parecida a un color) |
| `pdf.js` | `PDFS`: PDF vectorial sin librerías, con varias páginas y recortes (hojas A4) |
| `dibujo.js` | `DIBUJO`: SVG de los pasos, guardar imagen, compartir, dibujo fijo en el móvil, pantalla encendida, zoom, «Tu papel», vista del papel, plantilla en PDF y en hojas A4 |
| `paletas.js` | `PALETAS` en grupos (históricas, de Mosaicos, sencillas) y `LINEAS` |
| `colorear.js` | `DIBUJO.colorear(o)`: toda la etapa Colorear; «Otro color» solo si la app lo pide (`otroColor`) |
| `dibujo.css` | estilos de todo lo anterior |
| `dialogos.html` | la ventana «Otro color» (la incluyen las apps que la usan) |

En `src/plantilla.html` de cada app: `dibujo.css` después de `base.css`; `geometria.js` antes de los patrones; `acuarela.js`, `pdf.js`, `dibujo.js`, `paletas.js` y `colorear.js` antes de `app.js`.

## Cómo se cambia

1. En Estrellas: cambiar `src/dibujo/…`, probar y `node herramientas/kit-dibujo.js sellar 1.1` (con la versión nueva del kit).
2. Copiarlo: `node herramientas/kit-dibujo.js copiar ../rosetas` (con los repositorios uno al lado del otro).
3. En cada app: `npm test` y sacar versión. Al sacar versión, `herramientas/version.js` trae solo el kit de `../estrellas` si ha cambiado.
