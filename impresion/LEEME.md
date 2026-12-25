# Cómo imprimir el rover (versión 4)

**Cambio del 25 de diciembre:** la rueda, la llanta y las dos mamparas son nuevas. ANSYS mostró que la rueda anterior se partía al caer de 50 m en pasto. No uses los archivos viejos de esas piezas.

Nada se ha impreso todavía. Los gramos y horas salieron de cortar las placas en PrusaSlicer 2.7.2 con boquilla de 0,4 mm; en otra impresora cambian. Las placas son para una cama de 256 × 256 mm.

## En qué orden
1. **Probetas y piezas pequeñas** (`probetas` y placa 7). Se revisan medidas y se escoge el relleno del panal.
2. **Rover de prueba en PETG** (`rover_de_prueba_PETG`, más las placas 1 a 6). Sirve para rodar, probar el arranque y caídas de hasta 2 m. No es para lanzarlo de 50 m.
3. **Piezas de nailon** (`PA12_nailon`). Se mandan a imprimir cuando el rover de prueba ande bien. Las placas 1 a 6 sirven igual: pasan de un rover al otro.

## Lo que se hace en casa y sí va en el rover final
| Placa | Material | Gramos | Horas |
|---|---|---|---|
| 1. Panal izquierdo, un panal de punta, cuna de arriba | PETG | 46 | 3,2 |
| 2. Panal derecho, un panal de punta | PETG | 25 | 1,3 |
| 3. Panal del centro, cuna de abajo | PETG | 38 | 2,6 |
| 4. Llanta (**imprimir 2 veces**, sin soportes) | TPU 95A | 30 cada una | 5,5 cada una |
| 5. Cola y tapón del interruptor | TPU 95A | 12 | 1,4 |
| 6. Lengua de la argolla | TPU 95A | 1 | 0,1 |

Total: 108 g de PETG y 73 g de TPU. Solo el PETG lleva soportes.

## Lo que se manda a imprimir en nailon PA12 (MJF o SLS)
Está en `PA12_nailon`. El número del final del nombre dice cuántas se piden.

| Archivo | Cantidad | Pieza |
|---|---|---|
| rueda_x2 | 2 | Rueda completa, con punta redonda y costillas |
| mampara_der_bateria_x1 | 1 | Mampara derecha, con tubo y caja de la batería |
| mampara_izq_sensores_x1 | 1 | Mampara izquierda, con tubo; lleva los sensores |
| tambor_x1 | 1 | Cuerpo |
| tapon_x2 | 2 | Tapón con cuello |
| punta_x2 | 2 | Punta con bulto |
| aro_refuerzo_x2 | 2 | Aro entre los panales |
| tapa_pila_x1 | 1 | Tapa de la caja de la batería |
| disco_clic_x2 y leva_x2 | 2 y 2 | Embrague |
| tapa_motor_x2 | 2 | Tapa de atrás del motor |
| seguro_x2 | 2 | Seguro de la rueda |
| bloque_argolla_x1 | 1 | Bloque de la argolla |

Son 532 cm³, unos 537 g (532 × 1,01 g/cm³). A 0,275 USD por gramo da 148 USD (537 × 0,275), sin envío ni impuestos. Pide la pieza tal como sale de la máquina o teñida, sin alisado químico: el alisado cambia las medidas. Pregunta cuánto se estira su nailon antes de romper: 12 % o más es lo que conviene, porque en el cálculo de 50 m en pasto la pieza que más se estira llega a 8,6 %. Con el nailon que rompe a 9 % casi no sobra nada. Las dos mamparas son distintas: no las pidas repetidas.

## Rover de prueba en PETG
| Placa | Gramos | Horas |
|---|---|---|
| 7. Piezas pequeñas (15) | 137 | 12,2 |
| 8. Rueda (**imprimir 2 veces**, capa de 0,28 mm) | 217 cada una | 16,2 cada una |
| 9. Las dos mamparas | 169 | 16,6 |
| 10. Cuerpo y un aro | 90 | 7,5 |

Total: 830 g con soportes. Junto con las placas 1 a 3 son 938 g de PETG: un rollo de 1 kg alcanza solo si no se repite nada. El rover de prueba queda más pesado que el final.

## Ajustes
- No cambies la posición de las piezas. De ella depende por dónde se parten.
- Panales: **0 paredes, 7 % de relleno giroide, 0 capas arriba y abajo**. Si el programa les pone pared, quedan duros y al huevo le llega más golpe. Revísalo en la vista previa: el relleno se tiene que ver por fuera.
- Cunas: 2 paredes y 18 % de relleno.
- TPU: seco, a 20-30 mm/s, 4 paredes y 100 % de relleno. La llanta va sin soportes y con el ventilador al máximo: el borde de arriba de cada ventana es un puente de 11,5 mm y puede quedar un poco colgado. No importa, porque queda pegado contra la rueda.
- PETG seco. Si chasquea al salir, está húmedo.
- Quita los soportes con calma en los agujeros de los tornillos y en la ranura del cuello.

## Probetas
- `cubos_panal_6-8-10-12.3mf`: 12 cubos de 20 mm, tres de cada relleno. Se aplastan entre dos tablas sobre una báscula. El relleno que sirve es el que se aplasta cerca de **21 kg** (0,52 MPa × 400 mm² = 208 N; 208 / 9,81 = 21,2 kg). Es el valor que usé en el cálculo. Si no es el 7 %, cambia el relleno de los panales.
- Placa 7: mira que el motor entre en el cuello con el dedo, que la leva entre en el eje y que los tornillos M3 muerdan sin rajar.
- Embrague, ya en nailon: con un lado armado y el motor trabado, cuelga peso a 100 mm del centro. Debe saltar entre 220 y 330 g.

## Tornillos (todos M3)
| Medida | Cantidad | Dónde |
|---|---|---|
| M3 × 25 avellanado | 8 | Seguros de las ruedas |
| M3 × 16 con arandela | 8 | Tapones a las mamparas |
| M3 × 12 avellanado | 6 | Puntas |
| M3 × 8 avellanado | 8 | Cuerpo a las mamparas |
| M3 × 8 | 4 | Tapas de los motores |
| M3 × 10 | 1 | Tapa de la caja de la batería |
| M3 × 25 | 2 | Gozne de la argolla (con tuerca de seguridad) y cola |

Un profesor o ingeniero debe revisar el rover armado antes de lanzarlo.
