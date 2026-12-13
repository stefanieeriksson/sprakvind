// games/delivery-maps.js: Delivery's maps (roads, buildings, house numbers) (each language's order material is in its language file, "delivery").
//
// A map is drawn in a 480 × 360 box. Roads are polylines; where two roads cross they share the exact point, so the
// route finder (games/delivery.js) can turn there. A place is a rectangle (x, y, w, h; optional a = turned by a degrees
// around its centre) on one street (st): the car stops on that street, at the point nearest the place's centre.
// Kinds: h = a house (n = its number), r = a restaurant (cu = its cuisine), s = a shop (shop = the Market shop id it
// is like; its sign shows one of that shop's drawings), hosp = the hospital (the ambulance drives there; not tapped), sch = a school (type: colegio = primary school,
// musica = music school, piscina = swimming pool), stop = a bus stop (one per street it is on),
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
      { id: 'sch-colegio', k: 'sch', type: 'colegio', st: 'sol', x: 164, y: 80, w: 50, h: 36 },
      { id: 'sch-musica', k: 'sch', type: 'musica', st: 'luna', x: 264, y: 80, w: 50, h: 36 },
      { id: 'sch-piscina', k: 'sch', type: 'piscina', st: 'rio', x: 74, y: 304, w: 50, h: 36 },
      { id: 'stop-mayor', k: 'stop', st: 'mayor', x: 442, y: 150, w: 16, h: 16 },
      { id: 'stop-rio', k: 'stop', st: 'rio', x: 374, y: 314, w: 16, h: 16 },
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
      { id: 'sch-colegio', k: 'sch', type: 'colegio', st: 'real', x: 28, y: 94, w: 50, h: 34 },
      { id: 'sch-musica', k: 'sch', type: 'musica', st: 'nueva', x: 312, y: 26, w: 50, h: 34 },
      { id: 'sch-piscina', k: 'sch', type: 'piscina', st: 'mar', x: 28, y: 254, w: 50, h: 34 },
      { id: 'stop-est', k: 'stop', st: 'est', x: 154, y: 60, w: 16, h: 16 },
      { id: 'stop-real', k: 'stop', st: 'real', x: 458, y: 154, w: 16, h: 16 },
      { id: 'hosp', k: 'hosp', st: 'real', x: 392, y: 164, w: 62, h: 46 },
      { id: 'r-it', k: 'r', cu: 'it', st: 'real', x: 154, y: 88, w: 58, h: 44 },
      { id: 'r-cn', k: 'r', cu: 'cn', st: 'nueva', x: 234, y: 28, w: 58, h: 42 },
      { id: 'r-us', k: 'r', cu: 'us', st: 'real', x: 408, y: 88, w: 58, h: 44 },
      { id: 'r-mx', k: 'r', cu: 'mx', st: 'mar', x: 340, y: 248, w: 58, h: 42 },
      { id: 'r-es', k: 'r', cu: 'es', st: 'larga', x: 150, y: 204, w: 54, h: 36, a: 45 },
      { id: 'h-real-9', k: 'h', st: 'real', n: 9, x: 84, y: 100, w: 34, h: 28 },
      { id: 's-farmacia', k: 's', shop: 'farmacia', st: 'real', x: 218, y: 88, w: 58, h: 40 },
      { id: 'h-real-21', k: 'h', st: 'real', n: 21, x: 314, y: 102, w: 34, h: 28 },
      { id: 'h-real-27', k: 'h', st: 'real', n: 27, x: 364, y: 102, w: 34, h: 28 },
      { id: 'h-real-4', k: 'h', st: 'real', n: 4, x: 30, y: 152, w: 34, h: 28 },
      { id: 'h-real-18', k: 'h', st: 'real', n: 18, x: 212, y: 152, w: 34, h: 28 },
      { id: 'h-nueva-1', k: 'h', st: 'nueva', n: 11, x: 256, y: 196, w: 34, h: 28 },
      { id: 'h-nueva-6', k: 'h', st: 'nueva', n: 6, x: 312, y: 66, w: 34, h: 28 },
      { id: 's-ciudad', k: 's', shop: 'ciudad', st: 'nueva', x: 312, y: 178, w: 58, h: 40 },
      { id: 's-ropa', k: 's', shop: 'ropa', st: 'est', x: 72, y: 166, w: 58, h: 40 },
      { id: 'h-est-13', k: 'h', st: 'est', n: 13, x: 94, y: 220, w: 34, h: 28 },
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
  },
  {
    id: 'campo',
    en: 'The countryside',
    roads: [
      {
        id: 'campo',
        p: [
          [20, 90],
          [120, 90],
          [200, 120],
          [300, 120],
          [380, 90],
          [460, 90]
        ],
        lab: [250, 120, 0]
      },
      {
        id: 'iglesia',
        p: [
          [200, 120],
          [200, 240],
          [200, 340]
        ],
        lab: [200, 300, 90]
      },
      {
        id: 'fuente',
        p: [
          [20, 240],
          [200, 240],
          [320, 240],
          [460, 240]
        ],
        lab: [100, 240, 0]
      },
      {
        id: 'molino',
        p: [
          [380, 90],
          [350, 165],
          [320, 240],
          [320, 340]
        ],
        lab: [320, 300, 90]
      }
    ],
    places: [
      { id: 'base', k: 'base', st: 'fuente', x: 40, y: 192, w: 54, h: 34 },
      { id: 'sch-colegio', k: 'sch', type: 'colegio', st: 'campo', x: 214, y: 134, w: 48, h: 34 },
      { id: 'sch-musica', k: 'sch', type: 'musica', st: 'iglesia', x: 136, y: 150, w: 48, h: 34 },
      { id: 'sch-piscina', k: 'sch', type: 'piscina', st: 'fuente', x: 4, y: 254, w: 50, h: 36 },
      { id: 'stop-fuente', k: 'stop', st: 'fuente', x: 444, y: 210, w: 16, h: 16 },
      { id: 'stop-molino', k: 'stop', st: 'molino', x: 380, y: 124, w: 16, h: 16 },
      { id: 'hosp', k: 'hosp', st: 'fuente', x: 128, y: 252, w: 58, h: 46 },
      { id: 'r-it', k: 'r', cu: 'it', st: 'campo', x: 30, y: 104, w: 58, h: 42 },
      { id: 'r-cn', k: 'r', cu: 'cn', st: 'campo', x: 312, y: 30, w: 58, h: 42 },
      { id: 'r-mx', k: 'r', cu: 'mx', st: 'campo', x: 400, y: 104, w: 58, h: 42 },
      { id: 'r-es', k: 'r', cu: 'es', st: 'fuente', x: 340, y: 252, w: 58, h: 42 },
      { id: 's-fruta', k: 's', shop: 'fruta', st: 'campo', x: 202, y: 60, w: 54, h: 40 },
      { id: 's-ropa', k: 's', shop: 'ropa', st: 'iglesia', x: 214, y: 176, w: 58, h: 40 },
      { id: 's-farmacia', k: 's', shop: 'farmacia', st: 'fuente', x: 382, y: 186, w: 58, h: 40 },
      { id: 'h-campo-1', k: 'h', st: 'campo', n: 1, x: 24, y: 48, w: 34, h: 28 },
      { id: 'h-campo-3', k: 'h', st: 'campo', n: 3, x: 74, y: 48, w: 34, h: 28 },
      { id: 'h-campo-9', k: 'h', st: 'campo', n: 9, x: 262, y: 78, w: 34, h: 28 },
      { id: 'h-campo-12', k: 'h', st: 'campo', n: 12, x: 270, y: 134, w: 34, h: 28 },
      { id: 'h-campo-15', k: 'h', st: 'campo', n: 15, x: 392, y: 48, w: 34, h: 28 },
      { id: 'h-campo-17', k: 'h', st: 'campo', n: 17, x: 436, y: 48, w: 34, h: 28 },
      { id: 'h-iglesia-7', k: 'h', st: 'iglesia', n: 7, x: 154, y: 196, w: 34, h: 28 },
      { id: 'h-fuente-2', k: 'h', st: 'fuente', n: 2, x: 74, y: 254, w: 34, h: 28 },
      { id: 'h-fuente-4', k: 'h', st: 'fuente', n: 4, x: 214, y: 254, w: 34, h: 28 },
      { id: 'h-fuente-6', k: 'h', st: 'fuente', n: 6, x: 262, y: 254, w: 34, h: 28 },
      { id: 'h-fuente-8', k: 'h', st: 'fuente', n: 8, x: 412, y: 254, w: 34, h: 28 }
    ],
    deco: [
      { k: 'field', x: 20, y: 152, w: 104, h: 34 },
      { k: 'field', x: 20, y: 306, w: 168, h: 46 },
      { k: 'field', x: 336, y: 304, w: 136, h: 48 },
      { k: 'pond', x: 236, y: 300, w: 60, h: 34 },
      ...[
        [120, 52],
        [176, 60],
        [300, 200],
        [456, 140],
        [150, 322],
        [222, 336],
        [362, 140]
      ].map(([x, y]) => ({ k: 'tree', x, y }))
    ]
  },
  {
    id: 'casco',
    en: 'The old town',
    roads: [
      {
        id: 'castillo',
        p: [
          [20, 130],
          [60, 130],
          [180, 130]
        ],
        lab: [110, 130, 0]
      },
      {
        id: 'rosas',
        p: [
          [300, 130],
          [460, 130]
        ],
        lab: [400, 130, 0]
      },
      {
        id: 'torre',
        p: [
          [240, 20],
          [240, 130]
        ],
        lab: [240, 52, 90]
      },
      {
        id: 'cate',
        p: [
          [180, 130],
          [240, 130],
          [300, 130],
          [300, 230],
          [240, 230],
          [180, 230],
          [180, 130]
        ],
        lab: [300, 180, 90]
      },
      {
        id: 'olivo',
        p: [
          [240, 230],
          [240, 300],
          [240, 340]
        ],
        lab: [240, 268, 90]
      },
      {
        id: 'muralla',
        p: [
          [60, 130],
          [60, 300],
          [240, 300]
        ],
        lab: [60, 236, 90]
      },
      {
        id: 'jardin',
        p: [
          [240, 300],
          [460, 300]
        ],
        lab: [410, 300, 0]
      }
    ],
    places: [
      { id: 'base', k: 'base', st: 'muralla', x: 80, y: 200, w: 54, h: 34 },
      { id: 'sch-colegio', k: 'sch', type: 'colegio', st: 'torre', x: 174, y: 4, w: 50, h: 36 },
      { id: 'sch-musica', k: 'sch', type: 'musica', st: 'cate', x: 158, y: 244, w: 50, h: 36 },
      { id: 'sch-piscina', k: 'sch', type: 'piscina', st: 'muralla', x: 4, y: 312, w: 50, h: 36 },
      { id: 'stop-jardin', k: 'stop', st: 'jardin', x: 366, y: 270, w: 16, h: 16 },
      { id: 'stop-castillo', k: 'stop', st: 'castillo', x: 4, y: 144, w: 16, h: 16 },
      { id: 'hosp', k: 'hosp', st: 'muralla', x: 76, y: 144, w: 62, h: 46 },
      { id: 'r-it', k: 'r', cu: 'it', st: 'castillo', x: 166, y: 72, w: 56, h: 42 },
      { id: 'r-mx', k: 'r', cu: 'mx', st: 'rosas', x: 316, y: 142, w: 58, h: 42 },
      { id: 'r-es', k: 'r', cu: 'es', st: 'cate', x: 316, y: 194, w: 56, h: 40 },
      { id: 'r-cn', k: 'r', cu: 'cn', st: 'muralla', x: 168, y: 312, w: 54, h: 40 },
      { id: 's-ciudad', k: 's', shop: 'ciudad', st: 'torre', x: 256, y: 72, w: 58, h: 40 },
      { id: 's-toys', k: 's', shop: 'toys', st: 'jardin', x: 360, y: 312, w: 58, h: 40 },
      { id: 's-farmacia', k: 's', shop: 'farmacia', st: 'muralla', x: 96, y: 250, w: 58, h: 36 },
      { id: 'h-castillo-3', k: 'h', st: 'castillo', n: 3, x: 24, y: 88, w: 34, h: 28 },
      { id: 'h-castillo-7', k: 'h', st: 'castillo', n: 7, x: 74, y: 88, w: 34, h: 28 },
      { id: 'h-castillo-9', k: 'h', st: 'castillo', n: 9, x: 122, y: 88, w: 34, h: 28 },
      { id: 'h-rosas-1', k: 'h', st: 'rosas', n: 1, x: 330, y: 88, w: 34, h: 28 },
      { id: 'h-rosas-3', k: 'h', st: 'rosas', n: 3, x: 380, y: 88, w: 34, h: 28 },
      { id: 'h-rosas-5', k: 'h', st: 'rosas', n: 5, x: 430, y: 88, w: 34, h: 28 },
      { id: 'h-rosas-2', k: 'h', st: 'rosas', n: 2, x: 390, y: 144, w: 34, h: 28 },
      { id: 'h-rosas-4', k: 'h', st: 'rosas', n: 4, x: 436, y: 144, w: 34, h: 28 },
      { id: 'h-jardin-1', k: 'h', st: 'jardin', n: 1, x: 256, y: 256, w: 34, h: 28 },
      { id: 'h-jardin-3', k: 'h', st: 'jardin', n: 3, x: 306, y: 256, w: 34, h: 28 },
      { id: 'h-jardin-2', k: 'h', st: 'jardin', n: 2, x: 262, y: 312, w: 34, h: 28 },
      { id: 'h-jardin-4', k: 'h', st: 'jardin', n: 4, x: 310, y: 312, w: 34, h: 28 },
      { id: 'h-jardin-6', k: 'h', st: 'jardin', n: 6, x: 428, y: 312, w: 34, h: 28 },
      { id: 'h-muralla-2', k: 'h', st: 'muralla', n: 12, x: 76, y: 312, w: 34, h: 28 },
      { id: 'h-muralla-4', k: 'h', st: 'muralla', n: 14, x: 124, y: 312, w: 34, h: 28 }
    ],
    deco: [
      { k: 'square', x: 194, y: 144, w: 92, h: 72 },
      { k: 'park', x: 392, y: 186, w: 76, h: 96 },
      ...[
        [40, 180],
        [30, 270],
        [150, 196],
        [352, 268],
        [412, 214],
        [446, 250]
      ].map(([x, y]) => ({ k: 'tree', x, y }))
    ]
  },
  {
    id: 'lago',
    en: 'By the lake',
    roads: [
      {
        id: 'lago',
        p: [
          [120, 90],
          [240, 90],
          [360, 90],
          [360, 170],
          [360, 250],
          [240, 250],
          [120, 250],
          [120, 170],
          [120, 90]
        ],
        lab: [300, 90, 0]
      },
      {
        id: 'norte',
        p: [
          [240, 20],
          [240, 90]
        ],
        lab: [240, 50, 90]
      },
      {
        id: 'oeste',
        p: [
          [20, 170],
          [120, 170]
        ],
        lab: [66, 170, 0]
      },
      {
        id: 'este',
        p: [
          [360, 170],
          [460, 170]
        ],
        lab: [414, 170, 0]
      },
      {
        id: 'sur',
        p: [
          [240, 250],
          [240, 305]
        ],
        lab: [240, 278, 90]
      },
      {
        id: 'pinos',
        p: [
          [20, 305],
          [240, 305],
          [460, 305]
        ],
        lab: [150, 305, 0]
      }
    ],
    places: [
      { id: 'base', k: 'base', st: 'pinos', x: 30, y: 258, w: 54, h: 32 },
      { id: 'sch-colegio', k: 'sch', type: 'colegio', st: 'lago', x: 54, y: 80, w: 50, h: 36 },
      { id: 'sch-musica', k: 'sch', type: 'musica', st: 'lago', x: 374, y: 216, w: 50, h: 36 },
      { id: 'sch-piscina', k: 'sch', type: 'piscina', st: 'pinos', x: 194, y: 318, w: 50, h: 36 },
      { id: 'stop-este', k: 'stop', st: 'este', x: 438, y: 140, w: 16, h: 16 },
      { id: 'stop-pinos', k: 'stop', st: 'pinos', x: 4, y: 274, w: 16, h: 16 },
      { id: 'hosp', k: 'hosp', st: 'oeste', x: 24, y: 184, w: 62, h: 44 },
      { id: 'r-us', k: 'r', cu: 'us', st: 'lago', x: 150, y: 34, w: 58, h: 42 },
      { id: 'r-it', k: 'r', cu: 'it', st: 'este', x: 376, y: 116, w: 58, h: 42 },
      { id: 'r-es', k: 'r', cu: 'es', st: 'lago', x: 284, y: 105, w: 56, h: 34 },
      { id: 'r-cn', k: 'r', cu: 'cn', st: 'pinos', x: 380, y: 318, w: 58, h: 40 },
      { id: 's-fruta', k: 's', shop: 'fruta', st: 'norte', x: 256, y: 36, w: 58, h: 42 },
      { id: 's-ropa', k: 's', shop: 'ropa', st: 'pinos', x: 40, y: 318, w: 58, h: 40 },
      { id: 's-toys', k: 's', shop: 'toys', st: 'pinos', x: 262, y: 318, w: 58, h: 40 },
      { id: 'h-lago-1', k: 'h', st: 'lago', n: 1, x: 40, y: 48, w: 34, h: 28 },
      { id: 'h-lago-3', k: 'h', st: 'lago', n: 3, x: 86, y: 48, w: 34, h: 28 },
      { id: 'h-lago-5', k: 'h', st: 'lago', n: 5, x: 330, y: 48, w: 34, h: 28 },
      { id: 'h-lago-7', k: 'h', st: 'lago', n: 7, x: 380, y: 48, w: 34, h: 28 },
      { id: 'h-oeste-1', k: 'h', st: 'oeste', n: 11, x: 24, y: 124, w: 34, h: 28 },
      { id: 'h-oeste-3', k: 'h', st: 'oeste', n: 13, x: 72, y: 124, w: 34, h: 28 },
      { id: 'h-este-2', k: 'h', st: 'este', n: 2, x: 380, y: 184, w: 34, h: 28 },
      { id: 'h-este-4', k: 'h', st: 'este', n: 4, x: 426, y: 184, w: 34, h: 28 },
      { id: 'h-sur-1', k: 'h', st: 'sur', n: 21, x: 190, y: 264, w: 34, h: 28 },
      { id: 'h-sur-3', k: 'h', st: 'sur', n: 23, x: 256, y: 262, w: 34, h: 28 },
      { id: 'h-pinos-2', k: 'h', st: 'pinos', n: 2, x: 110, y: 320, w: 34, h: 28 },
      { id: 'h-pinos-4', k: 'h', st: 'pinos', n: 4, x: 156, y: 320, w: 34, h: 28 },
      { id: 'h-pinos-6', k: 'h', st: 'pinos', n: 6, x: 334, y: 320, w: 34, h: 28 },
      { id: 'h-lago-12', k: 'h', st: 'lago', n: 12, x: 140, y: 262, w: 34, h: 28 }
    ],
    deco: [
      { k: 'pond', x: 170, y: 125, w: 140, h: 90 },
      ...[
        [150, 112],
        [150, 226],
        [334, 226],
        [440, 120],
        [96, 282],
        [306, 288],
        [456, 276]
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
