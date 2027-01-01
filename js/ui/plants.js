// ui/plants.js: The garden's plants: every word is a flower seen from above (Growing blooms, the only look since 1 Jan 2027).

// A word's flower is small at first and bigger with every box (her idea, 16 Dec 2026). Drawn in a 100 x 116 box, scaled to
// the 60 x 70 one that every plant picture uses; seeded by the word, so a word always has the same flower, in every pack.
// Stages: shaky = bud, getting = opening, solid = in flower; w = wilting (paler, hanging).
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
    m: 'disc',
    u: 'flat'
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
  }, // zinnia
  { p: 0, d: petunia, u: 'twist' },
  { p: 0, d: orchid, u: 'long', g: [3, 40, 9, 60] },
  { p: 0, d: pompom, u: 'scaly' },
  { p: 0, d: hydrangea, u: 'bunch', g: [5, 53, 17, 20] },
  { p: 1, d: cactus, s: 1 }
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
// three narrow petals, two wide wings, a lip in the second colour; spots
function orchid({ c, h, h2, n, k, j }) {
  const side = (a, L, B, l) => {
      const f = 1 - Math.abs(j(0.18));
      return `<g transform="rotate(${f1(a + j(12))})">${pP(PETAL[0](L * k * f, B * k), c(h, 74, l), pEdge(c(h, 66, l - 24)))}${pL(`M0 ${f1(-L * k * 0.3)}V${f1(-L * k * f * 0.82)}`, c(h, 80, l - 12), 1.3)}</g>`;
    },
    spots = [
      [17, -14, 2.3],
      [25, -10, 2.1],
      [25, -19, 2],
      [33, -14, 1.7],
      [18, -5, 1.8]
    ],
    dots = spots
      .flatMap(([x, y, q]) => [pC(x * k, y * k, q * k, c(h, 78, 40)), pC(-x * k, y * k, q * k, c(h, 78, 40))])
      .join('');
  return (
    side(0, 47, 14, 78) +
    side(n > 1 ? 134 : 124, 46, 14, 78) +
    side(n > 1 ? -134 : -124, 46, 14, 78) +
    side(n > 1 ? 72 : 52, n > 1 ? 47 : 42, n > 1 ? 30 : 24, 84) +
    side(n > 1 ? -72 : -52, n > 1 ? 47 : 42, n > 1 ? 30 : 24, 84) +
    (n > 1 ? dots : '') +
    // the lip: two small side lobes and a tongue
    pP(
      `M0 2C-16-4-18 12-7 13C-15 20-11 31 0 33C11 31 15 20 7 13C18 12 16-4 0 2Z`,
      c(h2, 84, 46),
      `${pEdge(c(h2, 80, 30))} transform="scale(${k})"`
    ) +
    pL(
      `M0 ${16 * k}V${27 * k}M${-4 * k} ${18 * k}L${-5 * k} ${24 * k}M${4 * k} ${18 * k}L${5 * k} ${24 * k}`,
      c(h2, 84, 28),
      1.5
    ) +
    pE(0, 7 * k, 5 * k, 3.4 * k, c(46, 96, 58)) +
    pP(`M-5 2C-6-7 6-7 5 2C3 5-3 5-5 2Z`, c(h, 50, 96), `${pEdge(c(h, 50, 62))} transform="scale(${k})"`)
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
// the colours a succulent can have: [hue, saturation, lightness]
const SUCCU = [
  [158, 40, 46],
  [184, 42, 52],
  [214, 46, 62],
  [276, 42, 62],
  [338, 58, 68]
];
// a round ball with ribs and light spines, a flower on top
function cactus({ c, h, n, j, r, w }) {
  const R = [27, 38, 47][n],
    m = [8, 10, 12][n],
    [a, s, l] = SUCCU[Math.floor(r() * SUCCU.length)],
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
function plantOfBlooms(c0, lv, w) {
  const r = rng(seedId(c0) + 'bl'),
    c = pCol(w),
    B = BLOOMS[Math.floor(r() * BLOOMS.length)],
    h = petalHue(fam(c0.o).hue + r() * 110 - 55),
    turn = r() * 40 - 20,
    h2 = petalHue(h + (r() < 0.5 ? -1 : 1) * (45 + r() * 50)),
    n = { shaky: 0, getting: 1, solid: 2 }[lv],
    T = { c, h, h2, r, w, n, k: n > 1 ? 1 : 0.7, j: x => (w ? r() * 2 * x - x : 0) },
    sepals = (m, L, b, off) =>
      pRing(
        m,
        pP(PETAL[1](L, b), c(128, 44, 30)) + pL(`M0 ${f1(-L * 0.3)}V${f1(-L * 0.82)}`, c(116, 46, 42), 1.8),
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
    (w && n
      ? pAt(27, 107, 72, 0.5, pP(PETAL[B.p](28, 12), c(h, 80, 50))) +
        pAt(70, 110, -62, 0.42, pP(PETAL[B.p](28, 12), c(h, 80, 56)))
      : '')
  );
}
// the drawing of a word's plant
const plantArt = (c, lv, w) =>
  lv === 'need' ? '' : `<g transform="scale(.6)">${plantOfBlooms(c, lv, !!w)}${w ? pDrop : ''}</g>`;
