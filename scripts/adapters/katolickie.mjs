import * as cheerio from 'cheerio';
import {
  fetchText,
  clean,
  ldJsonBlocks,
  parsePrice,
  offer,
  finalizeEvent,
  mapUrlFor,
} from '../lib.mjs';

const URL = 'https://katolickiewarsztatytaneczne.pl/wydarzenie/krakow-31-01-2027-katolickie-randki/';

export async function fetchKatolickie(log = () => {}) {
  const html = await fetchText(URL);
  const $ = cheerio.load(html);
  const blocks = ldJsonBlocks(html);
  const product = blocks.find((b) => b?.['@type'] === 'Product');
  if (!product) throw new Error('Brak JSON-LD Product na stronie Katolickich Warsztatów Tanecznych');

  $('script, style, noscript').remove();
  const text = clean($('body').text());

  const price = parsePrice(product.offers?.[0]?.priceSpecification?.[0]?.price ?? product.offers?.[0]?.price);
  const inStock = !/OutOfStock/i.test(product.offers?.[0]?.availability || '') && !/Brak miejsc/i.test(text);
  const hasCart = /Dodaj do koszyka/i.test(text);

  const dateMatch = text.match(/Kraków\s+(\d{2})\.(\d{2})\.(\d{4})/i) || URL.match(/(\d{2})\.(\d{2})\.(\d{4})/);
  if (!dateMatch) throw new Error('Nie znaleziono daty wydarzenia');
  const date = `${dateMatch[3]}-${dateMatch[2]}-${dateMatch[1]}`;

  // Na stronie są dwie grupy wiekowe: 13:00–15:00 (27–45 lat) i 15:00–17:00 (20–32 lata).
  const groups = [];
  const groupRe = /(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})\s*[–-]\s*kobiety i mężczyźni w wieku\s*(\d{2})\s*[-–]\s*(\d{2})\s*lat/gi;
  for (const match of text.matchAll(groupRe)) {
    groups.push({ start: match[1], end: match[2], ageMin: Number(match[3]), ageMax: Number(match[4]) });
  }
  if (!groups.length) throw new Error('Nie znaleziono grup wiekowych na stronie');

  const venue = 'Aula św. Kingi';
  const address = 'ul. Komandosów 18, Kraków';
  const baseDescription =
    'Katolickie szybkie randki dla kobiet i mężczyzn, którzy szukają trwałej relacji opartej na wspólnych wartościach i wierze. Kilkanaście krótkich, około 5-minutowych rozmów przy stolikach. Cała opłata za udział w krakowskiej edycji zostanie przeznaczona na terapię i rehabilitację dziecka.';

  return groups.map((group, index) =>
    finalizeEvent({
      id: `katolickie-krakow-${date}-${group.start.replace(':', '')}`,
      sourceId: 'katolickie',
      title: `Katolickie szybkie randki ${group.ageMin}–${group.ageMax} lat`,
      url: URL,
      date,
      start: group.start,
      end: group.end,
      venue,
      address,
      mapUrl: mapUrlFor(`${venue}, ${address}`),
      ageMin: group.ageMin,
      ageMax: group.ageMax,
      ageLabel: `${group.ageMin}–${group.ageMax} lat`,
      language: 'pl',
      categories: ['speed', 'faith'],
      badges: ['Katolickie', 'Cel charytatywny'],
      offers: [
        offer('Bilety', {
          price,
          status: inStock && hasCart ? 'available' : 'waitlist',
          slots: null,
        }),
      ],
      priceNote: index === 0 && groups.length > 1 ? 'Udział w drugiej grupie wiekowej: +30 zł' : null,
      description: baseDescription,
    }),
  );
}
