# Назва, підтримка й подяки

Arke — проєкт із відкритим кодом, який я роблю самотужки. Він написаний на Rust, увесь вихідний код є на [GitHub](https://github.com/Koimsurai/Arke), ліцензія AGPL-3.0.

## Чому він називається Arke

Arke (вимовляється «АР-кі») — героїня грецької міфології. Її сестра-близнючка Ірида — богиня веселки й вісниця богів. Спочатку програма мала називатися Iris: швидка, гарна й завжди переносить щось з одного місця в інше. Але Іриду й так усі знають.

Arke теж мала мерехтливі крила, поки не стала на бік титанів і Зевс їх не забрав. Кажуть, що вона — друга, блідіша веселка поруч із сестриною. Пошукайте її, коли наступного разу побачите подвійну.

А ще ця назва — данина поваги браузеру Arc.

## Підтримати Arke

Найпростіше — поставити зірку на [GitHub](https://github.com/Koimsurai/Arke), так про Arke дізнається більше людей. Якщо ви знайдете час і повідомите про проблему, це теж дуже допоможе.

Якщо хочете допомогти грошима, є [Ko-fi](https://ko-fi.com/koimsurai) або [Afdian](https://afdian.com/a/koimsurai) для WeChat Pay й Alipay. Ці гроші йдуть лише на інструменти ШІ, з якими я розробляю, і на ПК для тестування. Додаткових функцій за них не буде, і не платити цілком нормально.

## Повідомити про проблему або запропонувати ідею

Якщо щось не працює або бракує якоїсь функції, створіть [issue](https://github.com/Koimsurai/Arke/issues). Якщо такий уже є, досить поставити йому 👍: саме так рахуються [найбажаніші функції](https://github.com/Koimsurai/Arke/issues/1716).

Про проблеми з безпекою, будь ласка, не пишіть публічно. Повідомте мене приватно на [сторінці Security](https://github.com/Koimsurai/Arke/security) на GitHub.

Переклади робить ШІ, потім їх перевіряють. Якщо щось звучить дивно, напишіть мені через [форму для перекладів](https://github.com/Koimsurai/Arke/issues/new?template=translation.yml).

Pull request я поки не приймаю. Планую почати приблизно з версії 1.0, причини описані в [CONTRIBUTING.md](https://github.com/Koimsurai/Arke/blob/main/CONTRIBUTING.md) (англійською).

## На чому він побудований

- Інтерфейс побудовано на [GPUI](https://github.com/zed-industries/gpui) з редактора Zed.
- Синтаксис пошуку такий, як в [Everything](https://www.voidtools.com/).
- Зовнішній вигляд багато чим завдячує [Files](https://files.community/).
- Вкладки на бічній панелі прийшли з браузера Arc.
- Дякую також спільноті [LINUX DO](https://linux.do).

## Хто писав про Arke

- [Windows Weekly 1013](https://twit.tv/shows/windows-weekly/episodes/1013), рекомендована програма цього випуску (англійською)
- [Thurrott](https://www.thurrott.com/windows/windows-11/344630/tip-get-this-free-rust-based-file-explorer-replacement) (англійською)
- [Neowin](https://www.neowin.net/news/all-new-windows-11-file-explorer-shows-insane-speed-feats-vs-official-microsoft-app/) (англійською)
- [Wccftech](https://wccftech.com/this-free-rust-based-windows-11-file-explorer-alternative-sends-20000-files-to-the-recycle-bin-in-just-0-2-seconds-over-200x-faster-than-microsofts-own/) (англійською)
- [Тижневик Жуань Їфена, випуск 420](https://www.ruanyifeng.com/blog/2026/11/weekly-issue-420.html) (китайською)
- [Mado no Mori](https://forest.watch.impress.co.jp/docs/review/2163895.html) (японською)
- [WinFuture](https://winfuture.de/news,163197.html) (німецькою)
- [IT-Connect](https://www.it-connect.fr/arke-alternative-explorateur-fichiers-windows/) (французькою)

## Зібрати самостійно

Потрібні Windows 10 або 11, інструменти збирання MSVC і rustup. Завантажте вихідний код і виконайте в його папці цю команду, щоб запустити Arke:

```
cargo arke
```

Як влаштовано код, описано в [architecture.md](https://github.com/Koimsurai/Arke/blob/main/docs/architecture.md) (англійською).
