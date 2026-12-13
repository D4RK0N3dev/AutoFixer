# AutoFixer „Moje auto”: plan na 2 h

## Zmiany w trakcie prac
Plan poniżej jest punktem wyjścia. W trakcie zmieniło się:
- **Fazy 3 i 4 są połączone** w jeden PR, bo kończył się czas.
- **Drawer:** otwarcie `damping 20, stiffness 200`, haptyka według tabeli w [HAPTICS.md](HAPTICS.md), a nie według tabeli poniżej.
- **Wykres** to linia SVG z sumą narastająco, a nie słupki.
- **Zdjęcia nie ma.** Zastępuje je ilustracja w `assets/brake.jpg`.
- **Nazwy plików** częściowo się różnią. Aktualny podział kodu jest w [README](../README.md), a uwagi i ograniczenia w [NOTES.md](NOTES.md).

## Context
Zadanie rekrutacyjne: ekran główny dla kierowcy i drawer z losową poradą, obrazem i wykresem. Oceniane są smak, ruch i haptyka, pomysł, kod i transkrypt. Ekran odpowiada na jedno pytanie: **co w moim aucie trzeba zrobić najpierw**. Repo jest puste (tylko `CLAUDE.md` i `ref/`).

**Po akceptacji tego planu robię wyłącznie fazę 0 i się zatrzymuję.** Projekt Expo powstaje dopiero w fazie 1.

## 0. Marka (zrzuty z `ref/`, kolory zmierzone z pikseli)
| Element | Odczyt |
|---|---|
| Baza | granat `#1B2431` (nagłówek, ciemne sekcje) |
| Akcent | pomarańcz `#EA580C` (przyciski, jedno wyróżnienie w nagłówku) |
| Tła | biel, chłodna szarość ok. `#F1F4F9`, brzoskwinia ok. `#FFF3EA` pod ikonami |
| Karty | płaskie, białe lub granatowe, promień ok. 8, cienka ramka, prawie bez cienia; kafelki ikon ok. 12–16 |
| Przyciski | pełny pomarańcz, biały tekst, promień ok. 4–6, bez gradientu; pigułki tylko jako znaczki |
| Typografia | Montserrat: 700+ w nagłówkach, 400 w tekście; mały pomarańczowy nadtytuł wersalikami |
| Ton | na „Ty”, krótko, konkret i liczby: „Pokażemy Ci pasujące części”, „nie musisz znać jej nazwy” |

Wnioski dla UI:
- Pomarańcz ma kontrast ok. 3,6:1 na bieli i ok. 4,4:1 na granacie. Używam go do CTA, ikon i dużego tekstu, nie do drobnego.
- **Pomarańcz to marka, nie status.** „Po terminie” = czerwień, „Wkrótce” = ciemny bursztyn, „OK” = zieleń. Status ma zawsze także ikonę i słowo.

## 1. Struktura i typy
```
src/
  app/       _layout.tsx (fonty, GestureHandlerRootView, Stack)  index.tsx (HomeScreen)
  data/      garage.json  tips.json  images.ts (ImageKey -> require)  index.ts (parseGarage/parseTips)
  domain/    types.ts  service.ts  tips.ts  costs.ts  format.ts  __tests__/
  theme/     tokens.ts (kolory, odstępy, promienie, typografia, cienie, sprężyny)
  lib/       haptics.ts  analytics.ts
  components/ AppText  Button  Chip  StatusPill  WearBar  AnimatedNumber  Drawer/
  features/
    home/    HomeScreen  useGarage  CarHeader  UrgentCard  ServiceList  PartsCarousel  AskAdam
    advice/  AdviceDrawer  CostChart
assets/  brake.jpg      scripts/ shot.sh
```
`components/Drawer` zna tylko gest, sprężynę i tło. `features/advice` zna treść. Szablon `default@sdk-58` daje expo-router; zostaje z jedną trasą, a `src/app` nie zawiera logiki UI.

Typy są w `src/domain/types.ts`: `Garage { cars }` → `Car` → `ServiceItem` (interwał km i opcjonalnie miesięcy, ostatni serwis, `critical`, „zrobisz sam”, koszt w warsztacie, 2–3 części) oraz `Tip` z `serviceItemId` albo `null`. Status nigdy nie trafia do JSON.

Czyste funkcje w `domain`:
- `getItemStatus(item, currentKm, today)` → `{ remainingKm, remainingDays, wear, status }`
- `sortByUrgency`, `getPriority` (`null`, gdy wszystko OK), `pickRandomTip(tips, lastId)`
- później, razem z UI: formatowanie liczb i historia kosztów do wykresu

Decyzje w danych:
- **Dwa auta, dwa stany ekranu.** Octavia ma robotę do zrobienia, Yaris Hybrid jest w porządku i pokazuje „najbliżej: wymiana oleju”.
- **Próg „Wkrótce” to ≤ 3000 km albo ≤ 30 dni.** Równo 0 km znaczy „teraz”, a „Po terminie” zaczyna się od −1.
- **Ranking: krytyczne przed resztą.** Klocki, którym zostało 800 km, wyprzedzają filtr kabinowy po terminie. Potem zapas km.
- **Demo działa po dwóch tapnięciach.** Octavia, przebieg 187 400, klocki do 188 200: start „zostało 800 km”, +500 → 300 km, +500 → „200 km po terminie”.
- **Chip nie może dać porady nie na temat.** Każdy chip jest powiązany z pozycją serwisową, a losowanie idzie w puli tej pozycji bez powtórki ostatniej porady. 12 porad: po 3 o klockach, oleju i filtrze kabinowym oraz 3 ogólne.
- **`monthsAgo` zamiast dat**, żeby wykres nie zestarzał się, gdy rekruter odpali projekt za miesiąc.
- **Interwał km i czas, co pierwsze.** Daty serwisów są stałe, ale dobrane tak, że oba stany ekranu utrzymają się do połowy maja 2027.
- JSON przechodzi przez `parse*`, bo import JSON poszerza unie do `string`. Błąd wskazuje dokładne pole, np. `cars[0].vin`.
- VIN, ceny i części są fikcyjne i tak opisane w README.

## 2. Fazy

### Faza 0: konfiguracja repo (teraz, bez Expo i bez instalowania czegokolwiek)
| Plik | Co |
|---|---|
| `.gitignore` | `node_modules`, `.expo`, `shots/`, `.env*`, `.claude/settings.local.json` itp. |
| `.claude/agents/emulator-tester.md` | subagent z `model: haiku`: uruchamia emulator i aplikację, klika, robi zrzuty, zbiera logi; nie edytuje kodu |
| `.claude/settings.json` | wąska lista dozwolonych komend, żeby testy nie stały na pytaniach o zgodę: `tsc --noEmit`, `jest`, `expo-doctor`, `scripts/shot.sh`, `adb devices`, `adb shell input`, `adb shell settings get` |
| `scripts/shot.sh` | `CLAUDE.md` już się do niego odwołuje, a pliku nie ma |
| `CLAUDE.md` | dopisane krótkie zasady: delegowanie do Haiku, haptyka per platforma, nowe API (`usePanGesture`, `scheduleOnRN`), gałąź i PR na fazę |
| `docs/PLAN.md` | ten plan w repo, widoczny dla rekruterów |

**Gotowe, gdy:** pliki istnieją, `bash -n scripts/shot.sh` i JSON są poprawne, a w repo nie ma `package.json`. Wtedy daję Ci znać i **czekam na zgodę na commit i PR**.

**PR wymaga gałęzi bazowej, a zdalne repo jest całkiem puste.** Po Twojej zgodzie: jeden minimalny commit na `main` z samym `.gitignore` i push, potem gałąź `phase-0-setup` z całą resztą (także `CLAUDE.md` i `ref/`) i PR do `main`. Sprawdzasz i merge'ujesz Ty. Kolejne fazy tak samo: gałąź → PR → Twój merge.

### Podział pracy między modele
- **Haiku (subagent):** emulator, tapnięcia według podanego scenariusza, zrzuty, logi, uruchamianie `tsc`/`jest`/`expo-doctor`, proste porządki. Zwraca: krok → wynik → ścieżka zrzutu, bez ocen estetycznych.
- **Główny model:** kod, decyzje, ocena zrzutów i diagnoza błędów.
- **Ty:** haptyka i odczucie ruchu na telefonach.

### Urządzenia testowe
| Urządzenie | Do czego |
|---|---|
| Emulator `pixel` (Android 16 / API 36, 1080×2400, 60 Hz) | układ, logika, zrzuty; obsługuje Haiku |
| Motorola Moto G60 | dolna granica: haptyka na słabszym silniku, płynność, starszy Android |
| iPhone 16 Pro | wzorzec: haptyka Taptic, Dynamic Island, iOS |

Wpisuję je do `CLAUDE.md` w fazie 0.

### Fazy 1–5
| # | Czas | Zakres | Gotowe, gdy |
|---|---|---|---|
| 1. Fundament | 15 min | `default@sdk-58` bez przykładowych ekranów; biblioteki przez `expo install`; Stop hook z `tsc`; próbny ekran: kwadrat pulsujący na `withSpring` | aplikacja startuje na emulatorze, `tsc` i `expo-doctor` czyste; hook zawraca przy błędzie typu |
| 2. Dane i logika | 20 min | typy, JSON, parsery, `domain`, testy | testy: granice 3000/0/−1 km i 30/0/−1 dni, ranking, przejście po dwóch „+500”, brak powtórki porady, poprawność obu JSON-ów |
| 3. Ekran główny | 35 min | fonty i pełne tokeny, **porównanie haptyki na Moto G60**, nagłówek auta, duża karta, lista, karuzela, „+500 km” z „Cofnij”, chipy | całość z danych; drugie tapnięcie zmienia kartę na „Po terminie” z animacją i haptyką; zrzut wygląda dobrze przy 1080×2400 i dużej czcionce |
| 4. Drawer | 30 min | własny drawer, porada, zdjęcie, wykres | zamyka się gestem, tłem, przyciskiem i systemowym „wstecz”; da się go złapać w locie; 10 otwarć bez powtórki pod rząd; działa z reduced motion |
| 5. Szlif i oddanie | 20 min | poprawki z iPhone'a, README, nagranie, transkrypt | świeży klon + `npm ci` + `npx expo start` działa; `tsc`, `jest`, `expo-doctor` czyste; nagranie z telefonu |

**Gdy brakuje czasu, tnę w tej kolejności:** animacja licznika km → karuzela jako zwykły rząd → wejścia kaskadowe. Nie tnę gestu drawera, przejścia statusu ani README.

Ruch i haptyka:
- **Sprężyna jawnie ustawiona.** Domyślna w Reanimated 4 (damping 120, stiffness 900, mass 4) jest tłumiona krytycznie, czyli nie odbija. Start: otwarcie `mass 1, stiffness 220, damping 25`, zamknięcie bez odbicia, obie z prędkością palca.
- **Zamknięcie:** przesunięcie > 30% wysokości albo prędkość > 800 pt/s. Opór przy ciągnięciu w górę. Przyciemnienie tła wynika z pozycji panelu.
- **Wykres (zmiana w fazie 4):** linia SVG rysowana przez `strokeDashoffset` w 700 ms. Pokazuje sumę narastająco, bo linia z miesięcznych kwot, w większości zerowych, byłaby samymi szpilkami.

### Haptyka: osobny projekt na iOS i na Androida
Skąd „drętwość” na Moto G60. W źródłach `expo-haptics` 58.0.8 na Androidzie:
- `impactAsync(Light)` to wibracja **50 ms z siłą 30/255**, dłuższa niż `Medium` (43 ms). Wolny silnik zdąży tylko zabuczeć. `notificationAsync` trwa 140–330 ms. To najpewniej główny winowajca, niezależnie od sprzętu.
- `performAndroidHapticsAsync` używa efektów dostrojonych przez producenta, więc powinno być krótsze i czystsze. Stałe z API 34 (`Segment_Tick`, `Toggle_On`) **rzucają wyjątek** na starszym systemie, a G60 ma Androida 11 lub 12.

Typu silnika w G60 nie potwierdziłem, więc o wyborze decyduje porównanie na Twoim telefonie na początku fazy 3.

| Moment | iOS (bogato) | Android (oszczędnie) |
|---|---|---|
| Otwarcie drawera | `Soft` na starcie, lekkie `Rigid` przy dojściu sprężyny | jedno `Context_Click` na starcie |
| Próg zamknięcia w trakcie gestu | `Rigid` za progiem, `Soft` po powrocie | jedno `Clock_Tick`, bez powtórek |
| Zamknięcie | `Soft` | nic, jeśli próg już zagrał; inaczej `Context_Click` |
| „+500 km” | 3 tyknięcia `selection` razem z licznikiem | jedno `Context_Click` |
| Przejście w „Po terminie” | `Warning` zamiast tyknięć | `Reject`, do porównania z `Long_Press` |

- **Po teście na telefonach (faza 3):** iPhone 16 Pro wypada bardzo dobrze, Moto G60 o wiele gorzej. Haptyka zostaje włączona na obu platformach, bo wymaga jej zadanie. Obserwacje i propozycja ustawienia: [HAPTICS.md](HAPTICS.md).
- `lib/haptics.ts` wystawia **zdarzenia** (`drawerOpen`, `thresholdCross`, `becameOverdue`), nie style. Ekran nie wie, jaka to platforma.
- Na Androidzie: żadnego `impactAsync`/`notificationAsync`, tylko stałe do API 30, minimum 100 ms odstępu między impulsami, błąd nigdy nie psuje interakcji.
- Na słabym silniku wrażenie premium niesie ruch: skala przycisku pod palcem, sprężyna, zmiana koloru karty. Haptyka jest dodatkiem i żadna informacja nie zależy tylko od niej.

## 3. Trzy największe ryzyka
**1. Wersja Expo Go a SDK.** Expo Go ze sklepu obsługuje jeden SDK. Dziś (13.12) sklepy mają 58: App Store 58.0.8, Google Play 58.0.5. SDK 59 jest już jednak w `next`, a Expo Go 59.0.0 wyszło 10.12. Po aktualizacji sklepowej iPhone może przestać otwierać projekt, a starszej wersji na fizyczny iPhone nie doinstalujesz ze strony.
- Sprawdzenie: w pierwszych 15 minutach otwórz próbny ekran na iPhonie i **wyłącz autoaktualizację Expo Go** na obu telefonach.
- Rekruterzy na symulatorze są bezpieczni, bo Expo CLI instaluje tam pasującą wersję. Zapis w README + nagranie jako zabezpieczenie.

**2. Niezgodność JS z natywną częścią Reanimated / Worklets / Gesture Handler.** Expo Go ma je wkompilowane: Reanimated 4.7.1, Worklets 0.13.0, Gesture Handler ~3.3.0. npm `latest` to już 4.8.1 i 3.5.1, więc zwykłe `npm install` zepsuje projekt. Do tego większość przykładów w sieci używa starego API.
- Piszę w nowym: `usePanGesture` zamiast `Gesture.Pan()`, `scheduleOnRN` zamiast `runOnJS` (stare są oznaczone jako deprecated).
- Sprawdzenie: `npx expo install --check`, `npx expo-doctor`, próbny ekran na trzech urządzeniach, `npx expo start -c` po zmianie zależności.

**3. Emulator kłamie o ruchu i haptyce.** Nie wibruje, ma 60 Hz, a tryb dev jest wolniejszy. Gdy skala animacji systemu wynosi 0, Reanimated traktuje to jako reduced motion i **po cichu pomija animacje**.
- Sprawdzenie skali: `adb shell settings get global transition_animation_scale` (oraz `animator_duration_scale`), oczekiwane 1 lub null.
- Płynność oceniam na telefonach przez `npx expo start --no-dev --minify`, na Androidzie dodatkowo `adb shell dumpsys gfxinfo host.exp.exponent`.
- Sprężynę i haptykę stroisz Ty, w dłoni: iPhone jako wzorzec, Moto G60 jako dolna granica. Ja tego nie zweryfikuję.

## 4. iOS kontra Android
| Obszar | Różnica | Co robię |
|---|---|---|
| Cienie | `elevation` działa tylko na Androidzie, `shadow*` wygląda inaczej | jeden token `boxShadow`, głównie ramki |
| Fonty | z własnym fontem `fontWeight` zachowuje się różnie; Android dodaje pionowy margines | osobna rodzina na grubość, jawne `lineHeight`, `includeFontPadding: false`, wszystko w `AppText` |
| Safe area | Dynamic Island i pasek home zajmują więcej niż na emulatorze | insety z `safe-area-context`, nigdy stałe; dół drawera z insetem |
| Odbicie przewijania | iOS przy pociągnięciu w dół odsłania tło nad granatowym nagłówkiem | granatowa warstwa pod górą ScrollView |
| Gest od dołu | systemowy gest home na iOS jest blisko drawera; Android ma „wstecz” | uchwyt i przyciski nad insetem; `BackHandler` na Androidzie |
| Haptyka | iOS: precyzyjny Taptic, milczy w trybie niskiego zużycia energii. Android: zależy od silnika i od systemowego ustawienia wibracji dotyku | dwa osobne zestawy w `lib/haptics.ts`, tabela w sekcji 2 |
| Odświeżanie | iPhone Pro może mieć 120 Hz | ruch oparty na czasie, nie na klatkach |
| Duży tekst i małe ekrany | Dynamic Type na iOS powiększa mocniej; Android ma wiele gęstości ekranu | nagłówki rosną do 130%, reszta do 200%; układ przełącza się na pionowy według `szerokość / skala czcionki`; wysokości cyfr w pełnych pikselach |
| Liczby | `Intl` może dać inne separatory tysięcy | własne `formatKm` / `formatPln` z testem |
| Rogi | `borderCurve: 'continuous'` działa tylko na iOS | włączam, na Androidzie nieszkodliwe |

iPhone sprawdzamy na końcu faz 1, 3 i 4, nie dopiero w piątej.

## Potrzebne od Ciebie
1. **`ref/brake.jpg`**: pliku jeszcze nie ma. Potrzebny przed fazą 4 (darmowa licencja, autor do README).
2. iPhone 16 Pro z Expo Go 58.x w tej samej sieci Wi-Fi na koniec fazy 1. Awaryjnie `npx expo start --tunnel`.
3. Moto G60 na początku fazy 3: ok. 2 minuty porównania wariantów haptyki. Włącz w systemie wibracje przy dotyku, bo bez nich efekty Androida milczą.

## Weryfikacja końcowa
1. `npx tsc --noEmit`, `npx jest`, `npx expo-doctor`.
2. Subagent Haiku, `npx expo start --android`: 2× „+500 km” → „Po terminie”; „Cofnij”; każdy chip; drawer zamknięty na 4 sposoby; zrzuty przez `scripts/shot.sh`.
3. To samo na obu telefonach ręcznie, plus reduced motion i duża czcionka.
4. Świeży klon do pustego katalogu, `npm ci`, `npx expo start`.

## Źródła
- [Expo SDK 58 changelog](https://expo.dev/changelog/sdk-58), [Expo Go w App Store](https://apps.apple.com/us/app/expo-go/id982107779), [wydania Expo Go](https://github.com/expo/expo-go-releases/releases)
- [Haptics SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/haptics/), [Gesture Handler SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/gesture-handler/), [withSpring](https://docs.swmansion.com/react-native-reanimated/docs/animations/withSpring/)
- Wersje bibliotek: API Expo dla SDK 58 i rejestr npm; nazwy API: źródła paczek 3.3.0, 4.7.1, 0.13.0
