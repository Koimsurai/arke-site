# Linux-Vorschau

Arke läuft auch unter Linux, mit X11 und Wayland, auf x86_64 und ARM64. Vorerst erscheint es mit den Release Candidates, mit Version 1.1 soll es stabil werden. Registerkarten, geteilte Ansicht, Vorschau, Suche, Archive und Netzwerkorte funktionieren wie unter Windows. [Was noch fehlt, steht hier](https://github.com/Koimsurai/Arke/issues/65).

## Installieren

Dieser Befehl installiert Arke ohne root in Ihrem Home-Verzeichnis. Danach aktualisiert es sich selbst:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh
```

Wenn eine Datei beschädigt ist oder Sie nicht auf ein Update warten wollen, führen Sie dieselbe Zeile noch einmal aus.

## Mit dem Paketmanager installieren

Wenn sich lieber apt, dnf, zypper oder pacman darum kümmern soll, nehmen Sie diese Zeile. Sie fügt mit sudo das signierte Repository von Arke hinzu, und Arke wird dann zusammen mit dem übrigen System aktualisiert:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --package
```

Mit Nix:

```
nix profile install github:Koimsurai/arke-packages
```

Wie Sie es unter NixOS einrichten und wie Sie das Repository von Hand hinzufügen, steht in [arke-packages](https://github.com/Koimsurai/arke-packages) (auf Englisch).

> [!WARNING]
> Im AUR und auf Flathub habe ich Arke noch nicht veröffentlicht. Ein `arke` oder `arke-bin`, das Sie jetzt im AUR finden, ist nicht von mir.

## Distributionen

| Distribution | Version |
| --- | --- |
| Ubuntu | ab 22.04 |
| Linux Mint | ab 21 |
| Debian | ab 12 |
| AlmaLinux, Rocky Linux | 9 |
| Fedora, openSUSE Tumbleweed, NixOS | aktuell |
| Arch, CachyOS, EndeavourOS | aktuell |

Andere funktionieren meistens auch, wenn sie glibc ab Version 2.34 haben. Bei den Desktops habe ich GNOME, KDE Plasma, COSMIC und Hyprland getestet.

## Videos laufen in der Vorschau nicht

Zum Abspielen braucht Arke GStreamer. Ohne GStreamer sehen Sie nur ein Standbild. Installieren Sie es mit den Plugins good und libav, dann laufen die Videos.

## Nach einem Update noch die alte Version

Arke läuft im Hintergrund weiter, wenn Sie seine Fenster schließen. Es ist also noch die alte Version, die da läuft. Beenden Sie sie und öffnen Sie Arke dann neu:

```
arke --quit
```

## Arke entfernen

Wenn Sie es auf dem ersten Weg installiert haben, entfernt dieser Befehl Arke und behält Ihre Einstellungen:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --uninstall
```

Hat Ihr Paketmanager es installiert, entfernen Sie dort das Paket `arke`.

## Wenn etwas nicht klappt

Öffnen Sie ein [Issue](https://github.com/Koimsurai/Arke/issues) über Einstellungen › Info und Updates › „Problem melden“. Die Angaben zu Ihrem System sind dann schon ausgefüllt. Wenn sich Arke nicht öffnen lässt, hängen Sie bitte das Protokoll unter `~/.local/state/arke/arke.log` an.
