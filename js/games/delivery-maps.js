// games/delivery-maps.js: Delivery's maps (roads, buildings, house numbers) and each language's order material (Spanish only for now).
//
// A map is drawn in a 480 × 360 box. Roads are polylines; where two roads cross they share the exact point, so the
// route finder (games/delivery.js) can turn there. A place is a rectangle (x, y, w, h; optional a = turned by a degrees
// around its centre) on one street (st): the car stops on that street, at the point nearest the place's centre.
// Kinds: h = a house (n = its number), r = a restaurant (cu = its cuisine), s = a shop (shop = the Market shop id it
// is like; its sign shows one of that shop's drawings), hosp = the hospital (the ambulance drives there; not tapped),
// base = where the car starts. One fixed town per map: every
// building stays what it is in every job, and each job uses the buildings it needs (docs/delivery.md).
// Houses: odd numbers on the north and west sides, even on the south and east, as in a real town.
// deco: things that are only drawn (park, river, beach, sea, station, trees).
// Street names are not words of a pack: they live in the language file ("delivery" → streets), keyed by road id.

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
      { id: 'hosp', k: 'hosp', st: 'luna', x: 246, y: 204, w: 58, h: 46 },
      { id: 'r-it', k: 'r', cu: 'it', st: 'mayor', x: 170, y: 124, w: 58, h: 44 },
      { id: 'r-cn', k: 'r', cu: 'cn', st: 'sol', x: 164, y: 34, w: 58, h: 42 },
      { id: 'r-mx', k: 'r', cu: 'mx', st: 'luna', x: 260, y: 34, w: 58, h: 42 },
      { id: 'r-es', k: 'r', cu: 'es', st: 'luna', x: 330, y: 226, w: 58, h: 42 },
      { id: 's-toys', k: 's', shop: 'toys', st: 'mayor', x: 28, y: 126, w: 58, h: 42 },
      { id: 'h-mayor-3', k: 'h', st: 'mayor', n: 3, x: 94, y: 140, w: 34, h: 28 },
      { id: 'h-mayor-9', k: 'h', st: 'mayor', n: 9, x: 248, y: 140, w: 34, h: 28 },
      { id: 'h-mayor-13', k: 'h', st: 'mayor', n: 13, x: 350, y: 140, w: 34, h: 28 },
      { id: 'h-mayor-15', k: 'h', st: 'mayor', n: 15, x: 404, y: 140, w: 34, h: 28 },
      { id: 'h-mayor-2', k: 'h', st: 'mayor', n: 2, x: 30, y: 192, w: 34, h: 28 },
      { id: 'h-mayor-4', k: 'h', st: 'mayor', n: 4, x: 86, y: 192, w: 34, h: 28 },
      { id: 'h-mayor-14', k: 'h', st: 'mayor', n: 14, x: 354, y: 192, w: 34, h: 28 },
      { id: 's-fruta', k: 's', shop: 'fruta', st: 'mayor', x: 400, y: 192, w: 58, h: 40 },
      { id: 'h-sol-5', k: 'h', st: 'sol', n: 5, x: 106, y: 30, w: 34, h: 28 },
      { id: 's-ciudad', k: 's', shop: 'ciudad', st: 'sol', x: 78, y: 74, w: 58, h: 40 },
      { id: 'h-sol-11', k: 'h', st: 'sol', n: 11, x: 106, y: 234, w: 34, h: 28 },
      { id: 'h-luna-6', k: 'h', st: 'luna', n: 6, x: 342, y: 36, w: 34, h: 28 },
      { id: 'h-luna-8', k: 'h', st: 'luna', n: 8, x: 342, y: 88, w: 34, h: 28 },
      { id: 'h-rio-1', k: 'h', st: 'rio', n: 21, x: 398, y: 260, w: 34, h: 28 },
      { id: 'h-rio-3', k: 'h', st: 'rio', n: 23, x: 440, y: 260, w: 34, h: 28 },
      { id: 'h-rio-10', k: 'h', st: 'rio', n: 10, x: 176, y: 318, w: 34, h: 28 },
      { id: 's-ropa', k: 's', shop: 'ropa', st: 'rio', x: 226, y: 316, w: 58, h: 40 },
      { id: 'h-rio-18', k: 'h', st: 'rio', n: 18, x: 336, y: 314, w: 34, h: 28 },
      { id: 'h-rio-20', k: 'h', st: 'rio', n: 20, x: 396, y: 314, w: 34, h: 28 }
    ],
    deco: [
      { k: 'river', d: 'M398 0C410 30 440 52 480 66V0Z' },
      { k: 'park', x: 166, y: 196, w: 72, h: 84 },
      { k: 'pond', x: 182, y: 212, w: 40, h: 22 },
      ...[
        [50, 110],
        [244, 98],
        [60, 328],
        [182, 256],
        [220, 264]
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
      { id: 'hosp', k: 'hosp', st: 'real', x: 392, y: 164, w: 62, h: 46 },
      { id: 'r-it', k: 'r', cu: 'it', st: 'real', x: 154, y: 88, w: 58, h: 44 },
      { id: 'r-cn', k: 'r', cu: 'cn', st: 'nueva', x: 234, y: 28, w: 58, h: 42 },
      { id: 'r-us', k: 'r', cu: 'us', st: 'real', x: 408, y: 88, w: 58, h: 44 },
      { id: 'r-mx', k: 'r', cu: 'mx', st: 'mar', x: 340, y: 248, w: 58, h: 42 },
      { id: 'r-es', k: 'r', cu: 'es', st: 'larga', x: 150, y: 204, w: 54, h: 36, a: 45 },
      { id: 'h-real-3', k: 'h', st: 'real', n: 3, x: 30, y: 100, w: 34, h: 28 },
      { id: 'h-real-9', k: 'h', st: 'real', n: 9, x: 84, y: 100, w: 34, h: 28 },
      { id: 's-farmacia', k: 's', shop: 'farmacia', st: 'real', x: 218, y: 88, w: 58, h: 40 },
      { id: 'h-real-21', k: 'h', st: 'real', n: 21, x: 314, y: 102, w: 34, h: 28 },
      { id: 'h-real-27', k: 'h', st: 'real', n: 27, x: 364, y: 102, w: 34, h: 28 },
      { id: 'h-real-4', k: 'h', st: 'real', n: 4, x: 30, y: 152, w: 34, h: 28 },
      { id: 'h-real-18', k: 'h', st: 'real', n: 18, x: 212, y: 152, w: 34, h: 28 },
      { id: 'h-nueva-1', k: 'h', st: 'nueva', n: 11, x: 256, y: 196, w: 34, h: 28 },
      { id: 'h-nueva-2', k: 'h', st: 'nueva', n: 2, x: 312, y: 30, w: 34, h: 28 },
      { id: 'h-nueva-6', k: 'h', st: 'nueva', n: 6, x: 312, y: 66, w: 34, h: 28 },
      { id: 's-ciudad', k: 's', shop: 'ciudad', st: 'nueva', x: 312, y: 178, w: 58, h: 40 },
      { id: 's-ropa', k: 's', shop: 'ropa', st: 'est', x: 72, y: 166, w: 58, h: 40 },
      { id: 'h-est-13', k: 'h', st: 'est', n: 13, x: 94, y: 220, w: 34, h: 28 },
      { id: 'h-mar-5', k: 'h', st: 'mar', n: 5, x: 30, y: 258, w: 34, h: 28 },
      { id: 'h-mar-17', k: 'h', st: 'mar', n: 17, x: 84, y: 258, w: 34, h: 28 },
      { id: 's-fruta', k: 's', shop: 'fruta', st: 'mar', x: 406, y: 248, w: 58, h: 42 }
    ],
    deco: [
      { k: 'beach', x: 0, y: 312, w: 480, h: 48 },
      { k: 'sea', d: 'M0 340C60 332 120 346 180 338S300 330 360 340 450 334 480 338V360H0Z' },
      { k: 'station', x: 28, y: 24, w: 96, h: 56 },
      ...[
        [46, 222],
        [190, 40],
        [382, 232]
      ].map(([x, y]) => ({ k: 'tree', x, y }))
    ]
  }
];

// the cuisines: each restaurant shows its country's flag (drawn in games/delivery-art.js)
const DLV_CU = ['it', 'mx', 'cn', 'es', 'us'];

// ---------- the language's part ----------
// Street names, restaurants, menus, shops, goods and the order frames are in the language file, under "delivery"
// (languages/es/language.json is the example; the format is in docs/delivery.md, "The language part").
const dvL = () => (PACK && PACK.delivery && PACK.delivery.frames ? PACK.delivery : null);
// a street as it is written on its sign and in an order ("calle Mayor")
const dvStreet = (L, id) => L.street.replace('{n}', L.streets[id]);
// a name (cuisine or shop) is [form, English] or [{form name: form, …}, English]: its form for {C} / {C:name}
const dvForm = (x, k) => (typeof x === 'string' ? x : x[k] || x[Object.keys(x)[0]]);
const dvFill = (t, nm) => t.replace(/\{C(?::(\w+))?\}/g, (m, k) => dvForm(nm, k));
