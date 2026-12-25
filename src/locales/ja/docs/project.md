# 名前の由来、支援、謝辞

Arke は、私が 1 人で作っているオープンソースのプロジェクトです。Rust で書いていて、ソース コードはすべて [GitHub](https://github.com/Koimsurai/Arke) にあります。ライセンスは AGPL-3.0 です。

## Arke という名前の理由

Arke（アルケー）はギリシャ神話に出てきます。双子の姉妹のイリスは虹の女神で、神々の使者でもあります。最初は Iris と名付けるつもりでした。速く、美しく、いつもものをある場所から別の場所へ運んでいるからです。でも、イリスはもう誰もが知っています。

アルケーにも虹色に輝く翼がありましたが、ティターン側についたため、ゼウスに取り上げられました。イリスの虹の隣に見える、淡い二本目の虹がアルケーだという話もあります。次に二重の虹を見たら、探してみてください。

この名前は Arc ブラウザーへのオマージュでもあります。

## Arke を支援する

いちばん簡単なのは、[GitHub](https://github.com/Koimsurai/Arke) でスターを付けることです。ほかの人が Arke を見つけやすくなります。時間を割いて問題を報告してもらえるのも、とても助かります。

お金で支援したい場合は、[Ko-fi](https://ko-fi.com/koimsurai) か、WeChat Pay と Alipay が使える[爱发电（Afdian）](https://afdian.com/a/koimsurai)があります。使い道は、開発に使う AI ツールとテスト用の PC だけです。支援しても機能は増えませんし、支援しなくてもまったく問題ありません。

## 問題の報告と提案

不具合を見つけたときや、ほしい機能があるときは、[issue](https://github.com/Koimsurai/Arke/issues) を作ってください。同じものがすでにあれば、そこに 👍 を付けるだけで十分です。[要望の多い機能](https://github.com/Koimsurai/Arke/issues/1716)はその数で集計しています。

セキュリティの問題は公開の場に書かず、GitHub の [Security ページ](https://github.com/Koimsurai/Arke/security)から非公開で知らせてください。

翻訳は AI で訳してから確認しています。不自然なところがあれば、[翻訳フォーム](https://github.com/Koimsurai/Arke/issues/new?template=translation.yml)で教えてください。

プルリクエストはまだ受け付けていません。1.0 の前後に始める予定です。理由は [CONTRIBUTING.md](https://github.com/Koimsurai/Arke/blob/main/CONTRIBUTING.ja.md) に書いてあります。

## 土台とお手本

- インターフェイスは、Zed エディターの [GPUI](https://github.com/zed-industries/gpui) の上に作っています。
- 検索構文は [Everything](https://www.voidtools.com/) に倣っています。
- 見た目は [Files](https://files.community/) から多くを学びました。
- サイドバーのタブは Arc ブラウザーから来ています。
- [LINUX DO](https://linux.do) コミュニティにも感謝します。

## Arke を紹介した記事や番組

- [Windows Weekly 1013](https://twit.tv/shows/windows-weekly/episodes/1013)、この回のおすすめアプリ（英語）
- [Thurrott](https://www.thurrott.com/windows/windows-11/344630/tip-get-this-free-rust-based-file-explorer-replacement)（英語）
- [Neowin](https://www.neowin.net/news/all-new-windows-11-file-explorer-shows-insane-speed-feats-vs-official-microsoft-app/)（英語）
- [Wccftech](https://wccftech.com/this-free-rust-based-windows-11-file-explorer-alternative-sends-20000-files-to-the-recycle-bin-in-just-0-2-seconds-over-200x-faster-than-microsofts-own/)（英語）
- [阮一峰のテック週刊 #420](https://www.ruanyifeng.com/blog/2026/11/weekly-issue-420.html)（中国語）
- [窓の杜](https://forest.watch.impress.co.jp/docs/review/2163895.html)
- [WinFuture](https://winfuture.de/news,163197.html)（ドイツ語）
- [IT-Connect](https://www.it-connect.fr/arke-alternative-explorateur-fichiers-windows/)（フランス語）

## 自分でビルドする

Windows 10 または 11、MSVC ビルド ツール、rustup が必要です。ソース コードを入手して、そのフォルダーで次のコマンドを実行すると Arke が起動します。

```
cargo arke
```

コードの構成は [architecture.md](https://github.com/Koimsurai/Arke/blob/main/docs/architecture.md)（英語）にあります。
