# Préversion pour Linux

Arke fonctionne aussi sous Linux, avec X11 et Wayland, en x86_64 et ARM64. Pour l'instant, il paraît avec les versions candidates (RC), et il devrait devenir stable avec la version 1.1. Les onglets, l'affichage divisé, les aperçus, la recherche, les archives et les emplacements distants marchent comme sous Windows. [Ce qui n'est pas encore terminé est listé ici](https://github.com/Koimsurai/Arke/issues/65).

## Installer

Cette commande l'installe dans votre dossier personnel, sans root, et Arke se met ensuite à jour tout seul :

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh
```

Si un fichier est endommagé, ou si vous ne voulez pas attendre une mise à jour, relancez la même ligne.

## Installer avec votre gestionnaire de paquets

Si vous préférez laisser faire apt, dnf, zypper ou pacman, utilisez cette ligne. Elle ajoute le dépôt signé d'Arke avec sudo, et Arke est mis à jour avec le reste du système :

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --package
```

Avec Nix :

```
nix profile install github:Koimsurai/arke-packages
```

La configuration sous NixOS et l'ajout du dépôt à la main sont expliqués dans [arke-packages](https://github.com/Koimsurai/arke-packages) (en anglais).

> [!WARNING]
> Je n'ai pas encore mis Arke sur l'AUR ni sur Flathub. Si vous y trouvez en ce moment un `arke` ou un `arke-bin`, il n'est pas de moi.

## Distributions

| Distribution | Version |
| --- | --- |
| Ubuntu | 22.04 ou ultérieure |
| Linux Mint | 21 ou ultérieure |
| Debian | 12 ou ultérieure |
| AlmaLinux, Rocky Linux | 9 |
| Fedora, openSUSE Tumbleweed, NixOS | Actuelle |
| Arch, CachyOS, EndeavourOS | Actuelle |

Les autres marchent en général aussi, à condition d'avoir glibc 2.34 ou une version ultérieure. J'ai testé les bureaux GNOME, KDE Plasma, COSMIC et Hyprland.

## Les vidéos ne se lisent pas dans l'aperçu

Il faut GStreamer pour les lire. Sans lui, vous ne voyez qu'une image fixe. Installez GStreamer avec ses plugins good et libav, et elles se liront.

## Toujours l'ancienne version après une mise à jour

Arke continue de s'exécuter en arrière-plan après la fermeture de ses fenêtres : c'est donc l'ancienne copie que vous voyez. Quittez-la, puis rouvrez Arke :

```
arke --quit
```

## Supprimer Arke

Si vous l'avez installé de la première façon, cette commande le supprime et conserve vos paramètres :

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --uninstall
```

Si c'est votre gestionnaire de paquets qui l'a installé, supprimez-y le paquet `arke`.

## En cas de problème

Ouvrez un [ticket](https://github.com/Koimsurai/Arke/issues) depuis Paramètres › À propos et mises à jour › « Signaler un problème », qui décrit votre système à votre place. Si Arke ne s'ouvre pas, joignez le journal, qui se trouve dans `~/.local/state/arke/arke.log`.
