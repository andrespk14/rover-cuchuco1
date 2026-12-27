# Choque a 45° con la rueda de 24 costillas

La corrida anterior (`rover_pa11_fina_45.zip`) dio 36,7 % en el aro de adentro de la rueda y 34,3 % en las costillas. La causa: 12 de las 24 costillas empujaban ese aro por la mitad del tramo y lo doblaban. La rueda nueva no tiene ese aro. Las 24 costillas van derechas de la punta al cuello.

- Archivo: `rover_r24_45.zip`. Mismas unidades, nombres y ubicación. Ya no existen AROINT_D ni AROINT_I: son 23 láminas de nailon en vez de 25.
- Todo lo demás igual a la corrida anterior: -29 500 mm/s en Z, 0,0032 s, la misma tabla del PA11, el mismo suelo, panal y contactos.
- Rover completo: 945,7 g. 61 354 nodos y 56 532 elementos.

## Resultado del cálculo propio, malla de 2,5 mm
| Resultado | Valor |
|---|---|
| Fuerza máxima del suelo | 17,4 kN |
| Fuerza y momento en el cuello | 3 952 N y 26,9 N·m |
| Fuerza en un huevo de 60 g | 1 406 N |
| Tambor | 11,5 % (contacto local con la otra rueda) |
| Borde de la rueda | 10,5 % |
| Costillas | 9,1 % |
| Cúpula | 8,7 % |

Los porcentajes son deformación plástica verdadera, la misma medida que da ANSYS. Las fichas del PA11 dan 30 a 50 % de alargamiento, que en esa medida son 26 a 41 %.

## Resultado de ANSYS a 45°
| Resultado | ANSYS | Cálculo propio |
|---|---|---|
| Lo que más se estira | 17,0 % en las costillas | 11,5 % en el tambor |
| Cúpula | 15,5 % | 8,7 % |
| Borde de la rueda | 10,8 % | 10,5 % |
| Tambor | 5,5 % | 11,5 % |
| Fuerza del suelo | 14,7 kN | 17,4 kN |
| Fuerza y momento en el cuello | 3 642 N y 8,4 N·m | 3 952 N y 26,9 N·m |
| Fuerza en un huevo de 60 g | 1 637 N | 1 406 N |

La rueda anterior daba 36,7 %. Ningún elemento pasa de 22 %. El modelo no dibuja la rotura, y quedan 112 J de trabajo externo sin explicar (27 % de la energía), así que los porcentajes tienen incertidumbre.

## A 20° y 60°
`rover_r24_20.zip` y `rover_r24_60.zip`: el mismo rover, el mismo suelo y los mismos ajustes, con otra inclinación.

| Cálculo propio | 20° | 60° |
|---|---|---|
| Fuerza máxima del suelo | 21,6 kN | 18,0 kN |
| Fuerza y momento en el cuello | 2 773 N y 33,3 N·m | 3 894 N y 28,5 N·m |
| Fuerza en un huevo de 60 g | 1 401 N | 1 676 N |
| Mampara | 14,0 % | 2,7 % |
| Costillas | 9,2 % | 5,9 % |
| Cúpula | 1,8 % | 9,2 % |
| Borde de la rueda | 1,1 % | 9,2 % |
| Tambor | 6,4 % | 8,1 % |
