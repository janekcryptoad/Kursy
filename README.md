# Kursy walut dla aplikacji Konwerter Walut

To repozytorium co godzinę samo pobiera rynkowe kursy walut z Open Exchange Rates i publikuje je jako plik `kursy.json`. Aplikacja Konwerter Walut czyta ten plik spod adresu `https://kursy.krokwyzej.pl/kursy.json`.

Nie ma tu żadnych haseł. Klucz do Open Exchange Rates jest w ukrytych ustawieniach repozytorium (Secrets).

## Pierwsze uruchomienie

1. **Klucz:** załóż darmowe konto na https://openexchangerates.org (plan Free) i skopiuj swój **App ID**.
2. **Sekret:** w repozytorium wejdź w **Settings › Secrets and variables › Actions › New repository secret**.
   - Name: `OXR_APP_ID`
   - Secret: wklej App ID
3. **Strona z kursami:** **Settings › Pages**, w polu **Source** wybierz **GitHub Actions**.
4. **Pierwsze pobranie:** **Actions › Kursy walut co godzinę › Run workflow**. Po minucie plik będzie pod adresem `https://TWOJA-NAZWA.github.io/kursy/kursy.json`.
5. **Własny adres:** **Settings › Pages › Custom domain** wpisz `kursy.krokwyzej.pl` i zapisz. W Hostingerze potrzebny jest rekord DNS:
   - typ `CNAME`, nazwa `kursy`, wartość `TWOJA-NAZWA.github.io`
   Gdy GitHub sprawdzi domenę, zaznacz **Enforce HTTPS**.

Od tej chwili kursy odświeżają się same co godzinę (około 7 minut po pełnej godzinie).

## Ważne

- Repozytorium musi być **publiczne**, wtedy GitHub Actions i strona są za darmo.
- Darmowy plan Open Exchange Rates ma 1000 zapytań miesięcznie. Automat używa około 720.
- Gdy coś nie zadziała (zły klucz, przerwa w Open Exchange Rates), skrypt niczego nie nadpisuje, a aplikacja sama przechodzi na kursy NBP.
- Historia pobrań jest w zakładce **Actions**.

## Format pliku

```json
{
  "zrodlo": "Open Exchange Rates",
  "timestamp": 1797264000,
  "czas": "2026-12-14T16:00:00.000Z",
  "kursy": { "PLN": 1, "USD": 4.1563, "EUR": 4.4657 }
}
```

`kursy` to cena 1 jednostki waluty w złotych.
