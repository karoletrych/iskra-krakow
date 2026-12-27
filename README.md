# Iskra Kraków

Agregator speed datingów, slow datingów i randek tematycznych w Krakowie. Łączy oferty z 8 stron organizatorów w jeden czytelny kalendarz, w którym od razu widać **cenę** (także osobno dla kobiet i mężczyzn) oraz **wolne miejsca**.

**Live:** <https://iskra-krakow.netlify.app/>

Strona jest w 100% statyczna (HTML + CSS + waniliowy JS), bez frameworka i bez backendu. Dane leżą w `data/events.json` i `data/events.js`, a `npm run update` odświeża je ze źródeł.

## Co potrafi

- **Filtry bez dropdownów**: szukajka, segmenty terminu (wszystkie / dziś / 7 dni / 30 dni), pole „Mój wiek”, segmenty **wolnych miejsc z podziałem na płeć** (wszystkie / kobiety / mężczyźni), zakładki rodzaju wydarzenia, tylko zapisane i filtrowanie po źródle. Domyślne sortowanie: najbliższe terminy. Aktywne filtry (szukajka, termin, wiek, rodzaj, dostępność, źródło, tylko zapisane) zapisują się w `localStorage` i wracają po odświeżeniu strony; „Wyczyść wszystko” je resetuje.
- **Ceny i dostępność na karcie**: cena główna + rozbicie K/M, plakietka dostępności + podsumowanie typu „K: 4 wolne · M: lista rezerwowa”. Przy włączonym filtrze płci plakietka zmienia się na „Wolne dla kobiet” / „Wolne dla mężczyzn”, a wydarzenia bez miejsc dla wybranej płci znikają z listy (np. Speed-Dates ma listę rezerwową dla mężczyzn, a Svatka Slow Dating tylko dla kobiet).
- **Szczegóły w panelu bocznym**: pełny opis, adres i link do mapy, rozbicie cen i dostępności, data sprawdzenia, link do źródła i Facebooka organizatora.
- **Ulubione** zapisane w `localStorage`.
- **Eksport do kalendarza** (`.ics`) i kopiowanie linku do wydarzenia (deep link `#e=...`).
- **Źródła**: karty organizatorów z licznikiem terminów, linkami do strony/FB i przyciskiem filtrowania.
- **Automatyczna aktualizacja** dwa razy dziennie przez GitHub Actions (`.github/workflows/update.yml`).

## Źródła (stan na 27.12.2026)

| Źródło | Co bierzemy | Strona |
| --- | --- | --- |
| MiniRandki.pl | terminy, ceny K/M, dostępność K/M | <https://minirandki.pl/imprezy-dla-singli-krakow/> |
| Speed-Dates.pl | terminy, ceny, dokładne liczby wolnych miejsc | <https://speed-dates.pl/randki/krakow/> |
| Svatka.pl | terminy, ceny, stany magazynowe K/M | <https://svatka.pl/zapisy/krakow/> |
| DateMe | terminy, ceny K/M lub jednolite, liczby biletów, wiek, adres | <https://date-me.pl/events> |
| Randki Fantastic | terminy, ceny z formularzy, wiek | <https://randki.fantastic.com.pl/speed-dating-krakow/> |
| EUPHIRE | Slow Dating: termin, cena, dostępność pul K/M | <https://euphire.pl/slow-dating> |
| PicMe | Strefy Spotkań: grupy wiekowe, wstęp wolny, status „zbierają chętnych”, wstępny termin | <https://picme.pl/wydarzenia/> |
| Katolickie Warsztaty Taneczne | Katolickie szybkie randki: grupy wiekowe, cena | <https://katolickiewarsztatytaneczne.pl/wydarzenie/krakow-31-01-2027-katolickie-randki/> |

Facebook nie jest scrapowany automatycznie (wydarzenia z FB prowadzą zwykle do tych samych stron zapisów i wymagają logowania). Karty źródeł linkują do profili FB organizatorów, a dane do cen i dostępności pochodzą ze stron zapisów.

**PicMe** to Strefy Spotkań (masowe spotkania na żywo z aplikacją w tle), a nie klasyczny speed dating — dlatego ma własny typ „Strefa spotkań”. Krakowskie edycje w chwili pisania są na etapie „zbierają chętnych”: nie mają potwierdzonej daty ani miejsca, więc trafiają do sekcji „Bez potwierdzonej daty” (z informacją o wstępnym terminie 14 stycznia 2027 i ceną „Wstęp wolny”). Adapter czyta publiczną funkcję RPC `event_public_list` z frontendu PicMe (publiczny klucz anon).

## Uruchomienie lokalne

Wymagania: Node.js 20+ (testowane na 24) i npm. Do aktualizacji danych z DateMe używany jest `curl` (jest w Windows 10+, macOS i Linux).

```bash
npm install
npm run dev        # http://127.0.0.1:4173
npm run update     # pobiera wydarzenia z 8 źródeł i zapisuje data/events.json + data/events.js
npm run check      # waliduje dane (unikalne ID, ceny, statusy, brak minionych dat)
npm run build      # buduje dist/ do publikacji na Netlify
```

Przydatne warianty:

```bash
npm run update -- --only=minirandki,dateme   # odśwież tylko wybrane źródła
PORT=8080 npm run dev                        # inny port
```

Strona nie wymaga budowania — `index.html` można otworzyć też bezpośrednio z dysku (dane są w `data/events.js`, nie przez `fetch`).

## Jak działa aktualizacja

```
scripts/
  update.mjs            # orkiestrator: odpala adaptery, scala, deduplikuje, zapisuje dane
  check.mjs             # walidacja danych
  build.mjs             # buduje dist/ z plikami strony do publikacji na Netlify
  serve.mjs             # prosty serwer statyczny do podglądu
  sources.mjs           # metadane źródeł (nazwa, URL, FB, kolor, opis)
  lib.mjs               # wspólne helpery (HTTP, JSON-LD, ceny, dostępność, finalizeEvent)
  adapters/
    minirandki.mjs      # lista + strony szczegółów (warianty WooCommerce)
    speeddates.mjs      # JSON-LD listy + sidebar „Wolne miejsca i ceny”
    svatka.mjs          # Eventon: ICS + warianty WooCommerce (stany magazynowe)
    dateme.mjs          # RSC (daty) + strony szczegółów (wiek, adres, bilety); curl z powodu 429 dla fetch
    fantastic.mjs       # kolumny z terminami + formularze zapisów (cena)
    euphire.mjs         # JSON-LD Event + notka o early bird
    picme.mjs           # publiczne RPC event_public_list (Supabase) – Strefy Spotkań PicMe
    katolickie.mjs      # JSON-LD Product + regulaminowe grupy wiekowe z opisu
```

- `npm run update` zapisuje `data/events.json` (do integracji) oraz `data/events.js` (`window.ISKRA_DATA = ...`, ładowany przez stronę).
- Workflow `update.yml` po commicie nowych danych buduje `dist/` i publikuje go na Netlify; zwykłe zmiany w kodzie publikuje `deploy.yml` po pushu na `main`.
- Jeśli pojedyncze źródło nie odpowie, skrypt **zachowuje jego wydarzenia z poprzedniej aktualizacji** i loguje ostrzeżenie. Jeśli nie zbierze nic — przerywa, żeby nie nadpisać danych pustym plikiem.
- Minione terminy są odfiltrowywane po dacie (czas warszawski). Wydarzenia bez dokładnej daty (np. „styczeń 2027” z Randek Fantastic) trafiają do sekcji „Jeszcze bez dokładnej daty”.
- Każde wydarzenie przechodzi przez `finalizeEvent()` w `scripts/lib.mjs`, które liczy `price.from`/`price.to`, status dostępności i kategorię `promo` (promocja tylko przy dostępnym wariancie).

### Dodanie nowego źródła

1. Dopisz metadane do `SOURCES` w `scripts/sources.mjs`.
2. Dodaj adapter w `scripts/adapters/` i zarejestruj go w `ADAPTERS` w `scripts/update.mjs`.
3. Uruchom `npm run update -- --only=nowe_id`, potem `npm run check` i popraw ewentualne braki.

## Jak działa strona

- `index.html` — szkielet strony (intro ze statystykami, filtry, lista pogrupowana miesięcznie, źródła, stopka, kontener panelu szczegółów).
- `styles.css` — cały design (zmienne kolorów, layout, komponenty, responsywność, reduced motion).
- `app.js` — stan filtrów, render listy pogrupowanej po miesiącach, panel szczegółów, ulubione, `.ics`, deep linki.
- `data/events.js`, `data/events.json` — generowane dane.

### Model wydarzenia (skrót)

```json
{
  "id": "speeddates-speed-dating-w-krakowie-2027-01-12",
  "sourceId": "speeddates",
  "title": "Speed Dating w Krakowie",
  "date": "2027-01-12",
  "start": "19:30",
  "end": "21:00",
  "ageMin": 27,
  "ageMax": 38,
  "ageLabel": "27–38 lat",
  "venue": "Hala Lipowa",
  "address": "ul. Lipowa 4D, Kraków",
  "categories": ["speed"],
  "offers": [
    { "label": "Kobiety", "price": 39.9, "regularPrice": null, "status": "available", "slots": 5 },
    { "label": "Mężczyźni", "price": 39.9, "regularPrice": null, "status": "waitlist", "slots": 0 }
  ],
  "price": { "from": 39.9, "to": 39.9, "note": null },
  "availability": "available"
}
```

Statusy ofert: `available`, `waitlist` (brak miejsc / lista rezerwowa), `unknown`. Status wydarzenia: `available`, `soldout`, `unknown`.

## Hosting

Strona jest hostowana na **Netlify**:

- URL: <https://iskra-krakow.netlify.app/>
- Projekt Netlify: `iskra-krakow`; katalog publikacji: `dist/` (budowany przez `npm run build`, konfiguracja w `netlify.toml`).
- Automatyczne wdrażanie: `.github/workflows/deploy.yml` publikuje stronę po każdym pushu na `main`, a `.github/workflows/update.yml` publikuje świeże dane zaraz po ich commicie. Oba workflow korzystają z sekretów repozytorium `NETLIFY_AUTH_TOKEN` i `NETLIFY_SITE_ID`.
- GitHub Pages nie jest już używany.

## Ograniczenia i uwagi

- Iskra nie sprzedaje biletów i nie jest organizatorem wydarzeń. Ceny, terminy i wolne miejsca mogą się zmienić — zawsze potwierdzaj je u organizatora.
- Nie wszystkie źródła podają liczbę wolnych miejsc. Wtedy na karcie widnieje „wolne” (jeśli serwis mówi, że są miejsca) albo „sprawdź miejsca” (gdy nie udostępnia stanu).
- Czas trwania wydarzeń MiniRandki jest orientacyjny (ok. 2 h) — wynika z opisów imprez; inne źródła podają godziny zakończenia wprost.
- Facebook bywa niespójny (posty bywają starsze niż strona organizatora), dlatego źródłem prawdy są strony zapisów. Strona nie umożliwia ręcznego dodawania wydarzeń — lista pochodzi wyłącznie z automatycznej aktualizacji.
- Scrapery czytają publicznie dostępne strony w normalnym tempie (kilkadziesiąt requestów na przebieg, 2× dziennie). Jeśli organizator zmieni układ strony, adapter może wymagać drobnej poprawki — dlatego `update.mjs` ma fallback na poprzednie dane, a `check.mjs` waliduje wynik.

## Licencja

MIT (kod). Nazwy, znaki towarowe i treści wydarzeń należą do ich właścicieli.
