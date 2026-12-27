#!/usr/bin/env node
/**
 * Agregator Iskra Kraków – pobiera wydarzenia z 8 źródeł i zapisuje
 * data/events.json oraz data/events.js (który ładuje strona).
 *
 * Użycie:
 *   npm run update
 *   npm run update -- --only=minirandki,dateme
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SOURCES, SOURCE_BY_ID } from './sources.mjs';
import { compareEvents, finalizeEvent } from './lib.mjs';

import { fetchMiniRandki } from './adapters/minirandki.mjs';
import { fetchSpeedDates } from './adapters/speeddates.mjs';
import { fetchSvatka } from './adapters/svatka.mjs';
import { fetchDateMe } from './adapters/dateme.mjs';
import { fetchFantastic } from './adapters/fantastic.mjs';
import { fetchEuphire } from './adapters/euphire.mjs';
import { fetchPicme } from './adapters/picme.mjs';
import { fetchKatolickie } from './adapters/katolickie.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const JSON_PATH = path.join(DATA_DIR, 'events.json');
const JS_PATH = path.join(DATA_DIR, 'events.js');

const ADAPTERS = {
  minirandki: fetchMiniRandki,
  speeddates: fetchSpeedDates,
  svatka: fetchSvatka,
  dateme: fetchDateMe,
  fantastic: fetchFantastic,
  euphire: fetchEuphire,
  picme: fetchPicme,
  katolickie: fetchKatolickie,
};

const log = (...args) => console.log(...args);

function todayInWarsaw() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Warsaw',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

async function readPrevious() {
  try {
    const raw = await fs.readFile(JSON_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.events) ? parsed.events : [];
  } catch {
    return [];
  }
}

function parseOnlyArg(argv) {
  const arg = argv.find((value) => value.startsWith('--only='));
  if (!arg) return null;
  return arg
    .slice('--only='.length)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

async function main() {
  const startedAt = Date.now();
  const only = parseOnlyArg(process.argv.slice(2));
  const selected = SOURCES.filter((source) => !only || only.includes(source.id));
  const previous = await readPrevious();
  const today = todayInWarsaw();

  const collected = [];
  const report = [];

  for (const source of selected) {
    const adapter = ADAPTERS[source.id];
    if (!adapter) {
      log(`- ${source.name}: brak adaptera, pomijam`);
      continue;
    }
    const sourceStart = Date.now();
    try {
      const events = await adapter((message) => log(message));
      const valid = events.filter(Boolean);
      collected.push(...valid);
      report.push({ id: source.id, name: source.name, count: valid.length, ms: Date.now() - sourceStart, ok: true });
      log(`✓ ${source.name}: ${valid.length} wydarzeń (${Date.now() - sourceStart} ms)`);
    } catch (error) {
      const fallback = previous.filter((event) => event.sourceId === source.id);
      collected.push(...fallback);
      report.push({ id: source.id, name: source.name, count: fallback.length, ok: false, error: error.message });
      log(`✗ ${source.name}: ${error.message} — zostawiam ${fallback.length} wydarzeń z poprzedniej aktualizacji`);
    }
  }

  // Jeżeli uruchomiono z --only, zachowujemy pozostałe źródła z poprzedniego przebiegu.
  if (only) {
    for (const event of previous) {
      if (!only.includes(event.sourceId)) collected.push(event);
    }
  }

  const byId = new Map();
  for (const event of collected) {
    const normalized = finalizeEvent(event);
    if (!normalized.dateTBD && normalized.date && normalized.date < today) continue; // minione terminy odpadają
    byId.set(normalized.id, normalized);
  }
  const events = [...byId.values()].sort(compareEvents);

  if (!events.length) {
    throw new Error('Nie zebrano żadnego wydarzenia – przerywam, żeby nie nadpisać danych pustym plikiem.');
  }

  const data = {
    generatedAt: new Date().toISOString(),
    city: 'Kraków',
    sources: SOURCES,
    events,
  };

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(JSON_PATH, JSON.stringify(data, null, 2) + '\n', 'utf8');
  await fs.writeFile(
    JS_PATH,
    `// Plik generowany automatycznie przez scripts/update.mjs – nie edytuj ręcznie.\nwindow.ISKRA_DATA = ${JSON.stringify(data, null, 2)};\n`,
    'utf8',
  );

  const counts = Object.fromEntries(SOURCES.map((s) => [s.id, events.filter((e) => e.sourceId === s.id).length]));
  const availability = events.reduce((acc, event) => {
    acc[event.availability] = (acc[event.availability] || 0) + 1;
    return acc;
  }, {});
  const availableEvents = events.filter((event) => event.availability === 'available').length;

  log('');
  log(`Zapisano ${events.length} wydarzeń (${availableEvents} z wolnymi miejscami) do data/events.json i data/events.js`);
  log(`Źródła: ${Object.entries(counts).map(([id, n]) => `${SOURCE_BY_ID[id]?.shortName || id} ${n}`).join(' · ')}`);
  log(`Dostępność: ${Object.entries(availability).map(([status, n]) => `${status} ${n}`).join(' · ')}`);
  log(`Pierwsze wydarzenie: ${events.find((e) => !e.dateTBD)?.date} ${events.find((e) => !e.dateTBD)?.start}`);
  log(`Czas: ${((Date.now() - startedAt) / 1000).toFixed(1)} s`);

  if (report.some((r) => !r.ok)) {
    log('Uwaga: część źródeł nie odpowiedziała, użyto danych z poprzedniej aktualizacji.');
  }
}

main().catch((error) => {
  console.error('\nBłąd aktualizacji:', error.message);
  process.exitCode = 1;
});
