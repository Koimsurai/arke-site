# 常见问题

这些是大家在 GitHub 上最常问我的。这里没有的可以到[讨论区](https://github.com/Koimsurai/Arke/discussions)问；如果是坏掉了，从“设置 › 关于与更新 › 反馈问题与建议”开 issue 最快，它会先把版本和日志填好，账号、电脑和文件的名字都会先遮掉，发出去之前你都看得到内容。

## Arke 要付钱吗

不用。没有付费版，所有功能每个人都能用，也没有广告，不用注册账号。想支持的话，[这里有写](/docs/project#支持-Arke)。

## 公司可以用吗

可以，不用付钱也不用问我。AGPL 管的是修改之后再分发，或是改完拿去做成网络服务，这两种情况才需要公开你的源代码。单纯拿来用没有任何限制。

## 会不会乱改我的电脑

你没打开的功能不会去动 Windows。每个功能会改到哪里，我都列在[会改动电脑的哪些地方](/docs/system)。不想用了，也可以[全部卸载干净](/docs/update#卸载-Arke)。

## 为什么 Windows 或杀毒软件会弹警告

Arke 还没有代码签名，每次出新版，对 SmartScreen 和杀毒软件来说都是没见过的文件。[发布页面](https://github.com/Koimsurai/Arke/releases/latest)上有每个文件的 SHA-256 和 VirusTotal 的扫描结果。

还是不放心的话，可以用 GitHub CLI 查这个文件是不是真的由我的 repo 自动构建出来的：

```
gh attestation verify arke-setup.exe -R Koimsurai/Arke
```

## 怎么知道下载到的是真的 Arke

Windows 版我只放在 GitHub 和 Scoop，SourceForge 上有镜像。Linux 版除了 GitHub，还有 [arke-packages](https://github.com/Koimsurai/arke-packages) 的软件源。其他地方的都不是我放的，像 `arke-explorer.com` 和 `github.com/arke-file-explorer` 就被发现[文件里有木马](https://github.com/Koimsurai/Arke/issues/1034)。

## 按 Win+E 打开的是用户文件夹，没看到驱动器

到“设置 › 标签页与窗口 › 新窗口打开位置”改成“主页”，驱动器和收藏都在那里。

## 右键菜单里有些项目要等很久

那些是其他程序加进来的，要等它们自己回应，TortoiseSVN 或网盘有时候会花上好几秒。Arke 会先把上次看到的项目列出来，不用等它就可以点。如果某一个每次都超时，麻烦反馈给我。

## 搜索结果可以用图标显示吗

目前还不行。子文件夹和整台电脑的搜索结果只能用详细信息视图，图标和照片视图记在 [#1211](https://github.com/Koimsurai/Arke/issues/1211)。

## 文件复制不进手机

Android 手机接上电脑之后要先解锁，再到 USB 的通知里选“文件传输”。iPhone 和大部分的相机本来就只让电脑读，不能写进去，用文件资源管理器也一样。

## Arke 打不开

请把日志文件附在 issue 里，没有它我很难查。Windows 的在 `%LOCALAPPDATA%\Arke\arke.log`，Linux 的在 `~/.local/state/arke/arke.log`。

## 会有 Linux 或 Mac 版吗

Linux 已经有[预览版](/docs/linux)可以用了。

Mac 版我一定会做，初步试过确定跑得起来，只是还没有自己的 Mac 可以测，所以没办法给时间。进度会更新在 [#1314](https://github.com/Koimsurai/Arke/discussions/1314)。
