# What Arke changes on your PC

Many people worry that a new file manager will mess with their system, so here is everything Arke touches. It does nothing for a feature you haven't turned on.

## Where the files are

Settings, favorites, workspaces and tags are in `%APPDATA%\Arke`. The search index, the log and downloaded updates are larger and don't need a backup, so they are kept apart in `%LOCALAPPDATA%\Arke`.

If you tag a file, its tags are also written next to its contents, in a place that programs don't normally show. That way they are still there when another program moves the file. The contents and the date modified stay as they were.

Passwords for SFTP, WebDAV and FTP are never written to a file. They are only saved if you tick “Remember”, and then in Windows' own Credential Manager.

## Which features change Windows

| Feature | What changes |
| --- | --- |
| Start when I sign in to Windows | A shortcut in the Startup folder |
| Show Arke in the Start menu | A shortcut in the Start menu |
| The installer | An entry in Windows Settings › Apps. It only needs administrator rights to install for all users |
| Live updates (background service) | A service named `ArkeIndex`. It reads file names and the change journal, never what is in your files |
| Open folders in Arke | How folders are opened in your account. The old values are backed up first |

The last one also asks for administrator rights once more, so that programs with higher rights of their own, such as Task Manager, can open folders in Arke too. If you choose No, everything else still works, and only those few programs keep using File Explorer.

If you want to see every single registry key, there is a [full list](https://github.com/Koimsurai/Arke/blob/main/docs/system-changes.md).

## When it goes online

Only to check for updates and to download them. Both go to GitHub, and you can turn them off. Apart from that, Arke only connects when you open a network share, SFTP, WebDAV or FTP yourself.

There is no telemetry, so I don't know how you use Arke. When something breaks, I really do need you to tell me.

This website does count its visits, without cookies, and tells me when a page breaks. Both stay on my own server.

## Put everything back

If you don't want Arke any more, it can undo all of the above. Only the tags you gave your files stay with them. [Update and remove](/docs/update#Remove-Arke) shows how.
