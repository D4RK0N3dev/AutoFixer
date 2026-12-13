# Haptyka: obserwacje i propozycja

## Jak działa teraz
Haptyka jest włączona na iOS i na Androidzie. Ekrany zgłaszają zdarzenia (np. `becameOverdue`, `drawerOpened`), a `src/lib/haptics.ts` decyduje, jak je czuć na danej platformie.

| Zdarzenie | iOS | Android |
|---|---|---|
| Zmiana przebiegu | 3 krótkie tyknięcia razem z cyframi licznika | jeden impuls `Context_Click` |
| Zmiana auta | jedno tyknięcie | jeden impuls `Context_Click` |
| Pozycja przechodzi w „Po terminie” | ostrzeżenie `Warning` | `Reject`, a poniżej Androida 11 `Long_Press` |
| Dotknięcie „Zapytaj Adama” | `impact Light` | `Virtual_Key` |
| Drawer ustalił się otwarty | `impact Medium` | `Context_Click` |
| Palec minął próg zamknięcia (raz na gest) | jedno tyknięcie | `Clock_Tick` |
| Zamknięcie drawera | `impact Light` | `Virtual_Key` |

Na Androidzie impulsy dzieli co najmniej 100 ms, więc zamknięcie tuż po minięciu progu nie wibruje drugi raz.

**Podgląd na ekranie:** `EXPO_PUBLIC_SHOW_HAPTIC_HUD=1 npx expo start` pokazuje w rogu nazwę każdej haptyki przez sekundę. Przydaje się na nagraniu. Domyślnie wyłączone.

## Co wyszło w testach na telefonach
Test ręczny właściciela projektu na haptyce ekranu głównego, jeszcze przed dodaniem drawera:
- **iPhone 16 Pro:** haptyka wypada bardzo dobrze.
- **Motorola Moto G60:** haptyka wypada o wiele gorzej. Problem był spodziewany i potwierdził się mimo efektów dobranych pod słabsze silniki.
- **Ruch i animacje** są bardzo płynne na obu telefonach, więc różnica dotyczy samej haptyki.

Na Androidzie nie używamy `impactAsync` ani `notificationAsync`. W `expo-haptics` 58 to zwykłe wibracje po 40–60 ms, które na słabym silniku czuć jako buczenie. Krótkie efekty systemowe to najlepsze, co daje Expo Go, a o ich jakości i tak decyduje silnik w telefonie.

## Propozycja na przyszłość
1. **Przełącznik „Wibracje” w ustawieniach**, żeby decydował użytkownik.
2. **Na iPhone'ach domyślnie włączony.**
3. **Na Androidzie domyślnie wyłączony, chyba że telefon ma dość dobry silnik.**

**Dlaczego:** słaba haptyka jest gorsza niż jej brak, bo sprawia, że dopracowana aplikacja wydaje się tania. Na Androidzie rozrzut jakości silników jest duży, więc jedno ustawienie dla wszystkich telefonów zawsze będzie dla części z nich złe. Wyłączenie niczego nie odbiera, bo każda informacja jest też na ekranie: kolor, ikona, słowo i ruch.

**Jak rozpoznać dobry silnik:** `Vibrator.areAllPrimitivesSupported(PRIMITIVE_CLICK, PRIMITIVE_TICK)` od Androida 11. To, że telefon je obsługuje, jest dobrą wskazówką, ale próg trzeba potwierdzić na kilku urządzeniach.

**Dlaczego nie teraz:** to sprawdzenie wymaga natywnego kodu, którego nie ma w Expo Go, a haptyka jest wymaganiem zadania. Dlatego zostaje włączona wszędzie.
