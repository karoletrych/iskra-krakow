import * as cheerio from 'cheerio';
import {
  fetchText,
  clean,
  decodeEntities,
  parseAge,
  parsePrice,
  offer,
  finalizeEvent,
  mapUrlFor,
  mapLimit,
  addHours,
  slugify,
} from '../lib.mjs';

const LISTING_URL = 'https://minirandki.pl/imprezy-dla-singli-krakow/';

function normalizeVenue(rawName, rawAddress) {
  const name = clean(rawName);
  const address = clean(rawAddress).replace(/^ulica\s+/i, 'ul. ').replace(/^ul\.\s*/i, 'ul. ');
  const unknownName = /podamy wkrótce|announced soon/i.test(name);
  const unknownAddress = /podamy wkrótce|announced soon/i.test(address);
  if (unknownName || unknownAddress) {
    return { venue: 'Lokalizacja podana wkrótce', address: 'Kraków', mapUrl: null, locationKnown: false };
  }
  return {
    venue: name,
    address: [address, 'Kraków'].filter(Boolean).join(', '),
    mapUrl: mapUrlFor(`${name}, ${address}, Kraków`),
    locationKnown: true,
  };
}

function eventCopy({ min, max, english }) {
  if (english) {
    return `English Speed Dating in Kraków for singles aged ${min}–${max}. You will meet around a dozen new people in short 5–7 minute conversations; if the spark is mutual, you get each other's contact details. The event is conducted in English.`;
  }
  const ageText = max != null ? `w wieku ${min}–${max} lat` : `w wieku ${min}+ lat`;
  return `Szybkie randki w Krakowie dla singli ${ageText}. Kilkanaście 5–7-minutowych rozmów przy stolikach w luźnej atmosferze, a po nich szansa na wymianę kontaktów, jeśli sympatia jest obustronna.`;
}

export async function fetchMiniRandki(log = () => {}) {
  const listing = await fetchText(LISTING_URL);
  const $ = cheerio.load(listing);

  const cards = [];
  $('li.grid-item').each((_, el) => {
    const $card = $(el);
    const $link = $card.find('h3 a').first();
    const href = $link.attr('href');
    if (!href || !/\/event\//.test(href)) return;
    const info = $card
      .find('.info-table li')
      .map((_, li) => clean($(li).text()))
      .get();
    const placeParts = (info[2] || '').split('|').map((part) => part.trim());
    cards.push({
      url: href,
      title: clean($link.text()),
      date: new URL(href).searchParams.get('event_date'),
      start: (info[1] || '').match(/\d{1,2}:\d{2}/)?.[0] || null,
      venue: placeParts[0] || '',
      address: placeParts[1] || '',
    });
  });

  // Na liście niektóre wydarzenia mogą się powtórzyć (np. starsze wpisy) – deduplikujemy.
  const unique = [...new Map(cards.map((card) => [card.url, card])).values()];

  const events = await mapLimit(unique, 4, async (card) => {
    let html = '';
    try {
      html = await fetchText(card.url);
    } catch (error) {
      log(`  ! MiniRandki: nie udało się pobrać ${card.url} (${error.message})`);
    }

    const $detail = cheerio.load(html || '');
    const detailTitle = clean($detail('h1.product_title').first().text()) || card.title;
    const rawVariations = $detail('[data-product_variations]').first().attr('data-product_variations');

    const offers = [];
    if (rawVariations) {
      try {
        const variations = JSON.parse(decodeEntities(rawVariations));
        for (const variation of variations) {
          const attrs = variation.attributes || {};
          const who = String(Object.values(attrs)[0] || '').toLowerCase();
          const label = /kobiet|woman/i.test(who) ? 'Kobiety' : /mężczyzn|mezczyzn|man/i.test(who) ? 'Mężczyźni' : clean(who);
          const isInStock = variation.is_in_stock !== false && !/out-of-stock/i.test(variation.availability_html || '');
          offers.push(
            offer(label, {
              price: parsePrice(variation.display_price),
              regularPrice: parsePrice(variation.display_regular_price),
              status: isInStock ? 'available' : 'waitlist',
              slots: null,
            }),
          );
        }
      } catch (error) {
        log(`  ! MiniRandki: nie udało się odczytać wariantów dla ${card.url} (${error.message})`);
      }
    }

    // Kolejność: Kobiety, Mężczyźni (dla wygody na karcie).
    offers.sort((a, b) => (a.label === 'Kobiety' ? -1 : b.label === 'Kobiety' ? 1 : 0));

    const english = /english/i.test(detailTitle) || /english-speed-dating/i.test(card.url);
    const age = parseAge(detailTitle, card.url);
    const isPlus = /\+45|45\+/.test(detailTitle) || age.max == null;
    let title;
    if (english) {
      title = age.min != null ? `English Speed Dating ${age.min}–${age.max}` : 'English Speed Dating';
    } else if (isPlus) {
      title = 'Szybkie Randki 45+';
    } else if (age.min != null && age.max != null) {
      title = `Speed Dating ${age.min}–${age.max} lat`;
    } else {
      title = detailTitle;
    }

    const categories = ['speed'];
    const badges = [];
    if (english) {
      categories.push('english');
      badges.push('English');
    }
    const location = normalizeVenue(card.venue, card.address);
    const start = card.start || null;
    const end = start ? addHours(start, 2) : null;

    return finalizeEvent({
      id: `minirandki-${slugify(card.url.match(/\/event\/([^/]+)/)?.[1] || title)}-${card.date || ''}`,
      sourceId: 'minirandki',
      title,
      url: card.url,
      date: card.date,
      start,
      end,
      endApprox: true,
      venue: location.venue,
      address: location.address,
      mapUrl: location.mapUrl,
      ageMin: age.min,
      ageMax: age.max,
      ageLabel: age.min != null && age.max != null ? `${age.min}–${age.max} lat` : age.min != null ? `${age.min}+` : 'bez widełek',
      language: english ? 'en' : 'pl',
      categories,
      badges,
      offers,
      description: eventCopy({ min: age.min, max: age.max, english }),
    });
  });

  return events;
}
