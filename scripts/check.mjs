#!/usr/bin/env node
// Szybka walidacja danych agregatora. Uruchamiana też w GitHub Actions.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_PATH = path.join(ROOT, 'data', 'events.json');
const SOURCES_PATH = path.join(ROOT, 'scripts', 'sources.mjs');

const errors = [];
const warnings = [];
const assert = (condition, message) => {
  if (!condition) errors.push(message);
};

function todayInWarsaw() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Warsaw',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

const raw = JSON.parse(await fs.readFile(DATA_PATH, 'utf8'));
const { SOURCES } = await import(`file:///${SOURCES_PATH.replace(/\\/g, '/')}`);
const sourceIds = new Set(SOURCES.map((source) => source.id));

assert(typeof raw.generatedAt === 'string' && !Number.isNaN(Date.parse(raw.generatedAt)), 'Brak poprawnego generatedAt');
assert(Array.isArray(raw.events) && raw.events.length > 0, 'Brak wydarzeń');
assert(Array.isArray(raw.sources) && raw.sources.length === SOURCES.length, 'Lista źródeł w danych nie zgadza się z scripts/sources.mjs');

const today = todayInWarsaw();
const ids = new Set();
const dateRe = /^\d{4}-\d{2}-\d{2}$/;
const timeRe = /^\d{2}:\d{2}$/;
const statuses = new Set(['available', 'soldout', 'unknown']);
const offerStatuses = new Set(['available', 'waitlist', 'unknown']);

for (const event of raw.events) {
  const where = `[${event.id || 'brak id'}]`;
  assert(typeof event.id === 'string' && event.id.length > 0, `${where} brak id`);
  assert(!ids.has(event.id), `${where} duplikat id`);
  ids.add(event.id);

  assert(typeof event.title === 'string' && event.title.trim().length >= 3, `${where} brak tytułu`);
  assert(sourceIds.has(event.sourceId), `${where} nieznane źródło ${event.sourceId}`);
  assert(typeof event.url === 'string' && /^https?:\/\//.test(event.url), `${where} niepoprawny URL`);
  assert(statuses.has(event.availability), `${where} niepoprawny status dostępności`);
  assert(typeof event.ageLabel === 'string' && event.ageLabel.length > 0, `${where} brak ageLabel`);
  assert(Array.isArray(event.categories) && event.categories.length > 0, `${where} brak kategorii`);
  assert(Array.isArray(event.offers), `${where} brak ofert`);

  for (const item of event.offers || []) {
    assert(offerStatuses.has(item.status), `${where} niepoprawny status oferty ${item.status}`);
    assert(item.price === null || (typeof item.price === 'number' && item.price >= 0), `${where} niepoprawna cena oferty`);
    assert(item.slots === null || (Number.isInteger(item.slots) && item.slots >= 0), `${where} niepoprawna liczba miejsc`);
    if (item.status === 'available') {
      assert(event.availability === 'available', `${where} oferta dostępna, ale status wydarzenia to ${event.availability}`);
    }
  }
  if (event.availability === 'available') {
    assert((event.offers || []).some((item) => item.status === 'available'), `${where} status available bez dostępnej oferty`);
  }

  if (event.dateTBD) {
    assert(!event.date, `${where} dateTBD z ustawioną datą`);
    assert(typeof event.dateNote === 'string' && event.dateNote.length > 0, `${where} dateTBD bez dateNote`);
  } else {
    assert(dateRe.test(event.date || ''), `${where} niepoprawna data ${event.date}`);
    assert(event.date >= today, `${where} miniona data ${event.date} (dziś ${today})`);
  }
  if (event.start != null) assert(timeRe.test(event.start), `${where} niepoprawna godzina ${event.start}`);
  if (event.end != null) assert(timeRe.test(event.end), `${where} niepoprawna godzina zakończenia ${event.end}`);

  const prices = (event.offers || []).map((item) => item.price).filter((value) => typeof value === 'number');
  if (prices.length) {
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    assert(event.price?.from === min, `${where} price.from (${event.price?.from}) != min ofert (${min})`);
    assert(event.price?.to === max, `${where} price.to (${event.price?.to}) != max ofert (${max})`);
  } else {
    assert(event.price?.from == null, `${where} price.from ustawione bez cen w ofertach`);
  }

  if (event.price?.from != null && event.price?.to != null) {
    assert(event.price.from <= event.price.to, `${where} price.from > price.to`);
  }

  if (!event.mapUrl && !/Lokalizacja podana/i.test(event.venue || '')) {
    warnings.push(`${where} brak mapUrl`);
  }
  if (!event.offers?.length) warnings.push(`${where} brak ofert`);
}

if (warnings.length) {
  console.log(`Uwagi (${warnings.length}):`);
  for (const warning of warnings) console.log('  -', warning);
}

if (errors.length) {
  console.error(`Błędy danych (${errors.length}):`);
  for (const error of errors) console.error('  -', error);
  process.exit(1);
}

const counts = raw.events.reduce((acc, event) => {
  acc[event.availability] = (acc[event.availability] || 0) + 1;
  return acc;
}, {});
console.log(`OK: ${raw.events.length} wydarzeń, ${Object.entries(counts).map(([k, v]) => `${k}: ${v}`).join(', ')} (dziś ${today})`);
