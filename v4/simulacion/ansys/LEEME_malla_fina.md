# Choque a 45° con malla fina y nailon PA11

El cálculo propio cambia mucho con el tamaño de la malla. A 45° en pasto, el máximo en la cúpula pasa de 5,6 % con cuadros de 5 mm a 23 % con cuadros de 2,5 mm. Esta corrida sirve para saber si ANSYS da lo mismo con malla fina.

- Archivo: `rover_pa11_fina_45.zip`. Unidades mm, t, s, MPa. Mismas componentes y misma ubicación que `rover_v4b_45.zip`.
- Velocidad inicial: -29 500 mm/s en Z. Tiempo final: 0,0032 s. Suelo, contactos y panal iguales a la corrida anterior.
- Las 25 láminas de nailon ahora son PA11: E = 1800 MPa, Poisson 0,39, la densidad del archivo y endurecimiento isotrópico **multilineal** (esfuerzo verdadero contra deformación plástica). La tabla reemplaza la curva bilineal que trae el archivo.

| Deformación plástica | Esfuerzo verdadero (MPa) |
|---|---|
| 0 | 35,4 |
| 0,0025 | 38,7 |
| 0,005 | 40,7 |
| 0,01 | 43,3 |
| 0,02 | 46,4 |
| 0,04 | 50,3 |
| 0,07 | 54,2 |
| 0,1 | 57,1 |
| 0,15 | 61,2 |
| 0,2 | 64,7 |
| 0,3 | 71,1 |
| 0,4 | 77,1 |

De dónde sale: límite elástico de 35 MPa al 0,2 % (ficha de PA11 de Stratasys), resistencia de 52 MPa y alargamiento de 30 a 50 % (fichas de HP y Protolabs), pasados a esfuerzo verdadero con σ(1+e) y unidos con una curva de potencia.

## Resultado del cálculo propio para comparar
| Resultado | Malla de 5 mm | Malla de 2,5 mm |
|---|---|---|
| Fuerza máxima del suelo | 15,5 kN | 17,3 kN |
| Hundimiento | 35 mm | 42 mm |
| Fuerza y momento en el cuello | 3 087 N y 21 N·m | 3 893 N y 30 N·m |
| Fuerza en un huevo de 60 g | 1 582 N | 1 433 N |
| Cúpula | 5,7 % | 23,3 % |
| Aro interior | 4,4 % | 21,9 % |
| Costillas | 6,8 % | 19,0 % |
| Tambor | 2,2 % | 15 % (contacto local con la otra rueda) |
