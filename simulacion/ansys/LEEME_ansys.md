# Choque del rover v4 en ANSYS Explicit Dynamics

Objetivo: repetir en ANSYS el choque desde 50 m que ya se calculó con un programa propio y comparar. Interesa saber si los dos coinciden y dónde falla primero.

## Archivos
- `rover_v4b_45.zip`, `rover_v4b_20.zip`, `rover_v4b_60.zip`: malla del diseño **reforzado** en formato `.cdb` (rover ya inclinado 45°, 20° y 60°). 33 898 nodos y 29 724 elementos, cabe en la versión Student. Unidades mm, t, s, MPa.
- `referencia_45.csv`, `referencia_20.csv`, `referencia_60.csv`: fuerza del suelo y del huevo contra el tiempo, del programa propio.

## Qué trae el .cdb
- Cáscaras (SHELL181, tipo 1): una componente por pieza (TAMBOR, CUPULA_D, COSTILLA_D, AROINT_D, BUJE_D, CUELLO_D, TAPON_D, TUBO_D, MAMPARA_D y sus iguales _I). El espesor va por sección.
- PANAL (sólido, tipo 2), HUEVO (núcleo macizo de 100 g que hace de huevo con su cuna, tipo 3) y SUELO (bloque de 420 x 420 x 90 mm, tipo 4).
- Componentes de nodos BASE_SUELO y ROVER_NODOS.
- La masa de llanta, motores, batería, tarjetas y tornillos ya está repartida en la densidad de cada pieza. Rover completo: 915 g en esta malla.

## Al importar
- En External Model, abrir las propiedades del archivo y escoger las unidades **Metric (tonne, mm, s)**. Si se dejan en metros, la masa sale 1 000 veces menor.
- Revisar que el tambor quede con sus dos espesores, 1,8 y 3,6 mm, y que el rover pese 915 g. Si no da eso, no correr todavía.

## Materiales
| Material | E (MPa) | Poisson | Densidad (t/mm3) | Plasticidad |
|---|---|---|---|---|
| Nailon PA12 (25 primeros) | 1650 | 0,39 | la del archivo | bilineal: 46 MPa, tangente 20 MPa |
| Panal (26) | 25 | 0,05 | la del archivo | espuma aplastable: 0,52 MPa hasta 60 % de compresión, luego sube |
| Núcleo del huevo (27) | 3000 | 0,3 | la del archivo | elástico |
| Suelo (28) | 100 | 0,05 | 1,6e-9 | espuma aplastable: 1,1 MPa constante, corte a tracción 0,15 MPa |

## Condiciones
1. Velocidad inicial de todo el rover: -29 500 mm/s en Z (lo más rápido que puede llegar desde 50 m contando el aire: Cd 0,3 y aire de 0,917 kg/m³). El suelo quieto.
2. BASE_SUELO fija. La cara de arriba del suelo está en z = 0 y el rover arranca 1 mm por encima.
3. Contacto entre cuerpos con roce 0,2 y de rover contra suelo con roce 0,5. PANAL pegado a TAMBOR. CUELLO y BUJE no comparten nodos: la rueda gira sobre el cuello, solo contacto.
4. Tiempo final 0,0032 s. Un procesador menos que los que tenga el equipo.
5. Primero correr 0,0002 s para ver que no explota y que la energía se conserva (error menor de 10 %).

## Qué se compara (pasto normal, diseño reforzado)
El programa propio ya incluye la inercia de la tierra: presión = 1,1 MPa + 2,4e-9 t/mm³ × v². Ese número se ajustó con el primer resultado de ANSYS a 45° del diseño anterior.

| Resultado | 45° | 20° | 60° |
|---|---|---|---|
| Fuerza máxima del suelo | 15 253 N | 18 190 N | 16 482 N |
| Fuerza de la rueda sobre el cuello | 3 004 N y 20,6 N·m | 2 136 N y 18,6 N·m | 3 247 N y 24,1 N·m |
| Hundimiento | 32 mm | 32 mm | 33 mm |
| Lo que más se estira | costilla 8,1 %, cupula 5,6 %, aroint 4,3 % | mampara 8,7 %, costilla 7,0 %, aroint 2,8 % | cupula 7,0 %, costilla 5,3 %, borde 3,4 % |
| Fuerza en un huevo de 60 g | 1 586 N | 1 803 N | 1 737 N |

El nailon se rompe entre 9 % y 20 % de deformación permanente; se toma 9 % como límite.

## Qué se necesita de vuelta
Máximos de esa tabla, deformación permanente por pieza, energía total contra el tiempo, un CSV de la fuerza y 4 imágenes (esfuerzo y deformación, por fuera y en corte). Si algo no coincide, decir qué y no ajustar los datos para que coincida.
