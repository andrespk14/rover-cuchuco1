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
