# Linux 预览版

Arke 在 Linux 上也能用了，X11、Wayland、x86_64 和 ARM64 都可以。目前跟着候选版（RC）推出，预计到 1.1 变成正式版。标签页、分屏视图、预览、搜索、压缩包和远程位置都跟 Windows 上一样，[还没做完的部分记在这里](https://github.com/Koimsurai/Arke/issues/65)。

## 安装

下面这行会把它装在你的主目录，不需要 root，之后 Arke 会自己更新：

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh
```

文件坏掉或想马上更新的话，再运行一次同一行就好。

## 用包管理器安装

想让 apt、dnf、zypper 或 pacman 来管的话，改用这行。它会用 sudo 加入 Arke 签过名的软件源，之后就跟着系统一起更新：

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --package
```

用 Nix 的话是这行：

```
nix profile install github:Koimsurai/arke-packages
```

NixOS 的写法，还有自己手动加软件源的步骤，都在 [arke-packages](https://github.com/Koimsurai/arke-packages) 里（英文）。

> [!WARNING]
> 我还没有把 Arke 放上 AUR 和 Flathub。现在在 AUR 上看到的 `arke` 或 `arke-bin` 都不是我放的。

## 支持的发行版

| 发行版 | 版本 |
| --- | --- |
| Ubuntu | 22.04 以上 |
| Linux Mint | 21 以上 |
| Debian | 12 以上 |
| AlmaLinux、Rocky Linux | 9 |
| Fedora、openSUSE Tumbleweed、NixOS | 当前的版本 |
| Arch、CachyOS、EndeavourOS | 当前的版本 |

没列到的，只要 glibc 是 2.34 以上，通常也能运行。桌面环境我测过 GNOME、KDE Plasma、COSMIC 和 Hyprland。

## 视频不能预览

播放视频要靠 GStreamer，系统没有装的话只会看到一张画面。把 GStreamer 和它的 good、libav 插件装起来就能播了。

## 更新之后还是旧版

关掉窗口之后 Arke 还会在后台运行，所以跑的还是旧的那份。先让它退出，再重新打开：

```
arke --quit
```

## 卸载

用第一种方式装的，运行这行就会卸载，设置会留着：

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --uninstall
```

用包管理器装的，就用它来卸载 `arke` 这个包。

## 遇到问题

从“设置 › 关于与更新 › 反馈问题与建议”开 [issue](https://github.com/Koimsurai/Arke/issues)，它会先填好你的系统信息。打不开的话，请附上 `~/.local/state/arke/arke.log` 这个日志文件。
