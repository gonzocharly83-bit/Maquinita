---
name: maquinita
description: Dibuja un programa, proyecto o proceso como una máquina 3D steampunk que se mueve, dentro de un galpón industrial, y la deja lista como página web. Usar cuando alguien pida «hacémelo máquina», «maquinita», «/maquinita», «dibujá este sistema como una máquina» o quiera ver las etapas de un proceso como un mecanismo en 3D.
---

# Maquinita: un proceso dibujado como máquina 3D

Convertir un programa, proyecto o proceso en UNA página HTML autosuficiente: una máquina en tres dimensiones, dentro de un galpón industrial antiguo, donde una unidad luminosa recorre las etapas del proceso. La página se gira, se desplaza y se aleja con el mouse, y tiene botones de arranque, parada, etapas y vistas.

Esta skill trae el molde completo en la carpeta `molde/`: no reescribirlo. El trabajo de cada máquina nueva es UN archivo propio (la geometría, el camino y la animación) más una entrada en `maquinas.json`.

Avisar al empezar que una máquina lleva tiempo: entre media hora y más de una hora de trabajo.

## 1. Antes de dibujar: de dónde salen las etapas

- Tomar las etapas, su orden y sus nombres de una FUENTE LEÍDA: un documento, un repositorio, o lo que la persona dicte. Nunca de memoria.
- Si solo hay nombres y orden, dibujar eso y cerrar la nota al pie con «Qué hace cada paso por dentro todavía no está dibujado». No inventar qué pasa dentro de una etapa.
- Si el orden entre piezas es una lectura propia, avisarlo en la entrega para que la persona lo corrija.
- Si la fuente alcanza, no hacer preguntas previas: hacer una primera versión y ajustar sobre lo que la persona ve. Ella elige mirando, con palabras simples; no configura parámetros.
- Escribir los rótulos y la nota en el idioma de quien pide. El molde viene en castellano (botones, AZOGUE, AZUFRE, FUSIÓN): si hace falta otro idioma, traducir esos textos en `armar.mjs`, `alch.js` y `core_b.js`.

## 2. La idea: una máquina, una unidad, un recorrido

Decidir tres cosas antes de escribir código:

1. **El objeto.** Un objeto reconocible cuyo funcionamiento ES la explicación, sacado del nombre o del oficio del proceso: una fragua, una torre con linterna, una noria, un laberinto, una imprenta. Una idea por máquina: un proyecto grande se dibuja como varias máquinas, no como una recargada.
2. **La unidad.** Lo que el proceso transforma, como un cuerpo pequeño que brilla, con color propio. No usar violeta: queda reservado para la alquimia.
3. **El recorrido.** Una estación por etapa, en orden. Nada flota ni se teletransporta: entre estaciones la unidad baja por su peso dentro de un caño de vidrio (el caño siempre desciende), o la lleva un mecanismo que se ve: un brazo con corredera, la barquilla de una rueda, una barca enganchada a una cadena, un montacargas, un caño neumático con su soplador.

**Cada engranaje tiene que tener sentido de ser.** No hay engranaje suelto ni de adorno: cada uno lleva el giro a algo, engrana diente con diente y se puede seguir con la vista desde la máquina de vapor hasta la pieza que mueve.

Lo que el proceso recibe de otro entra por un caño rotulado. Las piezas con nombre propio se dibujan como objetos reconocibles.

## 3. Las tres energías (regla fija)

- **Vapor: todo lo que se mueve.** Una sola máquina de vapor (caldera, volante, regulador de bolas) hace girar un árbol; de ahí salen correas, linterna y corona (para doblar el giro a 90 grados) y engranajes hasta cada mecanismo.
- **Electricidad: dispara, avisa y alumbra.** El mismo árbol mueve una dínamo; de ahí va al tablero, a las botellas de Leyden y a una bobina que tira rayos. Alimenta electroimanes (sueltan un sello, cierran un embrague, disparan una compuerta), arcos, telégrafo y lámparas.
- **Alquimia: donde la máquina piensa o juzga.** Dos tanques de químicos se funden en un reactor; la energía viaja por conductos de vidrio violeta hasta cristales con un círculo de signos, que se encienden SOLO mientras la máquina juzga o procesa.

El diseño es propio: no copiar nombres, símbolos ni diseños de series, películas o juegos. Qué pieza usa qué energía es una decisión de quien dibuja: avisarla en la entrega.

## 4. El estilo

Máquina antigua y robusta, entre el mecanismo de Anticitera y un taller del siglo XIX: madera, bronce, cobre, hierro, luces cálidas. Que no parezca de juguete.

- El galpón ya viene hecho: nave de 64 por 44 metros, ventanales de hierro, cerchas, puente grúa; el sol entra bajo por un costado y deja en el piso la sombra de los ventanales. La máquina va sobre una fundación redonda, con escalera y baranda para dar escala.
- Metales viejos, de brillo bajo. El dorado brillante y el granulado fuerte parecen purpurina. Nada con rayas de mucho contraste.
- Una lamparita por estación: se enciende cuando llega la unidad y queda tenue cuando ya pasó.
- Placas con el nombre de cada etapa, relojes de aguja, caños con bridas.
- La máquina puede ser grande: una torre de ocho metros o un laberinto de doce entran cómodos.

## 5. Cómo se construye

1. Copiar la carpeta `molde/` de esta skill a una carpeta de trabajo propia y entrar ahí.
2. Instalar la librería, una sola vez: `npm i three@0.147.0`.
3. Leer ENTERO `ejemplo.js`: es una máquina chica que usa cada módulo una vez y está comentada paso a paso. Leer `references/modulos.md` para las funciones disponibles.
4. Crear `<clave>.js` con la máquina nueva (misma estructura que `ejemplo.js`) y agregar su entrada en `maquinas.json`: `title`, `name`, `sub`, `etapas`, `start` (texto antes de empezar), `unit` (colores de la unidad), `dur` (segundos del recorrido), `views` y `note` (pocas oraciones, en llano, que cuenten el recorrido y digan qué falta dibujar).
5. Armar la página: `node armar.mjs <clave>`. Sale `<clave>.html`, con todo adentro.

No tocar los módulos comunes salvo para corregir un error; lo propio de cada máquina va en su archivo.

Reglas que costaron errores:

- Todo el código comparte un solo ámbito: no repetir nombres de variables que ya use el molde (`p`, `target`, `clock`, `curve`, `pts`, `crystal`, `thread`, `frame`, `label`, `step`, `TH`, `S0` y los de `references/modulos.md`). Comprobarlo sin abrir la página: `new vm.Script(código)` en Node sobre el último bloque `<script>`.
- La cinemática es función pura del avance: el ángulo maestro es `TH = p · REVS · 2π`. Así los botones de etapa pueden saltar y todo queda en su lugar. Nada de sumar ángulos cuadro a cuadro.
- Si un mecanismo lleva a la unidad (una rueda, un brazo), definir `revsFor` para que las vueltas del vapor coincidan con el paso de la unidad, como en `ejemplo.js`.
- Las esperas (`dwell`, cuarto argumento de `push`) son el tiempo en que una estación trabaja: ahí cae el sello, se abre la compuerta o juzga el cristal.
- Lo que se mueve va dentro del grupo de un eje (`Shaft().g`) o de un grupo `DG()`; lo quieto se une solo en pocas mallas al final.
- Colores de materiales sin luz, en lineal con `C(0x...)`.
- Los caños de vidrio se generan solos donde el camino lleva la marca de caño: dejar SIN marca los puntos pegados a cada estación, para que el caño no la atraviese.
- Entre estaciones, cuidar que el punto de llegada quede más bajo que el de salida.

## 6. Comprobar antes de entregar

- Correr `node probar.mjs <clave>.html capturas` (necesita Chrome o Chromium; si no lo encuentra, indicar la ruta en `CHROME_PATH`). Recorre todo el camino buscando errores y saca cinco capturas. Puede tardar varios minutos: correrlo con un límite de tiempo largo o en segundo plano. Con `--rapido` hace el recorrido y una sola captura.
- MIRAR las capturas: que cada estación se entienda, que nada atraviese nada, que la unidad esté donde el mecanismo dice.
- Para un detalle, mover la cámara a mano desde un script: `window.__m.go(p)`, `window.__m.camera.position.set(...)`, `window.__m.controls.target.set(...)`.
- En el entorno de trabajo corre a un cuadro por segundo: la fluidez y el movimiento corrido NO se pueden comprobar ahí. Decirlo en la entrega: eso lo mira la persona en su computadora. El botón «Calidad: liviana» es para placas modestas.

## 7. Publicar

- Si la sesión tiene una herramienta de artefactos, publicar el HTML como artefacto con título «NOMBRE · apodo». Si no, entregar el archivo `.html`.
- Para corregir una máquina ya publicada, republicar sobre el mismo artefacto, nunca uno nuevo.
- La página no lleva código de terceros fuera de three.js, ni carga nada de afuera, ni tiene sonido.

## 8. Entrega

Una tabla corta: máquina, qué objeto es, cuál es la unidad y el recorrido. Después, en llano:

- qué mueve cada energía en esa máquina;
- de qué fuente salieron las etapas y qué es lectura propia (orden entre piezas, reparto de energías, nombres inventados);
- qué se comprobó (capturas, recorrido sin errores) y qué no (fluidez, movimiento corrido);
- qué quedó a medias respecto de lo pedido.
