# KartSense AI

Animowany prototyp webowy aplikacji analizującej sesje na torze. Projekt oparto przede wszystkim na dokumencie **01 Architektura_IT_KartSense_AI_v2**, szczególnie na jego opisie dyscyplin, przepływu danych i skalowania.

## Uruchomienie lokalne

W rozpakowanej paczce uruchom:

```sh
python3 -m http.server 8000 --directory docs
```

Otwórz [http://localhost:8000](http://localhost:8000). Projekt korzysta z modułów JavaScript, więc otwieraj go przez HTTP. Nie wymaga instalacji zależności ani kompilacji.

## Publikacja na GitHub Pages

1. Rozpakuj paczkę. Umieść `README.md` oraz katalog `docs/` w głównym katalogu repozytorium i wypchnij na gałąź `main`.
2. W repozytorium otwórz **Settings → Pages**. W **Build and deployment** wybierz **Deploy from a branch**, gałąź **main** i folder **/docs**. Zapisz ustawienia.
3. Po wdrożeniu otwórz adres wskazany w **Settings → Pages**. Z tego adresu można udostępnić demonstrację.

[Instrukcja GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Struktura prototypu

| Plik | Odpowiedzialność |
| --- | --- |
| `docs/index.html` | Raport sesji, trener, postępy i widok architektury |
| `docs/styles.css` | Responsywny układ i animacje widoków |
| `docs/app.js` | Nawigacja, odtwarzanie okrążeń, porównanie sektorów, prezentacja i przepływ danych |
| `docs/data.js` | Profile czterech dyscyplin, dane przykładowe i scenariusze skali z v2 |

Cztery dyscypliny korzystają ze wspólnego schematu mapy. Dane, rekomendacje AI i przepływ telemetrii są symulowane. Ocena porady działa w bieżącym widoku demonstracji. Strona nie potrzebuje kluczy API ani kont użytkowników.

## Docelowa architektura i skala

- **Rejestracja.** Klient mobilny React Native buforuje dane telefonu i opcjonalnych urządzeń. Po sesji wysyła pakiet do API. Oficjalny pomiar czasu pochodzi z osobnej integracji z torem.
- **Analiza.** Kafka oddziela przyjmowanie danych od usług w Pythonie odpowiedzialnych za czyszczenie, dopasowanie do mapy, podział na okrążenia i sektory. Modele PyTorch trenowane w Vertex AI przygotowują wyniki. Model językowy otrzymuje te wyniki i kontekst sesji.
- **Dane.** Cloud Storage przechowuje surowy zapis, InfluxDB szeregi czasowe, PostgreSQL stan sesji i dane kont, a BigQuery dane do analiz zbiorczych. Docelowy region chmury w v2 to Warszawa.
- **Wdrożenie produkcyjne.** Interfejs statyczny może być dostarczany przez CDN, a API, konsumenci kolejki i generowanie porad skalowane oddzielnie. Przy podłączaniu usług należy zdefiniować kontrakt raportu i stany przetwarzania oraz wdrożyć autoryzację, idempotentne przyjmowanie sesji i obsługę ponowień.
- **Weryfikacja skali.** Scenariusze 1 tys., 10 tys. i 50 tys. aktywnych użytkowników miesięcznie pochodzą z v2. Są założeniami biznesowymi. Do weryfikacji przepustowości będą potrzebne testy obciążeniowe oparte na liczbie równoczesnych wysyłek i rozmiarze pakietów telemetrii.
