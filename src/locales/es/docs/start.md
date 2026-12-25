# Instalación

Arke funciona en Windows 11 y en Windows 10, a partir de la versión 1809. Es gratis y no hace falta crear ninguna cuenta. También hay una [versión preliminar para Linux](/docs/linux).

## Qué archivo descargar

| Equipo | Instalador | Portable |
| --- | --- | --- |
| La mayoría de los PC | [arke-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-setup.exe) | [arke.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke.exe) |
| Portátiles con procesador ARM, como Snapdragon | [arke-arm64-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64-setup.exe) | [arke-arm64.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64.exe) |

A casi todo el mundo le conviene el instalador, y para instalar Arke solo en su cuenta no necesita permisos de administrador. Si solo quiere echarle un vistazo o llevarlo en una memoria USB, descargue la versión portable: un único exe que funciona desde cualquier carpeta. Las dos hacen exactamente lo mismo y las dos se actualizan solas.

## Instalar con Scoop

Si usa [Scoop](https://scoop.sh):

```
scoop bucket add arke https://github.com/Koimsurai/scoop-bucket
scoop install arke/arke
```

## Si Windows muestra un aviso

Arke todavía no tiene firma de código, así que lo más probable es que SmartScreen aparezca la primera vez. Elija «Más información» y luego «Ejecutar de todas formas».

> [!WARNING]
> Antes de hacerlo, compruebe que el archivo viene de este sitio, de GitHub o de Scoop. Alguien [creó sitios falsos de Arke con descargas que llevaban un troyano](https://github.com/Koimsurai/Arke/issues/1034). Esos ya no están, pero pueden aparecer otros. El Arke auténtico nunca pide permisos de administrador al abrirse por primera vez. Si el suyo los pide, diga que no.

El SHA-256 de cada archivo está en la [página de la versión](https://github.com/Koimsurai/Arke/releases/latest), por si quiere comprobarlo.

## La primera vez que lo abre

La página de bienvenida le pregunta qué administrador de archivos usaba antes y deja Arke configurado de la misma manera: abrir con uno o dos clics, las carpetas antes que los archivos o no, y cosas así. Si se equivoca al elegir, no pasa nada. Todo se puede cambiar después en Configuración.

En la misma página elige el aspecto y si las carpetas que abren otros programas aparecen en Arke. Si de momento prefiere seguir con el Explorador de archivos, puede cambiar de idea más adelante: vea [Abrir siempre las carpetas en Arke](/docs/default).
