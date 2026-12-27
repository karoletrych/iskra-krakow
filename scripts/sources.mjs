// Wspólna lista źródeł. Trafia też do data/events.js, żeby strona mogła
// pokazać sekcję „Skąd bierzemy wydarzenia?” bez duplikowania danych.

export const SOURCES = [
  {
    id: 'minirandki',
    name: 'MiniRandki.pl',
    shortName: 'MiniRandki',
    url: 'https://minirandki.pl/imprezy-dla-singli-krakow',
    facebook: 'https://www.facebook.com/MiniRandki',
    color: '#D9482F',
    monogram: 'MR',
    blurb:
      'Największy kalendarz speed datingów w Krakowie: kilka terminów w tygodniu, różne grupy wiekowe, lokale w centrum i po angielsku.',
  },
  {
    id: 'speeddates',
    name: 'Speed-Dates.pl',
    shortName: 'Speed-Dates',
    url: 'https://speed-dates.pl/randki/krakow',
    facebook: 'https://www.facebook.com/speeddatespl',
    color: '#2648C7',
    monogram: 'SD',
    blurb:
      'Speed datingi przy Hali Lipowej i w Browarze Nowa Wytwórnia. Grupy 23–45 lat, wieczory MEGA i spotkania dla osób z wyższym wykształceniem.',
  },
  {
    id: 'svatka',
    name: 'Svatka.pl',
    shortName: 'Svatka',
    url: 'https://svatka.pl/zapisy/krakow',
    facebook: 'https://www.facebook.com/svatka.speeddates',
    color: '#A63D7A',
    monogram: 'SV',
    blurb:
      'Kameralne szybkie randki, slow dating, chrześcijańskie randki i spotkania dla miłośników podróży. Prowadzi Gabrysia.',
  },
  {
    id: 'dateme',
    name: 'DateMe',
    shortName: 'DateMe',
    url: 'https://date-me.pl/events',
    facebook: 'https://www.facebook.com/datemepl',
    color: '#087A68',
    monogram: 'DM',
    blurb:
      'Speed dating, queer dating, randki sportowe (tennis i squash) oraz imprezy singli. Widzisz dokładną liczbę dostępnych biletów.',
  },
  {
    id: 'fantastic',
    name: 'Randki Fantastic',
    shortName: 'Fantastic',
    url: 'https://randki.fantastic.com.pl/speed-dating-krakow/',
    facebook: 'https://www.facebook.com/randki.krakow.fantastic',
    color: '#B66A00',
    monogram: 'RF',
    blurb:
      'Szybkie randki z częścią imprezową w klubie Prominent. Organizatorzy poznali się na speed datingu i robią to od lat.',
  },
  {
    id: 'euphire',
    name: 'EUPHIRE',
    shortName: 'EUPHIRE',
    url: 'https://euphire.pl/slow-dating',
    facebook: null,
    color: '#5B4B9A',
    monogram: 'EU',
    blurb:
      'Slow Dating Experience: pięciogodzinne, uważne spotkanie dla singli prowadzone przez psychologa i terapeutkę pracy z ciałem.',
  },
  {
    id: 'picme',
    name: 'PicMe',
    shortName: 'PicMe',
    url: 'https://picme.pl/wydarzenia/',
    facebook: 'https://www.facebook.com/picme.pl',
    color: '#E4581C',
    monogram: 'PM',
    blurb:
      'Strefy Spotkań PicMe: masowe spotkania na żywo z aplikacją w tle. W Krakowie edycje specjalne dla grup 21–35 i 31–45 lat — wstęp wolny, zapisy w aplikacji.',
  },
  {
    id: 'katolickie',
    name: 'Katolickie Warsztaty Taneczne',
    shortName: 'Katolickie',
    url: 'https://katolickiewarsztatytaneczne.pl/wydarzenie/krakow-31-01-2027-katolickie-randki/',
    facebook: 'https://www.facebook.com/people/Katolickie-Warsztaty-Taneczne/100069996052197/',
    color: '#8C6A1F',
    monogram: 'KW',
    blurb:
      'Katolickie szybkie randki w dwóch grupach wiekowych. Cała opłata z krakowskiej edycji idzie na terapię i rehabilitację dziecka.',
  },
];

export const SOURCE_BY_ID = Object.fromEntries(SOURCES.map((s) => [s.id, s]));

export const CATEGORY_LABELS = {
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
  promo: 'Promocja',
};
