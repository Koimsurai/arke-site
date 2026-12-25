# Qué cambia Arke en su equipo

A mucha gente le preocupa que un administrador de archivos nuevo le altere el sistema, así que aquí está todo lo que toca Arke. No hace nada por una función que usted no haya activado.

## Dónde están los archivos

La configuración, los favoritos, los espacios de trabajo y las etiquetas están en `%APPDATA%\Arke`. El índice de búsqueda, el registro y las actualizaciones descargadas ocupan más y no necesitan copia de seguridad, así que se guardan aparte, en `%LOCALAPPDATA%\Arke`.

Si le pone etiquetas a un archivo, también se escriben en el propio archivo, junto a su contenido, en un lugar que los programas normalmente no muestran. Así siguen ahí cuando otro programa mueve el archivo. El contenido y la fecha de modificación no cambian.

Las contraseñas de SFTP, WebDAV y FTP nunca se escriben en un archivo. Solo se guardan si marca «Recordar», y en ese caso en el Administrador de credenciales de Windows.

## Qué funciones cambian algo en Windows

| Función | Qué cambia |
| --- | --- |
| Iniciar al iniciar sesión en Windows | Un acceso directo en la carpeta «Inicio» del menú Inicio |
| Mostrar Arke en el menú Inicio | Un acceso directo en el menú Inicio |
| El instalador | Una entrada en Configuración › Aplicaciones de Windows. Solo necesita permisos de administrador si lo instala para todos los usuarios |
| Actualizaciones en vivo (servicio en segundo plano) | Un servicio llamado `ArkeIndex`. Lee los nombres de archivo y el diario de cambios, nunca el contenido de sus archivos |
| Abrir carpetas en Arke | La forma en que se abren las carpetas en su cuenta. Antes se guarda una copia de los valores anteriores |

La última también pide permisos de administrador una vez más, para que los programas que ya tienen permisos más altos, como el Administrador de tareas, puedan abrir carpetas en Arke. Si elige «No», todo lo demás funciona igual, y solo esos pocos programas siguen usando el Explorador de archivos.

Si quiere ver una por una las claves del registro de Windows, hay una [lista completa](https://github.com/Koimsurai/Arke/blob/main/docs/system-changes.md) (en inglés).

## Cuándo se conecta a internet

Solo para buscar actualizaciones y descargarlas. Las dos cosas van a GitHub y se pueden desactivar. Aparte de eso, Arke solo se conecta cuando usted abre un recurso compartido de red, SFTP, WebDAV o FTP.

No hay telemetría, así que no sé cómo usa Arke. Cuando algo falla, de verdad necesito que me lo cuente.

Este sitio web sí cuenta sus visitas, sin cookies, y me avisa cuando una página falla. Las dos cosas se quedan en mi propio servidor.

## Dejarlo todo como estaba

Si ya no quiere Arke, él mismo puede deshacer todo lo anterior. Solo las etiquetas que les haya puesto a sus archivos se quedan en ellos. En [Actualizar y quitar](/docs/update#Quitar-Arke) se explica cómo.
