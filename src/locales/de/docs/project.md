# Name, Unterstützung und Dank

Arke ist ein Open-Source-Projekt, das ich allein mache. Es ist in Rust geschrieben, der gesamte Quellcode liegt auf [GitHub](https://github.com/Koimsurai/Arke), und die Lizenz ist die AGPL-3.0.

## Warum es Arke heißt

Arke (gesprochen AR-ke) stammt aus der griechischen Mythologie. Ihre Zwillingsschwester Iris ist die Göttin des Regenbogens und die Botin der Götter. Zuerst wollte ich das Programm Iris nennen: schnell, schön und immer dabei, etwas von einem Ort zum anderen zu bringen. Aber Iris kennt schon jeder.

Auch Arke hatte schimmernde Flügel, bis sie sich auf die Seite der Titanen stellte und Zeus sie ihr wegnahm. Manche sagen, sie sei der zweite, blassere Regenbogen neben dem ihrer Schwester. Halten Sie also nach ihr Ausschau, wenn Sie das nächste Mal einen doppelten sehen.

Der Name ist auch eine Verbeugung vor dem Browser Arc.

## Arke unterstützen

Am einfachsten geht das mit einem Stern auf [GitHub](https://github.com/Koimsurai/Arke), dann finden mehr Leute das Programm. Auch wenn Sie sich die Zeit nehmen, ein Problem zu melden, hilft mir das sehr.

Wenn Sie Geld geben möchten, gibt es [Ko-fi](https://ko-fi.com/koimsurai) oder [Afdian](https://afdian.com/a/koimsurai) für WeChat Pay und Alipay. Das Geld fließt nur in die KI-Werkzeuge, mit denen ich entwickle, und in PCs zum Testen. Es schaltet nichts frei, und nichts zu geben ist völlig in Ordnung.

## Probleme melden und Vorschläge machen

Wenn etwas nicht funktioniert oder Ihnen eine Funktion fehlt, öffnen Sie ein [Issue](https://github.com/Koimsurai/Arke/issues). Gibt es schon eins dazu, reicht dort ein 👍: Danach werden die [meistgewünschten Funktionen](https://github.com/Koimsurai/Arke/issues/1716) gezählt.

Sicherheitsprobleme bitte nicht öffentlich posten, sondern mir auf der [Security-Seite](https://github.com/Koimsurai/Arke/security) bei GitHub vertraulich melden.

Die Übersetzungen macht eine KI, danach werden sie geprüft. Wenn etwas seltsam klingt, sagen Sie es mir über das [Übersetzungsformular](https://github.com/Koimsurai/Arke/issues/new?template=translation.yml).

Pull Requests nehme ich noch nicht an. Geplant ist das etwa ab 1.0, die Gründe stehen in der [CONTRIBUTING.md](https://github.com/Koimsurai/Arke/blob/main/CONTRIBUTING.de.md).

## Worauf es aufbaut

- Die Oberfläche baut auf [GPUI](https://github.com/zed-industries/gpui) aus dem Zed-Editor auf.
- Die Suchsyntax folgt [Everything](https://www.voidtools.com/).
- Das Aussehen verdankt [Files](https://files.community/) sehr viel.
- Registerkarten in der Seitenleiste kommen vom Browser Arc.
- Danke auch an die Community von [LINUX DO](https://linux.do).

## Wer über Arke geschrieben hat

- [Windows Weekly 1013](https://twit.tv/shows/windows-weekly/episodes/1013), als App-Tipp der Folge (Englisch)
- [Thurrott](https://www.thurrott.com/windows/windows-11/344630/tip-get-this-free-rust-based-file-explorer-replacement) (Englisch)
- [Neowin](https://www.neowin.net/news/all-new-windows-11-file-explorer-shows-insane-speed-feats-vs-official-microsoft-app/) (Englisch)
- [Wccftech](https://wccftech.com/this-free-rust-based-windows-11-file-explorer-alternative-sends-20000-files-to-the-recycle-bin-in-just-0-2-seconds-over-200x-faster-than-microsofts-own/) (Englisch)
- [Ruan Yifengs Wochenrückblick, Ausgabe 420](https://www.ruanyifeng.com/blog/2026/11/weekly-issue-420.html) (Chinesisch)
- [Mado no Mori](https://forest.watch.impress.co.jp/docs/review/2163895.html) (Japanisch)
- [WinFuture](https://winfuture.de/news,163197.html)
- [IT-Connect](https://www.it-connect.fr/arke-alternative-explorateur-fichiers-windows/) (Französisch)

## Selbst bauen

Sie brauchen Windows 10 oder 11, die MSVC-Buildtools und rustup. Holen Sie sich den Quellcode und führen Sie in seinem Ordner diesen Befehl aus, um Arke zu starten:

```
cargo arke
```

Wie der Code aufgebaut ist, steht in [architecture.md](https://github.com/Koimsurai/Arke/blob/main/docs/architecture.md) (auf Englisch).
