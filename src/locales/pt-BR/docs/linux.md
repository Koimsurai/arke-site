# Prévia para Linux

O Arke também roda no Linux, em X11 e Wayland, x86_64 e ARM64. Por enquanto ele sai junto com as versões candidatas (RC) e deve se tornar estável na versão 1.1. Guias, exibição dividida, visualizações, pesquisa, arquivos compactados e locais remotos funcionam como no Windows. [O que ainda não está pronto está listado aqui](https://github.com/Koimsurai/Arke/issues/65).

## Instalar

Esta linha instala o Arke na sua pasta pessoal, sem root, e daí em diante ele se atualiza sozinho:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh
```

Se um arquivo se corromper, ou se você não quiser esperar por uma atualização, execute a mesma linha de novo.

## Instalar com o gerenciador de pacotes

Se preferir deixar isso com o apt, o dnf, o zypper ou o pacman, use esta linha. Ela adiciona o repositório assinado com sudo, e o Arke passa a ser atualizado junto com o resto do sistema:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --package
```

Com o Nix:

```
nix profile install github:Koimsurai/arke-packages
```

Como configurar no NixOS, e como adicionar o repositório à mão, está em [arke-packages](https://github.com/Koimsurai/arke-packages) (em inglês).

> [!WARNING]
> Ainda não coloquei o Arke no AUR nem no Flathub. Se você encontrar um `arke` ou `arke-bin` no AUR agora, não é meu.

## Distribuições

| Distribuição | Versão |
| --- | --- |
| Ubuntu | 22.04 ou mais recente |
| Linux Mint | 21 ou mais recente |
| Debian | 12 ou mais recente |
| AlmaLinux, Rocky Linux | 9 |
| Fedora, openSUSE Tumbleweed, NixOS | Atual |
| Arch, CachyOS, EndeavourOS | Atual |

As outras em geral também funcionam, desde que tenham a glibc 2.34 ou mais recente. Testei nos ambientes GNOME, KDE Plasma, COSMIC e Hyprland.

## Os vídeos não tocam na visualização

Para isso é preciso ter o GStreamer. Sem ele, você só vê uma imagem parada. Instale o GStreamer com os plugins good e libav, e os vídeos passam a tocar.

## Continua na versão antiga depois de atualizar

O Arke continua rodando em segundo plano depois que você fecha as janelas, então o que está aberto ainda é a cópia antiga. Encerre-a e abra o Arke de novo:

```
arke --quit
```

## Remover o Arke

Se você instalou do primeiro jeito, isto remove o Arke e mantém as suas configurações:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --uninstall
```

Se ele foi instalado pelo gerenciador de pacotes, remova o pacote `arke` por lá.

## Se algo der errado

Abra uma [issue](https://github.com/Koimsurai/Arke/issues) em Configurações › Sobre e atualizações › “Relatar um problema”, que já preenche os dados do seu sistema. Se o Arke não abrir, anexe o log que fica em `~/.local/state/arke/arke.log`.
