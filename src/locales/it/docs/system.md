# Cosa cambia Arke sul tuo PC

Molti temono che un nuovo file manager metta in disordine il sistema, quindi ecco tutto quello che Arke tocca. Per una funzione che non hai attivato non fa niente.

## Dove sono i file

Impostazioni, preferiti, aree di lavoro e tag sono in `%APPDATA%\Arke`. L’indice di ricerca, il log e gli aggiornamenti scaricati occupano di più e non hanno bisogno di un backup, quindi stanno a parte, in `%LOCALAPPDATA%\Arke`.

Se dai dei tag a un file, vengono scritti anche nel file stesso, accanto al contenuto, in un punto che di solito i programmi non mostrano. Così ci sono ancora quando è un altro programma a spostare il file. Il contenuto e la data di modifica restano com’erano.

Le password di SFTP, WebDAV e FTP non vengono mai scritte in un file. Si salvano solo se selezioni “Memorizza le mie credenziali”, e in quel caso finiscono in Gestione credenziali di Windows.

## Quali funzioni modificano Windows

| Funzione | Che cosa cambia |
| --- | --- |
| Avvia all’accesso a Windows | Un collegamento nella cartella Esecuzione automatica |
| Mostra Arke nel menu Start | Un collegamento nel menu Start |
| L’installer | Una voce nelle Impostazioni di Windows › App. Servono i diritti di amministratore solo per installarlo per tutti gli utenti |
| Aggiornamenti in tempo reale (servizio in background) | Un servizio chiamato `ArkeIndex`. Legge i nomi dei file e il registro delle modifiche, mai il contenuto dei tuoi file |
| Apri le cartelle in Arke | Il modo in cui si aprono le cartelle nel tuo account. Prima viene fatta una copia dei valori precedenti |

L’ultima chiede una volta in più i diritti di amministratore, in modo che anche i programmi che girano già con diritti più alti, come Gestione attività, possano aprire le cartelle in Arke. Se scegli No, tutto il resto funziona lo stesso, e solo quei pochi programmi continuano a usare Esplora file.

Se vuoi vedere una per una le chiavi del Registro di sistema, c’è un [elenco completo](https://github.com/Koimsurai/Arke/blob/main/docs/system-changes.md) (in inglese).

## Quando si collega a internet

Solo per cercare gli aggiornamenti e scaricarli. In entrambi i casi si collega a GitHub, e puoi disattivarli. Per il resto, Arke si collega solo quando apri tu una condivisione di rete, SFTP, WebDAV o FTP.

Non c’è telemetria, quindi non so come usi Arke. Quando qualcosa si rompe, ho davvero bisogno che tu me lo dica.

Questo sito, invece, conta le visite, senza cookie, e mi avvisa quando una pagina dà errore. Questi dati restano solo sul mio server.

## Rimettere tutto com’era

Se Arke non ti serve più, può annullare tutto quello che hai letto qui sopra. Solo i tag che hai dato ai file restano dove sono. [Aggiornare e rimuovere Arke](/docs/update#Rimuovere-Arke) spiega come.
