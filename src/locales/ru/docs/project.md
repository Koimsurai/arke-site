# Название, поддержка и благодарности

Arke — проект с открытым кодом, который я делаю в одиночку. Он написан на Rust, весь исходный код лежит на [GitHub](https://github.com/Koimsurai/Arke), лицензия AGPL-3.0.

## Почему он называется Arke

Arke (произносится «АР-ке», по-русски Арка) — героиня греческой мифологии. Ее сестра-близнец Ирида — богиня радуги и вестница богов. Сначала программа должна была называться Iris: быстрая, красивая и всегда переносит что-то с места на место. Но Ириду и так все знают.

У Арки тоже были сияющие крылья, пока она не встала на сторону титанов и Зевс не отнял их. Говорят, что она — вторая, более бледная радуга рядом с радугой сестры. Поищите ее, когда в следующий раз увидите двойную.

А еще это поклон браузеру Arc.

## Поддержать Arke

Проще всего поставить звезду на [GitHub](https://github.com/Koimsurai/Arke), так Arke найдет больше людей. Если вы потратите время и сообщите о проблеме, это тоже очень поможет.

Если хочется помочь деньгами, есть [Ko-fi](https://ko-fi.com/koimsurai), а для WeChat Pay и Alipay — [Afdian](https://afdian.com/a/koimsurai). Деньги идут только на ИИ-инструменты для разработки и на компьютеры для тестирования. Дополнительных функций за них не будет, и не платить совершенно нормально.

## Сообщить о проблеме или предложить идею

Если что-то не работает или не хватает функции, создайте [issue](https://github.com/Koimsurai/Arke/issues). Если такой уже есть, достаточно поставить ему 👍: так считаются [самые востребованные функции](https://github.com/Koimsurai/Arke/issues/1716).

О проблемах с безопасностью, пожалуйста, не пишите публично. Сообщите мне о них лично на [странице Security](https://github.com/Koimsurai/Arke/security) на GitHub.

Переводы делает ИИ, затем они проверяются. Если что-то звучит странно, напишите мне через [форму для переводов](https://github.com/Koimsurai/Arke/issues/new?template=translation.yml).

Pull request я пока не принимаю. Планирую начать примерно к версии 1.0, причины описаны в [CONTRIBUTING.md](https://github.com/Koimsurai/Arke/blob/main/CONTRIBUTING.ru.md).

## На чем он построен

- Интерфейс построен на [GPUI](https://github.com/zed-industries/gpui) из редактора Zed.
- Синтаксис поиска следует [Everything](https://www.voidtools.com/).
- Внешний вид многим обязан приложению [Files](https://files.community/).
- Вкладки на боковой панели пришли из браузера Arc.
- Спасибо и сообществу [LINUX DO](https://linux.do).

## Кто писал об Arke

- [Windows Weekly 1013](https://twit.tv/shows/windows-weekly/episodes/1013), приложение недели в этом выпуске (на английском)
- [Thurrott](https://www.thurrott.com/windows/windows-11/344630/tip-get-this-free-rust-based-file-explorer-replacement) (на английском)
- [Neowin](https://www.neowin.net/news/all-new-windows-11-file-explorer-shows-insane-speed-feats-vs-official-microsoft-app/) (на английском)
- [Wccftech](https://wccftech.com/this-free-rust-based-windows-11-file-explorer-alternative-sends-20000-files-to-the-recycle-bin-in-just-0-2-seconds-over-200x-faster-than-microsofts-own/) (на английском)
- [Рассылка Жуаня Ифэна, выпуск 420](https://www.ruanyifeng.com/blog/2026/11/weekly-issue-420.html) (на китайском)
- [Mado no Mori](https://forest.watch.impress.co.jp/docs/review/2163895.html) (на японском)
- [WinFuture](https://winfuture.de/news,163197.html) (на немецком)
- [IT-Connect](https://www.it-connect.fr/arke-alternative-explorateur-fichiers-windows/) (на французском)

## Собрать самостоятельно

Нужны Windows 10 или 11, инструменты сборки MSVC и rustup. Скачайте исходный код и выполните в его папке эту команду, Arke соберется и запустится:

```
cargo arke
```

Как устроен код, описано в [architecture.md](https://github.com/Koimsurai/Arke/blob/main/docs/architecture.md) (на английском).
