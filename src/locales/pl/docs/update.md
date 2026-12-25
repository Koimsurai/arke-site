# Aktualizacja i usuwanie

Mniej więcej co godzinę Arke sprawdza na GitHubie, czy jest nowa wersja. Jeśli jest, pobiera ją w tle i przełącza się na nią przy następnym uruchomieniu Arke. Co nowego w każdej wersji, mówi [lista zmian](/changelog).

## Kiedy się nie aktualizuje

Arke nie aktualizuje się, gdy coś kopiujesz, i nie pobiera niczego przez połączenie taryfowe, na przykład hotspot z telefonu.

Jeśli w ogóle nie chcesz automatycznych aktualizacji, wyłącz je w sekcji Ustawienia › Informacje i aktualizacje.

## Gdy antywirus blokuje Arke

Bez podpisu każda nowa wersja wygląda jak zupełnie nieznany plik, a niektóre antywirusy najpierw blokują, a potem pytają. Jeśli aktualizacja zostanie zablokowana w połowie, Arke wraca do poprzedniej wersji i informuje o tym. Zezwól na `arke.exe` w antywirusie i zaktualizuj ponownie.

## Usuwanie Arke

Użyj „Usuń Arke z tego komputera” w sekcji Ustawienia › Informacje i aktualizacje. Najpierw zobaczysz, co zostanie usunięte. Potem foldery znów otwierają się w Eksploratorze plików, a usługa, skróty, zapisane hasła i wszystkie dane znikają. Jeśli myślisz, że kiedyś wrócisz, zaznacz „Zachowaj moje ustawienia”.

Jeśli Arke jest zainstalowany przez Scoop, uruchom na koniec:

```
scoop uninstall arke
```
