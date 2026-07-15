export interface ImageAsset {
  alt: string;
  src: string;
  prompt?: string;
  size?: string;
}

export interface Principle {
  word: string;
  en: string;
  body: string;
  image: ImageAsset;
}

export interface MenuItem {
  name: string;
  descriptor: string;
  ingredients: string;
  price: string;
  image: ImageAsset;
}

export const SITE = {
  name: 'Forno Nero',
  ovenLitSince: '2010-03-01T06:00:00+01:00',
  hours: [
    { day: 'Mar — Gio', time: '18:00 — 23:00' },
    { day: 'Ven — Sab', time: '18:00 — late' },
    { day: 'Dom — Lun', time: 'the oven rests' },
  ],
  address: 'Vico del Fuoco 7, Napoli',
  closing: 'il forno non si spegne mai',
} as const;

export const HERO = {
  titleTop: 'FORNO',
  titleBottom: 'NERO',
  kicker: 'Napoli · dal 1000°',
  counterLabel: 'il forno brucia da',
  counterUnit: 'ore',
  scrollHint: 'scorri ↓',
  sound: {
    label: 'suono',
    on: 'acceso',
    off: 'spento',
  },
  hint: 'muovi la luce',
  video: {
    src: '/videos/hero-embers.mp4',
    size: '1920x1080 · 6-10s seamless loop · mp4 · <8MB',
    prompt:
      'Slow-motion embers and sparks rising inside a dark wood-fired oven, deep black background, ember-orange glow #E85D04, macro cinematic, shallow depth of field, seamless loop',
  },
  image: {
    alt: 'A charred artisan pizza emerging from a glowing wood-fired oven, molten cheese bubbling at the edges',
    src: '/images/hero-fire.jpg',
  } satisfies ImageAsset,
} as const;

export const PHILOSOPHY: Principle[] = [
  {
    word: 'Fuoco',
    en: 'Fire',
    body: 'Fire is the only master. We obey it. Eleven hundred degrees, kept by hand, fed by oak and patience.',
    image: {
      alt: 'Roaring orange flames inside a black brick wood-fired oven, sparks lifting into the dark',
      src: '/images/philosophy-fire.jpg',
    },
  },
  {
    word: 'Farina',
    en: 'Flour',
    body: 'Three days of patience live in every base. Wheat, water, salt, time. Folded by hand until it breathes.',
    image: {
      alt: 'Macro view of fermented, flour-dusted dough with open bubbles in warm low-key light',
      src: '/images/philosophy-dough.jpg',
    },
  },
  {
    word: 'Tempo',
    en: 'Time',
    body: 'We rush nothing. Ninety seconds in the flame, three days before it, a lifetime of hands before ours.',
    image: {
      alt: 'A flour-dusted hourglass beside rising dough on dark stone, lit by a single warm light',
      src: '/images/philosophy-time.jpg',
    },
  },
];

export const OVEN = {
  label: 'dentro il forno',
  tempFrom: 24,
  tempTo: 485,
  image: {
    alt: 'The glowing mouth of a wood-fired brick oven seen head-on, fire deep inside',
    src: '/images/oven-mouth.jpg',
    size: '2048x2048 (1:1)',
    prompt:
      'Looking straight into the glowing mouth of a wood-fired brick oven, perfectly dark surround, fire deep inside, symmetrical composition',
  } satisfies ImageAsset,
} as const;

const MENU_SIZE = '1200x1200 (1:1)';
const menuPrompt = (subject: string) =>
  `Top-down shot of a wood-fired ${subject} on black slate, charred leopard-spotted crust, single warm spotlight`;

export const MENU: MenuItem[] = [
  {
    name: 'Marinara',
    descriptor: 'la più antica',
    ingredients: 'San Marzano · garlic · oregano · Sicilian oil',
    price: '9',
    image: {
      alt: 'Top-down marinara pizza on black slate',
      src: '/images/menu-marinara.jpg',
      size: MENU_SIZE,
      prompt: menuPrompt('marinara pizza with tomato, garlic and oregano'),
    },
  },
  {
    name: 'Margherita Nero',
    descriptor: 'la regina, carbonizzata',
    ingredients: 'fior di latte · basil · charred crust · parmigiano',
    price: '12',
    image: {
      alt: 'Top-down margherita pizza on black slate',
      src: '/images/menu-margherita.jpg',
      size: MENU_SIZE,
      prompt: menuPrompt('margherita pizza with fior di latte and basil'),
    },
  },
  {
    name: 'Diavola',
    descriptor: 'il diavolo',
    ingredients: "spianata piccante · 'nduja oil · chilli",
    price: '14',
    image: {
      alt: 'Top-down diavola pizza on black slate',
      src: '/images/menu-diavola.jpg',
      size: MENU_SIZE,
      prompt: menuPrompt('diavola pizza with spicy salami and chilli'),
    },
  },
  {
    name: 'Quattro Fiamme',
    descriptor: 'four fires',
    ingredients: 'smoked scamorza · gorgonzola · pecorino · taleggio',
    price: '15',
    image: {
      alt: 'Top-down four cheese pizza on black slate',
      src: '/images/menu-quattro.jpg',
      size: MENU_SIZE,
      prompt: menuPrompt('four cheese pizza with smoked scamorza and gorgonzola'),
    },
  },
  {
    name: 'Salsiccia & Friarielli',
    descriptor: 'il napoletano',
    ingredients: 'fennel sausage · wild broccoli rabe · fior di latte',
    price: '15',
    image: {
      alt: 'Top-down sausage and broccoli rabe pizza on black slate',
      src: '/images/menu-salsiccia.jpg',
      size: MENU_SIZE,
      prompt: menuPrompt('sausage and broccoli rabe pizza'),
    },
  },
  {
    name: 'Tartufo Nero',
    descriptor: 'la notte',
    ingredients: 'black truffle cream · porcini · thyme',
    price: '19',
    image: {
      alt: 'Top-down black truffle pizza on black slate',
      src: '/images/menu-tartufo.jpg',
      size: MENU_SIZE,
      prompt: menuPrompt('black truffle and porcini mushroom pizza'),
    },
  },
  {
    name: 'Fichi & Prosciutto',
    descriptor: 'dolce e fumo',
    ingredients: 'burnt fig · prosciutto di Parma · stracciatella · honey',
    price: '17',
    image: {
      alt: 'Top-down fig and prosciutto pizza on black slate',
      src: '/images/menu-fichi.jpg',
      size: MENU_SIZE,
      prompt: menuPrompt('fig, prosciutto and stracciatella pizza'),
    },
  },
  {
    name: "'Nduja",
    descriptor: 'brace viva',
    ingredients: 'calabrian chilli · red onion · fior di latte',
    price: '14',
    image: {
      alt: "Top-down 'nduja pizza on black slate",
      src: '/images/menu-nduja.jpg',
      size: MENU_SIZE,
      prompt: menuPrompt("'nduja and red onion pizza"),
    },
  },
];

export const ATMOSPHERE = {
  caption: 'Una stanza scura, un fuoco, e le mani che lo custodiscono.',
  wide: {
    alt: 'Interior of a dark pizzeria with a glowing wood-fired oven',
    src: '/images/atmos-interior.jpg',
  } satisfies ImageAsset,
  triptych: [
    {
      alt: 'Macro of a charred, leopard-spotted pizza crust',
      src: '/images/atmos-crust.jpg',
    },
    {
      alt: 'Hands kneading dough on an ancient stone surface, flour dust catching the light',
      src: '/images/atmos-hands.jpg',
    },
    {
      alt: 'Silhouette of a chef tending a wood fire, backlit by an orange glow',
      src: '/images/atmos-chef.jpg',
    },
  ] satisfies ImageAsset[],
} as const;

export const RESERVATIONS = {
  heading: 'Sit by the fire.',
  blurb:
    'Twenty-eight seats. One oven. We hold the table for fifteen minutes past your hour, then it goes to the night.',
  success: 'Your table is lit.',
} as const;
