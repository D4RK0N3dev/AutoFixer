# Źródła danych

Sprawdzone 13.12.2026. Auta, VIN-y, przebiegi i historia serwisowa są fikcyjne.
Interwały, koszty i porady mają odpowiadać rzeczywistości, ale nie zastępują książki serwisowej.

## garage.json

Interwały i koszty w niezależnym warsztacie pochodzą z tabel AutoKarma dla tych samych wersji silnikowych:
[Octavia III 2.0 TDI 150 KM](https://autokarma.pl/skoda-octavia-mk3-2-0-tdi-150-km-6dsg/) i
[Yaris III 1.5 Hybrid 100 KM](https://autokarma.pl/toyota-yaris-xp130-1-5-hybrid-100-km-e-cvt/).
To szacunki portalu, a nie cennik producenta.

AutoKarma podaje dwa interwały: „wg producenta” i krótszy „zalecany”. Użyte są:
- olej: zalecany (15 000 km zamiast 30 000 km),
- klocki, tarcze, filtr kabinowy i płyn hamulcowy: wg producenta. Zalecane są krótsze dla klocków (40 000 km),
  tarcz (90 000 km) i filtra (15 000 km).

| Pozycja | Octavia | Yaris | Uwagi |
|---|---|---|---|
| Olej i filtr | 15 000 km / 12 mies., 420 zł | 15 000 km / 12 mies., 320 zł | Toyota UK podaje dla hybrydy [rok lub 10 000 mil](https://mag.toyota.co.uk/find-out-when-your-toyota-yaris-needs-a-service-whatever-its-age/) |
| Filtr kabinowy | 30 000 km / 12 mies., 110 zł | 30 000 km / 12 mies., 80 zł | raz w roku według [Auto Świata](https://www.auto-swiat.pl/porady/eksploatacja/filtr-kabinowy-samodzielna-wymiana-czy-tylko-w-warsztacie/dksx7ep) |
| Klocki przód | 60 000 km, 320 zł | 100 000 km, 240 zł | Yaris: patrz „Założenia” |
| Tarcze przód | 120 000 km, 820 zł | 120 000 km, 520 zł | |
| Rozrząd z pompą | 210 000 km, 2000 zł | łańcuch, bez planowej wymiany | koszt: [cenauslug.pl](https://cenauslug.pl/poradniki/ile-kosztuje-wymiana-pompy-wody-w-samochodzie-objawy-awarii-i-porownanie-cen) podaje 2000–3000 zł dla zaawansowanych silników |
| Płyn hamulcowy | – | 60 000 km / 24 mies., 140 zł | co 2 lata według [kb.pl](https://kb.pl/cenniki/uslugi/cennik-wymiany-plynu-hamulcowego-_mot/) |

## tips.json

| Porada | Źródło |
|---|---|
| `pads-thickness` | nowe 10–12 mm, wymiana poniżej 3 mm: [Brembo](https://www.bremboparts.com/europe/pl/wsparcie/konserwacja/jak-mog%C4%99-oceni%C4%87-czy-moje-klocki-hamulcowe-s%C4%85-zu%C5%BCyte-335458); granica 2 mm: [TRW](https://www.trwaftermarket.com/globalassets/moto_downloads/technical-tips/pl/trw-moto_installation-tip_pads_pl_p4p_0315.pdf) (instrukcja dla motocykli) |
| `pads-torque` | 120 Nm: [instrukcja Octavii](https://www.manualslib.com/manual/632535/Skoda-Octavia.html?page=187); kontrola po 50 km: [Continental](https://www.continental-tires.com/pl/pl/tire-knowledge/retorquing-wheels/) |
| `pads-bedding` | 200 km bez ABS: [Brembo](https://www.bremboparts.com/europe/pl/wsparcie/monta%C5%BC-samoch%C3%B3d/instrukcje-wymiany-tarcz-i-klock%C3%B3w-hamulcowych-ev-kit-280501) |
| `oil-dipstick` | 5 minut: [YouCanic, VW](https://www.youcanic.com/vehicle/check-volkswagen-engine-oil-level-vw); dolewki po 0,5 l: [instrukcja Skody Yeti](https://www.manualslib.com/manual/740001/Skoda-Yeti.html?page=174) |
| `oil-short-trips` | 5–10 i 12–15 km: [Antyweb](https://antyweb.pl/jezdzisz-tylko-po-miescie-te-cztery-czesci-auta-padna-najszybciej); trasa 30–50 km raz w tygodniu: [Interia](https://motoryzacja.interia.pl/porady/eksploatacja/news-zimny-silnik-i-krotkie-trasy-mechanicy-tlumacza-dlaczego-to,nId,22432748) |
| `oil-spec` | normy: strony AutoKarma powyżej; wpływ na DPF: [instrukcja Seata](https://www.manualslib.com/manual/1275678/Seat-Ibiza-St.html?page=205) |
| `cabin-diy` | ceny filtrów: [cenauslug.pl](https://cenauslug.pl/poradniki/ile-kosztuje-wymiana-filtra-kabinowego-w-samochodzie); schowek, bez narzędzi: [Auto Świat](https://www.auto-swiat.pl/porady/eksploatacja/filtr-kabinowy-samodzielna-wymiana-czy-tylko-w-warsztacie/dksx7ep) |
| `cabin-fog` | [Auto Świat](https://www.auto-swiat.pl/porady/klimatyzacja-w-samochodzie-zima-jak-uniknac-parowania-szyb/pbx0v0v) |
| `cabin-arrow` | montaż zgodnie ze strzałką: [Autodoc](https://club.autodoc.pl/pdf-manuals/club/skoda/fabia-6y2/pollen-filter/pdf/PL-jak-wymienic-filtr-kabinowy-w-skoda-fabia-6y2-poradnik-naprawy.pdf) (Fabia) |
| `general-tyres` | 0,07–0,14 bara na 10°C: [Continental](https://www.continental-tires.com/tire-knowledge/tire-pressure-in-winter/) |
| `general-warning-lights` | „check engine”: [Auto Świat](https://www.auto-swiat.pl/porady/samochodowa-kontrolka-check-engine-jak-rozpoznac-powazna-usterke/zqy4eyg), [Liqui Moly](https://www.liqui-moly.com/pl/pl/produkty/wskazowki-i-tematy/dlaczego-miga-lampka-kontrolna-silnika-przyczyny-znaczenie-i-co-nalezy-teraz-zrobic.html); olej: [Otomoto](https://www.otomoto.pl/news/kontrolka-oleju) |
| `general-history` | rozrząd bez faktury: [Interia](https://motoryzacja.interia.pl/porady/news-kupiles-samochod-te-elementy-koniecznie-wymien,nId,4335923) |

## Strony znane tylko z wyników wyszukiwania

Instrukcje w serwisie ManualsLib (Octavia, Yeti, Ibiza) i poradnik Autodoc blokują automatyczne pobieranie (403).
Treść pochodzi z fragmentów w wyszukiwarce. Warto otworzyć je w przeglądarce, przede wszystkim moment dokręcania kół.

Porada `pads-torque` podawała też 103 Nm dla Yarisa III. Instrukcja, z której pochodziła ta liczba, jest niedostępna,
a to kwestia bezpieczeństwa, więc liczba została usunięta. Porada odsyła do instrukcji auta.

## Założenia bez bezpośredniego źródła

- **Klocki w Yarisie co 100 000 km.** AutoKarma podaje 60 000 km jak dla zwykłego auta. Ogólny zakres to
  [40–120 tys. km](https://www.autocentrum.pl/newsy/klocki-hamulcowe-moga-skonczyc-sie-juz-po-40-tys-km-sam-przebieg-niczego-nie-gwarantuje/),
  a hybryda zużywa klocki wolniej dzięki odzyskiwaniu energii.
- **Rozrząd wymieniony przy 112 000 km w 2022 r.** to część fikcyjnej historii auta. Niektóre źródła dodają limit
  5 lat, więc fabryczny pasek z 2017 r. nie mógłby mieć statusu „OK”.
- **Ceny konkretnych części** są orientacyjne. Mieszczą się w ogólnych widełkach, ale nie są ofertą sklepu.
- **Czas i poziom „zrobisz sam”** to szacunek.
- **Historia kosztów z 12 miesięcy** (`costHistory`) jest fikcyjna. Kwoty odpowiadają zwykłym wydatkom: wymiana oleju,
  badanie techniczne, sezonowa wymiana opon.
