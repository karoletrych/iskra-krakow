import {
  clean,
  localParts,
  mapUrlFor,
  offer,
  finalizeEvent,
  UA,
} from '../lib.mjs';

const EVENTS_PAGE = 'https://picme.pl/wydarzenia/';
// Publiczny klucz anon z frontendu PicMe (React app) – służy tylko do czytania
// publicznej listy wydarzeń przez funkcję RPC event_public_list.
const SUPABASE_URL = 'https://fuichwpxatfmpjllabzu-all.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ1aWNod3B4YXRmbXBqbGxhYnp1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MTgxMzEwNjEsImV4cCI6MjAzMzcwNzA2MX0.53W7sZ_ZmqDy9l1-fSAqYOiu3AUNqNyUF8ZaD7jYtGU';

const MONTHS_GEN = [
  'stycznia',
  'lutego',
  'marca',
  'kwietnia',
  'maja',
  'czerwca',
  'lipca',
  'sierpnia',
  'września',
  'października',
  'listopada',
  'grudnia',
];

function formatPlDate(iso) {
  if (!iso) return null;
  const [year, month, day] = iso.split('-').map(Number);
  if (!year || !month || !day) return null;
  return `${day} ${MONTHS_GEN[month - 1]} ${year}`;
}

async function fetchPicmeEvents() {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/event_public_list`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      'content-type': 'application/json',
      origin: 'https://picme.pl',
      referer: EVENTS_PAGE,
      'user-agent': UA,
    },
    body: JSON.stringify({
      p_limit: 100,
      p_offset: 0,
      p_region_slug: null,
      p_date_range: 'all',
      p_sort: 'date',
      p_sort_dir: 'asc',
      p_locale: 'pl',
    }),
  });
  if (!res.ok) throw new Error(`PicMe API HTTP ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error('PicMe API zwróciło nieoczekiwany format');
  return data;
}

export async function fetchPicme(log = () => {}) {
  const rawEvents = await fetchPicmeEvents();
  const krakow = rawEvents.filter(
    (event) => event?.region_slug === 'krakow' || /kraków|krakow/i.test(event?.region_display_name || ''),
  );

  return krakow.map((raw) => {
    const ages = Array.isArray(raw.recommended_age) ? raw.recommended_age : [];
    const ageMin = Number.isFinite(ages[0]) ? Number(ages[0]) : null;
    const ageMax = Number.isFinite(ages[1]) ? Number(ages[1]) : null;
    const ageText = ageMin != null && ageMax != null ? `${ageMin}–${ageMax} lat` : 'bez widełek';
    const tbd = raw.kind === 'GAUGING_INTEREST' || !raw.event_date;
    const startParts = raw.game_start ? localParts(raw.game_start) : null;
    const endParts = raw.game_end ? localParts(raw.game_end) : null;
    const plannedDate = raw.event_date ? formatPlDate(raw.event_date) : null;
    const plannedStart = startParts && endParts ? `${startParts.time}–${endParts.time}` : null;

    let dateNote = null;
    let description = clean(raw.description || '');
    if (tbd) {
      dateNote = plannedDate
        ? `nieogłoszony (wstępnie ${plannedDate})`
        : 'nieogłoszony — zbierają chętnych';
      description +=
        ' PicMe najpierw zbiera zainteresowanie, a termin i miejsce potwierdza, gdy zbierze się wystarczająco dużo osób.' +
        (plannedDate
          ? ` Wstępny termin to ${plannedDate}${plannedStart ? `, godz. ${plannedStart}` : ''} — jeszcze nieoficjalny.`
          : '');
    }
    description +=
      ' Strefa Spotkań to masowe spotkanie na żywo: przychodzisz w dane miejsce, a aplikacja PicMe pokazuje uczestników w pobliżu i pomaga umówić się na rozmowę. Wstęp jest wolny, a zapisy odbywają się przez aplikację PicMe.';

    const locationHidden = raw.hide_location || !raw.location_name;
    const venue = locationHidden ? 'Lokalizacja podana wkrótce' : clean(raw.location_name);
    const address = locationHidden
      ? 'Kraków'
      : [clean(raw.location_address || ''), 'Kraków'].filter(Boolean).join(', ');
    const mapUrl = locationHidden ? null : mapUrlFor(`${venue}, ${raw.location_address || 'Kraków'}`);

    return finalizeEvent({
      id: `picme-${raw.slug || raw.id}`,
      sourceId: 'picme',
      title: `PicMe Kraków — Strefa Spotkań ${ageText}`,
      url: `${EVENTS_PAGE}?event=${encodeURIComponent(raw.slug || '')}`,
      date: tbd ? null : raw.event_date,
      dateNote,
      preliminaryDate: tbd ? raw.event_date || null : null,
      dateTBD: tbd,
      start: tbd ? null : startParts?.time || null,
      end: tbd ? null : endParts?.time || null,
      venue,
      address,
      mapUrl,
      ageMin,
      ageMax,
      ageLabel: ageText,
      language: 'pl',
      categories: ['social'],
      badges: ['Wstęp wolny', 'Zapisy w aplikacji'],
      offers: [
        offer('Wejście', {
          price: 0,
          status: 'unknown',
          slots: null,
          statusLabel: 'zapisy w aplikacji PicMe',
        }),
      ],
      availabilityLabel: tbd ? 'Zbierają chętnych' : 'Zapisy w aplikacji',
      description,
    });
  });
}
