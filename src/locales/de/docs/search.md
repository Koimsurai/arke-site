# Suchsyntax

`Ctrl+F` durchsucht den aktuellen Ordner, `Ctrl+Shift+F` auch seine Unterordner und `Ctrl+K` den ganzen PC. Alle drei verstehen dasselbe, und Sie können es gleich hier im Feld ausprobieren.

## Einen Namen finden

Wenn Sie mehrere Wörter eingeben, findet Arke die Dateien, in denen alle vorkommen. Die Reihenfolge ist egal.

Auch ein paar Buchstaben reichen: `rprt` findet `report`. Solche Ergebnisse stehen normalerweise unter „Ähnliche Ergebnisse“, damit sie nicht zwischen die echten Treffer geraten. Nur wenn es sonst nichts gibt, werden sie gleich angezeigt. Wollen Sie sie nie sehen, setzen Sie ein einfaches Anführungszeichen davor, also `'report`.

`*` und `?` funktionieren wie im Datei-Explorer: `*` steht für beliebig viele Zeichen, `?` für genau eines. Sobald Sie eines davon benutzen, müssen Sie den ganzen Namen beschreiben. Dateien, die mit report anfangen, finden Sie mit `report*`. `report?` sucht nach report mit genau einem Zeichen dahinter.

## Größen in Worten

Wenn Sie sich die Zahlen nicht merken können, schreiben Sie eines dieser Wörter hinter `size:`. Sie bedeuten dasselbe wie in Everything:

| Wort | Dateigröße |
| --- | --- |
| `empty` | 0 |
| `tiny` | Bis 10 KB |
| `small` | 10 KB bis 100 KB |
| `medium` | 100 KB bis 1 MB |
| `large` | 1 MB bis 16 MB |
| `huge` | 16 MB bis 128 MB |
| `gigantic` | Über 128 MB |

## Wie Ergebnisse sortiert werden

Wenn Sie nur Filter und keinen Namen eingeben, stehen die neuesten Dateien oben, denn dann suchen Sie meistens etwas Aktuelles. Wenn Sie [den ganzen PC durchsuchen](/docs/computer), kommen die Dateien zuerst, die Sie oft öffnen.
