// ui/plants.js: Four other ways to draw the garden's plants, to choose from (the switch at the top right of the Garden).

// species: a real plant per pack; strange: a made-up jungle; blooms: one big flower from above;
// grow: the same flowers, small at first and bigger with every box. orig: ui/art.js.
// All are drawn in a 100 x 116 box, scaled to the 60 x 70 one that every plant picture uses.
// Stages: shaky = sprout, getting = young, solid = in flower; w = wilting (paler, hanging).
const PLANT_STYLES = [
  ['orig', 'Original'],
  ['species', 'Real plants'],
  ['strange', 'Strange plants'],
  ['blooms', 'Big blooms'],
  ['grow', 'Growing blooms']
];
const PLANT_KEY = 'sprakvind-plants'; // this device only
let plantPick = null;
function plantStyle() {
  if (plantPick === null)
    try {
      plantPick = localStorage.getItem(PLANT_KEY) || '';
    } catch (e) {
      plantPick = '';
    }
  return (PLANT_STYLES.find(x => x[0] === plantPick) || PLANT_STYLES[0])[0];
}
function setPlantStyle(v) {
  plantPick = v;
  try {
    localStorage.setItem(PLANT_KEY, v);
  } catch (e) {}
}

// ---------- the tools ----------
const pAt = (x, y, r, s, d) =>
  `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(r)}) scale(${s})">${d}</g>`;
const pRing = (n, d, off = 0) =>
  Array.from({ length: n }, (_, i) => `<g transform="rotate(${f1((360 * i) / n + off)})">${d}</g>`).join('');
const pP = (d, fill, more = '') => `<path d="${d}" fill="${fill}"${more}/>`;
const pC = (x, y, r, fill, more = '') =>
  `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${fill}"${more}/>`;
const pE = (x, y, rx, ry, fill, more = '') =>
  `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${fill}"${more}/>`;
const pL = (d, col, wd, more = '') =>
  `<path d="${d}" fill="none" stroke="${col}" stroke-width="${wd}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
// the colours of one plant: a wilting one is paler and a bit brown
const pCol = w => (h, s, l) =>
  w
    ? `hsl(${Math.round((h + 720) % 360)} ${Math.round(s * 0.55)}% ${Math.round(l * 0.8 + 13)}%)`
    : `hsl(${Math.round((h + 720) % 360)} ${s}% ${l}%)`;
const pSoil =
  '<ellipse cx="50" cy="107" rx="35" ry="7.5" fill="#4f301c"/><ellipse cx="50" cy="104.5" rx="29" ry="4.8" fill="#85563a"/><g fill="#a87650"><circle cx="34" cy="105" r="1.6"/><circle cx="64" cy="106" r="1.9"/><circle cx="44" cy="107" r="1.2"/></g>';
const pDrop =
  '<path d="M88 10c4 6 6.5 9 6.5 12.5a6.500 6.5 0 0 1-13 0C81.500 19 84 16 88 10z" fill="#4f9df0"/><path d="M85 23a3.200 3.2 0 0 0 2.6 3" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>';

// ---------- real plants ----------
// the plant of each pack; a pack that isn't here gets one by its id
const PLANT_OF = {
  cafe: 'strawberry',
  fruta: 'strawberry',
  resto: 'lavender',
  ani: 'daisy',
  wild: 'monstera',
  nature: 'poppy',
  num: 'tulip',
  col: 'pansy',
  adj: 'hibiscus',
  adj2: 'thistle',
  adv: 'daffodil',
  adv2: 'bells',
  gente: 'rose',
  ciudad: 'sunflower',
  verb: 'sunflower',
  verb2: 'poppy',
  verb3: 'rose',
  pron: 'daisy',
  opron: 'bells',
  prep: 'cactus',
  link: 'lavender',
  body: 'hibiscus',
  feel: 'pansy',
  ropa: 'tulip',
  casa: 'monstera',
  home: 'daffodil',
  furn: 'cactus',
  tools: 'thistle',
  toys: 'pansy',
  sport: 'sunflower',
  money: 'bells',
  time: 'daisy',
  work: 'thistle',
  travel: 'cactus',
  country: 'hibiscus',
  cosas: 'tulip',
  abstract: 'lavender',
  dwho: 'pansy',
  dact: 'sunflower',
  dptm: 'tulip',
  dplot: 'cactus'
};
// leaves point to the right from their own start
const pLeaf = {
  oval: (a, b) => pP('M0 0C6-12 20-12 30-1C20 11 6 11 0 0Z', a) + pL('M3 0Q15-2 25-1', b, 1.5),
  heart: (a, b) =>
    pP('M0 0C0-17 20-17 33 2C20 17 2 15 0 0Z', a) + pL('M3 0Q16-1 27 2M12 0L17-7M13 1L18 7', b, 1.5),
  saw: (a, b) =>
    pP(
      'M0 0L4-8L8-7L11-11L15-9L20-10L22-6L30 0L22 6L20 10L15 9L11 11L8 7L4 8Z',
      a,
      ` stroke="${a}" stroke-width="2" stroke-linejoin="round"`
    ) + pL('M3 0H24', b, 1.5),
  fern: (a, b) =>
    pL('M0 0H27', b, 2) +
    [5, 11, 17, 23]
      .map(
        x => pAt(x, 0, -55, 1 - x / 60, pE(6, 0, 7, 2.8, a)) + pAt(x, 0, 55, 1 - x / 60, pE(6, 0, 7, 2.8, a))
      )
      .join('') +
    pE(28, 0, 5, 2.6, a),
  spike: (a, b) =>
    pP(
      'M0 0L5-10L9-4L15-12L18-4L25-9L25-3L36 0L25 3L25 9L18 4L15 12L9 4L5 10Z',
      a,
      ` stroke="${a}" stroke-width="1.5" stroke-linejoin="round"`
    ) + pL('M3 0H28', b, 1.5)
};
// flowers seen from the front have their middle at 0,0; those from the side stand on 0,0 (side: true)
const PLANTS = {
  sunflower: {
    leaf: 'heart',
    hue: 44,
    head: c =>
      pRing(14, pP('M0-8C-7-16-6-28 0-34C6-28 7-16 0-8Z', c(34, 92, 47)), 13) +
      pRing(14, pP('M0-8C-6-15-5-25 0-31C5-25 6-15 0-8Z', c(46, 96, 56))) +
      pC(0, 0, 13.5, c(22, 60, 20)) +
      pC(0, 0, 9, c(24, 55, 30)) +
      pRing(9, pC(0, -11, 1.3, c(36, 70, 52))) +
      pRing(6, pC(0, -5.5, 1.3, c(36, 70, 60)))
  },
  poppy: {
    leaf: 'fern',
    hue: 6,
    head: (c, h) =>
      pE(0, -14, 21, 16, c(h, 82, 44)) +
      pE(0, 14, 21, 16, c(h, 82, 47)) +
      pE(-15, 0, 16, 20, c(h + 3, 90, 56)) +
      pE(15, 0, 16, 20, c(h + 3, 90, 59)) +
      pL('M-27-6Q-20-2-12-2M27-6Q20-2 12-2M-25 9Q-18 6-11 4M25 9Q18 6 11 4', c(h, 80, 42), 1.6) +
      pRing(4, pE(0, -10, 5, 6, c(280, 30, 14)), 45) +
      pRing(12, pL('M0-6V-11', c(280, 30, 12), 1.4) + pC(0, -12, 1.6, c(280, 30, 12))) +
      pC(0, 0, 6, c(95, 40, 52)) +
      pRing(6, pL('M0 0V-5', c(95, 40, 30), 1.2))
  },
  daisy: {
    leaf: 'oval',
    hue: 48,
    head: c =>
      pRing(15, pE(0, -20, 4.8, 12.5, c(215, 40, 86)), 12) +
      pRing(15, pE(0, -19, 4.6, 12.5, c(48, 60, 98), ` stroke="${c(215, 30, 80)}" stroke-width=".8"`)) +
      pC(0, 0, 10.5, c(40, 95, 48)) +
      pC(-1.5, -2, 7.5, c(47, 98, 60)) +
      pRing(7, pC(0, -6, 1.1, c(34, 90, 42)))
  },
  rose: {
    leaf: 'saw',
    hue: 345,
    head: (c, h) =>
      pRing(5, pC(0, -14, 15, c(h, 72, 38)), 36) +
      pRing(5, pC(0, -11, 13.5, c(h, 75, 47))) +
      pRing(4, pC(0, -7, 11, c(h, 78, 55)), 20) +
      pC(0, 0, 11, c(h, 80, 62)) +
      pL('M-1 1C2-3-5-5-6 1C-7 8 4 9 7 3C10-5 1-11-6-9', c(h, 72, 40), 2.2) +
      pL('M-18 7Q-12 19 2 20M18-3Q20-14 9-20', c(h, 75, 60), 2)
  },
  daffodil: {
    leaf: 'blade',
    hue: 52,
    head: c =>
      pRing(3, pP('M0-4C-14-12-11-28 0-34C11-28 14-12 0-4Z', c(52, 92, 62)), 60) +
      pRing(
        3,
        pP('M0-4C-14-12-11-28 0-34C11-28 14-12 0-4Z', c(54, 96, 70)) + pL('M0-12V-26', c(48, 80, 56), 1.2)
      ) +
      pRing(9, pC(0, -11, 4.8, c(30, 95, 52))) +
      pC(0, 0, 11, c(32, 96, 55)) +
      pC(0, 1, 7.5, c(24, 92, 40)) +
      pRing(3, pC(0, -2.6, 1.6, c(48, 95, 66)))
  },
  hibiscus: {
    leaf: 'saw',
    hue: 340,
    head: (c, h) =>
      pRing(
        5,
        pP(
          'M0 0C-20-8-20-30-9-33C-5-36-3-31 0-32C3-31 6-36 11-32C20-28 18-8 0 0Z',
          c(h, 84, 58),
          ` stroke="${c(h, 75, 44)}" stroke-width="1.2"`
        ) + pL('M0-8V-24M-3-9L-9-23M3-9L9-23', c(h, 70, 72), 1.3)
      ) +
      pRing(5, pP('M0 0L-5-11Q0-15 5-11Z', c(h - 8, 85, 30))) +
      pL('M0 0Q10-4 17-17', c(50, 90, 78), 3.4) +
      [
        [17, -18],
        [13, -19],
        [20, -14],
        [12, -13],
        [18, -22]
      ]
        .map(([x, y]) => pC(x, y, 2.3, c(46, 96, 56)))
        .join('')
  },
  pansy: {
    leaf: 'oval',
    hue: 268,
    head: (c, h) =>
      pC(-11, -15, 15, c(h, 62, 34)) +
      pC(11, -15, 15, c(h, 62, 39)) +
      pC(-16, 3, 14, c(h + 18, 72, 62)) +
      pC(16, 3, 14, c(h + 18, 72, 62)) +
      pP('M0-3C-20 2-20 28-3 29C0 31 0 31 3 29C20 28 20 2 0-3Z', c(h + 22, 80, 74)) +
      pP('M0 0C-9 4-11 14-8 19C-4 15-2 17 0 21C2 17 4 15 8 19C11 14 9 4 0 0Z', c(h, 60, 22)) +
      pP('M-3 0C-10-5-20-3-22 3C-15 3-9 6-3 3ZM3 0C10-5 20-3 22 3C15 3 9 6 3 3Z', c(h, 60, 22)) +
      pE(0, 2, 4.4, 5, c(46, 96, 56))
  },
  tulip: {
    leaf: 'blade',
    side: true,
    hue: 350,
    head: (c, h) =>
      pP('M-17-12C-24-32-18-44-14-50C-9-46-6-42-3-38H3C6-42 9-46 14-50C18-44 24-32 17-12Z', c(h, 78, 40)) +
      pP('M0 4C-20 4-25-16-20-34C-11-32-3-20 0-6C3-20 11-32 20-34C25-16 20 4 0 4Z', c(h, 82, 52)) +
      pP('M0 4C-12 0-14-22 0-46C14-22 12 0 0 4Z', c(h + 6, 88, 63)) +
      pL('M0-4C-2-14-1-26 0-34', c(h, 82, 76), 1.8)
  },
  thistle: {
    leaf: 'spike',
    side: true,
    hue: 290,
    head: (c, h) =>
      [-62, -46, -31, -16, 0, 16, 31, 46, 62]
        .map((a, i) =>
          pAt(0, -16, a, 1, pL(`M0 0V${i % 2 ? -27 : -31}`, c(h + (i % 3) * 9, 72, i % 2 ? 48 : 60), 5.5))
        )
        .join('') +
      [-38, -20, 0, 20, 38].map(a => pAt(0, -14, a, 1, pL('M0 0V-20', c(h + 14, 80, 74), 3))).join('') +
      pC(0, -8, 14.5, c(105, 34, 34)) +
      [
        [-8, -14],
        [0, -15],
        [8, -14],
        [-11, -7],
        [-4, -8],
        [4, -8],
        [11, -7],
        [-7, 0],
        [0, 0],
        [7, 0]
      ]
        .map(([x, y]) => pP(`M${x - 3.4} ${y + 3}L${x} ${y - 4}L${x + 3.4} ${y + 3}Z`, c(95, 38, 52)))
        .join('')
  }
};
// a closed bud, standing on 0,0
const pBud = (c, h, col) =>
  pP('M0 2C-13-2-12-20 0-31C12-20 13-2 0 2Z', col || c(h, 80, 54)) +
  pP('M0 2C-5-4-5-18 0-31C7-20 7-4 0 2Z', col ? 'rgba(255,255,255,.35)' : c(h + 6, 85, 66)) +
  pP(
    'M0 5C-12 4-14-6-11-14C-7-10-5-6-3-2C-2-8 0-12 0-16C0-12 2-8 3-2C5-6 7-10 11-14C14-6 12 4 0 5Z',
    c(112, 42, 34)
  );
// long leaves from the ground (tulip, daffodil)
const pBlades = (c, k, w) =>
  [
    [-1, 1],
    [1, 0.86],
    [-1, 0.6]
  ]
    .map(([d, s], i) =>
      pAt(
        50 + d * 3,
        105,
        0,
        `${f1(d * 100 * s * k) / 100} ${f1(100 * s * k) / 100}`,
        w
          ? pP('M0 0C8-34 24-42 38-18C34-26 24-28 14-2Z', c(122 + i * 8, 42, 34 + i * 6))
          : pP('M0 0C2-30 10-52 27-66C27-44 20-16 10 0Z', c(122 + i * 8, 42, 34 + i * 6)) +
              pL('M6-4C9-24 14-42 23-56', c(122, 40, 50), 1.4)
      )
    )
    .join('');
function plantOfSpecies(c0, lv, w) {
  const r = rng(seedId(c0) + 'sp'),
    c = pCol(w),
    all = Object.keys(PLANTS).concat('cactus', 'lavender', 'bells', 'strawberry', 'monstera'),
    kind = PLANT_OF[c0.o] || all[Math.floor(rng(c0.o)() * all.length)],
    lean = r() * 12 - 6,
    flip = r() < 0.5 ? -1 : 1,
    tint = r() * 34 - 17,
    size = 0.94 + r() * 0.1;
  const own = PLANT_OWN[kind];
  const wrap = d =>
    pSoil +
    `<g transform="translate(50 105) scale(${f1(flip * 100 * size) / 100} ${f1(size * 100) / 100}) translate(-50 -105)">${d}</g>`;
  if (own) return wrap(own(c, lv, w, r, tint));
  const p = PLANTS[kind],
    h = p.hue + (['tulip', 'rose', 'hibiscus', 'pansy', 'thistle'].includes(kind) ? tint * 1.8 : tint * 0.3),
    g1 = c(118 + tint / 2, 44, 33),
    g2 = c(108 + tint / 2, 46, 44),
    rib = c(100, 45, 62),
    leaf = (x, y, d, s, k = 0) =>
      p.leaf === 'blade'
        ? ''
        : pAt(x, y, d > 0 ? (w ? 52 : -30 + k) : w ? 128 : 210 - k, s, pLeaf[p.leaf](d > 0 ? g2 : g1, rib));
  if (lv === 'shaky') {
    // two fat first leaves, and a little bud that already tells which plant it is
    const x = 50 + lean * 0.4,
      blade = p.leaf === 'blade',
      y = w ? 76 : blade ? 84 : 78,
      first = (d, a) =>
        pAt(
          x,
          y,
          a,
          `1 ${d}`,
          pP('M0 0C4-16 24-19 33-7C27 9 8 11 0 0Z', d > 0 ? g2 : g1) + pL('M5-2Q16-7 26-6', rib, 1.6)
        );
    return wrap(
      (blade ? pBlades(c, 0.62, w) : '') +
        pL(
          w ? `M50 105Q46 84 ${f1(x)} ${y}q6-4 9 4` : `M50 105Q${f1(50 - lean)} 92 ${f1(x)} ${y - 4}`,
          g1,
          6
        ) +
        (blade ? '' : first(1, w ? 62 : -18) + first(-1, w ? 118 : 198)) +
        pAt(
          w ? x + 9 : x,
          w ? y + 2 : y - 2,
          w ? 160 : lean,
          0.62,
          pBud(c, h, kind === 'daisy' ? c(48, 50, 96) : '')
        )
    );
  }
  const young = lv === 'getting',
    ty = p.side ? (young ? 52 : 57) : young ? 50 : 39,
    x = 50 + lean * 0.5,
    tip = w ? [72, ty + (young ? 20 : 24)] : [x, ty],
    stem = w
      ? `M50 105C44 78 46 ${ty - 2} 60 ${ty - 4}Q${young ? 71 : 73} ${ty - 2} ${tip[0]} ${tip[1]}`
      : `M50 105Q${f1(50 - lean * 1.4)} ${f1((105 + ty) / 2)} ${f1(x)} ${ty}`,
    head = young ? pBud(c, h, kind === 'daisy' ? c(48, 50, 96) : '') : p.head(c, h);
  return wrap(
    (p.leaf === 'blade' ? pBlades(c, young ? 0.8 : 0.92, w) : '') +
      pL(stem, g1, young ? 5 : 5.6) +
      leaf(49, 95, -1, young ? 0.95 : 1.05) +
      leaf(50, 88, 1, young ? 0.95 : 1.1) +
      (young ? '' : leaf(49.5, 76, -1, 0.72, 8)) +
      pAt(
        tip[0],
        tip[1],
        w ? (p.side || young ? 168 : 24) : lean * 0.8,
        w && !young ? (p.side ? 0.85 : '.82 .68') : young ? 1.02 : 1,
        head
      )
  );
}
// the ones that aren't a flower on a stem
const PLANT_OWN = {
  cactus(c, lv, w, r, t) {
    const g = c(146 + t / 2, 42, 38),
      g2 = c(140 + t / 2, 44, 50),
      sp = c(60, 60, 90),
      body = (x, y, wd, ht) =>
        `<rect x="${x - wd / 2}" y="${y - ht}" width="${wd}" height="${ht}" rx="${wd / 2}" fill="${g}"/>` +
        [-0.22, 0.2]
          .map(k => pL(`M${f1(x + wd * k)} ${f1(y - ht + wd * 0.42)}V${f1(y - 5)}`, g2, 3))
          .join('') +
        Array.from({ length: Math.max(2, Math.floor(ht / 13)) }, (_, i) =>
          pL(`M${x - 2.4} ${f1(y - ht + wd * 0.4 + i * 12)}l4.800 3m0-3l-4.8 3`, sp, 1.4)
        ).join(''),
      bloom = (x, y, s) =>
        pAt(
          x,
          y,
          0,
          s,
          pRing(8, pP('M0 0C-6-6-4-15 0-18C4-15 6-6 0 0Z', c(328, 85, 58))) +
            pRing(8, pP('M0 0C-4-4-3-10 0-12C3-10 4-4 0 0Z', c(338, 90, 74)), 22) +
            pC(0, 0, 4, c(48, 95, 60))
        );
    if (lv === 'shaky')
      return pAt(
        50,
        105,
        w ? 10 : 0,
        w ? '1.08 .8' : 1,
        pE(0, -15, 20, 18, g) +
          [-10, 0, 10].map(x => pL(`M${x * 0.6} -31Q${x * 1.5} -15 ${x * 0.6} 0`, g2, 2.6)).join('') +
          [
            [-8, -22],
            [6, -24],
            [-1, -13],
            [11, -11],
            [-12, -9]
          ]
            .map(([x, y]) => pL(`M${x - 2.4} ${y}l4.800 3m0-3l-4.8 3`, sp, 1.4))
            .join('') +
          pC(0, -33, 4, c(330, 80, 64))
      );
    const big = lv === 'solid',
      arm = (d, y, up) =>
        pL(`M50 ${y}H${50 + d * 23}V${y - up}`, g, 14) + pL(`M${50 + d * 20} ${y - 2}V${y - up}`, g2, 2.6);
    return `<g transform="rotate(${w ? 11 : 0} 50 105)">${arm(-1, big ? 78 : 80, big ? 20 : 12)}${big ? arm(1, 67, 18) : ''}${body(50, 105, 29, big ? 72 : 56)}${big ? (w ? pAt(50, 35, 120, '.8 .6', bloom(0, 0, 1)) : bloom(50, 31, 1.25)) + bloom(27, 49, 0.62) + bloom(73, 41, 0.62) : pC(50, 49, 5.5, c(330, 80, 62)) + pC(50, 47, 3, c(338, 90, 78))}</g>`;
  },
  lavender(c, lv, w, r, t) {
    const st = c(128, 30, 40),
      spike = (x, top, a, n) => {
        let d = pL(`M50 105Q${f1((50 + x) / 2)} ${f1((105 + top) / 2 + 8)} ${x} ${top}`, st, 3.4);
        for (let i = 0; i < n; i++) {
          const k = 1 - i / (n + 2),
            q = [0.25, 0, 0.12][i % 3];
          d += pAt(
            x,
            top - i * 6.5,
            a,
            1,
            pE(-5.5 * k, q, 5.6 * k + 1, 4.4, c(262 + t / 2, 58, 52)) +
              pE(5.5 * k, q, 5.6 * k + 1, 4.4, c(272 + t / 2, 62, 62)) +
              pC(0, -1, 3.6 * k + 0.6, c(282 + t / 2, 70, 76))
          );
        }
        return d;
      },
      low = [-62, -38, 38, 62]
        .map((a, i) =>
          pAt(
            50,
            104,
            w ? a * 1.35 : a,
            1,
            pP('M0 0C-5-10-4-24 0-32C4-24 5-10 0 0Z', c(126 + i * 5, 28, 38 + i * 4))
          )
        )
        .join('');
    if (lv === 'shaky')
      return (
        low +
        (w
          ? ''
          : [-14, 10]
              .map(a => pAt(50, 104, a, 1, pP('M0 0C-5-12-4-30 0-40C4-30 5-12 0 0Z', c(122, 30, 50))))
              .join(''))
      );
    const big = lv === 'solid',
      xs = big
        ? [
            [50, 60, 9],
            [28, 68, 7],
            [72, 66, 7],
            [39, 52, 6],
            [62, 50, 7]
          ]
        : [
            [50, 62, 4],
            [34, 70, 3],
            [66, 70, 3]
          ];
    return `<g transform="${w ? 'translate(50 105) rotate(16) scale(1.06 .82) translate(-50 -105)' : ''}">${low}${xs.map(([x, y, n]) => spike(x, y, (x - 50) * 0.5, n)).join('')}</g>`;
  },
  bells(c, lv, w, r, t) {
    const leaf = (d, s) =>
        pAt(
          50,
          105,
          w ? d * 34 : d * 14,
          `${d * s} ${s}`,
          pP('M0 0C-4-24 8-58 24-70C34-46 28-14 8 0Z', c(138 + t / 3, 44, d > 0 ? 32 : 40)) +
            pL('M6-6C8-28 14-46 23-60M11-4C16-20 21-34 26-48', c(130, 40, 54), 1.4)
        ),
      bell = (x, y, s) =>
        pAt(
          x,
          y,
          w ? 0 : -8,
          s,
          pL('M0-9V0', c(120, 38, 44), 2) +
            pP(
              'M-8 10C-9 2-6-3 0-3C6-3 9 2 8 10C11 12 9 14 6 12Q3 15 0 12Q-3 15-6 12C-9 14-11 12-8 10Z',
              c(210, 45, 97),
              ` stroke="${c(205, 35, 72)}" stroke-width="1.1"`
            ) +
            pL('M-4 2V8', c(205, 40, 82), 1.6)
        );
    if (lv === 'shaky') return leaf(-1, 0.52) + leaf(1, 0.62);
    const big = lv === 'solid';
    return (
      leaf(-1, big ? 0.98 : 0.8) +
      pL(
        w
          ? 'M50 105C46 70 52 46 68 50Q80 54 80 70'
          : `M50 105C46 70 48 ${big ? 26 : 44} ${big ? 72 : 68} ${big ? 20 : 40}`,
        c(120, 38, 42),
        3.6
      ) +
      (w
        ? [
            [56, 62, 1],
            [64, 60, 1],
            [73, 62, 1],
            [80, 78, 1]
          ]
        : big
          ? [
              [49, 66, 1.25],
              [53, 49, 1.2],
              [60, 36, 1.1],
              [69, 30, 0.95],
              [77, 25, 0.75]
            ]
          : [
              [51, 70, 0.6],
              [56, 56, 0.6],
              [64, 50, 0.5]
            ]
      )
        .slice(0, lv === 'solid' ? 9 : 3)
        .map(([x, y, s]) => bell(x, y, s))
        .join('') +
      leaf(1, big ? 0.72 : 0.62)
    );
  },
  strawberry(c, lv, w, r, t) {
    const g = c(120, 46, 32),
      g2 = c(112, 48, 42),
      tri = (x, y, a, s) =>
        pL(`M50 105Q${f1((50 + x) / 2)} ${y + 8} ${x} ${y}`, c(100, 40, 42), 3) +
        pAt(
          x,
          y,
          a,
          s,
          [-62, 62, 0]
            .map((k, i) =>
              pAt(
                0,
                0,
                k,
                1,
                pP(
                  'M0 2C-5-1-12-6-12-14L-9-16L-9-20L-5-21L-4-25H0H4L5-21L9-20L9-16L12-14C12-6 5-1 0 2Z',
                  i === 2 ? g2 : g
                ) + pL('M0 0V-19M0-7L-6-12M0-7L6-12', c(100, 42, 58), 1.2)
              )
            )
            .join('')
        ),
      flower = (x, y, s) =>
        pAt(
          x,
          y,
          0,
          s,
          pRing(5, pC(0, -7, 6, c(50, 30, 98), ` stroke="${c(110, 25, 78)}" stroke-width=".8"`)) +
            pC(0, 0, 4.6, c(48, 95, 55))
        ),
      berry = (x, y, s, a = 0) =>
        pAt(
          x,
          y,
          a,
          s,
          pP('M0 22C-9 18-15 6-12-2C-9-8 9-8 12-2C15 6 9 18 0 22Z', c(354 + t / 4, 84, 48)) +
            pP(
              'M-8 0C-10 5-8 10-5 13',
              'none',
              ` stroke="${c(0, 90, 70)}" stroke-width="2.4" stroke-linecap="round"`
            ) +
            [
              [-5, 3],
              [1, 2],
              [7, 3],
              [-2, 8],
              [4, 9],
              [0, 14]
            ]
              .map(([i, j]) => pE(i, j, 0.9, 1.5, c(48, 90, 72)))
              .join('') +
            pP('M0-9L-3-5L-11-7L-7-1L-3-2L0 3L3-2L7-1L11-7L3-5Z', g2)
        );
    if (lv === 'shaky')
      return w
        ? tri(62, 86, 118, 0.85) + tri(38, 88, -118, 0.8)
        : tri(50, 82, 0, 1.05) + tri(34, 92, -48, 0.62) + tri(67, 91, 48, 0.66);
    const big = lv === 'solid',
      base = w
        ? tri(24, 78, -112, 1) + tri(76, 76, 112, 1) + tri(42, 66, -60, 1) + tri(62, 64, 72, 0.95)
        : tri(22, 72, -40, 1) +
          tri(78, 70, 40, 1) +
          tri(36, big ? 48 : 58, -16, big ? 1.15 : 0.95) +
          tri(64, big ? 46 : 57, 16, big ? 1.15 : 0.95);
    return (
      base +
      (big
        ? (w ? '' : flower(50, 33, 1.15)) +
          berry(33, 80, 1.05, 8) +
          berry(68, 78, 1.2, -6) +
          berry(50, 62, 1.1)
        : flower(50, 68, 1.2) + flower(32, 84, 0.9) + flower(69, 86, 0.95))
    );
  },
  monstera(c, lv, w, r, t) {
    const g = c(150 + t / 3, 46, 27),
      g2 = c(140 + t / 3, 46, 36),
      rib = c(120, 40, 58),
      young = (x, y, a, s) =>
        pL(`M50 105Q${f1((50 + x) / 2 - 4)} ${y + 12} ${x} ${y}`, c(120, 36, 42), 4) +
        pAt(
          x,
          y,
          a,
          s,
          pP('M0 4C-15 6-22-8-16-20C-11-30-4-34 0-40C4-34 11-30 16-20C22-8 15 6 0 4Z', g2) +
            pL('M0 2V-32M0-6L-10-13M0-6L10-13M0-15L-9-22M0-15L9-22', rib, 1.4)
        ),
      split = (x, y, a, s, col) =>
        pL(`M50 105Q${f1((50 + x) / 2 - 4)} ${y + 12} ${x} ${y}`, c(120, 36, 42), 4.4) +
        pAt(
          x,
          y,
          a,
          s,
          pP(
            'M0 4C-7 10-18 9-23 2L-12-5L-27-4C-29-9-29-14-27-18L-13-14L-25-25C-23-30-19-34-15-36L-8-22L-9-40C-5-44-2-46 0-49C2-46 5-44 9-40L8-22L15-36C19-34 23-30 25-25L13-14L27-18C29-14 29-9 27-4L12-5L23 2C18 9 7 10 0 4Z',
            col,
            ` stroke="${col}" stroke-width="2" stroke-linejoin="round"`
          ) + pL('M0 2V-42M0-4L-16 0M0-4L16 0M0-11L-20-11M0-11L20-11M0-19L-17-25M0-19L17-25', rib, 1.5)
        );
    if (lv === 'shaky')
      return w
        ? young(64, 84, 112, 0.72) + young(38, 88, -112, 0.6)
        : young(54, 80, 8, 0.86) + young(38, 90, -42, 0.6);
    if (lv === 'getting')
      return w
        ? split(72, 66, 128, 0.82, g) + young(34, 76, -120, 0.8)
        : young(30, 76, -34, 0.82) + split(57, 64, 10, 1.06, g);
    return w
      ? split(26, 66, -132, 0.86, g) + split(76, 60, 128, 0.92, g) + split(50, 60, 24, 0.8, g2)
      : split(25, 64, -38, 0.94, g) +
          split(76, 66, 40, 0.92, g) +
          pL('M50 105Q52 70 50 56', c(120, 36, 42), 4) +
          split(50, 56, 2, 1.12, g2) +
          pAt(
            66,
            88,
            24,
            0.85,
            pP(
              'M0 6C-12 0-12-22 2-34C14-22 12 0 0 6Z',
              c(52, 60, 95),
              ` stroke="${c(60, 30, 78)}" stroke-width="1"`
            ) + pL('M1 0V-20', c(48, 85, 60), 5)
          );
  }
};

// ---------- strange plants ----------
const pSpiral = (x, y, R, d, turns = 1.7) => {
  const ps = [];
  for (let i = 0; i <= 26; i++) {
    const k = i / 26,
      a = Math.PI / 2 + Math.PI + d * k * turns * 2 * Math.PI,
      q = R * (1 - k * 0.86);
    ps.push(`${f1(x - d * R + d * R + Math.cos(a) * q)} ${f1(y + R + Math.sin(a) * q)}`);
  }
  return 'M' + ps.join('L');
};
const STRANGE = [
  // a snapping mouth
  (c, a, b, lv, w, g) => {
    const teeth = (n, up) =>
        Array.from({ length: n }, (_, i) =>
          pP(`M${-20 + i * 8} 0l4 ${up ? 8 : -8}l4 ${up ? -8 : 8}z`, c(50, 40, 97))
        ).join(''),
      jaw =
        pP('M-25 0C-25-24-12-30 2-30C18-30 27-18 25 0Z', c(a, 72, 46)) +
        pE(-9, -18, 4.5, 3.5, c(b, 80, 62)) +
        pE(6, -21, 5.5, 4, c(b, 80, 62)) +
        pE(16, -11, 3.5, 3, c(b, 80, 62)),
      low = pP('M-25 0C-24 17-12 23 1 23C16 23 25 15 25 0Z', c(a, 70, 37)),
      s = lv === 'shaky' ? 0.66 : lv === 'getting' ? 0.86 : 1.06,
      y = lv === 'shaky' ? 80 : lv === 'getting' ? 58 : 46;
    const mouth =
      lv === 'solid'
        ? pAt(
            2,
            4,
            17,
            1,
            pP('M-24-1H24C22 14 12 17 0 17C-13 17-22 13-24-1Z', c(350, 60, 24)) +
              low.replace('M-25 0C-24 17', 'M-25 4C-24 20') +
              pAt(0, 4, 0, 1, teeth(5, false))
          ) +
          pP('M-2 8C6 4 18 8 30 4C38 2 40 10 34 13C22 18 8 18-2 14Z', c(350, 80, 66)) +
          pAt(0, -1, -17, 1, jaw + teeth(5, true))
        : low + jaw + teeth(5, true) + pL('M-25 0H25', c(a, 70, 24), 2);
    return (
      pL(
        w ? `M50 105C40 80 44 ${y} 58 ${y - 4}Q70 ${y - 4} 70 ${y + 14}` : `M50 105C38 88 62 76 50 ${y + 12}`,
        g,
        lv === 'shaky' ? 6 : 7
      ) +
      pAt(50, 100, w ? 30 : -24, 0.9, pLeaf.spike(c(b + 60, 45, 36), c(90, 45, 60))) +
      pAt(50, 100, w ? 150 : 204, 0.8, pLeaf.spike(c(b + 70, 45, 42), c(90, 45, 60))) +
      pAt(w ? 68 : 50, w ? y + 22 : y, w ? 74 : -6, w ? s * 0.84 : s, mouth)
    );
  },
  // spotted mushrooms
  (c, a, b, lv, w) => {
    const m = (x, y, s, k) =>
      pL(`M${x} 105Q${x + k} ${(105 + y) / 2} ${x} ${y}`, c(42, 45, 88), 11 * s) +
      pL(
        `M${x - 3 * s} 102Q${x + k - 3 * s} ${(105 + y) / 2} ${x - 3 * s} ${y + 4}`,
        c(36, 35, 74),
        2.4 * s
      ) +
      pAt(
        x,
        y,
        w ? k * 3 : k,
        w ? `${f1(s * 78) / 100} ${f1(s * 112) / 100}` : s,
        pE(0, 1, 27, 7, c(b, 45, 80)) +
          [-18, -9, 0, 9, 18].map(i => pL(`M${i * 0.5} -2L${i} 6`, c(b, 40, 60), 1.2)).join('') +
          pP('M-31 0C-31-26-14-37 0-37C14-37 31-26 31 0C18-7-18-7-31 0Z', c(a, 78, 50)) +
          pP(
            'M-22-14C-19-24-12-29-5-30',
            'none',
            ` stroke="${c(a, 85, 74)}" stroke-width="4" stroke-linecap="round"`
          ) +
          pE(4, -24, 6.5, 5, c(50, 50, 96)) +
          pE(-13, -11, 5, 4.4, c(50, 50, 96)) +
          pE(17, -13, 5.5, 5, c(50, 50, 96)) +
          pE(3, -10, 3, 2.6, c(50, 50, 96))
      );
    if (lv === 'shaky') return m(56, 84, 0.66, 3) + m(34, 96, 0.36, -3);
    if (lv === 'getting') return m(30, 84, 0.56, -5) + m(57, 66, 0.92, 4);
    return m(24, 80, 0.6, -6) + m(78, 74, 0.62, 7) + m(50, 52, 1.16, 2);
  },
  // curls
  (c, a, b, lv, w) => {
    const curl = (x, y, R, d, h) =>
      pL(`M50 105Q${f1(50 + (x - 50) * 0.2)} ${f1((105 + y) / 2)} ${f1(x)} ${f1(y)}`, c(h, 62, 40), 6) +
      pL(pSpiral(x, y, R, d), c(h, 66, 48), 6) +
      pL(pSpiral(x, y, R, d), c(h + 18, 80, 68), 1.8) +
      pC(x, y + R, R * 0.26, c(b, 88, 60));
    const xs =
      lv === 'shaky'
        ? [[52, 70, 12, 1]]
        : lv === 'getting'
          ? [
              [62, 44, 15, 1],
              [34, 62, 12, -1]
            ]
          : [
              [50, 12, 19, 1],
              [78, 42, 15, 1],
              [22, 44, 15, -1],
              [34, 76, 9, -1],
              [68, 78, 9, 1]
            ];
    return `<g transform="${w ? 'translate(50 105) rotate(20) scale(1 .76) translate(-50 -105)' : ''}">${xs.map(([x, y, R, d], i) => curl(x, y, R, d, a + i * 16)).join('')}${pAt(50, 103, w ? 20 : -20, 0.7, pLeaf.oval(c(a + 30, 50, 38), c(a, 50, 62)))}${pAt(50, 103, w ? 160 : 200, 0.7, pLeaf.oval(c(a + 40, 50, 44), c(a, 50, 62)))}</g>`;
  },
  // an eye that opens
  (c, a, b, lv, w, g) => {
    const y = lv === 'shaky' ? 82 : lv === 'getting' ? 58 : 45,
      s = lv === 'shaky' ? 0.62 : lv === 'getting' ? 0.92 : 1.1,
      lid = open =>
        pP(`M-19 0A19 19 0 0 1 19 0Q0 ${f1(-19 * open + 9 * (1 - open))} -19 0Z`, c(a, 62, 44)) +
        pL(`M-19 0Q0 ${f1(-19 * open + 9 * (1 - open))} 19 0`, c(a, 60, 26), 2),
      ball =
        pC(0, 0, 19, c(45, 40, 97)) +
        pC(1, 1, 10.5, c(b, 82, 46)) +
        pC(1, 1, 7.5, c(b, 88, 60)) +
        pC(1, 1, 5, '#17181d') +
        pC(-2.4, -3, 2.6, '#fff') +
        lid(w ? 0.25 : lv === 'solid' ? 0.86 : lv === 'getting' ? 0.35 : 0.6),
      pet =
        lv === 'solid'
          ? pRing(12, pP('M0-16C-8-22-5-33 0-40C5-33 8-22 0-16Z', c(a + 8, 78, 52)), 15) +
            pRing(12, pP('M0-16C-6-21-4-29 0-34C4-29 6-21 0-16Z', c(a + 30, 88, 64)))
          : lv === 'getting'
            ? pRing(9, pP('M0-15C-6-19-4-26 0-31C4-26 6-19 0-15Z', c(a + 8, 72, 50)))
            : '';
    return (
      pL(
        w ? `M50 105C42 84 44 ${y} 56 ${y - 2}Q68 ${y} 68 ${y + 16}` : `M50 105C60 90 42 78 50 ${y + 14}`,
        g,
        6.4
      ) +
      pAt(50, 99, w ? 34 : -26, 0.95, pLeaf.heart(c(150, 40, 34), c(130, 40, 56))) +
      pAt(50, 99, w ? 146 : 206, 0.85, pLeaf.heart(c(158, 40, 40), c(130, 40, 56))) +
      pAt(w ? 68 : 50, w ? y + 22 : y, w ? 24 : 0, w ? s * 0.84 : s, pet + ball)
    );
  },
  // lanterns
  (c, a, b, lv, w, g) => {
    const lamp = (x, y, s) =>
      pAt(
        x,
        y,
        0,
        s,
        pL('M0-9V0', g, 2.4) +
          (w ? '' : pC(0, 15, 23, `hsl(${Math.round((a + 720) % 360)} 95% 62%)`, ' opacity=".24"')) +
          pP('M0-1C-15 0-17 14-13 22C-9 30 9 30 13 22C17 14 15 0 0-1Z', c(a, 86, 54)) +
          pP('M0-1C-6 2-7 20-4 28H4C7 20 6 2 0-1Z', c(a + 14, 94, 72)) +
          pP('M-9 0Q0-7 9 0L5 4H-5Z', c(b, 50, 30)) +
          pL('M0 29V36M-5 28L-7 33M5 28L7 33', c(b, 70, 46), 2.2)
      );
    if (lv === 'shaky')
      return (
        pL(w ? 'M50 105C44 84 54 74 66 80' : 'M50 105C44 82 50 62 66 64', g, 5) +
        lamp(66, w ? 84 : 70, 0.66) +
        pAt(49, 94, w ? 150 : 205, 0.8, pLeaf.oval(c(140, 42, 38), c(120, 42, 58)))
      );
    const big = lv === 'solid';
    return (
      pL(
        w
          ? 'M50 105C40 70 50 42 78 58M47 78C34 62 24 64 20 72'
          : big
            ? 'M50 105C38 66 40 12 78 14M45 70C30 40 22 42 16 48M43 44C52 32 56 40 58 44'
            : 'M50 105C42 72 46 38 72 40M45 78C36 62 28 62 24 66',
        g,
        5
      ) +
      pAt(48, 96, w ? 32 : -18, 0.9, pLeaf.oval(c(140, 42, 38), c(120, 42, 58))) +
      pAt(48, 94, w ? 148 : 200, 0.75, pLeaf.oval(c(148, 42, 44), c(120, 42, 58))) +
      (w
        ? lamp(78, 66, 0.8) + lamp(20, 79, 0.62)
        : big
          ? lamp(79, 23, 1.15) + lamp(17, 56, 0.92) + lamp(58, 54, 0.82)
          : lamp(73, 49, 0.9) + lamp(24, 74, 0.6))
    );
  },
  // waving arms
  (c, a, b, lv, w) => {
    const n = lv === 'shaky' ? 3 : lv === 'getting' ? 6 : 9,
      L = lv === 'shaky' ? 26 : lv === 'getting' ? 46 : 62,
      y0 = lv === 'shaky' ? 94 : 86,
      arms = Array.from({ length: n }, (_, i) => {
        const k = n === 1 ? 0 : (i / (n - 1)) * 2 - 1,
          l = L * (1 - Math.abs(k) * 0.28) * (i % 2 ? 0.86 : 1),
          an = k * (lv === 'solid' ? 74 : 60);
        return w
          ? pL(
              `M50 ${y0}C${f1(50 + k * 22)} ${f1(y0 - l * 0.8)} ${f1(50 + k * 44)} ${f1(y0 - l * 0.5)} ${f1(50 + k * 43)} ${f1(y0 + 8 - Math.abs(1 - Math.abs(k)) * l * 0.5)}`,
              c(a + i * 7, 68, 46 + (i % 2) * 9),
              6.5
            ) + pC(50 + k * 43, y0 + 8 - Math.abs(1 - Math.abs(k)) * l * 0.5, 5.4, c(b, 85, 60))
          : pAt(
              50,
              y0,
              an,
              1,
              pL(
                `M0 0C-10 ${f1(-l * 0.35)} 10 ${f1(-l * 0.62)} 0 ${f1(-l)}`,
                c(a + i * 7, 70, 44 + (i % 2) * 10),
                7
              ) +
                pC(0, -l, lv === 'shaky' ? 5.4 : 7, c(b, 86, 56)) +
                pC(-2, -l - 2, 2.2, c(b, 95, 82))
            );
      }).join('');
    return (
      arms +
      pP(
        `M${lv === 'shaky' ? 39 : 33} 106C${lv === 'shaky' ? 38 : 33} 90 41 ${y0 - 6} 50 ${y0 - 6}C59 ${y0 - 6} ${lv === 'shaky' ? 62 : 67} 90 ${lv === 'shaky' ? 61 : 67} 106Z`,
        c(a - 16, 58, 36)
      ) +
      pL(`M44 ${y0 + 3}Q42 98 41 103M56 ${y0 + 3}Q58 98 59 103`, c(a, 60, 56), 2.4)
    );
  },
  // jugs with a lid
  (c, a, b, lv, w) => {
    const jug = (x, y, s, d, open) =>
      pAt(
        x,
        y,
        w ? d * 26 : d * 7,
        `${d * s * (w ? 0.8 : 1)} ${s * (w ? 0.8 : 1)}`,
        pP('M-11-46C-15-20-19-6-8 0C0 4 9 3 12-5C17-18 12-34 13-46Z', c(a, 62, 46)) +
          pL('M-7-38C-9-20-12-10-6-4M0-40C-1-22-2-10 1-2M7-40C8-24 9-14 7-5', c(a - 24, 70, 34), 2.2) +
          pE(1, -46, 14, 5.4, c(b, 75, 48)) +
          pE(1, -46, 10, 3.2, c(a, 60, 16)) +
          (open
            ? pAt(
                -10,
                -48,
                w ? 14 : -26,
                1,
                pP('M0 0C4-16 24-20 32-8C26 2 10 4 0 0Z', c(b, 78, 56)) +
                  pE(13, -7, 3, 2, c(a, 80, 70)) +
                  pE(21, -7, 2.4, 1.7, c(a, 80, 70))
              )
            : pP('M-13-46C-11-60 12-61 15-46Z', c(b, 78, 56)))
      );
    if (lv === 'shaky') return jug(50, 105, 0.66, 1, false);
    if (lv === 'getting') return jug(34, 105, 0.68, -1, false) + jug(58, 105, 1.06, 1, false);
    return (
      jug(25, 105, 0.95, -1, true) +
      jug(77, 105, 0.88, 1, true) +
      jug(50, 106, 1.5, 1, true) +
      (w ? '' : pC(64, 18, 3.4, c(b, 90, 76)) + pC(72, 10, 2.2, c(b, 90, 80)) + pC(40, 14, 2.6, c(b, 90, 80)))
    );
  },
  // a prickly ball
  (c, a, b, lv, w, g) => {
    const ball = (x, y, R, n) =>
      pAt(
        x,
        y,
        8,
        w ? '.94 .84' : 1,
        pRing(
          n,
          pL(`M0 ${-R * 0.8}V${f1(-R * (w ? 1.16 : 1.44))}`, c(a, 60, 34), 3) +
            pC(0, -R * (w ? 1.2 : 1.5), R * 0.15 + 0.6, c(b, 90, 58))
        ) +
          pC(0, 0, R, c(a, 70, 46)) +
          pC(-R * 0.18, -R * 0.2, R * 0.72, c(a + 12, 78, 57)) +
          [
            [-0.35, -0.4],
            [0.3, -0.45],
            [0.1, 0.05],
            [-0.4, 0.2],
            [0.45, 0.2],
            [0, 0.55]
          ]
            .map(([i, j]) => pC(i * R, j * R, R * 0.12, c(b, 88, 66)))
            .join('')
      );
    if (lv === 'shaky') return pL(`M50 105V${w ? 92 : 88}`, g, 6) + ball(w ? 56 : 50, w ? 88 : 80, 13, 9);
    const big = lv === 'solid';
    return (
      pL(w ? 'M50 105C42 76 46 52 66 60' : `M50 105Q44 80 50 ${big ? 46 : 60}`, g, 6.4) +
      pAt(49, 98, w ? 32 : -22, 1, pLeaf.fern(c(128, 42, 40), g)) +
      pAt(49, 98, w ? 148 : 202, 0.95, pLeaf.fern(c(136, 42, 46), g)) +
      (w
        ? ball(68, big ? 66 : 70, big ? 19 : 15, 12)
        : big
          ? pL('M49 82Q68 82 78 72M49 84Q30 84 22 74', g, 4) +
            ball(80, 68, 9.5, 9) +
            ball(20, 70, 8.5, 9) +
            ball(50, 39, 23, 15)
          : ball(50, 54, 18, 12))
    );
  }
];
function plantOfStrange(c0, lv, w) {
  const r = rng(seedId(c0) + 'st'),
    a = r() * 360,
    b = a + 110 + r() * 130,
    k = Math.floor(r() * STRANGE.length),
    c = pCol(w);
  return (
    pSoil +
    `<g transform="translate(50 0) scale(${r() < 0.5 ? -1 : 1} 1) translate(-50 0)">${STRANGE[k](c, a, b, lv, w, c(a + 80 + r() * 60, 42, 36))}</g>`
  );
}

// ---------- big blooms ----------
// a petal pointing up from 0,0: its length L and width B
const PETAL = [
  (L, B) =>
    `M0 0C${f1(-B)} ${f1(-L * 0.3)} ${f1(-B)} ${f1(-L)} 0 ${f1(-L)}C${f1(B)} ${f1(-L)} ${f1(B)} ${f1(-L * 0.3)} 0 0Z`, // round
  (L, B) =>
    `M0 0C${f1(-B)} ${f1(-L * 0.35)} ${f1(-B * 0.9)} ${f1(-L * 0.7)} 0 ${f1(-L)}C${f1(B * 0.9)} ${f1(-L * 0.7)} ${f1(B)} ${f1(-L * 0.35)} 0 0Z`, // pointed
  (L, B) =>
    `M0 0C${f1(-B * 1.1)} ${f1(-L * 0.4)} ${f1(-B * 1.1)} ${f1(-L * 1.05)} ${f1(-B * 0.35)} ${f1(-L)}Q0 ${f1(-L * 0.84)} ${f1(B * 0.35)} ${f1(-L)}C${f1(B * 1.1)} ${f1(-L * 1.05)} ${f1(B * 1.1)} ${f1(-L * 0.4)} 0 0Z` // with a notch
];
// each: [petal, [how many, length, width, turn], …], its middle
const BLOOMS = [
  {
    p: 1,
    l: [
      [16, 47, 10, 0],
      [16, 38, 9, 11],
      [12, 29, 8, 4],
      [10, 20, 7, 15]
    ],
    m: 'bud'
  }, // dahlia
  {
    p: 0,
    l: [
      [13, 47, 8, 0],
      [13, 42, 7.5, 14]
    ],
    m: 'disc'
  }, // gerbera
  {
    p: 1,
    l: [
      [3, 49, 23, 60],
      [3, 48, 23, 0]
    ],
    m: 'star'
  }, // lily
  { p: 2, l: [[5, 47, 25, 0]], m: 'deep' }, // hibiscus
  {
    p: 0,
    l: [
      [6, 46, 24, 0],
      [6, 37, 20, 30],
      [5, 27, 16, 8],
      [4, 17, 11, 40]
    ],
    m: 'curl'
  }, // camellia
  {
    p: 0,
    l: [
      [8, 46, 18, 0],
      [5, 36, 17, 20]
    ],
    m: 'dark'
  }, // anemone
  {
    p: 1,
    l: [
      [10, 47, 11, 0],
      [24, 31, 1.8, 0]
    ],
    m: 'crown'
  }, // passion flower
  {
    p: 2,
    l: [
      [8, 47, 15, 0],
      [8, 35, 12, 22],
      [6, 23, 9, 0]
    ],
    m: 'disc'
  } // zinnia
];
function bloomMid(m, c, h, k) {
  const y = c(46, 96, 56);
  if (m === 'bud')
    return pRing(8, pP(PETAL[1](11 * k, 4 * k), c(h + 16, 88, 70))) + pC(0, 0, 3.4 * k, c(h, 80, 44));
  if (m === 'disc')
    return (
      pC(0, 0, 12 * k, c(26, 70, 24)) +
      pRing(14, pC(0, -10 * k, 1.8 * k, y)) +
      pRing(8, pC(0, -5.5 * k, 1.6 * k, c(36, 92, 50))) +
      pC(0, 0, 2.4 * k, c(70, 60, 48))
    );
  if (m === 'star')
    return (
      pRing(
        6,
        pL(`M0 0Q${3 * k} ${-11 * k} 0 ${-20 * k}`, c(70, 60, 74), 2) +
          pE(0, -21 * k, 4 * k, 1.9 * k, c(22, 85, 38)),
        12
      ) + pC(0, 0, 4 * k, c(80, 55, 50))
    );
  if (m === 'deep')
    return (
      pRing(5, pP(PETAL[1](19 * k, 7 * k), c(h - 10, 85, 28))) +
      pL(`M0 0L${12 * k} ${-18 * k}`, c(50, 90, 80), 4 * k) +
      [
        [12, -19],
        [8, -18],
        [15, -15],
        [10, -24],
        [16, -21]
      ]
        .map(([x, z]) => pC(x * k, z * k, 2.5 * k, y))
        .join('')
    );
  if (m === 'curl')
    return pL(
      `M0 1C${3 * k} ${-4 * k} ${-7 * k} ${-5 * k} ${-7 * k} ${2 * k}C${-7 * k} ${10 * k} ${8 * k} ${9 * k} ${9 * k} 0C${9 * k} ${-9 * k} ${-3 * k} ${-12 * k} ${-9 * k} ${-8 * k}`,
      c(h, 75, 40),
      2.4
    );
  if (m === 'dark')
    return (
      pC(0, 0, 14 * k, c(0, 0, 97)) +
      pRing(
        16,
        pL(`M0 ${-7 * k}V${-13 * k}`, c(260, 40, 16), 1.5) + pC(0, -14 * k, 1.9 * k, c(260, 40, 16))
      ) +
      pC(0, 0, 7.5 * k, c(260, 40, 18)) +
      pC(-2 * k, -2 * k, 2.4 * k, c(260, 35, 42))
    );
  return (
    pRing(24, pC(0, -31 * k, 1.5 * k, c(h + 150, 80, 60))) +
    pC(0, 0, 11 * k, c(h + 160, 55, 30)) +
    pRing(5, pE(0, -10 * k, 2.4 * k, 5 * k, c(70, 75, 60))) +
    pRing(3, pL(`M0 0V${-9 * k}`, c(h + 100, 60, 24), 2.6) + pC(0, -9 * k, 2.8 * k, c(h + 100, 60, 24)), 30) +
    pC(0, 0, 4 * k, c(80, 60, 64))
  );
}
// no green petals: those hues move to the pinks and reds
const petalHue = h => {
  const x = (h + 720) % 360;
  return x > 62 && x < 178 ? (300 + (x - 62) * 0.9) % 360 : x;
};
function plantOfBlooms(c0, lv, w, grow) {
  const r = rng(seedId(c0) + 'bl'),
    c = pCol(w),
    B = BLOOMS[Math.floor(r() * BLOOMS.length)],
    h = petalHue(fam(c0.o).hue + r() * 110 - 55),
    turn = r() * 40 - 20,
    green = [c(128, 44, 30), c(116, 46, 42)],
    sepals = (n, L, b, off) =>
      pRing(n, pP(PETAL[1](L, b), green[0]) + pL(`M0 ${-L * 0.3}V${-L * 0.82}`, green[1], 1.8), off);
  let d;
  if (lv === 'shaky')
    // a closed bud: green all round, a little colour in the middle
    d =
      sepals(5, 33, 13, 36) +
      pC(0, 0, 21, c(h, 78, 46)) +
      pRing(
        5,
        pP('M0 3C-17-2-18-19 0-25C12-19 12-5 0 3Z', green[1], ` stroke="${green[0]}" stroke-width="1.6"`)
      ) +
      pC(0, 0, 12.5, c(h, 84, 56)) +
      pL('M0 1C2-3-4-4-5 1C-5 6 5 6 6 0', c(h, 75, 36), 1.8);
  else {
    const open = lv === 'solid',
      k = open ? 1 : 0.7,
      jit = w ? 11 : 0;
    d =
      (open ? sepals(6, 50, 12, 15) : sepals(6, 46, 15, 0)) +
      B.l
        .map(([n, L, b, off], i) => {
          const thin = b < 3,
            hh = thin ? h + 150 : h + i * 7,
            li = Math.min(78, 45 + i * 9 + (B.l.length < 3 ? 6 : 0));
          return Array.from({ length: n }, (_, q) => {
            const L2 = L * k * (w ? 0.72 + r() * 0.3 : 1),
              a = (360 * q) / n + off + (w ? r() * 2 * jit - jit : 0);
            return `<g transform="rotate(${f1(a)})">${pP(PETAL[thin ? 0 : B.p](L2, b * k * (open ? 1 : 1.25)), c(hh, 82, li), thin ? '' : ` stroke="${c(hh, 76, li - 13)}" stroke-width="1.1"`)}${thin || b < 7 ? '' : pL(`M0 ${f1(-L2 * 0.42)}V${f1(-L2 * 0.8)}`, c(hh + 8, 90, Math.min(88, li + 15)), b > 14 ? 2.6 : 1.6)}</g>`;
          }).join('');
        })
        .join('') +
      (open
        ? bloomMid(B.m, c, h, 1)
        : pC(0, 0, 10, c(h, 78, 38)) +
          pRing(
            5,
            pP(
              'M0 3C-9-1-9-11 0-14C7-11 7-3 0 3Z',
              c(h + 12, 85, 60),
              ` stroke="${c(h, 76, 42)}" stroke-width="1"`
            )
          ));
  }
  const k1 =
    (grow
      ? { shaky: 0.66, getting: 0.76, solid: box(c0.id).b >= 5 ? 1.18 : 0.98 }
      : { shaky: 1.32, getting: 1.08, solid: 1 })[lv] * (w ? 0.94 : 1);
  return (
    pAt(50, w ? 55 : 56, turn, `${k1.toFixed(2)} ${(w ? k1 * 0.9 : k1).toFixed(2)}`, d) +
    (w && lv !== 'shaky'
      ? pAt(27, 107, 72, 0.5, pP(PETAL[B.p](28, 12), c(h, 80, 50))) +
        pAt(70, 110, -62, 0.42, pP(PETAL[B.p](28, 12), c(h, 80, 56)))
      : '')
  );
}
// the drawing in the picked style, or null for the original one
function plantOther(c, lv, w) {
  const f = { species: plantOfSpecies, strange: plantOfStrange, blooms: plantOfBlooms, grow: plantOfBlooms }[
    plantStyle()
  ];
  if (!f || lv === 'need') return null;
  const d = f(c, lv, !!w, plantStyle() === 'grow'),
    near = lv === 'shaky' && f !== plantOfBlooms; // a sprout is drawn from closer by
  return `<g transform="scale(.6)">${near ? `<g transform="translate(50 111) scale(1.34) translate(-50 -111)">${d}</g>` : d}${w ? pDrop : ''}</g>`;
}
