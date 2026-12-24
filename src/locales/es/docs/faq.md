# Preguntas frecuentes

Estas son las que más me hacen en GitHub. Si la suya no está, pregunte en [Discussions](https://github.com/Koimsurai/Arke/discussions). Si algo falla, lo más rápido es Configuración › Acerca de y actualizaciones › «Informar de un problema»: rellena la versión y el registro, oculta los nombres de su cuenta, su equipo y sus archivos, y usted lo ve todo antes de enviarlo.

## ¿Arke cuesta algo?

No. No hay versión de pago, todas las funciones son para todos, y no hay anuncios ni cuentas. Si le gustaría apoyarlo, [aquí se explica cómo](/docs/project#Apoyar-a-Arke).

## ¿Puedo usarlo en el trabajo?

Sí. No tiene que pagar ni pedirme permiso. La AGPL trata de modificar Arke y luego distribuirlo, o de ofrecer su versión modificada como servicio en red. Solo en esos casos tiene que publicar su código fuente. Usarlo sin más no tiene ninguna restricción.

## ¿Me va a estropear algo en el equipo?

Arke no toca nada de Windows por una función que usted no haya activado. Lo que cambia cada una está en [Qué cambia Arke en su equipo](/docs/system), y si ya no quiere Arke, puede [quitarlo por completo](/docs/update#Quitar-Arke).

## ¿Por qué me avisa Windows o el antivirus?

Arke todavía no tiene firma de código, así que SmartScreen y los antivirus nunca han visto los archivos de una versión nueva. En la [página de la versión](https://github.com/Koimsurai/Arke/releases/latest) están el SHA-256 y el análisis de VirusTotal de cada archivo.

Si quiere estar seguro, la CLI de GitHub le dice si un archivo se compiló de verdad en mi repositorio:

```
gh attestation verify arke-setup.exe -R Koimsurai/Arke
```

## ¿Cómo sé que he descargado el Arke auténtico?

Solo publico la versión para Windows en GitHub y en Scoop, con una réplica en SourceForge. La versión para Linux está en GitHub y en los repositorios de [arke-packages](https://github.com/Koimsurai/arke-packages). Nada de lo que haya en otros sitios es mío. En `arke-explorer.com` y `github.com/arke-file-explorer`, por ejemplo, se descubrió que [distribuían troyanos](https://github.com/Koimsurai/Arke/issues/1034).

## Win+E abre mi carpeta de usuario en lugar de las unidades

Elija Inicio en Configuración › Pestañas y ventanas › «Las ventanas nuevas abren en». Ahí están sus unidades y sus favoritos.

## Algunos elementos del menú contextual tardan mucho

Esos los agregan otros programas, y Arke tiene que esperar a que respondan. TortoiseSVN o una unidad en la nube pueden tardar varios segundos. Arke muestra enseguida los elementos que vio la última vez, para que pueda hacer clic en ellos sin esperar. Si alguno agota el tiempo de espera siempre, le agradezco que me informe.

## ¿Se pueden ver los resultados de búsqueda como iconos?

Todavía no. Los resultados de las subcarpetas y de todo el equipo solo tienen la vista Detalles. El seguimiento de los iconos y la vista Fotos está en [#1211](https://github.com/Koimsurai/Arke/issues/1211).

## No puedo copiar archivos a mi teléfono

Desbloquee el teléfono Android después de conectarlo y elija «Transferencia de archivos» en la notificación de USB. Los iPhone y la mayoría de las cámaras solo permiten que un equipo lea archivos, nunca que los escriba. En el Explorador de archivos pasa lo mismo.

## Arke no se abre

Adjunte el registro a su incidencia. Sin él me cuesta mucho averiguar la causa. Está en `%LOCALAPPDATA%\Arke\arke.log` en Windows y en `~/.local/state/arke/arke.log` en Linux.

## ¿Habrá una versión para Linux o Mac?

Para Linux ya hay una [versión preliminar](/docs/linux).

La de Mac la haré con toda seguridad, y en una primera prueba Arke ya funcionó allí. Solo me falta un Mac para probarla, así que no puedo decir cuándo saldrá. Publicaré las novedades en [#1314](https://github.com/Koimsurai/Arke/discussions/1314).
