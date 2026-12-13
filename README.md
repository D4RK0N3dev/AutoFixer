# AutoFixer „Moje auto”

Ekran główny dla kierowcy i drawer „Porada Adama”. Odpowiada na jedno pytanie: **co w moim aucie trzeba zrobić najpierw**.

| Start | Po trzech „+500 km” | Nic pilnego | Porada Adama |
|---|---|---|---|
| ![Ekran główny](docs/img/home.jpg) | ![Klocki po terminie](docs/img/overdue.jpg) | ![Wszystko w porządku](docs/img/all-good.jpg) | ![Drawer z poradą](docs/img/drawer.jpg) |

Szare kółko z zębatką na zrzutach to przycisk Expo Go, nie część aplikacji. Na iPhonie jest niebieskie.

**Nagrania:**
- [demo.mp4](docs/media/demo.mp4): emulator Androida, 45 s. Znacznik w lewym górnym rogu pokazuje nazwę haptyki; w aplikacji jest domyślnie wyłączony.
- [demo-iphone.mp4](docs/media/demo-iphone.mp4): iPhone 16 Pro, 50 s, 60 kl./s. Najlepiej oddaje płynność ruchu.

**Zapis sesji z AI:** [claude-export-full.md](claude-export-full.md) to cała rozmowa, odtworzona z lokalnego logu. [claude-export.txt](claude-export.txt) to oryginalny `/export`, który objął tylko końcówkę.

## Wymagania
- **Node:** 22.13 lub nowszy z linii 22, 24.3 lub nowszy z linii 24, albo 26 i nowszy. Takie zakresy podają Expo 58 i React Native 0.88.
- **Symulator iOS, emulator Androida albo telefon z Expo Go** obsługującym SDK 58. Własny build nie jest potrzebny.

## Uruchomienie
```
npm install
npx expo start
```
Potem naciśnij `i` (symulator iOS) albo `a` (emulator Androida). Na telefonie zeskanuj kod QR; telefon i komputer muszą być w tej samej sieci.

**Co sprawdzić w minutę:**
1. Dotknij „+500 km” dwa razy w Octavii: klocki przechodzą z „800 km do wymiany” w „200 km po terminie”. Strzałka obok cofa zmianę.
2. Przełącz na Toyotę: ten sam ekran, gdy nic nie jest pilne.
3. Dotknij „Zapytaj Adama” na dole strony: losowa porada, obraz i koszty z 12 miesięcy. Pytania nad przyciskiem dają poradę na swój temat.
4. Zamknij drawer gestem, przyciskiem, tapnięciem w tło albo systemowym „wstecz”. Można go złapać w locie i pociągnąć w górę.

## Decyzje
Ekran główny odpowiada na jedno pytanie: co w moim aucie trzeba zrobić najpierw. Na górze jest auto z przebiegiem, a pod nim jedna duża karta z najpilniejszą rzeczą: ile kilometrów zostało i ile kosztuje zrobienie tego samemu albo w warsztacie. Bezpieczeństwo ma pierwszeństwo przed terminem, więc klocki wyprzedzają filtr kabinowy, nawet gdy filtr jest już po terminie. Gdy nic nie jest pilne, ekran mówi to wprost i pokazuje, co będzie następne. Drawer „Porada Adama” napisałem na Reanimated i Gesture Handler bez gotowej biblioteki, bo chciałem mieć kontrolę nad sprężyną, progiem zamknięcia i haptyką.

## Workflow z AI
Pracowałem z Claude Code: najpierw plan i ryzyka, potem fazy, każda na osobnej gałęzi i z PR (dwie ostatnie połączyłem). Główny model pisał kod, a testy na emulatorze i zrzuty robił tańszy subagent. Sam przeglądałem kod i PR-y, a ruch i haptykę sprawdzałem na iPhonie 16 Pro i Motoroli Moto G60. Po tych testach zleciłem poprawki: nierówne cyfry licznika, przeskakujące przyciski przy przebiegu i za małe ikony. Kazałem też sprawdzić w źródłach porady, które model napisał z ogólnej wiedzy, i przywrócić haptykę na Androidzie, gdy ją wyłączył.

## Struktura katalogów
```
src/
  app/          trasa i główny layout, bez logiki UI
  data/         JSON i parsery, które wskazują dokładne błędne pole
  domain/       czysta logika bez Reacta: statusy, kolejność, porady, koszty
  components/   wspólne elementy; Drawer.tsx zna gest i sprężynę, nie zna treści
  features/
    home/       ekran główny
    advice/     treść drawera i wykres kosztów
  lib/          haptyka i analityka
  theme/        kolory, typografia, odstępy, sprężyny
assets/         ikony i obraz do porady
docs/           plan, uwagi, haptyka, źródła danych
ref/            materiały o marce (zrzuty strony)
scripts/        zrzut z emulatora, typecheck uruchamiany przez hook Claude Code
```

## Haptyka
Ekran zgłasza zdarzenie, a `src/lib/haptics.ts` dobiera efekt do platformy.

| Zdarzenie | iOS | Android |
|---|---|---|
| Zmiana przebiegu | 3 × `selection` | `Context_Click` |
| Zmiana auta | `selection` | `Context_Click` |
| Pozycja przechodzi w „Po terminie” | `notification Warning` | `Reject`, poniżej Androida 11 `Long_Press` |
| Dotknięcie „Zapytaj Adama” | `impact Light` | `Virtual_Key` |
| Drawer ustalił się otwarty | `impact Medium` | `Context_Click` |
| Palec minął próg zamknięcia (raz na gest) | `selection` | `Clock_Tick` |
| Zamknięcie drawera | `impact Light` | `Virtual_Key` |

Na Androidzie są tylko krótkie efekty systemowe, w odstępie co najmniej 100 ms. `impactAsync` to tam zwykła wibracja, która na słabszym silniku buczy. Obserwacje z telefonów i propozycja ustawienia: [docs/HAPTICS.md](docs/HAPTICS.md).

### Podgląd haptyki na ekranie
```
EXPO_PUBLIC_SHOW_HAPTIC_HUD=1 npx expo start
```
W lewym górnym rogu pojawia się na ok. 1 s nazwa każdej haptyki. Przydaje się w symulatorze i na nagraniu. Domyślnie wyłączone.

## Testy
```
npx jest            # logika, parsery danych, fizyka drawera, haptyka
npx tsc --noEmit
npx expo-doctor
```

## Testowane na
- **Emulator Androida** (Android 16, 1080×2400), także przy innych gęstościach ekranu i czcionce do 200%
- **Fizyczny Android** (Motorola Moto G60) przez Expo Go
- **iPhone 16 Pro** przez Expo Go

Symulatora iOS nie testowałem, bo pracuję na Linuksie. Szczegóły, co sprawdzono na którym urządzeniu: [docs/NOTES.md](docs/NOTES.md).

## Czego nie zdążyłem i co bym zrobił dalej
- **Prawdziwy Adam na LLM.** Teraz porady są losowane z 12 gotowych. Model odpowiadałby na pytania, znając auto, przebieg i historię serwisu.
- **Zapis stanu.** Po ponownym uruchomieniu wraca przebieg startowy.
- **Analityka w PostHog.** Zdarzenia są już typowane w `src/lib/analytics.ts`, ale trafiają tylko do konsoli.
- **Zdjęcia do porad.** Teraz wszystkie porady mają jedną ilustrację tarczy. Docelowo każdy temat ma swoje zdjęcie.
- **Ekran części.** Przyciski części na razie tylko zapisują zdarzenie.
- **Dotykany wykres**, który pokazuje kwotę wybranego miesiąca.
- **Ustawienie wibracji**, na Androidzie domyślnie zależne od jakości silnika.

## Dane
Auta, VIN-y, przebiegi i historia kosztów są fikcyjne. Interwały, ceny i porady mają źródła w [docs/DATA_SOURCES.md](docs/DATA_SOURCES.md).
