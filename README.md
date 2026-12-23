# Rover CUCHUCO 1 en 3D

Página web interactiva del rover del equipo DeTerrA 2027 (CanSat con huevo). Se puede girar, abrir, cortar por la mitad y separar en piezas. Al tocar una pieza se ve su material, cómo se hace y cuánto cuesta.

Es un diseño: todavía no se ha construido ni probado. Las animaciones son ilustraciones, no resultados de ensayo.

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
- `*.mp4` y `*.jpg`: videos y sus portadas.

El modelo, el código y los textos se hicieron con ayuda de inteligencia artificial (Claude).
