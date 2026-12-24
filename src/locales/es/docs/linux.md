# Versión preliminar para Linux

Arke también funciona en Linux, con X11 y Wayland, en x86_64 y ARM64. Por ahora sale con las versiones candidatas (RC), y debería ser estable a partir de la 1.1. Las pestañas, la vista dividida, las vistas previas, la búsqueda, los archivos comprimidos y las ubicaciones remotas funcionan igual que en Windows. [Aquí está la lista de lo que falta](https://github.com/Koimsurai/Arke/issues/65).

## Instalar

Este comando lo instala en su carpeta personal, sin root, y desde entonces Arke se actualiza solo:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh
```

Si se dañó algún archivo, o si no quiere esperar a una actualización, ejecute otra vez la misma línea.

## Instalar con el gestor de paquetes

Si prefiere dejarlo en manos de apt, dnf, zypper o pacman, use esta línea. Agrega con sudo el repositorio firmado de Arke, y Arke se actualiza con el resto del sistema:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --package
```

Con Nix:

```
nix profile install github:Koimsurai/arke-packages
```

En [arke-packages](https://github.com/Koimsurai/arke-packages) (en inglés) se explica cómo configurarlo en NixOS y cómo agregar el repositorio a mano.

> [!WARNING]
> Todavía no he publicado Arke en AUR ni en Flathub. Si encuentra ahora un `arke` o un `arke-bin` en AUR, no es mío.

## Distribuciones

| Distribución | Versión |
| --- | --- |
| Ubuntu | 22.04 o posterior |
| Linux Mint | 21 o posterior |
| Debian | 12 o posterior |
| AlmaLinux, Rocky Linux | 9 |
| Fedora, openSUSE Tumbleweed, NixOS | Actual |
| Arch, CachyOS, EndeavourOS | Actual |

Las demás también suelen funcionar, siempre que tengan glibc 2.34 o posterior. He probado los escritorios GNOME, KDE Plasma, COSMIC e Hyprland.

## Los vídeos no se reproducen en la vista previa

Para reproducirlos hace falta GStreamer. Sin él solo se ve una imagen fija. Instale GStreamer con sus complementos good y libav, y se reproducirán.

## Sigue la versión anterior después de actualizar

Arke sigue ejecutándose en segundo plano cuando cierra sus ventanas, así que esa es la copia anterior. Ciérrela del todo y vuelva a abrir Arke:

```
arke --quit
```

## Quitar Arke

Si lo instaló de la primera forma, esto lo quita y conserva su configuración:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --uninstall
```

Si lo instaló el gestor de paquetes, quite desde ahí el paquete `arke`.

## Si algo falla

Abra una [incidencia](https://github.com/Koimsurai/Arke/issues) desde Configuración › Acerca de y actualizaciones › «Informar de un problema», que ya incluye los datos de su sistema. Si Arke no se abre, adjunte el registro que está en `~/.local/state/arke/arke.log`.
