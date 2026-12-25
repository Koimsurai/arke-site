# 名字、支持和致谢

Arke 是我一个人在做的开源项目，用 Rust 写的，源代码全部在 [GitHub](https://github.com/Koimsurai/Arke) 上，许可证是 AGPL-3.0。

## 为什么叫 Arke

Arke（读作 AR-kee）是希腊神话里的人物，她的双胞胎姐妹 Iris 是彩虹女神，也是众神的信使。我一开始想叫它 Iris：快、漂亮，总是把东西从一个地方带到另一个地方。但 Iris 大家都认识了。

Arke 原本也有闪着虹光的翅膀，后来她站到泰坦那一边，翅膀就被宙斯收走了。也有人说，彩虹旁边那道比较淡的第二道彩虹就是她，下次看到双彩虹可以找找看。

这个名字也是在向 Arc 浏览器致敬。

## 支持 Arke

最简单的是在 [GitHub](https://github.com/Koimsurai/Arke) 点个星，让更多人找得到它。遇到问题愿意花时间反馈，对我帮助也很大。

想出点钱的话，可以用[爱发电](https://afdian.com/a/koimsurai)（微信支付、支付宝）或 [Ko-fi](https://ko-fi.com/koimsurai)。收到的钱只会花在开发用的 AI 工具和测试用的电脑上。赞助不会多出什么功能，不赞助也完全没关系。

## 反馈问题和建议

东西坏了，或是想要什么功能，都可以开 [issue](https://github.com/Koimsurai/Arke/issues)。已经有人提过的话，在那一篇点 👍 就好，[最多人想要的功能](https://github.com/Koimsurai/Arke/issues/1716)就是照这个数的。

如果是安全问题，请不要公开发出来，到 GitHub 的 [Security 页面](https://github.com/Koimsurai/Arke/security)私下告诉我。

翻译是用 AI 翻完再检查的，读起来别扭的地方可以用[翻译表单](https://github.com/Koimsurai/Arke/issues/new?template=translation.yml)告诉我。

目前还不收 pull request，预计 1.0 前后开放，原因写在 [CONTRIBUTING.md](https://github.com/Koimsurai/Arke/blob/main/CONTRIBUTING.zh-CN.md)。

## 用到和参考的东西

- 界面建立在 Zed 编辑器的 [GPUI](https://github.com/zed-industries/gpui) 上。
- 搜索语法参考 [Everything](https://www.voidtools.com/)。
- 外观受 [Files](https://files.community/) 影响很多。
- 标签页放在侧边栏，是从 Arc 浏览器来的。
- 也谢谢 [LINUX DO](https://linux.do) 社区。

## 谁介绍过 Arke

- [Windows Weekly 第 1013 集](https://twit.tv/shows/windows-weekly/episodes/1013)，当集推荐的程序（英文）
- [Thurrott](https://www.thurrott.com/windows/windows-11/344630/tip-get-this-free-rust-based-file-explorer-replacement)（英文）
- [Neowin](https://www.neowin.net/news/all-new-windows-11-file-explorer-shows-insane-speed-feats-vs-official-microsoft-app/)（英文）
- [Wccftech](https://wccftech.com/this-free-rust-based-windows-11-file-explorer-alternative-sends-20000-files-to-the-recycle-bin-in-just-0-2-seconds-over-200x-faster-than-microsofts-own/)（英文）
- [阮一峰《科技爱好者周刊》第 420 期](https://www.ruanyifeng.com/blog/2026/11/weekly-issue-420.html)
- [窗之杜](https://forest.watch.impress.co.jp/docs/review/2163895.html)（日文）
- [WinFuture](https://winfuture.de/news,163197.html)（德文）
- [IT-Connect](https://www.it-connect.fr/arke-alternative-explorateur-fichiers-windows/)（法文）

## 自己构建

需要 Windows 10 或 11、MSVC 构建工具和 rustup。把源代码下载下来，在里面运行这行就会启动：

```
cargo arke
```

程序的架构写在 [architecture.md](https://github.com/Koimsurai/Arke/blob/main/docs/architecture.md) 里（英文）。
