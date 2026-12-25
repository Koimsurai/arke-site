# Sintassi di ricerca

`Ctrl+F` cerca nella cartella in cui ti trovi, `Ctrl+Shift+F` anche nelle sottocartelle e `Ctrl+K` in tutto il PC. La sintassi è la stessa per tutte e tre, e puoi provarla nella casella qui sotto.

## Trovare un nome

Se scrivi più parole, Arke trova i file che le contengono tutte, in qualsiasi ordine.

Bastano anche poche lettere: `rprt` trova `report`. Di solito questi risultati restano sotto “Risultati simili”, per non mescolarsi con quelli esatti, e vengono elencati subito solo quando non c’è altro. Se non li vuoi vedere mai, metti davanti un apostrofo, come in `'report`.

`*` e `?` funzionano come in Esplora file: `*` sta per un numero qualsiasi di caratteri e `?` per uno soltanto. Quando li usi, devi descrivere il nome intero. Per trovare i file che iniziano con report, scrivi `report*`. Con `report?` cercheresti report seguito da un solo carattere.

## Dimensioni a parole

Se non ricordi i numeri, dopo `size:` usa una di queste parole. Hanno lo stesso significato che in Everything:

| Parola | Dimensione del file |
| --- | --- |
| `empty` | 0 |
| `tiny` | Fino a 10 KB |
| `small` | Da 10 KB a 100 KB |
| `medium` | Da 100 KB a 1 MB |
| `large` | Da 1 MB a 16 MB |
| `huge` | Da 16 MB a 128 MB |
| `gigantic` | Oltre 128 MB |

## Come sono ordinati i risultati

Se scrivi solo filtri e nessun nome, per primi vengono i file più recenti, perché di solito in quel caso cerchi qualcosa di recente. Quando [cerchi in tutto il PC](/docs/computer), in cima ci sono i file che apri spesso.
