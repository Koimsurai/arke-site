# Cosa Arke non farà

Dico spesso di no. A molti Arke piace perché è semplice, quindi rifiuto tutto quello che lo renderebbe più pesante o più lento. Ecco le cose che mi chiedono di più, e perché ho deciso così.

## Plugin

Un plugin gira dentro Arke, quindi quando va in crash sembra che sia stato Arke. E una volta resa pubblica l’interfaccia, a ogni modifica dell’architettura dovrei badare a non rompere i plugin degli altri. È troppo per una persona sola.

Se vuoi che altri programmi lavorino con Arke, si può già fare dall’esterno: possono leggere la cartella corrente e i file selezionati, o cercare in tutto il PC. La [guida all’integrazione](https://github.com/Koimsurai/Arke/blob/main/docs/integration.md) (in inglese) spiega come.

## Sostituire le finestre Apri e Salva degli altri programmi

Windows non offre un modo pulito per farlo. Una parte di Arke dovrebbe entrare in ogni programma, cosa che insospettisce anche gli antivirus. Se mai lo farò, sarà un’opzione disattivata in partenza. I dettagli sono in [questa discussione](https://github.com/Koimsurai/Arke/discussions/1288).

## Eseguire Arke come amministratore

Un file manager resta aperto tutto il giorno, ed è troppo pericoloso lasciargli per tutto quel tempo i diritti più alti. Quando servono, per esempio per una modifica in Program Files, Arke li chiede solo per quella singola operazione.

## Usare il menu contestuale di Windows

Il menu di Windows aspetta che tutti i programmi abbiano risposto, quindi più ne hai installati, più diventa lento. È proprio quello che voglio evitare.

Le voci degli altri programmi le trovi comunque in Arke, in “Altre opzioni”. Tieni premuto `Shift` mentre fai clic con il pulsante destro per averle subito tutte, oppure attivalo una volta per tutte in Impostazioni › Menu di scelta rapida. Se ne usi solo qualcuna, è più comodo fissarla nel menu principale.

## Eccezioni per un solo programma

Se facessi un’eccezione per un programma, Arke si romperebbe ogni volta che quel programma cambia. Quindi tutti usano la stessa interfaccia.

## Un browser integrato

Il motore di un browser è più grande di tutto Arke, consuma molta memoria e ha continuamente falle di sicurezza da correggere.

## Un’impostazione per ogni cosa

Ogni nuova opzione è una cosa in più da capire, per tutti. Ne aggiungo una solo quando le abitudini sono davvero diverse e non trovo una soluzione che vada bene a quasi tutti.

## Pull request, per ora

Nell’architettura e nel design ci sono ancora molte cose che voglio cambiare, quindi per ora non ne accetto. Probabilmente cambierà intorno alla 1.0. Fino ad allora, l’aiuto più grande è una [issue](https://github.com/Koimsurai/Arke/issues) che mi racconta dove hai trovato un ostacolo. Mi serve più di una soluzione già pronta.
