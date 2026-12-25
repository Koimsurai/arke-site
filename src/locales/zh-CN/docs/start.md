# 安装

Arke 可以在 Windows 11 和 Windows 10（1809 以后的版本）上用。免费，也不用注册账号。用 Linux 的话，另外有[预览版](/docs/linux)。

## 下载哪一个

| 电脑 | 安装版 | 便携版 |
| --- | --- | --- |
| 一般的电脑 | [arke-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-setup.exe) | [arke.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke.exe) |
| 骁龙这类 ARM 处理器的笔记本 | [arke-arm64-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64-setup.exe) | [arke-arm64.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64.exe) |

通常下载安装版就好，装给自己用不需要管理员权限。只是想试试看，或者想放在 U 盘里带着走，可以改用便携版，它就是一个 exe，放在哪里都能打开。两种功能完全一样，也都会自动更新。

## 用 Scoop 安装

习惯用 [Scoop](https://scoop.sh) 的人可以这样装：

```
scoop bucket add arke https://github.com/Koimsurai/scoop-bucket
scoop install arke/arke
```

## Windows 弹出警告怎么办

Arke 还没有代码签名，所以第一次打开的时候 SmartScreen 很可能会弹出来。点“更多信息”，再点“仍要运行”就能打开。

> [!WARNING]
> 点之前请先确认文件是从这个网站、GitHub 或 Scoop 下载的。之前有人[做了假的 Arke 网站，下载的文件里带有木马](https://github.com/Koimsurai/Arke/issues/1034)，那几个已经下架，但之后还是可能有新的。真的 Arke 第一次打开时不会向你要管理员权限，看到它要就不要点。

每一版的 SHA-256 都附在[发布页面](https://github.com/Koimsurai/Arke/releases/latest)上，可以自己核对。

## 第一次打开

欢迎页会先问你之前用哪一个文件管理器，然后照那边的习惯帮你设好，比如单击还是双击打开、文件夹要不要排在文件前面。选错也没关系，这些全都能在设置里再改。

同一页还可以选外观，还有其他程序打开文件夹时要不要用 Arke 打开。想先留着文件资源管理器也行，之后要换再看[设为默认的文件管理器](/docs/default)。
