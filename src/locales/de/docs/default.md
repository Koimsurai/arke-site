# Arke als Standard

Schalten Sie unter Einstellungen › Integration „Ordner in Arke öffnen“ ein. Ordner, die andere Programme öffnen, erscheinen dann in Arke, auch bei „In Ordner anzeigen“ im Browser. Wenn Sie den Datei-Explorer irgendwann zurückhaben wollen, schalten Sie es aus, und alles ist wie vorher.

## Arke auch mit Win+E öffnen

Dafür gibt es direkt darunter einen eigenen Schalter: „Win+E und das Datei-Explorer-Symbol öffnen ebenfalls Arke“. Den müssen Sie selbst einschalten.

Kommt trotzdem noch der Datei-Explorer, liegt das meist an einer Änderung in Windows. Seit Ende 2026 geben manche PCs Win+E direkt an den Datei-Explorer weiter, ohne nach dem Programm zu fragen. Solange Arke läuft, kann es das noch abfangen. Lassen Sie deshalb Einstellungen › Allgemein › „Nach dem Schließen der Fenster weiterlaufen“ eingeschaltet. An das Datei-Explorer-Symbol in der Taskleiste kommt Arke allerdings nicht heran. Lösen Sie es und heften Sie stattdessen Arke an.

## Der Datei-Explorer blitzt auf, wenn ich auf dem Desktop einen Ordner öffne

Der Desktop gehört eigentlich zum Datei-Explorer. Auf manchen PCs öffnet er Ordner selbst. Arke muss dann warten, bis das Fenster da ist, bevor es übernehmen und das Fenster schließen kann, und Sie sehen es einen Moment lang. Bei Ordnern, die Sie von anderswo öffnen, passiert das nicht. Den Stand dazu finden Sie in [#1862](https://github.com/Koimsurai/Arke/issues/1862).

## Mit QTTabBar öffnen sich manche Ordner nicht in Arke

QTTabBar macht aus neuen Fenstern des Datei-Explorers Tabs. Arke bekommt also nie ein neues Fenster zu sehen, das es übernehmen könnte. Die beiden Funktionen kommen sich in die Quere, und Sie müssen sich für eine entscheiden: Schalten Sie in QTTabBar aus, dass neue Fenster als Tabs geöffnet werden, oder schalten Sie „Ordner in Arke öffnen“ aus.

## Warum die Öffnen- und Speichern-Dialoge anderer Programme gleich bleiben

Diese Fenster laufen im anderen Programm. Um sie zu ersetzen, müsste ein Teil von Arke in jedes Programm auf Ihrem PC. Ginge dabei etwas schief, würde Ihr Browser oder Word abstürzen, und Sie wüssten nicht, dass Arke schuld ist. Ich habe mich lange damit beschäftigt. Was ich herausgefunden habe und was ich bisher davon halte, steht in [dieser Diskussion](https://github.com/Koimsurai/Arke/discussions/1288).

## Ich habe die exe gelöscht, und jetzt gehen keine Ordner mehr auf

War „Ordner in Arke öffnen“ noch eingeschaltet, als Sie die Datei gelöscht haben, sucht Windows weiter nach einem Arke, das nicht mehr da ist. Laden Sie es noch einmal herunter (die portable Version reicht) und führen Sie diesen Befehl in einem Terminal aus:

```
arke --restore-explorer
```

Ordner öffnen sich dann wieder im Datei-Explorer, und Sie können dieses Arke danach löschen.
