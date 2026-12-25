# Domande frequenti

Sono quelle che ricevo più spesso su GitHub. Se la tua non c’è, scrivi in [Discussions](https://github.com/Koimsurai/Arke/discussions). Se qualcosa non funziona, la via più rapida è Impostazioni › Informazioni e aggiornamenti › “Segnala un problema”: inserisce per te la versione e il log, nasconde i nomi dell’account, del PC e dei file, e ti fa vedere tutto prima dell’invio.

## Arke costa qualcosa?

No. Non c’è una versione a pagamento, tutte le funzioni sono per tutti, e non ci sono né pubblicità né account. Se vuoi sostenerlo, [ecco come](/docs/project#Sostenere-Arke).

## Posso usarlo al lavoro?

Sì. Non devi pagare e non devi chiedermelo. L’AGPL riguarda chi modifica Arke e poi lo distribuisce, o chi offre la propria versione modificata come servizio di rete. Solo in quei casi devi pubblicare il tuo codice sorgente. Per il semplice uso non c’è nessuna limitazione.

## Mi creerà problemi al PC?

Arke non tocca Windows per una funzione che non hai attivato. Quello che cambia ogni funzione è elencato in [Cosa cambia Arke sul tuo PC](/docs/system), e se Arke non ti serve più puoi [rimuoverlo del tutto](/docs/update#Rimuovere-Arke).

## Perché Windows o l’antivirus mi avvisano?

Arke non ha ancora una firma digitale, quindi SmartScreen e gli antivirus non hanno mai visto prima i file di una nuova versione. Nella [pagina della versione](https://github.com/Koimsurai/Arke/releases/latest) ci sono lo SHA-256 e l’analisi di VirusTotal di ogni file.

Se vuoi la certezza, la CLI di GitHub può dirti se un file è stato davvero compilato dal mio repository:

```
gh attestation verify arke-setup.exe -R Koimsurai/Arke
```

## Come faccio a sapere se ho scaricato il vero Arke?

Pubblico la versione per Windows solo su GitHub e Scoop, con un mirror su SourceForge. La versione per Linux è su GitHub e nei repository di [arke-packages](https://github.com/Koimsurai/arke-packages). Quello che trovi altrove non è mio. Di `arke-explorer.com` e `github.com/arke-file-explorer`, per esempio, si è scoperto che [distribuivano trojan](https://github.com/Koimsurai/Arke/issues/1034).

## Win+E apre la mia cartella utente invece dei dischi

In Impostazioni › Schede e finestre › “Le nuove finestre si aprono in” scegli Home. Lì ci sono i dischi e i preferiti.

## Alcune voci del menu contestuale ci mettono una vita

Quelle le aggiungono altri programmi, e Arke deve aspettare che rispondano. TortoiseSVN o un disco nel cloud possono metterci diversi secondi. Arke mostra subito le voci che ha visto l’ultima volta, così puoi usarle senza aspettare. Se una non risponde mai in tempo, segnalamela.

## I risultati della ricerca si possono vedere come icone?

Non ancora. I risultati dalle sottocartelle e da tutto il PC hanno solo la visualizzazione Dettagli. Per le icone e Foto puoi seguire [#1211](https://github.com/Koimsurai/Arke/issues/1211).

## I file non si copiano sul telefono

Sblocca il telefono Android dopo averlo collegato, poi scegli “Trasferimento file” nella notifica USB. Gli iPhone e la maggior parte delle fotocamere lasciano che un PC legga i file, ma non che ne scriva. In Esplora file è lo stesso.

## Arke non si apre

Allega il log alla tua issue. Senza, è molto difficile capire il motivo. Si trova in `%LOCALAPPDATA%\Arke\arke.log` su Windows e in `~/.local/state/arke/arke.log` su Linux.

## Ci sarà una versione per Linux o Mac?

Per Linux c’è già un’[anteprima](/docs/linux).

Quella per Mac la farò di sicuro, e da una prima prova ho visto che Arke lì funziona. Solo che non ho ancora un Mac su cui provarlo, quindi non so dire quando. Le novità le scriverò in [#1314](https://github.com/Koimsurai/Arke/discussions/1314).
