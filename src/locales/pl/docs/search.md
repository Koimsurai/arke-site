# Składnia wyszukiwania

`Ctrl+F` szuka w bieżącym folderze, `Ctrl+Shift+F` także w jego podfolderach, a `Ctrl+K` na całym komputerze. Wszystkie trzy rozumieją to samo, a wypróbować je możesz w polu poniżej.

## Szukanie po nazwie

Jeśli wpiszesz kilka słów, Arke znajdzie pliki, które mają je wszystkie, w dowolnej kolejności.

Wystarczy też kilka liter: `rprt` znajduje `report`. Takie wyniki czekają zwykle pod „Podobne wyniki”, żeby nie mieszały się z dokładnymi, i pojawiają się od razu tylko wtedy, gdy nie ma nic innego. Jeśli nie chcesz ich widzieć, wpisz na początku apostrof, na przykład `'report`.

`*` i `?` działają jak w Eksploratorze plików: `*` zastępuje dowolną liczbę znaków, a `?` dokładnie jeden. Gdy ich używasz, trzeba opisać całą nazwę. Aby znaleźć pliki, które zaczynają się od report, wpisz `report*`. Zapytanie `report?` szuka słowa report, po którym jest dokładnie jeden znak.

## Rozmiary słowami

Jeśli nie pamiętasz liczb, wpisz po `size:` jedno z tych słów. Znaczą to samo co w Everything:

| Słowo | Rozmiar pliku |
| --- | --- |
| `empty` | 0 |
| `tiny` | Do 10 KB |
| `small` | Od 10 KB do 100 KB |
| `medium` | Od 100 KB do 1 MB |
| `large` | Od 1 MB do 16 MB |
| `huge` | Od 16 MB do 128 MB |
| `gigantic` | Ponad 128 MB |

## Kolejność wyników

Jeśli wpiszesz same filtry, bez nazwy, najpierw są najnowsze pliki, bo wtedy zwykle szuka się czegoś z ostatnich dni. Gdy [szukasz na całym komputerze](/docs/computer), na górze są pliki, które często otwierasz.
