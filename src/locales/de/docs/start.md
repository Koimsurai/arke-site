# Installation

Arke läuft unter Windows 11 und unter Windows 10 ab Version 1809. Es ist kostenlos und braucht kein Konto. Außerdem gibt es eine [Vorschau für Linux](/docs/linux).

## Welche Datei Sie brauchen

| PC | Installer | Portabel |
| --- | --- | --- |
| Die meisten PCs | [arke-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-setup.exe) | [arke.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke.exe) |
| Laptops mit ARM-Prozessor, zum Beispiel Snapdragon | [arke-arm64-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64-setup.exe) | [arke-arm64.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64.exe) |

Für die meisten ist der Installer richtig. Wenn Sie Arke nur für sich selbst installieren, brauchen Sie keine Administratorrechte. Wollen Sie nur kurz hineinschauen oder Arke auf einem USB-Stick mitnehmen, nehmen Sie die portable Version: eine einzelne exe, die aus jedem Ordner läuft. Beide können genau dasselbe, und beide aktualisieren sich selbst.

## Mit Scoop installieren

Wenn Sie [Scoop](https://scoop.sh) benutzen:

```
scoop bucket add arke https://github.com/Koimsurai/scoop-bucket
scoop install arke/arke
```

## Wenn Windows eine Warnung zeigt

Arke ist noch nicht codesigniert, deshalb meldet sich beim ersten Mal wahrscheinlich SmartScreen. Klicken Sie auf „Weitere Informationen“ und dann auf „Trotzdem ausführen“.

> [!WARNING]
> Prüfen Sie vorher, ob die Datei wirklich von dieser Website, von GitHub oder von Scoop stammt. Jemand hat [gefälschte Arke-Seiten ins Netz gestellt, deren Downloads einen Trojaner enthielten](https://github.com/Koimsurai/Arke/issues/1034). Die sind weg, aber es können neue auftauchen. Das echte Arke verlangt beim ersten Start nie Administratorrechte. Wenn Ihres das tut, lehnen Sie ab.

Die SHA-256-Prüfsummen aller Dateien stehen auf der [Release-Seite](https://github.com/Koimsurai/Arke/releases/latest), Sie können also selbst nachprüfen.

## Der erste Start

Die Willkommensseite fragt, welchen Dateimanager Sie bisher benutzt haben, und stellt Arke genauso ein: ein Klick oder zwei zum Öffnen, Ordner vor Dateien oder nicht und so weiter. Es macht nichts, wenn Sie den falschen auswählen. Sie können das alles später in den Einstellungen ändern.

Auf derselben Seite wählen Sie das Aussehen und ob Ordner aus anderen Programmen in Arke aufgehen. Wenn Sie erst einmal beim Datei-Explorer bleiben, können Sie sich später immer noch umentscheiden. Wie, steht unter [Arke als Standard](/docs/default).
