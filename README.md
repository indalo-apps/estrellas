# Estrellas · Estrellas islámicas con regla y compás

© 2026 **Carlos Moreno Otto**. Todos los derechos reservados (ver [LICENSE](LICENSE)).

App para aprender a dibujar con regla y compás las siete estrellas del libro *Draw Islamic Geometric Star Patterns* y los patrones en loseta del libro *Islamic Geometric Patterns*, los dos de Eric Broug (desde la 1.9: los ocho del nivel 1, desde la 2.3 los cuatro del nivel 2 y, desde la 2.4, los primeros seis del nivel 3). Es hermana de [Mosaicos](https://indalo-apps.github.io/mosaicos/) y sigue su esquema de «aprender por etapas».

- **Inicio** (`#inicio`): seguir donde se dejó, el selector de libro («Estrellas» o «Patrones en loseta») y los dibujos del libro elegido, en el orden del libro, con pasos, división de la circunferencia, dificultad y lo hecho (trazada, coloreada, en papel).
- **Cada estrella** (`#e/<id>/<etapa>`), en tres etapas: **1 Trazar** (primero el objetivo; en cada paso, lo nuevo en azul y más grueso, cruces importantes y dónde pinchar el compás), **2 Colorear** (toca las piezas; las iguales se pintan a la vez; cuatro paletas con nombre) y **3 En papel** (A5, A4, A3 o a medida, medidas en cm y plantilla en PDF vectorial a tamaño real).

| N.º | Estrella | Lugar | Pasos |
| --- | --- | --- | --- |
| 1 | Estrella de diez de Bagdad | Madrasa al-Mustansiriyya, Bagdad (1227-1234) | 7 |
| 2 | Estrellas de seis de Qaytbay | Wikala del sultán Qaytbay, El Cairo (1496) | 10 |
| 3 | Estrella de diez de Konya | Madrasa Karatay, Konya (1251-1252) | 9 |
| 4 | Cometas de Delhi | Tumba de Humayun, Delhi (1570) | 7 |
| 5 | Estrella de doce de Damasco | Mezquita de los Omeyas, Damasco (706-715) | 12 |
| 6 | Estrella de doce del sultán Hasán | Mezquita del sultán Hasán, El Cairo (1359) | 12 |
| 7 | Estrella de doce de Fez | Mezquita Qarawiyyin, Fez (857) | 20 |

Segundo libro, *Islamic Geometric Patterns* (Thames & Hudson, 2019). La loseta (cuadrada o hexagonal) se repite. Desde la 2.0 las losetas tienen cuatro etapas: **Trazar**, **Teselar** (columnas × filas de losetas, de 1 a 10, con la primera resaltada), **Colorear** (el teselado entero: cada pieza se pinta en todas las losetas) y **En papel** (el radio se ajusta para que quepa el teselado; centro de cada loseta en cm; plantilla con la red de losetas y, si el papel es mayor que A4, troceada en hojas A4 con 1 cm de solape). En el objetivo de Trazar, «¿En qué papel vas a dibujar?» da la medida de partida, y en Trazar se puede mantener la pantalla encendida.

| N.º | Patrón | Lugar | Loseta | Pasos (libro) |
| --- | --- | --- | --- | --- |
| 1 | Estrellas de ocho de Córdoba | Mezquita-catedral, Córdoba | cuadrada | 6 (7) |
| 2 | Rosetón de Kairuán | Gran Mezquita, Kairuán | cuadrada | 10 (11) |
| 3 | Hexágonos de Ibn Tulun | Mezquita de Ibn Tulun, El Cairo | hexagonal | 8 (8) |
| 4 | Estrellas de seis de Eşrefoğlu | Mezquita de Eşrefoğlu, Beyşehir | hexagonal | 10 (11) |
| 5 | Estrellas de Palermo | Capilla Palatina, Palermo | cuadrada | 4 (4) |
| 6 | Estrella de Ak Medrese | Ak Medrese, Niğde | cuadrada | 9 (10) |
| 7 | Rueda de seis de ʿAbd al-Samad | Complejo de ʿAbd al-Samad, Natanz | hexagonal | 7 (8) |
| 8 | Estrella de seis de los Omeyas | Mezquita de los Omeyas, Damasco | hexagonal | 8 (9) |

La app junta en un solo paso final los dos últimos del libro («terminado en rojo» y «sin las líneas de construcción»), con la casilla «Ver las líneas de lápiz».

## Cómo está hecha

- `src/dibujo/` (desde la 2.5): el **kit de dibujo**, común con Rosetas: geometría (`GEO`), cartas de acuarela, PDF (también en hojas A4), dibujar los pasos en SVG, zoom, pantalla encendida, «Tu papel», las paletas en grupos y toda la etapa Colorear. La fuente buena está en `estrellas/src/dibujo` y las otras apps llevan una copia exacta (se copia con `node herramientas/kit-dibujo.js copiar ../rosetas`); ver `src/dibujo/LEEME.md`.
- `src/js/patrones.js`: las siete estrellas (`PATRONES`). Cada paso tiene su texto, sus líneas de lápiz (`cons`), sus tramos de rotulador (`tinta`), los cruces marcados (`cuadros`) y dónde pinchar el compás (`compas`). Cada punto es el corte de dos líneas ya trazadas, como en el libro.
- `src/js/trazos.js`: en las estrellas 6 y 7, los tramos de rotulador de los últimos pasos, sacados de las figuras del libro y ajustados a los cruces exactos de la construcción (la prueba comprueba que cada extremo es un cruce). En Fez se guarda un sexto y se gira.
- `src/js/losetas.js` (desde la 1.9): los patrones en loseta del segundo libro (`LOSETAS`), con el borde de la loseta (`borde`), el tipo (`marco`: cuadrado o hexágono) y el nivel. `src/js/trazos2.js`: sus tramos de rotulador, sacados de las fotos de las figuras del libro con un detector (ajuste de la construcción sobre la foto y tramos rojos entre cruces) y comprobados en las pruebas. En Ibn Tulun, la Capilla Palatina y la Alhambra el rotulador está escrito a mano (en la Alhambra son seis arcos de compás). Chella (`marco: 'circulo'`) no es una loseta: es un rosetón suelto, con las etapas de las estrellas (sin Teselar).
- `src/js/caras.js`: las piezas para colorear (grafo plano de las líneas de rotulador) y los grupos de piezas iguales.
- `src/js/app.js`: pantallas; `src/js/ajustes.js`: ajustes, novedades y actualización automática; `src/js/kit.js`: ayuda para instalar (pieza común).

`index.html` se construye desde `src/` con `node herramientas/construir.js` y se sube siempre construido.

Se publica con GitHub Pages: https://indalo-apps.github.io/estrellas/  
Enlace para instalarla en el móvil: https://indalo-apps.github.io/estrellas/?instalar

## Pruebas

`npm test`: comprueba que el kit de dibujo no se ha tocado a mano (`node herramientas/kit-dibujo.js --ver`), que `index.html` está al día, la geometría (`pruebas/geometria.js`: unas 2.450 comprobaciones: número de pasos del libro, que todo cabe, que cada punto marcado y cada extremo de rotulador es un cruce, que cada tramo va por una línea de lápiz, la simetría de cada dibujo, que las piezas cubren la figura y, en las losetas, que lo que llega al borde sigue en la loseta de al lado), el navegador (`pruebas/navegador.js`: axe en todas las pantallas en claro y oscuro, recorrer los pasos, pintar y deshacer, plantilla en PDF) y la usabilidad en el móvil (`pruebas/usabilidad.js`: dibujo fijo como mucho un tercio, texto del paso a la vista, nada de menos de 44 px, nada que se salga, aviso de instalar).

## Cómo sacar una versión nueva

```
node herramientas/version.js 1.1 "✨ Novedad" "🔧 Otra"
npm test
```

Cambia `app-version` en `src/plantilla.html`, `CACHE` en `sw.js` y añade la entrada en `NOVEDADES`; luego se sube a `main` y GitHub Actions publica solo si pasan las pruebas.

## Autores

Carlos Moreno Otto.

## Fuentes

- Eric Broug, *Draw Islamic Geometric Star Patterns*. Edición del autor, 2014 (edición revisada de 2015). School of Islamic Geometric Design: https://www.sigd.org
- Eric Broug, *Islamic Geometric Patterns*. Thames & Hudson, Londres, 2019 (edición revisada y ampliada; primera edición de 2008).
- Los dibujos y textos de la app están rehechos a partir de las construcciones del libro; no se ha copiado ninguna imagen ni texto.

## Licencia

Todos los derechos reservados. Uso personal y educativo gratuito de la app publicada (ver [LICENSE](LICENSE)). Tipos de letra con licencia SIL OFL.

## Aviso

Esta app es una ayuda para practicar el dibujo geométrico y puede contener errores. En caso de error o duda, la fuente fiable son los libros de Eric Broug. Antes de difundirla más allá del uso personal, conviene pedir permiso al autor.
