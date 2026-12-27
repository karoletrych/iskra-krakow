/* ==========================================================================
   Iskra Kraków — logika strony (bez frameworków, bez budowania)
   ========================================================================== */
(() => {
  'use strict';

  const DATA = window.ISKRA_DATA || { generatedAt: new Date().toISOString(), sources: [], events: [] };
  const SOURCE_BY_ID = Object.fromEntries((DATA.sources || []).map((source) => [source.id, source]));
  const CATEGORY_LABELS = {
    speed: 'Speed dating',
    slow: 'Slow dating',
    themed: 'Tematyczne',
    queer: 'Queer',
    faith: 'Wiara',
    party: 'Impreza singli',
    social: 'Strefa spotkań',
    english: 'English',
    education: 'Wyższe wykształcenie',
    mega: 'Mega 50+ osób',
    travel: 'Podróże',
    sport: 'Sport',
  };
  const TYPE_FILTERS = [
    { id: 'all', label: 'Wszystkie' },
    { id: 'speed', label: 'Speed dating' },
    { id: 'slow', label: 'Slow dating' },
    { id: 'themed', label: 'Tematyczne' },
    { id: 'social', label: 'Strefa spotkań' },
    { id: 'party', label: 'Imprezy singli' },
    { id: 'queer', label: 'Queer' },
    { id: 'faith', label: 'Wiara' },
  ];
  const LOCAL_TYPE_LABELS = {
    speed: 'Speed dating',
    slow: 'Slow dating',
    themed: 'Tematyczne',
    party: 'Impreza singli',
    queer: 'Queer',
    faith: 'Wiara',
  };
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
  const MONTHS_NOM = [
    'Styczeń',
    'Luty',
    'Marzec',
    'Kwiecień',
    'Maj',
    'Czerwiec',
    'Lipiec',
    'Sierpień',
    'Wrzesień',
    'Październik',
    'Listopad',
    'Grudzień',
  ];
  const WEEKDAYS = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
  const STORAGE = {
    favorites: 'iskra-favorites-v1',
    local: 'iskra-local-events-v1',
  };
  const TICKER_ITEMS = [
    'Speed dating',
    'Slow dating',
    'Queer dating',
    'Tennis dating',
    'Squash dating',
    'Po angielsku',
    'Katolickie randki',
    'Dla 45+',
    'Mega 50+ osób',
    'Z potańcówką',
    'Rozmowy 5–7 minut',
  ];

  const ICONS = {
    clock:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg>',
    pin:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5.4-8 12-8 12s-8-6.6-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/></svg>',
    heart:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg>',
    arrowRight:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
    arrowUpRight:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
    calendar:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>',
    users:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M2.8 20c.4-3.5 2.7-5.5 6.2-5.5s5.8 2 6.2 5.5M16 5.2a3.1 3.1 0 0 1 0 5.9M17.5 14.8c2.2.5 3.5 2.2 3.8 5.2"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8v5"/><circle cx="12" cy="16.5" r=".6" fill="currentColor" stroke="none"/></svg>',
    copy:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6.8a2.3 2.3 0 0 0-2.3-2.3H6.8a2.3 2.3 0 0 0-2.3 2.3v6.4a2.3 2.3 0 0 0 2.3 2.3h1.7"/></svg>',
    edit:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4.2L19.4 8.8a2.3 2.3 0 0 0 0-3.2l-1-1a2.3 2.3 0 0 0-3.2 0L4 15.8V20ZM13.8 6l4.2 4.2"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    spark:
      '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2.5c1 7.6 4.4 11 12 12-7.6 1-11 4.4-12 12-1-7.6-4.4-11-12-12 7.6-1 11-4.4 12-12Z" fill="currentColor" stroke="none"/></svg>',
    facebook:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8.5V6.8c0-.9.6-1.1 1-1.1h2.6V2.1L14.1 2C10.6 2 9.3 4.6 9.3 6.7v1.8H6.5V12h2.8v10h4.7V12h3.2l.5-3.5H14Z"/></svg>',
  };

  const state = {
    query: '',
    datePreset: 'all',
    age: null,
    type: 'all',
    sourceId: null,
    onlyAvailable: false,
    onlySaved: false,
    sort: 'soon',
    highlightId: null,
  };

  let favorites = loadFavorites();
  let localEvents = loadLocalEvents();
  let activeOverlay = null; // { type: 'drawer' | 'modal', root, returnFocus }
  let currentDrawerId = null;
  let modalEventId = null;
  let toastTimer = null;
  let highlightTimer = null;

  /* ------------------------------------------------------------------------
     Narzędzia
     ------------------------------------------------------------------------ */

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  function esc(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    if (!url) return '';
    try {
      const parsed = new URL(url, location.href);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : '';
    } catch {
      return '';
    }
  }

  function fold(value) {
    return String(value || '')
      .toLowerCase()
      .replace(/ą/g, 'a')
      .replace(/ć/g, 'c')
      .replace(/ę/g, 'e')
      .replace(/ł/g, 'l')
      .replace(/ń/g, 'n')
      .replace(/ó/g, 'o')
      .replace(/ś/g, 's')
      .replace(/ź/g, 'z')
      .replace(/ż/g, 'z')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function todayISO() {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Warsaw',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  }

  function addDays(iso, days) {
    const d = new Date(`${iso}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function dateParts(iso) {
    const [year, month, day] = iso.split('-').map(Number);
    const d = new Date(Date.UTC(year, month - 1, day, 12));
    return {
      year,
      month,
      day,
      weekday: WEEKDAYS[d.getUTCDay()],
      monthGen: MONTHS_GEN[month - 1],
      monthNom: MONTHS_NOM[month - 1],
    };
  }

  function formatDateLong(iso) {
    const p = dateParts(iso);
    return `${p.weekday}, ${p.day} ${p.monthGen} ${p.year}`;
  }

  function formatDateShort(iso) {
    const p = dateParts(iso);
    return `${p.day} ${p.monthGen} ${p.year}`;
  }

  function formatActual(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return new Intl.DateTimeFormat('pl-PL', {
      timeZone: 'Europe/Warsaw',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  }

  function formatPriceNumber(value) {
    if (value == null || !Number.isFinite(Number(value))) return '';
    const n = Number(value);
    return Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ',');
  }

  function formatPrice(value) {
    const formatted = formatPriceNumber(value);
    return formatted ? `${formatted} zł` : '';
  }

  function plural(n, one, few, many) {
    const abs = Math.abs(Number(n));
    if (abs === 1) return one;
    if (abs % 10 >= 2 && abs % 10 <= 4 && !(abs % 100 >= 12 && abs % 100 <= 14)) return few;
    return many;
  }

  function slotsShort(n) {
    return `${n} ${plural(n, 'wolne', 'wolne', 'wolnych')}`;
  }

  function slotsLong(n) {
    return `${n} ${plural(n, 'wolne miejsce', 'wolne miejsca', 'wolnych miejsc')}`;
  }

  function addHours(time, hours) {
    const [h, m] = String(time).split(':').map(Number);
    const total = h * 60 + m + hours * 60;
    return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  }

  function timeRange(event) {
    if (!event.start) return 'Godzina wkrótce';
    if (event.end) return `${event.start}–${event.end}`;
    return event.start;
  }

  function showToast(message) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2800);
  }

  function loadFavorites() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE.favorites) || '[]');
      return new Set(Array.isArray(parsed) ? parsed.map(String) : []);
    } catch {
      return new Set();
    }
  }

  function saveFavorites() {
    try {
      localStorage.setItem(STORAGE.favorites, JSON.stringify([...favorites]));
    } catch {
      /* prywatny tryb / brak miejsca — ulubione działają do odświeżenia */
    }
  }

  function loadLocalEvents() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE.local) || '[]');
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((event) => event && event.id && event.title && event.date && event.start);
    } catch {
      return [];
    }
  }

  function saveLocalEvents() {
    try {
      localStorage.setItem(STORAGE.local, JSON.stringify(localEvents));
      return true;
    } catch {
      return false;
    }
  }

  /* ------------------------------------------------------------------------
     Model wydarzeń
     ------------------------------------------------------------------------ */

  function prepareEvent(event) {
    const source = SOURCE_BY_ID[event.sourceId];
    const isLocal = Boolean(event.local || event.sourceId === 'local');
    const offers = Array.isArray(event.offers) ? event.offers : [];
    const price = event.price || { from: null, to: null, note: null };
    const categories = Array.isArray(event.categories) ? event.categories : [];
    const search = fold(
      [
        event.title,
        event.organizer,
        event.venue,
        event.address,
        event.description,
        event.ageLabel,
        (event.badges || []).join(' '),
        isLocal ? 'dodane przez Ciebie lokalne' : event.sourceName || source?.name,
        ...categories,
      ].join(' '),
    );
    return {
      ...event,
      local: isLocal,
      offers,
      price,
      categories,
      badges: Array.isArray(event.badges) ? event.badges : [],
      availability: event.availability || 'unknown',
      _search: search,
      _sourceColor: isLocal ? '#593ea6' : source?.color || '#ef5638',
      _monogram: isLocal ? 'TY' : source?.monogram || '??',
    };
  }

  function getAllEvents() {
    return [...(DATA.events || []), ...localEvents].map(prepareEvent);
  }

  function findEvent(id) {
    return getAllEvents().find((event) => String(event.id) === String(id)) || null;
  }

  function totalSlots(event) {
    return (event.offers || []).reduce(
      (sum, item) => sum + (item.status === 'available' && typeof item.slots === 'number' ? item.slots : 0),
      0,
    );
  }

  function compareSoon(a, b) {
    // Wydarzenia bez dokładnej daty sortujemy po dacie wstępnej (jeśli jest),
    // potem po godzinie i nazwie – dzięki temu PicMe trafia przed starsze zapowiedzi.
    if (a.dateTBD || b.dateTBD) {
      if (a.dateTBD !== b.dateTBD) return a.dateTBD ? 1 : -1;
      const pa = String(a.preliminaryDate || '9999');
      const pb = String(b.preliminaryDate || '9999');
      if (pa !== pb) return pa.localeCompare(pb);
    }
    return (
      String(a.date || '9999').localeCompare(String(b.date || '9999')) ||
      String(a.start || '99:99').localeCompare(String(b.start || '99:99')) ||
      String(a.title).localeCompare(String(b.title), 'pl')
    );
  }

  function sortEvents(events, sort) {
    const list = [...events];
    if (sort === 'cheap') {
      list.sort((a, b) => {
        const pa = a.price?.from;
        const pb = b.price?.from;
        if (pa == null && pb == null) return compareSoon(a, b);
        if (pa == null) return 1;
        if (pb == null) return -1;
        return pa - pb || compareSoon(a, b);
      });
    } else if (sort === 'slots') {
      list.sort((a, b) => totalSlots(b) - totalSlots(a) || compareSoon(a, b));
    } else {
      list.sort(compareSoon);
    }
    return list;
  }

  function passesFilters(event, today, { ignoreType = false } = {}) {
    if (!event.dateTBD && event.date && event.date < today) return false;

    if (state.onlySaved && !favorites.has(String(event.id))) return false;
    if (state.sourceId && event.sourceId !== state.sourceId) return false;
    if (!ignoreType && state.type !== 'all' && !event.categories.includes(state.type)) return false;
    if (state.onlyAvailable && event.availability !== 'available') return false;

    if (state.age != null) {
      const min = event.ageMin;
      const max = event.ageMax;
      if (min != null && state.age < min) return false;
      if (max != null && state.age > max) return false;
    }

    // Termin
    if (event.dateTBD) {
      if (state.datePreset !== 'all') return false;
    } else if (state.datePreset === 'today') {
      if (event.date !== today) return false;
    } else if (state.datePreset === '7d') {
      if (event.date < today || event.date > addDays(today, 6)) return false;
    } else if (state.datePreset === '30d') {
      if (event.date < today || event.date > addDays(today, 29)) return false;
    } else if (state.datePreset.startsWith('month:')) {
      if (!event.date.startsWith(state.datePreset.slice(6))) return false;
    }

    // Szukajka – każde słowo musi gdzieś pasować
    if (state.query.trim()) {
      const tokens = fold(state.query).split(/\s+/).filter(Boolean);
      if (!tokens.every((token) => event._search.includes(token))) return false;
    }

    return true;
  }

  /* ------------------------------------------------------------------------
     Etykiety, ceny, dostępność
     ------------------------------------------------------------------------ */

  function buildTags(event, limit = 99) {
    const tags = [];
    const add = (label, cls) => {
      if (label && !tags.some((tag) => tag.label === label)) tags.push({ label, cls });
    };
    const categories = new Set(event.categories || []);
    const badges = new Set(event.badges || []);

    if (event.local) {
      add('Dodane przez Ciebie', 'local');
      (event.categories || []).forEach((category) => add(LOCAL_TYPE_LABELS[category] || category, 'soft'));
      return tags.slice(0, limit);
    }

    const primary = categories.has('slow')
      ? 'Slow dating'
      : categories.has('speed')
        ? 'Speed dating'
        : categories.has('social')
          ? 'Strefa spotkań'
          : categories.has('party')
            ? 'Impreza singli'
            : categories.has('queer')
              ? 'Queer dating'
              : 'Randki';
    add(primary, 'ink');

    if (categories.has('social')) add('PicMe', 'soft');
    if (badges.has('Wstęp wolny')) add('Wstęp wolny', 'free');
    if (badges.has('Zapisy w aplikacji')) add('Zapisy w aplikacji', 'soft');
    if (categories.has('english')) add('English', 'english');
    if (categories.has('mega')) add('Mega 50+ osób', 'mega');
    if (categories.has('education')) add('Wyższe wykształcenie', 'soft');
    if (categories.has('faith')) add('Wiara', 'faith');
    if (categories.has('queer') && primary !== 'Queer dating') add('Queer', 'queer');

    if (badges.has('Tenis')) add('Tenis', 'soft');
    if (badges.has('Squash')) add('Squash', 'soft');
    if (badges.has('Podróże') || categories.has('travel')) add('Podróże', 'soft');
    if (badges.has('Dla katolików')) add('Dla katolików', 'soft');
    if (badges.has('Szybkie randki + impreza')) add('Z potańcówką', 'soft');
    if (badges.has('Dłuższe rozmowy')) add('Dłuższe rozmowy', 'soft');
    if (badges.has('5 godzin')) add('5 godzin', 'soft');
    if (badges.has('Kameralna grupa')) add('Kameralna grupa', 'soft');
    if (badges.has('Cel charytatywny')) add('Cel charytatywny', 'soft');
    if (categories.has('promo')) add('Promocja', 'promo');

    return tags.slice(0, limit);
  }

  function tagsHtml(event, limit = 99) {
    return buildTags(event, limit)
      .map((tag) => `<span class="tag tag--${tag.cls}">${esc(tag.label)}</span>`)
      .join('');
  }

  function priceView(event) {
    const from = event.price?.from ?? null;
    const to = event.price?.to ?? from;
    if (from == null) {
      return {
        unknown: true,
        free: false,
        fromLabel: false,
        sub: event.sourceId === 'fantastic' ? 'organizator poda przy zapisie' : 'sprawdź u organizatora',
      };
    }
    if (Number(from) === 0 && (to == null || Number(to) === 0)) {
      return {
        unknown: false,
        free: true,
        from: 0,
        to: 0,
        fromLabel: false,
        sub: event.local ? 'wg Twojego zgłoszenia' : event.sourceId === 'picme' ? 'zapis przez aplikację PicMe' : 'bezpłatne wejście',
      };
    }
    const promos = (event.offers || []).filter(
      (item) => item.status === 'available' && item.regularPrice && item.price != null && item.regularPrice > item.price,
    );
    let sub;
    if (to != null && to > from) {
      sub = event.local ? 'wg Twojego zgłoszenia' : 'cena zależy od płci';
    } else if (promos.length) {
      sub = `regularnie ${formatPrice(Math.max(...promos.map((item) => item.regularPrice)))}`;
    } else {
      sub = event.local ? 'wg Twojego zgłoszenia' : 'za osobę';
    }
    return { unknown: false, free: false, from, to, fromLabel: to != null && to > from, sub };
  }

  function priceLabel(view) {
    if (view.unknown || view.free) return 'Cena';
    return view.fromLabel ? 'Cena od' : 'Cena';
  }

  function dealPriceHtml(event) {
    const view = priceView(event);
    if (view.unknown) {
      return `<span class="deal-price deal-price--unknown"><span class="deal-price__text">Sprawdź cenę</span></span>`;
    }
    if (view.free) {
      return `<span class="deal-price deal-price--free"><span class="deal-price__text">Wstęp wolny</span></span>`;
    }
    return `<span class="deal-price">${
      view.fromLabel ? '<span class="deal-price__from">od</span>' : ''
    }<span class="deal-price__num">${esc(formatPriceNumber(view.from))}</span><span class="deal-price__cur">zł</span></span>`;
  }

  function availabilityMeta(status, event = null) {
    if (status === 'available') return { label: event?.availabilityLabel || 'Wolne miejsca', cls: 'available', icon: ICONS.check };
    if (status === 'soldout') return { label: event?.availabilityLabel || 'Brak miejsc', cls: 'soldout', icon: ICONS.close };
    return { label: event?.availabilityLabel || 'Sprawdź miejsca', cls: 'unknown', icon: ICONS.info };
  }

  function availPillHtml(status, event = null) {
    const meta = availabilityMeta(status, event);
    return `<span class="avail-pill avail-pill--${meta.cls}">${meta.icon}${esc(meta.label)}</span>`;
  }

  function compactOfferWho(label) {
    if (label === 'Kobiety') return '<span aria-hidden="true">K</span><span class="visually-hidden">Kobiety</span>';
    if (label === 'Mężczyźni') return '<span aria-hidden="true">M</span><span class="visually-hidden">Mężczyźni</span>';
    return esc(label || 'Bilety');
  }

  function offerStatusShort(item) {
    if (item.statusLabel) return item.statusLabel;
    if (item.status === 'available') {
      return typeof item.slots === 'number' ? slotsShort(item.slots) : 'wolne';
    }
    if (item.status === 'waitlist') return 'lista rezerwowa';
    return 'sprawdź';
  }

  function offerStatusLong(item) {
    if (item.statusLabel) return item.statusLabel;
    if (item.status === 'available') {
      return typeof item.slots === 'number' ? slotsLong(item.slots) : 'wolne miejsca';
    }
    if (item.status === 'waitlist') return 'brak miejsc · lista rezerwowa';
    return 'sprawdź dostępność u organizatora';
  }

  function offerRowClass(item) {
    if (item.status === 'available') return '';
    if (item.status === 'waitlist') return 'offer-row--off';
    return 'offer-row--unknown';
  }

  function offersHtml(event) {
    if (!event.offers.length) {
      return `<li class="offer-row offer-row--unknown"><span class="offer-who">Bilety</span><span class="offer-right"><span class="offer-slots">sprawdź</span></span></li>`;
    }
    return event.offers
      .map((item) => {
        const price =
          item.price != null
            ? `<span class="offer-price">${esc(formatPrice(item.price))}</span><span class="offer-row__sep" aria-hidden="true">·</span>`
            : '';
        return `<li class="offer-row ${offerRowClass(item)}"><span class="offer-who">${compactOfferWho(item.label)}</span><span class="offer-right">${price}<span class="offer-slots">${esc(offerStatusShort(item))}</span></span></li>`;
      })
      .join('');
  }

  function venueLine(event) {
    if (!event.venue || /Lokalizacja podana/i.test(event.venue)) return 'Lokalizacja podana wkrótce';
    const street = String(event.address || '')
      .replace(/,\s*\d{2}-\d{3}\s+Kraków\s*$/i, '')
      .replace(/,\s*Kraków\s*$/i, '')
      .replace(/^Kraków$/i, '')
      .trim();
    if (street && fold(street) !== fold(event.venue)) return `${event.venue} · ${street}`;
    return event.venue;
  }

  function externalCtaLabel(event) {
    if (event.local) return event.url ? 'Otwórz link' : '';
    if (event.availability === 'soldout') return 'Lista rezerwowa';
    if (event.availability === 'unknown') return 'Sprawdź termin';
    return 'Zapisz się';
  }

  /* ------------------------------------------------------------------------
     Karta wydarzenia
     ------------------------------------------------------------------------ */

  function renderCard(event, today) {
    const isSaved = favorites.has(String(event.id));
    const url = safeUrl(event.url);
    const cta = externalCtaLabel(event);
    const view = priceView(event);
    const whenLine = event.dateTBD
      ? `<span class="meta-item">${ICONS.calendar}<span>Termin: ${esc(event.dateNote || 'wkrótce')}${
          event.start ? ` · godz. ${esc(event.start)}` : ''
        }</span></span>`
      : `<span class="meta-item">${ICONS.clock}<span>${esc(timeRange(event))}</span></span><span class="meta-dot" aria-hidden="true"></span><span class="meta-age">${esc(event.ageLabel || 'bez widełek')}</span>`;
    const sourceLabel = event.local ? 'Twoje zgłoszenie' : `Źródło: ${event.sourceName || 'organizator'}`;

    return `
      <article class="event-card${state.highlightId === String(event.id) ? ' is-new' : ''}" data-id="${esc(event.id)}" style="--source-color:${esc(event._sourceColor)}">
        <div class="card-top">
          <div class="card-tags">${tagsHtml(event, 4)}</div>
          <button class="icon-btn fav-btn${isSaved ? ' is-active' : ''}" type="button" data-action="favorite" data-id="${esc(event.id)}" aria-pressed="${isSaved}" aria-label="${isSaved ? 'Usuń z zapisanych' : 'Zapisz wydarzenie'}" title="${isSaved ? 'Usuń z zapisanych' : 'Zapisz na później'}">${ICONS.heart}</button>
        </div>
        <h3 class="card-title"><button class="title-link" type="button" data-action="open" data-id="${esc(event.id)}">${esc(event.title)}</button></h3>
        <div class="card-org">
          <span class="source-mark" aria-hidden="true">${esc(event._monogram)}</span>
          <span><strong>${esc(event.local ? 'Twoje zgłoszenie' : event.organizer || event.sourceName || 'Organizator')}</strong></span>
        </div>
        <div class="card-meta">
          <div class="meta-line">${whenLine}</div>
          <div class="meta-line"><span class="meta-item">${ICONS.pin}<span>${esc(venueLine(event))}</span></span></div>
        </div>
        <div class="card-deal">
          <div class="deal-price-col">
            <span class="deal-label">${priceLabel(view)}</span>
            ${dealPriceHtml(event)}
            <span class="deal-sub">${esc(view.sub)}</span>
          </div>
          <div class="deal-avail">
            ${availPillHtml(event.availability, event)}
            <ul class="offer-list" aria-label="Ceny i dostępność">
              ${offersHtml(event)}
            </ul>
          </div>
        </div>
        <div class="card-foot">
          <span class="card-foot__source">${esc(sourceLabel)}</span>
          <button class="btn btn--ghost" type="button" data-action="open" data-id="${esc(event.id)}">Szczegóły</button>
          ${
            url && cta
              ? `<a class="btn btn--ink" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(cta)}${ICONS.arrowUpRight}</a>`
              : ''
          }
        </div>
      </article>`;
  }

  function dayGroupHtml(date, events) {
    const p = dateParts(date);
    const today = todayISO();
    const tomorrow = addDays(today, 1);
    const badge =
      date === today
        ? '<span class="day-badge">Dziś</span>'
        : date === tomorrow
          ? '<span class="day-badge day-badge--tomorrow">Jutro</span>'
          : '';
    return `
      <section class="day-group" aria-labelledby="day-${esc(date)}">
        <div class="day-head">
          <h3 class="day-date" id="day-${esc(date)}">
            <span class="day-weekday">${esc(p.weekday)}</span>
            <span class="day-day">${p.day}</span>
            <span class="day-month">${esc(p.monthGen)} ${p.year}</span>
          </h3>
          ${badge}
          <span class="day-rule" aria-hidden="true"></span>
          <span class="day-count">${events.length} ${plural(events.length, 'wydarzenie', 'wydarzenia', 'wydarzeń')}</span>
        </div>
        <div class="day-grid">${events.map((event) => renderCard(event, today)).join('')}</div>
      </section>`;
  }

  /* ------------------------------------------------------------------------
     Render listy, filtrów, hero, źródeł
     ------------------------------------------------------------------------ */

  function render() {
    const today = todayISO();
    const all = getAllEvents();

    // Liczniki typów liczymy po wszystkich filtrach OPRÓCZ typu.
    const preType = all.filter((event) => passesFilters(event, today, { ignoreType: true }));
    const typeCounts = Object.fromEntries(
      TYPE_FILTERS.map((filter) => [
        filter.id,
        filter.id === 'all' ? preType.length : preType.filter((event) => event.categories.includes(filter.id)).length,
      ]),
    );
    updateTypeChips(typeCounts);

    const matched = preType.filter(
      (event) => state.type === 'all' || event.categories.includes(state.type),
    );
    const dated = sortEvents(
      matched.filter((event) => !event.dateTBD && event.date),
      state.sort,
    );
    const tbd = sortEvents(
      matched.filter((event) => event.dateTBD),
      state.sort,
    );

    renderResults(dated, tbd, today);
    renderActiveFilters();
    syncControls();
    updateResultMeta(dated.length + tbd.length);
    renderSpotlight(all, today);
    updateHeroStats(all, today);
    renderSources(all, today);

    if (state.highlightId) {
      window.clearTimeout(highlightTimer);
      highlightTimer = window.setTimeout(() => {
        state.highlightId = null;
      }, 2600);
    }
  }

  function renderResults(dated, tbd, today) {
    const results = $('#results');
    const tbdWrap = $('#tbd-wrap');
    const empty = $('#empty-state');
    const total = dated.length + tbd.length;

    if (!total) {
      results.innerHTML = '';
      tbdWrap.innerHTML = '';
      empty.hidden = false;
      const hasSavedButEmpty = state.onlySaved && favorites.size === 0;
      if (hasSavedButEmpty) {
        $('#empty-title').textContent = 'Nie masz jeszcze zapisanych wydarzeń';
        $('#empty-text').textContent =
          'Kliknij serduszko na dowolnej karcie, a wrócisz do niej jednym kliknięciem — nawet po zamknięciu przeglądarki.';
        $('#empty-reset').textContent = 'Pokaż wszystkie wydarzenia';
      } else {
        $('#empty-title').textContent = 'Nic nie znaleźliśmy';
        $('#empty-text').textContent =
          'Spróbuj poluzować filtry, zmienić wiek albo poszukać w całym kalendarzu. Nowe terminy pojawiają się tu po każdej aktualizacji.';
        $('#empty-reset').textContent = 'Wyczyść filtry';
      }
      return;
    }

    empty.hidden = true;

    const groups = new Map();
    for (const event of dated) {
      if (!groups.has(event.date)) groups.set(event.date, []);
      groups.get(event.date).push(event);
    }
    results.innerHTML = [...groups.entries()].map(([date, events]) => dayGroupHtml(date, events)).join('');

    if (tbd.length) {
      tbdWrap.innerHTML = `
        <section class="tbd-section" aria-labelledby="tbd-title">
          <div class="tbd-head">
            <h3 id="tbd-title">Jeszcze bez dokładnej daty</h3>
            <p>Organizator ogłosił termin tylko ogólnie — szczegóły potwierdź u niego.</p>
          </div>
          <div class="day-grid">${tbd.map((event) => renderCard(event, today)).join('')}</div>
        </section>`;
    } else {
      tbdWrap.innerHTML = '';
    }
  }

  function updateResultMeta(count) {
    const countEl = $('#results-count');
    const tbdNote = count > 0 ? '' : '';
    countEl.innerHTML = `Znaleziono <strong>${count}</strong> ${plural(count, 'wydarzenie', 'wydarzenia', 'wydarzeń')}${tbdNote}`;
    $('#saved-count').textContent = String(favorites.size);
  }

  function updateTypeChips(counts) {
    const wrap = $('#type-chips');
    if (!wrap) return;
    wrap.innerHTML = TYPE_FILTERS.map((filter) => {
      const count = counts[filter.id] ?? 0;
      return `<button class="type-chip" type="button" data-type="${filter.id}" aria-pressed="${state.type === filter.id}">${esc(filter.label)} <span class="type-chip__count">${count}</span></button>`;
    }).join('');
  }

  function activeFilterList() {
    const list = [];
    if (state.query.trim()) list.push({ key: 'query', label: `Szukaj: „${state.query.trim()}”` });
    if (state.datePreset === 'today') list.push({ key: 'datePreset', label: 'Kiedy: dziś' });
    if (state.datePreset === '7d') list.push({ key: 'datePreset', label: 'Kiedy: najbliższe 7 dni' });
    if (state.datePreset === '30d') list.push({ key: 'datePreset', label: 'Kiedy: najbliższe 30 dni' });
    if (state.datePreset.startsWith('month:')) {
      const [year, month] = state.datePreset.slice(6).split('-');
      list.push({ key: 'datePreset', label: `Kiedy: ${MONTHS_NOM[Number(month) - 1]} ${year}` });
    }
    if (state.age != null) list.push({ key: 'age', label: `Wiek: ${state.age}${state.age === 65 ? '+' : ' lat'}` });
    if (state.type !== 'all') {
      list.push({ key: 'type', label: `Typ: ${TYPE_FILTERS.find((item) => item.id === state.type)?.label || state.type}` });
    }
    if (state.onlyAvailable) list.push({ key: 'onlyAvailable', label: 'Tylko wolne miejsca' });
    if (state.onlySaved) list.push({ key: 'onlySaved', label: 'Tylko zapisane' });
    if (state.sourceId) {
      list.push({ key: 'sourceId', label: `Źródło: ${SOURCE_BY_ID[state.sourceId]?.name || state.sourceId}` });
    }
    return list;
  }

  function renderActiveFilters() {
    const wrap = $('#active-filters');
    if (!wrap) return;
    const list = activeFilterList();
    if (!list.length) {
      wrap.hidden = true;
      wrap.innerHTML = '';
      return;
    }
    wrap.hidden = false;
    wrap.innerHTML = `<span class="active-label">Aktywne filtry</span>${list
      .map(
        (item) =>
          `<span class="filter-pill">${esc(item.label)}<button type="button" data-action="clear-filter" data-clear="${esc(item.key)}" aria-label="Usuń filtr: ${esc(item.label)}">×</button></span>`,
      )
      .join('')}<button class="clear-all" type="button" data-action="reset-filters">Wyczyść wszystko</button>`;
  }

  function clearFilter(key) {
    if (key === 'query') state.query = '';
    else if (key === 'datePreset') state.datePreset = 'all';
    else if (key === 'age') state.age = null;
    else if (key === 'type') state.type = 'all';
    else if (key === 'onlyAvailable') state.onlyAvailable = false;
    else if (key === 'onlySaved') state.onlySaved = false;
    else if (key === 'sourceId') state.sourceId = null;
    render();
  }

  function resetFilters() {
    state.query = '';
    state.datePreset = 'all';
    state.age = null;
    state.type = 'all';
    state.sourceId = null;
    state.onlyAvailable = false;
    state.onlySaved = false;
    render();
  }

  function syncControls() {
    const search = $('#search-input');
    const date = $('#date-filter');
    const age = $('#age-filter');
    const sort = $('#sort-filter');
    if (search && search.value !== state.query) search.value = state.query;
    if (date && date.value !== state.datePreset) date.value = state.datePreset;
    if (age) age.value = state.age == null ? '' : String(state.age);
    if (sort) sort.value = state.sort;
    const available = $('#available-toggle');
    const saved = $('#saved-toggle');
    if (available) available.setAttribute('aria-pressed', String(state.onlyAvailable));
    if (saved) saved.setAttribute('aria-pressed', String(state.onlySaved));
    const savedCount = $('#saved-count');
    if (savedCount) savedCount.textContent = String(favorites.size);
  }

  function buildFilterOptions() {
    // Miesiące obecne w danych (np. „Styczeń 2027”).
    const months = [...new Set((DATA.events || []).filter((e) => e.date && !e.dateTBD).map((e) => e.date.slice(0, 7)))]
      .sort()
      .map((ym) => {
        const [year, month] = ym.split('-');
        return `<option value="month:${ym}">${MONTHS_NOM[Number(month) - 1]} ${year}</option>`;
      })
      .join('');
    $('#date-filter').innerHTML = `
      <option value="all">Wszystkie terminy</option>
      <option value="today">Dziś</option>
      <option value="7d">Najbliższe 7 dni</option>
      <option value="30d">Najbliższe 30 dni</option>
      ${months}`;

    const ages = Array.from({ length: 48 }, (_, index) => 18 + index)
      .map((ageValue) => `<option value="${ageValue}">${ageValue}${ageValue === 65 ? '+' : ''}${ageValue === 65 ? '' : ' lat'}</option>`)
      .join('');
    $('#age-filter').innerHTML = `<option value="">Dowolny wiek</option>${ages}`;
  }

  function renderTicker() {
    const group = TICKER_ITEMS.map((item) => `<span>${esc(item)}</span>${ICONS.spark}`).join('');
    // Trzy kopie – animacja przesuwa dokładnie o 1/3 szerokości.
    $('#ticker-track').innerHTML = `<div class="ticker__group">${group}</div>`.repeat(3);
  }

  function spotlightOfferSummary(event) {
    const parts = (event.offers || [])
      .filter((item) => item.price != null)
      .map((item) => {
        const label = item.label === 'Kobiety' ? 'K' : item.label === 'Mężczyźni' ? 'M' : '';
        return `${label ? `${label} ` : ''}${formatPrice(item.price)}`;
      });
    return parts.join(' · ');
  }

  function spotlightSlotsSummary(event) {
    const parts = (event.offers || []).map((item) => {
      const label = item.label === 'Kobiety' ? 'K' : item.label === 'Mężczyźni' ? 'M' : '';
      if (item.status === 'available') {
        const status = typeof item.slots === 'number' ? slotsShort(item.slots) : 'wolne';
        return `${label ? `${label} ` : ''}${status}`;
      }
      return '';
    });
    return parts.filter(Boolean).join(' · ');
  }

  function renderSpotlight(all, today) {
    const root = $('#spotlight');
    if (!root) return;
    const upcoming = all
      .filter((event) => !event.dateTBD && event.date && event.date >= today)
      .sort(compareSoon);
    const withSlots = upcoming.filter((event) => event.availability === 'available');
    const event = withSlots[0] || upcoming[0];
    if (!event) {
      root.innerHTML = `
        <div class="spotlight__top"><span><span class="live-dot"></span>Na razie spokojnie</span>${ICONS.spark}</div>
        <div class="spotlight__title" style="margin-top:18px">Brak nadchodzących terminów</div>
        <p class="spotlight__meta" style="margin-top:8px">Zajrzyj do źródeł — nowe wydarzenia pojawiają się tam regularnie.</p>
        <div class="spotlight__perf"></div>
        <a class="btn btn--ink spotlight__cta" href="#zrodla">Zobacz źródła</a>`;
      return;
    }

    const p = dateParts(event.date);
    const isTopPick = event.availability === 'available';
    const price = priceView(event);
    const priceSummary = spotlightOfferSummary(event);
    const slotsSummary = spotlightSlotsSummary(event);
    const metaPin = /Lokalizacja podana/i.test(event.venue || '')
      ? 'Lokalizacja podana wkrótce'
      : venueLine(event);

    root.innerHTML = `
      <div class="spotlight__top">
        <span><span class="live-dot"></span>${isTopPick ? 'Najbliższy wolny termin' : 'Najbliższy termin'}</span>
        ${ICONS.spark}
      </div>
      <div class="spotlight__when">
        <span class="spotlight__day">${p.day}</span>
        <span class="spotlight__when-meta">
          <span class="spotlight__month">${esc(p.monthGen)} ${p.year}</span>
          <span class="spotlight__weekday">${esc(p.weekday)}, ${esc(event.start || 'godzina wkrótce')}</span>
        </span>
      </div>
      <div class="spotlight__title">${esc(event.title)}</div>
      <div class="spotlight__meta">
        <span>${ICONS.pin}${esc(metaPin)}</span>
        <span>${ICONS.users}${esc(event.ageLabel || 'bez widełek')}</span>
      </div>
      <div class="spotlight__deal">
        <div class="spotlight__price">
          <span class="deal-label">${priceLabel(price)}</span>
          ${
            price.unknown
              ? '<strong style="font-size:20px">Sprawdź cenę</strong>'
              : price.free
                ? '<strong style="font-size:20px">Wstęp wolny</strong>'
                : `<strong>${esc(formatPriceNumber(price.from))}<small>zł</small></strong>`
          }
          <span>${esc(price.free ? price.sub : priceSummary || price.sub)}</span>
        </div>
        <div class="spotlight__avail">
          ${availPillHtml(event.availability, event)}
          ${slotsSummary ? `<span class="spotlight__slots">${esc(slotsSummary)}</span>` : ''}
        </div>
      </div>
      <div class="spotlight__perf"></div>
      <button class="btn btn--ink spotlight__cta" type="button" data-action="open" data-id="${esc(event.id)}">Zobacz szczegóły ${ICONS.arrowRight}</button>
      <p class="spotlight__note">Dane sprawdzone ${esc(formatActual(DATA.generatedAt))}</p>`;
  }

  function updateHeroStats(all, today) {
    const future = all.filter((event) => (event.dateTBD ? true : event.date && event.date >= today));
    const dated = future.filter((event) => !event.dateTBD);
    const available = future.filter((event) => event.availability === 'available');
    // „Ceny od” liczymy z płatnych, potwierdzonych terminów – darmowe Strefy Spotkań PicMe
    // (bez potwierdzonej daty) nie zaburzają statystyki cen speed datingów.
    const prices = dated
      .map((event) => event.price?.from)
      .filter((price) => typeof price === 'number' && price > 0);
    const minPrice = prices.length ? Math.min(...prices) : null;

    $('#stat-events').textContent = String(dated.length);
    $('#stat-available').textContent = String(available.length);
    $('#stat-price').textContent = minPrice != null ? `od ${formatPriceNumber(minPrice)} zł` : '—';

    const counts = (DATA.sources || [])
      .map((source) => ({ source, count: future.filter((event) => event.sourceId === source.id).length }))
      .filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count);
    const stack = counts.slice(0, 5);
    $('#hero-avatars').innerHTML = stack
      .map(
        ({ source }) =>
          `<span class="avatar-stack__item" style="--source-color:${esc(source.color)}" title="${esc(source.name)}">${esc(source.monogram)}</span>`,
      )
      .join('');
    const names = counts.slice(0, 3).map(({ source }) => source.name);
    if (names.length) {
      const rest = counts.length - names.length;
      $('#hero-proof-text').innerHTML = `W jednym kalendarzu: <strong>${esc(names.join(', '))}</strong>${
        rest > 0 ? ` i ${rest} więcej` : ''
      }.`;
    }

    $('#updated-at').textContent = formatActual(DATA.generatedAt);
    $('#footer-updated').textContent = formatActual(DATA.generatedAt);

    const ageDays = (Date.now() - new Date(DATA.generatedAt).getTime()) / 86400000;
    const stale = $('#stale-banner');
    if (Number.isFinite(ageDays) && ageDays > 2.5) {
      stale.hidden = false;
      $('#stale-text').textContent = `Ostatnia aktualizacja: ${formatActual(DATA.generatedAt)}. Organizatorzy mogli zmienić terminy, ceny lub dostępność — potwierdź je w źródle.`;
    } else {
      stale.hidden = true;
    }
  }

  function renderSources(all, today) {
    const wrap = $('#sources-grid');
    if (!wrap) return;
    const future = all.filter((event) => (event.dateTBD ? true : event.date && event.date >= today));

    const cards = (DATA.sources || []).map((source) => {
      const count = future.filter((event) => event.sourceId === source.id).length;
      const active = state.sourceId === source.id;
      return `
        <article class="source-card" style="--source-color:${esc(source.color)}">
          <div class="source-card__top">
            <span class="source-card__mark" aria-hidden="true">${esc(source.monogram)}</span>
            <span class="source-card__count">${count} ${plural(count, 'termin', 'terminy', 'terminów')}</span>
          </div>
          <h3>${esc(source.name)}</h3>
          <p>${esc(source.blurb)}</p>
          <button class="source-card__filter" type="button" data-action="filter-source" data-source="${esc(source.id)}" ${count === 0 ? 'disabled' : ''}>
            <span>${active ? 'Pokaż wszystkie źródła' : count === 0 ? 'Brak nadchodzących terminów' : 'Pokaż tylko to źródło'}</span>
            ${ICONS.arrowRight}
          </button>
          <div class="source-card__links">
            <a href="${esc(safeUrl(source.url))}" target="_blank" rel="noopener noreferrer">Strona źródła</a>
            ${source.facebook ? `<a href="${esc(safeUrl(source.facebook))}" target="_blank" rel="noopener noreferrer">Facebook</a>` : ''}
          </div>
        </article>`;
    });

    cards.push(`
      <article class="source-card source-card--fb" style="--source-color:#2749d8">
        <div class="source-card__top">
          <span class="source-card__mark" aria-hidden="true">${ICONS.facebook}</span>
          <span class="source-card__count">Twoje znaleziska</span>
        </div>
        <h3>Facebook</h3>
        <p>Wydarzenia z FB prowadzą zwykle do stron organizatorów, więc nie dublujemy ich w kalendarzu. Coś spoza listy? Dopisz to lokalnie — z ceną i dostępnością.</p>
        <button class="source-card__filter" type="button" data-action="add-event">
          <span>Dodaj wydarzenie z FB</span>
          ${ICONS.plus}
        </button>
      </article>`);

    wrap.innerHTML = cards.join('');
  }

  /* ------------------------------------------------------------------------
     Ulubione, filtry interaktywne
     ------------------------------------------------------------------------ */

  function toggleFavorite(id) {
    const key = String(id);
    if (favorites.has(key)) {
      favorites.delete(key);
      showToast('Usunięto z zapisanych');
    } else {
      favorites.add(key);
      showToast('Zapisano na później');
    }
    saveFavorites();
    render();
    syncDrawerFavorite(key);
  }

  function syncDrawerFavorite(id) {
    if (currentDrawerId !== String(id)) return;
    const button = $('.drawer [data-action="favorite"]');
    if (!button) return;
    const isSaved = favorites.has(String(id));
    button.classList.toggle('is-active', isSaved);
    button.setAttribute('aria-pressed', String(isSaved));
    button.setAttribute('aria-label', isSaved ? 'Usuń z zapisanych' : 'Zapisz wydarzenie');
    button.title = isSaved ? 'Usuń z zapisanych' : 'Zapisz na później';
  }

  function applySourceFilter(sourceId) {
    if (state.sourceId === sourceId) {
      state.sourceId = null;
      render();
      return;
    }
    state.sourceId = sourceId;
    state.query = '';
    state.datePreset = 'all';
    state.age = null;
    state.type = 'all';
    state.onlyAvailable = false;
    state.onlySaved = false;
    render();
    $('#wydarzenia').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ------------------------------------------------------------------------
     Drawer — szczegóły wydarzenia
     ------------------------------------------------------------------------ */

  function rememberFocus() {
    return document.activeElement && typeof document.activeElement.focus === 'function'
      ? document.activeElement
      : null;
  }

  function openOverlay(type, markup, { initialFocus, returnFocus } = {}) {
    closeOverlay({ restoreFocus: false, silent: true });
    const root = type === 'drawer' ? $('#drawer-root') : $('#modal-root');
    root.innerHTML = markup;
    const container = root.firstElementChild?.matches('.drawer, .modal')
      ? root.firstElementChild
      : root.querySelector('.drawer, .modal');
    activeOverlay = { type, root, container, returnFocus: returnFocus || rememberFocus() };
    document.body.classList.add('no-scroll');
    window.requestAnimationFrame(() => {
      const target =
        (initialFocus && root.querySelector(initialFocus)) ||
        root.querySelector('input:not([type="hidden"]), select, textarea, button, a[href]');
      if (target) target.focus({ preventScroll: true });
    });
  }

  function closeOverlay({ restoreFocus = true, silent = false } = {}) {
    if (!activeOverlay) return;
    const { root, returnFocus, type } = activeOverlay;
    root.innerHTML = '';
    document.body.classList.remove('no-scroll');
    activeOverlay = null;
    if (type === 'drawer') {
      currentDrawerId = null;
      if (!silent && location.hash.startsWith('#e=')) {
        history.replaceState(null, '', location.pathname + location.search);
      }
    } else {
      modalEventId = null;
    }
    if (restoreFocus && returnFocus && document.contains(returnFocus)) {
      returnFocus.focus({ preventScroll: true });
    }
  }

  function drawerOfferHtml(event) {
    if (!event.offers.length) {
      return `<li class="drawer-offer drawer-offer--unknown"><div class="drawer-offer__left"><span class="drawer-offer__who">Bilety</span><span class="drawer-offer__status">sprawdź dostępność u organizatora</span></div><div class="drawer-offer__right"><span class="drawer-offer__price">—</span></div></li>`;
    }
    return event.offers
      .map((item) => {
        const cls =
          item.status === 'available' ? '' : item.status === 'waitlist' ? 'drawer-offer--off' : 'drawer-offer--unknown';
        const price =
          item.price != null
            ? `<span class="drawer-offer__price">${esc(formatPrice(item.price))}</span>${
                item.regularPrice ? `<span class="drawer-offer__regular">regularnie ${esc(formatPrice(item.regularPrice))}</span>` : ''
              }`
            : `<span class="drawer-offer__price">—</span>`;
        return `<li class="drawer-offer ${cls}">
          <div class="drawer-offer__left">
            <span class="drawer-offer__who">${esc(item.label || 'Bilety')}</span>
            <span class="drawer-offer__status">${esc(offerStatusLong(item))}</span>
          </div>
          <div class="drawer-offer__right">${price}</div>
        </li>`;
      })
      .join('');
  }

  function drawerMarkup(event) {
    const source = SOURCE_BY_ID[event.sourceId];
    const url = safeUrl(event.url);
    const cta = externalCtaLabel(event);
    const isLocal = event.local;
    const isSaved = favorites.has(String(event.id));
    const dateKnown = !event.dateTBD && event.date;
    const dateNoteText = event.dateNote || 'termin wkrótce';
    const dateValue = dateKnown
      ? `${esc(formatDateLong(event.date))}`
      : `${esc(dateNoteText.charAt(0).toUpperCase() + dateNoteText.slice(1))}`;
    const dateSub = dateKnown
      ? event.date === todayISO()
        ? 'Dziś'
        : event.date === addDays(todayISO(), 1)
          ? 'Jutro'
          : ''
      : 'Dokładny termin potwierdź u organizatora';
    const locationKnown = event.venue && !/Lokalizacja podana/i.test(event.venue);
    const mapUrl = locationKnown ? safeUrl(event.mapUrl) : '';
    const addressLine = locationKnown
      ? String(event.address || 'Kraków')
          .replace(/^Kraków$/i, '')
          .trim()
      : '';
    const ageValue =
      event.ageMin == null && event.ageMax == null ? 'Bez sztywnych widełek' : event.ageLabel || 'bez widełek';
    const description = event.description ? `<section class="drawer-section"><h4>Opis organizatora</h4><p>${esc(event.description)}</p></section>` : '';
    const price = priceView(event);

    const sourceBlock = isLocal
      ? `<div class="drawer-source">
          <strong>Twoje lokalne wydarzenie.</strong> Zapisane tylko w tej przeglądarce — nie pochodzi z automatycznej aktualizacji. Ceny i dostępność wpisujesz na podstawie ogłoszenia, więc potwierdź je u organizatora.
          <div class="drawer-source__links">
            <button type="button" data-action="edit-local" data-id="${esc(event.id)}">Edytuj wydarzenie</button>
            <button type="button" class="danger-link" data-action="delete-local" data-id="${esc(event.id)}">Usuń wydarzenie</button>
          </div>
        </div>`
      : `<div class="drawer-source">
          <strong>${esc(source?.name || event.sourceName || 'Źródło')}.</strong> Dane pobrane automatycznie ze strony organizatora. Ceny i wolne miejsca mogą się zmienić — potwierdź je przed zapisem.
          <div class="drawer-source__links">
            ${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Zobacz ogłoszenie w źródle ↗</a>` : ''}
            ${source?.facebook ? `<a href="${esc(safeUrl(source.facebook))}" target="_blank" rel="noopener noreferrer">Facebook organizatora ↗</a>` : ''}
          </div>
        </div>`;

    return `
      <div class="drawer-overlay" data-action="close-drawer" aria-hidden="true"></div>
      <aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title" tabindex="-1">
        <div class="drawer__head">
          <span class="drawer__head-label">Szczegóły wydarzenia</span>
          <button class="icon-btn" type="button" data-action="close-drawer" aria-label="Zamknij szczegóły">${ICONS.close}</button>
        </div>
        <div class="drawer__scroll">
          <div class="drawer__tags">${tagsHtml(event, 99)}</div>
          <h2 class="drawer__title" id="drawer-title">${esc(event.title)}</h2>
          <div class="drawer__org">
            <span class="source-mark source-mark--lg" style="--source-color:${esc(event._sourceColor)}" aria-hidden="true">${esc(event._monogram)}</span>
            <span>Organizator: <strong>${esc(isLocal ? event.organizer || 'Twoje zgłoszenie' : event.organizer || event.sourceName)}</strong></span>
          </div>

          <div class="drawer-deal">
            <div class="drawer-deal__top">
              <div class="drawer-deal__price">
                <span class="deal-label">${priceLabel(price)}</span>
                ${dealPriceHtml(event)}
                <span class="deal-sub">${esc(price.sub)}</span>
              </div>
              ${availPillHtml(event.availability, event)}
            </div>
            ${event.price?.note ? `<p class="drawer-deal__note">${esc(event.price.note)}</p>` : ''}
            <ul class="drawer-offers" aria-label="Ceny i dostępność szczegółowo">
              ${drawerOfferHtml(event)}
            </ul>
          </div>

          <div class="facts-grid">
            <div class="fact">
              <div class="fact__label">${ICONS.calendar}Termin</div>
              <div class="fact__value">${dateValue}</div>
              ${dateSub ? `<div class="fact__sub">${esc(dateSub)}</div>` : ''}
            </div>
            <div class="fact">
              <div class="fact__label">${ICONS.clock}Godzina</div>
              <div class="fact__value">${esc(dateKnown || event.start ? timeRange(event) : 'Godzina wkrótce')}</div>
              ${event.endApprox ? '<div class="fact__sub">Czas trwania orientacyjny (ok. 2 h)</div>' : ''}
            </div>
            <div class="fact">
              <div class="fact__label">${ICONS.users}Wiek</div>
              <div class="fact__value">${esc(ageValue)}</div>
            </div>
            <div class="fact">
              <div class="fact__label">${ICONS.info}Język</div>
              <div class="fact__value">${event.language === 'en' ? 'Angielski' : 'Polski'}</div>
            </div>
            <div class="fact fact--wide">
              <div class="fact__label">${ICONS.pin}Miejsce</div>
              <div class="fact__value">${esc(locationKnown ? event.venue : 'Lokalizacja podana wkrótce')}${
                addressLine ? `<br /><span style="font-weight:500;color:var(--muted)">${esc(addressLine)}</span>` : ''
              }</div>
              ${mapUrl ? `<div class="fact__sub"><a href="${esc(mapUrl)}" target="_blank" rel="noopener noreferrer">Otwórz w Google Maps ↗</a></div>` : ''}
            </div>
          </div>

          ${description}
          ${sourceBlock}
        </div>
        <div class="drawer__foot">
          ${
            url && cta
              ? `<a class="btn btn--ink btn--primary" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(isLocal ? cta : event.availability === 'available' ? 'Zapisz się u organizatora' : cta)}${ICONS.arrowUpRight}</a>`
              : ''
          }
          ${dateKnown && event.start ? `<button class="btn btn--ghost" type="button" data-action="ics" data-id="${esc(event.id)}">${ICONS.calendar}Do kalendarza</button>` : ''}
          ${!isLocal ? `<button class="icon-btn" type="button" data-action="copy-link" data-id="${esc(event.id)}" aria-label="Kopiuj link do wydarzenia" title="Kopiuj link">${ICONS.copy}</button>` : ''}
          <button class="icon-btn${isSaved ? ' is-active' : ''}" type="button" data-action="favorite" data-id="${esc(event.id)}" aria-pressed="${isSaved}" aria-label="${isSaved ? 'Usuń z zapisanych' : 'Zapisz wydarzenie'}" title="${isSaved ? 'Usuń z zapisanych' : 'Zapisz na później'}">${ICONS.heart}</button>
        </div>
      </aside>`;
  }

  function openDrawer(id, { fromHash = false } = {}) {
    const event = findEvent(id);
    if (!event) return;
    currentDrawerId = String(event.id);
    openOverlay('drawer', drawerMarkup(event), {
      initialFocus: '.drawer [data-action="close-drawer"]',
      returnFocus: activeOverlay?.returnFocus || rememberFocus(),
    });
    if (!fromHash) {
      history.replaceState(null, '', `#e=${encodeURIComponent(String(event.id))}`);
    }
  }

  function syncHash() {
    const hash = location.hash;
    if (hash.startsWith('#e=')) {
      const id = decodeURIComponent(hash.slice(3));
      if (currentDrawerId !== id) openDrawer(id, { fromHash: true });
    } else if (activeOverlay?.type === 'drawer') {
      closeOverlay({ restoreFocus: false, silent: true });
    }
  }

  /* ------------------------------------------------------------------------
     Kalendarz .ics, kopiowanie linku
     ------------------------------------------------------------------------ */

  function warsawOffsetMinutes(date, time) {
    const guess = new Date(`${date}T${time}:00Z`);
    try {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Warsaw',
        timeZoneName: 'shortOffset',
      }).formatToParts(guess);
      const zone = parts.find((part) => part.type === 'timeZoneName')?.value || 'GMT+1';
      const match = zone.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
      if (!match) return 60;
      return (match[1] === '-' ? -1 : 1) * (Number(match[2]) * 60 + Number(match[3] || 0));
    } catch {
      return 60;
    }
  }

  function toUtcStamp(date, time) {
    const [year, month, day] = date.split('-').map(Number);
    const [hour, minute] = time.split(':').map(Number);
    const guess = Date.UTC(year, month - 1, day, hour, minute);
    const offset = warsawOffsetMinutes(date, time);
    const utc = new Date(guess - offset * 60000);
    const pad = (n) => String(n).padStart(2, '0');
    return `${utc.getUTCFullYear()}${pad(utc.getUTCMonth() + 1)}${pad(utc.getUTCDate())}T${pad(utc.getUTCHours())}${pad(utc.getUTCMinutes())}00Z`;
  }

  function icsEscape(value) {
    return String(value || '')
      .replace(/\\/g, '\\\\')
      .replace(/\r?\n/g, '\\n')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,');
  }

  function downloadICS(id) {
    const event = findEvent(id);
    if (!event || !event.date || !event.start) return;
    const endTime = event.end || addHours(event.start, 2);
    const location = [event.venue, event.address].filter(Boolean).join(', ');
    const descriptionParts = [event.description, event.url ? `Więcej informacji: ${event.url}` : '', 'Dodane przez Iskra Kraków'].filter(Boolean);
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const stamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`;
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Iskra Krakow//Agregator speed datingow//PL',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${icsEscape(event.id)}@iskra-krakow`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${toUtcStamp(event.date, event.start)}`,
      `DTEND:${toUtcStamp(event.date, endTime)}`,
      `SUMMARY:${icsEscape(event.title)}`,
      `LOCATION:${icsEscape(location)}`,
      `DESCRIPTION:${icsEscape(descriptionParts.join('\n\n'))}`,
      ...(event.url ? [`URL:${event.url}`] : []),
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const slug = fold(event.title).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'wydarzenie';
    link.href = href;
    link.download = `iskra-${slug}-${event.date}.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(href), 1500);
    showToast('Pobrano plik kalendarza (.ics)');
  }

  async function copyEventLink(id) {
    const event = findEvent(id);
    if (!event) return;
    const url = `${location.origin}${location.pathname}${location.search}#e=${encodeURIComponent(String(event.id))}`;
    let copied = false;
    try {
      await navigator.clipboard.writeText(url);
      copied = true;
    } catch {
      const area = document.createElement('textarea');
      area.value = url;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
      area.remove();
    }
    showToast(copied ? 'Skopiowano link do wydarzenia' : 'Nie udało się skopiować linku');
  }

  /* ------------------------------------------------------------------------
     Modal — dodawanie / edycja lokalnych wydarzeń
     ------------------------------------------------------------------------ */

  function fieldValue(event, key, fallback = '') {
    const value = event ? event[key] : undefined;
    return value == null ? fallback : esc(value);
  }

  function openModal(eventId = null) {
    const existing = eventId ? localEvents.find((event) => String(event.id) === String(eventId)) : null;
    modalEventId = existing ? String(existing.id) : null;
    const today = todayISO();
    const offers = existing?.offers || [];
    const existingAvailability = existing?.availability === 'soldout' ? 'soldout' : existing?.availability === 'available' ? 'available' : 'unknown';
    const type = existing?.categories?.[0] || 'speed';

    const typeOptions = Object.entries(LOCAL_TYPE_LABELS)
      .map(([value, label]) => `<option value="${value}"${type === value ? ' selected' : ''}>${esc(label)}</option>`)
      .join('');

    const markup = `
      <div class="modal-overlay" data-action="close-modal" aria-hidden="true"></div>
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal__head">
          <div>
            <h2 id="modal-title">${existing ? 'Edytuj wydarzenie' : 'Dodaj wydarzenie'}</h2>
            <p>Znalazłeś coś na Facebooku albo gdzie indziej? Dopisz to do listy. Zapisze się tylko w tej przeglądarce (localStorage) — bez wysyłania gdziekolwiek.</p>
          </div>
          <button class="icon-btn" type="button" data-action="close-modal" aria-label="Zamknij formularz">${ICONS.close}</button>
        </div>
        <form id="local-event-form" class="modal__scroll" novalidate>
          <div class="form-grid">
            <div class="form-field form-field--full">
              <label for="lf-title">Nazwa wydarzenia <span class="req">*</span></label>
              <input id="lf-title" name="title" type="text" maxlength="90" required placeholder="np. Speed Dating 30–40 lat" value="${existing ? fieldValue(existing, 'title') : ''}" />
            </div>
            <div class="form-field">
              <label for="lf-date">Data <span class="req">*</span></label>
              <input id="lf-date" name="date" type="date" required min="${today}" value="${existing ? fieldValue(existing, 'date') : ''}" />
            </div>
            <div class="form-field">
              <label for="lf-start">Godzina rozpoczęcia <span class="req">*</span></label>
              <input id="lf-start" name="start" type="time" required value="${existing ? fieldValue(existing, 'start') : ''}" />
            </div>
            <div class="form-field">
              <label for="lf-end">Godzina zakończenia <span style="font-weight:500;color:var(--muted)">(opcjonalnie)</span></label>
              <input id="lf-end" name="end" type="time" value="${existing ? fieldValue(existing, 'end') : ''}" />
            </div>
            <div class="form-field">
              <label for="lf-type">Typ wydarzenia</label>
              <select id="lf-type" name="type">${typeOptions}</select>
            </div>
            <div class="form-field form-field--full">
              <label for="lf-venue">Miejsce / lokal <span class="req">*</span></label>
              <input id="lf-venue" name="venue" type="text" maxlength="90" required placeholder="np. Klub Alchemia" value="${existing ? fieldValue(existing, 'venue') : ''}" />
            </div>
            <div class="form-field">
              <label for="lf-address">Adres <span style="font-weight:500;color:var(--muted)">(opcjonalnie)</span></label>
              <input id="lf-address" name="address" type="text" maxlength="120" placeholder="np. ul. Estery 5, Kraków" value="${existing ? fieldValue(existing, 'address') : ''}" />
            </div>
            <div class="form-field">
              <label for="lf-organizer">Organizator <span style="font-weight:500;color:var(--muted)">(opcjonalnie)</span></label>
              <input id="lf-organizer" name="organizer" type="text" maxlength="80" placeholder="np. nazwa z wydarzenia FB" value="${existing ? fieldValue(existing, 'organizer') : ''}" />
            </div>
            <div class="form-field form-field--full">
              <label for="lf-url">Link do wydarzenia lub zapisów <span style="font-weight:500;color:var(--muted)">(opcjonalnie)</span></label>
              <input id="lf-url" name="url" type="url" inputmode="url" maxlength="500" placeholder="https://www.facebook.com/events/…" value="${existing ? fieldValue(existing, 'url') : ''}" />
              <span class="form-hint">Wklej link z Facebooka, strony organizatora lub formularza zapisów.</span>
            </div>
            <div class="form-field">
              <label for="lf-age-min">Wiek od <span style="font-weight:500;color:var(--muted)">(opcjonalnie)</span></label>
              <input id="lf-age-min" name="ageMin" type="number" min="18" max="99" step="1" inputmode="numeric" placeholder="np. 25" value="${existing?.ageMin != null ? esc(existing.ageMin) : ''}" />
            </div>
            <div class="form-field">
              <label for="lf-age-max">Wiek do <span style="font-weight:500;color:var(--muted)">(opcjonalnie)</span></label>
              <input id="lf-age-max" name="ageMax" type="number" min="18" max="99" step="1" inputmode="numeric" placeholder="np. 39" value="${existing?.ageMax != null ? esc(existing.ageMax) : ''}" />
              <span class="form-hint">Puste „do” oznacza grupę otwartą, np. 45+.</span>
            </div>
            <div class="form-field">
              <label for="lf-price-from">Cena od (zł) <span style="font-weight:500;color:var(--muted)">(opcjonalnie)</span></label>
              <input id="lf-price-from" name="priceFrom" type="number" min="0" max="9999" step="0.01" inputmode="decimal" placeholder="np. 49" value="${existing?.price?.from != null ? esc(existing.price.from) : ''}" />
            </div>
            <div class="form-field">
              <label for="lf-price-to">Cena do (zł) <span style="font-weight:500;color:var(--muted)">(opcjonalnie)</span></label>
              <input id="lf-price-to" name="priceTo" type="number" min="0" max="9999" step="0.01" inputmode="decimal" placeholder="np. 69" value="${existing?.price?.to != null && existing.price.to !== existing.price.from ? esc(existing.price.to) : ''}" />
              <span class="form-hint">Wypełnij, jeśli cena różni się np. dla kobiet i mężczyzn.</span>
            </div>
            <div class="form-field form-field--full">
              <label for="lf-availability">Dostępność w dniu dodania</label>
              <select id="lf-availability" name="availability">
                <option value="unknown"${existingAvailability === 'unknown' ? ' selected' : ''}>Nie wiem / sprawdź u organizatora</option>
                <option value="available"${existingAvailability === 'available' ? ' selected' : ''}>Wolne miejsca</option>
                <option value="soldout"${existingAvailability === 'soldout' ? ' selected' : ''}>Brak miejsc / lista rezerwowa</option>
              </select>
            </div>
            <div class="form-field form-field--full">
              <label for="lf-description">Notatka / opis <span style="font-weight:500;color:var(--muted)">(opcjonalnie)</span></label>
              <textarea id="lf-description" name="description" maxlength="1200" placeholder="Np. szczegóły z posta na FB, informacje o zapisach, z kim warto się kontaktować…">${existing ? esc(existing.description || '') : ''}</textarea>
            </div>
          </div>
          <div class="form-error" id="lf-error" role="alert" hidden></div>
        </form>
        <div class="modal__foot">
          ${existing ? `<button class="btn btn--danger btn--small" type="button" data-action="delete-local" data-id="${esc(existing.id)}">Usuń</button>` : '<span></span>'}
          <div class="modal__foot-right">
            <button class="btn btn--ghost" type="button" data-action="close-modal">Anuluj</button>
            <button class="btn btn--coral" type="submit" form="local-event-form">${existing ? 'Zapisz zmiany' : 'Dodaj wydarzenie'}</button>
          </div>
        </div>
      </div>`;
    openOverlay('modal', markup, { initialFocus: '#lf-title', returnFocus: activeOverlay?.returnFocus || rememberFocus() });
  }

  function normalizeUrl(value) {
    const trimmed = String(value || '').trim();
    if (!trimmed) return '';
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      const parsed = new URL(withProtocol);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : '';
    } catch {
      return '';
    }
  }

  function readNumber(formData, key) {
    const raw = String(formData.get(key) ?? '').trim().replace(',', '.');
    if (!raw) return null;
    const value = Number(raw);
    return Number.isFinite(value) ? value : null;
  }

  function handleLocalSubmit(form) {
    const formData = new FormData(form);
    const errorBox = $('#lf-error');
    const raw = (key) => String(formData.get(key) ?? '').trim();
    const fail = (message, fieldId) => {
      errorBox.hidden = false;
      errorBox.textContent = message;
      if (fieldId) {
        const field = $(`#${fieldId}`);
        if (field) {
          field.setAttribute('aria-invalid', 'true');
          field.focus();
        }
      }
    };

    $$('[aria-invalid="true"]', form).forEach((el) => el.removeAttribute('aria-invalid'));
    errorBox.hidden = true;

    const title = raw('title');
    const date = raw('date');
    const start = raw('start');
    const end = raw('end');
    const venue = raw('venue');
    const type = raw('type') || 'speed';

    if (title.length < 3) return fail('Podaj nazwę wydarzenia (min. 3 znaki).', 'lf-title');
    if (!date) return fail('Podaj datę wydarzenia.', 'lf-date');
    if (date < todayISO()) return fail('Data nie może być z przeszłości.', 'lf-date');
    if (!start) return fail('Podaj godzinę rozpoczęcia.', 'lf-start');
    if (end && end <= start) return fail('Godzina zakończenia musi być późniejsza niż rozpoczęcia.', 'lf-end');
    if (venue.length < 2) return fail('Podaj miejsce lub lokal.', 'lf-venue');

    const rawUrl = raw('url');
    const url = normalizeUrl(rawUrl);
    if (rawUrl && !url) return fail('Link musi być poprawnym adresem http(s), np. https://www.facebook.com/events/…', 'lf-url');

    const ageMinRaw = readNumber(formData, 'ageMin');
    const ageMaxRaw = readNumber(formData, 'ageMax');
    if (ageMinRaw != null && (ageMinRaw < 18 || ageMinRaw > 99)) return fail('Wiek „od” musi mieścić się w przedziale 18–99.', 'lf-age-min');
    if (ageMaxRaw != null && (ageMaxRaw < 18 || ageMaxRaw > 99)) return fail('Wiek „do” musi mieścić się w przedziale 18–99.', 'lf-age-max');
    if (ageMinRaw != null && ageMaxRaw != null && ageMaxRaw < ageMinRaw) return fail('Wiek „do” nie może być mniejszy niż wiek „od”.', 'lf-age-max');
    const ageMin = ageMinRaw != null ? Math.round(ageMinRaw) : null;
    const ageMax = ageMaxRaw != null ? Math.round(ageMaxRaw) : null;

    let priceFrom = readNumber(formData, 'priceFrom');
    let priceTo = readNumber(formData, 'priceTo');
    if (priceFrom != null && priceFrom < 0) return fail('Cena nie może być ujemna.', 'lf-price-from');
    if (priceTo != null && priceTo < 0) return fail('Cena nie może być ujemna.', 'lf-price-to');
    if (priceFrom != null && priceTo != null && priceTo < priceFrom) return fail('Cena „do” nie może być mniejsza niż cena „od”.', 'lf-price-to');
    if (priceFrom == null && priceTo != null) priceFrom = priceTo;
    if (priceTo == null && priceFrom != null) priceTo = priceFrom;

    const availabilityRaw = raw('availability');
    const availability = availabilityRaw === 'available' || availabilityRaw === 'soldout' ? availabilityRaw : 'unknown';
    const offerStatus = availability === 'available' ? 'available' : availability === 'soldout' ? 'waitlist' : 'unknown';

    const existing = modalEventId ? localEvents.find((event) => String(event.id) === String(modalEventId)) : null;
    const address = raw('address') || 'Kraków';
    const organizer = raw('organizer') || 'Organizator nieznany';
    const description = raw('description');
    const ageLabel = ageMin != null && ageMax != null ? `${ageMin}–${ageMax} lat` : ageMin != null ? `${ageMin}+` : 'bez widełek';
    const mapQuery = `${venue}, ${address}, Kraków`;

    const event = {
      id: existing?.id || `local-${Date.now().toString(36)}`,
      local: true,
      sourceId: 'local',
      sourceName: 'Dodane przez Ciebie',
      organizer,
      title,
      url,
      date,
      dateNote: null,
      dateTBD: false,
      start,
      end: end || null,
      endApprox: false,
      venue,
      address,
      mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`,
      ageMin,
      ageMax,
      ageLabel,
      language: 'pl',
      categories: [type],
      badges: ['Dodane przez Ciebie'],
      offers: [
        {
          label: 'Bilety',
          price: priceFrom,
          regularPrice: null,
          status: offerStatus,
          slots: null,
        },
      ],
      price: { from: priceFrom, to: priceTo, note: null },
      availability,
      description,
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (existing) {
      localEvents = localEvents.map((item) => (String(item.id) === String(existing.id) ? event : item));
    } else {
      localEvents = [...localEvents, event];
    }
    if (!saveLocalEvents()) {
      return fail('Nie udało się zapisać w tej przeglądarce (pamięć może być zablokowana lub pełna). Spróbuj w trybie bez prywatnym.', null);
    }

    closeOverlay({ restoreFocus: false });
    // Po dodaniu czyścimy filtry, żeby nowe wydarzenie na pewno było widoczne.
    state.query = '';
    state.datePreset = 'all';
    state.age = null;
    state.type = 'all';
    state.sourceId = null;
    state.onlyAvailable = false;
    state.onlySaved = false;
    state.highlightId = event.id;
    render();
    showToast(existing ? 'Zapisano zmiany w wydarzeniu' : 'Dodano wydarzenie do Twojej listy');
    const card = document.querySelector(`.event-card[data-id="${CSS.escape(String(event.id))}"]`);
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      $('#wydarzenia').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function deleteLocalEvent(id, { fromModal = false } = {}) {
    const event = localEvents.find((item) => String(item.id) === String(id));
    if (!event) return;
    const confirmed = window.confirm(`Usunąć „${event.title}” z Twojej lokalnej listy? Tej operacji nie można cofnąć.`);
    if (!confirmed) return;
    localEvents = localEvents.filter((item) => String(item.id) !== String(id));
    favorites.delete(String(id));
    saveLocalEvents();
    saveFavorites();
    if (fromModal) {
      closeOverlay({ restoreFocus: false });
    } else {
      closeOverlay({ restoreFocus: false, silent: true });
      if (location.hash.startsWith('#e=')) history.replaceState(null, '', location.pathname + location.search);
    }
    render();
    showToast('Usunięto lokalne wydarzenie');
  }

  /* ------------------------------------------------------------------------
     Zdarzenia
     ------------------------------------------------------------------------ */

  function bindEvents() {
    // Filtry – bezpośrednie listenery (nie są przerenderowywane).
    let searchTimer = null;
    $('#search-input').addEventListener('input', (event) => {
      window.clearTimeout(searchTimer);
      const value = event.target.value;
      searchTimer = window.setTimeout(() => {
        state.query = value;
        render();
      }, 90);
    });

    $('#date-filter').addEventListener('change', (event) => {
      state.datePreset = event.target.value;
      render();
    });
    $('#age-filter').addEventListener('change', (event) => {
      state.age = event.target.value ? Number(event.target.value) : null;
      render();
    });
    $('#sort-filter').addEventListener('change', (event) => {
      state.sort = event.target.value;
      render();
    });
    $('#available-toggle').addEventListener('click', () => {
      state.onlyAvailable = !state.onlyAvailable;
      render();
    });
    $('#saved-toggle').addEventListener('click', () => {
      state.onlySaved = !state.onlySaved;
      render();
    });
    $('#empty-reset').addEventListener('click', resetFilters);

    // Delegacja kliknięć.
    document.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;

      const typeChip = target.closest('.type-chip');
      if (typeChip) {
        state.type = typeChip.dataset.type || 'all';
        render();
        return;
      }

      const actionEl = target.closest('[data-action]');
      if (actionEl) {
        const action = actionEl.dataset.action;
        const id = actionEl.dataset.id;
        if (action === 'add-event') {
          event.preventDefault();
          openModal();
        } else if (action === 'open') {
          openDrawer(id);
        } else if (action === 'favorite') {
          event.preventDefault();
          event.stopPropagation();
          toggleFavorite(id);
        } else if (action === 'close-drawer') {
          closeOverlay();
        } else if (action === 'close-modal') {
          closeOverlay();
        } else if (action === 'filter-source') {
          applySourceFilter(actionEl.dataset.source);
        } else if (action === 'reset-filters') {
          resetFilters();
        } else if (action === 'clear-filter') {
          clearFilter(actionEl.dataset.clear);
        } else if (action === 'edit-local') {
          closeOverlay({ restoreFocus: false, silent: true });
          if (location.hash.startsWith('#e=')) history.replaceState(null, '', location.pathname + location.search);
          openModal(id);
        } else if (action === 'delete-local') {
          deleteLocalEvent(id, { fromModal: Boolean(actionEl.closest('.modal')) });
        } else if (action === 'ics') {
          downloadICS(id);
        } else if (action === 'copy-link') {
          copyEventLink(id);
        }
        return;
      }

      if (target.closest('a, button, input, select, textarea, label')) return;
      const card = target.closest('.event-card');
      if (card && card.dataset.id) openDrawer(card.dataset.id);
    });

    // Formularz lokalnego wydarzenia.
    document.addEventListener('submit', (event) => {
      if (event.target && event.target.id === 'local-event-form') {
        event.preventDefault();
        handleLocalSubmit(event.target);
      }
    });

    // Klawiatura: Escape, Tab w overlayu, „/” w szukajce.
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && activeOverlay) {
        event.preventDefault();
        closeOverlay();
        return;
      }
      if (event.key === 'Tab' && activeOverlay?.container) {
        const focusable = $$(
          'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          activeOverlay.container,
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
        return;
      }
      if (event.key === '/' && !activeOverlay) {
        const el = document.activeElement;
        const typing = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
        if (!typing) {
          event.preventDefault();
          $('#search-input')?.focus();
        }
      }
    });

    // Historia / deep linki (#e=id).
    window.addEventListener('hashchange', syncHash);
  }

  function init() {
    if (!DATA || !Array.isArray(DATA.events) || !DATA.events.length) {
      const count = $('#results-count');
      if (count) count.textContent = 'Brak danych — uruchom „npm run update”, żeby pobrać wydarzenia.';
      return;
    }
    buildFilterOptions();
    renderTicker();
    bindEvents();
    render();
    syncHash();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
