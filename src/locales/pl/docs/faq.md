# Częste pytania

Te pytania dostaję na GitHubie najczęściej. Jeśli nie ma tu twojego pytania, zadaj je w [dyskusjach](https://github.com/Koimsurai/Arke/discussions). Jeśli coś nie działa, najszybciej będzie przez Ustawienia › Informacje i aktualizacje › „Zgłoś problem”: wersja i dziennik uzupełnią się same, nazwy konta, komputera i plików zostaną ukryte, a przed wysłaniem zobaczysz całą treść.

## Czy Arke coś kosztuje?

Nie. Nie ma płatnej wersji, każdy dostaje wszystkie funkcje, nie ma też reklam ani kont. Jeśli chcesz wesprzeć projekt, [tu jest napisane jak](/docs/project#Wesprzyj-Arke).

## Czy mogę go używać w pracy?

Tak. Nie musisz płacić ani pytać mnie o zgodę. AGPL dotyczy sytuacji, w której zmieniasz Arke i przekazujesz go dalej albo udostępniasz zmienioną wersję jako usługę w sieci. Dopiero wtedy musisz opublikować swój kod źródłowy. Samo używanie nie ma żadnych ograniczeń.

## Czy Arke namiesza mi w komputerze?

Arke zmienia coś w Windows dopiero wtedy, gdy włączysz funkcję, która tego wymaga. Co zmienia każda z nich, znajdziesz na stronie [Co Arke zmienia na komputerze](/docs/system), a jeśli nie chcesz już Arke, możesz [usunąć go w całości](/docs/update#Usuwanie-Arke).

## Dlaczego Windows albo antywirus ostrzega przed Arke?

Arke nie ma jeszcze podpisu cyfrowego, więc pliki każdej nowej wersji są dla SmartScreen i antywirusów czymś zupełnie nieznanym. Na [stronie wydania](https://github.com/Koimsurai/Arke/releases/latest) jest SHA-256 i wynik skanowania w VirusTotal dla każdego pliku.

Jeśli chcesz mieć pewność, GitHub CLI sprawdzi, czy plik naprawdę powstał w moim repozytorium:

```
gh attestation verify arke-setup.exe -R Koimsurai/Arke
```

## Skąd mam wiedzieć, że to prawdziwy Arke?

Wersję dla Windows publikuję tylko na GitHubie i w Scoop, a kopia lustrzana jest na SourceForge. Wersja na Linuksa jest na GitHubie i w repozytoriach [arke-packages](https://github.com/Koimsurai/arke-packages). Nic poza tym nie jest moje. Na przykład `arke-explorer.com` i `github.com/arke-file-explorer` zostały przyłapane na [rozdawaniu trojanów](https://github.com/Koimsurai/Arke/issues/1034).

## Win+E otwiera folder użytkownika zamiast dysków

W opcji Ustawienia › Karty i okna › „Nowe okna otwierają się w” wybierz stronę główną. Są tam dyski i ulubione.

## Niektóre pozycje w menu kontekstowym długo się wczytują

Dodają je inne programy i Arke musi czekać, aż odpowiedzą. TortoiseSVN albo dysk w chmurze potrafią potrzebować kilku sekund. Arke od razu pokazuje pozycje, które były tam ostatnim razem, więc możesz je kliknąć bez czekania. Jeśli któraś za każdym razem przekracza limit czasu, zgłoś to.

## Czy wyniki wyszukiwania można pokazać jako ikony?

Jeszcze nie. Wyniki z podfolderów i z całego komputera mają tylko widok szczegółów. Widoki ikon i zdjęć śledzę w zgłoszeniu [#1211](https://github.com/Koimsurai/Arke/issues/1211).

## Pliki nie kopiują się na telefon

Po podłączeniu telefonu z Androidem odblokuj go, a potem w powiadomieniu o USB wybierz „Przesyłanie plików”. iPhone’y i większość aparatów pozwalają komputerowi tylko odczytywać pliki, nigdy ich zapisywać. W Eksploratorze plików jest tak samo.

## Arke się nie otwiera

Dołącz do zgłoszenia dziennik. Bez niego trudno mi ustalić przyczynę. W Windows jest w `%LOCALAPPDATA%\Arke\arke.log`, a w Linuksie w `~/.local/state/arke/arke.log`.

## Czy będzie wersja na Linuksa albo Maca?

Jest już [wersja zapoznawcza na Linuksa](/docs/linux).

Wersja na Maca na pewno powstanie, a pierwsza próba pokazała, że Arke tam działa. Nie mam tylko jeszcze Maca do testów, więc nie mogę podać terminu. O postępach piszę w [#1314](https://github.com/Koimsurai/Arke/discussions/1314).
