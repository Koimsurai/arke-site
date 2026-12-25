# Nome, sostegno e ringraziamenti

Arke è un progetto open source che porto avanti per conto mio. È scritto in Rust, tutto il codice sorgente è su [GitHub](https://github.com/Koimsurai/Arke) e la licenza è AGPL-3.0.

## Perché si chiama Arke

Arke (si pronuncia AR-chi) viene dalla mitologia greca. La sua gemella Iris è la dea dell’arcobaleno e la messaggera degli dèi. All’inizio volevo chiamarlo Iris: veloce, bella, sempre a portare qualcosa da un posto all’altro. Ma Iris la conoscono già tutti.

Anche Arke aveva ali iridescenti, finché non si schierò con i Titani e Zeus gliele tolse. C’è chi dice che sia lei il secondo arcobaleno, quello più tenue accanto a quello della sorella. Cercala, la prossima volta che ne vedi uno doppio.

Il nome è anche un omaggio al browser Arc.

## Sostenere Arke

Il modo più semplice è una stella su [GitHub](https://github.com/Koimsurai/Arke), che aiuta altre persone a trovarlo. Mi aiuta molto anche chi si prende il tempo di segnalare un problema.

Se vuoi dare qualcosa, c’è [Ko-fi](https://ko-fi.com/koimsurai), oppure [Afdian](https://afdian.com/a/koimsurai) per WeChat Pay e Alipay. I soldi servono solo per gli strumenti di IA con cui sviluppo e per i PC su cui faccio le prove. Una donazione non sblocca niente, e va benissimo anche non farla.

## Segnalare un problema o proporre qualcosa

Se qualcosa non funziona o ti manca una funzione, apri una [issue](https://github.com/Koimsurai/Arke/issues). Se ce n’è già una, basta un 👍: è così che vengono contate le [funzioni più richieste](https://github.com/Koimsurai/Arke/issues/1716).

Per favore non pubblicare i problemi di sicurezza. Segnalameli in privato nella [pagina Security](https://github.com/Koimsurai/Arke/security) di GitHub.

Le traduzioni sono fatte con l’IA e poi controllate. Se qualcosa suona strano, dimmelo con il [modulo per le traduzioni](https://github.com/Koimsurai/Arke/issues/new?template=translation.yml).

Per ora non accetto pull request. Conto di farlo intorno alla 1.0, e i motivi sono in [CONTRIBUTING.md](https://github.com/Koimsurai/Arke/blob/main/CONTRIBUTING.md) (in inglese).

## Su che cosa si basa

- L’interfaccia è costruita su [GPUI](https://github.com/zed-industries/gpui), dell’editor Zed.
- La sintassi di ricerca segue quella di [Everything](https://www.voidtools.com/).
- L’aspetto deve molto a [Files](https://files.community/).
- Le schede nella barra laterale vengono dal browser Arc.
- Grazie anche alla comunità [LINUX DO](https://linux.do).

## Chi ha parlato di Arke

- [Windows Weekly 1013](https://twit.tv/shows/windows-weekly/episodes/1013), come app consigliata della puntata (in inglese)
- [Thurrott](https://www.thurrott.com/windows/windows-11/344630/tip-get-this-free-rust-based-file-explorer-replacement) (in inglese)
- [Neowin](https://www.neowin.net/news/all-new-windows-11-file-explorer-shows-insane-speed-feats-vs-official-microsoft-app/) (in inglese)
- [Wccftech](https://wccftech.com/this-free-rust-based-windows-11-file-explorer-alternative-sends-20000-files-to-the-recycle-bin-in-just-0-2-seconds-over-200x-faster-than-microsofts-own/) (in inglese)
- [Il settimanale di Ruan Yifeng, numero 420](https://www.ruanyifeng.com/blog/2026/11/weekly-issue-420.html) (in cinese)
- [Mado no Mori](https://forest.watch.impress.co.jp/docs/review/2163895.html) (in giapponese)
- [WinFuture](https://winfuture.de/news,163197.html) (in tedesco)
- [IT-Connect](https://www.it-connect.fr/arke-alternative-explorateur-fichiers-windows/) (in francese)

## Compilarlo da te

Ti servono Windows 10 o 11, gli strumenti di compilazione MSVC e rustup. Scarica il codice sorgente ed esegui questo comando nella sua cartella per avviare Arke:

```
cargo arke
```

Come è organizzato il codice è spiegato in [architecture.md](https://github.com/Koimsurai/Arke/blob/main/docs/architecture.md) (in inglese).
