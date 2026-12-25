# Рання версія для Linux

Arke працює і в Linux: на X11 і Wayland, на x86_64 і ARM64. Поки що ця версія виходить разом із кандидатами на випуск (RC), а стабільною має стати у версії 1.1. Вкладки, розділене подання, перегляд, пошук, архіви й віддалені розташування працюють так само, як у Windows. [Що ще не готово, записано тут](https://github.com/Koimsurai/Arke/issues/65).

## Встановлення

Ця команда встановить Arke у вашу домашню папку без root, а далі він оновлюватиметься сам:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh
```

Якщо якийсь файл пошкоджено або не хочеться чекати на оновлення, виконайте той самий рядок ще раз.

## Встановлення через менеджер пакетів

Якщо хочете довірити це apt, dnf, zypper або pacman, скористайтеся цим рядком. Він додає через sudo підписаний репозиторій Arke, і далі Arke оновлюється разом з усією системою:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --package
```

З Nix:

```
nix profile install github:Koimsurai/arke-packages
```

Як налаштувати Arke в NixOS і як додати репозиторій вручну, написано в [arke-packages](https://github.com/Koimsurai/arke-packages) (англійською).

> [!WARNING]
> Arke поки немає ні в AUR, ні на Flathub. Якщо ви зараз знайдете в AUR `arke` або `arke-bin`, вони не мої.

## Дистрибутиви

| Дистрибутив | Версія |
| --- | --- |
| Ubuntu | 22.04 або новіша |
| Linux Mint | 21 або новіша |
| Debian | 12 або новіша |
| AlmaLinux, Rocky Linux | 9 |
| Fedora, openSUSE Tumbleweed, NixOS | Поточна |
| Arch, CachyOS, EndeavourOS | Поточна |

Інші зазвичай теж підходять, якщо в них glibc 2.34 або новіша. Перевірено в середовищах GNOME, KDE Plasma, COSMIC і Hyprland.

## Відео не відтворюється в попередньому перегляді

Для відтворення потрібен GStreamer. Без нього видно лише нерухомий кадр. Установіть GStreamer разом із плагінами good і libav, і відео запрацює.

## Після оновлення досі стара версія

Коли ви закриваєте вікна, Arke далі працює у фоні, тож це ще стара копія. Завершіть її, а потім знову відкрийте Arke:

```
arke --quit
```

## Видалення Arke

Якщо ви встановлювали першим способом, ця команда видалить Arke і збереже ваші налаштування:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --uninstall
```

Якщо його встановив менеджер пакетів, видаліть пакет `arke` там само.

## Якщо щось пішло не так

Створіть [issue](https://github.com/Koimsurai/Arke/issues) через Налаштування › Про програму й оновлення › «Повідомити про проблему»: відомості про вашу систему заповняться самі. Якщо Arke не відкривається, додайте журнал `~/.local/state/arke/arke.log`.
