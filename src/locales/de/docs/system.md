# Was Arke an Ihrem PC ändert

Viele haben Sorge, dass ein neuer Dateimanager ihr System durcheinanderbringt. Deshalb steht hier alles, was Arke anfasst. Für eine Funktion, die Sie nicht eingeschaltet haben, tut es nichts.

## Wo die Dateien liegen

Einstellungen, Favoriten, Arbeitsbereiche und Tags liegen in `%APPDATA%\Arke`. Der Suchindex, das Protokoll und heruntergeladene Updates sind größer und müssen nicht gesichert werden, deshalb liegen sie getrennt davon in `%LOCALAPPDATA%\Arke`.

Wenn Sie einer Datei Tags geben, stehen sie auch bei der Datei selbst, neben ihrem Inhalt, an einer Stelle, die Programme normalerweise nicht anzeigen. So sind sie noch da, wenn ein anderes Programm die Datei verschiebt. Inhalt und Änderungsdatum bleiben, wie sie waren.

Kennwörter für SFTP, WebDAV und FTP landen nie in einer Datei. Gespeichert werden sie nur, wenn Sie „Anmeldedaten speichern“ ankreuzen, und dann in der Anmeldeinformationsverwaltung von Windows.

## Welche Funktionen Windows ändern

| Funktion | Was sich ändert |
| --- | --- |
| Beim Anmelden an Windows starten | Eine Verknüpfung im Autostart-Ordner |
| Arke im Startmenü anzeigen | Eine Verknüpfung im Startmenü |
| Der Installer | Ein Eintrag in den Windows-Einstellungen unter Apps. Administratorrechte braucht er nur, um für alle Benutzer zu installieren |
| Live-Updates (Hintergrunddienst) | Ein Dienst namens `ArkeIndex`. Er liest Dateinamen und das Änderungsjournal, nie den Inhalt Ihrer Dateien |
| Ordner in Arke öffnen | Wie Ordner in Ihrem Konto geöffnet werden. Die alten Werte werden vorher gesichert |

Beim letzten Punkt fragt Windows noch einmal nach Administratorrechten. So können auch Programme, die selbst höhere Rechte haben, Ordner in Arke öffnen, etwa der Task-Manager. Wenn Sie „Nein“ wählen, funktioniert alles andere trotzdem, und nur diese wenigen Programme nehmen weiter den Datei-Explorer.

Wenn Sie jeden einzelnen Registrierungsschlüssel sehen wollen, gibt es eine [vollständige Liste](https://github.com/Koimsurai/Arke/blob/main/docs/system-changes.md) (auf Englisch).

## Wann es online geht

Nur, um nach Updates zu suchen und sie herunterzuladen. Beides läuft über GitHub, und Sie können es abschalten. Sonst verbindet sich Arke nur, wenn Sie selbst eine Netzwerkfreigabe, SFTP, WebDAV oder FTP öffnen.

Es gibt keine Telemetrie, ich weiß also nicht, wie Sie Arke benutzen. Wenn etwas kaputtgeht, bin ich wirklich darauf angewiesen, dass Sie es mir sagen.

Diese Website zählt allerdings ihre Besuche, ohne Cookies, und sagt mir Bescheid, wenn auf einer Seite ein Fehler auftritt. Beides bleibt auf meinem eigenen Server.

## Alles wieder zurücksetzen

Wenn Sie Arke nicht mehr wollen, kann es all das rückgängig machen. Nur die Tags, die Sie Ihren Dateien gegeben haben, bleiben an den Dateien. Wie es geht, steht unter [Aktualisieren und entfernen](/docs/update#Arke-entfernen).
