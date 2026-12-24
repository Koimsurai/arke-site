# Предварительная версия для Linux

Arke работает и в Linux: X11 и Wayland, x86_64 и ARM64. Пока эта версия выходит вместе с кандидатами в релизы (RC), а стабильной должна стать к версии 1.1. Вкладки, две панели, просмотр, поиск, архивы и удаленные расположения работают так же, как в Windows. [Что еще не готово, перечислено здесь](https://github.com/Koimsurai/Arke/issues/65).

## Установка

Эта команда ставит Arke в домашнюю папку, без root, а дальше он обновляется сам:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh
```

Если какой-то файл повредился или не хочется ждать обновления, выполните ту же команду еще раз.

## Установка через менеджер пакетов

Если вам удобнее доверить это apt, dnf, zypper или pacman, используйте такую команду. Она через sudo добавляет подписанный репозиторий, и Arke обновляется вместе с остальной системой:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --package
```

Через Nix:

```
nix profile install github:Koimsurai/arke-packages
```

Как настроить Arke в NixOS и как добавить репозиторий вручную, написано в [arke-packages](https://github.com/Koimsurai/arke-packages) (на английском).

> [!WARNING]
> В AUR и на Flathub я Arke пока не публикую. Если вы сейчас нашли в AUR пакет `arke` или `arke-bin`, он не мой.

## Дистрибутивы

| Дистрибутив | Версия |
| --- | --- |
| Ubuntu | 22.04 или новее |
| Linux Mint | 21 или новее |
| Debian | 12 или новее |
| AlmaLinux, Rocky Linux | 9 |
| Fedora, openSUSE Tumbleweed, NixOS | Текущая |
| Arch, CachyOS, EndeavourOS | Текущая |

Другие обычно тоже подходят, если в них есть glibc 2.34 или новее. Из рабочих столов проверены GNOME, KDE Plasma, COSMIC и Hyprland.

## Видео не воспроизводится при просмотре

Для этого нужен GStreamer, без него видно только неподвижный кадр. Установите GStreamer с плагинами good и libav, и видео заработает.

## После обновления осталась старая версия

После закрытия окон Arke продолжает работать в фоне, и это все еще старая копия. Завершите ее и откройте Arke снова:

```
arke --quit
```

## Удаление Arke

Если вы ставили Arke первым способом, эта команда удалит его, но сохранит параметры:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --uninstall
```

Если его ставил менеджер пакетов, удалите пакет `arke` через него же.

## Если что-то пошло не так

Создайте [задачу](https://github.com/Koimsurai/Arke/issues) через Параметры › О программе и обновления › «Сообщить о проблеме»: сведения о системе заполнятся сами. Если Arke не открывается, приложите журнал `~/.local/state/arke/arke.log`.
