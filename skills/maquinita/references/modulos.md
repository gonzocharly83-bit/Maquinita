# Los módulos del molde

Todo va en metros, con Y hacia arriba. La máquina se arma en el origen, sobre la fundación. La sala de vapor queda a la izquierda (x entre -12 y -15) y su árbol corre hacia +x; la planta eléctrica va adelante a la izquierda (z positivo es «adelante», hacia la cámara de inicio); la planta alquímica, a la derecha (x entre 8 y 10). El sol entra por la pared de +x.

`armar.mjs` pega, en este orden: una cabecera con `ETAPAS`, `ROMANOS`, `START`, `UNIT` y `DURATION` (salen de `maquinas.json`), los módulos comunes, el archivo de la máquina y `core_b.js`.

## core_a.js: escena, materiales y ayudas

- `V3(x, y, z)`, `HOME = { pos, target }` (cámara de inicio; la máquina la ajusta con `HOME.pos.set(...)`), `scene`, `camera`, `controls`, `renderer`.
- `rnd(semilla)` devuelve un generador fijo; `canvasTex(tamaño, pintar(g, n), repetir = 1, color = true)` hace una textura con código.
- Materiales `M`: `bronze`, `dark`, `copper`, `patina`, `iron`, `wood`, `paper`, `slate`, `glow`, `gem`. Otros módulos agregan `steel`, `cast`, `brick`, `coal`, `ceramic`, `marble`, `rubber`, `winding`. `GLASS` es el vidrio.
- `mesh(geometría, material, padre = scene, sombra = true)` crea una pieza y la devuelve.
- `strut(a, b, radio, material, padre, radio2)` barra redonda entre dos puntos.
- `ribbon(puntos, ancho, alto)` pared que sigue una curva; `plaque(texto)` material de placa.
- Chispas: `sparkMat`, `zap(línea, A, B, temblor)`, `zapRnd()`. Vapor: `puff(punto, fuerte)`.

## composer.js

Resplandor y paso final (tono, viñeta, gamma). No se toca.

## env.js: el galpón

- `C(hex)` color en lineal. `HALL = { X: 32, Z: 22, eave: 15.5, ridge: 20 }` medidas de la nave.
- `bar(a, b, ancho, material, padre, sombra = true, fondo = ancho)` barra de sección rectangular entre dos puntos.
- `foundation(radio)` dibuja la fundación redonda y devuelve la altura de su tapa (0.62). Todo lo de la máquina se apoya a esa altura.
- `MAT` materiales del galpón (`steel`, `frame`, `concrete`...). `shell()` es la cáscara que se abre cuando la cámara sale: no se toca.

## mech.js: la cinemática

- `TH` ángulo maestro (lo pone el bucle). `DG(padre)` grupo para piezas que se mueven; `dynm(malla)` marca una malla suelta como móvil.
- `Shaft(a, b, radio = 0.08, k = 1, oculto = false)` eje entre dos puntos. Devuelve `{ g, outer, a, b, dir, len, rec, e1, e2, at(z) }`. Gira `rec.k` vueltas por vuelta del vapor, con fase `rec.ph`. Lo que gira con él se agrega a `.g`, en sus coordenadas (Z es el eje). Con `k = 0` se mueve a mano poniendo `rec.ph`.
- `bearing(eje, z, alturaDelPiso)` cojinete de pie; `collarOn(eje, z)`.
- `pulleyOn(eje, z, radio, ancho)` y `belt(poleaA, poleaB)`: correa entre ejes paralelos; fija la velocidad del conducido.
- `gearOn(eje, z, radio, material, rayos, espesor)` y `drive(motor, conducido)`: engrane exacto entre ejes paralelos. `meshDist(radioA, radioB)` da la distancia entre centros.
- `faceGearOn(eje, z, radio, clavijas, lado, material)`, `lanternOn(eje, z, radio, barras, largo)` y `driveFace(linterna, corona, signo)`: corona y linterna, para doblar el giro a 90 grados.
- `backGear(conducido)` y `syncGear(conducido)`: para un par que se mueve por la unidad y no por el vapor (se fija la fase de uno y se calcula la del otro).
- `wheelGeo(radio, espesor, rayos, dientes, agujero)` geometría de rueda o aro dentado.
- `Rod(radio)` y `setRod(varilla, A, B)`: bielas y varillas entre dos puntos que se mueven.
- `updateMech()` y `bake()` los llama el molde.

## common.js: el camino y las piezas de taller

- `push(punto, etapa, caño = false, espera = 0)` agrega un punto al camino. `etapa` es el índice en `ETAPAS` (-1 antes de empezar).
- `pol(radio, ángulo, y)` punto en polares; `DEG`; `smooth(v)`; `clamp01(v)`.
- `sign(texto, posición, haciaDónde, ancho, inclinación)` placa; `post(desde, hasta, radio, material)` poste con base.
- `stageLamp(pie, etapa, alto)` lamparita de estación; `bulb(punta)`, `lampPost(pie, alto)`.
- `gauge(posición, haciaDónde, tamaño, fn(S))` reloj de aguja.
- `copperPipe(puntos, radio, material, cada)`, `pedestal(centro, radio, alto, material)` (devuelve la altura de la tapa), `handwheel(posición, eje, radio)`, `stairs(desde, hasta, ancho)`, `railing(puntos, alto)`.
- `makeArc(sparkMat)` crea una chispa para usar con `zap`. `tickers` es la lista de funciones de animación.

## steam.js, alch.js, tesla.js: las tres plantas

- `steamHouse({ zS, shaftTo, bear, deckR })` dibuja caldera, máquina, volante y regulador, y devuelve `{ S0, HS, ... }`: `S0` es el árbol (a la altura `HS`, sobre la recta z = `zS`, desde x = -12 hasta `shaftTo`). `bear` son las distancias de los cojinetes sobre el árbol.
- `alchemyPlant({ at, face, toward })` dibuja los dos tanques y el reactor; devuelve `{ reactor, out }` (`out` es de donde salen los conductos).
- `conduit(puntos, { posts, ground })` conducto violeta; `mind(posición, escala, { glyph, light })` cristal que juzga. Los dos tienen `.want`, de 0 a 1: cuánto se encienden.
- `alchTank(base, color, rótulo, haciaDónde, opciones)`, `alchReactor(centro)`, `liquidPipe(puntos, color)` y los colores `ALC.azogue`, `ALC.azufre`, `ALC.eter`, por si la planta se arma a mano.
- `teslaPlant({ S0, zOn, dz, boardAt, jarsAt, coilAt, coilH, toward, targets })` dibuja dínamo (movida por correa desde `S0`), tablero, botellas y bobina; devuelve `{ feed(puntos, flecha, pisoY) }`, que tiende un cable con aisladores desde el tablero.
- `wire(a, b, flecha)`, `insulator(punta, pisoY)`, `arcLamp(punta, conLuz)`, `staticSparks(puntos, cantidad)`.

## El archivo de la máquina

En este orden: `HOME`, `VISTAS` (cámaras de los botones Máquina, Vapor, Alquimia y Electricidad), la fundación y la sala de vapor, las estaciones, las plantas, el camino y un `tickers.push((dt, S) => { ... })`.

`S` trae: `p` (avance de 0 a 1), `f` (muestra del camino), `at` (posición de la unidad), `stage`, `dwell` (índice del punto donde está esperando, o -1), `u` (de 0 a 1 dentro de la espera), `running`, `calm` (la persona pidió menos movimiento), `live`, `clock`, `done` (de 0 a 1 al final) y `spd`. Se puede escribir `S.lift` (corre la unidad) y `S.hide` (de 0 a 1, la achica).

Opcionales que el molde busca: `revsFor(Leq)` (vueltas totales del vapor), `HILO` (cuántas muestras de hilo deja la unidad; un número enorme lo deja entero) y `warpF(f)` (cambia el ritmo dentro de un tramo).

## core_b.js: el recorrido y la página

Arma la curva por los puntos de `push`, la tabla de tiempo con las esperas, los caños de vidrio, el hilo y la unidad; corre el bucle y conecta los botones. Para la máquina sirven: `pOfWp(i)` (avance en que la unidad llega al punto i), `sampleOfWp(i)`, `pts`, `SAMPLES`, `REVS` y `Leq`. Para las pruebas deja `window.__m = { go(p), acts, camera, controls, info() }`.
