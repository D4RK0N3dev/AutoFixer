# Uwagi po fazach 3 i 4

## Co i gdzie sprawdzono
| Zakres | Emulator Android | Moto G60 i iPhone 16 Pro |
|---|---|---|
| Ekran główny: układ, oba auta, „+500 km”, „Cofnij” | tak | tak, przed ostatnimi poprawkami układu |
| Płynność ruchu ekranu głównego | – | tak, bardzo dobra na obu |
| Haptyka ekranu głównego | nie da się | tak: iPhone bardzo dobrze, Moto o wiele gorzej ([HAPTICS.md](HAPTICS.md)) |
| Szerokości 320–432 dp i czcionka 100–200% | tak, 6 wariantów | – |
| Drawer: porady, cztery sposoby zamykania, nagranie otwarcia | tak | tak, działa na obu |
| Haptyka drawera | tylko nazwy w Haptic HUD | brak osobnej oceny |
| Ograniczenie ruchu w systemie | tak | nie sprawdzono |

Symulatora iOS nie było, bo projekt powstał na Linuksie.

## Znane ograniczenia
- **Grafika zamiast zdjęcia.** `assets/brake.jpg` to prosta ilustracja tarczy. Zdjęcie na wolnej licencji można podmienić pod tą samą nazwą, a autora dopisać w README.
- **Jeden obraz dla wszystkich porad.** Tarcza jest też przy poradzie o oleju.
- **Mało obrazu na ekranie głównym.** Strona AutoFixer ma przekrój auta i zdjęcia. Tu świadomie jest prościej, więc części różnią się tylko marką i ceną.
- **Wykres nie reaguje na dotyk.** Widać sumę i przebieg, ale nie kwotę z danego miesiąca.
- **Przyciski części** na razie tylko zapisują zdarzenie w konsoli. Nie ma ekranu części.
- **Przebieg nie jest zapisywany.** Po ponownym uruchomieniu wraca wartość startowa.
- **Dane mają termin.** Daty serwisów są stałe i dobrane tak, że oba stany ekranu utrzymają się do połowy maja 2027.

## Decyzje, które warto znać
- **Bezpieczeństwo przed terminem.** Klocki, którym zostało 800 km, wyprzedzają filtr kabinowy po terminie.
- **Drawer jest napisany ręcznie** na Reanimated 4 i Gesture Handler. Steruje nim jedna wartość: pozycja panelu. Z niej wynika też przyciemnienie tła.
- **Wykres pokazuje sumę narastająco**, bo w większości miesięcy koszt to 0 zł.
- **Szybkie zamknięcie na Androidzie daje jedno drgnięcie.** Impulsy dzieli co najmniej 100 ms, więc próg i zamknięcie tuż po nim nie wibrują osobno.
- **Duży tekst lub wąski ekran przełącza układ na pionowy.** Decyduje szerokość podzielona przez skalę czcionki. Nagłówki rosną do 130%, reszta tekstu do 200%.
- **Miejsce na „Cofnij” jest zarezerwowane.** Dzięki temu „+500 km” nie przesuwa się, gdy przycisk się pojawia.
- **Pasek zużycia liczy to, co kończy się pierwsze:** kilometry albo czas. Dzięki temu zgadza się z tekstem obok.
- **Wysokości cyfr licznika to pełne piksele.** Przy ułamkach cyfry rozjeżdżały się w pionie nawet o 4 px.
- **Momentu dokręcania kół w Yarisie nie podajemy**, bo nie udało się go potwierdzić.

## Co dalej
Ocenić haptykę drawera osobno na iPhonie i na Moto G60. Sprężyny drawera stroi się w `src/theme/tokens.ts` (`drawerOpen`, `drawerClose`). Pozostałe pomysły są w [README](../README.md).
