# Wersja zapoznawcza na Linuksa

Arke działa też w Linuksie, w X11 i Wayland, na x86_64 i ARM64. Na razie wychodzi razem z wersjami kandydującymi (RC), a stabilny powinien być od wersji 1.1. Karty, widok podzielony, podgląd, wyszukiwanie, archiwa i zdalne lokalizacje działają tak jak w Windows. [Tu jest lista rzeczy, które nie są jeszcze gotowe](https://github.com/Koimsurai/Arke/issues/65).

## Instalacja

To polecenie instaluje Arke w katalogu domowym, bez uprawnień roota. Potem Arke aktualizuje się sam:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh
```

Jeśli jakiś plik się uszkodził albo nie chcesz czekać na aktualizację, uruchom to samo jeszcze raz.

## Instalacja przez menedżer pakietów

Jeśli wolisz zostawić to apt, dnf, zypper lub pacman, użyj tego polecenia. Dodaje ono przez sudo podpisane repozytorium Arke, a Arke aktualizuje się razem z resztą systemu:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --package
```

Z Nix:

```
nix profile install github:Koimsurai/arke-packages
```

Konfigurację w NixOS i ręczne dodawanie repozytorium opisuje [arke-packages](https://github.com/Koimsurai/arke-packages).

> [!WARNING]
> Arke nie ma jeszcze w AUR ani na Flathubie. Jeśli znajdziesz teraz w AUR `arke` albo `arke-bin`, to nie jest mój pakiet.

## Dystrybucje

| Dystrybucja | Wersja |
| --- | --- |
| Ubuntu | 22.04 lub nowsza |
| Linux Mint | 21 lub nowsza |
| Debian | 12 lub nowsza |
| AlmaLinux, Rocky Linux | 9 |
| Fedora, openSUSE Tumbleweed, NixOS | Bieżąca |
| Arch, CachyOS, EndeavourOS | Bieżąca |

Inne zwykle też działają, o ile mają glibc 2.34 lub nowsze. Sprawdzone środowiska to GNOME, KDE Plasma, COSMIC i Hyprland.

## Filmy nie odtwarzają się w podglądzie

Do odtwarzania potrzebny jest GStreamer. Bez niego widać tylko nieruchomy obraz. Zainstaluj GStreamer z wtyczkami good i libav, a filmy ruszą.

## Po aktualizacji nadal jest stara wersja

Po zamknięciu okien Arke działa dalej w tle, więc to wciąż ta stara kopia. Zakończ ją i otwórz Arke ponownie:

```
arke --quit
```

## Usuwanie Arke

Po instalacji pierwszym sposobem to polecenie usunie Arke i zachowa twoje ustawienia:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --uninstall
```

Jeśli instalował go menedżer pakietów, usuń w nim pakiet `arke`.

## Jeśli coś pójdzie nie tak

Otwórz [zgłoszenie](https://github.com/Koimsurai/Arke/issues) przez Ustawienia › Informacje i aktualizacje › „Zgłoś problem”, wtedy dane o systemie uzupełnią się same. Jeśli Arke się nie otwiera, dołącz dziennik z `~/.local/state/arke/arke.log`.
