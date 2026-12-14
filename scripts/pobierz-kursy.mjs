// Pobiera kursy rynkowe z Open Exchange Rates i zapisuje je w public/kursy.json
// jako „ile złotych kosztuje 1 jednostka waluty”. Uruchamiane co godzinę przez GitHub Actions.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';

const OUT = 'public/kursy.json';
const appId = process.env.OXR_APP_ID;
const testFile = process.env.KURSY_TEST_FILE; // tylko do testów: gotowa odpowiedź z pliku

if (!appId && !testFile) {
  console.error('Brak klucza. Dodaj sekret OXR_APP_ID w Settings > Secrets and variables > Actions.');
  process.exit(1);
}

let data;
if (testFile) {
  data = JSON.parse(readFileSync(testFile, 'utf8'));
} else {
  const url = 'https://openexchangerates.org/api/latest.json?app_id=' + encodeURIComponent(appId);
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    console.error('Open Exchange Rates odpowiedziało błędem HTTP ' + res.status);
    process.exit(1);
  }
  data = await res.json();
}

const usd = data && data.rates;
const plnPerUsd = usd && Number(usd.PLN);
if (!usd || !(plnPerUsd > 0) || !(data.timestamp > 0)) {
  console.error('Nieoczekiwana odpowiedź, nic nie zapisuję.');
  process.exit(1);
}

const kursy = { PLN: 1, USD: Number(plnPerUsd.toPrecision(8)) }; // baza Open Exchange Rates to USD
for (const [code, perUsd] of Object.entries(usd)) {
  if (!/^[A-Z]{3}$/.test(code) || code === 'PLN' || !(Number(perUsd) > 0)) continue;
  kursy[code] = Number((plnPerUsd / Number(perUsd)).toPrecision(8));
}

// Kontrola: bez głównych walut albo z dziwnym kursem dolara nie publikujemy.
for (const code of ['USD', 'EUR', 'GBP', 'CHF']) {
  if (!(kursy[code] > 0)) {
    console.error('Brak kursu ' + code + ', nic nie zapisuję.');
    process.exit(1);
  }
}
if (kursy.USD < 1 || kursy.USD > 20) {
  console.error('Podejrzany kurs USD/PLN: ' + kursy.USD + ', nic nie zapisuję.');
  process.exit(1);
}

// Nie nadpisujemy nowszych danych starszymi.
if (existsSync(OUT)) {
  try {
    const old = JSON.parse(readFileSync(OUT, 'utf8'));
    if (old.timestamp > data.timestamp) {
      console.log('Zapisane kursy są nowsze, pomijam.');
      process.exit(0);
    }
  } catch (e) {
    /* uszkodzony plik – nadpiszemy */
  }
}

const out = {
  opis: 'Ile złotych kosztuje 1 jednostka waluty (kurs rynkowy)',
  zrodlo: 'Open Exchange Rates',
  zrodloUrl: 'https://openexchangerates.org',
  timestamp: data.timestamp,
  czas: new Date(data.timestamp * 1000).toISOString(),
  liczbaWalut: Object.keys(kursy).length,
  kursy
};

mkdirSync('public', { recursive: true });
writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
console.log('Zapisano ' + out.liczbaWalut + ' kursów z ' + out.czas + ' (USD = ' + kursy.USD + ' zł)');
