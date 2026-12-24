# Actualizar y quitar

Más o menos una vez por hora, Arke mira en GitHub si hay una versión nueva. Si la hay, la descarga en segundo plano y la pone en marcha la próxima vez que reinicie Arke. En el [registro de cambios](/changelog) está lo nuevo de cada versión.

## Cuándo no se actualiza

Arke no se actualiza mientras está copiando algo, y tampoco descarga nada con una conexión de uso medido, como la que comparte un teléfono.

Si no quiere ninguna actualización automática, desactívelas en Configuración › Acerca de y actualizaciones.

## Si el antivirus bloquea Arke

Sin firma, cada versión nueva parece un archivo completamente desconocido, y algunos antivirus primero bloquean y luego preguntan. Si una actualización se queda bloqueada a medias, Arke vuelve a la versión que tenía y le avisa. Permita `arke.exe` en su antivirus y actualice de nuevo.

## Quitar Arke

Use «Quitar Arke de este equipo» en Configuración › Acerca de y actualizaciones. Primero le muestra qué se va a eliminar. Después, las carpetas vuelven a abrirse en el Explorador de archivos, y desaparecen el servicio, los accesos directos, las contraseñas guardadas y todos los datos. Si cree que puede volver, marque «Conservar mi configuración».

Si lo instaló con Scoop, ejecute esto al final:

```
scoop uninstall arke
```
