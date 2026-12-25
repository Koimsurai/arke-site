# The name, support and thanks

Arke is an open source project that I make on my own. It is written in Rust, all of the source code is on [GitHub](https://github.com/Koimsurai/Arke), and the license is AGPL-3.0.

## Why it is called Arke

Arke (AR-kee) is from Greek mythology. Her twin sister Iris is the goddess of the rainbow and the messenger of the gods. I first wanted to call it Iris: fast, beautiful, and always carrying things from one place to another. But everyone already knows Iris.

Arke had shimmering wings too, until she sided with the Titans and Zeus took them away. Some say she is the second, fainter rainbow beside her sister's, so look for her the next time you see a double one.

The name is also a nod to the Arc browser.

## Support Arke

The easiest way is a star on [GitHub](https://github.com/Koimsurai/Arke), which helps more people find it. Taking the time to report a problem helps me a lot too.

If you'd like to give money, there is [Ko-fi](https://ko-fi.com/koimsurai), or [Afdian](https://afdian.com/a/koimsurai) for WeChat Pay and Alipay. It only goes into the AI tools I develop with and PCs to test on. Giving doesn't unlock anything, and it's perfectly fine not to.

## Report a problem or suggest something

If something is broken or you miss a feature, open an [issue](https://github.com/Koimsurai/Arke/issues). If someone was there before you, a 👍 on theirs is enough: that is how the [most requested features](https://github.com/Koimsurai/Arke/issues/1716) are counted.

Please don't post security problems in public. Tell me privately on the [Security page](https://github.com/Koimsurai/Arke/security) on GitHub.

The translations are made with AI and then checked. If something reads oddly, tell me with the [translation form](https://github.com/Koimsurai/Arke/issues/new?template=translation.yml).

I don't take pull requests yet. I plan to around 1.0, and the reasons are in [CONTRIBUTING.md](https://github.com/Koimsurai/Arke/blob/main/CONTRIBUTING.md).

## What it builds on

- The interface is built on [GPUI](https://github.com/zed-industries/gpui) from the Zed editor.
- The search syntax follows [Everything](https://www.voidtools.com/).
- The look owes a lot to [Files](https://files.community/).
- Tabs in the sidebar come from the Arc browser.
- Thanks also to the [LINUX DO](https://linux.do) community.

## Who has written about Arke

- [Windows Weekly 1013](https://twit.tv/shows/windows-weekly/episodes/1013), as the app pick of the episode
- [Thurrott](https://www.thurrott.com/windows/windows-11/344630/tip-get-this-free-rust-based-file-explorer-replacement)
- [Neowin](https://www.neowin.net/news/all-new-windows-11-file-explorer-shows-insane-speed-feats-vs-official-microsoft-app/)
- [Wccftech](https://wccftech.com/this-free-rust-based-windows-11-file-explorer-alternative-sends-20000-files-to-the-recycle-bin-in-just-0-2-seconds-over-200x-faster-than-microsofts-own/)
- [Ruan Yifeng's weekly, issue 420](https://www.ruanyifeng.com/blog/2026/11/weekly-issue-420.html) (Chinese)
- [Mado no Mori](https://forest.watch.impress.co.jp/docs/review/2163895.html) (Japanese)
- [WinFuture](https://winfuture.de/news,163197.html) (German)
- [IT-Connect](https://www.it-connect.fr/arke-alternative-explorateur-fichiers-windows/) (French)

## Build it yourself

You need Windows 10 or 11, the MSVC build tools and rustup. Get the source code and run this in its folder to start Arke:

```
cargo arke
```

How the code is laid out is in [architecture.md](https://github.com/Koimsurai/Arke/blob/main/docs/architecture.md).
