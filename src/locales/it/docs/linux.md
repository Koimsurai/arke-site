# Anteprima per Linux

Arke funziona anche su Linux, con X11 e Wayland, x86_64 e ARM64. Per ora esce insieme alle versioni candidate (RC), e dovrebbe diventare stabile con la versione 1.1. Schede, visualizzazione divisa, anteprime, ricerca, archivi e posizioni remote funzionano come su Windows. [Quello che manca ancora è elencato qui](https://github.com/Koimsurai/Arke/issues/65).

## Installare

Questo comando lo mette nella tua cartella home, senza root, e da lì in poi Arke si aggiorna da solo:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh
```

Se un file si è danneggiato, o se non vuoi aspettare un aggiornamento, esegui di nuovo la stessa riga.

## Installare con il gestore di pacchetti

Se preferisci lasciar fare ad apt, dnf, zypper o pacman, usa questa riga. Aggiunge con sudo il repository firmato di Arke, che poi si aggiorna insieme al resto del sistema:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --package
```

Con Nix:

```
nix profile install github:Koimsurai/arke-packages
```

Come configurarlo su NixOS e come aggiungere il repository a mano è spiegato in [arke-packages](https://github.com/Koimsurai/arke-packages) (in inglese).

> [!WARNING]
> Non ho ancora messo Arke su AUR né su Flathub. Se adesso su AUR trovi un `arke` o un `arke-bin`, non è mio.

## Distribuzioni

| Distribuzione | Versione |
| --- | --- |
| Ubuntu | 22.04 o successiva |
| Linux Mint | 21 o successiva |
| Debian | 12 o successiva |
| AlmaLinux, Rocky Linux | 9 |
| Fedora, openSUSE Tumbleweed, NixOS | Attuale |
| Arch, CachyOS, EndeavourOS | Attuale |

Di solito funzionano anche le altre, purché abbiano glibc 2.34 o successiva. Ho provato gli ambienti desktop GNOME, KDE Plasma, COSMIC e Hyprland.

## I video non partono nell’anteprima

Per riprodurli serve GStreamer. Senza, vedi solo un’immagine ferma. Installa GStreamer con i plugin good e libav, e i video partono.

## Ancora la vecchia versione dopo un aggiornamento

Arke resta in esecuzione in background anche dopo che hai chiuso le finestre, quindi quella che vedi è la copia vecchia. Chiudila del tutto e poi riapri Arke:

```
arke --quit
```

## Rimuovere Arke

Se l’hai installato nel primo modo, questo comando lo rimuove e mantiene le tue impostazioni:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --uninstall
```

Se l’hai installato con il gestore di pacchetti, rimuovi da lì il pacchetto `arke`.

## Se qualcosa va storto

Apri una [issue](https://github.com/Koimsurai/Arke/issues) da Impostazioni › Informazioni e aggiornamenti › “Segnala un problema”, che compila per te i dati del sistema. Se Arke non si apre, allega il log che si trova in `~/.local/state/arke/arke.log`.
