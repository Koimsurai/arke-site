# Co Arke zmienia na komputerze

Wiele osób obawia się, że nowy menedżer plików namiesza w systemie, więc tutaj jest wszystko, czego Arke dotyka. Dopóki nie włączysz danej funkcji, Arke niczego dla niej nie zmienia.

## Gdzie są pliki

Ustawienia, ulubione, obszary robocze i tagi są w `%APPDATA%\Arke`. Indeks wyszukiwania, dziennik i pobrane aktualizacje są większe i nie wymagają kopii zapasowej, dlatego leżą osobno, w `%LOCALAPPDATA%\Arke`.

Gdy nadasz plikowi tag, zapisuje się on też obok zawartości pliku, w miejscu, którego programy zwykle nie pokazują. Dzięki temu tag zostaje, nawet gdy plik przeniesie inny program. Zawartość i data modyfikacji się nie zmieniają.

Hasła do SFTP, WebDAV i FTP nigdy nie trafiają do pliku. Zapisują się tylko wtedy, gdy zaznaczysz „Zapamiętaj moje poświadczenia”, i to w Menedżerze poświadczeń systemu Windows.

## Które funkcje zmieniają coś w Windows

| Funkcja | Co się zmienia |
| --- | --- |
| Uruchamiaj po zalogowaniu do systemu Windows | Skrót w folderze Autostart |
| Pokaż Arke w menu Start | Skrót w menu Start |
| Instalator | Wpis w systemie Windows, w sekcji Ustawienia › Aplikacje. Uprawnienia administratora są potrzebne tylko do instalacji dla wszystkich użytkowników |
| Aktualizacje na żywo (usługa w tle) | Usługa o nazwie `ArkeIndex`. Czyta nazwy plików i dziennik zmian, nigdy zawartość plików |
| Otwieraj foldery w Arke | Sposób otwierania folderów na twoim koncie. Wcześniejsze wartości trafiają najpierw do kopii zapasowej |

Ostatnia funkcja jeszcze raz prosi o uprawnienia administratora, żeby także programy z wyższymi uprawnieniami, na przykład Menedżer zadań, mogły otwierać foldery w Arke. Jeśli wybierzesz Nie, cała reszta będzie działać, a tylko tych kilka programów zostanie przy Eksploratorze plików.

Jeśli chcesz zobaczyć każdy klucz rejestru, jest [pełna lista](https://github.com/Koimsurai/Arke/blob/main/docs/system-changes.md) (po angielsku).

## Kiedy łączy się z internetem

Tylko po to, żeby sprawdzić aktualizacje i je pobrać. Jedno i drugie idzie przez GitHub i można to wyłączyć. Poza tym Arke łączy się tylko wtedy, gdy to ty otwierasz udział sieciowy, SFTP, WebDAV lub FTP.

Nie ma telemetrii, więc nie wiem, jak używasz Arke. Gdy coś się zepsuje, naprawdę potrzebuję wiadomości od ciebie.

Za to ta witryna liczy odwiedziny, bez plików cookie, i daje mi znać, gdy strona się zepsuje. Jedno i drugie zostaje na moim własnym serwerze.

## Przywróć wszystko

Jeśli nie chcesz już Arke, potrafi on cofnąć wszystko, co jest opisane powyżej, tylko tagi zostaną przy twoich plikach. Jak to zrobić, pokazuje strona [Aktualizacja i usuwanie](/docs/update#Usuwanie-Arke).
