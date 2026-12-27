import * as cheerio from 'cheerio';
import {
  fetchText,
  clean,
  parsePrice,
  offer,
  finalizeEvent,
  mapUrlFor,
  mapLimit,
  slugify,
} from '../lib.mjs';

const BASE = 'https://randki.fantastic.com.pl';
const LISTING_URL = `${BASE}/speed-dating-krakow/`;

const MONTHS = {
  stycznia: '01',
  lutego: '02',
  marca: '03',
  kwietnia: '04',
  maja: '05',
  czerwca: '06',
  lipca: '07',
  sierpnia: '08',
  września: '09',
  wrzesnia: '09',
  października: '10',
  listopada: '11',
  grudnia: '12',
};

function parseAgeLabel(label) {
  const range = label.match(/(\d{2})\s*[-–]\s*(\d{2})/);
  if (range) return { min: Number(range[1]), max: Number(range[2]), text: `${range[1]}–${range[2]} lat` };
  const plus = label.match(/(\d{2})\s*(?:\+|PLUS)|\+\s*(\d{2})/i) || label.match(/(\d{2})\s*PLUS/i);
  if (plus) {
    const min = Number(plus[1]);
    return { min, max: null, text: `${min}+` };
  }
  return { min: null, max: null, text: 'bez widełek' };
}

function parseDateText(raw) {
  const full = raw.match(/(\d{1,2})\s+(stycznia|lutego|marca|kwietnia|maja|czerwca|lipca|sierpnia|września|wrzesnia|października|listopada|grudnia)\s+(\d{4})/i);
  if (full) {
    const month = MONTHS[full[2].toLowerCase()];
    if (month) return { date: `${full[3]}-${month}-${full[1].padStart(2, '0')}`, dateNote: null };
  }
  const loose = raw.match(/(styczeń|luty|marzec|kwiecień|maj|czerwiec|lipiec|sierpień|wrzesień|październik|listopad|grudzień)\s+(\d{4})/i);
  if (loose) return { date: null, dateNote: `${loose[1].toLowerCase()} ${loose[2]}` };
  return { date: null, dateNote: null };
}

export async function fetchFantastic(log = () => {}) {
  const html = await fetchText(LISTING_URL);
  const $ = cheerio.load(html);

  const rawCards = [];
  $('.et_pb_column').each((_, column) => {
    const $col = $(column);
    const $link = $col.find('a[href*="/formularz-zapisu"]').first();
    if (!$link.length) return;
    const text = clean($col.text());
    if (!/202[67]/.test(text)) return; // stare imprezy z 2025 roku pomijamy
    const href = $link.attr('href');
    const ageLabel = clean($col.find('h1').first().text()) || clean(text.match(/(\d{2}\s*[-–]\s*\d{2}\s*(?:LAT|lat)|\d{2}\s*PLUS)/i)?.[1] || '');
    const time = text.match(/godz\.?\s*(\d{1,2})[.:](\d{2})/i);
    const titleMatch = text.match(/Noworoczne Randki|Wrześniowe Love|Radość poznawania|Poznajmy się naprawdę/i);
    const eventTitle = titleMatch
      ? titleMatch[0].replace(/^NOWOROCZNE RANDKI$/i, 'Noworoczne Randki')
      : 'Szybkie Randki';
    rawCards.push({
      href: new URL(href, BASE).href,
      text,
      ageLabel,
      time: time ? `${time[1].padStart(2, '0')}:${time[2]}` : null,
      eventTitle,
    });
  });

  const seen = new Set();
  const cards = rawCards.filter((card) => {
    const key = `${card.ageLabel}|${card.time}|${card.href}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const events = await mapLimit(cards, 3, async (card) => {
    const age = parseAgeLabel(card.ageLabel);
    const { date, dateNote } = parseDateText(card.text);
    let price = null;
    try {
      const formHtml = await fetchText(card.href);
      const $form = cheerio.load(formHtml);
      $form('script, style, noscript').remove();
      const formText = clean($form('body').text());
      price = parsePrice(formText.match(/Cena uczestnictwa dla (?:jedn\w*|jeden) osoby to:\s*([\d.,]+)\s*zł/i)?.[1] || null);
    } catch (error) {
      log(`  ! Fantastic: nie udało się pobrać formularza ${card.href} (${error.message})`);
    }

    const venue = 'Klub Prominent';
    const address = 'ul. Kamienna 17, Kraków';
    const title = `${card.eventTitle} ${age.text}`;
    const dateSlug = date || slugify(dateNote || 'termin');

    return finalizeEvent({
      id: `fantastic-${slugify(title)}-${dateSlug}`,
      sourceId: 'fantastic',
      title,
      url: LISTING_URL,
      date,
      dateNote,
      dateTBD: !date,
      start: card.time,
      end: null,
      venue,
      address,
      mapUrl: mapUrlFor(`${venue}, ${address}`),
      ageMin: age.min,
      ageMax: age.max,
      ageLabel: age.text,
      language: 'pl',
      categories: ['speed'],
      badges: ['Szybkie randki + impreza'],
      offers: [
        offer('Kobiety', { price, status: 'unknown', slots: null }),
        offer('Mężczyźni', { price, status: 'unknown', slots: null }),
      ],
      description:
        'Szybkie randki w klubie Prominent, po których zaczyna się część imprezowa. Rozmowy trwają ok. 5–7 minut, a następnego dnia organizatorzy przekazują kontakty do osób, które zaznaczyły się wzajemnie. Zapisy przez formularz lub telefonicznie: 668 122 170 / 505 692 425.',
    });
  });

  return events;
}
