import * as cheerio from 'cheerio';
import {
  fetchText,
  clean,
  ldJsonBlocks,
  localParts,
  parsePrice,
  offer,
  finalizeEvent,
  mapUrlFor,
  slugify,
} from '../lib.mjs';

const URL = 'https://euphire.pl/slow-dating';

const MONTHS_GEN = {
  stycznia: 'stycznia',
  lutego: 'lutego',
  marca: 'marca',
  kwietnia: 'kwietnia',
  maja: 'maja',
  czerwca: 'czerwca',
  lipca: 'lipca',
  sierpnia: 'sierpnia',
  września: 'września',
  października: 'października',
  listopada: 'listopada',
  grudnia: 'grudnia',
};

function priceNoteFrom(text) {
  // „Do 4 stycznia. Od 5 stycznia bilet kosztuje 319 zł.”
  const early = text.match(/Do\s+(\d{1,2})\s+(stycznia|lutego|marca|kwietnia|maja|czerwca|lipca|sierpnia|września|października|listopada|grudnia)\.?\s*Od\s+(\d{1,2})\s+\2[^.]*?(\d{3})\s*zł/i);
  if (early) {
    return `Cena early bird obowiązuje do ${Number(early[1])} ${MONTHS_GEN[early[2]]}. Od ${Number(early[3])} ${MONTHS_GEN[early[2]]} bilet kosztuje ${early[4]} zł.`;
  }
  return null;
}

export async function fetchEuphire(log = () => {}) {
  const html = await fetchText(URL);
  const blocks = ldJsonBlocks(html);
  const eventLd = blocks.find((b) => b?.['@type'] === 'Event');
  if (!eventLd) throw new Error('Brak danych Event w JSON-LD na euphire.pl/slow-dating');

  const $ = cheerio.load(html);
  $('script, style, noscript').remove();
  const text = clean($('body').text());

  const startParts = localParts(eventLd.startDate);
  const endParts = localParts(eventLd.endDate);
  const offers = [];
  for (const item of eventLd.offers || []) {
    const isWomen = /kobiet/i.test(item.name || '');
    const status = /SoldOut/i.test(item.availability || '')
      ? 'waitlist'
      : /LimitedAvailability|InStock/i.test(item.availability || '')
        ? 'available'
        : 'unknown';
    offers.push(
      offer(isWomen ? 'Kobiety' : 'Mężczyźni', {
        price: parsePrice(item.price),
        status,
        slots: null,
      }),
    );
  }
  offers.sort((a, b) => (a.label === 'Kobiety' ? -1 : 1));

  const age = text.match(/singli ok\.?\s*(\d{2})\s*[-–]\s*(\d{2})\s*lat/i);
  const ageMin = age ? Number(age[1]) : 27;
  const ageMax = age ? Number(age[2]) : 45;

  const street = clean(eventLd.location?.address?.streetAddress || '');
  const venue = clean(eventLd.location?.name || 'BlissHouse');
  const note = priceNoteFrom(text);

  const description =
    clean(eventLd.description) +
    ' W cenie: pięć godzin prowadzonego doświadczenia, kameralna grupa singli w zbliżonym wieku, ćwiczenia i moderowane rozmowy w parach, autorska gra „Labirynt Rozmów” oraz przekąski i napoje w przerwie.';

  return [
    finalizeEvent({
      id: `euphire-slow-dating-${startParts?.date || ''}`,
      sourceId: 'euphire',
      title: `Slow Dating ${ageMin}–${ageMax} lat`,
      url: URL,
      date: startParts?.date || null,
      start: startParts?.time || null,
      end: endParts?.time || null,
      venue,
      address: [street, 'Kraków'].filter(Boolean).join(', '),
      mapUrl: mapUrlFor(`${venue}, ${street}, Kraków`),
      ageMin,
      ageMax,
      ageLabel: `ok. ${ageMin}–${ageMax} lat`,
      language: 'pl',
      categories: ['slow'],
      badges: ['5 godzin', 'Kameralna grupa'],
      offers,
      priceNote: note,
      description,
    }),
  ];
}
