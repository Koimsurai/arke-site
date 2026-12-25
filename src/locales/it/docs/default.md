# Aprire sempre le cartelle in Arke

Attiva “Apri le cartelle in Arke” in Impostazioni › Integrazione. Da quel momento le cartelle aperte da altri programmi compaiono in Arke, compreso “Mostra nella cartella” del browser. Se un giorno rivuoi Esplora file, disattiva l’opzione e tutto torna com’era.

## Aprire Arke anche con Win+E

Per questo c’è un’altra opzione, subito sotto: “Win+E e l’icona di Esplora file aprono anche Arke”. Va attivata a parte.

Se si apre ancora Esplora file, molto probabilmente dipende da una modifica di Windows. Dalla fine del 2026 alcuni PC passano Win+E direttamente a Esplora file, senza chiedere quale programma usare. Finché è in esecuzione, Arke riesce comunque a intercettarlo, quindi lascia attivo Impostazioni › Generale › “Continua l’esecuzione dopo la chiusura delle finestre”. Per l’icona di Esplora file sulla barra delle applicazioni, invece, non c’è niente da fare. Rimuovila e fissa Arke al suo posto.

## Esplora file lampeggia quando apro una cartella dal desktop

Il desktop in realtà fa parte di Esplora file. Su alcuni PC apre le cartelle per conto suo, e Arke deve aspettare che compaia la finestra per poter prendere il suo posto e chiuderla. Per questo la vedi per un attimo. Con le cartelle aperte da qualsiasi altra parte non succede. Seguo il problema in [#1862](https://github.com/Koimsurai/Arke/issues/1862).

## Con QTTabBar alcune cartelle non si aprono in Arke

QTTabBar trasforma le nuove finestre di Esplora file in schede, quindi Arke non vede mai una nuova finestra da sostituire. Le due funzioni si ostacolano a vicenda e devi sceglierne una: disattiva in QTTabBar l’opzione che apre le nuove finestre come schede, oppure disattiva “Apri le cartelle in Arke”.

## Perché le finestre Apri e Salva degli altri programmi non cambiano

Quelle finestre girano dentro l’altro programma. Per sostituirle, una parte di Arke dovrebbe entrare in ogni programma del tuo PC. Se qualcosa andasse storto, a rompersi sarebbe il browser o Word, e non sapresti mai che la colpa è di Arke. Ci ho dedicato molto tempo. Quello che ho scoperto e quello che ne penso finora è in [questa discussione](https://github.com/Koimsurai/Arke/discussions/1288).

## Ho eliminato l’exe e ora le cartelle non si aprono

Se “Apri le cartelle in Arke” era attivo quando hai eliminato il file, Windows continua a cercare un Arke che non c’è più. Scaricalo di nuovo (basta la versione portatile) ed esegui questo comando in un terminale:

```
arke --restore-explorer
```

Le cartelle si aprono di nuovo in Esplora file, e dopo puoi eliminare anche quella copia di Arke.
