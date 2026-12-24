# Linux 預覽版

Arke 在 Linux 上也能用了，X11、Wayland、x86_64 和 ARM64 都可以。目前跟著候選版（RC）推出，預計到 1.1 變成正式版。分頁、分割檢視、預覽、搜尋、壓縮檔和遠端位置都跟 Windows 上一樣，[還沒做完的部分記在這裡](https://github.com/Koimsurai/Arke/issues/65)。

## 安裝

下面這行會把它裝在你的家目錄，不需要 root，之後 Arke 會自己更新：

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh
```

檔案壞掉或想馬上更新的話，再跑一次同一行就好。

## 用套件管理員安裝

想讓 apt、dnf、zypper 或 pacman 來管的話，改用這行。它會用 sudo 加入 Arke 簽過章的套件庫，之後就跟著系統一起更新：

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --package
```

用 Nix 的話是這行：

```
nix profile install github:Koimsurai/arke-packages
```

NixOS 的寫法，還有自己手動加套件庫的步驟，都在 [arke-packages](https://github.com/Koimsurai/arke-packages)（英文）。

> [!WARNING]
> 我還沒有把 Arke 放上 AUR 和 Flathub。現在在 AUR 上看到的 `arke` 或 `arke-bin` 都不是我放的。

## 支援的發行版

| 發行版 | 版本 |
| --- | --- |
| Ubuntu | 22.04 以上 |
| Linux Mint | 21 以上 |
| Debian | 12 以上 |
| AlmaLinux、Rocky Linux | 9 |
| Fedora、openSUSE Tumbleweed、NixOS | 目前的版本 |
| Arch、CachyOS、EndeavourOS | 目前的版本 |

沒列到的，只要 glibc 是 2.34 以上，通常也能跑。桌面環境我測過 GNOME、KDE Plasma、COSMIC 和 Hyprland。

## 影片不能預覽

播放影片要靠 GStreamer，系統沒有裝的話只會看到一張畫面。把 GStreamer 和它的 good、libav 外掛裝起來就能播了。

## 更新之後還是舊版

關掉視窗之後 Arke 還會在背景執行，所以跑的還是舊的那份。先讓它結束，再重新打開：

```
arke --quit
```

## 移除

用第一種方式裝的，跑這行就會移除，設定會留著：

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --uninstall
```

用套件管理員裝的，就用它來移除 `arke` 這個套件。

## 遇到問題

從「設定 › 關於與更新 › 回報問題」開 [issue](https://github.com/Koimsurai/Arke/issues)，它會先填好你的系統資訊。打不開的話，請附上 `~/.local/state/arke/arke.log` 這個記錄檔。
