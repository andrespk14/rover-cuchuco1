# Rover CUCHUCO 1 en 3D

Página web interactiva del rover del equipo DeTerrA 2027 (CanSat con huevo). Se puede girar, abrir, cortar por la mitad y separar en piezas. Al tocar una pieza se ve su material, cómo se hace y cuánto cuesta. La versión 3 agrega el armado animado en 19 pasos, las 7 etapas de prueba, las caídas calculadas y los archivos de impresión.

Es un diseño: todavía no se ha construido ni probado. Las caídas y la cola salen de cálculos; las demás animaciones son ilustraciones. Ninguna es un ensayo real.

## Verla en el computador
La página lee archivos, así que no sirve abrir `index.html` con doble clic. En esta carpeta, con Python instalado:

    python -m http.server 8000

Luego se abre http://localhost:8000 en el navegador. Necesita internet, porque carga three.js 0.170.0 desde jsDelivr.

## Publicarla con GitHub Pages
En el repositorio: Settings, Pages, "Deploy from a branch", rama `main`, carpeta `/ (root)`, Save.

## Archivos
- `index.html`: estructura y estilos.
- `datos.js`: textos, materiales, precios y pasos. Es el archivo que se edita para cambiar la información.
- `panel.js`: pestañas y fichas del panel derecho.
- `visor.js`: visor 3D.
- `rover.json` y `corte.json`: piezas del rover completo y cortado por la mitad.
- `caida.js`: resultados de cada caída, con gráficas y colores de esfuerzo.
- `fallas.js`: los diez puntos que pueden fallar, cómo se nota cada uno y cómo prepararse.
- `suelo.js`: pasto, hueco y tierra de la vista de caída.
- `vuelos.json`: rebote calculado después del primer golpe (aproximado).
- `caidas.json`: movimiento, frenada y carga calculados en siete posturas.
- `esfuerzos.json`: esfuerzo sobre el módulo en cada postura, en PETG y en PA12.
- `impresion/`: placas 3MF, piezas STL y probetas, con su propio LEEME.
- `*.mp4` y `*.jpg`: videos y sus portadas.

El modelo, el código y los textos se hicieron con ayuda de inteligencia artificial (Claude).
