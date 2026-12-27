import * as cheerio from 'cheerio';
import {
  fetchText,
  clean,
  stripEmoji,
  localParts,
  parsePrice,
  offer,
  finalizeEvent,
  mapUrlFor,
  mapLimit,
  slugify,
} from '../lib.mjs';

const BASE = 'https://date-me.pl';
const EVENTS_URL = `${BASE}/events`;
const CURL_HEADERS = {
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'pl-PL,pl;q=0.9,en;q=0.8',
  'Sec-Fetch-Dest': 'document',
  'Sec-Fetch-Mode': 'navigate',
  'Sec-Fetch-Site': 'none',
  'Upgrade-Insecure-Requests': '1',
};

function bodyText(html) {
  const $ = cheerio.load(html);
  $('script, style, noscript').remove();
  return clean($('body').text());
}

function classify(rawTitle) {
  const title = stripEmoji(rawTitle);
  if (/Impreza Singli/i.test(title)) {
    return { title: 'Impreza Singli', categories: ['party'], badges: ['Impreza singli'] };
  }
  if (/Queer Dating/i.test(title)) {
    return { title: 'Queer Dating', categories: ['queer'], badges: ['LGBTQ+'] };
  }
  if (/Tennis Dating/i.test(title)) {
    return { title: 'Tennis Dating', categories: ['speed', 'themed', 'sport'], badges: ['Tenis'] };
  }
  if (/Squash Dating/i.test(title)) {
    return { title: 'Squash Dating', categories: ['speed', 'themed', 'sport'], badges: ['Squash'] };
  }
  if (/Speed Dating/i.test(title)) {
    return { title: 'Speed Dating w Krakowie', categories: ['speed'], badges: [] };
  }
  return { title, categories: ['speed'], badges: [] };
}

/**
 * Statyczny HTML listy DateMe nie zawiera ani dat, ani counts dla mężczyzn
 * (te elementy są dorenderowywane po stronie klienta). Daty siedzą w payloadzie
 * RSC w kolejności kart, a pełne dane (wiek, adres, bilety) są na stronie
 * szczegółów wydarzenia – więc łączymy jedno z drugim.
 */
function extractRscDates(html) {
  return [...html.matchAll(/\$D(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z)/g)].map((m) => m[1]);
}

function parseDetailOffers($detail, text) {
  const offers = [];

  const men = text.match(/(\d+(?:[.,]\d+)?)\s*zł\s*\(mężczyźni\)/i);
  const women = text.match(/(\d+(?:[.,]\d+)?)\s*zł\s*\(kobiety\)/i);

  if (men && women) {
    const countK = text.match(/Dostępne bilety dla kobiet:\s*(\d+)/);
    const countM = text.match(/Dostępne bilety dla mężczyzn:\s*(\d+)/);
    const soldK = /Bilety dla kobiet wyprzedane/i.test(text);
    const soldM = /Bilety dla mężczyzn wyprzedane/i.test(text);
    offers.push(
      offer('Kobiety', {
        price: parsePrice(women[1]),
        status: countK && Number(countK[1]) > 0 ? 'available' : soldK || countK ? 'waitlist' : 'unknown',
        slots: countK ? Number(countK[1]) : soldK ? 0 : null,
      }),
      offer('Mężczyźni', {
        price: parsePrice(men[1]),
        status: countM && Number(countM[1]) > 0 ? 'available' : soldM || countM ? 'waitlist' : 'unknown',
        slots: countM ? Number(countM[1]) : soldM ? 0 : null,
      }),
    );
    return offers;
  }

  // Jedna pula biletów (np. Queer Dating) – cena regularna bywa przekreślona.
  const $regular = $detail('.line-through').first();
  const regular = parsePrice($regular.text());
  const current = parsePrice($regular.next().text());
  const fallback = parsePrice(text.match(/Cena biletu:.*?(\d+(?:[.,]\d+)?)\s*zł/i)?.[1] || null);
  const single = text.match(/Dostępne bilety:\s*(\d+)/);
  const sold = /Bilety wyprzedane/i.test(text);
  const slots = single ? Number(single[1]) : null;
  offers.push(
    offer('Bilety', {
      price: current ?? fallback,
      regularPrice: regular,
      status: slots != null && slots > 0 ? 'available' : slots === 0 || sold ? 'waitlist' : 'unknown',
      slots,
    }),
  );
  return offers;
}

export async function fetchDateMe(log = () => {}) {
  const html = await fetchText(EVENTS_URL, { curl: true, headers: CURL_HEADERS, retries: 3 });
  const $ = cheerio.load(html);
  const rscDates = extractRscDates(html);

  const allCards = [];
  $('h3 a[href^="/event/"]').each((index, anchor) => {
    const $a = $(anchor);
    const rawTitle = clean($a.text());
    const $card = $a.closest('div.rounded-lg');
    if (!$card.length) return;
    allCards.push({
      index,
      rawTitle,
      href: $a.attr('href'),
      cardText: clean($card.text()),
      rscDate: rscDates[index] || null,
    });
  });

  const cards = allCards.filter((card) => {
    if (!/Kraków|Krakowie/.test(card.cardText)) return false;
    if (/Katowice|Warszawa|Wrocław|Częstochowa/.test(card.cardText) && !/Kraków|Krakowie/.test(card.rawTitle)) return false;
    return true;
  });

  const events = await mapLimit(cards, 3, async (card) => {
    const url = `${BASE}${card.href}`;
    const info = classify(card.rawTitle);
    const dateParts = card.rscDate ? localParts(card.rscDate) : null;

    let detail = '';
    try {
      detail = await fetchText(url, { curl: true, headers: CURL_HEADERS, retries: 3 });
    } catch (error) {
      log(`  ! DateMe: nie udało się pobrać ${url} (${error.message})`);
    }

    const $detail = cheerio.load(detail || '');
    const mapUrl = $detail('a[href*="google.com/maps"]').first().attr('href') || null;
    const text = detail ? bodyText(detail) : '';

    const time = text.match(/Godzina:\s*(\d{1,2}:\d{2})/)?.[1] || dateParts?.time || null;
    const ageMatch = text.match(/Wiek:\s*(\d{1,2})\s*[-–]\s*(\d{1,2})\s*lat/);
    const ageMin = ageMatch ? Number(ageMatch[1]) : null;
    const ageMax = ageMatch ? Number(ageMatch[2]) : null;

    // Miejsce i adres: anchor mapy + sąsiadujący z nim blok adresowy.
    const $venueAnchor = $detail('a[href*="google.com/maps"]').first();
    let venue = clean($venueAnchor.text()).replace(/,\s*Kraków$/i, '').trim();
    if (!venue) {
      const m = text.match(/Miejsce:\s*(.*?),\s*Kraków/);
      venue = clean(m?.[1] || '');
    }
    let address = clean($venueAnchor.parent().find('span.block').first().text()) || 'Kraków';

    // Opis: tekst pomiędzy tytułem a sekcją „Data:”.
    let description = '';
    const startMarker = 'Wszystkie wydarzenia';
    const startIdx = text.indexOf(startMarker);
    const dataIdx = text.indexOf('Data:', Math.max(0, startIdx));
    if (startIdx >= 0 && dataIdx > startIdx) {
      let chunk = text.slice(startIdx + startMarker.length, dataIdx).trim();
      if (chunk.startsWith(card.rawTitle)) chunk = chunk.slice(card.rawTitle.length).trim();
      else if (chunk.startsWith(info.title)) chunk = chunk.slice(info.title.length).trim();
      description = clean(chunk);
    }

    // Opis Tenisa pochodzi z grudniowej edycji i wciąż wspomina „12 grudnia”.
    // Podmieniamy tylko tę nieaktualną datę na datę wydarzenia z listy.
    if (dateParts?.date && dateParts.date !== '2026-12-12' && /Tennis Dating/i.test(info.title)) {
      const [, month, day] = dateParts.date.split('-');
      const genitive = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'][Number(month) - 1];
      description = description.replace(/\b12 grudnia\b/g, `${Number(day)} ${genitive}`);
    }

    const unknownVenue = !venue || /podamy wkrótce/i.test(venue);
    const finalVenue = unknownVenue ? 'Lokalizacja podana wkrótce' : venue;

    return finalizeEvent({
      id: `dateme-${slugify(info.title)}-${dateParts?.date || ''}`,
      sourceId: 'dateme',
      title: info.title,
      url,
      date: dateParts?.date || null,
      start: time,
      end: null,
      venue: finalVenue,
      address: unknownVenue ? 'Kraków' : address,
      mapUrl: unknownVenue ? mapUrlFor(`${finalVenue}, Kraków`) : mapUrl || mapUrlFor(`${finalVenue}, ${address}`),
      ageMin,
      ageMax,
      ageLabel: ageMin != null && ageMax != null ? `${ageMin}–${ageMax} lat` : 'bez widełek',
      language: 'pl',
      categories: info.categories,
      badges: info.badges,
      offers: parseDetailOffers($detail, text),
      description,
    });
  });

  return events;
}
