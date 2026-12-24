# Aktualisieren und entfernen

Arke schaut etwa einmal pro Stunde auf GitHub nach, ob es eine neue Version gibt. Wenn ja, lädt es sie im Hintergrund herunter. Gewechselt wird, wenn Sie Arke das nächste Mal neu starten. Was in jeder Version neu ist, steht unter [Änderungen](/changelog).

## Wann es nicht aktualisiert

Solange Sie etwas kopieren, aktualisiert Arke nicht. Über eine getaktete Verbindung, etwa den Hotspot Ihres Smartphones, lädt es auch nichts herunter.

Wenn Sie gar keine automatischen Updates wollen, schalten Sie sie unter Einstellungen › Info und Updates aus.

## Wenn Ihr Virenscanner Arke blockiert

Ohne Signatur sieht jede neue Version wie eine völlig unbekannte Datei aus, und manche Virenscanner blockieren erst und fragen dann. Wird ein Update mittendrin blockiert, kehrt Arke zur vorherigen Version zurück und sagt es Ihnen. Erlauben Sie `arke.exe` in Ihrem Virenscanner und aktualisieren Sie noch einmal.

## Arke entfernen

Nehmen Sie „Arke von diesem PC entfernen“ unter Einstellungen › Info und Updates. Sie sehen zuerst, was gelöscht wird. Danach öffnen sich Ordner wieder im Datei-Explorer, und der Dienst, die Verknüpfungen, gespeicherte Kennwörter und alle Daten sind weg. Wenn Sie vielleicht wiederkommen, setzen Sie den Haken bei „Meine Einstellungen behalten“.

Wenn Sie Arke mit Scoop installiert haben, führen Sie zum Schluss noch diesen Befehl aus:

```
scoop uninstall arke
```
