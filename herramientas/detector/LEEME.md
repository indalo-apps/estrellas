# Detector de tramos de rotulador (segundo libro)

Saca los tramos de rotulador de las fotos de las figuras del libro *Islamic Geometric Patterns*. No forma parte de la app; se usa al añadir patrones.

1. Escribe en `src/js/losetas.js` las líneas de construcción del patrón (con `tinta: tinta('<id>', k)` en los pasos de rotulador).
2. `node herramientas/detector/volcar.js <id> > <id>.json`: líneas de lápiz por paso y los tramos entre cruces.
3. `python3 herramientas/detector/detectar.py foto.jpg <id>.json <pasos de lápiz> "x,y x,y x,y x,y" [--modelo "x,y …"] [--giro 90] [--espejo 0] --salida sup.jpg > paso.json`
   - Las cuatro esquinas aproximadas (en píxeles de la foto) del cuadrado de la loseta (arriba izquierda, arriba derecha, abajo derecha, abajo izquierda) o, con `--modelo "0,1 1,0 0,-1 -1,0"`, los puntos de arriba, derecha, abajo e izquierda de la circunferencia.
   - Ajusta la construcción sobre la foto (homografía) y marca como rotulador los tramos rojos; `--giro` y `--espejo` hacen la media en la órbita de simetría. Mira siempre la superposición (`--salida`).
4. `python3 herramientas/detector/juntar.py <id> final.json paso1.json [paso2.json …]`: escribe el patrón en `src/js/trazos2.js` (lo del paso 1, lo nuevo del paso 2… y el resto en el último).
5. `npm test`: la prueba comprueba que cada extremo es un cruce exacto y que cada tramo va por una línea de lápiz.

Necesita Python 3 con numpy, scipy y opencv.
