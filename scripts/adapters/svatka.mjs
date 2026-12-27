import * as cheerio from 'cheerio';
import {
  fetchText,
  clean,
  decodeEntities,
  localParts,
  parseAge,
  parsePrice,
  offer,
  finalizeEvent,
  mapUrlFor,
  slugify,
} from '../lib.mjs';

const URL = 'https://svatka.pl/zapisy/krakow/';

function parseIcsTime(href, key) {
  const match = href?.match(new RegExp(`${key}=(\\d{4})(\\d{2})(\\d{2})T(\\d{2})(\\d{2})(\\d{2})Z`));
  if (!match) return null;
  return localParts(`${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}:${match[6]}Z`);
}

function classify(title) {
  const age = parseAge(title);
  if (/chrześcijańskie|chrzescijanskie/i.test(title)) {
    return {
      title: 'Chrześcijańskie szybkie randki',
      categories: ['speed', 'faith'],
      badges: ['Dla katolików'],
      ageMin: null,
      ageMax: null,
      ageLabel: 'bez widełek',
    };
  }
  if (/slow dating/i.test(title)) {
    return {
      title: `Slow Dating ${age.min ?? 35}–${age.max ?? 49} lat`,
      categories: ['slow'],
      badges: ['Dłuższe rozmowy'],
      ageMin: age.min ?? 35,
      ageMax: age.max ?? 49,
      ageLabel: `${age.min ?? 35}–${age.max ?? 49} lat`,
    };
  }
  if (/podróży|podrozy/i.test(title)) {
    return {
      title: 'Speed dating dla miłośników podróży',
      categories: ['speed', 'themed', 'travel'],
      badges: ['Podróże'],
      ageMin: 24,
      ageMax: 48,
      ageLabel: 'open (zwykle 24–48 lat)',
    };
  }
  if (age.min != null && age.max != null) {
    return {
      title: `Speed dating ${age.min}–${age.max} lat`,
      categories: ['speed'],
      badges: [],
      ageMin: age.min,
      ageMax: age.max,
      ageLabel: `${age.min}–${age.max} lat`,
    };
  }
  return { title: 'Speed dating', categories: ['speed'], badges: [], ageMin: null, ageMax: null, ageLabel: 'bez widełek' };
}

function tidyDescription(raw, kind) {
  let text = clean(raw)
    .replace(/\*\*/g, '')
    .replace(/ZAKOCHAJ SIĘ W 2026!?\s*<?3?/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (kind === 'slow') {
    text = text.replace(/^SPEED DATING W KRAKOWIE\s+SLOW DATING KRAKÓW\s*/i, '');
  }
  return text;
}

export async function fetchSvatka(log = () => {}) {
  const html = await fetchText(URL);
  const $ = cheerio.load(html);
  const events = [];
  const seen = new Set();

  $('.evo_metarow_tix').each((_, tix) => {
    const $tix = $(tix);
    const $ev = $tix.closest('.eventon_list_event');
    if (!$ev.length) return;
    const eventId = $tix.attr('data-event_id');
    if (!eventId || seen.has(eventId)) return;
    seen.add(eventId);

    const rawTitle = clean($ev.find('.evcal_event_title').first().text());
    const rawDescription = $ev.find('.eventon_desc_in').first().text();
    const locName = clean($ev.find('.evo_location_name').first().text());
    const locAddress = clean($ev.find('.evo_location_address').first().text());
    const icsHref = $ev.find('a.evo_ics_nCal').attr('href') || '';

    // Strona Krakowa potrafi zawierać też wydarzenia z innych miast (np. Łódź).
    const cityHaystack = `${rawTitle} ${locName} ${locAddress} ${rawDescription}`;
    const isKrakow = /krak/i.test(cityHaystack);
    if (!isKrakow) return;

    const start = parseIcsTime(icsHref, 'sunix');
    const end = parseIcsTime(icsHref, 'eunix');
    const info = classify(rawTitle);
    const isSlow = info.categories.includes('slow');

    const offers = [];
    const $form = $ev.find('form.variations_form').first();
    const rawVariations = $form.attr('data-product_variations');
    if (rawVariations) {
      try {
        const variations = JSON.parse(decodeEntities(rawVariations));
        for (const variation of variations) {
          const who = String(variation.attributes?.attribute_pa_plec || '').toLowerCase();
          const label = /kobieta/i.test(who) ? 'Kobiety' : /mezczyzna|mężczyzna/i.test(who) ? 'Mężczyźni' : clean(who);
          const stockText = clean(String(variation.availability_html || '').replace(/<[^>]+>/g, ' '));
          const stockMatch = stockText.match(/(\d+)\s*w magazynie/i);
          const inStock = variation.is_in_stock !== false && !/Brak w magazynie/i.test(stockText);
          offers.push(
            offer(label, {
              price: parsePrice(variation.display_price),
              regularPrice: parsePrice(variation.display_regular_price),
              status: inStock ? 'available' : 'waitlist',
              slots: inStock && stockMatch ? Number(stockMatch[1]) : 0,
            }),
          );
        }
      } catch (error) {
        log(`  ! Svatka: nie udało się odczytać wariantów wydarzenia ${eventId} (${error.message})`);
      }
    }
    offers.sort((a, b) => (a.label === 'Kobiety' ? -1 : b.label === 'Kobiety' ? 1 : 0));

    const unknownLocation = !locName || /niespodzianka|podamy wkrótce/i.test(locName);
    const venue = unknownLocation ? 'Lokalizacja podana wkrótce' : locName;
    const address = unknownLocation ? 'Kraków' : [locAddress, 'Kraków'].filter(Boolean).join(', ');
    const mapUrl = unknownLocation ? null : mapUrlFor(`${locName}, ${locAddress || 'Kraków'}`);

    const description = tidyDescription(rawDescription, isSlow ? 'slow' : 'other');

    events.push(
      finalizeEvent({
        id: `svatka-${eventId}`,
        sourceId: 'svatka',
        title: info.title,
        url: URL,
        date: start?.date || null,
        start: start?.time || null,
        end: end?.time || null,
        venue,
        address,
        mapUrl,
        ageMin: info.ageMin,
        ageMax: info.ageMax,
        ageLabel: info.ageLabel,
        language: 'pl',
        categories: info.categories,
        badges: info.badges,
        offers,
        description,
      }),
    );
  });

  return events;
}
