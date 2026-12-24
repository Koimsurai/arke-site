# Make Arke the default

Turn on “Open folders in Arke” in Settings › Integration. Folders that other programs open will then come up in Arke, including “Show in folder” in your browser. If you want File Explorer back one day, turn it off and everything is as it was.

## Open Arke with Win+E too

That is a separate switch right below, “Win+E and the File Explorer icon open Arke too”, and you have to turn it on yourself.

If File Explorer still comes up, it's most likely a change in Windows. Since late 2026, some PCs send Win+E straight to File Explorer without asking which program to use. Arke can still catch it while it is running, so keep Settings › General › “Keep running after closing windows” on. The File Explorer icon on the taskbar is out of reach, though. Unpin it and pin Arke instead.

## File Explorer flashes when I open a folder on the desktop

The desktop is actually part of File Explorer. On some PCs it opens folders by itself, so Arke has to wait for the window to appear before it can take over and close it, and you see it for a moment. Folders opened from anywhere else don't do this. I'm tracking it in [#1862](https://github.com/Koimsurai/Arke/issues/1862).

## With QTTabBar, some folders don't open in Arke

QTTabBar turns new File Explorer windows into tabs, so Arke never sees a new window it could take over. The two features work against each other and you have to pick one: turn off QTTabBar's option to open new windows as tabs, or turn off “Open folders in Arke”.

## Why other programs' Open and Save windows stay the same

Those windows run inside the other program. To replace them, a part of Arke would have to go into every program on your PC. If anything went wrong, it would be your browser or Word that breaks, and you'd never know Arke was to blame. I have spent a lot of time on this. What I found, and what I think of it so far, is in [this discussion](https://github.com/Koimsurai/Arke/discussions/1288).

## I deleted the exe and now folders won't open

If “Open folders in Arke” was on when you deleted the file, Windows keeps looking for an Arke that isn't there. Download it again (the portable version will do) and run this in a terminal:

```
arke --restore-explorer
```

Folders open in File Explorer again, and you can delete that copy of Arke afterwards.
