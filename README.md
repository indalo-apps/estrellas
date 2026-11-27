# Estrellas · Estrellas islámicas con regla y compás

© 2026 **Carlos Moreno Otto**. Todos los derechos reservados (ver [LICENSE](LICENSE)).

App para aprender a dibujar con regla y compás las siete estrellas del libro *Draw Islamic Geometric Star Patterns*, de Eric Broug. Es hermana de [Mosaicos](https://indalo-apps.github.io/mosaicos/) y sigue su esquema de «aprender por etapas».

- **Inicio** (`#inicio`): seguir donde se dejó y las siete estrellas, en el orden del libro, con pasos, división de la circunferencia, dificultad y lo hecho (trazada, coloreada, en papel).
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

## Cómo está hecha

- `src/js/geometria.js`: el motor (`GEO`): rectas, circunferencias y sus cruces; todo con la circunferencia de partida de radio 1.
- `src/js/patrones.js`: las siete estrellas (`PATRONES`). Cada paso tiene su texto, sus líneas de lápiz (`cons`), sus tramos de rotulador (`tinta`), los cruces marcados (`cuadros`) y dónde pinchar el compás (`compas`). Cada punto es el corte de dos líneas ya trazadas, como en el libro.
- `src/js/trazos.js`: en las estrellas 6 y 7, los tramos de rotulador de los últimos pasos, sacados de las figuras del libro y ajustados a los cruces exactos de la construcción (la prueba comprueba que cada extremo es un cruce). En Fez se guarda un sexto y se gira.
- `src/js/caras.js`: las piezas para colorear (grafo plano de las líneas de rotulador) y los grupos de piezas iguales.
- `src/js/pdf.js`: PDF vectorial de una página, sin librerías.
- `src/js/app.js`: pantallas; `src/js/ajustes.js`: ajustes, novedades y actualización automática; `src/js/kit.js`: ayuda para instalar (pieza común).

`index.html` se construye desde `src/` con `node herramientas/construir.js` y se sube siempre construido.

Se publica con GitHub Pages: https://indalo-apps.github.io/estrellas/  
Enlace para instalarla en el móvil: https://indalo-apps.github.io/estrellas/?instalar

## Pruebas

`npm test`: comprueba que `index.html` está al día, la geometría (`pruebas/geometria.js`: unas 1.800 comprobaciones: número de pasos del libro, que todo cabe, que cada punto marcado y cada extremo de rotulador es un cruce, que cada tramo va por una línea de lápiz, la simetría de cada dibujo y que las piezas cubren la figura), el navegador (`pruebas/navegador.js`: axe en todas las pantallas en claro y oscuro, recorrer los pasos, pintar y deshacer, plantilla en PDF) y la usabilidad en el móvil (`pruebas/usabilidad.js`: dibujo fijo como mucho un tercio, texto del paso a la vista, nada de menos de 44 px, nada que se salga, aviso de instalar).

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
- Los dibujos y textos de la app están rehechos a partir de las construcciones del libro; no se ha copiado ninguna imagen ni texto.

## Licencia

Todos los derechos reservados. Uso personal y educativo gratuito de la app publicada (ver [LICENSE](LICENSE)). Tipos de letra con licencia SIL OFL.

## Aviso

Esta app es una ayuda para practicar el dibujo geométrico y puede contener errores. En caso de error o duda, la fuente fiable es el libro de Eric Broug. Antes de difundirla más allá del uso personal, conviene pedir permiso al autor.
