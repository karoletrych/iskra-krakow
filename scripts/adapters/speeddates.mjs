import * as cheerio from 'cheerio';
import {
  fetchText,
  ldJsonBlocks,
  flattenLd,
  localParts,
  parsePrice,
  parseAge,
  ageLabel,
  offer,
  finalizeEvent,
  mapUrlFor,
  mapLimit,
  clean,
  slugify,
} from '../lib.mjs';

const BASE = 'https://speed-dates.pl';
const LISTING_URL = `${BASE}/randki/krakow/`;

function cleanTitle(name) {
  let title = name.replace(/\s*\(\d{2}\s*[-–]\s*\d{2}\s*lat\)\s*$/i, '').trim();

  if (/wyższym wykształceniem/i.test(title)) {
    return { title: 'Krakowski Speed Dating — wyższe wykształcenie', categories: ['speed', 'education'] };
  }
  if (/^MEGA/i.test(title)) {
    return { title, categories: ['speed', 'mega'] };
  }
  return { title, categories: ['speed'] };
}

export async function fetchSpeedDates(log = () => {}) {
  const listing = await fetchText(LISTING_URL);
  const blocks = ldJsonBlocks(listing);
  const itemList = blocks.find((block) => block?.['@type'] === 'ItemList');
  const items = (itemList?.itemListElement || []).map((entry) => entry.item).filter(Boolean);

  const events = await mapLimit(items, 3, async (item) => {
    // JSON-LD na liście nie zawiera liczby wolnych miejsc, więc zaglądamy
    // na stronę pojedynczego wydarzenia (sidebar „Wolne miejsca i ceny”).
    let page = '';
    try {
      page = await fetchText(item.url);
    } catch (error) {
      log(`  ! Speed-Dates: nie udało się pobrać ${item.url} (${error.message})`);
    }

    const offers = [];
    if (page) {
      const $ = cheerio.load(page);
      $('.sb-mrow').each((_, row) => {
        const $row = $(row);
        const label = clean($row.find('.sb-mlab').text());
        const rawValue = clean($row.find('.sb-mval').text()).toLowerCase();
        const count = rawValue === 'brak' ? 0 : Number(rawValue);
        const price = parsePrice($row.find('.sb-mcena').text());
        const soldOut = rawValue === 'brak' || rawValue === '0' || !Number.isFinite(count);
        offers.push(
          offer(label, {
            price,
            status: soldOut ? 'waitlist' : 'available',
            slots: Number.isFinite(count) ? count : null,
          }),
        );
      });
    }

    if (!offers.length) {
      for (const itemOffer of item.offers || []) {
        const soldOut = /SoldOut/i.test(itemOffer.availability || '');
        offers.push(
          offer(/kobiet/i.test(itemOffer.name) ? 'Kobiety' : 'Mężczyźni', {
            price: parsePrice(itemOffer.price),
            status: soldOut ? 'waitlist' : 'available',
            slots: null,
          }),
        );
      }
    }

    const startParts = localParts(item.startDate);
    const endParts = localParts(item.endDate);
    const age = parseAge(item.name);
    const { title, categories } = cleanTitle(clean(item.name));
    const street = clean(item.location?.address?.streetAddress || '');
    const venue = clean(item.location?.name || '');
    const badges = [];
    if (categories.includes('education')) badges.push('Wyższe wykształcenie');
    if (categories.includes('mega')) badges.push('Mega 50+ osób');

    return finalizeEvent({
      id: `speeddates-${slugify(title)}-${startParts?.date || ''}`,
      sourceId: 'speeddates',
      title,
      url: item.url,
      date: startParts?.date,
      start: startParts?.time,
      end: endParts?.time || null,
      venue,
      address: [street, 'Kraków'].filter(Boolean).join(', '),
      mapUrl: mapUrlFor(`${venue}, ${street}, Kraków`),
      ageMin: age.min,
      ageMax: age.max,
      ageLabel: ageLabel(age.min, age.max),
      language: 'pl',
      categories,
      badges,
      offers,
      description:
        clean(item.description) +
        (categories.includes('mega')
          ? ' To duża edycja: na parkiecie jest 50 osób lub więcej, więc rozmów jest naprawdę sporo.'
          : '') +
        (categories.includes('education')
          ? ' Spotkanie dedykowane osobom z wyższym wykształceniem.'
          : ''),
    });
  });

  return events;
}
