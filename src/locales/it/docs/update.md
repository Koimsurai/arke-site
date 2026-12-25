# Aggiornare e rimuovere Arke

Circa una volta all’ora Arke controlla su GitHub se c’è una nuova versione. Se la trova, la scarica in background e passa a quella la prossima volta che riavvii Arke. Che cosa cambia in ogni versione è scritto nelle [novità](/changelog).

## Quando non si aggiorna

Arke non si aggiorna mentre stai copiando qualcosa, e non scarica niente con una connessione a consumo, come l’hotspot del telefono.

Se non vuoi proprio gli aggiornamenti automatici, disattivali in Impostazioni › Informazioni e aggiornamenti.

## Quando l’antivirus blocca Arke

Senza una firma digitale, ogni nuova versione sembra un file del tutto sconosciuto, e alcuni antivirus prima bloccano e poi chiedono. Se un aggiornamento viene bloccato a metà, Arke torna alla versione che avevi e te lo dice. Autorizza `arke.exe` nell’antivirus e ripeti l’aggiornamento.

## Rimuovere Arke

Usa “Rimuovi Arke da questo PC” in Impostazioni › Informazioni e aggiornamenti. Per prima cosa ti mostra che cosa verrà eliminato. Dopo, le cartelle si aprono di nuovo in Esplora file, e il servizio, i collegamenti, le password salvate e tutti i dati non ci sono più. Se pensi di tornare, seleziona “Mantieni le mie impostazioni”.

Se l’hai installato con Scoop, alla fine esegui questo comando:

```
scoop uninstall arke
```
