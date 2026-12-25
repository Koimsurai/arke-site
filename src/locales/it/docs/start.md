# Installazione

Arke funziona su Windows 11 e su Windows 10, dalla versione 1809 in poi. È gratuito e non serve un account. C’è anche un’[anteprima per Linux](/docs/linux).

## Quale file scaricare

| PC | Installer | Versione portatile |
| --- | --- | --- |
| Quasi tutti i PC | [arke-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-setup.exe) | [arke.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke.exe) |
| Notebook con processore ARM, come Snapdragon | [arke-arm64-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64-setup.exe) | [arke-arm64.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64.exe) |

Di solito va bene l’installer, e se installi Arke solo per te non servono i diritti di amministratore. Se invece vuoi solo dare un’occhiata, o portarlo con te su una chiavetta USB, prendi la versione portatile: è un unico exe che si avvia da qualsiasi cartella. Le due versioni fanno esattamente le stesse cose, e tutte e due si aggiornano da sole.

## Installare con Scoop

Se usi [Scoop](https://scoop.sh):

```
scoop bucket add arke https://github.com/Koimsurai/scoop-bucket
scoop install arke/arke
```

## Se Windows mostra un avviso

Arke non ha ancora una firma digitale, quindi la prima volta è probabile che compaia SmartScreen. Scegli “Ulteriori informazioni” e poi “Esegui comunque”.

> [!WARNING]
> Prima di farlo, controlla che il file arrivi da questo sito, da GitHub o da Scoop. Qualcuno ha [messo online falsi siti di Arke con un trojan nei download](https://github.com/Koimsurai/Arke/issues/1034). Quelli non ci sono più, ma potrebbero spuntarne altri. Il vero Arke non chiede mai i diritti di amministratore al primo avvio. Se il tuo lo fa, rispondi di no.

Lo SHA-256 di ogni file è nella [pagina della versione](https://github.com/Koimsurai/Arke/releases/latest), così puoi verificarlo di persona.

## Il primo avvio

La pagina di benvenuto ti chiede quale file manager usavi prima e imposta Arke allo stesso modo: uno o due clic per aprire, cartelle prima dei file oppure no, e così via. Se scegli quello sbagliato non è un problema, puoi cambiare tutto più tardi nelle impostazioni.

Nella stessa pagina scegli l’aspetto e decidi se le cartelle aperte da altri programmi devono comparire in Arke. Se per ora vuoi tenere Esplora file, puoi sempre cambiare idea più tardi: leggi [Aprire sempre le cartelle in Arke](/docs/default).
