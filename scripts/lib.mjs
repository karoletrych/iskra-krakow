import { execFileSync } from 'node:child_process';
import { SOURCE_BY_ID } from './sources.mjs';

export const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Pobiera HTML. Część stron (np. DateMe) odrzuca fetch z Node za TLS,
 * ale przepuszcza curl.exe, więc dla nich używamy curl: true.
 */
export async function fetchText(url, { curl = false, retries = 2, headers = {} } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      if (curl) return fetchWithCurl(url, headers);
      const res = await fetch(url, {
        redirect: 'follow',
        headers: {
          'user-agent': UA,
          accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'accept-language': 'pl-PL,pl;q=0.9,en;q=0.7',
          ...headers,
        },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (error) {
      lastError = error;
      if (attempt < retries) await sleep(600 * (attempt + 1));
    }
  }
  throw new Error(`Nie udało się pobrać ${url}: ${lastError?.message || lastError}`);
}

function fetchWithCurl(url, headers = {}) {
  const args = [
    '-sS',
    '-L',
    '--fail',
    '--compressed',
    '--max-time',
    '40',
    '-A',
    UA,
    '-H',
    'Accept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    '-H',
    'Accept-Language: pl-PL,pl;q=0.9,en;q=0.7',
  ];
  for (const [key, value] of Object.entries(headers)) args.push('-H', `${key}: ${value}`);
  args.push(url);

  const candidates = process.platform === 'win32' ? ['curl.exe', 'curl'] : ['curl'];
  let lastError;
  for (const bin of candidates) {
    try {
      return execFileSync(bin, args, {
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
        windowsHide: true,
      });
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error('Brak curl w systemie');
}

export async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  async function run() {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await worker(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return results;
}

export function decodeEntities(value = '') {
  return String(value)
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#8211;|&ndash;/g, '–')
    .replace(/&#8212;|&mdash;/g, '—')
    .replace(/&#8217;|&rsquo;/g, '’')
    .replace(/&#8222;|&bdquo;/g, '„')
    .replace(/&#8221;|&rdquo;/g, '”')
    .replace(/&#8230;|&hellip;/g, '…');
}

export function clean(value = '') {
  return decodeEntities(String(value))
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Usuwa emoji, żeby tytuły i opisy były czytelne i spójne wizualnie. */
export function stripEmoji(value = '') {
  return clean(
    String(value)
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{20E3}]/gu, ' ')
      .replace(/\s+([,.!?;:])/g, '$1'),
  );
}

export function parsePrice(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  const match = String(value)
    .replace(/\u00a0/g, ' ')
    .replace(/,/g, '.')
    .match(/-?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : null;
}

export function ldJsonBlocks(html) {
  const blocks = [];
  for (const match of String(html).matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      blocks.push(JSON.parse(match[1]));
    } catch {
      // Niektóre strony (Svatka) mają kontrolne znaki w JSON-LD – pomijamy.
    }
  }
  return blocks;
}

export function flattenLd(value, out = []) {
  if (!value) return out;
  if (Array.isArray(value)) {
    for (const item of value) flattenLd(item, out);
  } else if (typeof value === 'object') {
    if (value['@type']) out.push(value);
    if (value['@graph']) flattenLd(value['@graph'], out);
  }
  return out;
}

export function slugify(value = '') {
  const map = { ą: 'a', ć: 'c', ę: 'e', ł: 'l', ń: 'n', ó: 'o', ś: 's', ź: 'z', ż: 'z' };
  return String(value)
    .toLowerCase()
    .replace(/[ąćęłńóśźż]/g, (ch) => map[ch] || ch)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function addHours(time, hours) {
  const [h, m] = time.split(':').map(Number);
  const total = h * 60 + m + hours * 60;
  return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export function isoDate(date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
}

/** Zamienia datę w czasie polskim (np. z JSON-LD) na YYYY-MM-DD i HH:MM. */
export function localParts(isoString) {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Warsaw',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(d);
  const pick = (type) => parts.find((p) => p.type === type)?.value;
  return {
    date: `${pick('year')}-${pick('month')}-${pick('day')}`,
    time: `${pick('hour')}:${pick('minute')}`,
  };
}

/** Wyciąga widełki wieku z tekstu, np. „20-29 lat”, „+45 lat”, „Ages 32–44”. */
export function parseAge(...texts) {
  const text = texts.filter(Boolean).join(' ');
  const range = text.match(/(\d{2})\s*[-–—]\s*(\d{2})\s*(?:lat|lata|latka|years|yo)?/i);
  if (range) {
    const min = Number(range[1]);
    const max = Number(range[2]);
    if (min >= 18 && max <= 99 && min < max) return { min, max };
  }
  const plus = text.match(/\+?\s*(\d{2})\s*\+|\+\s*(\d{2})\s*lat|(\d{2})\s*\+/);
  if (plus) {
    const min = Number(plus[1] || plus[2] || plus[3]);
    if (min >= 18 && min <= 80) return { min, max: null };
  }
  return { min: null, max: null };
}

export function ageLabel(min, max, { approx = false, openText = null } = {}) {
  if (openText) return openText;
  if (min != null && max != null) return `${approx ? 'ok. ' : ''}${min}–${max} lat`;
  if (min != null) return `${min}+ lat`;
  return 'bez widełek';
}

export function mapUrlFor(query) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function offer(
  label,
  { price = null, regularPrice = null, status = 'unknown', slots = null, statusLabel = null } = {},
) {
  return {
    label,
    price: price ?? null,
    regularPrice: regularPrice && price != null && regularPrice > price ? regularPrice : null,
    status,
    slots: slots == null ? null : Math.max(0, Number(slots)),
    ...(statusLabel ? { statusLabel } : {}),
  };
}

export function availabilityFrom(statuses) {
  if (!statuses.length) return 'unknown';
  if (statuses.some((s) => s === 'available')) return 'available';
  if (statuses.every((s) => s === 'soldout' || s === 'waitlist')) return 'soldout';
  return 'unknown';
}

/**
 * Uzupełnia pola pochodne (cena od/do, status dostępności, ID, źródło)
 * i pilnuje, żeby każdy event miał ten sam kształt.
 */
export function finalizeEvent(event) {
  const source = SOURCE_BY_ID[event.sourceId];
  if (!source) throw new Error(`Nieznane źródło: ${event.sourceId}`);

  const offers = (event.offers || []).filter(Boolean);
  const prices = offers.map((o) => o.price).filter((p) => typeof p === 'number');
  const priceFrom = prices.length ? Math.min(...prices) : null;
  const priceTo = prices.length ? Math.max(...prices) : null;

  const anyPromo = offers.some(
    (o) => o.regularPrice && o.price != null && o.regularPrice > o.price && o.status === 'available',
  );
  const categories = [...new Set(event.categories || [])];
  if (anyPromo && !categories.includes('promo')) categories.push('promo');

  return {
    id: event.id || `${event.sourceId}-${slugify(event.title)}-${event.date || 'tbd'}`,
    sourceId: event.sourceId,
    sourceName: source.name,
    organizer: event.organizer || source.name,
    title: event.title,
    url: event.url,
    date: event.date || null,
    dateNote: event.dateNote || null,
    preliminaryDate: event.preliminaryDate || null,
    dateTBD: Boolean(event.dateTBD || !event.date),
    start: event.start || null,
    end: event.end || null,
    endApprox: Boolean(event.endApprox),
    venue: event.venue || null,
    address: event.address || null,
    mapUrl: event.mapUrl || null,
    ageMin: event.ageMin ?? null,
    ageMax: event.ageMax ?? null,
    ageLabel: event.ageLabel || ageLabel(event.ageMin, event.ageMax),
    language: event.language || 'pl',
    categories,
    badges: [...new Set(event.badges || [])],
    offers,
    price: {
      from: priceFrom,
      to: priceTo,
      note: event.priceNote ?? event.price?.note ?? null,
    },
    availability: availabilityFrom(offers.map((o) => o.status)),
    availabilityLabel: event.availabilityLabel || null,
    description: stripEmoji(clean(event.description || '')),
    sourceCheckedAt: event.sourceCheckedAt || null,
  };
}

export function compareEvents(a, b) {
  if (a.dateTBD !== b.dateTBD) return a.dateTBD ? 1 : -1;
  return (
    String(a.date || '9999').localeCompare(String(b.date || '9999')) ||
    String(a.start || '99:99').localeCompare(String(b.start || '99:99')) ||
    a.title.localeCompare(b.title, 'pl')
  );
}
