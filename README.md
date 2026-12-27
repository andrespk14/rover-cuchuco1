# Rover CUCHUCO 1 en 3D

Página web interactiva del rover del equipo DeTerrA 2027 (CanSat con huevo). Se puede girar, abrir, cortar por la mitad y separar en piezas. Al tocar una pieza se ve su material, cómo se hace y cuánto cuesta.

La versión 5 (27 de diciembre de 2026) lleva ruedas de espuma EPP que reciben el golpe, un solo tubo de nailon con el huevo en el centro y un módulo con motor en cada punta. Usa la electrónica del documento del equipo: tres pilas de litio, elevadores XL6009 y MT3608, y GPS M10 Mini. Trae la caída completa desde 50 m con 32 choques calculados para escoger, el armado animado en 16 pasos, 7 etapas de prueba, los riesgos uno por uno y la explicación de las baterías. La versión 4 quedó en la carpeta `v4/` y la 3 en `v3/`.

Es un diseño: todavía no se ha construido ni probado. Los golpes y los arranques salen de cálculos. Un profesor o ingeniero debe revisarlo antes de lanzarlo.

## Verla en el computador
La página lee archivos, así que no sirve abrir `index.html` con doble clic. En esta carpeta, con Python instalado:

    python -m http.server 8000

Luego se abre http://localhost:8000 en el navegador. Necesita internet, porque carga three.js 0.170.0 desde jsDelivr.

## Archivos
- `index.html`: estructura y estilos.
- `datos.js`: piezas, precios, armado y etapas. Es el archivo que se edita para cambiar la información.
- `riesgos.js`: riesgos, seguridad, resultados y pines de la electrónica.
- `panel.js`: pestañas y fichas del panel derecho.
- `visor.js` y `suelo.js`: visor 3D, pasto y hueco.
- `vuelo.js`: la caída completa en 3D.
- `caida.js`: tabla de casos y tablero de la caída.
- `rover.json` y `corte.json`: piezas del rover completo y cortado por la mitad.
- `golpes.json` y `golpes/`: los 32 choques desde 50 m, en 4 suelos y 8 inclinaciones, con su rebote y su arranque.
- `arranques.json`: seis arranques simulados.
- `guia_espuma_v5.pdf` y `plantilla_espuma_1a1.pdf`: cómo comprar, cortar y probar la espuma.
- `impresion/`: piezas STL, placas 3MF, probetas y el rover de prueba en PETG, con su propio LEEME.
- `simulacion/ansys/`: modelo del choque para repetirlo en ANSYS.
- `programa/arranque/`: borrador del programa para la ESP32-CAM. `prueba.cpp` revisa la lógica y `cancha.cpp` lo hace buscar una meta, los dos en el computador.

El modelo, el código y los textos se hicieron con ayuda de inteligencia artificial (Claude).
