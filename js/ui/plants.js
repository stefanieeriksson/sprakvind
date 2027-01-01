// ui/plants.js: The garden's plants: every word is a flower seen from above (Growing blooms, the only look since 1 Jan 2027).

// A word's flower is small at first and bigger with every box (her idea, 16 Dec 2026). Drawn in a 100 x 116 box, scaled to
// the 60 x 70 one that every plant picture uses; seeded by the word, so a word always has the same flower, in every pack.
// Stages: shaky = bud, getting = opening, solid = in flower; w = wilting (paler, hanging).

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
const pDrop =
  '<path d="M88 10c4 6 6.5 9 6.5 12.5a6.500 6.5 0 0 1-13 0C81.500 19 84 16 88 10z" fill="#4f9df0"/><path d="M85 23a3.200 3.2 0 0 0 2.6 3" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>';

// ---------- blooms ----------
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
function plantOfBlooms(c0, lv, w) {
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
  const k1 = { shaky: 0.66, getting: 0.76, solid: box(c0.id).b >= 5 ? 1.18 : 0.98 }[lv] * (w ? 0.94 : 1);
  return (
    pAt(50, w ? 55 : 56, turn, `${k1.toFixed(2)} ${(w ? k1 * 0.9 : k1).toFixed(2)}`, d) +
    (w && lv !== 'shaky'
      ? pAt(27, 107, 72, 0.5, pP(PETAL[B.p](28, 12), c(h, 80, 50))) +
        pAt(70, 110, -62, 0.42, pP(PETAL[B.p](28, 12), c(h, 80, 56)))
      : '')
  );
}
// the drawing of a word's plant
const plantArt = (c, lv, w) =>
  lv === 'need' ? '' : `<g transform="scale(.6)">${plantOfBlooms(c, lv, !!w)}${w ? pDrop : ''}</g>`;
