// ui/plants.js: The garden's plants: every word is a flower seen from above (Growing blooms, the only look since 1 Jan 2027).

// A word's flower is small at first and bigger with every box (her idea, 16 Dec 2026). Drawn in a 100 x 116 box, scaled to
// the 60 x 70 one that every plant picture uses; seeded by the word, so a word always has the same flower, in every pack.
// Stages: shaky = bud, getting = opening, solid = in flower; w = wilting (paler, hanging).
// Every pack is a bed with 3 kinds and a scheme of 3 colours, both found from its id and its hue (packBed), so a new pack needs
// nothing here; the word picks one of the 3 kinds.
// A kind is either rings of petals (p, l, m) or a drawing of its own (d); u is its kind of bud, and a succulent (s) has none:
// its own drawing does every stage.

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
// f: 0 full, 1 open, 2 special, 3 a succulent rosette, 4 another succulent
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
    m: 'bud',
    u: 'scaly',
    f: 0
  }, // dahlia
  {
    p: 0,
    l: [
      [13, 47, 8, 0],
      [13, 42, 7.5, 14]
    ],
    m: 'disc',
    u: 'flat',
    f: 0
  }, // gerbera
  {
    p: 1,
    l: [
      [3, 49, 23, 60],
      [3, 48, 23, 0]
    ],
    m: 'star',
    u: 'long',
    f: 1
  }, // lily
  { p: 2, l: [[5, 47, 25, 0]], m: 'deep', f: 1 }, // hibiscus
  {
    p: 0,
    l: [
      [6, 46, 24, 0],
      [6, 37, 20, 30],
      [5, 27, 16, 8],
      [4, 17, 11, 40]
    ],
    m: 'curl',
    f: 0
  }, // camellia
  {
    p: 0,
    l: [
      [8, 46, 18, 0],
      [5, 36, 17, 20]
    ],
    m: 'dark',
    u: 'nod',
    f: 1
  }, // anemone
  {
    p: 1,
    l: [
      [10, 47, 11, 0],
      [24, 31, 1.8, 0]
    ],
    m: 'crown',
    u: 'twist',
    f: 2
  }, // passion flower
  {
    p: 2,
    l: [
      [8, 47, 15, 0],
      [8, 35, 12, 22],
      [6, 23, 9, 0]
    ],
    m: 'disc',
    u: 'flat',
    f: 0
  }, // zinnia
  // the kinds with a drawing of their own
  { p: 0, d: poppy, f: 1, u: 'nod' },
  { p: 2, d: primrose, f: 1, u: 'round' },
  { p: 0, d: pinwheel, f: 1, u: 'twist' },
  { p: 2, d: pink, f: 1, u: 'long' },
  { p: 1, d: starFlower, f: 1, u: 'nod', g: [5, 42, 7, 36] },
  { p: 0, d: pansy, f: 2, u: 'round' },
  { p: 0, d: orchid, f: 2, u: 'long', g: [3, 42, 9, 36] },
  { p: 0, d: iris, f: 2, u: 'twist', g: [3, 46, 10, 0] },
  { p: 0, d: petunia, f: 2, u: 'twist' },
  { p: 1, d: daffodil, f: 2, u: 'long' },
  { p: 0, d: spoonDaisy, f: 1, u: 'flat', g: [6, 32, 9, 15] },
  { p: 1, d: sunflower, f: 0, u: 'scaly' },
  { p: 1, d: spider, f: 0, u: 'flat', g: [6, 36, 10, 0] },
  { p: 0, d: pompom, f: 0, u: 'scaly' },
  { p: 0, d: hydrangea, f: 0, u: 'bunch', g: [5, 53, 17, 20] },
  { p: 1, d: allium, f: 2, u: 'bunch', g: [0, 0, 0, 0] },
  // succulents
  { d: echeveria, f: 3, s: 1 },
  { d: houseleek, f: 3, s: 1 },
  { p: 1, d: cactus, f: 4, s: 1 },
  { d: zebra, f: 4, s: 1 },
  { p: 0, d: livingStone, f: 4, s: 1 },
  { d: spiralAloe, f: 3, s: 1 }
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
// ---------- kinds with a drawing of their own ----------
// T: c colours, h hue, h2 a second hue, r random, w wilting, n stage 0–2, k size (opening is smaller), j(x) a shake of ±x when wilting
// a smooth closed line around 0,0: n points, rad(i) how far out each one is
const pLoop = (n, rad) => {
  const q = Array.from({ length: n }, (_, i) => {
      const a = (Math.PI * 2 * i) / n,
        R = rad(i);
      return [Math.sin(a) * R, -Math.cos(a) * R];
    }),
    mid = i => `${f1((q[i % n][0] + q[(i + 1) % n][0]) / 2)} ${f1((q[i % n][1] + q[(i + 1) % n][1]) / 2)}`;
  return `M${mid(n - 1)}${q.map(([x, y], i) => `Q${f1(x)} ${f1(y)} ${mid(i)}`).join('')}Z`;
};
const pEdge = (col, wd = 1.1) => ` stroke="${col}" stroke-width="${wd}" stroke-linejoin="round"`;

// many small dots in one path: cheap to draw
const pDots = (at, col, wd) => pL(at.map(([x, y]) => `M${f1(x)} ${f1(y)}h0`).join(''), col, wd);
// a ring of petals that can shake when wilting: f(i) draws one
const pTurn = (n, j, off, f) =>
  Array.from(
    { length: n },
    (_, i) => `<g transform="rotate(${f1((360 * i) / n + off + j(10))})">${f(i)}</g>`
  ).join('');
const pBig = (k, d) => `<g transform="scale(${k})">${d}</g>`;

// four big crinkled petals, a dark blotch on each, a round seed pod
function poppy({ c, h, k, j }) {
  const one = l =>
      pP(
        'M0 0C-20-4-37-20-34-35C-30-44-22-41-17-46C-10-50-5-45 0-48C6-50 11-45 17-46C24-46 31-43 34-35C37-20 20-4 0 0Z',
        c(h, 86, l),
        pEdge(c(h, 80, l - 17))
      ) +
      pL('M-12-24L-19-37M0-26V-41M12-24L19-37', c(h, 86, l - 9), 1.6) +
      pP('M0 0C-12-4-15-14-9-21C-5-17 5-17 9-21C15-14 12-4 0 0Z', c(h - 20, 50, 15)),
    pair = (l, off) => pTurn(2, j, off, () => one(l));
  return pBig(
    k,
    pair(50, 0) +
      pair(58, 90) +
      pDots(
        Array.from({ length: 18 }, (_, i) => [Math.sin(i * 0.349) * 13, Math.cos(i * 0.349) * 13]),
        c(h - 20, 40, 12),
        3.2
      ) +
      pC(0, 0, 8, c(76, 36, 62), pEdge(c(80, 36, 34))) +
      pRing(8, pL('M0-1.500V-6', c(80, 40, 32), 1.3))
  );
}
// five hearts with a light edge, a star-shaped eye
const HEART_PETAL = 'M0 0C-9-12-28-26-22-41C-17-50-5-49 0-39C5-49 17-50 22-41C28-26 9-12 0 0Z';
function primrose({ c, h, k, j }) {
  return pBig(
    k,
    pTurn(
      5,
      j,
      0,
      () =>
        pP(HEART_PETAL, c(h, 84, 86), pEdge(c(h, 62, 48))) +
        `<g transform="translate(0 -3) scale(.8)">${pP(HEART_PETAL, c(h, 82, 58))}</g>`
    ) +
      pRing(5, pP(PETAL[1](23, 8), c(48, 96, 62), pEdge(c(36, 90, 48)))) +
      pC(0, 0, 4.6, c(32, 92, 48)) +
      pC(0, 0, 2, c(70, 60, 74))
  );
}
// five petals all leaning the same way, light outside, dark at the heart
function pinwheel({ c, h, h2, k, j }) {
  const leaf = 'M0 0C-9-10-17-28-8-41C0-52 23-49 29-34C33-22 17-8 0 0Z';
  return pBig(
    k,
    pTurn(
      5,
      j,
      0,
      () =>
        pP(leaf, c(h, 82, 82), pEdge(c(h, 60, 50))) +
        pL('M0-20C-1-30 4-38 12-42', c(h, 76, 68), 1.8) +
        `<g transform="scale(.6)">${pP(leaf, c(h2, 86, 54))}</g><g transform="scale(.33)">${pP(leaf, c(h2, 84, 32))}</g>`
    ) + pC(0, 0, 2.4, c(48, 96, 66))
  );
}
// five wide petals with a fringe, a dark ring
const FRINGE =
  'M0 0C-7-12-23-24-26-37L-20-39L-20-46L-13.500-43L-10-50L-4.500-45L0-51L4.500-45L10-50L13.500-43L20-46L20-39L26-37C23-24 7-12 0 0Z';
function pink({ c, h, k, j }) {
  return pBig(
    k,
    pTurn(
      5,
      j,
      0,
      () =>
        pP(FRINGE, c(h, 80, 74), pEdge(c(h, 66, 48))) +
        pL('M-8-29L-12-37M0-30V-40M8-29L12-37', c(h, 76, 62), 1.5)
    ) +
      pRing(5, `<g transform="scale(.53)">${pP(FRINGE, c(h - 8, 82, 34))}</g>`) +
      pC(0, 0, 8, c(h, 70, 88)) +
      pL('M0 0C-2-5-7-6-8-11M0 0C4-4 4-8 9-9', c(0, 0, 100), 1.8) +
      pC(0, 0, 2.2, c(h, 76, 50))
  );
}
// five sharp, narrow petals with gaps, a dark stripe, a small cone
function starFlower({ c, h, h2, k, j }) {
  return pBig(
    k,
    pTurn(
      5,
      j,
      0,
      () =>
        pP('M0 0C-15-12-13-28 0-51C13-28 15-12 0 0Z', c(h, 82, 64), pEdge(c(h, 72, 40))) +
        pP(PETAL[1](44, 4.5), c(h, 82, 38))
    ) +
      pRing(5, pP('M0 0L-6-10Q0-15 6-10Z', c(h, 40, 97), pEdge(c(h, 40, 66), 1))) +
      pRing(5, pP('M0-1L-3.500-5L0-13L3.500-5Z', c(h2, 60, 24)), 36) +
      pC(0, 0, 3.6, c(h2, 60, 36))
  );
}
// five round, overlapping petals, two of them in the second colour; a light heart with fine dark lines
function pansy({ c, h, h2, k, j }) {
  const one = (a, L, B, hh, l, lines) =>
    `<g transform="rotate(${f1(a + j(9))})">${pP(PETAL[0](L, B), c(hh, 78, l), pEdge(c(hh, 72, l - 20)))}<g transform="translate(0 -1) scale(.84)">${pP(PETAL[0](L, B), c(hh, 82, l + 13))}</g>${lines ? pP(PETAL[0](L * 0.5, B * 0.6), c(50, 92, 80)) + pL(`M0-7V${f1(-L * 0.62)}M-2.500-7L${f1(-B * 0.24)} ${f1(-L * 0.54)}M2.500-7L${f1(B * 0.24)} ${f1(-L * 0.54)}`, c(h2, 70, 26), 1.5) : ''}</g>`;
  return pBig(
    k,
    one(-36, 48, 33, h2, 44) +
      one(36, 48, 33, h2, 44) +
      one(-106, 46, 32, h, 52, 1) +
      one(106, 46, 32, h, 52, 1) +
      one(180, 46, 37, h, 56, 1) +
      pC(0, 0, 5, c(40, 96, 54), pEdge(c(32, 86, 38))) +
      pC(0, 0, 1.8, c(70, 60, 76))
  );
}
// three big hanging petals with a striped tongue, three small upright ones between them
function iris({ c, h, h2, k, j }) {
  return pBig(
    k,
    pTurn(
      3,
      j,
      60,
      () =>
        pP(
          'M0 0C-7-10-9-16-17-24C-28-35-19-50 0-50C19-50 28-35 17-24C9-16 7-10 0 0Z',
          c(h, 78, 48),
          pEdge(c(h, 74, 29))
        ) +
        pP(PETAL[0](38, 12), c(h, 60, 93)) +
        pL('M0-20V-42M-3-20L-10-40M3-20L10-40M-4-18L-15-34M4-18L15-34', c(h, 74, 32), 1.3) +
        pP(PETAL[0](25, 5), c(44, 96, 56))
    ) +
      pTurn(
        3,
        j,
        0,
        () => pP(PETAL[2](38, 15), c(h2, 74, 72), pEdge(c(h2, 62, 46))) + pL('M0-12V-26', c(h2, 70, 56), 1.5)
      ) +
      pRing(3, pP(PETAL[2](17, 7), c(h, 74, 74), pEdge(c(h, 62, 44))), 60) +
      pC(0, 0, 3, c(h, 74, 40))
  );
}
// six pointed petals behind a big frilled cup in the second colour
function daffodil({ c, h, h2, n, k, j }) {
  const cup = f => pLoop(28, i => f * (i % 2 ? 0.9 : 1.1));
  return pBig(
    k,
    pTurn(
      6,
      j,
      0,
      i =>
        pP(PETAL[1](50, i % 2 ? 21 : 19), c(h, 80, i % 2 ? 82 : 76), pEdge(c(h, 62, 52))) +
        pL('M0-24V-42', c(h, 70, 64), 1.5)
    ) +
      pP(cup(23), c(h2, 92, 58), pEdge(c(h2, 84, 36), 1.3)) +
      pRing(14, pL('M0-14V-20', c(h2, 86, 44), 1.4)) +
      pP(cup(14.5), c(h2, 86, 34)) +
      (n > 1 ? pRing(6, pC(0, -5, 2.1, c(50, 96, 66))) + pC(0, 0, 2.4, c(70, 60, 74)) : '')
  );
}
// thin petals with a round spoon at the end, air between them
function spoonDaisy({ c, h, h2, k, j }) {
  return pBig(
    k,
    pTurn(
      12,
      j,
      0,
      () =>
        pP('M-2 0L-2.200-28C-9-34-8-49 0-49C8-49 9-34 2.200-28L2 0Z', c(h, 82, 64), pEdge(c(h, 72, 40))) +
        pE(0, -39.5, 3.4, 5.5, c(h, 88, 84))
    ) +
      pC(0, 0, 12, c(h2, 74, 32)) +
      pDots(
        Array.from({ length: 12 }, (_, i) => [Math.sin(i * 0.5236) * 9, Math.cos(i * 0.5236) * 9]),
        c(46, 96, 60),
        3.6
      ) +
      pC(0, 0, 5, c(36, 92, 52))
  );
}
// a huge dark middle full of seeds, a short fringe of pointed petals
function sunflower({ c, h, k, j }) {
  const seeds = (a, b) =>
    Array.from({ length: b - a }, (_, i) => [
      Math.sin((i + a) * 2.4) * 4.1 * Math.sqrt(i + a),
      Math.cos((i + a) * 2.4) * 4.1 * Math.sqrt(i + a)
    ]);
  return pBig(
    k,
    pTurn(15, j, 12, () => pP(PETAL[1](50, 9), c(h, 84, 46), pEdge(c(h, 78, 30)))) +
      pTurn(15, j, 0, () => pP(PETAL[1](47, 8.5), c(h + 8, 90, 62), pEdge(c(h, 78, 40)))) +
      pC(0, 0, 30, c(22, 52, 17)) +
      pDots(seeds(16, 46), c(26, 56, 38), 3.6) +
      pDots(seeds(0, 16), c(40, 70, 56), 3.4)
  );
}
// very many thin, curling petals
function spider({ c, h, k, j, r, w }) {
  const ring = (m, L, off, l, wd) => {
    const d = Array.from({ length: m }, (_, i) => {
      const a = ((360 * i) / m + off + r() * 9 + j(12)) * (Math.PI / 180),
        R = L * (0.88 + r() * 0.2) * (w ? 0.9 : 1),
        pt = (t, f) => `${f1(Math.sin(a + t) * R * f)} ${f1(-Math.cos(a + t) * R * f)}`;
      return `M0 0C${pt(-0.16, 0.4)} ${pt(-0.2, 0.8)} ${pt(0.06, 1)}Q${pt(0.24, 1.08)} ${pt(0.27, 0.9)}`;
    }).join('');
    return pL(d, c(h, 78, l - 24), wd + 2.2) + pL(d, c(h + (60 - l) / 3, 84, l), wd);
  };
  return pBig(
    k,
    ring(20, 46, 0, 54, 3.2) + ring(17, 36, 9, 64, 3.1) + ring(12, 25, 4, 74, 3) + ring(7, 13, 0, 84, 2.8)
  );
}
// an airy globe of tiny stars on thin spokes
function allium({ c, h, n, k, j, r, w }) {
  const star =
      'M0-9L2.200-3.200L8.600-2.800L3.600 1.200L5.300 7.300L0 3.900L-5.300 7.300L-3.600 1.200L-8.600-2.800L-2.200-3.200Z',
    at = [
      [13, 41, 0],
      [9, 27, 16],
      [5, 13, 0]
    ].flatMap(([m, R, off]) =>
      Array.from({ length: m }, (_, q) => {
        const a = ((360 * q) / m + off + r() * 8 + j(14)) * (Math.PI / 180);
        return [Math.sin(a) * R, -Math.cos(a) * R];
      })
    );
  return pBig(
    k,
    pL(at.map(([x, y]) => `M0 0L${f1(x)} ${f1(y)}`).join(''), c(104, 32, 46), 1.5) +
      at
        .map(([x, y], i) =>
          w && r() < 0.15
            ? ''
            : pAt(
                x,
                y,
                r() * 72,
                n > 1 ? 1 : 0.85,
                pP(star, c(h + (i % 3) * 9, 74, 60 - y * 0.2 + (i % 2) * 6), pEdge(c(h, 66, 36), 1)) +
                  pC(0, 0, 1.8, c(50, 90, 82))
              )
        )
        .join('') +
      pC(0, 0, 3.4, c(104, 36, 40))
  );
}
// one joined, wavy funnel: light stripes, a deep throat
function petunia({ c, h, n, k, j }) {
  const R = 47 * k,
    lobe = Array.from({ length: 5 }, () => 1 + j(0.13)),
    wave = [1.03, 1.06, 0.99, 0.84, 0.99, 1.06],
    rim = f => pLoop(30, i => R * f * wave[i % 6] * lobe[Math.floor(((i + 3) % 30) / 6)]);
  return (
    pP(rim(1), c(h, 82, 76), pEdge(c(h, 70, 44))) +
    pP(rim(0.87), c(h, 82, 52)) +
    pRing(5, pL(`M0 ${f1(-12 * k)}L0 ${f1(-36 * k)}`, c(h - 8, 82, 38), 1.8), 36) +
    pRing(5, pP(PETAL[1](43 * k, 8 * k), c(h + 6, 90, 88)), 6) +
    pRing(5, pL(`M0 ${f1(-15 * k)}V${f1(-33 * k)}`, c(h, 70, 66), 1.3), 6) +
    pC(0, 0, 13.5 * k, c(h - 6, 84, 36)) +
    pC(0, 1.2, 10 * k, c(h - 14, 80, 20)) +
    (n > 1 ? pRing(3, pC(0, -3.6, 2.5, c(48, 95, 62))) : '')
  );
}
// five long petals with a light edge and spots, a small frilled lip where the sixth would be
function orchid({ c, h, h2, k, j }) {
  const one = (a, B, l) =>
      `<g transform="rotate(${f1(a + j(10))})">${pP(PETAL[1](50, B), c(h, 76, 88), pEdge(c(h, 60, 52)))}<g transform="translate(0 -1) scale(.82)">${pP(PETAL[1](50, B), c(h, 78, l))}</g>${pDots(
        [
          [0, -12],
          [-4, -18],
          [4, -18],
          [0, -24],
          [-5, -27],
          [5, -27],
          [0, -33]
        ],
        c(h, 76, 36),
        3
      )}</g>`,
    lip = (f, x) => pLoop(20, i => f * (i % 2 ? 0.88 : 1.1) * (i > 5 && i < 15 ? x : 0.85));
  return pBig(
    k,
    one(0, 20, 66) +
      one(142, 20, 66) +
      one(-142, 20, 66) +
      one(72, 24, 72) +
      one(-72, 24, 72) +
      `<g transform="translate(0 11)">${pP(lip(16, 1.15), c(h2, 84, 78), pEdge(c(h2, 72, 40)))}${pP(lip(11, 1.2), c(h2, 84, 50))}${pP('M-5-7C-6 2-4 8 0 10C4 8 6 2 5-7Z', c(48, 96, 62))}</g>` +
      pP('M-5.500 3C-7-8 7-8 5.500 3C3 6-3 6-5.500 3Z', c(h, 50, 97), pEdge(c(h, 50, 60)))
  );
}
// a tight ball of tiny petals, lighter on the side of the light
function pompom({ c, h, n, k, j, r, w }) {
  const rings =
    n > 1
      ? [
          [17, 37],
          [14, 29],
          [11, 20.5],
          [7, 12],
          [3, 4]
        ]
      : [
          [13, 34],
          [10, 23],
          [7, 12],
          [3, 4]
        ];
  return (
    pC(0, 0, 38 * k, c(h, 78, 32)) +
    rings
      .map(([m, R], i) =>
        Array.from({ length: m }, (_, q) => {
          if (w && i < 2 && r() < 0.2) return '';
          const a = (360 * q) / m + i * 11 + j(9),
            t = (a * Math.PI) / 180,
            li = 54 + i * 3 + (R / 37) * 13 * (Math.cos(t) * 0.75 - Math.sin(t) * 0.6);
          return `<g transform="rotate(${f1(a)})">${pP(`M-5 ${f1(5 - R)}C-10 ${f1(-5 - R)}-5 ${f1(-11 - R)} 0 ${f1(-10.5 - R)}C5 ${f1(-11 - R)} 10 ${f1(-5 - R)} 5 ${f1(5 - R)}Z`, c(h + i * 4, 80, li), pEdge(c(h, 78, li - 17), 1.3))}</g>`;
        }).join('')
      )
      .join('')
      .replace(/^/, `<g transform="scale(${k})">`) +
    '</g>'
  );
}
// a dome of small four-petalled flowers in two shades
const FOUR =
  'M0 0C-7-3-8-11-3-12Q0-12.500 3-12C8-11 7-3 0 0C3-7 11-8 12-3Q12.500 0 12 3C11 8 3 7 0 0C7 3 8 11 3 12Q0 12.500-3 12C-8 11-7 3 0 0C-3 7-11 8-12 3Q-12.500 0-12-3C-11-8-3-7 0 0Z';
function hydrangea({ c, h, h2, n, k, j, r, w }) {
  const near = h + (h2 > h ? 26 : -26),
    at = [
      [10, 33, 0],
      [6, 17.5, 20],
      [1, 0, 0]
    ].flatMap(([m, R, off]) =>
      Array.from({ length: m }, (_, q) => [((360 * q) / m + off) * (Math.PI / 180), R])
    );
  return (
    pC(0, 0, 36 * k, c(h, 62, 34)) +
    at
      .map(([a, R], i) => {
        if (w && r() < 0.18) return '';
        const x = Math.sin(a) * R * k,
          y = -Math.cos(a) * R * k,
          li = 66 - y * 0.2 - x * 0.1 + r() * 6,
          hh = petalHue(r() < 0.5 ? h : near),
          z = (n > 1 ? 1.06 : i % 3 ? 0.5 : 0.82) * (1 + j(0.15));
        return pAt(
          x,
          y,
          r() * 90,
          f1(z * 100) / 100,
          `${pP(FOUR, c(hh, 72, li), pEdge(c(hh, 62, li - 22)))}${pC(0, 0, 2.2, c(hh, 60, 94))}`
        );
      })
      .join('')
  );
}
// the colours a succulent can have: [hue, saturation, lightness, hue of its edges and tips]; a flower on it takes the pack's colour
const SUCCU = [
  [158, 38, 48, 338],
  [184, 42, 54, 326],
  [214, 48, 64, 335],
  [266, 40, 66, 318],
  [338, 56, 72, 322],
  [14, 66, 72, 346]
];
// few thick, spoon-like leaves with a small sharp tip and a light edge
function echeveria(T) {
  const { c, n, j, w } = T,
    [a, s, l, tip] = T.body,
    leaf = (L, B) =>
      `M0 0C${f1(-B * 0.5)} ${f1(-L * 0.3)} ${f1(-B * 1.25)} ${f1(-L * 0.8)} ${f1(-B * 0.4)} ${f1(-L * 0.93)}Q${f1(-B * 0.12)} ${f1(-L * 0.95)} 0 ${f1(-L * 1.05)}Q${f1(B * 0.12)} ${f1(-L * 0.95)} ${f1(B * 0.4)} ${f1(-L * 0.93)}C${f1(B * 1.25)} ${f1(-L * 0.8)} ${f1(B * 0.5)} ${f1(-L * 0.3)} 0 0Z`,
    rings = [
      [7, 46, 17, 0],
      [6, 36, 15, 24],
      [5, 26, 12, 0],
      [4, 17, 8.5, 30],
      [3, 9, 5, 0]
    ].slice([2, 1, 0][n]);
  return rings
    .map(([m, L, B, off], i) =>
      pTurn(m, j, off, () => {
        const li = l - 8 + (i + 2 - n) * 5;
        return (
          pP(leaf(L, w ? B * 0.84 : B), c(tip, 78, 80), pEdge(c(a, s, l - 24))) +
          `<g transform="translate(0 ${f1(-L * 0.03)}) scale(.86)">${pP(leaf(L, w ? B * 0.84 : B), c(a, s + 6, li))}</g>` +
          (L > 20 ? pP(PETAL[0](L * 0.78, B * 0.34), c(a, s + 8, Math.min(90, li + 11))) : '')
        );
      })
    )
    .join('');
}
// a tight, pointed rosette with small ones around it
const pStar = (n, R, q) => {
  const at = Array.from({ length: n * 2 }, (_, i) => {
    const a = (Math.PI * i) / n,
      x = i % 2 ? q : R;
    return `${f1(Math.sin(a) * x)} ${f1(-Math.cos(a) * x)}`;
  });
  return `M${at.join('L')}Z`;
};
function houseleek(T) {
  const { c, n, j } = T,
    [a, s, l, tip] = T.body,
    dark = pEdge(c(a, s, l - 26)),
    baby =
      pP(pStar(9, 14, 9), c(tip, 66, 60), dark) +
      pP(pStar(8, 10.5, 7), c(a, s + 6, l), pEdge(c(a, s, l - 20), 0.9)) +
      pP(pStar(6, 6, 3.6), c(a, s + 8, l + 12)),
    rings = [
      [13, 34, 7.5, 0],
      [11, 26, 7, 14],
      [8, 18, 6, 0],
      [5, 10, 4.5, 20]
    ];
  return (
    pRing([0, 3, 6][n], `<g transform="translate(0 ${[0, -31, -37][n]})">${baby}</g>`, 10) +
    pBig(
      [0.72, 0.84, 1][n],
      pC(0, 0, 22, c(a, s, l - 24)) +
        rings
          .map(([m, L, B, off], i) =>
            pTurn(
              m,
              j,
              off,
              () =>
                pP(PETAL[1](L, B), c(tip, 66, 56 + i * 4), dark) +
                (i < 3 ? pP(PETAL[1](L * 0.8, B * 0.84), c(a, s + 6, l - 2 + i * 5)) : '')
            )
          )
          .join('')
    )
  );
}
// narrow, stiff leaves with light stripes across
function zebra(T) {
  const { c, n, j } = T,
    [a, s, l, tip] = T.body,
    rings = [
      [9, 50, 9, 0],
      [8, 40, 8.5, 20],
      [6, 29, 8, 0],
      [4, 17, 6, 20]
    ].slice([2, 1, 0][n]);
  return rings
    .map(([m, L, B, off], i) => {
      const li = l - 16 + (i + 2 - n) * 5,
        bars = [0.34, 0.46, 0.58, 0.7, 0.8]
          .map(
            (t, q) =>
              `M${f1(-B * [0.58, 0.54, 0.46, 0.34, 0.2][q])} ${f1(-L * t)}h${f1(B * [1.16, 1.08, 0.92, 0.68, 0.4][q])}`
          )
          .join('');
      return pTurn(
        m,
        j,
        off,
        () =>
          pP(PETAL[1](L, B), c(a, s + 6, li), pEdge(c(a, s, l - 32))) +
          pL(bars, c(a, 50, 93), 1.9) +
          pP(`M0 ${f1(-L)}L${f1(-B * 0.24)} ${f1(-L * 0.85)}h${f1(B * 0.48)}Z`, c(tip, 82, 54))
      );
    })
    .join('');
}
// two fat half-moons with a patterned top, a daisy out of the slit
function livingStone({ c, h, body, n, j, r }) {
  const [a, s, l, tip] = body,
    half = z => {
      const at = Array.from({ length: 11 }, (_, i) => {
        const t = -1.15 + i * 0.23;
        return [Math.sin(t) * (i % 2 ? 33 : 24) + r() * 3, -7 - Math.cos(t) * (i % 2 ? 27 : 16) + r() * 3];
      });
      return `<g transform="rotate(${z})">${pP('M-46-4C-47-34-24-47 0-47C24-47 47-34 46-4C40 1-40 1-46-4Z', c(a, s, l + 6), pEdge(c(a, s, l - 26), 1.4))}${pP('M-37-9C-42-16-34-25-28-31C-22-40-10-35 0-40C10-35 22-40 28-31C34-25 42-16 37-9C30-4 24-11 16-7C8-3 5-10-3-7C-10-4-16-11-22-7C-28-4-33-5-37-9Z', c(a, s + 4, l - 12))}${pDots(at, c(a, s + 20, l + 22), 4.4)}${pDots(
        at.filter((_, i) => i % 3 === 1),
        c(tip, 74, 58),
        2.8
      )}</g>`;
    };
  return (
    `<g transform="rotate(38) scale(${[0.62, 0.82, 1][n]})">` +
    half(0) +
    half(180) +
    pP('M-46 0C-25-5 25-5 46 0C25 5-25 5-46 0Z', c(a, s, l - 32)) +
    '</g>' +
    (n > 1
      ? pTurn(20, j, 0, () => pP(PETAL[0](31, 5), c(h, 86, 72), pEdge(c(h, 70, 46), 0.9))) +
        pRing(13, pP(PETAL[0](20, 4), c(h, 88, 90)), 10) +
        pC(0, 0, 7.5, c(44, 96, 56)) +
        pC(0, 0, 3, c(32, 92, 44))
      : n
        ? pRing(7, pP(PETAL[1](14, 5), c(h, 84, 64), pEdge(c(h, 72, 40)))) + pC(0, 0, 3, c(h, 88, 84))
        : '')
  );
}
// pointed leaves that wind outwards in six arms, light and dark in turn, with coloured tips
function spiralAloe(T) {
  const { c, n, j } = T,
    [a, s, l, tip] = T.body,
    m = [5, 6, 8][n],
    L0 = [30, 39, 50][n];
  return Array.from({ length: m }, (_, i) => {
    const t = i / m,
      L = L0 * (1 - t * 0.9),
      B = L * 0.27;
    return pTurn(
      6,
      j,
      i * 15,
      q =>
        pP(
          `M0 0L${f1(-B)} ${f1(-L * 0.45)}Q${f1(-B * 0.7)} ${f1(-L * 0.76)} 0 ${f1(-L)}Q${f1(B * 0.7)} ${f1(-L * 0.76)} ${f1(B)} ${f1(-L * 0.45)}Z`,
          c(a, s + 4, l + (q % 2 ? 12 : -12)),
          pEdge(c(a, s, l - 30))
        ) +
        pP(
          `M0 ${f1(-L)}L${f1(-B * 0.4)} ${f1(-L * 0.83)}Q0 ${f1(-L * 0.77)} ${f1(B * 0.4)} ${f1(-L * 0.83)}Z`,
          c(tip, 78, 54)
        )
    );
  }).join('');
}

// a round ball with ribs and light spines, a flower on top
function cactus({ c, h, body, n, j, w }) {
  const R = [27, 38, 47][n],
    m = [8, 10, 12][n],
    [a, s, l] = body,
    spine = y =>
      `M-2.800 ${f1(y - 1.6)}l5.600 3.200M-2.800 ${f1(y + 1.6)}l5.600-3.200M0 ${f1(y - 3.2)}v6.400`,
    rows = n ? [0.66, 0.9] : [0.5, 0.85];
  return (
    pP(
      pLoop(m * 2, i => R * (i % 2 ? (w ? 0.78 : 0.86) : 1.07)),
      c(a, s, l - 14),
      pEdge(c(a, s + 6, l - 26), 1.4)
    ) +
    pRing(
      m,
      pP(PETAL[0](R * 0.99, (R * 3.3) / m), c(a, s, l)) +
        pP(PETAL[0](R * 0.92, (R * 1.3) / m), c(a, s + 4, l + 13)) +
        pL(rows.map(f => spine(-R * f)).join(''), c(48, 70, 95), 1.1)
    ) +
    (n > 1
      ? Array.from(
          { length: 10 },
          (_, q) =>
            `<g transform="rotate(${f1(q * 36 + j(14))})">${pP(PETAL[1](25, 7.5), c(h, 84, 56), pEdge(c(h, 76, 40)))}</g>`
        ).join('') +
        pRing(8, pP(PETAL[1](17, 5.5), c(h + 8, 90, 76)), 18) +
        pC(0, 0, 5.5, c(46, 96, 58)) +
        pRing(6, pC(0, -4.6, 1.3, c(34, 92, 46)))
      : n
        ? pRing(5, pP(PETAL[1](12, 5), c(h, 82, 54), pEdge(c(h, 76, 38)))) + pC(0, 0, 3, c(h, 84, 72))
        : pC(0, 0, 4, c(48, 60, 90)))
  );
}

// ---------- buds ----------
function bloomBud(u, c, h, sepals) {
  const g0 = c(128, 44, 30),
    g1 = c(116, 46, 42),
    g2 = c(108, 46, 54);
  // flat button: a wheel of short green tips around a flat, coloured middle
  if (u === 'flat')
    return (
      pRing(13, pP(PETAL[1](31, 6), g0)) +
      pRing(13, pP(PETAL[1](26, 5.5), g1), 14) +
      pC(0, 0, 17, c(h, 78, 40)) +
      pRing(11, pP(PETAL[0](16, 4), c(h, 84, 60)), 5) +
      pC(0, 0, 5, c(h, 78, 38))
    );
  // twisted: a rolled-up flower, seen from the side
  if (u === 'twist')
    return (
      pP('M-4 28C-20 6-13-20 3-40C16-20 20 6 4 28Z', c(h, 80, 54), pEdge(c(h, 74, 36), 1.6)) +
      pL('M-13 8C-4 4 6-8 8-27M-10 20C2 14 14 2 15-10M-12-6C-7-10 0-20 2-34', c(h, 84, 78), 2.6) +
      pP(
        'M0 36C-15 30-19 14-15 4C-10 12-6 15-4 20C-3 12-2 6 0 1C2 6 3 12 4 20C6 15 10 12 15 4C19 14 15 30 0 36Z',
        g1,
        pEdge(g0, 1.6)
      )
    );
  // long: a smooth, pointed bud with a seam, on two small leaves
  if (u === 'long')
    return (
      pAt(0, 24, 62, 1, pP(PETAL[1](27, 9), g1, pEdge(g0))) +
      pAt(0, 24, -62, 1, pP(PETAL[1](27, 9), g1, pEdge(g0))) +
      pP('M0 30C-25 22-20-14 0-36C20-14 25 22 0 30Z', c(h, 74, 70), pEdge(c(h, 66, 44), 1.6)) +
      pP('M0 30C-9 18-9-10 0-36C9-10 9 18 0 30Z', c(h, 78, 84)) +
      pL('M0 24V-22', c(h, 70, 56), 1.8)
    );
  // scaly: fat, in rows of green scales, colour at the top
  if (u === 'scaly')
    return (
      pC(0, 0, 27, g0) +
      [
        [11, 21, 0],
        [9, 14, 20]
      ]
        .map(([m, R, off], i) =>
          pRing(
            m,
            pP(
              `M-8 ${4 - R}C-8 ${-5 - R}-3 ${-9 - R} 0 ${-11 - R}C3 ${-9 - R} 8 ${-5 - R} 8 ${4 - R}Z`,
              i ? g2 : g1,
              pEdge(g0, 1.5)
            ),
            off
          )
        )
        .join('') +
      pC(0, 0, 12, c(h, 80, 40)) +
      pRing(7, pP(PETAL[0](12, 4.5), c(h, 84, 62), pEdge(c(h, 76, 42), 0.9)))
    );
  // a bunch of tiny round buds
  if (u === 'bunch')
    return (
      sepals(5, 40, 14, 20) +
      [
        [8, 19],
        [1, 0],
        [4, 8]
      ]
        .map(([m, R], i) =>
          pRing(
            m,
            pC(0, -R, 7, i ? c(h, 74, 64) : g2, pEdge(i ? c(h, 66, 42) : g0, 1.4)) +
              pC(-1.6, -R - 2, 2.2, i ? c(h, 80, 84) : c(h, 70, 72)),
            i * 22
          )
        )
        .join('')
    );
  // nodding: a hairy bud hanging from a bent stalk, colour where it splits
  if (u === 'nod')
    return (
      pL('M-15 38C-22 4-18-28 3-27', g0, 4.2) +
      pL('M-10-14l-7-3M-11-2l-8 0M-7 10l-7 4M22-14l7-3M24-2l7 0M20 10l7 4M0 22l-3 7M12 22l3 7', g1, 1.6) +
      pP('M6-28C-12-25-16 4 6 27C28 4 24-25 6-28Z', g1, pEdge(g0, 1.6)) +
      pP('M6-16C0-6 0 12 6 27C12 12 12-6 6-16Z', c(h, 84, 56), pEdge(c(h, 76, 36), 1))
    );
  // round: green all round, a little colour in the middle
  return (
    sepals(5, 33, 13, 36) +
    pC(0, 0, 21, c(h, 78, 46)) +
    pRing(5, pP('M0 3C-17-2-18-19 0-25C12-19 12-5 0 3Z', g1, pEdge(g0, 1.6))) +
    pC(0, 0, 12.5, c(h, 84, 56)) +
    pL('M0 1C2-3-4-4-5 1C-5 6 5 6 6 0', c(h, 75, 36), 1.8)
  );
}

// ---------- the whole plant ----------
// rings of petals: the whole flower, or a smaller one with a closed middle while it opens
function petalRings(B, { c, h, n, k, r, w, j }) {
  const open = n > 1;
  return (
    B.l
      .map(([m, L, b, off], i) => {
        const thin = b < 3,
          hh = thin ? h + 150 : h + i * 7,
          li = Math.min(78, 45 + i * 9 + (B.l.length < 3 ? 6 : 0));
        return Array.from({ length: m }, (_, q) => {
          const L2 = L * k * (w ? 0.72 + r() * 0.3 : 1),
            a = (360 * q) / m + off + j(11);
          return `<g transform="rotate(${f1(a)})">${pP(PETAL[thin ? 0 : B.p](L2, b * k * (open ? 1 : 1.25)), c(hh, 82, li), thin ? '' : ` stroke="${c(hh, 76, li - 13)}" stroke-width="1.1"`)}${thin || b < 7 ? '' : pL(`M0 ${f1(-L2 * 0.42)}V${f1(-L2 * 0.8)}`, c(hh + 8, 90, Math.min(88, li + 15)), b > 14 ? 2.6 : 1.6)}</g>`;
        }).join('');
      })
      .join('') +
    (open
      ? bloomMid(B.m, c, h, 1)
      : pC(0, 0, 10, c(h, 78, 38)) +
        pRing(5, pP('M0 3C-9-1-9-11 0-14C7-11 7-3 0 3Z', c(h + 12, 85, 60), pEdge(c(h, 76, 42), 1))))
  );
}
// a pack's bed: one full, one open and one special kind, or (1 pack in 5) a rosette and two other succulents; its colours are the
// pack's own, one next to it and an accent
const hueGap = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const packBeds = {};
function packBed(id, hue) {
  const key = id + '/' + hue;
  if (packBeds[key]) return packBeds[key];
  const r = rng(id + 'soil'),
    of = f => BLOOMS.filter(b => b.f === f),
    pick = (list, not) => {
      const l = list.filter(b => b !== not);
      return l[Math.floor(r() * l.length)];
    },
    dry = r() < 0.2,
    one = pick(of(dry ? 3 : 0)),
    two = pick(of(dry ? 4 : 1)),
    three = pick(of(dry ? 4 : 2), two),
    h = petalHue(hue),
    // the colour next to it stays clear of the greens; the accent is well away from both
    step = (r() < 0.5 ? -1 : 1) * (28 + r() * 14),
    near = petalHue(h + step) === (h + step + 360) % 360 ? h + step : h - step,
    a = 100 + r() * 70,
    far = [a, -a, 180, 75, -75]
      .map(x => petalHue(h + x))
      .find(x => hueGap(x, h) > 65 && hueGap(x, near) > 50),
    hues = [h, petalHue(near), far === undefined ? petalHue(h + 180) : far],
    bodies = [];
  for (const x of hues)
    bodies.push(SUCCU.filter(b => !bodies.includes(b)).sort((a, b) => hueGap(a[0], x) - hueGap(b[0], x))[0]);
  const kinds = [one, two, three];
  // these three go rusty in coral, so such a bed is pink, with some purple and green (her pick, 1 Jan 2027)
  if (bodies[0] === SUCCU[5] && [houseleek, cactus, zebra].every(d => kinds.some(b => b.d === d))) {
    bodies.splice(0, 3, SUCCU[4], SUCCU[3], SUCCU[0]);
    hues.splice(0, 3, 345, 45, 262);
  }
  return (packBeds[key] = { kinds, hues, bodies });
}
function plantOfBlooms(c0, lv, w) {
  const r = rng(seedId(c0) + 'bl'),
    bed = packBed(c0.o, fam(c0.o).hue),
    B = bed.kinds[Math.floor(r() * 3)],
    q = [0, 0, 0, 0, 0, 1, 1, 1, 2, 2][Math.floor(r() * 10)],
    // a little lighter, darker or warmer than the next word's
    dh = r() * 16 - 8,
    dl = r() * 12 - 5,
    c1 = pCol(w),
    c = (x, s, l) => c1(x, s, l > 92 || l < 25 ? l : Math.min(94, l + dl)),
    h = petalHue(bed.hues[q] + dh),
    h2 = petalHue(bed.hues[q === 2 ? 0 : 2] + dh),
    // a pink living stone looks like a mouth, so it takes another of the bed's colours
    body = [bed.bodies[q], ...bed.bodies, SUCCU[3]].find(b => B.d !== livingStone || SUCCU.indexOf(b) < 4),
    turn = r() * 40 - 20,
    n = { shaky: 0, getting: 1, solid: 2 }[lv],
    T = {
      c,
      h: B.s && hueGap(h, body[0]) < 40 ? h2 : h,
      h2,
      body,
      r,
      w,
      n,
      k: n > 1 ? 1 : 0.7,
      j: x => (w ? r() * 2 * x - x : 0)
    },
    sepals = (m, L, b, off) =>
      pRing(
        m,
        pP(PETAL[1](L, b), c1(128, 44, 30)) + pL(`M0 ${f1(-L * 0.3)}V${f1(-L * 0.82)}`, c1(116, 46, 42), 1.8),
        off
      );
  let d;
  if (B.s) d = B.d(T);
  else if (!n) d = bloomBud(B.u, c, h, sepals);
  else
    d =
      (n > 1 ? sepals(...(B.g || [6, 50, 12, 15])) : sepals(...(B.g || [6, 46, 15, 0]))) +
      (B.d ? B.d(T) : petalRings(B, T));
  const k1 = [0.66, 0.76, box(c0.id).b >= 5 ? 1.18 : 0.98][n] * (w ? 0.94 : 1);
  return (
    pAt(50, w ? 55 : 56, turn, `${k1.toFixed(2)} ${(w ? k1 * 0.9 : k1).toFixed(2)}`, d) +
    (w && n && B.p !== undefined
      ? pAt(27, 107, 72, 0.5, pP(PETAL[B.p](28, 12), c(h, 80, 50))) +
        pAt(70, 110, -62, 0.42, pP(PETAL[B.p](28, 12), c(h, 80, 56)))
      : '')
  );
}
// the drawing of a word's plant
const plantArt = (c, lv, w) =>
  lv === 'need' ? '' : `<g transform="scale(.6)">${plantOfBlooms(c, lv, !!w)}${w ? pDrop : ''}</g>`;
