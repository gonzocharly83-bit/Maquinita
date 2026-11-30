# Maquinita 3D

Dibuja cualquier programa, proyecto o proceso como una máquina steampunk en tres dimensiones, dentro de un galpón industrial antiguo. Una unidad luminosa recorre las etapas del proceso, movida por tres energías: el vapor mueve, la electricidad dispara y alumbra, y la alquimia es donde la máquina piensa.

## Cómo se usa

Escribir `/maquinita` y qué se quiere dibujar, por ejemplo: «/maquinita el proceso de alta de un cliente, según este documento». Hace falta una fuente de donde leer las etapas: un documento, un repositorio o un dictado.

El resultado es una página web autosuficiente que se gira, se desplaza y se aleja con el mouse, con botones de arranque, parada, etapas y vistas.

## Qué trae

- La skill `maquinita`, con el método paso a paso.
- El molde completo: el galpón, la sala de vapor, la planta eléctrica, la planta alquímica, la cinemática de ejes, correas y engranajes, y una máquina de muestra comentada.
- Un script que arma la página y otro que la prueba y le saca capturas.

## Qué necesita

- Una sesión que pueda ejecutar código (Node 22 o más nuevo) e instalar `three@0.147.0` con npm.
- Chrome o Chromium para las pruebas.
- Tiempo: cada máquina lleva entre media hora y más de una hora de trabajo.

## Qué ejecuta y qué no

- Instala la librería `three` en su versión exacta 0.147.0 desde npm, dentro de la carpeta de trabajo.
- Corre dos scripts de Node que vienen en el plugin: `armar.mjs`, que junta los módulos en una sola página HTML, y `probar.mjs`, que abre esa página en un Chrome local sin cabeza para recorrerla y sacarle capturas.
- No envía datos a ningún servicio, no lee credenciales y no modifica nada fuera de la carpeta de trabajo.
- La página que produce no carga nada de afuera y no tiene sonido.

## Autor

Charly Gonzo.
