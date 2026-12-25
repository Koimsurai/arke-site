# Ustaw Arke jako domyślny

Włącz „Otwieraj foldery w Arke” w sekcji Ustawienia › Integracja. Foldery otwierane przez inne programy będą się wtedy pojawiać w Arke, także po wybraniu „Pokaż w folderze” w przeglądarce. Jeśli kiedyś zechcesz wrócić do Eksploratora plików, wyłącz tę opcję i wszystko będzie jak dawniej.

## Win+E też może otwierać Arke

Służy do tego osobny przełącznik tuż pod spodem, „Win+E i ikona Eksploratora plików również otwierają Arke”. Trzeba go włączyć oddzielnie.

Jeśli mimo to otwiera się Eksplorator plików, to najpewniej przez zmianę w samym Windows. Od końca 2026 roku niektóre komputery przekazują Win+E prosto do Eksploratora plików i nie pytają, którego programu użyć. Dopóki Arke działa, potrafi to jeszcze przechwycić, więc zostaw włączoną opcję Ustawienia › Ogólne › „Pozostaw uruchomiony po zamknięciu okien”. Na ikonę Eksploratora plików na pasku zadań Arke nie ma już wpływu. Odepnij ją i przypnij zamiast niej Arke.

## Przy otwieraniu folderu z pulpitu miga Eksplorator plików

Pulpit jest tak naprawdę częścią Eksploratora plików. Na niektórych komputerach sam otwiera foldery, więc Arke musi poczekać, aż okno się pojawi, i dopiero wtedy może je przejąć i zamknąć. Dlatego widać je przez chwilę. Przy folderach otwieranych skądkolwiek indziej tak się nie dzieje. Sprawę śledzę w zgłoszeniu [#1862](https://github.com/Koimsurai/Arke/issues/1862).

## Z QTTabBar niektóre foldery nie otwierają się w Arke

QTTabBar zamienia nowe okna Eksploratora plików w karty, więc Arke nie widzi żadnego nowego okna, które mógłby przejąć. Te dwie funkcje przeszkadzają sobie nawzajem i trzeba wybrać jedną: wyłącz w QTTabBar otwieranie nowych okien jako kart albo wyłącz „Otwieraj foldery w Arke”.

## Dlaczego okna Otwórz i Zapisz w innych programach się nie zmieniają

Te okna działają wewnątrz innego programu. Żeby je zastąpić, trzeba by wstawić kawałek Arke do każdego programu na komputerze. Gdyby coś poszło nie tak, zepsułaby się przeglądarka albo Word i nikt by się nie domyślił, że to wina Arke. Temat kosztował mnie już sporo czasu. Co udało się ustalić i co na razie o tym myślę, opisuję w [tej dyskusji](https://github.com/Koimsurai/Arke/discussions/1288).

## Po usunięciu pliku exe foldery się nie otwierają

Jeśli w chwili usunięcia pliku opcja „Otwieraj foldery w Arke” była włączona, Windows dalej szuka Arke, którego już nie ma. Pobierz go jeszcze raz (wystarczy wersja przenośna) i uruchom w terminalu:

```
arke --restore-explorer
```

Foldery znów będą się otwierać w Eksploratorze plików, a tę kopię Arke możesz potem usunąć.
