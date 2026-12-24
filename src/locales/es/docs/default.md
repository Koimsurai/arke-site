# Abrir siempre las carpetas en Arke

Active «Abrir carpetas en Arke» en Configuración › Integración. A partir de ahí, las carpetas que abran otros programas aparecerán en Arke, también con «Mostrar en carpeta» del navegador. Si algún día quiere volver al Explorador de archivos, desactívelo y todo queda como estaba.

## Abrir Arke también con Win+E

Es otra opción, justo debajo: «Win+E y el icono del Explorador de archivos también abren Arke». Tiene que activarla aparte.

Si aun así se abre el Explorador de archivos, lo más probable es que se deba a un cambio de Windows. Desde finales de 2026, algunos equipos envían Win+E directamente al Explorador de archivos sin preguntar qué programa usar. Arke todavía puede interceptarlo mientras está en ejecución, así que deje activado Configuración › General › «Seguir en ejecución al cerrar las ventanas». Con el icono del Explorador de archivos de la barra de tareas, en cambio, no puedo hacer nada. Desánclelo y ancle Arke en su lugar.

## El Explorador de archivos aparece un instante al abrir una carpeta del escritorio

En realidad, el escritorio es parte del Explorador de archivos. En algunos equipos abre las carpetas por su cuenta, y Arke tiene que esperar a que salga la ventana para tomar el relevo y cerrarla. Por eso se ve un momento. No ocurre con las carpetas que se abren desde cualquier otro lugar. Llevo el seguimiento en [#1862](https://github.com/Koimsurai/Arke/issues/1862).

## Con QTTabBar, algunas carpetas no se abren en Arke

QTTabBar convierte en pestañas las ventanas nuevas del Explorador de archivos, así que Arke nunca llega a ver una ventana nueva de la que ocuparse. Las dos funciones chocan y hay que quedarse con una: desactive en QTTabBar la opción de abrir las ventanas nuevas como pestañas, o desactive «Abrir carpetas en Arke».

## Por qué no cambian las ventanas Abrir y Guardar de otros programas

Esas ventanas se ejecutan dentro del otro programa. Para reemplazarlas, una parte de Arke tendría que entrar en cada programa de su equipo. Si algo saliera mal, lo que fallaría sería su navegador o Word, y usted nunca sabría que la culpa es de Arke. Le he dedicado mucho tiempo a este tema. Lo que averigüé y lo que pienso por ahora está en [esta discusión](https://github.com/Koimsurai/Arke/discussions/1288).

## Eliminé el exe y ahora las carpetas no se abren

Si «Abrir carpetas en Arke» estaba activado cuando eliminó el archivo, Windows sigue buscando un Arke que ya no existe. Descárguelo otra vez (basta con la versión portable) y ejecute esto en la línea de comandos:

```
arke --restore-explorer
```

Las carpetas volverán a abrirse en el Explorador de archivos, y después puede eliminar esa copia de Arke.
