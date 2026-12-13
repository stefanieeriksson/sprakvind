// games/delivery-maps.js: Delivery's maps (roads, buildings, house numbers) and each language's order material (Spanish only for now).
//
// A map is drawn in a 480 × 360 box. Roads are polylines; where two roads cross they share the exact point, so the
// route finder (games/delivery.js) can turn there. A place is a rectangle (x, y, w, h; optional a = turned by a degrees
// around its centre) on one street (st): the car stops on that street, at the point nearest the place's centre.
// Kinds: h = a house (n = its number), r = a restaurant (cu = its cuisine), base = where the car starts.
// Houses: odd numbers on the north and west sides, even on the south and east, as in a real town.
// deco: things that are only drawn (park, river, beach, sea, station, trees).
// Street names are not words of a pack: they live in the language's part below (DLV_LANG), keyed by road id.

const DLV_MAPS = [
  {
    id: 'pueblo',
    en: 'The village',
    roads: [
      {
        id: 'mayor',
        p: [
          [20, 180],
          [150, 180],
          [330, 180],
          [460, 180]
        ],
        lab: [240, 180, 0]
      },
      {
        id: 'sol',
        p: [
          [150, 20],
          [150, 180],
          [150, 290],
          [150, 340]
        ],
        lab: [150, 236, 90]
      },
      {
        id: 'luna',
        p: [
          [330, 20],
          [330, 180],
          [310, 250],
          [310, 300],
          [310, 340]
        ],
        lab: [330, 98, 90]
      },
      {
        id: 'rio',
        p: [
          [20, 290],
          [150, 290],
          [230, 302],
          [310, 300],
          [460, 300]
        ],
        lab: [388, 300, 0]
      }
    ],
    places: [
      { id: 'base', k: 'base', st: 'rio', x: 34, y: 244, w: 54, h: 36 },
      { id: 'r-it', k: 'r', cu: 'it', st: 'mayor', x: 170, y: 124, w: 58, h: 44 },
      { id: 'r-cn', k: 'r', cu: 'cn', st: 'sol', x: 164, y: 34, w: 58, h: 42 },
      { id: 'r-mx', k: 'r', cu: 'mx', st: 'luna', x: 260, y: 34, w: 58, h: 42 },
      { id: 'r-es', k: 'r', cu: 'es', st: 'luna', x: 330, y: 226, w: 58, h: 42 },
      { id: 'h-mayor-1', k: 'h', st: 'mayor', n: 1, x: 30, y: 140, w: 34, h: 28 },
      { id: 'h-mayor-3', k: 'h', st: 'mayor', n: 3, x: 86, y: 140, w: 34, h: 28 },
      { id: 'h-mayor-9', k: 'h', st: 'mayor', n: 9, x: 248, y: 140, w: 34, h: 28 },
      { id: 'h-mayor-13', k: 'h', st: 'mayor', n: 13, x: 350, y: 140, w: 34, h: 28 },
      { id: 'h-mayor-15', k: 'h', st: 'mayor', n: 15, x: 404, y: 140, w: 34, h: 28 },
      { id: 'h-mayor-2', k: 'h', st: 'mayor', n: 2, x: 30, y: 192, w: 34, h: 28 },
      { id: 'h-mayor-4', k: 'h', st: 'mayor', n: 4, x: 86, y: 192, w: 34, h: 28 },
      { id: 'h-mayor-12', k: 'h', st: 'mayor', n: 12, x: 360, y: 192, w: 34, h: 28 },
      { id: 'h-mayor-14', k: 'h', st: 'mayor', n: 14, x: 414, y: 192, w: 34, h: 28 },
      { id: 'h-sol-5', k: 'h', st: 'sol', n: 5, x: 106, y: 30, w: 34, h: 28 },
      { id: 'h-sol-7', k: 'h', st: 'sol', n: 7, x: 106, y: 84, w: 34, h: 28 },
      { id: 'h-sol-11', k: 'h', st: 'sol', n: 11, x: 106, y: 234, w: 34, h: 28 },
      { id: 'h-luna-6', k: 'h', st: 'luna', n: 6, x: 342, y: 36, w: 34, h: 28 },
      { id: 'h-luna-8', k: 'h', st: 'luna', n: 8, x: 342, y: 88, w: 34, h: 28 },
      { id: 'h-rio-1', k: 'h', st: 'rio', n: 21, x: 398, y: 260, w: 34, h: 28 },
      { id: 'h-rio-3', k: 'h', st: 'rio', n: 23, x: 440, y: 260, w: 34, h: 28 },
      { id: 'h-rio-10', k: 'h', st: 'rio', n: 10, x: 176, y: 318, w: 34, h: 28 },
      { id: 'h-rio-16', k: 'h', st: 'rio', n: 16, x: 236, y: 318, w: 34, h: 28 },
      { id: 'h-rio-18', k: 'h', st: 'rio', n: 18, x: 336, y: 314, w: 34, h: 28 },
      { id: 'h-rio-20', k: 'h', st: 'rio', n: 20, x: 396, y: 314, w: 34, h: 28 }
    ],
    deco: [
      { k: 'river', d: 'M398 0C410 30 440 52 480 66V0Z' },
      { k: 'park', x: 166, y: 196, w: 126, h: 84 },
      { k: 'pond', x: 236, y: 226, w: 40, h: 24 },
      ...[
        [60, 98],
        [244, 98],
        [446, 236],
        [60, 328],
        [194, 236],
        [208, 262]
      ].map(([x, y]) => ({ k: 'tree', x, y }))
    ]
  },
  {
    id: 'ciudad',
    en: 'The town by the sea',
    roads: [
      {
        id: 'real',
        p: [
          [20, 140],
          [140, 140],
          [300, 140],
          [460, 140]
        ],
        lab: [384, 140, 0]
      },
      {
        id: 'est',
        p: [
          [140, 20],
          [140, 140],
          [140, 300]
        ],
        lab: [140, 78, 90]
      },
      {
        id: 'nueva',
        p: [
          [300, 20],
          [300, 140],
          [300, 300]
        ],
        lab: [300, 240, 90]
      },
      {
        id: 'mar',
        p: [
          [20, 300],
          [140, 300],
          [300, 300],
          [460, 300]
        ],
        lab: [384, 300, 0]
      },
      {
        id: 'larga',
        p: [
          [140, 140],
          [300, 300]
        ],
        lab: [214, 214, 45]
      }
    ],
    places: [
      { id: 'base', k: 'base', st: 'mar', x: 176, y: 262, w: 46, h: 30 },
      { id: 'r-it', k: 'r', cu: 'it', st: 'real', x: 154, y: 88, w: 58, h: 44 },
      { id: 'r-cn', k: 'r', cu: 'cn', st: 'nueva', x: 234, y: 28, w: 58, h: 42 },
      { id: 'r-us', k: 'r', cu: 'us', st: 'real', x: 408, y: 88, w: 58, h: 44 },
      { id: 'r-mx', k: 'r', cu: 'mx', st: 'mar', x: 340, y: 248, w: 58, h: 42 },
      { id: 'r-es', k: 'r', cu: 'es', st: 'larga', x: 150, y: 204, w: 54, h: 36, a: 45 },
      { id: 'h-real-3', k: 'h', st: 'real', n: 3, x: 30, y: 100, w: 34, h: 28 },
      { id: 'h-real-9', k: 'h', st: 'real', n: 9, x: 84, y: 100, w: 34, h: 28 },
      { id: 'h-real-15', k: 'h', st: 'real', n: 15, x: 226, y: 102, w: 34, h: 28 },
      { id: 'h-real-21', k: 'h', st: 'real', n: 21, x: 314, y: 102, w: 34, h: 28 },
      { id: 'h-real-27', k: 'h', st: 'real', n: 27, x: 364, y: 102, w: 34, h: 28 },
      { id: 'h-real-4', k: 'h', st: 'real', n: 4, x: 30, y: 152, w: 34, h: 28 },
      { id: 'h-real-18', k: 'h', st: 'real', n: 18, x: 212, y: 152, w: 34, h: 28 },
      { id: 'h-nueva-1', k: 'h', st: 'nueva', n: 11, x: 256, y: 196, w: 34, h: 28 },
      { id: 'h-nueva-2', k: 'h', st: 'nueva', n: 2, x: 312, y: 30, w: 34, h: 28 },
      { id: 'h-nueva-6', k: 'h', st: 'nueva', n: 6, x: 312, y: 66, w: 34, h: 28 },
      { id: 'h-nueva-24', k: 'h', st: 'nueva', n: 24, x: 312, y: 186, w: 34, h: 28 },
      { id: 'h-est-7', k: 'h', st: 'est', n: 7, x: 94, y: 166, w: 34, h: 28 },
      { id: 'h-est-13', k: 'h', st: 'est', n: 13, x: 94, y: 212, w: 34, h: 28 },
      { id: 'h-mar-5', k: 'h', st: 'mar', n: 5, x: 30, y: 258, w: 34, h: 28 },
      { id: 'h-mar-17', k: 'h', st: 'mar', n: 17, x: 84, y: 258, w: 34, h: 28 },
      { id: 'h-mar-29', k: 'h', st: 'mar', n: 29, x: 410, y: 256, w: 34, h: 28 }
    ],
    deco: [
      { k: 'beach', x: 0, y: 312, w: 480, h: 48 },
      { k: 'sea', d: 'M0 340C60 332 120 346 180 338S300 330 360 340 450 334 480 338V360H0Z' },
      { k: 'station', x: 28, y: 24, w: 96, h: 56 },
      ...[
        [46, 216],
        [190, 40],
        [380, 208],
        [440, 210],
        [170, 172]
      ].map(([x, y]) => ({ k: 'tree', x, y }))
    ]
  }
];

// the cuisines: each restaurant shows its country's flag (drawn in games/delivery-art.js)
const DLV_CU = ['it', 'mx', 'cn', 'es', 'us'];

// ---------- the language's part: street names, restaurants, menus and the order frames ----------
// A dish: w = the word (exact "w" in a pack; its card counts and gives the picture), s = how one is ordered,
// p = more than one (without the number; null = only one at a time), es/ep = the English.
const DLV_LANG = {
  es: {
    streets: {
      mayor: 'Mayor',
      sol: 'del Sol',
      luna: 'de la Luna',
      rio: 'del Río',
      real: 'Real',
      est: 'de la Estación',
      nueva: 'Nueva',
      mar: 'del Mar',
      larga: 'Larga'
    },
    // how a street is written on its sign and in an order: "calle Mayor"
    street: n => 'calle ' + n,
    num: ['', 'uno', 'dos', 'tres'], // how many of a dish (2 and 3 are words of the Numbers pack)
    cu: {
      it: ['italiano', 'Italian'],
      mx: ['mexicano', 'Mexican'],
      cn: ['chino', 'Chinese'],
      es: ['español', 'Spanish'],
      us: ['americano', 'American']
    },
    menu: {
      it: [
        { w: 'la pizza', s: 'una pizza', p: 'pizzas', es: 'a pizza', ep: 'pizzas' },
        {
          w: 'la pasta',
          s: 'un plato de pasta',
          p: 'platos de pasta',
          es: 'a plate of pasta',
          ep: 'plates of pasta'
        },
        { w: 'la ensalada', s: 'una ensalada', p: 'ensaladas', es: 'a salad', ep: 'salads' },
        { w: 'el helado', s: 'un helado', p: 'helados', es: 'an ice cream', ep: 'ice creams' }
      ],
      mx: [
        { w: 'el taco', s: 'un taco', p: 'tacos', es: 'a taco', ep: 'tacos' },
        { w: 'el burrito', s: 'un burrito', p: 'burritos', es: 'a burrito', ep: 'burritos' },
        { w: 'el refresco', s: 'un refresco', p: 'refrescos', es: 'a fizzy drink', ep: 'fizzy drinks' },
        { w: 'el flan', s: 'un flan', p: 'flanes', es: 'a crème caramel', ep: 'crème caramels' }
      ],
      cn: [
        { w: 'el arroz', s: 'un arroz', p: 'arroces', es: 'a rice dish', ep: 'rice dishes' },
        { w: 'la sopa', s: 'una sopa', p: 'sopas', es: 'a soup', ep: 'soups' },
        {
          w: 'el pollo',
          s: 'un plato de pollo',
          p: 'platos de pollo',
          es: 'a chicken dish',
          ep: 'chicken dishes'
        },
        {
          w: 'la gamba',
          s: 'una ración de gambas',
          p: 'raciones de gambas',
          es: 'a portion of prawns',
          ep: 'portions of prawns'
        }
      ],
      es: [
        { w: 'la paella', s: 'una paella', p: 'paellas', es: 'a paella', ep: 'paellas' },
        {
          w: 'la tortilla',
          s: 'una tortilla',
          p: 'tortillas',
          es: 'a Spanish omelette',
          ep: 'Spanish omelettes'
        },
        { w: 'el bocadillo', s: 'un bocadillo', p: 'bocadillos', es: 'a sandwich', ep: 'sandwiches' },
        {
          w: 'la tarta de manzana',
          s: 'una tarta de manzana',
          p: 'tartas de manzana',
          es: 'an apple pie',
          ep: 'apple pies'
        }
      ],
      us: [
        { w: 'la hamburguesa', s: 'una hamburguesa', p: 'hamburguesas', es: 'a hamburger', ep: 'hamburgers' },
        {
          w: 'las patatas fritas',
          s: 'una ración de patatas fritas',
          p: 'raciones de patatas fritas',
          es: 'a portion of chips',
          ep: 'portions of chips'
        },
        { w: 'el refresco', s: 'un refresco', p: 'refrescos', es: 'a fizzy drink', ep: 'fizzy drinks' },
        { w: 'el gofre', s: 'un gofre', p: 'gofres', es: 'a waffle', ep: 'waffles' }
      ]
    },
    and: ' y ',
    // the order frames: {I} the food, {C} the cuisine, {S} the street ("calle Mayor"), {N} the house number in words;
    // the English: {i}, {c}, {s}, {n} (the number in digits)
    frames: [
      [
        'Hola, quiero {I} del restaurante {C}. Vivo en la {S}, número {N}.',
        'Hi, I’d like {i} from the {c} restaurant. I live at {s}, number {n}.'
      ],
      [
        'Buenas tardes. ¿Me traes {I} del restaurante {C}? Estoy en la {S}, número {N}.',
        'Good afternoon. Can you bring me {i} from the {c} restaurant? I’m at {s}, number {n}.'
      ],
      [
        'Un pedido del restaurante {C}: {I}. Es para la {S}, número {N}.',
        'An order from the {c} restaurant: {i}. It’s for {s}, number {n}.'
      ],
      [
        'Quería {I} del restaurante {C}, por favor. Mi dirección es {S}, número {N}.',
        'I’d like {i} from the {c} restaurant, please. My address is {s}, number {n}.'
      ],
      [
        '¡Tengo hambre! Tráeme {I} del restaurante {C}, por favor. Vivo en la {S}, número {N}.',
        'I’m hungry! Bring me {i} from the {c} restaurant, please. I live at {s}, number {n}.'
      ],
      [
        'Vivo en la {S}, número {N}. Quiero pedir {I} del restaurante {C}.',
        'I live at {s}, number {n}. I’d like to order {i} from the {c} restaurant.'
      ]
    ],
    // words that count when they come up (exact "w"): the street word
    words: ['la calle']
  }
};
const dvL = () => DLV_LANG[LANG.code] || null;
