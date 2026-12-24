# Common questions

These are the ones I get most often on GitHub. If yours isn't here, ask in [Discussions](https://github.com/Koimsurai/Arke/discussions). If something is broken, the quickest way is Settings › About and updates › “Report a problem”: it fills in the version and the log for you, hides the names of your account, PC and files, and you see everything before it is sent.

## Does Arke cost anything?

No. There is no paid version, everyone gets every feature, and there are no ads and no accounts. If you'd like to support it, [this is how](/docs/project#Support-Arke).

## Can I use it at work?

Yes. You don't have to pay, or ask me. The AGPL is about changing Arke and then passing it on, or running your changed version as a network service. Only then do you have to publish your source code. Just using it has no restrictions at all.

## Will it mess with my PC?

Arke doesn't touch Windows for a feature you haven't turned on. What each feature changes is listed in [What Arke changes on your PC](/docs/system), and if you don't want Arke any more, you can [remove all of it](/docs/update#Remove-Arke).

## Why does Windows or my antivirus warn me?

Arke isn't code-signed yet, so SmartScreen and antivirus programs have never seen the files of a new version before. The [release page](https://github.com/Koimsurai/Arke/releases/latest) has the SHA-256 and the VirusTotal scan of every file.

If you want to be sure, the GitHub CLI can tell you whether a file was really built by my repository:

```
gh attestation verify arke-setup.exe -R Koimsurai/Arke
```

## How do I know my download is the real Arke?

I only publish the Windows version on GitHub and Scoop, with a mirror on SourceForge. The Linux version is on GitHub and in the repositories of [arke-packages](https://github.com/Koimsurai/arke-packages). Nothing anywhere else is mine. `arke-explorer.com` and `github.com/arke-file-explorer`, for example, were caught [serving trojans](https://github.com/Koimsurai/Arke/issues/1034).

## Win+E opens my user folder instead of the drives

Set Settings › Tabs and windows › “New windows open to” to Home. Your drives and favorites are there.

## Some items in the context menu take ages

Those are added by other programs, and Arke has to wait for them to answer. TortoiseSVN or a cloud drive can take several seconds. Arke shows the items it saw last time right away, so you can click them without waiting. If one of them times out every time, please report it.

## Can search results be shown as icons?

Not yet. Results from subfolders and the whole PC only have the Details view. Icons and Photos are tracked in [#1211](https://github.com/Koimsurai/Arke/issues/1211).

## Files won't copy to my phone

Unlock your Android phone after you plug it in, then choose “File transfer” in the USB notification. iPhones and most cameras only let a PC read files, never write them. It's the same in File Explorer.

## Arke won't open

Please attach the log to your issue. Without it I can hardly find out why. It is at `%LOCALAPPDATA%\Arke\arke.log` on Windows and `~/.local/state/arke/arke.log` on Linux.

## Will there be a Linux or Mac version?

There is already a [preview for Linux](/docs/linux).

I'm definitely going to make one for the Mac, and a first try showed that Arke runs there. I just don't have a Mac to test on yet, so I can't say when. I'll post news in [#1314](https://github.com/Koimsurai/Arke/discussions/1314).
