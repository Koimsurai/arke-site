# インストール

Arke は Windows 11 と、Windows 10 のバージョン 1809 以降で動きます。無料で、アカウントもいりません。[Linux のプレビュー版](/docs/linux)もあります。

## どのファイルをダウンロードするか

| PC | インストーラー | ポータブル版 |
| --- | --- | --- |
| ほとんどの PC | [arke-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-setup.exe) | [arke.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke.exe) |
| Snapdragon など ARM プロセッサのノート PC | [arke-arm64-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64-setup.exe) | [arke-arm64.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64.exe) |

普通はインストーラーで大丈夫です。自分のアカウントだけに入れるなら、管理者権限もいりません。ちょっと試したいときや USB メモリに入れて持ち歩きたいときは、ポータブル版をどうぞ。exe 1 つだけなので、どこに置いても動きます。機能はどちらもまったく同じで、更新も自動です。

## Scoop でインストールする

[Scoop](https://scoop.sh) を使っている場合は次のとおりです。

```
scoop bucket add arke https://github.com/Koimsurai/scoop-bucket
scoop install arke/arke
```

## Windows の警告が出たら

Arke はまだコード署名されていないので、初回はおそらく SmartScreen が表示されます。「詳細情報」を選んでから「実行」を選んでください。

> [!WARNING]
> その前に、ファイルの入手元がこのサイト、GitHub、Scoop のどれかであることを確かめてください。以前、[偽の Arke サイトがトロイの木馬入りのファイルを配布していた](https://github.com/Koimsurai/Arke/issues/1034)ことがあります。そのサイトはもうありませんが、また新しいものが出てくるかもしれません。本物の Arke が、初めての起動で管理者権限を求めることはありません。求められたら、許可しないでください。

すべてのファイルの SHA-256 を[リリース ページ](https://github.com/Koimsurai/Arke/releases/latest)に載せているので、自分で照合できます。

## 初めて起動したとき

ようこそページで、これまで使っていたファイル マネージャーを聞かれます。選ぶと、クリック 1 回で開くか 2 回で開くか、フォルダーをファイルより先に並べるかなどが、それに合わせて設定されます。間違えて選んでも、あとから設定ですべて変えられます。

同じページで、外観と、ほかのプログラムから開いたフォルダーを Arke で開くかどうかも選べます。ひとまずエクスプローラーのままにしておいて、あとから変えてもかまいません。そのときは[Arke を既定にする](/docs/default)を見てください。
