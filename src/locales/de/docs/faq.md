# Häufige Fragen

Diese Fragen bekomme ich auf GitHub am häufigsten. Wenn Ihre nicht dabei ist, stellen Sie sie in den [Diskussionen](https://github.com/Koimsurai/Arke/discussions). Wenn etwas kaputt ist, geht es am schnellsten über Einstellungen › Info und Updates › „Problem melden“: Version und Protokoll sind dann schon eingetragen, die Namen von Konto, PC und Dateien ausgeblendet, und Sie sehen alles, bevor es abgeschickt wird.

## Kostet Arke etwas?

Nein. Es gibt keine Bezahlversion, alle bekommen alle Funktionen, und es gibt weder Werbung noch Konten. Wenn Sie Arke unterstützen möchten, [geht das so](/docs/project#Arke-unterstützen).

## Darf ich es bei der Arbeit benutzen?

Ja. Sie müssen nichts bezahlen und mich nicht fragen. In der AGPL geht es darum, Arke zu verändern und dann weiterzugeben oder die veränderte Version als Netzwerkdienst anzubieten. Nur dann müssen Sie Ihren Quellcode veröffentlichen. Für die reine Nutzung gibt es keinerlei Einschränkungen.

## Bringt es meinen PC durcheinander?

Für eine Funktion, die Sie nicht eingeschaltet haben, rührt Arke an Windows nichts an. Was jede Funktion ändert, steht unter [Was Arke an Ihrem PC ändert](/docs/system). Und wenn Sie Arke nicht mehr wollen, können Sie es [restlos entfernen](/docs/update#Arke-entfernen).

## Warum warnt mich Windows oder mein Virenscanner?

Arke ist noch nicht codesigniert. SmartScreen und Virenscanner haben die Dateien einer neuen Version deshalb noch nie gesehen. Auf der [Release-Seite](https://github.com/Koimsurai/Arke/releases/latest) finden Sie zu jeder Datei die SHA-256-Prüfsumme und den VirusTotal-Scan.

Wenn Sie sichergehen wollen, sagt Ihnen die GitHub-CLI, ob eine Datei wirklich aus meinem Repository gebaut wurde:

```
gh attestation verify arke-setup.exe -R Koimsurai/Arke
```

## Woher weiß ich, dass mein Download das echte Arke ist?

Die Windows-Version veröffentliche ich nur auf GitHub und Scoop, mit einem Spiegel auf SourceForge. Die Linux-Version gibt es auf GitHub und in den Repositorys von [arke-packages](https://github.com/Koimsurai/arke-packages). Alles, was woanders liegt, ist nicht von mir. `arke-explorer.com` und `github.com/arke-file-explorer` zum Beispiel wurden dabei erwischt, wie sie [Trojaner verbreiteten](https://github.com/Koimsurai/Arke/issues/1034).

## Win+E öffnet meinen Benutzerordner statt der Laufwerke

Stellen Sie unter Einstellungen › Registerkarten und Fenster „Neue Fenster öffnen“ auf „Start“. Dort sind Ihre Laufwerke und Favoriten.

## Manche Einträge im Kontextmenü brauchen ewig

Die kommen von anderen Programmen, und Arke muss auf deren Antwort warten. Bei TortoiseSVN oder einem Cloud-Laufwerk kann das mehrere Sekunden dauern. Arke zeigt die Einträge vom letzten Mal sofort an, Sie können also klicken, ohne zu warten. Wenn bei einem jedes Mal die Zeit abläuft, melden Sie es bitte.

## Lassen sich Suchergebnisse als Symbole anzeigen?

Noch nicht. Für Ergebnisse aus Unterordnern und vom ganzen PC gibt es nur die Ansicht „Details“. Um Symbole und Fotos geht es in [#1211](https://github.com/Koimsurai/Arke/issues/1211).

## Dateien lassen sich nicht auf mein Smartphone kopieren

Entsperren Sie Ihr Android-Gerät, nachdem Sie es angeschlossen haben, und wählen Sie dann in der USB-Benachrichtigung „Dateiübertragung“. Bei iPhones und den meisten Kameras darf ein PC Dateien nur lesen, nie schreiben. Im Datei-Explorer ist das genauso.

## Arke lässt sich nicht öffnen

Hängen Sie bitte das Protokoll an Ihr Issue an. Ohne das Protokoll finde ich kaum heraus, woran es liegt. Sie finden es unter Windows in `%LOCALAPPDATA%\Arke\arke.log` und unter Linux in `~/.local/state/arke/arke.log`.

## Wird es eine Version für Linux oder Mac geben?

Für Linux gibt es schon eine [Vorschau](/docs/linux).

Eine für den Mac mache ich auf jeden Fall, und ein erster Versuch hat gezeigt, dass Arke dort läuft. Ich habe nur noch keinen Mac zum Testen, deshalb kann ich keinen Termin nennen. Neuigkeiten schreibe ich in [#1314](https://github.com/Koimsurai/Arke/discussions/1314).
