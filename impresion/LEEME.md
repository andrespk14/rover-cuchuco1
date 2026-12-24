# Cómo imprimir el rover (versión 3)

Los tiempos y gramos salieron de cortar las placas en PrusaSlicer 2.7.2 con capa de 0,2 mm, boquilla de 0,4 mm y soportes orgánicos. En otra impresora cambian. Nada se ha impreso todavía.

| Placa | Material | Gramos con soportes | Horas |
|---|---|---|---|
| 1. Cuerpo | PETG | 114 | 10,1 |
| 2. Módulo derecho, mampara, panal de la puerta, tapas | PETG | 144 | 13,2 |
| 3. Módulo izquierdo, mampara, un panal de punta, bujes | PETG | 156 | 14,3 |
| 4. Panal del cuerpo, puerta, perillas | PETG | 92 | 6,7 |
| 5. Llanta y cola | TPU 95A | 58 | 5,5 |
| 6. Llanta y cola | TPU 95A | 58 | 5,5 |
| 7. Cunas del huevo, medios aros, un panal de punta | PETG | 102 | 7,3 |

Total: 608 g de PETG, 116 g de TPU y unas 63 horas. Alcanza con un rollo de 1 kg de cada uno.

## Módulos para lanzar de 50 m
Las placas 2 y 3 traen los módulos en PETG. Sirven para armar, rodar y probar desde poca altura. Para el lanzamiento hay que mandar `STL/modulo_der.stl` y `STL/modulo_izq.stl` a un servicio de SLS en nailon PA12. En PETG no aguantan si el rover cae inclinado.

## Antes de cortar
- Las placas son para una cama de 256 × 256 mm. Si la impresora es más pequeña, usa las piezas de la carpeta `STL`, que ya vienen acostadas en la posición correcta. La más grande mide 147 mm.
- No cambies la posición de las piezas: de ella depende por dónde se parten.
- Soportes: tipo árbol u orgánicos. En el cuerpo van en la boca; en los módulos, debajo de la cara.
- PETG seco. Si el filamento chasquea al salir, está húmedo y las capas pegan mal.

## Paredes y relleno
| Pieza | Paredes | Relleno |
|---|---|---|
| Cuerpo | 3 | 100 % |
| Puerta | 2 | 100 % |
| Módulos | 3 | 45 % giroide |
| Mamparas | 3 | 30 % |
| Bujes y aros | 5 | 100 % |
| Tapas y llantas y colas | 4 | 100 % |
| Cunas | 4 | 60 % |
| Perillas | 3 | 100 % |
| Panal del cuerpo y de la puerta | **0** | **9 % giroide, 0 capas arriba y abajo** |
| Panal de las puntas | **0** | **12 % giroide, 0 capas arriba y abajo** |

Los panales van sin paredes ni tapas. Si el programa les pone una pared, quedan mucho más duros y el huevo recibe más golpe. Las placas ya traen ese ajuste, pero revísalo en la vista previa: se tiene que ver el relleno por fuera.

## Empieza por las probetas
En `probetas` están los 12 cubos (rellenos de 6, 8, 10 y 12 %) y el centro de un módulo para probar motor, buje y aro. No imprimas el panal grande antes de aplastar los cubos: el relleno del 9 % es un punto de partida.

Las piezas `modulo_izq`, `cola_izq` y `mampara_izq` son el espejo de las derechas. Las demás se repiten: 2 llantas, 2 bujes, 2 tapas, 4 medios aros, 2 panales de punta y 2 perillas.
