# Update and remove

About once an hour, Arke checks GitHub for a new version. If there is one, it downloads it in the background and switches over the next time you restart Arke. The [changelog](/changelog) says what is new in each version.

## When it doesn't update

Arke won't update while you are copying something, and it won't download on a metered connection such as a phone hotspot.

If you don't want automatic updates at all, turn them off in Settings › About and updates.

## When your antivirus blocks Arke

Without a signature, every new version looks like a completely unknown file, and some antivirus programs block first and ask later. If an update gets blocked halfway, Arke goes back to the version you had and tells you. Allow `arke.exe` in your antivirus and update again.

## Remove Arke

Use “Remove Arke from this PC” in Settings › About and updates. It shows you what will be deleted first. After that, folders open in File Explorer again, and the service, the shortcuts, saved passwords and all data are gone. If you may come back, tick “Keep my settings”.

If you installed it with Scoop, run this at the end:

```
scoop uninstall arke
```
