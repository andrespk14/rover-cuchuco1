# Choque del rover v5 (ruedas de espuma) en ANSYS Explicit Dynamics

El v5 tiene un tubo de nailon con el huevo en el centro, y encima dos ruedas macizas de espuma EPP. Interesa saber si ANSYS confirma tres cosas a 50 m en tierra dura: cuánto se estira el nailon, qué fuerza le llega al huevo y hasta dónde se aplasta la espuma.

## Archivos
- `v5_0.zip`, `v5_45.zip`, `v5_90.zip`: malla en `.cdb` con el rover ya inclinado 0° (de lado), 45° y 90° (de punta). Unidades mm, t, s, MPa. 68 459 nodos y 60 140 elementos, menos que el límite de la licencia Student.
- `cdb5.py`: el programa que hizo las mallas.

## Qué trae el .cdb
| Componente | Elemento | Qué es |
|---|---|---|
| TUBO, MAMPARA, TAPA, COLUMNA | SHELL181 | Nailon PA11. El espesor va por sección. La masa de motores, batería, tarjetas, tornillos y argolla ya está en la densidad |
| ESPUMA | SOLID185 | Espuma EPP de 33 g/L de las dos ruedas y del aro del medio |
| ESPUMA_PIEL | SOLID185 | La misma espuma, con el peso de la llanta de TPU sumado |
| COPA | SOLID185 | Bloque del embrague en la punta |
| RELLENO | SOLID185 | Relleno giroide que rodea al huevo |
| HUEVO | SOLID185 | Huevo con su cáscara de PETG: elipsoide de 75 g |
| SUELO | SOLID185 | Bloque de 440 x 440 x 100 mm |

Cambio del 27 de diciembre (tarde): entran 3 baterías 18650 de 65 mm. El tubo lleva por dentro rebajes para sus esquinas (ahí la pared queda de 2,1 mm) y los puentes de cada punta cambiaron de sitio.

Peso del rover en esta malla: 956 g con huevo y cáscara, es decir cerca de 900 g sin huevo, que es el límite del reglamento. El dibujo da 813 g; con los pesos de catálogo de electrónica, 886 g.

## Al importar
En External Model, escoger las unidades **Metric (tonne, mm, s)**. Revisar que el rover pese 956 g. Si no da eso, no correr todavía.

## Materiales
| Material | E (MPa) | Poisson | Plasticidad |
|---|---|---|---|
| Nailon PA11 | 1800 | 0,39 | multilineal, la misma tabla de `LEEME_malla_fina.md` |
| ESPUMA y ESPUMA_PIEL | 5,44 | 0,05 | espuma aplastable con la tabla de abajo, corte a tracción 0,40 MPa |
| COPA | 600 | 0,3 | elástico |
| RELLENO | 60 | 0,05 | espuma aplastable: 1,0 MPa hasta 60 % de compresión, luego sube a 10 MPa en 85 % |
| HUEVO | 3000 | 0,3 | elástico |
| SUELO (tierra dura) | 100 | 0,05 | espuma aplastable: 2,2 MPa constante, corte a tracción 0,15 MPa |

Densidades: las del archivo.

| Compresión de la espuma (1 - V/V0) | Esfuerzo (MPa) |
|---|---|
| 0,05 | 0,22 |
| 0,25 | 0,27 |
| 0,40 | 0,33 |
| 0,50 | 0,38 |
| 0,60 | 0,46 |
| 0,70 | 0,63 |
| 0,75 | 0,73 |
| 0,80 | 1,47 |
| 0,84 | 3,11 |
| 0,88 | 5,69 |
| 0,92 | 9,22 |

De dónde sale: datos de fichas de EPP de 30 y 45 g/L a 25, 50 y 75 % de compresión, interpolados a 33 g/L y multiplicados por 1,45 por la velocidad del golpe. Por encima de 75 % no hay dato de ficha: esa parte es una suposición del programa.

Cómo usarla:
- Entre 0 y 5 %, poner 0,22 MPa constante.
- Si solo caben 10 puntos, quitar el de 84 %.
- Por encima de 92 %, seguir la última pendiente. Decir en el informe qué parte de la espuma pasó de 75 % y de 92 %, y no borrar elementos por compresión.
- El suelo va en 2,2 MPa. Las corridas de la rueda de nailon usaron 1,1 MPa: la fuerza del suelo y la del huevo no se pueden comparar con esas, solo con el cálculo propio de este diseño.

## Condiciones
1. Velocidad inicial de todo el rover (ROVER_NODOS): -29 500 mm/s en Z. El suelo quieto.
2. BASE_SUELO fija. La cara de arriba del suelo está en z = 0 y el rover arranca 1 mm por encima.
3. Contacto entre cuerpos con roce 0,2 y del rover contra el suelo con roce 0,5. RELLENO contra HUEVO y contra TUBO también. COPA pegada a ESPUMA (comparten nodos).
   Simplificación: en esta malla la espuma comparte nodos con el TUBO y la TAPA, igual que en el cálculo propio, y arranca en el plano medio del tubo. En el rover va pegada a una manga de nailon de 1,2 mm que gira sobre el tubo. Decirlo en el informe: el tubo puede salir algo más rígido que en la realidad.
4. Tiempo final 0,004 s. Dejar libre un procesador del equipo.
5. Primero correr 0,0002 s y revisar que no explote y que el error de energía sea menor de 10 %. Si la espuma se voltea al aplastarse mucho, activar erosión solo por paso de tiempo mínimo y decirlo en el informe.

## Qué se necesita de vuelta
Para cada ángulo: fuerza máxima del suelo, fuerza máxima entre HUEVO y RELLENO, deformación plástica máxima por pieza de nailon, compresión máxima de la espuma, hundimiento, energía total contra el tiempo, un CSV de la fuerza y 4 imágenes (por fuera y en corte). Si algo no coincide con el cálculo propio, decir qué y no ajustar los datos para que coincida.
