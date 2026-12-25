# Instalacja

Arke działa w Windows 11 oraz w Windows 10 od wersji 1809. Jest darmowy i nie wymaga konta. Jest też [wersja zapoznawcza na Linuksa](/docs/linux).

## Który plik pobrać

| Komputer | Instalator | Wersja przenośna |
| --- | --- | --- |
| Większość komputerów | [arke-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-setup.exe) | [arke.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke.exe) |
| Laptopy z procesorem ARM, na przykład Snapdragon | [arke-arm64-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64-setup.exe) | [arke-arm64.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64.exe) |

Dla większości osób najlepszy będzie instalator. Instalacja tylko dla siebie nie wymaga uprawnień administratora. Jeśli chcesz się tylko rozejrzeć albo nosić Arke na pendrivie, weź wersję przenośną: jeden plik exe, który działa z dowolnego miejsca. Obie wersje robią dokładnie to samo i obie same się aktualizują.

## Instalacja przez Scoop

Jeśli używasz [Scoop](https://scoop.sh):

```
scoop bucket add arke https://github.com/Koimsurai/scoop-bucket
scoop install arke/arke
```

## Jeśli Windows pokaże ostrzeżenie

Arke nie ma jeszcze podpisu cyfrowego, więc za pierwszym razem pewnie pojawi się SmartScreen. Wybierz „Więcej informacji”, a potem „Uruchom mimo to”.

> [!WARNING]
> Zanim to zrobisz, upewnij się, że plik pochodzi z tej strony, z GitHuba albo ze Scoop. Ktoś [postawił fałszywe strony Arke, z których pobierało się trojana](https://github.com/Koimsurai/Arke/issues/1034). Już ich nie ma, ale mogą pojawić się nowe. Prawdziwy Arke nigdy nie prosi o uprawnienia administratora przy pierwszym uruchomieniu. Jeśli twój prosi, odmów.

SHA-256 każdego pliku jest na [stronie wydania](https://github.com/Koimsurai/Arke/releases/latest), więc możesz go sprawdzić samodzielnie.

## Pierwsze uruchomienie

Strona powitalna pyta, jakiego menedżera plików używasz do tej pory, i ustawia Arke tak samo: otwieranie jednym lub dwoma kliknięciami, foldery przed plikami lub nie i tak dalej. Jeśli wybierzesz nie ten, co trzeba, nic nie szkodzi. Wszystko możesz później zmienić w Ustawieniach.

Na tej samej stronie wybierasz wygląd i decydujesz, czy foldery z innych programów mają się otwierać w Arke. Jeśli na razie zostaniesz przy Eksploratorze plików, możesz to zmienić później: zobacz [Ustaw Arke jako domyślny](/docs/default).
