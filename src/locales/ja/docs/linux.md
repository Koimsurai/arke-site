# Linux プレビュー版

Arke は Linux でも動きます。X11 と Wayland、x86_64 と ARM64 に対応しています。今はリリース候補版（RC）と一緒に公開していて、バージョン 1.1 で安定版にする予定です。タブ、分割表示、プレビュー、検索、アーカイブ、リモートの場所は Windows と同じように使えます。[まだできていないことはここにまとめています](https://github.com/Koimsurai/Arke/issues/65)。

## インストール

次のコマンドは、root なしでホーム ディレクトリにインストールします。そのあとは Arke が自分で更新します。

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh
```

ファイルが壊れたときや、更新を待ちたくないときは、同じコマンドをもう一度実行してください。

## パッケージ マネージャーでインストールする

apt、dnf、zypper、pacman に任せたい場合は、こちらを使います。sudo で Arke の署名付きリポジトリを追加し、あとはシステムと一緒に更新されます。

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --package
```

Nix の場合は次のとおりです。

```
nix profile install github:Koimsurai/arke-packages
```

NixOS での設定方法と、リポジトリを手動で追加する方法は [arke-packages](https://github.com/Koimsurai/arke-packages)（英語）にあります。

> [!WARNING]
> AUR と Flathub には、まだ Arke を出していません。今 AUR にある `arke` や `arke-bin` は、私が公開したものではありません。

## 対応ディストリビューション

| ディストリビューション | バージョン |
| --- | --- |
| Ubuntu | 22.04 以降 |
| Linux Mint | 21 以降 |
| Debian | 12 以降 |
| AlmaLinux、Rocky Linux | 9 |
| Fedora、openSUSE Tumbleweed、NixOS | 現行版 |
| Arch、CachyOS、EndeavourOS | 現行版 |

ここにないものも、glibc 2.34 以降があればたいてい動きます。デスクトップ環境は GNOME、KDE Plasma、COSMIC、Hyprland で確認しました。

## プレビューで動画が再生されない

動画の再生には GStreamer が必要です。入っていないと、静止画が 1 枚表示されるだけです。GStreamer と、その good プラグインと libav プラグインをインストールすると再生できます。

## 更新したのに古いバージョンのまま

Arke はウィンドウを閉じてもバックグラウンドで動き続けるので、それは古いほうの Arke です。一度終了させてから、もう一度開いてください。

```
arke --quit
```

## Arke を削除する

最初の方法でインストールした場合は、次のコマンドで削除できます。設定は残ります。

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --uninstall
```

パッケージ マネージャーでインストールした場合は、そちらで `arke` パッケージを削除してください。

## うまく動かないとき

「設定 › バージョン情報と更新 › 問題を報告」から [issue](https://github.com/Koimsurai/Arke/issues) を作成してください。システムの情報は自動で入力されます。Arke が開かない場合は、`~/.local/state/arke/arke.log` にあるログを添付してください。
