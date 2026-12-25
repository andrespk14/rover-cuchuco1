# Choque del rover v4 en ANSYS Explicit Dynamics

Objetivo: repetir en ANSYS el choque desde 50 m que ya se calculó con un programa propio y comparar. Interesa saber si los dos coinciden y dónde falla primero.

## Archivos
- `rover_v4_45.zip`, `rover_v4_20.zip`, `rover_v4_0.zip`: malla lista en formato `.cdb` (rover ya inclinado 45°, 20° y 0°). 34 138 nodos y 29 988 elementos, cabe en la versión Student. Unidades mm, t, s, MPa.
- `rover_v4.step`: el diseño completo con piezas separadas, por si la malla no entra.
- `referencia_45.csv`, `referencia_20.csv`, `referencia_0.csv`: fuerza del suelo y del huevo contra el tiempo, del programa propio.

## Qué trae el .cdb
- Cáscaras (SHELL181, tipo 1): una componente por pieza (TAMBOR, CUPULA_D, COSTILLA_D, AROINT_D, BUJE_D, CUELLO_D, TAPON_D, TUBO_D, MAMPARA_D y sus iguales _I). El espesor va por sección.
- PANAL (sólido, tipo 2), HUEVO (núcleo macizo de 100 g que hace de huevo con su cuna, tipo 3) y SUELO (bloque de 420 x 420 x 90 mm, tipo 4).
- Componentes de nodos BASE_SUELO y ROVER_NODOS.
- La masa de llanta, motores, batería, tarjetas y tornillos ya está repartida en la densidad de cada pieza. Rover completo: 912 g en esta malla.

## Al importar
- En External Model, abrir las propiedades del archivo y escoger las unidades **Metric (tonne, mm, s)**. Si se dejan en metros, la masa sale 1 000 veces menor.
- Revisar que el tambor quede con sus dos espesores, 1,8 y 3,6 mm, y que el rover pese 912 g. Si no da eso, no correr todavía.

## Materiales
| Material | E (MPa) | Poisson | Densidad (t/mm3) | Plasticidad |
|---|---|---|---|---|
| Nailon PA12 (25 primeros) | 1650 | 0,39 | la del archivo | bilineal: 46 MPa, tangente 20 MPa |
| Panal (26) | 25 | 0,05 | la del archivo | espuma aplastable: 0,52 MPa hasta 60 % de compresión, luego sube |
| Núcleo del huevo (27) | 3000 | 0,3 | la del archivo | elástico |
| Suelo (28) | 100 | 0,05 | 1,6e-9 | espuma aplastable: 1,1 MPa constante, corte a tracción 0,15 MPa |

## Condiciones
1. Velocidad inicial de todo el rover: -31 320 mm/s en Z (50 m sin contar el aire). El suelo quieto.
2. BASE_SUELO fija. La cara de arriba del suelo está en z = 0 y el rover arranca 1 mm por encima.
3. Contacto entre cuerpos con roce 0,2 y de rover contra suelo con roce 0,5. PANAL pegado a TAMBOR. CUELLO y BUJE no comparten nodos: la rueda gira sobre el cuello, solo contacto.
4. Tiempo final 0,0032 s. Un procesador menos que los que tenga el equipo.
5. Primero correr 0,0002 s para ver que no explota y que la energía se conserva (error menor de 10 %).

## Qué se compara (caso 45°, suelo normal)
| Resultado | Programa propio |
|---|---|
| Fuerza máxima del suelo | 15,7 kN |
| Hundimiento | 45 mm |
| Fuerza de la rueda sobre el cuello | 2 680 N y 23 N·m |
| Deformación permanente máxima | 3,8 % en las costillas |
| Aceleración máxima del núcleo | 1 330 N para un huevo de 60 g (2 260 g) |

El nailon se rompe entre 9 % y 20 % de deformación permanente; se toma 9 % como límite.

## Qué se necesita de vuelta
Máximos de esa tabla, deformación permanente por pieza, energía total contra el tiempo, un CSV de la fuerza y 4 imágenes (esfuerzo y deformación, por fuera y en corte). Si algo no coincide, decir qué y no ajustar los datos para que coincida.
