# Czego Arke nie robi

Często odmawiam. Wiele osób lubi Arke za prostotę, więc odrzucam wszystko, co by go obciążyło albo spowolniło. Poniżej są najczęstsze prośby i powody, dla których się nie zgadzam.

## Wtyczki

Wtyczka działa wewnątrz Arke, więc gdy się wysypie, wygląda to tak, jakby wysypał się Arke. A gdy interfejs dla wtyczek jest już publiczny, przy każdej zmianie architektury trzeba uważać, żeby nie zepsuć cudzych wtyczek. Dla jednej osoby to za dużo.

Jeśli inne programy mają współpracować z Arke, da się to zrobić już teraz, z zewnątrz: mogą odczytać bieżący folder i zaznaczone pliki albo szukać na całym komputerze. Jak to zrobić, opisuje [przewodnik integracji](https://github.com/Koimsurai/Arke/blob/main/docs/integration.md) (po angielsku).

## Zastępowanie okien Otwórz i Zapisz w innych programach

Windows nie daje na to porządnego sposobu. Trzeba by wstawić kawałek Arke do każdego programu, a to wygląda podejrzanie także dla antywirusów. Jeśli kiedyś to zrobię, będzie to opcja domyślnie wyłączona. Szczegóły są w [tej dyskusji](https://github.com/Koimsurai/Arke/discussions/1288).

## Uruchamianie jako administrator

Menedżer plików jest otwarty cały dzień i zbyt niebezpiecznie byłoby dawać mu na cały ten czas najwyższe uprawnienia. Gdy coś ich wymaga, na przykład zmiana w Program Files, Arke prosi o nie tylko dla tej jednej czynności.

## Menu kontekstowe systemu Windows

Menu systemu Windows czeka na odpowiedź każdego programu, więc im więcej masz zainstalowane, tym jest wolniejsze. Właśnie tego chcę uniknąć.

Pozycje innych programów znajdziesz też w Arke, w „Więcej opcji”. Przytrzymaj `Shift` i kliknij prawym przyciskiem, aby od razu zobaczyć je wszystkie, albo włącz to na stałe w sekcji Ustawienia › Menu kontekstowe. Jeśli używasz tylko kilku, wygodniej przypiąć je do pierwszego poziomu.

## Wyjątki dla jednego programu

Gdyby jakiś program miał w Arke swój wyjątek, Arke psułby się po każdej zmianie w tym programie. Dlatego wszyscy korzystają z tego samego interfejsu.

## Wbudowana przeglądarka

Silnik przeglądarki jest większy niż cały Arke, zużywa dużo pamięci i trzeba w nim ciągle łatać luki w zabezpieczeniach.

## Ustawienie do wszystkiego

Każdy nowy przełącznik to kolejna rzecz, którą wszyscy muszą zrozumieć. Dodaję go tylko wtedy, gdy przyzwyczajenia naprawdę się różnią i nie umiem znaleźć rozwiązania, które pasuje większości.

## Pull requesty, na razie

Wciąż chcę dużo zmienić w architekturze i wyglądzie, więc jeszcze ich nie przyjmuję. Pewnie zmieni się to w okolicach wersji 1.0. Do tego czasu najbardziej pomaga [zgłoszenie](https://github.com/Koimsurai/Arke/issues), w którym napiszesz, co cię zatrzymało. To dla mnie cenniejsze niż gotowe rozwiązanie.
