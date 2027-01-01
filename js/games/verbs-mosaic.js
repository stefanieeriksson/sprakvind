// games/verbs-mosaic.js: Mosaic, a theme of Verbs that plays Mix only (games/verbs.js; her pick to try out, 1 Jan 2027).
//
// The start page is one old wall of small stones, with three round pictures in it (the sizes of a set). In a round every verb is
// a broken picture on top of the safe place: every correct sentence brings back a piece of it, and when the whole verb stands
// there the whole picture is shown, large. On the end screen it stands over its verb.
//
// The stones are laid here, not drawn one by one: a picture is painted flat (mo…Paint, paths on a canvas), and moLay() puts a
// stone everywhere, turned along the nearest outline, the way mosaics are made, until they lie evenly (Lloyd's method with
// squares; Hausner 2001). It takes a moment, so every laid picture is kept (MO_KEPT). Colours and boxes: css/46-verbs-mosaic.css.

// ---------- the colours of the stones ----------
const MO = {
  night: '#16276f',
  deep: '#0f1b52',
  blue: '#2a50c4',
  sky: '#79c3ec',
  ink: '#141633',
  gold: '#efb93f',
  amber: '#c27a1e',
  white: '#f5f0e1',
  sand: '#d9cba6',
  red: '#bd3a2b',
  rose: '#e88b73',
  leaf: '#7ba24c',
  moss: '#3f6b3d'
};
const moP = (x, d, fill, line, w) => {
  const p = new Path2D(d);
  if (fill) {
    x.fillStyle = MO[fill];
    x.fill(p);
  }
  if (line) {
    x.strokeStyle = MO[line];
    x.lineWidth = w;
    x.lineCap = x.lineJoin = 'round';
    x.stroke(p);
  }
};
const moDot = (x, cx, cy, r, fill) => {
  x.fillStyle = MO[fill];
  x.beginPath();
  x.arc(cx, cy, r, 0, 7);
  x.fill();
};
const moStar = (x, cx, cy, r, fill, n = 8, in_ = 0.42) => {
  x.fillStyle = MO[fill];
  x.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = (i * Math.PI) / n - Math.PI / 2,
      k = i % 2 ? r * in_ : r;
    x.lineTo(cx + k * Math.cos(a), cy + k * Math.sin(a));
  }
  x.fill();
};

// ---------- laying the stones ----------
// paint(ctx) paints the flat picture of w x h; size: a stone's side; k: how fine the work is done. Returns {w, h, size, flat, t}:
// t = the stones, [x, y, angle, r, g, b, a number 0–1 of its own]
function moLay(w, h, size, paint, k = 1, turns = 9, seed = 5) {
  const W = Math.round(w * k),
    H = Math.round(h * k),
    s = size * k,
    N = W * H,
    flat = Object.assign(document.createElement('canvas'), { width: W, height: H }),
    c = flat.getContext('2d', { willReadFrequently: true }),
    rnd = vaRnd(seed);
  c.scale(k, k);
  paint(c);
  const px = c.getImageData(0, 0, W, H).data;
  // where one colour meets another, and for every spot the nearest such place
  const ex = new Int16Array(N).fill(-1),
    ey = new Int16Array(N),
    edge = new Uint8Array(N),
    far = (a, b) =>
      Math.abs(px[a * 4] - px[b * 4]) +
        Math.abs(px[a * 4 + 1] - px[b * 4 + 1]) +
        Math.abs(px[a * 4 + 2] - px[b * 4 + 2]) >
      60;
  for (let y = 0, i = 0; y < H; y++)
    for (let x = 0; x < W; x++, i++)
      if ((x < W - 1 && far(i, i + 1)) || (y < H - 1 && far(i, i + W))) {
        ex[i] = x;
        ey[i] = y;
        edge[i] = 1;
      }
  const near = (i, x, y, j) => {
    if (ex[j] < 0) return;
    const d = (ex[j] - x) ** 2 + (ey[j] - y) ** 2;
    if (ex[i] < 0 || d < (ex[i] - x) ** 2 + (ey[i] - y) ** 2) {
      ex[i] = ex[j];
      ey[i] = ey[j];
    }
  };
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (x) near(i, x, y, i - 1);
      if (y) {
        near(i, x, y, i - W);
        if (x) near(i, x, y, i - W - 1);
        if (x < W - 1) near(i, x, y, i - W + 1);
      }
    }
  for (let y = H - 1; y >= 0; y--)
    for (let x = W - 1; x >= 0; x--) {
      const i = y * W + x;
      if (x < W - 1) near(i, x, y, i + 1);
      if (y < H - 1) {
        near(i, x, y, i + W);
        if (x) near(i, x, y, i + W - 1);
        if (x < W - 1) near(i, x, y, i + W + 1);
      }
    }
  const turn = (x, y) => {
    // along the nearest outline, measured a little further on so that it is never zero
    const i = Math.min(H - 1, Math.max(0, y | 0)) * W + Math.min(W - 1, Math.max(0, x | 0));
    if (ex[i] < 0) return 0;
    const dx = ex[i] + 0.5 - x,
      dy = ey[i] + 0.5 - y;
    return dx * dx + dy * dy < 0.5 ? null : Math.atan2(dy, dx);
  };
  // the first, loose layer
  const cols = Math.round(W / s),
    rows = Math.round(H / s),
    n = cols * rows,
    X = new Float32Array(n),
    Y = new Float32Array(n),
    A = new Float32Array(n),
    own = new Int32Array(N),
    dist = new Float32Array(N);
  for (let i = 0; i < n; i++) {
    X[i] = (((i % cols) + 0.5 + (rnd() - 0.5) * 0.7) * W) / cols;
    Y[i] = ((Math.floor(i / cols) + 0.5 + (rnd() - 0.5) * 0.7) * H) / rows;
  }
  const R = s * 1.25;
  for (let q = 0; q <= turns; q++) {
    for (let i = 0; i < n; i++) {
      const a = turn(X[i], Y[i]);
      if (a !== null) A[i] = a;
    }
    if (q === turns) break;
    dist.fill(1e9);
    own.fill(-1);
    for (let i = 0; i < n; i++) {
      const co = Math.cos(A[i]),
        si = Math.sin(A[i]),
        x1 = Math.min(W - 1, Math.ceil(X[i] + R)),
        y1 = Math.min(H - 1, Math.ceil(Y[i] + R)),
        x0 = Math.max(0, Math.floor(X[i] - R));
      for (let y = Math.max(0, Math.floor(Y[i] - R)); y <= y1; y++)
        for (let x = x0, j = y * W + x0; x <= x1; x++, j++) {
          const dx = x + 0.5 - X[i],
            dy = y + 0.5 - Y[i],
            d = Math.max(Math.abs(dx * co + dy * si), Math.abs(dy * co - dx * si));
          if (d < dist[j]) {
            dist[j] = d;
            own[j] = i;
          }
        }
    }
    const sx = new Float32Array(n),
      sy = new Float32Array(n),
      m = new Uint16Array(n);
    for (let y = 0, j = 0; y < H; y++)
      for (let x = 0; x < W; x++, j++) {
        const i = own[j];
        if (i < 0 || edge[j]) continue; // no stone lies across an outline
        sx[i] += x + 0.5;
        sy[i] += y + 0.5;
        m[i]++;
      }
    for (let i = 0; i < n; i++)
      if (m[i]) {
        X[i] = sx[i] / m[i];
        Y[i] = sy[i] / m[i];
      }
  }
  // the colour most of the stone lies on
  const t = [];
  for (let i = 0; i < n; i++) {
    const seen = {};
    let best = null;
    for (const [u, v] of [
      [0, 0],
      [0.27, 0.27],
      [-0.27, 0.27],
      [0.27, -0.27],
      [-0.27, -0.27]
    ]) {
      const co = Math.cos(A[i]),
        si = Math.sin(A[i]),
        x = Math.min(W - 1, Math.max(0, (X[i] + (u * co - v * si) * s) | 0)),
        y = Math.min(H - 1, Math.max(0, (Y[i] + (u * si + v * co) * s) | 0)),
        j = (y * W + x) * 4,
        key = (px[j] >> 4) * 256 + (px[j + 1] >> 4) * 16 + (px[j + 2] >> 4),
        o = (seen[key] = seen[key] || { k: 0, j });
      o.k++;
      if (!best || o.k > best.k) best = o;
    }
    t.push([X[i] / k, Y[i] / k, A[i], px[best.j], px[best.j + 1], px[best.j + 2], rnd()]);
  }
  return { w, h, size, flat, t };
}
// one stone: a square that isn't quite square, a little lighter or darker than its neighbour; gold glitters
function moStone(c, [x, y, a, r, g, b, own], size, z = 1) {
  const u = size * 0.44 * z,
    co = Math.cos(a) * u,
    si = Math.sin(a) * u,
    j = i => 1 + (((own * 997 * (i + 3)) % 1) - 0.5) * 0.3,
    gold = r > 225 && g > 160 && g < 205 && b < 90,
    l = 1 + (own - 0.5) * (gold ? 0.5 : 0.3),
    v = q => Math.max(0, Math.min(255, q * l + (own > 0.93 ? 14 : 0))) | 0;
  c.fillStyle = `rgb(${v(r)},${v(g)},${v(b)})`;
  c.beginPath();
  c.moveTo(x + (co - si) * j(0), y + (si + co) * j(0));
  c.lineTo(x + (-co - si) * j(1), y + (-si + co) * j(1));
  c.lineTo(x + (-co + si) * j(2), y + (-si - co) * j(2));
  c.lineTo(x + (co + si) * j(3), y + (si - co) * j(3));
  c.fill();
  if (gold && own > 0.62) {
    c.fillStyle = `rgba(255,246,205,${((own - 0.62) * 1.6).toFixed(2)})`;
    c.fill();
  }
}

// ---------- the pictures of a round: 450 x 104, one for a verb; twelve, so that none comes twice in a set ----------
const MO_W = 450,
  MO_H = 104;
const moWaves = (x, y, col, w = 3) => moP(x, `M-10 ${y}${'q9-9 18 0t18 0'.repeat(14)}`, null, col, w);
const MO_PICS = [
  // a fish
  x => {
    moP(x, 'M0 0h450v104H0z', 'night');
    moWaves(x, 14, 'blue', 5);
    moWaves(x, 92, 'blue', 5);
    moP(x, 'M330 52q34-10 66-40 12-4 8 8-14 32 0 64 4 12-8 8-32-30-66-40z', 'red');
    moP(x, 'M150 24q50-30 110 2zM170 82q40 24 76-4z', 'red');
    moP(x, 'M52 56q40-44 128-42 96 4 168 38-72 36-168 40-92 0-128-36z', 'sky');
    moP(x, 'M52 56q40-44 128-42 96 4 168 38-110-14-180-4-66 6-116 8z', 'blue');
    moP(x, 'M130 20q26 32 4 70M146 50h186', null, 'gold', 7);
    moP(x, 'M170 74q80 4 140-14', null, 'white', 7);
    moDot(x, 92, 46, 11, 'white');
    moDot(x, 91, 46, 5.5, 'ink');
  },
  // a branch with lemons
  x => {
    moP(x, 'M0 0h450v104H0z', 'blue');
    moP(x, 'M-10 34q120-26 230 0t240-10', null, 'moss', 7);
    for (const [a, b, r] of [
      [50, 22, -20],
      [110, 20, 20],
      [190, 24, -30],
      [262, 40, 30],
      [330, 34, -25],
      [404, 24, 25]
    ]) {
      x.save();
      x.translate(a, b);
      x.rotate((r * Math.PI) / 180);
      moP(x, 'M0 0q18-26 52-10-16 24-52 10z', 'leaf');
      moP(x, 'M0 2q-4 26 20 42 12-26-20-42z', 'moss');
      x.restore();
    }
    for (const [a, b] of [
      [84, 66],
      [168, 68],
      [236, 70],
      [306, 72],
      [378, 64]
    ]) {
      moP(x, `M${a - 30} ${b}q6-24 30-24t28 20l8 4-8 4q-6 22-28 22t-30-26z`, 'gold');
      moP(x, `M${a - 18} ${b + 12}q18 16 38-2`, null, 'amber', 6);
      moDot(x, a - 8, b - 10, 5, 'white');
    }
  },
  // an octopus
  x => {
    moP(x, 'M0 0h450v104H0z', 'white');
    for (const d of [
      'M206 60Q150 30 120 60T60 62 40 36',
      'M206 70Q160 100 120 84T56 92',
      'M210 56Q170 10 120 22T70 14',
      'M214 78Q190 100 160 96',
      'M244 60Q300 30 330 60T390 62 410 36',
      'M244 70Q290 100 330 84T394 92',
      'M240 56Q280 10 330 22T380 14',
      'M236 78Q260 100 290 96'
    ]) {
      moP(x, d, null, 'red', 12);
      moP(x, d, null, 'rose', 4);
    }
    moP(x, 'M190 56q-8-48 35-50 43 2 35 50-6 30-35 30t-35-30z', 'red');
    moP(x, 'M200 30q8-16 24-16', null, 'rose', 7);
    moDot(x, 211, 56, 8.5, 'gold');
    moDot(x, 239, 56, 8.5, 'gold');
    moDot(x, 211, 57, 3.6, 'ink');
    moDot(x, 239, 57, 3.6, 'ink');
  },
  // a swallow over the hills
  x => {
    moP(x, 'M0 0h450v104H0z', 'gold');
    moP(x, 'M0 104V84q60-30 120-8t110-4 110 4 110-10v38z', 'moss');
    moP(x, 'M0 104v-8q90-18 170-4t280-8v20z', 'leaf');
    moP(x, 'M170 44q-60-44-124-34 50 8 80 30 20 14 44 20z', 'ink');
    moP(x, 'M206 38q30-40 96-36-44 14-58 46z', 'blue');
    moP(x, 'M130 50q40-22 96-10 30 4 44 14l16 4-18 6q-30 18-76 10-40-4-62-24z', 'blue');
    moP(x, 'M150 56q40 20 96 8-34 18-70 8-20-6-26-16z', 'white');
    moP(x, 'M136 50L60 62l66 2-58 22 84-22z', 'ink');
    moP(x, 'M236 62q16 10 32 0-10-8-32 0z', 'red');
    moDot(x, 256, 48, 4.5, 'white');
    moDot(x, 372, 32, 20, 'red');
  },
  // a ship
  x => {
    moP(x, 'M0 0h450v104H0z', 'sky');
    moP(x, 'M0 84h450v20H0z', 'night');
    moP(x, 'M222 8h6v60h-6z', 'amber');
    moP(x, 'M160 14q60 10 128 0 14 24 0 44-64 8-128 0 12-20 0-44z', 'white');
    moP(x, 'M182 17q10 22 0 42M224 20v40M266 17q-10 22 0 42', null, 'red', 8);
    moP(x, 'M110 62q-8-22 8-28 2 14 16 30h180q18-6 20-34 14 20-4 42-20 24-50 24H160q-36 0-50-34z', 'amber');
    moP(x, 'M128 74h192', null, 'gold', 6);
    moP(x, 'M160 80l-26 20M200 82l-22 20M244 82l-20 20M288 82l-18 20', null, 'sand', 4);
    moWaves(x, 92, 'white', 4);
    moDot(x, 390, 28, 16, 'gold');
    moP(x, 'M50 30q12-12 22 0 10-12 22 0', null, 'white', 5);
  },
  // pomegranates
  x => {
    moP(x, 'M0 0h450v104H0z', 'deep');
    moP(x, 'M-10 92q110-30 220-26t260-32', null, 'amber', 6);
    for (const [a, b, r] of [
      [30, 84, -60],
      [150, 70, -110],
      [160, 74, 20],
      [250, 64, -70],
      [300, 62, 30],
      [420, 44, -120],
      [404, 48, 40]
    ]) {
      x.save();
      x.translate(a, b);
      x.rotate((r * Math.PI) / 180);
      moP(x, 'M0 0q24-18 54 0-28 18-54 0z', 'leaf');
      x.restore();
    }
    for (const [a, b, o] of [
      [92, 46, 1],
      [214, 40, 0],
      [350, 54, 1]
    ]) {
      moP(x, `M${a - 9} ${b - 42}l5 8 5-10 5 10 5-8v16h-20z`, 'gold');
      moDot(x, a, b, 32, 'red');
      if (o) {
        moP(x, `M${a - 18} ${b - 14}q18-16 36 0 8 18-4 34-16 10-30-2-10-16-2-32z`, 'sand');
        for (const [p, q] of [
          [-9, -8],
          [3, -10],
          [12, -2],
          [-10, 5],
          [1, 2],
          [11, 10],
          [-3, 14]
        ])
          moDot(x, a + p, b + q, 4.8, 'red');
      } else moP(x, `M${a - 20} ${b - 8}q4-14 16-16`, null, 'rose', 7);
    }
  },
  // dolphins
  x => {
    moP(x, 'M0 0h450v104H0z', 'white');
    moP(x, 'M0 86h450v18H0z', 'blue');
    moWaves(x, 86, 'sky', 7);
    for (const a of [20, 236]) {
      x.save();
      x.translate(a, 0);
      moP(x, 'M14 84Q24 20 100 16q46 0 70 26l20 8-22 8q-40-6-66-2Q60 60 44 88L50 104 4 92z', 'night');
      moP(x, 'M58 58q40-20 104-4-30 10-56 6-26-2-48-2z', 'sky');
      moP(x, 'M84 18q6-14 26-16-4 10 2 18z', 'night');
      moP(x, 'M112 56q0 20-18 28-2-18 6-28z', 'night');
      moDot(x, 150, 42, 4.5, 'gold');
      x.restore();
    }
  },
  // olives
  x => {
    moP(x, 'M0 0h450v104H0z', 'sand');
    moP(x, 'M-10 62q120-20 230-8t240-14', null, 'amber', 6);
    for (let i = 0; i < 11; i++) {
      const a = 10 + i * 42,
        b = 58 - Math.sin(i / 2) * 5;
      moP(x, `M${a} ${b}q4-34 40-44 2 32-40 44z`, i % 2 ? 'moss' : 'leaf');
      moP(x, `M${a + 14} ${b + 2}q30 4 36 36-34-2-36-36z`, i % 2 ? 'leaf' : 'moss');
    }
    for (const [a, b] of [
      [62, 82],
      [146, 80],
      [230, 78],
      [316, 78],
      [400, 72]
    ]) {
      moP(x, `M${a - 11} ${b}q0-16 11-16t11 16-11 18-11-18z`, 'ink');
      moDot(x, a - 3, b - 4, 3.6, 'sky');
    }
  },
  // the sun and the moon
  x => {
    moP(x, 'M0 0h450v104H0z', 'night');
    moP(x, 'M225 0h225v104H225z', 'deep');
    moStar(x, 104, 52, 54, 'amber', 14, 0.62);
    moDot(x, 104, 52, 33, 'gold');
    moDot(x, 104, 52, 18, 'white');
    moDot(x, 344, 52, 42, 'white');
    moDot(x, 364, 44, 36, 'deep');
    for (const [a, b, r] of [
      [200, 24, 12],
      [232, 78, 14],
      [272, 30, 10],
      [376, 46, 15],
      [424, 22, 10],
      [420, 84, 12],
      [20, 20, 9],
      [22, 86, 9],
      [184, 84, 9]
    ])
      moStar(x, a, b, r, 'gold', 4, 0.36);
  },
  // a crab
  x => {
    moP(x, 'M0 0h450v104H0z', 'sky');
    moWaves(x, 10, 'white', 5);
    moP(x, 'M0 88q110-14 220-2t230-4v22H0z', 'sand');
    for (const m of [1, -1]) {
      x.save();
      x.translate(225, 0);
      x.scale(m, 1);
      moP(x, 'M40 62q36-8 58 22M36 72q30 0 42 24M44 54q50-22 84 10', null, 'red', 8);
      moP(x, 'M40 44q40-34 84-20', null, 'red', 11);
      moP(x, 'M112 26q-2-26 30-24 30 2 34 28-14-8-26-6 10 6 20 4-6 18-28 16-26-2-30-18z', 'red');
      moP(x, 'M14 34V18', null, 'red', 5);
      moDot(x, 14, 15, 7, 'ink');
      x.restore();
    }
    moP(x, 'M164 58q4-28 61-28t61 28q-4 32-61 32t-61-32z', 'red');
    moP(x, 'M182 54q10-14 43-14t43 14', null, 'rose', 7);
  },
  // grapes
  x => {
    moP(x, 'M0 0h450v104H0z', 'gold');
    moP(x, 'M-10 18q60 20 120 0t120 0 120 0 120 0', null, 'moss', 7);
    for (const a of [86, 236, 386]) {
      for (const [p, q] of [
        [-30, 34],
        [-10, 32],
        [10, 32],
        [30, 34],
        [-20, 50],
        [0, 50],
        [20, 50],
        [-10, 67],
        [10, 67],
        [0, 84]
      ])
        moDot(x, a + p, q, 10.4, (p + q) % 4 ? 'night' : 'blue');
      for (const [p, q] of [
        [-30, 34],
        [10, 32],
        [0, 50],
        [-10, 67]
      ])
        moDot(x, a + p - 2, q - 3, 3.4, 'sky');
    }
    for (const a of [14, 160, 310, 444])
      moP(x, `M${a} 20l-14 16-22-2 10 18-8 18 20-2 14 20 14-20 20 2-8-18 10-18-22 2z`, 'leaf', 'moss', 5);
  },
  // scallops
  x => {
    moP(x, 'M0 0h450v104H0z', 'night');
    moP(x, 'M0 92h450v12H0z', 'sand');
    [70, 225, 380].forEach((a, i) => {
      const [light, dark] = i % 2 ? ['white', 'sky'] : ['rose', 'red'];
      x.save();
      x.translate(a, 92);
      moP(x, 'M-20 0l-6-14h52l-6 14z', dark);
      moP(
        x,
        'M0-4Q-64-22-58-54q4-16 18-18 6-12 20-10 8-8 20-8t20 8q14-2 20 10 14 2 18 18 6 32-58 50z',
        light
      );
      moP(x, 'M0-8-46-50M0-8-28-72M0-8V-80M0-8 28-72M0-8 46-50', null, dark, 6);
      x.restore();
    });
    for (const a of [147, 303]) moStar(x, a, 44, 24, 'gold', 5, 0.46);
  }
];
const MO_KEPT = {};
const moPic = i =>
  (MO_KEPT['p' + i] = MO_KEPT['p' + i] || moLay(MO_W, MO_H, 6.1, MO_PICS[i], 1.6, 9, 11 + i));
// which picture a verb of this set has
const moWhich = (s, k) => {
  if (!s.pics) s.pics = frShuffle(MO_PICS.map((_, i) => i));
  return s.pics[(k == null ? (s.q ? s.q.k : 0) : k) % MO_PICS.length];
};
const moCanvas = (w, h, z, cls) => {
  const cv = Object.assign(document.createElement('canvas'), { width: w * z, height: h * z, className: cls });
  cv.getContext('2d').scale(z, z);
  return cv;
};
// the picture as it is now: bare mortar with the old sketch on it, and the stones of the groups that are back
function moShow(cv, p, has, fresh, t0) {
  const c = cv.getContext('2d'),
    now = performance.now();
  let busy = false;
  c.fillStyle = '#3c477f';
  c.fillRect(0, 0, p.w, p.h);
  c.globalAlpha = 0.22;
  c.drawImage(p.flat, 0, 0, p.w, p.h);
  c.globalAlpha = 1;
  for (let i = 0; i < p.t.length; i++) {
    const g = cv.moG[i];
    if (!has.has(g)) continue;
    let z = 1;
    if (g === fresh) {
      const q = (now - t0 - p.t[i][6] * 520) / 240;
      if (q < 1) busy = true;
      if (q <= 0) continue;
      z = q < 1 ? 1.9 - 0.9 * q * (2 - q) : 1;
    }
    moStone(c, p.t[i], p.size, z);
  }
  return busy;
}
function moFx(s, el) {
  const p = moPic(moWhich(s)),
    cv = moCanvas(MO_W, MO_H, 2, 'mofr');
  // the picture in as many pieces as there are sentences, in no particular order
  const r = vaRnd(17 + s.n),
    at = frShuffle(
      Array.from({ length: s.n }, (_, i) => [
        ((i + 0.5) * MO_W) / s.n,
        MO_H * (i % 2 ? 0.28 : 0.72) + (r() - 0.5) * 20
      ])
    );
  cv.moG = p.t.map(([x, y]) => {
    let b = 0,
      m = 1e9;
    at.forEach(([ax, ay], i) => {
      const d = (ax - x) ** 2 + ((ay - y) * 0.8) ** 2;
      if (d < m) {
        m = d;
        b = i;
      }
    });
    return b;
  });
  el.replaceChildren(cv);
  moShow(cv, p, new Set(Array.from({ length: s.i }, (_, i) => i)));
}
function moStep(s, el, n) {
  const cv = el.querySelector('canvas');
  if (!cv) return;
  const p = moPic(moWhich(s)),
    has = new Set(Array.from({ length: n }, (_, i) => i)),
    t0 = vbCalm.matches ? -1e5 : performance.now(),
    go = () => cv.isConnected && moShow(cv, p, has, n - 1, t0) && requestAnimationFrame(go);
  go();
}
// the whole picture, large, over the board
async function moOpen(s) {
  const box = stageEl.querySelector('.vb');
  if (!box) return;
  const p = moPic(moWhich(s)),
    cv = moCanvas(MO_W, MO_H, 4, 'mobig'),
    c = cv.getContext('2d');
  c.fillStyle = '#26305f';
  c.fillRect(0, 0, p.w, p.h);
  p.t.forEach(t => moStone(c, t, p.size));
  const big = document.createElement('div');
  big.className = 'mowhole';
  big.setAttribute('aria-hidden', 'true');
  big.innerHTML = `<p><b${vbLa()}>${esc(s.v.of || s.v.name)}</b><span>${s.right === s.n ? 'Whole again, without a mistake' : 'Whole again'}</span></p>`;
  big.prepend(cv);
  box.append(big);
  box.classList.add('whole');
  const from = stageEl.querySelector('.mofr');
  if (from && cv.animate && !vbCalm.matches) {
    const a = from.getBoundingClientRect(),
      b = cv.getBoundingClientRect();
    await cv.animate(
      [
        {
          transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${(a.width / b.width).toFixed(3)})`
        },
        { transform: 'none' }
      ],
      { duration: 620, easing: 'cubic-bezier(0.3, 1.1, 0.4, 1)' }
    ).finished;
    if (!vbLive(s)) return;
  }
  big.classList.add('lit');
  await vbWait(1500);
}

// ---------- the start page: the wall, 1200 x 620 ----------
const MO_ROUND = [
  [206, 398, 128],
  [566, 360, 160],
  [960, 292, 214]
];
function moWorldPaint(x) {
  moP(x, 'M0 0h1200v620H0z', 'night');
  // the sky gets lighter towards the sea
  moP(x, 'M0 470q300-50 600 0t600-10v160H0z', 'blue');
  for (const [a, b, q, c] of [
    [640, 176, 20, 'gold'],
    [40, 196, 18, 'gold'],
    [150, 218, 22, 'white'],
    [352, 218, 20, 'gold'],
    [726, 128, 24, 'white'],
    [772, 236, 16, 'gold'],
    [792, 60, 18, 'gold'],
    [40, 356, 16, 'white'],
    [376, 372, 18, 'gold'],
    [1160, 130, 20, 'gold'],
    [1094, 62, 18, 'white'],
    [748, 430, 20, 'gold'],
    [860, 24, 14, 'gold']
  ])
    moStar(x, a, b, q, c, 4, 0.44);
  // the sea: rolling waves
  moP(x, 'M0 560h1200v60H0z', 'sky');
  moP(x, 'M0 596h1200v24H0z', 'deep');
  for (let i = -1; i < 13; i++) {
    x.save();
    x.translate(i * 100 + 6, 0);
    moP(x, 'M-4 598q4-72 60-72 42 2 40 38-6 26-30 20', null, 'white', 13);
    moP(x, 'M18 598q4-46 36-48', null, 'blue', 10);
    x.restore();
  }
  // the name, in gold
  const L = (dx, d) => {
    x.save();
    x.translate(dx, 46);
    moP(x, d, null, 'deep', 40);
    x.restore();
  };
  const name = [
    [52, 'M0 92 12 2 46 66 80 2 92 92'],
    [170, 'M46 2q44 2 44 45t-44 45-44-45 44-45z'],
    [288, 'M56 12Q40 0 22 4 0 10 6 28q6 12 26 18 28 8 26 28-4 18-26 18-20 0-30-14'],
    [374, 'M0 92 38 2 76 92M16 62h44'],
    [482, 'M0 2v90'],
    [516, 'M72 16Q58 2 42 2 2 6 2 47t40 45q18 0 32-14']
  ];
  name.forEach(([a, d]) => L(a, d));
  for (const [a, d] of name) {
    x.save();
    x.translate(a, 46);
    moP(x, d, null, 'gold', 19);
    x.restore();
  }
  MO_ROUND.forEach(([cx, cy, r], i) => {
    moDot(x, cx, cy, r + 10, 'deep');
    moDot(x, cx, cy, r, 'gold');
    // a rope of light and dark round the picture
    const n = Math.round(r / 5) * 2,
      b = r - 11;
    moDot(x, cx, cy, b, 'white');
    for (let k = 0; k < n; k += 2) {
      x.fillStyle = MO[i === 1 ? 'red' : 'ink'];
      x.beginPath();
      x.arc(cx, cy, b, (k * 2 * Math.PI) / n, ((k + 1) * 2 * Math.PI) / n);
      x.arc(cx, cy, b - 15, ((k + 1) * 2 * Math.PI) / n + 0.12, (k * 2 * Math.PI) / n + 0.12, true);
      x.fill();
    }
    moDot(x, cx, cy, b - 15, 'gold');
    x.save();
    x.beginPath();
    x.arc(cx, cy, b - 24, 0, 7);
    x.clip();
    x.translate(cx, cy);
    MO_DISC[i](x, b - 24);
    x.restore();
  });
}
const MO_DISC = [
  // a fish
  (x, r) => {
    moDot(x, 0, 0, r + 2, 'white');
    for (const y of [-62, -40, 46, 68]) moP(x, `M-110 ${y}${'q12-10 24 0t24 0'.repeat(5)}`, null, 'sky', 6);
    moP(x, 'M44 0q18-6 32-32 8-4 8 6-4 26 2 54 2 8-8 6-16-24-34-34z', 'red');
    moP(x, 'M-24-26q26-24 52-2zM-20 26q22 20 42 0z', 'red');
    moP(x, 'M-84 2q28-36 74-32 40 4 64 30-24 28-64 32-46 2-74-30z', 'blue');
    moP(x, 'M-84 2q28 32 74 30 40-4 64-32-60 14-138 2z', 'sky');
    moP(x, 'M-40-28q16 30 0 58', null, 'gold', 8);
    moP(x, 'M-22 0h66', null, 'gold', 7);
    moDot(x, -58, -6, 8.5, 'white');
    moDot(x, -58, -6, 4.2, 'ink');
  },
  // a bird on a branch
  (x, r) => {
    moDot(x, 0, 0, r + 2, 'gold');
    moP(x, 'M-130 70q70-22 130-10t130-26', null, 'amber', 11);
    for (const [a, b, t] of [
      [-100, 60, -75],
      [-84, 60, 40],
      [-36, 58, 70],
      [70, 52, 62],
      [104, 42, -60]
    ]) {
      x.save();
      x.translate(a, b);
      x.rotate((t * Math.PI) / 180);
      moP(x, 'M0 0q22-20 54 0-28 20-54 0z', t < 0 ? 'leaf' : 'moss');
      x.restore();
    }
    // the tail, the body, the white belly, the wing
    moP(x, 'M34 6q48 28 84 84l-26 2Q62 60 18 40z', 'night');
    moP(x, 'M-88-54q2-38 40-40 34 0 46 30 54 16 66 66-10 50-62 50-62-2-78-60-8-22-12-46z', 'blue');
    moP(x, 'M-82-28q8 62 68 76 30 4 48-12-62 2-82-70-20-6-34 6z', 'white');
    moP(x, 'M-34-26q48-10 92 46 10 16 6 26-70 4-92-34-10-20-6-38z', 'sky');
    moP(x, 'M-18-8q36 2 62 40M-20 10q20 24 52 28', null, 'night', 7);
    moP(x, 'M-86-62l-36 10 36 10z', 'red');
    moDot(x, -60, -62, 10.5, 'white');
    moDot(x, -61, -62, 5, 'ink');
    moP(x, 'M-18 50v12M4 50v10', null, 'red', 7);
  },
  // an octopus and its neighbours
  (x, r) => {
    moDot(x, 0, 0, r + 2, 'white');
    for (const [d, w] of [
      ['M-26 8Q-90-30-124 10T-96 84Q-70 92-72 66', 20],
      ['M26 8Q90-30 124 10T96 84Q70 92 72 66', 20],
      ['M-30-10Q-84-70-132-56', 17],
      ['M30-10Q84-70 132-56', 17],
      ['M-18 24Q-50 60-44 104T-88 142', 20],
      ['M18 24Q50 60 44 104T88 142', 20],
      ['M-7 28Q-16 84 2 112T-24 158', 18],
      ['M10 28Q22 74 24 96T40 156', 15]
    ]) {
      moP(x, d, null, 'red', w);
      moP(x, d, null, 'rose', w * 0.32);
    }
    moP(x, 'M-46-10q-30-40-22-88 8-50 68-54 60 4 68 54 8 48-22 88-16 34-46 34t-46-34z', 'red');
    moP(x, 'M-46-66q4-50 42-62', null, 'rose', 13);
    moDot(x, 38, -96, 9, 'rose');
    moDot(x, 22, -116, 6, 'rose');
    moDot(x, -24, -24, 17, 'gold');
    moDot(x, 24, -24, 17, 'gold');
    moP(x, 'M-34-24h20M14-24h20', null, 'ink', 9);
    for (const [a, b, m, c] of [
      [-112, -104, 1, 'blue'],
      [112, -112, -1, 'sky'],
      [-142, 50, 1, 'sky'],
      [138, 112, -1, 'blue']
    ]) {
      x.save();
      x.translate(a, b);
      x.scale(m, 1);
      moP(x, 'M-26 0q18-20 44-2l16-12v28L18 2q-26 18-44-2z', c);
      moDot(x, -12, -2, 4, 'gold');
      x.restore();
    }
  }
];
// here and there the old wall has lost its stones
const moGone = (x, y) =>
  [
    [1196, 20, 66],
    [1136, 4, 34],
    [4, 268, 38],
    [22, 306, 22],
    [1196, 470, 44],
    [1180, 510, 24],
    [744, 540, 36],
    [716, 560, 20]
  ].some(
    ([a, b, r]) => Math.hypot(x - a, y - b) < r * (1 + 0.22 * Math.sin(Math.atan2(y - b, x - a) * 5 + a))
  );
function moWall() {
  if (MO_KEPT.wall) return MO_KEPT.wall;
  const p = moLay(1200, 620, 8.6, moWorldPaint, 0.62, 8, 3),
    cv = moCanvas(1200, 620, 1.6, 'vbart mowall'),
    c = cv.getContext('2d');
  c.fillStyle = '#0b1440';
  c.fillRect(0, 0, 1200, 620);
  // the mortar under the lost ones
  for (const t of p.t)
    if (moGone(t[0], t[1])) {
      c.fillStyle = t[6] > 0.5 ? '#b3a58f' : '#a89a85';
      c.beginPath();
      c.arc(t[0], t[1], 9, 0, 7);
      c.fill();
    }
  for (const t of p.t) {
    if (!moGone(t[0], t[1])) moStone(c, t, p.size);
    else if (t[6] > 0.5) {
      // the prints they left
      c.globalAlpha = 0.16;
      moStone(c, [t[0], t[1], t[2], 30, 30, 60, 0.5], p.size);
      c.globalAlpha = 1;
    }
  }
  return (MO_KEPT.wall = cv);
}
// behind a round: scales, one row over the other
function moRoom() {
  if (MO_KEPT.room) return MO_KEPT.room;
  const p = moLay(
      1400,
      820,
      15,
      x => {
        moP(x, 'M0 0h1400v820H0z', 'night');
        for (let r = 9; r >= -1; r--)
          for (let i = -1; i < 11; i++) {
            const a = i * 150 + (r % 2 ? 75 : 0),
              b = r * 84 + 60;
            moDot(x, a, b, 88, 'deep');
            moDot(x, a, b, 78, 'blue');
            moDot(x, a, b, 46, 'sky');
            moDot(x, a, b, 24, 'gold');
          }
      },
      0.4,
      7,
      8
    ),
    cv = moCanvas(1400, 820, 1, 'vbart'),
    c = cv.getContext('2d');
  c.fillStyle = '#0b1440';
  c.fillRect(0, 0, 1400, 820);
  p.t.forEach(t => moStone(c, t, p.size));
  return (MO_KEPT.room = cv);
}
// the surface of a piece: small stones in its own colour, as a picture the css lays over it
const moTexture = () => {
  if (MO_KEPT.tex) return MO_KEPT.tex;
  const r = vaRnd(21),
    W = 132,
    H = 44,
    n = 12,
    m = 4,
    q = (x, y) => {
      const k = (((x % n) + n) % n) * 7 + y * 31;
      return [
        (x * W) / n + (((k * 53) % 17) / 17 - 0.5) * 2.4,
        (y * H) / m + (y === 0 || y === m ? 0 : (((k * 29) % 13) / 13 - 0.5) * 2.4)
      ];
    };
  let o = '';
  for (let y = 0; y < m; y++)
    for (let x = 0; x < n; x++) {
      const v = r() - 0.5,
        p = [q(x, y), q(x + 1, y), q(x + 1, y + 1), q(x, y + 1)];
      o += `<path d="M${p.map(a => a.map(z => z.toFixed(1)).join(' ')).join('L')}z" fill="${v > 0 ? '#fff' : '#000'}" fill-opacity="${(Math.abs(v) * (v > 0 ? 0.42 : 0.12)).toFixed(2)}" stroke="#101840" stroke-opacity=".13" stroke-width="1"/>`;
    }
  return (MO_KEPT.tex = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${o}</svg>`)}")`);
};
// the border of a box: a row of gold and white stones
const moBorder = () => {
  if (MO_KEPT.edge) return MO_KEPT.edge;
  const r = vaRnd(77),
    col = ['#efb93f', '#d99a2c', '#f6cf6a', '#efb93f', '#f5f0e1'];
  let o = '<path d="M0 0h60v60H0z" fill="#0b1440"/>';
  for (let y = 0; y < 6; y++)
    for (let x = 0; x < 6; x++)
      if (x === 0 || y === 0 || x === 5 || y === 5)
        o += `<path d="M${x * 10 + 0.8 + r()} ${y * 10 + 0.8 + r()}l${7.6 + r() * 0.8} ${(r() - 0.5).toFixed(1)}v${7.6 + r() * 0.8}h-8z" fill="${col[Math.floor(r() * 5)]}"/>`;
  return (MO_KEPT.edge = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60">${o}</svg>`)}")`);
};

VB_THEMES.mosaic = {
  name: 'Mosaic',
  mix: true,
  cols: ['#f0bd45', '#f7f3e6', '#86c9f0', '#101c56'],
  title: 'Mosaic',
  line: 'Every verb is a broken picture. Put it back together.',
  places: ['The fish', 'The bird', 'The octopus'],
  unit: 'Mosaic',
  safe: 'Pieces',
  go: 'Lay the tiles',
  done: n => (n === 1 ? 'One mosaic restored' : `${n} mosaics restored`),
  world: () => '<div class="mohere" data-mo="wall"></div><div class="molight" aria-hidden="true"></div>',
  spots: MO_ROUND.map(([x, y, r]) => [x - r, y - r, 2 * r, 2 * r + 34]),
  room: () => '<div class="mohere" data-mo="room"></div>',
  dress: el => {
    // the laid pictures are canvases: they take their place once the page stands there
    el.querySelectorAll('.mohere').forEach(x => x.replaceWith(x.dataset.mo === 'wall' ? moWall() : moRoom()));
    el.querySelectorAll('.mofin:empty').forEach(x => {
      const p = moPic(Number(x.dataset.pic)),
        cv = moCanvas(MO_W, MO_H, 3, ''),
        c = cv.getContext('2d');
      c.fillStyle = '#26305f';
      c.fillRect(0, 0, p.w, p.h);
      p.t.forEach(t => moStone(c, t, p.size));
      x.append(cv);
    });
    el.style.setProperty('--motex', moTexture());
    el.style.setProperty('--moedge', moBorder());
  },
  fx: moFx,
  step: moStep,
  open: moOpen,
  fin: (s, i) => `<div class="mofin" data-pic="${moWhich(s, i)}"></div>`
};
