# Cómo imprimir el rover (versión 5, ruedas de espuma)

Nada se ha impreso todavía. Los gramos y las horas salieron de cortar las placas en PrusaSlicer 2.7.2 con boquilla de 0,4 mm; en otra impresora cambian. Las placas son para una cama de 256 × 256 mm y abren en Bambu Studio, Orca y PrusaSlicer.

**Antes de pedir el nailon hay que confirmar el largo de las pilas.** Aquí caben pilas 18500, de hasta 52,6 mm. Si son 18650, de 65 mm, el tubo, los módulos y los cubos cambian.

## En qué orden
1. **La espuma.** Se compra un rodillo y se hacen las cinco pruebas de la guía. Si no pasa, no se imprime nada más.
2. **Probetas** (`probetas`) y **placa 7**. Se revisan medidas y se escoge el relleno del panal.
3. **Rover de prueba en PETG** (`rover_de_prueba_PETG` más las placas 1 a 4). Sirve para rodar, probar el arranque y caídas de 2 m. No es para lanzarlo de 50 m.
4. **Piezas de nailon** (`nailon`). Se piden cuando el rover de prueba ande bien. Las placas 1 a 4 sirven igual: pasan de un rover al otro.

## Lo que se hace en casa y sí va en el rover final
| Placa | Material | Gramos | Horas |
|---|---|---|---|
| 1. Los tres panales | PETG | 60 | 4,0 |
| 2. Las dos cáscaras del huevo | PETG | 16 | 1,4 |
| 3. Llanta (**imprimir 2 veces**) | TPU 95A | 31 cada una | 5,7 cada una |
| 4. Cola, tapón del interruptor, lengua, 2 bultos y 6 cojines de pila | TPU 95A | 22 | 3,1 |

Total: 77 g de PETG y 84 g de TPU.

## Lo que se manda a imprimir en nailon (MJF)
Está en `nailon`. El número del final del nombre dice cuántas se piden.

| Archivo | Cantidad | Pieza |
|---|---|---|
| tubo_x1 | 1 | Cuerpo del rover |
| modulo_punta_x2 | 2 | Módulo de cada punta. Los dos son iguales |
| cubo_rueda_x2 | 2 | Cubo donde se pega la espuma |
| tapa_clic_x2, disco_clic_x2 y leva_x2 | 2 de cada una | Embrague |
| seguro_x2 | 2 | Seguro de la rueda |
| tapa_motor_x2 | 2 | Tapa de atrás del motor |
| base_argolla_x1 y bloque_argolla_x1 | 1 de cada una | Argolla |

Son 371,2 cm³, unos 390 g (371,2 × 1,05 g/cm³). A 0,30 USD por gramo da 117 USD (390 × 0,30), sin envío ni impuestos.

Al pedirlo:
- Primera opción, **PA11 por MJF**: rompe cuando se alarga entre 25 y 50 %. También puede servir PA12 por MJF, que rompe desde 9 %, porque aquí el golpe lo recibe la espuma. Conviene cotizar los dos.
- Pide la ficha del proveedor y mira cuánto se alarga antes de romper, también en Z.
- Tal como sale de la máquina o teñida, sin alisado químico: el alisado cambia las medidas.
- El tubo entra en los cubos con 0,35 mm de juego por lado. Pide que limpien bien el polvo.

## Rover de prueba en PETG
| Placa | Gramos | Horas |
|---|---|---|
| 6. Tubo | 268 | 18,9 |
| 7. Dos módulos y piezas chicas | 171 | 16,6 |
| 8. Cubo de la rueda (**imprimir 2 veces**) | 54 cada una | 5,1 cada una |

Total: 547 g con soportes. Con las placas 1, 2 y las probetas son 641 g de PETG: alcanza un rollo de 1 kg.

## Ajustes
- Las placas ya traen los ajustes por pieza. No cambies la posición: de ella depende por dónde se parten.
- Panales: **0 paredes, 0 capas arriba y abajo, relleno giroide de 12 %** mientras se prueban los cubos. Si el programa les pone pared, quedan duros y al huevo le llega más golpe. En la vista previa el relleno se tiene que ver por fuera.
- Cáscaras y piezas del rover de prueba: 4 paredes y 100 % de relleno, con soportes de árbol.
- TPU: seco y despacio, a 20-30 mm/s, con 100 % de relleno. Los 6 cojines de pila son la excepción: 2 paredes y 30 % de giroide, para que sean blandos.
- PETG seco. Si chasquea al salir, está húmedo.

## Probetas
- `placa_5_PETG_cubos_para_romper.3mf`: 12 cubos de 20 mm, tres de cada relleno (8, 10, 12 y 15 %). Se aplastan entre dos tablas sobre una báscula. Sirve el relleno que se aplaste cerca de **41 kg** (1,0 MPa × 400 mm² = 400 N; 400 ÷ 9,81 = 40,8 kg). Si no es el 12 %, cambia el relleno de los panales.
- Placa 7: mira que el motor entre en el módulo con el dedo, que la leva entre en el eje, que las pilas entren con sus cojines y que los tornillos M3 muerdan sin rajar.
- Embrague, ya en nailon: con un lado armado y el motor trabado, cuelga peso a 100 mm del centro. Debe saltar entre 220 y 330 g.

## Tornillos (todos M3)
| Medida | Cantidad | Dónde |
|---|---|---|
| M3 × 6 avellanado | 4 | Módulo derecho al tubo |
| M3 × 16 y 4 tuercas | 4 | Módulo izquierdo al tubo. Son los que se sueltan para meter el huevo |
| M3 × 10 avellanado | 8 | Seguros de las ruedas |
| M3 × 8 | 6 | Tapas del embrague |
| M3 × 10 avellanado | 4 | Tapas de los motores |
| M3 × 25 y tuerca de seguridad | 1 | Gozne de la argolla |

Un profesor o ingeniero debe revisar el rover armado antes de lanzarlo.
