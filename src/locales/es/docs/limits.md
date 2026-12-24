# Lo que Arke no hará

Digo que no muchas veces. A mucha gente le gusta Arke porque es sencillo, así que rechazo todo lo que lo haría más pesado o más lento. Esto es lo que más me piden y por qué decidí lo que decidí.

## Complementos

Un complemento se ejecuta dentro de Arke, así que cuando falla, parece que ha fallado Arke. Además, una vez publicada la interfaz, tendría que cuidar de no romper los complementos de otras personas con cada cambio de la arquitectura. Es demasiado para una sola persona.

Si lo que quiere es que otros programas trabajen con Arke, eso ya se puede hacer desde fuera: pueden leer la carpeta actual y los archivos seleccionados, o buscar en todo el equipo. En la [guía de integración](https://github.com/Koimsurai/Arke/blob/main/docs/integration.md) (en inglés) se explica cómo.

## Reemplazar las ventanas Abrir y Guardar de otros programas

Windows no ofrece ninguna forma limpia de hacerlo. Una parte de Arke tendría que entrar en cada programa, y eso también les resulta sospechoso a los antivirus. Si alguna vez lo hago, será una opción desactivada de forma predeterminada. Los detalles están en [esta discusión](https://github.com/Koimsurai/Arke/discussions/1288).

## Ejecutarse como administrador

Un administrador de archivos está abierto todo el día, y es demasiado peligroso que tenga los permisos más altos durante todo ese tiempo. Cuando algo los necesita, como un cambio en Archivos de programa, Arke los pide solo para esa acción.

## Usar el menú contextual de Windows

El menú de Windows espera a que respondan todos los programas, así que cuantos más tenga instalados, más lento es. Eso es justo lo que quiero evitar.

Los elementos de otros programas también están en Arke, en «Mostrar más opciones». Mantenga pulsada `Shift` al hacer clic con el botón derecho para verlos todos directamente, o actívelo para siempre en Configuración › Menú contextual. Si solo usa unos pocos, es más cómodo anclarlos al primer nivel.

## Excepciones para un solo programa

Si hiciera una excepción para un programa, Arke dejaría de funcionar bien cada vez que ese programa cambiara. Por eso todos usan la misma interfaz.

## Un navegador integrado

El motor de un navegador es más grande que todo Arke, necesita mucha memoria y hay que estar corrigiéndole fallos de seguridad continuamente.

## Un ajuste para cada cosa

Cada opción nueva es una cosa más que todos tienen que entender. Solo agrego una cuando las costumbres de la gente son realmente distintas y no encuentro una forma que le sirva a la mayoría.

## Pull requests, por ahora

Todavía quiero cambiar muchas cosas de la arquitectura y del diseño, así que de momento no acepto ninguna. Es probable que eso cambie hacia la 1.0. Hasta entonces, lo que más ayuda es una [incidencia](https://github.com/Koimsurai/Arke/issues) que me cuente dónde se quedó atascado. Me sirve más que una solución ya hecha.
