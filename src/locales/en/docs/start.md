# Install

Arke runs on Windows 11 and on Windows 10, version 1809 or later. It is free and needs no account. There is also a [preview for Linux](/docs/linux).

## Which file to download

| PC | Installer | Portable |
| --- | --- | --- |
| Most PCs | [arke-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-setup.exe) | [arke.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke.exe) |
| Laptops with an ARM processor, such as Snapdragon | [arke-arm64-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64-setup.exe) | [arke-arm64.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64.exe) |

The installer is the right one for most people, and installing Arke just for yourself doesn't need administrator rights. If you only want a quick look, or want to carry it on a USB stick, take the portable version: a single exe that runs from anywhere. Both do exactly the same things, and both update themselves.

## Install with Scoop

If you use [Scoop](https://scoop.sh):

```
scoop bucket add arke https://github.com/Koimsurai/scoop-bucket
scoop install arke/arke
```

## If Windows shows a warning

Arke isn't code-signed yet, so SmartScreen will probably show up the first time. Choose “More info”, then “Run anyway”.

> [!WARNING]
> Before you do, make sure the file came from this site, GitHub or Scoop. Someone [put up fake Arke sites whose downloads carried a trojan](https://github.com/Koimsurai/Arke/issues/1034). Those are gone, but new ones may appear. The real Arke never asks for administrator rights when it first starts. If yours does, say no.

The SHA-256 of every file is on the [release page](https://github.com/Koimsurai/Arke/releases/latest), so you can check it yourself.

## The first start

The welcome page asks which file manager you used before and sets Arke up the same way: one click or two to open things, folders before files or not, and so on. If you pick the wrong one, don't worry. You can change all of it in Settings later.

On the same page you pick a look and choose whether folders from other programs open in Arke. If you keep File Explorer for now, you can still change your mind later: see [Make Arke the default](/docs/default).
