# 名字、支持和致謝

Arke 是我一個人在做的開源專案，用 Rust 寫的，原始碼全部在 [GitHub](https://github.com/Koimsurai/Arke) 上，授權是 AGPL-3.0。

## 為什麼叫 Arke

Arke（唸作 AR-kee）是希臘神話裡的人物，她的雙胞胎姊妹 Iris 是彩虹女神，也是眾神的信使。我一開始想叫它 Iris：快、漂亮，總是把東西從一個地方帶到另一個地方。但 Iris 大家都認識了。

Arke 原本也有閃著虹光的翅膀，後來她站到泰坦那一邊，翅膀就被宙斯收走了。也有人說，彩虹旁邊那道比較淡的第二道彩虹就是她，下次看到雙彩虹可以找找看。

這個名字也是在向 Arc 瀏覽器致敬。

## 支持 Arke

最簡單的是在 [GitHub](https://github.com/Koimsurai/Arke) 給顆星，讓更多人找得到它。遇到問題願意花時間回報，對我幫助也很大。

想出點錢的話，可以用[愛發電](https://afdian.com/a/koimsurai)（微信支付、支付寶）或 [Ko-fi](https://ko-fi.com/koimsurai)。收到的錢只會花在開發用的 AI 工具和測試用的電腦上。贊助不會多出什麼功能，不贊助也完全沒關係。

## 用到和參考的東西

- 介面建立在 Zed 編輯器的 [GPUI](https://github.com/zed-industries/zed/tree/main/crates/gpui) 上。
- 搜尋語法參考 [Everything](https://www.voidtools.com/)。
- 外觀受 [Files](https://files.community/) 影響很多。
- 分頁放在側邊欄，是從 Arc 瀏覽器來的。
- 也謝謝 [LINUX DO](https://linux.do) 社群。

## 誰介紹過 Arke

- [Windows Weekly 第 1013 集](https://twit.tv/shows/windows-weekly/episodes/1013)，當集推薦的程式（英文）
- [Thurrott](https://www.thurrott.com/windows/windows-11/344630/tip-get-this-free-rust-based-file-explorer-replacement)（英文）
- [Neowin](https://www.neowin.net/news/all-new-windows-11-file-explorer-shows-insane-speed-feats-vs-official-microsoft-app/)（英文）
- [Wccftech](https://wccftech.com/this-free-rust-based-windows-11-file-explorer-alternative-sends-20000-files-to-the-recycle-bin-in-just-0-2-seconds-over-200x-faster-than-microsofts-own/)（英文）
- [阮一峰《科技愛好者週刊》第 420 期](https://www.ruanyifeng.com/blog/2026/11/weekly-issue-420.html)（簡體中文）
- [窗之杜](https://forest.watch.impress.co.jp/docs/review/2163895.html)（日文）
- [WinFuture](https://winfuture.de/news,163197.html)（德文）
- [IT-Connect](https://www.it-connect.fr/arke-alternative-explorateur-fichiers-windows/)（法文）

## 自己建置

需要 Windows 10 或 11、MSVC 建置工具和 rustup。把原始碼抓下來，在裡面跑這行就會啟動：

```
cargo arke
```

程式的架構寫在 [architecture.md](https://github.com/Koimsurai/Arke/blob/main/docs/architecture.md)（英文）。
