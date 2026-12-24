# Linux preview

Arke runs on Linux too, on X11 and Wayland, x86_64 and ARM64. For now it comes with the release candidates, and it should become stable with version 1.1. Tabs, split view, previews, search, archives and remote places work as they do on Windows. [What isn't finished yet is listed here](https://github.com/Koimsurai/Arke/issues/65).

## Install

This puts it in your home directory without root, and Arke updates itself from then on:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh
```

If a file got damaged, or you don't want to wait for an update, run the same line again.

## Install with your package manager

If you'd rather leave it to apt, dnf, zypper or pacman, use this line. It adds Arke's signed repository with sudo, and Arke is updated with the rest of your system:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --package
```

With Nix:

```
nix profile install github:Koimsurai/arke-packages
```

How to set it up on NixOS, and how to add the repository by hand, is in [arke-packages](https://github.com/Koimsurai/arke-packages).

> [!WARNING]
> I haven't put Arke on the AUR or Flathub yet. An `arke` or `arke-bin` you find on the AUR now isn't mine.

## Distributions

| Distribution | Version |
| --- | --- |
| Ubuntu | 22.04 or later |
| Linux Mint | 21 or later |
| Debian | 12 or later |
| AlmaLinux, Rocky Linux | 9 |
| Fedora, openSUSE Tumbleweed, NixOS | Current |
| Arch, CachyOS, EndeavourOS | Current |

Others usually work too, as long as they have glibc 2.34 or later. I have tested the GNOME, KDE Plasma, COSMIC and Hyprland desktops.

## Videos don't play in a preview

Playing them needs GStreamer. Without it you only see a still picture. Install GStreamer with its good and libav plugins, and they play.

## Still the old version after an update

Arke keeps running in the background after you close its windows, so that is the old copy. Quit it, then open Arke again:

```
arke --quit
```

## Remove Arke

If you installed it the first way, this removes it and keeps your settings:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --uninstall
```

If your package manager installed it, remove the package `arke` there.

## If something goes wrong

Open an [issue](https://github.com/Koimsurai/Arke/issues) from Settings › About and updates › “Report a problem”, which fills in your system for you. If Arke won't open, please attach the log at `~/.local/state/arke/arke.log`.
