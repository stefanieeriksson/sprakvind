// games/three.js: Word Hunt ("thr"; tablets and laptops; out of Test mode 18 Dec 2026): the start screen of its four ways to play, and one of
// them, Match 3 (it was a game of its own, Three in a row, until 17 Dec 2026). The other three: games/hunt.js, on the same board.
//
// Match 3, her design (16 Dec 2026):
// - Every block is a word. Swap two neighbours; three or more of the same GROUP in a line disappear, the rest fall and
//   new ones drop in. A swap that makes no match isn't allowed (the blocks go back, nothing is lost).
// - What matches: the groups inside the DNA packs, or word pairs (a word matches its own translation and symbol).
// - 4 in a line leaves a bomb (when it goes, the 8 around it go too), 5 clears its whole row and column.
// - A match flashes the translations before the blocks go.
// - The end: when you're stuck, with no goal (so you can only lose, or end it yourself: her default, 17 Dec 2026) or with a
//   number of matches to reach first; or after a number of moves or minutes (a stuck board is mixed again).
// - How it looks (thP, kept on the device) is picked on the start screen, in More options. Every game is in Lab v4 (her choice,
//   18 Dec 2026). Only in Test mode: the other start-page looks, the themes under a game (TH_THEMES), your own
//   colours and Play until.
// Words: languages/<code>/three.json ({w, en, g: group (by aspect), a: aspect v1, f: function, k: kind, s: sign}), fetched when the screen opens.
// Symbols: SG_ART (games/signs-art.js); a word without one shows as a word. No chips, no word progress.

const TH_LANGS = ['sv', 'es', 'de', 'fr', 'ja', 'en']; // the languages with a three.json
const thHas = () => TH_LANGS.includes(sgBase()) && !PHONE.matches;
const TW = 8,
  TH = 7;
const TH_MOST = 8; // the most tile groups in a game: the palettes have 8 colours
// The palettes: [id, name, 8 colours]. A game gives its groups the colours from the left, so the order matters: the first 3, 4, 5…
// are always the ones that differ most, for colour-blind eyes too (worked out with numbers, 17 Dec 2026). Berry is the one for
// Blocks (her pick), Original is her first one, and every theme has one of its own. Confetti is hers too, for the Haunted house: the
// colours and their order are her pick (31 Dec 2026), so not sorted by numbers.
const TH_PALS = [
  ['berry', 'Berry', '#6a3385 #b99ff2 #cdd94f #4c9a68 #efe5d6 #93cbf3 #ffb48c #d8407f'],
  ['original', 'Original', '#97221a #f5c070 #393ff5 #e6679f #79e5fa #866ac3 #7db674 #d2d0d0'],
  ['alien', 'Alien', '#4b2fa8 #b8f07c #b79be8 #7fe6fb #4a7be6 #c63f95 #ff7d9c #f9cdb6'], // the colours of its start page
  ['lab', 'Lab', '#2f7df0 #ffa63a #b52a3c #d8eef8 #f0559a #bf9dff #e6ee4e #4fc79c'],
  ['confetti', 'Confetti', '#669d34 #0587c8 #814ea6 #bf3b84 #c4bc00 #61187c #7db674 #ffab01']
];
// The themes of the games: [id, name, the palette and the block style it starts with]. Without Test mode only the Lab, in Lab v4
// (her choice, 18 Dec 2026). In Test mode the start page's look decides (thTheme), and the buttons under a game change both.
// The pictures behind a game: HP_ROOMS in games/hunt-art.js; the rest: css/34-three.css. Your palette and blocks are kept per theme.
const TH_THEMES = [
  ['blocks', 'Blocks', 'berry', 'plain'],
  ['haunted', 'Haunted house', 'confetti', 'plain'],
  ['alien', 'Alien', 'alien', 'screen'],
  ['lab', 'Lab', 'alien', 'glass']
];
// what the blocks are made of; any style goes with any theme (her wish, 17 Dec 2026)
const TH_MADE = [
  ['plain', 'Plain'],
  ['screen', 'Alien'],
  ['glass', 'Lab']
];
// what matches in Match 3: [id, name] (By aspect v1, By function and Parts of speech went on 17 Dec 2026)
const TH_SLICES = [
  ['dna', 'Tile groups'], // the groups inside the DNA packs: "groups" in three.json
  ['pair', 'Word pairs'] // a word and its own translation
];
const thSlice = v => TH_SLICES.find(x => x[0] === v) || TH_SLICES[0];
// the groups a game gets (her rules, 17 Dec 2026): everything picked in the Library, or a random few when that is more than fit.
// {pair: word pairs?, all: how many there are, g: how many you get}
const thGet = c => {
  const pair = c.hm === 'match3' && c.v === 'pair',
    all = pair ? thPool().length : c.hm === 'match3' ? thAspects().length : huPool(c).length;
  return { pair, all, g: Math.min(all, TH_MOST) };
};
const TH_LEAST = { survival: 3, match3: 4 }; // with fewer, the blocks match by themselves; Tempo and Casual take any number
const thLeast = hm => TH_LEAST[hm] || 1;
// how it ends: [id, name, the choices, the one to start with, what a choice is called]
const TH_ENDS = [
  ['stuck', 'Until you’re stuck', [0, 20, 40, 60], 0, n => (n ? n + ' matches' : 'No goal')], // no goal: you can't win, only get stuck
  ['moves', 'Moves', [20, 30, 50], 30, n => n + ' moves'],
  ['time', 'Timer', [1, 2, 3], 2, n => n + ' min']
];
const thEnd = e => TH_ENDS.find(x => x[0] === e) || TH_ENDS[0];

// ---------- kept on the device: the switches and the best scores ----------
const TH_KEY = 'sprakvind-three';
const thStore = () => {
  try {
    return JSON.parse(localStorage.getItem(TH_KEY) || '{}') || {};
  } catch (e) {
    return {};
  }
};
const thPut = x => {
  try {
    localStorage.setItem(TH_KEY, JSON.stringify(Object.assign(thStore(), x)));
  } catch (e) {}
};
const TH_SW = [
  [
    'col',
    'Block colours',
    [
      ['on', 'On'],
      ['off', 'Off']
    ]
  ],
  [
    'show',
    'Blocks show',
    [
      ['word', 'Word'],
      ['sym', 'Symbol'],
      ['both', 'Both']
    ]
  ],
  [
    'skin',
    'Plain blocks',
    [
      ['enamel', 'Enamel'],
      ['candy', 'Candy'],
      ['flat', 'Flat']
    ]
  ]
];
const thP = k => {
  const o = TH_SW.find(x => x[0] === k)[2].map(x => x[0]),
    v = thStore()[k];
  return o.includes(v) ? v : o[0];
};
// More options (her design, 18 Dec 2026): Game (how you play) and Look (the blocks), one column
// a switch for a choice that is on or off: data-v is what a click sets, so the set-up's own click handler (core/sets.js) works
const hpSw = k =>
  `<div class="hpswg" data-k="${k}"><button type="button" class="hpsw" role="switch" aria-labelledby="hp-${k}" data-v="off"><i></i></button></div>`;
const hpSwSet = (b, on) => {
  b.setAttribute('aria-checked', on);
  b.dataset.v = on ? 'off' : 'on';
  b.removeAttribute('aria-pressed');
};
// the block styles, each a block in its own style with its name on it: the plain ones (enamel, candy, flat) and the made ones (TH_MADE)
const TH_TILES = [
  ['enamel', 'Enamel'],
  ['candy', 'Candy'],
  ['flat', 'Flat'],
  ['screen', 'Alien'],
  ['glass', 'Lab']
];
const TH_PLAIN = ['enamel', 'candy', 'flat'];
const thTileNow = () => (thMade() === 'plain' ? thP('skin') : thMade());
const thTiles = () =>
  TH_TILES.map(
    ([v, n], i) =>
      `<button type="button" data-thtile="${v}" aria-pressed="${thTileNow() === v}"><span class="thboard hpmini" data-skin="${v}" data-col="on" data-show="word"><span class="thtiles"><span class="tht" data-slot="${i % 4}"><span class="thb"><b class="thw">${n}</b></span></span></span></span></button>`
  ).join('');

// ---------- the theme, its palette, and your own colours ----------
// the start page is Lab v4; the other looks only in Test mode
const thPage = () => (S.petTest && (TH_PAGES.find(x => x[0] === thStore().page) || [])[0]) || 'lab4';
const thTheme = () => TH_THEMES.find(x => x[0] === thPage().replace(/\d$/, '')); // the labs are one theme
// what was picked for this theme: {made: the block style, pal, own: {the number of the colour: a colour of your own}}
const thMine = () => (thStore().mine || {})[thTheme()[0]] || {};
const thMinePut = x =>
  thPut({ mine: Object.assign({}, thStore().mine, { [thTheme()[0]]: Object.assign({}, thMine(), x) }) });
const thPal = () => TH_PALS.find(x => x[0] === thMine().pal) || TH_PALS.find(x => x[0] === thTheme()[2]);
// colour number i (0 to 7)
const thCol = i => {
  const own = (thMine().own || {})[i];
  return /^#[0-9a-f]{6}$/i.test(own) ? own : thPal()[2].split(' ')[i];
};
// a block's colour, with dark words on a light one
const thInk = c => {
  const [r, g, b] = [1, 3, 5].map(i => {
    const v = parseInt(c.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.25 ? ['#17181d', 0] : ['#ffffff', 0.45];
};
const thVars = c => `--c:${c};--t:${thInk(c)[0]};--sh:${thInk(c)[1]}`;
const thTint = (e, c) =>
  thVars(c)
    .split(';')
    .forEach(v => e.style.setProperty(...v.split(':')));
// the palettes and, in Test mode, the eight colours, in More options
const thColours = () =>
  `<div class="thpals" role="group" aria-labelledby="thpalh">${TH_PALS.map(
    ([id, n, cs]) =>
      `<button type="button" data-thpal="${id}"><span>${cs
        .split(' ')
        .map(c => `<i style="background:${c}"></i>`)
        .join('')}</span>${n}</button>`
  ).join('')}</div>${
    S.petTest
      ? `<div class="thown" role="group" aria-label="Your own colours">${Array.from(
          { length: TH_MOST },
          (_, i) => `<input type="color" data-thcol="${i}" value="${thCol(i)}" aria-label="Colour ${i + 1}">`
        ).join('')}</div>`
      : ''
  }`; // your own colours: Test mode only
// a row of buttons for the block style, in More options
const thMadeList = () => TH_MADE; // the old wood (Haunted house) went on 18 Dec 2026: she didn't like it
const thMade = () => (thMadeList().find(x => x[0] === thMine().made) || [thTheme()[3]])[0];
const thMades = () =>
  thMadeList()
    .map(
      ([v, n]) => `<button type="button" data-thmade="${v}" aria-pressed="${thMade() === v}">${n}</button>`
    )
    .join('');
// under a game, in Test mode: the theme and the blocks. The Lab is two there: v3's picture or v4's, both in v4's colours
const TH_LABS = [
  ['lab3', 'Lab v3'],
  ['lab4', 'Lab v4']
];
const thRoom = () => {
  const [id] = thTheme();
  return id !== 'lab' ? id : /^lab[3]$|^lab$/.test(thPage()) ? 'lab3' : 'lab4';
};
const thLooks = () =>
  !S.petTest
    ? ''
    : `<div class="thlooks"><div role="group" aria-label="Theme"><span>Theme</span>${TH_THEMES.flatMap(
        ([v, n]) => (v === 'lab' ? TH_LABS : [[v, n]])
      )
        .map(([v, n]) => `<button type="button" data-thlook="${v}">${n}</button>`)
        .join('')}</div><div role="group" aria-label="Blocks"><span>Blocks</span>${thMades()}</div></div>`;

// show everything the way it is picked now: the switches, the colours, and in a game the theme
function thDress() {
  stageEl
    .querySelectorAll('[data-th]')
    .forEach(x => x.setAttribute('aria-pressed', thP(x.dataset.th) === x.dataset.v));
  stageEl
    .querySelectorAll('[data-thmade]')
    .forEach(x => x.setAttribute('aria-pressed', x.dataset.thmade === thMade()));
  // More options: the block colours switch, the block styles, and the palettes only when blocks have colours
  stageEl.querySelectorAll('.hpsw[data-th]').forEach(b => hpSwSet(b, thP(b.dataset.th) === 'on'));
  stageEl
    .querySelectorAll('[data-thtile]')
    .forEach(x => x.setAttribute('aria-pressed', x.dataset.thtile === thTileNow()));
  const pals = stageEl.querySelector('#thcolsec');
  if (pals) pals.hidden = thP('col') === 'off';
  stageEl.querySelectorAll('[data-slot]').forEach(e => thTint(e, thCol(e.dataset.slot)));
  stageEl.querySelectorAll('[data-thcol]').forEach(x => (x.value = thCol(x.dataset.thcol)));
  const own = Object.keys(thMine().own || {}).length;
  stageEl
    .querySelectorAll('[data-thpal]')
    .forEach(x => x.setAttribute('aria-pressed', !own && x.dataset.thpal === thPal()[0]));
  const b = stageEl.querySelector('.thboard:not(.hpmini)');
  if (!b) return;
  const [id] = thTheme(),
    room = thRoom();
  stageEl.dataset.vbth = { blocks: 'original', lab: 'lab4' }[id] || id; // its letters and lines: css/38-verbs-themes.css
  b.dataset.col = thP('col');
  b.dataset.show = thP('show');
  b.dataset.skin = thMade() === 'plain' ? thP('skin') : thMade();
  const was = stageEl.querySelector('.vbscene');
  stageEl
    .querySelectorAll('[data-thlook]')
    .forEach(x => x.setAttribute('aria-pressed', x.dataset.thlook === room));
  if ((was ? was.dataset.of : '') !== (HP_ROOMS[room] ? room : '')) {
    if (was) was.remove();
    if (HP_ROOMS[room])
      stageEl.insertAdjacentHTML(
        'afterbegin',
        `<div class="vbscene" data-of="${room}">${HP_ROOMS[room]()}</div>`
      );
  }
}
// give the blocks and their list the colours that are picked now
function thPaint(s) {
  s.G.forEach(g => (g.c = thCol(g.i)));
  s.b.forEach(t => {
    const e = t && thEl(t);
    if (e) thTint(e, s.G[t.g].c);
  });
}
function thPickLook(e) {
  const b =
    e.target.closest &&
    e.target.closest('[data-th], [data-thmade], [data-thtile], [data-thpal], [data-thlook]');
  if (!b) return;
  const d = b.dataset;
  if (d.th) thPut({ [d.th]: d.v });
  else if (d.thmade) thMinePut({ made: d.thmade });
  else if (d.thtile) {
    thMinePut({ made: TH_PLAIN.includes(d.thtile) ? 'plain' : d.thtile });
    if (TH_PLAIN.includes(d.thtile)) thPut({ skin: d.thtile });
  } else if (d.thpal)
    thMinePut({ pal: d.thpal, own: {} }); // a palette replaces your own colours
  else if (d.thlook !== thRoom()) thPut({ page: d.thlook });
  thDress();
  if (tr3 && stageEl.querySelector('.thboard:not(.hpmini)')) {
    thPaint(tr3);
    if (tr3.hunt) huStack(tr3);
  }
}
document.addEventListener('click', thPickLook);
function thPickCol(e) {
  const x = e.target;
  if (!x.dataset || x.dataset.thcol == null) return;
  thMinePut({ own: Object.assign({}, thMine().own, { [x.dataset.thcol]: x.value }) });
  thDress();
}
document.addEventListener('input', thPickCol);

// ---------- the words ----------
const THD = {};
async function thLoad() {
  const c = sgBase();
  if (!THD[c]) THD[c] = await window.palLoadThree(c);
  return THD[c];
}
const thBare = w => w.w.replace(/[¿?]/g, '');
// The tile groups: every group inside the DNA packs ('dwho:who'), and every other word pack as one group ('cafe'; her wish, 17 Dec
// 2026). A word's k is the group it is in. The DNA words come from three.json, the others are the packs' own cards.
const thKeys = id => (partOf(id) || !fam(id).dna ? [id] : fam(id).parts.map(x => id + ':' + x.id));
// a meaning that is too long for a block goes without what stands in brackets
const thShort = en => (en.length > 20 && en.replace(/\s*\([^)]*\)/g, '').trim()) || en;
function thWords() {
  const d = THD[sgBase()];
  if (!d) return [];
  if (d.from !== C) {
    d.from = C; // once per loaded language
    const pack = Object.fromEntries(FAM.filter(f => f.dna).flatMap(f => f.parts.map(x => [x.id, f.id])));
    for (const w of d.words) {
      const cs = C.filter(c => c.grp && c.es === thBare(w)),
        c = cs.find(x => x.grp === w.g) || cs[0];
      w.card = c ? c.id : '';
      if (c) w.g = c.grp;
      w.k = pack[w.g] + ':' + w.g;
    }
    const other = new Set(FAM.filter(f => !f.dna).map(f => f.id));
    d.all = d.words.concat(
      C.filter(c => other.has(c.o) && c.es && c.en).map(c => ({
        w: c.es,
        en: thShort(c.en),
        g: '',
        k: c.o,
        card: c.id
      }))
    );
  }
  return d.all;
}
// the groups picked in the Library, or null when none is picked
function thChosen() {
  const ids = tIds(sharedT()).filter(tOk);
  if (ids.length && playNew) ids.push(...playNew); // "Play it now": the new ones join the others
  return ids.length ? new Set(ids.flatMap(thKeys)) : null;
}
// "Play it now" on an end screen: the groups that must be in this game
const thNew = () => (playNew || []).flatMap(thKeys);
// every group that is open (core/progression.js): [its key, its name]
const thOpen = () =>
  dnaFams()
    .flatMap(f => openParts(f).map(x => [f.id + ':' + x.id, x.en]))
    .concat(
      openFAM()
        .filter(f => !f.dna)
        .map(f => [f.id, f.en])
    );
// the groups to play with that have enough words: {k: key, n: name, w: its words}
function thAspects() {
  const on = thChosen(),
    by = new Map();
  for (const w of thWords()) {
    if (!by.has(w.k)) by.set(w.k, []);
    by.get(w.k).push(w);
  }
  return thOpen()
    .filter(([k]) => !on || on.has(k))
    .map(([k, n]) => ({ k, n, w: by.get(k) || [] }))
    .filter(x => x.w.length >= 3);
}
// Nothing picked: the DNA groups come first, the other packs only fill up what is left (her rule, 17 Dec 2026)
const thIsDna = x => x.k.includes(':');
const thFirst = gs => (thChosen() ? gs : gs.sort((a, b) => thIsDna(b) - thIsDna(a)));
const thPool = () => {
  const gs = thAspects(),
    dna = gs.filter(thIsDna).flatMap(x => x.w);
  return !thChosen() && dna.length >= TH_MOST ? dna : gs.flatMap(x => x.w);
};
// the groups of a game: {n: name, i: the number of its colour, c: that colour, w: its words}
const thGroup = (i, d) => Object.assign({ i, c: thCol(i) }, d);
function thGroups(cfg) {
  const all = thPool(),
    sym = thP('show') === 'sym';
  if (cfg.v === 'pair') {
    const signs = all.filter(w => w.s),
      ws = frShuffle(sym && signs.length >= cfg.g ? signs : all);
    return ws.slice(0, cfg.g).map((w, i) => thGroup(i, { n: w.w, w: [w], pair: true }));
  }
  const gs = thFirst(frShuffle(thAspects()));
  // symbols only: the groups that have symbols come first
  if (sym) gs.sort((a, b) => b.w.some(w => w.s) - a.w.some(w => w.s));
  // a new pack is always in; with the board full, one of the others stays out
  const must = thNew();
  if (must.length) gs.sort((a, b) => must.includes(b.k) - must.includes(a.k));
  // more groups than colours, so every game hands them out anew
  return gs.slice(0, cfg.g).map((x, i) => thGroup(i, { n: x.n, w: x.w }));
}

// ---------- the board: pure rules, no drawing ----------
// b: an array of TW × TH tiles {id, g: group, w: word, f: face (pairs: w / en / s), bomb} read left to right, top down
const thAt = (b, x, y) => (x < 0 || y < 0 || x >= TW || y >= TH ? null : b[y * TW + x]);
let thId = 0;
function thTile(G, near = []) {
  const g = Math.floor(Math.random() * G.length),
    sym = thP('show') === 'sym',
    has = G[g].w.filter(w => w.s),
    ws = sym && has.length ? has : G[g].w,
    fresh = ws.filter(w => !near.includes(w)),
    w = mix(fresh.length ? fresh : ws.slice())[0],
    f = G[g].pair ? mix(w.s ? ['w', 'en', 's'] : ['w', 'en'])[0] : 'w';
  return { id: ++thId, g, w, f, bomb: false };
}
// every line of three or more: [{at: [indexes], g}]
function thRuns(b, W = TW, H = TH) {
  const out = [],
    scan = (n, m, ix) => {
      for (let i = 0; i < n; i++)
        for (let j = 0, k; j < m; j = k) {
          const t = b[ix(i, j)];
          for (k = j + 1; k < m && t && b[ix(i, k)] && b[ix(i, k)].g === t.g; k++);
          if (t && k - j >= 3)
            out.push({ g: t.g, at: Array.from({ length: k - j }, (_, d) => ix(i, j + d)) });
        }
    };
  scan(H, W, (y, x) => y * W + x);
  scan(W, H, (x, y) => y * W + x);
  return out;
}
const thSwap = (b, i, j) => {
  const c = b.slice();
  [c[i], c[j]] = [c[j], c[i]];
  return c;
};
// the swaps that make a match
function thMoves(b) {
  const out = [];
  for (let i = 0; i < b.length; i++)
    for (const j of [i % TW < TW - 1 ? i + 1 : -1, i + TW < b.length ? i + TW : -1])
      if (j > 0 && b[i].g !== b[j].g && thRuns(thSwap(b, i, j)).length) out.push([i, j]);
  return out;
}
function thFill(G) {
  let b;
  do {
    b = [];
    for (let i = 0; i < TW * TH; i++) {
      let t;
      do
        t = thTile(
          G,
          [b[i - 1], b[i - TW]].filter(Boolean).map(x => x.w)
        );
      while (
        (i % TW > 1 && b[i - 1].g === t.g && b[i - 2].g === t.g) ||
        (i >= 2 * TW && b[i - TW].g === t.g && b[i - 2 * TW].g === t.g)
      );
      b.push(t);
    }
  } while (!thMoves(b).length);
  return b;
}
// what goes when these lines are matched: the blocks, the bombs that go off, the bombs that are left behind
function thBlast(b, runs, hot) {
  const gone = new Set(),
    leave = [];
  for (const r of runs) {
    r.at.forEach(i => gone.add(i));
    const mid = r.at.find(i => hot.includes(i));
    const at = mid == null ? r.at[r.at.length >> 1] : mid;
    if (r.at.length === 4) leave.push(at);
    if (r.at.length > 4)
      for (let k = 0; k < b.length; k++)
        if (k % TW === at % TW || Math.floor(k / TW) === Math.floor(at / TW)) gone.add(k);
  }
  const boom = [];
  for (const i of gone)
    if (b[i] && b[i].bomb) {
      boom.push(i);
      for (let y = -1; y < 2; y++)
        for (let x = -1; x < 2; x++) {
          const c = (i % TW) + x,
            r = Math.floor(i / TW) + y;
          if (c >= 0 && c < TW && r >= 0 && r < TH) gone.add(r * TW + c); // a Set grows while it's walked: chains work
        }
    }
  return { gone, boom, leave: leave.filter(i => !b[i].bomb) };
}

// ---------- drawing ----------
const thFace = (t, G) => {
  const w = t.w,
    // kana are wider than letters; a single word that is too long even for xl gets smaller still
    len = s => {
      const n = s.length * (/[\u3040-\u30ff]/.test(s) ? 1.6 : 1) + (s.match(/[mw]/gi) || []).length * 0.4; // m and w are wide
      return n > 9 ? (/[^\s/]{12}/.test(s) || n > 24 ? ' xl xx' : ' xl') : n > 6 ? ' l' : '';
    },
    word = `<b class="thw${len(w.w)}" lang="${sgBase()}">${esc(w.w)}</b>`,
    sym = w.s ? `<span class="ths">${sgArt(w.s)}</span>` : '';
  if (t.f === 'en') return `<b class="thw en${len(w.en)}">${esc(w.en)}</b>`;
  if (t.f === 's') return `<span class="ths only">${sgArt(w.s)}</span>`;
  return G[t.g].pair ? word : word + sym;
};
// plain: Word Hunt, where the meaning must not be read out with the word
const thBlock = (t, G, plain) =>
  `<button type="button" class="tht${t.w.s && t.f !== 'en' ? ' has' : ''}${G[t.g].pair ? ' pr' : ''}" data-t="${t.id}"${plain ? ` aria-label="${esc(t.f === 'en' ? t.w.en : t.w.w)}"` : ''} style="${thVars(G[t.g].c)}"><span class="thb">${thFace(t, G)}</span><span class="then"${t.f === 'en' ? ` lang="${sgBase()}"` : ''}>${esc(t.f === 'en' ? t.w.w : t.w.en)}</span><i class="thbomb" aria-hidden="true"></i></button>`;
const thEl = t => stageEl.querySelector(`.tht[data-t="${t.id}"]`);
// put every block where it belongs; from = blocks that start above the board (how many rows up)
function thPlace(s, from) {
  const box = stageEl.querySelector('.thtiles');
  s.b.forEach((t, i) => {
    if (!t) return;
    let e = thEl(t);
    if (!e) {
      box.insertAdjacentHTML('beforeend', thBlock(t, s.G));
      e = box.lastElementChild;
      e.style.setProperty('--x', i % TW);
      e.style.setProperty(
        '--y',
        t.from != null ? t.from : Math.floor(i / TW) - ((from && from[i % TW]) || 0)
      );
      void e.offsetWidth;
    }
    e.style.setProperty('--x', i % TW);
    e.style.setProperty('--y', Math.floor(i / TW));
    e.dataset.i = i;
    e.classList.toggle('bomb', t.bomb);
  });
}
const thWait = ms => new Promise(r => setTimeout(r, ms));
const thLive = s => tr3 === s && inProg === 'thr' && !!stageEl.querySelector('.thtiles');

// the bits beside the board that both games have: the groups (their squares are colour pickers), and the styling, folded
const thLegend = G =>
  `<div class="thgs"><ul>${G.map(g => `<li><i data-slot="${g.i}"></i><span${g.pair ? ` lang="${sgBase()}"` : ''}>${esc(g.n)}</span></li>`).join('')}</ul></div>`;
// the space above the board: words and what they mean
const thMatched = ws =>
  [...new Map(ws.map(w => [w.w, w])).values()]
    .slice(0, 5)
    .map(w => `<span class="thm"><b lang="${sgBase()}">${esc(w.w)}</b> ${esc(w.en)}</span>`)
    .join('');

// ---------- the start screen ----------
// One game, Word Hunt, with four ways to play (HU_MODES in games/hunt.js; her design, 17 Dec 2026).
// The looks of this page, to choose from: Blocks is made of the game's own blocks; in the others the four are places in a picture
// (games/hunt-art.js). The game opens in the same theme. css/36-three-start.css
const TH_PAGES = [
  ['blocks', 'Blocks'],
  ['haunted', 'Haunted house'],
  ['alien', 'Alien'],
  ['lab', 'Lab v1'],
  ['lab2', 'Lab v2'],
  ['lab3', 'Lab v3'],
  ['lab4', 'Lab v4']
];
// another look: the page is built again, with the choices that were made on it
function thTurnPage(e) {
  const b = e.target.closest && e.target.closest('[data-thpage]');
  if (!b || !setCfg || setCfg.m !== 'thr') return;
  thPut({ page: b.dataset.thpage });
  S.setup.thr = Object.assign({ t: '', n: setCfg.cfg.n }, gameOf('thr').extra(setCfg.cfg));
  setup('thr');
  const now = stageEl.querySelector(`[data-thpage="${thPage()}"]`);
  if (now) now.focus({ preventScroll: true });
}
document.addEventListener('click', thTurnPage);
// the ways to play in a picture, in the block's own ink: blocks (faint), and what matters in full
const hpBits = (rows, lit) =>
  rows
    .map((r, y) =>
      [...r]
        .map((ch, x) =>
          ch === '.'
            ? ''
            : `<rect x="${x * 24 + 2}" y="${y * 20 + 2}" width="20" height="16" rx="4" opacity="${ch === 'x' ? 1 : 0.28}"/>`
        )
        .join('')
    )
    .join('') + (lit || '');
const HP_ART = {
  survival: `<svg viewBox="0 0 168 62">${hpBits(['ooo', 'xxx', 'ooo'], '<g transform="translate(88 14) scale(1.4)"><path d="M12 20.5 4.200 12.800a4.900 4.900 0 0 1 7-6.900l.8.8.8-.8a4.900 4.900 0 0 1 7 6.900z"/></g><path d="M134 24v16M126 32h16" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>')}</svg>`,
  tempo: `<svg viewBox="0 0 168 62">${hpBits(['o.o', '.oo', 'o..'], '<circle cx="114" cy="34" r="22" fill="none" stroke="currentColor" stroke-width="5"/><path d="M114 22v12l8 6M106 5h16" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>')}</svg>`,
  casual: `<svg viewBox="0 0 168 62">${hpBits(['o.o', 'oxo', '.oo'], '<path d="M102 19 90 31l12 12M134 19l12 12-12 12" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>')}</svg>`,
  match3: `<svg viewBox="0 0 168 62">${hpBits(['oxo', 'xox', 'ooo'], '<path d="M100 50V14M90 24l10-11 10 11M134 12v36M124 38l10 11 10-11" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>')}</svg>`
};
// the game's name in blocks, one letter each
const hpTitle = name =>
  name
    .split(' ')
    .map(
      (w, k, all) =>
        `<span>${[...w]
          .map((ch, i) => {
            const n = all.slice(0, k).join('').length + i;
            return `<i data-slot="${n % TH_MOST}" style="--n:${n}">${ch}</i>`;
          })
          .join('')}</span>`
    )
    .join(' ');
// read the choices again: another pick in the Library, or the words have just been loaded
const thAgain = () => setCfg && setCfg.m === 'thr' && !inProg && $('#hp') && thUpd && thUpd(setCfg.cfg);
let thUpd = null;
// take a tile group out of the pick: out of the left panel too. With a whole pack (or nothing) picked, the others stay
function thOut(e) {
  const b = e.target.closest && e.target.closest('[data-thout]');
  if (!b) return;
  const on = thChosen(),
    stays = k => (!on || on.has(k)) && k !== b.dataset.thout,
    ids = dnaFams()
      .flatMap(f => {
        const open = openParts(f).map(x => f.id + ':' + x.id),
          keep = open.filter(stays);
        return keep.length === open.length ? [f.id] : keep;
      })
      .concat(
        openFAM()
          .filter(f => !f.dna && stays(f.id))
          .map(f => f.id)
      );
  shareT(ids.join('+'));
  paintMini();
  thAgain();
}
document.addEventListener('click', thOut);
SUI.thr = cfg => {
  const pills = (k, list) =>
      `<div class="thpills" role="group" aria-labelledby="hp-${k}" data-k="${k}">${list
        .map(
          ([v, t]) =>
            `<button type="button" data-v="${v}" aria-pressed="${String(v) === String(cfg[k])}">${t}</button>`
        )
        .join('')}</div>`,
    onOff = [
      ['on', 'On'],
      ['off', 'Off']
    ],
    page = thPage(),
    W = HP_WORLDS[page],
    name = tr('Word Hunt'),
    switcher = !S.petTest
      ? ''
      : `<div class="hppages" role="group" aria-label="The look of this page"><span>This page</span>${TH_PAGES.map(([v, n]) => `<button type="button" data-thpage="${v}" aria-pressed="${v === page}">${n}</button>`).join('')}</div>`,
    ways = 'role="group" aria-label="How do you want to play?" data-k="hm"',
    top = W
      ? `<div class="vbworld">${W.world()}<div class="vbtitle"><h3 class="vbttl">${name}</h3>${W.line ? `<p>${W.line}</p>` : ''}</div><div class="vbspots" ${ways}>${HU_MODES.map(
          ([v, n, , short], i) => {
            const [x, y, w, h] = W.spots()[i];
            return `<button type="button" data-v="${v}" aria-pressed="${cfg.hm === v}" style="left:${(x / 12).toFixed(2)}%;top:${(y / 6.2).toFixed(2)}%;width:${(w / 12).toFixed(2)}%;height:${(h / 6.2).toFixed(2)}%"><span class="vbtag"><b>${n}</b><span>${short}</span></span></button>`;
          }
        ).join('')}</div></div><p class="hpwhat" id="thwhat"></p>`
      : `<div class="hphero"><div class="hpin"><h3 class="hptitle" aria-label="${name}">${hpTitle(name)}</h3><p id="thwhat"></p></div></div>
 <div class="hpbig" ${ways}>${HU_MODES.map(([v, n, d], i) => {
   const slot = [7, 5, 3, 6][i]; // four that look good together in Berry
   return `<button type="button" data-v="${v}" aria-pressed="${cfg.hm === v}" data-slot="${slot}"><span class="hpart" aria-hidden="true">${HP_ART[v]}</span><b>${n}</b><span>${d}</span></button>`;
 }).join('')}</div>`;
  const ui = {
    html: `<div class="hp${W ? ' hpthemed' : ''}" id="hp" data-pg="${page}">${switcher}${top}
 <div class="hprow"><div class="hpoff"><h4 id="hp-hz">Board</h4><div class="hpo" role="group" aria-labelledby="hp-hz" data-k="hz">${HU_SIZES.map(([n, w, h]) => `<button type="button" data-v="${n}" aria-label="${n} words" aria-pressed="${n === Number(cfg.hz)}"><b>${n}</b><svg viewBox="0 0 ${w * 6} ${h * 5}" style="width:${w * 8}px" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<rect x="${(i % w) * 6 + 0.5}" y="${Math.floor(i / w) * 5 + 0.5}" width="5" height="4" rx="1"/>`).join('')}</svg></button>`).join('')}</div></div>
 <div class="hpoff"><h4 id="hp-ht">On top</h4>${pills('ht', [
   ['word', 'Word'],
   ['meaning', 'Meaning']
 ])}</div>
 <div class="hpgroups"><h4 id="thgn"></h4><p id="thfrom"></p><ul class="pkpills" id="thnames"></ul><p id="thtip"></p><p class="hpwords"><span id="thwords"></span> <button type="button" id="thclear">Use everything</button></p></div></div>
 ${huPickRows(cfg)}
 <details class="hpmore" id="hpmore"><summary>More options</summary><div class="hpopts">
 <section class="hpsec" id="hpgame"><h4 class="hpsech">Game</h4>
 <div class="hpopt" data-hm="sent"><div><h4 id="hp-hs">Sentence under the word</h4></div>${hpSw('hs')}</div>
 <div class="hpopt" data-hm="survival"><div><h4 id="hp-hx">New groups join</h4><p class="thnote" id="huxn"></p></div>${hpSw('hx')}</div>
 <div class="hpopt" data-hm="survival"><div><h4 id="hp-hd">Duplicates</h4><p class="thnote" id="hudn"></p></div>${hpSw('hd')}</div>
 <div class="hpopt col" data-hm="until"><h4 id="hp-e">Play until</h4>${pills(
   'e',
   TH_ENDS.map(x => [x[0], x[1]])
 )}${TH_ENDS.map(
   ([id, , ns, , nm]) =>
     `<div class="sub" data-of="${id}"><span id="hp-${id}" hidden>How many</span>${pills(
       id,
       ns.map(n => [n, nm(n)])
     )}</div>`
 ).join('')}<p class="thnote" id="thuntil"></p></div>
 <div class="hpopt" data-hm="match3"><div><h4 id="hp-v">Match</h4><p class="thnote" id="thvn"></p></div>${pills('v', TH_SLICES).replace('class="thpills"', 'class="thpills hpseg"')}</div></section>
 <section class="hpsec"><h4 class="hpsech">Look</h4>
 <div class="hpopt col"><h4 id="thmadeh">Blocks</h4><div class="hptiles" role="group" aria-labelledby="thmadeh">${thTiles()}</div></div>
 <div class="hpopt"><div><h4 id="hp-col">Block colours</h4></div><button type="button" class="hpsw" role="switch" data-th="col" data-v="off" aria-labelledby="hp-col"><i></i></button></div>
 <div class="hpopt"><div><h4 id="hp-show">Blocks show</h4></div><div class="thpills hpseg" role="group" aria-labelledby="hp-show">${[
   ['word', 'Word'],
   ['sym', 'Symbol'],
   ['both', 'Both']
 ]
   .map(([v, t]) => `<button type="button" data-th="show" data-v="${v}">${t}</button>`)
   .join('')}</div></div>
 <div class="hpopt col" id="thcolsec"><h4 id="thpalh">Colours</h4>${thColours()}</div></section></div></details></div>
 <div class="gofoot thgo"><span class="gico" aria-hidden="true"><i></i><i></i><i></i></span><div class="pinfo"><b id="dsum"></b><span id="sinfo"></span></div><button class="pri go" id="sgo">Start</button></div>`,
    upd: c => {
      if (!$('#hp')) return;
      thDress();
      ['moves', 'time', 'stuck', 'hz'].forEach(k => (c[k] = Number(c[k])));
      stageEl.dataset.vbth = W ? page : 'original'; // the pictures' letters and labels: css/38-verbs-themes.css
      const way = huMode(c.hm),
        m3 = c.hm === 'match3',
        surv = c.hm === 'survival',
        on = thChosen(),
        { pair, all, g } = thGet(c),
        least = thLeast(c.hm),
        ready = thWords().length > 0,
        few = ready && all < least,
        rows = { survival: surv, match3: m3, until: m3 && S.petTest, sent: !m3 && c.ht === 'word' }; // Play until: Test mode only
      // the rows that belong to this way to play; Board and On top mean nothing in Match 3
      stageEl.querySelectorAll('#hpmore [data-hm]').forEach(x => (x.hidden = !rows[x.dataset.hm]));
      $('#hpgame').hidden = !Object.values(rows).some(Boolean); // Tempo and Casual with the meaning on top: nothing to set
      stageEl
        .querySelectorAll('#hpmore [data-k] > .hpsw')
        .forEach(b => hpSwSet(b, c[b.parentNode.dataset.k] === 'on'));
      stageEl.querySelectorAll('.hpoff').forEach(x => {
        x.classList.toggle('off', m3);
        x.querySelectorAll('button').forEach(b => (b.disabled = m3));
      });
      $('#thwhat').textContent = W
        ? way[2]
        : m3
          ? 'Every block is a word. Line up three of the same group.'
          : c.ht === 'word'
            ? 'A word comes up. Find what it means on the board.'
            : 'A meaning comes up. Find the word on the board.';
      // which tile groups you get, and how many
      const rest = all > g,
        dna = thAspects().filter(thIsDna).length;
      $('#thgn').textContent = !ready ? 'Tile groups' : pair ? `${g} word pairs` : pl(g, 'tile group');
      $('#thfrom').textContent =
        !ready || few
          ? ''
          : !rest
            ? pair
              ? 'A word matches its own translation.'
              : 'You play with all of these. Click one to take it out.'
            : pair
              ? `Picked at random from ${all} words when you start.`
              : !on && c.sw
                ? `Picked from all your open packs when you start.`
                : !on
                  ? dna >= g
                    ? `Picked at random from your ${dna} DNA groups when you start.`
                    : `Your ${pl(dna, 'DNA group')} and ${pl(g - dna, 'random pack')}.`
                  : surv && c.hx === 'on'
                    ? `Picked at random from ${all} when you start. The others join along the way.`
                    : `Picked at random from ${all} when you start.`;
      // a pill per group in its Library colour; a click takes it out of the pick
      $('#thnames').innerHTML =
        pair || !(on || all <= 12)
          ? ''
          : thAspects()
              .map(x => packPill(x.k, x.n, 'thout'))
              .join('');
      $('#thtip').textContent = !ready
        ? ''
        : few
          ? `You need at least ${least} tile groups for this. Pick ${least - all} more in the Library.`
          : m3 && !pair && g < 7 && c.e === 'stuck'
            ? 'Recommended: 7 or 8 tile groups. With fewer you hardly ever get stuck.'
            : surv && c.hz < 56 && g > 5
              ? 'On a small board, fewer tile groups give more matches, and more lives.'
              : !m3 && g < 4
                ? 'Recommended: at least 4 tile groups. With fewer, the same words come back a lot.'
                : '';
      $('#thwords').textContent = on
        ? 'This is your pick in the Library.'
        : 'Pick packs or groups in the Library to play with those.';
      $('#thclear').hidden = !on;
      const short = !m3 && ready ? huShortUpd(c, g) : 0;
      stageEl.querySelectorAll('.huf').forEach(x => (x.hidden = m3));
      $('#sgo').disabled = few || short > 0;
      $('#huxn').textContent = !rest
        ? 'All your groups are already playing.'
        : c.hx === 'on'
          ? 'A group you’ve matched enough makes room for a new one.'
          : 'The same groups all the way.';
      $('[data-k="hx"] .hpsw').disabled = !rest;
      $('#hudn').textContent =
        c.hd === 'on' ? 'Some words appear twice. Either one counts.' : 'Every word appears once.';
      stageEl.querySelectorAll('#hpmore .sub').forEach(x => (x.hidden = x.dataset.of !== c.e));
      $('#thuntil').textContent =
        c.e === 'stuck'
          ? c.stuck
            ? 'Reach that many matches before there are no moves left, and you win.'
            : 'Play on until there are no moves left. You can end the game whenever you like.'
          : c.e === 'time'
            ? 'The clock stops while blocks fall.'
            : 'As many points as you can.';
      $('#thvn').textContent = pair
        ? 'A word matches its own translation, and its symbol.'
        : 'Words of the same group match.';
      // the start bar
      const en = thEnd(c.e),
        k = Object.assign({}, c, { g, hg: g }),
        best = m3 ? (thStore().best || {})[thBestKey(k)] : (thStore().hunt || {})[huKey(k)];
      $('#dsum').textContent = m3
        ? c.e === 'stuck'
          ? c.stuck
            ? `${c.stuck} matches, before you’re stuck`
            : 'Until you’re stuck, or as long as you like'
          : c.e === 'time'
            ? pl(c.time, 'minute')
            : `${c.moves} moves, about ${minsRange(c.moves, 4, 14)} minutes`
        : surv
          ? `${c.hz} words, until you run out of lives`
          : `${c.hz} words, about ${minsRange(c.hz, 3, 14)} minutes`; // from knowing them well to seeing them for the first time
      $('#sinfo').textContent = best
        ? `Your best: ${m3 ? best + ' points' : surv ? best.toLocaleString(LOC()) + ' points' : huTime(best)}`
        : '';
    },
    bind: () => {
      const ready = () => {
        thAgain(); // the groups are known now
      };
      $('#thclear').onclick = () => {
        shareT('');
        paintMini();
        thAgain();
      };
      thLoad().then(ready, () => toast('The words could not be loaded. Try again.', true));
    }
  };
  thUpd = ui.upd;
  return ui;
};
const thBestKey = c => [sgBase(), c.v, c.g, c.e, c[c.e]].join('-');

// ---------- a game ----------
let tr3 = null;
function thrGo(cfg) {
  if (!thWords().length) {
    thLoad().then(
      () => mode === 'thr' && !inProg && thrGo(cfg),
      () => toast('The words could not be loaded. Try again.', true)
    );
    return;
  }
  if (cfg.hm !== 'match3') return huGo(cfg); // Survival, Tempo, Casual: games/hunt.js
  const { g } = thGet(cfg);
  if (g < thLeast('match3')) return toast('Pick more groups in the Library first.');
  const c = Object.assign({}, cfg, { g }),
    G = thGroups(c),
    s = (tr3 = {
      m: 'thr',
      cfg: Object.assign({}, cfg),
      c,
      G,
      goal: Number(c[c.e]),
      b: thFill(G),
      pts: 0,
      match: 0,
      moves: 0,
      best: 0, // the longest chain
      left: c.e === 'time' ? c.time * 60000 : 0,
      ans: 0,
      seen: new Map(), // the words matched, for the end screen
      pick: -1,
      flip: 0, // the block that is turned over (its id)
      busy: false
    });
  inProg = 'thr';
  look('thr');
  stageEl.style.minHeight = '';
  $('#stage').innerHTML =
    `<div class="th"><div class="thmain"><div class="thtop" id="thtop" aria-live="polite"><span>The words you match show here.</span></div><div class="thboard" role="application" aria-label="The board: ${TW} by ${TH} words. Arrow keys move, Enter shows what a block means, Space picks it up and an arrow key then swaps it."><div class="thtiles"></div><div class="thsay" id="thsay" aria-live="polite"></div></div></div>` +
    `<aside class="thside"><div class="thscore"><div><b id="thpts">0</b><span>points</span></div><div><b id="thcnt"></b><span id="thcl"></span></div></div>${s.goal ? '<div class="thbar"><i id="thbari"></i></div>' : ''}` +
    `${thLegend(G)}<button type="button" class="thhint" id="thhint">Show me a move</button>${s.goal ? '' : '<button type="button" class="thhint" id="thquit">End game</button>'}</aside></div>${thLooks()}`;
  thDress();
  thPlace(s, Array(TW).fill(TH + 1));
  thPaint(s);
  thHud(s);
  thPlay(s);
  // without a goal the game can go on for ever, so you can end it yourself
  if (!s.goal)
    $('#thquit').onclick = () => {
      if (s.busy || !thLive(s)) return;
      s.busy = s.quit = true;
      thOver(s, false);
    };
  if (c.e === 'time') thClock(s);
}
// writes only what changed: the clock comes by 5 times a second, and every write makes the page look itself over
// (battery). The last text is kept on the element, as the page itself may show it translated
const thSet = (id, v) => {
  const el = $(id);
  if (el._v === v) return;
  el._v = v;
  el.textContent = v;
};
function thHud(s) {
  const e = s.c.e,
    n = e === 'moves' ? s.goal - s.moves : e === 'stuck' ? s.match : Math.ceil(s.left / 1000),
    k = e === 'moves' ? s.moves / s.goal : e === 'stuck' ? s.match / s.goal : 1 - s.left / (s.goal * 60000);
  thSet('#thpts', s.pts.toLocaleString(LOC()));
  thSet(
    '#thcnt',
    e === 'time'
      ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`
      : e === 'stuck'
        ? s.goal
          ? `${Math.min(n, s.goal)}/${s.goal}`
          : n
        : n
  );
  thSet('#thcl', e === 'time' ? 'left' : e === 'stuck' ? 'matches' : n === 1 ? 'move left' : 'moves left');
  if (s.goal) $('#thbari').style.width = Math.min(100, k * 100) + '%';
}
// the clock runs only while you can play: not while blocks fall, not in another window
function thClock(s) {
  let was = performance.now();
  const t = setInterval(() => {
    if (!thLive(s)) return clearInterval(t);
    const now = performance.now(),
      d = Math.min(500, now - was);
    was = now;
    if (s.busy || document.hidden || document.querySelector('dialog[open]')) return;
    s.left -= d;
    thHud(s);
    if (s.left <= 0) {
      clearInterval(t);
      s.busy = true;
      thOver(s, false);
    }
  }, 200);
}
function thPlay(s) {
  const box = stageEl.querySelector('.thtiles');
  let down = null;
  box.onpointerdown = e => {
    const b = e.target.closest('.tht');
    if (b) down = { i: Number(b.dataset.i), x: e.clientX, y: e.clientY, used: false };
  };
  // drag a block toward a neighbour…
  box.onpointermove = e => {
    if (!down || down.used) return;
    const dx = e.clientX - down.x,
      dy = e.clientY - down.y,
      far = box.clientWidth / TW / 3.2;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < far) return;
    down.used = true;
    if (s.flip) return thFlip(s, -1); // turn the open block back first, then drag
    const x = down.i % TW,
      y = Math.floor(down.i / TW),
      nx = Math.abs(dx) > Math.abs(dy) ? x + Math.sign(dx) : x,
      ny = Math.abs(dx) > Math.abs(dy) ? y : y + Math.sign(dy);
    thPick(s, -1);
    if (nx >= 0 && ny >= 0 && nx < TW && ny < TH) thTry(s, down.i, ny * TW + nx);
  };
  box.onpointerup = box.onpointercancel = () => setTimeout(() => (down = null), 0);
  // …a tap turns it over: what it means
  box.onclick = e => {
    const b = e.target.closest('.tht');
    if (!b || s.busy || (down && down.used)) return;
    thPick(s, -1);
    thFlip(s, Number(b.dataset.i));
  };
  box.onkeydown = e => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key],
      b = e.target.closest('.tht');
    if (!b) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      if (s.busy) return;
      const at = Number(b.dataset.i);
      if (e.key === 'Enter') return thFlip(s, at);
      thFlip(s, -1);
      return thPick(s, s.pick === at ? -1 : at);
    }
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();
    const i = Number(b.dataset.i),
      x = (i % TW) + d[0],
      y = Math.floor(i / TW) + d[1];
    if (x < 0 || y < 0 || x >= TW || y >= TH) return;
    if (s.pick === i) {
      thPick(s, -1);
      thTry(s, i, y * TW + x);
    } else if (s.b[y * TW + x]) thEl(s.b[y * TW + x]).focus();
  };
  box.onkeyup = e => e.key === ' ' && e.preventDefault(); // or the space bar clicks the block as well
  $('#thhint').onclick = () => {
    if (s.busy) return;
    thFlip(s, -1);
    const m = mix(thMoves(s.b))[0];
    if (!m) return;
    m.forEach(i => {
      const e = thEl(s.b[i]);
      e.classList.remove('hint');
      void e.offsetWidth;
      e.classList.add('hint');
    });
  };
}
function thPick(s, i) {
  s.pick = i;
  stageEl.querySelectorAll('.tht.on').forEach(x => x.classList.remove('on'));
  if (i >= 0) thEl(s.b[i]).classList.add('on');
}
// "Read aloud on a question" (Settings) counts here too: the word, or one of its example sentences
function thSay(w) {
  if (autoSay === 'none') return;
  const es = w.w.replace(/[¿?]/g, ''),
    xs =
      autoSay === 'sentence' ? C.filter(c => c.es === es && (!w.g || !c.grp || c.grp === w.g) && c.x[0]) : [];
  say(xs.length ? mix(xs)[0].x[0] : es.replace(/\s*…\s*/g, ' '));
}
// turn a block over to its translation; one at a time, and the same block again (or -1) turns it back
function thFlip(s, i) {
  const t = i >= 0 ? s.b[i] : null,
    was = s.flip;
  s.flip = t && t.id !== was ? t.id : 0;
  stageEl.querySelectorAll('.tht.flip, .tht.back').forEach(x => {
    x.classList.toggle('back', x.classList.contains('flip'));
    x.classList.remove('flip');
  });
  if (!s.flip) return;
  const e = thEl(t);
  e.classList.remove('back');
  e.classList.add('flip');
  thSay(t.w);
}
async function thTry(s, i, j) {
  if (s.busy || !thLive(s)) return;
  thFlip(s, -1);
  const nb = thSwap(s.b, i, j),
    runs = s.b[i].g === s.b[j].g ? [] : thRuns(nb);
  if (!runs.length) {
    // not a match, so not allowed: the two lean toward each other and go back
    const dx = (j % TW) - (i % TW),
      dy = Math.floor(j / TW) - Math.floor(i / TW);
    [
      [i, 1],
      [j, -1]
    ].forEach(([k, d]) => {
      const e = thEl(s.b[k]);
      e.style.setProperty('--nx', dx * d);
      e.style.setProperty('--ny', dy * d);
      e.classList.remove('nope');
      void e.offsetWidth;
      e.classList.add('nope');
    });
    return;
  }
  s.busy = true;
  s.b = nb;
  s.moves++;
  s.ans++;
  thPlace(s);
  thHud(s);
  await thWait(190);
  let chain = 0,
    hot = [i, j];
  for (let rs = runs; rs.length; rs = thRuns(s.b)) {
    if (!thLive(s)) return;
    await thBurst(s, rs, hot, ++chain);
    hot = [];
  }
  if (!thLive(s)) return;
  s.best = Math.max(s.best, chain);
  thHud(s);
  const e = s.c.e;
  if (e === 'stuck' && s.goal && s.match >= s.goal) return thOver(s, true);
  if (e === 'moves' && s.moves >= s.goal) return thOver(s, false);
  if (!thMoves(s.b).length) {
    if (e === 'stuck') return thOver(s, false);
    await thRemix(s);
  }
  s.busy = false;
}
async function thBurst(s, runs, hot, chain) {
  const { gone, boom, leave } = thBlast(s.b, runs, hot),
    els = [...gone].map(i => s.b[i] && thEl(s.b[i])).filter(Boolean),
    lined = new Set(runs.flatMap(r => r.at)),
    pts = gone.size * 10 * chain;
  s.match += runs.length;
  s.pts += pts;
  runs.forEach(r => r.at.forEach(i => s.seen.set(s.b[i].w.w, s.b[i].w)));
  beep(true);
  // the matched words turn over and show what they mean
  lined.forEach(i => thEl(s.b[i]).classList.add('show'));
  $('#thtop').innerHTML = thMatched([...lined].map(i => s.b[i].w));
  thHud(s);
  const say = $('#thsay'),
    big = runs.some(r => r.at.length > 4)
      ? 'Five!'
      : boom.length
        ? 'Boom!'
        : chain > 1
          ? `Chain × ${chain}`
          : '';
  if (big) {
    say.textContent = big;
    say.classList.remove('go');
    void say.offsetWidth;
    say.classList.add('go');
  }
  await thWait([950, 750, 600][chain - 1] || 450);
  if (!thLive(s)) return;
  boom.forEach(i => s.b[i] && thEl(s.b[i]).classList.add('boom'));
  els.forEach(e => e.classList.add('pop'));
  await thWait(230);
  if (!thLive(s)) return;
  // what's left falls; a bomb stays where its line was
  const nb = s.b.slice(),
    up = Array(TW).fill(0);
  leave.forEach(i => {
    const t = s.b[i];
    nb[i] = Object.assign({}, t, { id: ++thId, bomb: true, from: Math.floor(i / TW) });
  });
  gone.forEach(i => leave.includes(i) || (nb[i] = null));
  els.forEach(e => e.remove());
  for (let x = 0; x < TW; x++) {
    const col = [];
    for (let y = TH - 1; y >= 0; y--) if (nb[y * TW + x]) col.push(nb[y * TW + x]);
    up[x] = TH - col.length;
    while (col.length < TH)
      col.push(
        thTile(
          s.G,
          [col[col.length - 1]].filter(Boolean).map(t => t.w)
        )
      );
    col.forEach((t, k) => (nb[(TH - 1 - k) * TW + x] = t));
  }
  s.b = nb;
  thPlace(s, up);
  await thWait(330);
}
// no moves left in a game with moves or a timer: the same blocks, mixed
async function thRemix(s) {
  toast('No moves left, so the board is mixed again');
  for (let k = 0; k < 60; k++) {
    s.b = frShuffle(s.b);
    if (!thRuns(s.b).length && thMoves(s.b).length) break;
  }
  if (thRuns(s.b).length || !thMoves(s.b).length) {
    s.b = thFill(s.G);
    stageEl.querySelector('.thtiles').innerHTML = '';
  }
  thPlace(s);
  await thWait(400);
}
async function thOver(s, won) {
  await thWait(350);
  if (!thLive(s)) return;
  const k = thBestKey(s.c),
    best = Object.assign({}, thStore().best),
    was = best[k] || 0,
    rec = s.pts > was;
  if (rec) {
    best[k] = s.pts;
    thPut({ best });
  }
  inProg = null;
  look('thr');
  const stuck = s.c.e === 'stuck',
    head = stuck
      ? won
        ? 'You won!'
        : s.quit
          ? 'Well played!'
          : 'You’re stuck'
      : s.c.e === 'time'
        ? 'Time’s up'
        : 'That was your last move';
  thxView({
    head,
    big: s.pts.toLocaleString(LOC()),
    label: 'points',
    sub:
      stuck && s.goal
        ? won
          ? `${s.goal} matches, and there were still moves left.`
          : `No moves left after ${s.match} of ${s.goal} matches.`
        : `${s.match} ${s.match === 1 ? 'match' : 'matches'}`,
    best: rec && was ? `New best! It was ${was.toLocaleString(LOC())}.` : '',
    fill: stuck && s.goal ? s.match / s.goal : was ? s.pts / Math.max(was, s.pts) : 1,
    rec: rec && !!was,
    news: s.best >= 2 ? [`Longest chain: <b>${s.best}</b>`] : [],
    ups: [],
    wordsH: 'The words you matched',
    words: [...s.seen.values()],
    btns: '<button class="pri" id="same">Play again</button><button id="endx">Exit</button>'
  });
  bindEnd(s);
}

// ---------- the end screen of all four (her picks, 18 Dec 2026) ----------
// A card in the theme's look over its faint room: a flask that fills once to how well it went (it runs over on a new best), the
// headline, one big number, the lines worth telling (a pack that moved up, the longest streak or chain), and the words.
// A new word pack is told above it, as in every game (dnaTell in core/progression.js). css/34-three.css
const thxFlask = (fill, over) => {
  const y = over ? 6 : 148 - Math.max(0, Math.min(1, fill)) * 86, // full is the top of the round part; a new best fills the neck too
    glass = 'M50 8V62.5A44 44 0 1 0 70 62.5V8';
  return `<svg class="thxflask${over ? ' over' : ''}" viewBox="0 0 120 152" aria-hidden="true"><defs><clipPath id="thx-in"><path d="${glass}Z"/></clipPath><linearGradient id="thx-liq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fe6fb"/><stop offset=".45" stop-color="#39c8f2"/><stop offset="1" stop-color="#1d5fc8"/></linearGradient></defs><path d="${glass}Z" fill="#d8ecff" opacity=".07"/><g clip-path="url(#thx-in)"><g class="thxliq" style="transform:translateY(${y.toFixed(1)}px)"><path d="M-20 0q10-5 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0V160H-20z" fill="url(#thx-liq)"/><path d="M-20 0q10-5 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0" fill="none" stroke="#d4f6ff" stroke-width="2.2"/><g class="thxbub" fill="#d4f6ff">${[
    [42, 9, 2.6, 0],
    [66, 16, 3.4, 0.5],
    [56, 24, 2.2, 0.9],
    [74, 12, 2, 1.3]
  ]
    .map(([x, d, r, t]) => `<circle cx="${x}" cy="${d}" r="${r}" style="animation-delay:${1.5 + t}s"/>`)
    .join(
      ''
    )}</g></g></g><path d="${glass}" fill="none" stroke="#d8ecff" stroke-width="3.2" stroke-linejoin="round"/><path d="M45 8h30" stroke="#d8ecff" stroke-width="5" stroke-linecap="round"/><path d="M27 92a36 36 0 0 1 14-22" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>${over ? '<g class="thxspill" fill="#7fe6fb"><path d="M44 10q-3 6 0 9q3-3 0-9z"/><path d="M76 10q-3 6 0 9q3-3 0-9z" style="animation-delay:.35s"/></g>' : ''}</svg>`;
};
// o: {head, big, label, sub, best, fill, rec, news: [text], ups: [a pack or group with its new level], wordsH, words: [w], btns}
function thxView(o) {
  const [id] = thTheme(),
    room = thRoom();
  stageEl.dataset.vbth = { blocks: 'original', lab: 'lab4' }[id] || id;
  $('#stage').innerHTML =
    (HP_ROOMS[room] ? `<div class="vbscene" data-of="${room}">${HP_ROOMS[room]()}</div>` : '') +
    `<div class="thx${o.rec ? ' rec' : ''}"><div class="thxtop">${thxFlask(o.fill, o.rec)}<div class="thxsays"><h3>${o.head}</h3><p class="thxbig"><b>${o.big}</b><span>${o.label}</span></p>${o.sub ? `<p class="thxsub">${o.sub}</p>` : ''}${o.best ? `<p class="thxbest">${o.best}</p>` : ''}</div></div>` +
    (o.news.length || o.ups.length
      ? `<ul class="thxnews">${o.news.map(n => `<li>${n}</li>`).join('')}${o.ups.map(n => `<li class="up">${n}</li>`).join('')}</ul>`
      : '') +
    (o.words.length
      ? `<h4>${o.wordsH}</h4><div class="thlist">${o.words.map(w => `<button type="button" data-say="${esc(thBare(w))}"><b lang="${sgBase()}">${esc(w.w)}</b><span>${esc(w.en)}</span></button>`).join('')}</div>`
      : '') +
    `</div><div class="btns endb thxb">${o.btns}</div>`;
  window.scrollTo({ top: 0, behavior: 'instant' });
}
// the levels of the packs and groups in a game, to tell the ones that moved up at the end
const TH_LV = ['need', 'shaky', 'getting', 'solid'];
const thLevels = gs => Object.fromEntries(gs.map(g => [g.k, TH_LV.indexOf(status(g.k))]));
// Told only the first time a pack or group reaches a level (so not again when it slips back and climbs up again): the highest
// level each one has had is kept on the device (lvmax), and a pack that was ever Solid (progression's sol) counts as Solid.
// Each comes as its name and the Library's own status pill (her wish, 18 Dec 2026).
function thUp(gs, was) {
  if (!was) return [];
  const max = Object.assign({}, thStore().lvmax),
    sol = typeof pg === 'function' ? pg().sol || {} : {},
    up = [];
  gs.forEach(g => {
    const key = sgBase() + ':' + g.k,
      now = TH_LV.indexOf(status(g.k)),
      top = Math.max(max[key] ?? -1, was[g.k] ?? -1, sol[g.k] ? TH_LV.length - 1 : -1);
    if (was[g.k] >= 0 && now > top) up.push(g);
    max[key] = Math.max(top, now);
  });
  thPut({ lvmax: max });
  return up.map(g => {
    const st = status(g.k);
    return `<b>${esc(g.n)}</b> <span class="pill ${st}">${STN[st]}</span>`;
  });
}

// ---------- this game in the list of activities (core/games.js) ----------
game('thr', {
  tab: 91,
  show: () => thHas(),
  name: 'Word Hunt',
  short: 'Word Hunt',
  // the header tile (her pick, 20 Dec 2026; docs/tile-art.md): a grid of word blocks in Lagoon colours on deep plum,
  // one coral block and three just cleared
  art: '<rect width="64" height="64" fill="#2e2238"/><rect x="8" y="8" width="10" height="10" rx="2.5" fill="#bff3ff"/><rect x="20.5" y="8" width="10" height="10" rx="2.5" fill="#3fb1d6"/><rect x="33" y="8" width="10" height="10" rx="2.5" fill="#3fb1d6"/><rect x="45.5" y="8" width="10" height="10" rx="2.5" fill="#3fb1d6"/><rect x="8" y="20.5" width="10" height="10" rx="2.5" fill="#3fb1d6"/><rect x="20.5" y="20.5" width="10" height="10" rx="2.5" fill="#bff3ff"/><rect x="33" y="20.5" width="10" height="10" rx="2.5" fill="#bff3ff"/><rect x="45.5" y="20.5" width="10" height="10" rx="2.5" fill="#ff8a6b"/><rect x="8" y="33" width="10" height="10" rx="2.5" fill="#3fb1d6"/><rect x="20.5" y="33" width="10" height="10" rx="2.5" fill="#3fb1d6"/><rect x="33.7" y="33.7" width="8.6" height="8.6" rx="2" fill="none" stroke="#3fb1d6" stroke-width="1.4" stroke-dasharray="2 1.6"/><rect x="46.2" y="33.7" width="8.6" height="8.6" rx="2" fill="none" stroke="#3fb1d6" stroke-width="1.4" stroke-dasharray="2 1.6"/><rect x="8" y="45.5" width="10" height="10" rx="2.5" fill="#bff3ff"/><rect x="20.5" y="45.5" width="10" height="10" rx="2.5" fill="#3fb1d6"/><rect x="33.7" y="46.2" width="8.6" height="8.6" rx="2" fill="none" stroke="#3fb1d6" stroke-width="1.4" stroke-dasharray="2 1.6"/><rect x="46.2" y="46.2" width="8.6" height="8.6" rx="2" fill="none" stroke="#3fb1d6" stroke-width="1.4" stroke-dasharray="2 1.6"/>',
  icon: '<rect x="2" y="2" width="5.600" height="5.600" rx="1.400"/><rect x="9.2" y="2" width="5.600" height="5.600" rx="1.400"/><rect x="16.4" y="2" width="5.600" height="5.600" rx="1.400"/><rect x="2" y="9.2" width="5.600" height="5.600" rx="1.400" fill="currentColor"/><rect x="9.2" y="9.2" width="5.600" height="5.600" rx="1.400" fill="currentColor"/><rect x="16.4" y="9.2" width="5.600" height="5.600" rx="1.400" fill="currentColor"/><rect x="2" y="16.4" width="5.600" height="5.600" rx="1.400"/><rect x="9.2" y="16.4" width="5.600" height="5.600" rx="1.400"/><rect x="16.4" y="16.4" width="5.600" height="5.600" rx="1.400"/>',
  tip: 'Four ways to play with the small words',
  look: 'thr',
  go: 'thrGo',
  onPick: () => thAgain(), // a pick in the Library
  // with the groups of the pick, a random one left out when there is no room
  withNew: (s, ids) => {
    const has = id => thKeys(id).some(k => thWords().filter(w => w.k === k).length >= 3);
    if ((!s.hunt && s.c.v !== 'dna') || !ids.some(has)) return null;
    return () => playWith(ids, () => thrGo(s.cfg));
  },
  sizes: [[30], 30],
  topic: () => '',
  extra: d => {
    const of = (list, v, df) => (list.includes(Number(v)) ? Number(v) : df),
      old = d.act !== undefined; // a set-up from when Three in a row was a game of its own: Play until starts afresh
    return {
      // the first time: Casual, 16 words, the word on top (her defaults, 17 Dec 2026)
      hm: d.act === 'three' ? 'match3' : huMode(d.hm)[0],
      hz: huSize(d.hz)[0],
      hx: d.hx === 'off' ? 'off' : 'on',
      hd: d.hd === 'on' ? 'on' : 'off',
      ht: d.ht === 'meaning' ? 'meaning' : 'word',
      hs: d.hs === 'off' ? 'off' : 'on',
      // Starts with and Which words stay as they were picked, per language (her wish, 31 Dec 2026)
      sw: swOf(d.sw).join('+'),
      wl: manyOf(d.wl, TH_LV).join('+'),
      wo: d.wo === 'only' ? 'only' : 'prio',
      v: thSlice(d.v)[0],
      // out of Test mode only Until you're stuck, with no goal (her choice, 18 Dec 2026)
      e: old || !S.petTest ? 'stuck' : thEnd(d.e)[0],
      stuck: old || !S.petTest ? 0 : of(TH_ENDS[0][2], d.stuck, TH_ENDS[0][3]),
      moves: of(TH_ENDS[1][2], d.moves, TH_ENDS[1][3]),
      time: of(TH_ENDS[2][2], d.time, TH_ENDS[2][3])
    };
  },
  keys: () =>
    tr3 && tr3.hunt
      ? (tr3.surv ? [] : [['← →', 'the word before, the next one']]).concat([
          ['↵', 'go on after a miss'],
          ['Q', 'hear the word'],
          ['A', 'hear the sentence']
        ])
      : [
          ['← ↑ ↓ →', 'move, or swap the one you picked up'],
          ['space', 'pick a block up'],
          ['↵', 'show what it means']
        ],
  leave: 'Leave this game?',
  state: () => tr3,
  track: 'three',
  view: 'three',
  play: 'three',
  params: (p, a) => {
    const { g } = thGet(a);
    if (a.hm !== 'match3') {
      p.sub_game = 'hunt_' + a.hm;
      p.game_parameters = `groups=${g},top=${a.ht},words=${a.hz},join=${a.hx},duplicates=${a.hd},colours=${thP('col')},show=${thP('show')}`;
      return;
    }
    p.sub_game = a.v;
    p.game_parameters = `groups=${g},until=${a.e},${a.e}=${a[a.e]},colours=${thP('col')},show=${thP('show')}`;
  }
});
