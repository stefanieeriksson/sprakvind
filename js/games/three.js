// games/three.js: Three in a row ("thr", Test mode; tablets and laptops): match 3 with the small words. Its start screen also
// opens Word Hunt (games/hunt.js), which plays on the same board.
//
// Her design (16 Dec 2026):
// - Every block is a word. Swap two neighbours; three or more of the same GROUP in a line disappear, the rest fall and
//   new ones drop in. A swap that makes no match isn't allowed (the blocks go back, nothing is lost).
// - One slice per game (TH_SLICES): by aspect (the groups inside the DNA packs), by aspect v1 (the eight bigger groups of
//   the first version, kept to compare), by function, by part of speech, or word pairs (a word matches its own
//   translation and symbol). You pick how many groups are in play; the game draws which.
// - 4 in a line leaves a bomb (when it goes, the 8 around it go too), 5 clears its whole row and column.
// - A match flashes the translations before the blocks go.
// - The end: a number of moves or a timer (for points; a stuck board is mixed again), or until you're stuck: reach your
//   number of matches first and you win, no more moves and you lose.
// - Switches that work in the middle of a game (thP, kept on the device): colours on/off, word / symbol / both, the look.
// Words: languages/<code>/three.json ({w, en, g: group (by aspect), a: aspect v1, f: function, k: kind, s: sign}), fetched when the screen opens.
// Symbols: SG_ART (games/signs-art.js); a word without one shows as a word. No chips, no word progress.

const TH_LANGS = ['sv', 'es', 'de', 'fr', 'ja', 'en']; // the languages with a three.json
const thHas = () => TH_LANGS.includes(sgBase()) && !PHONE.matches;
const TW = 8,
  TH = 7;
// the palettes (hers first, 16 Dec 2026, then a more even version of it): a colour for every slot, in this order. The slots
// are the aspect groups; the other slices borrow them, so that a word keeps its colour wherever it can: Doing = Verbs,
// Questions = Question words, Joining = Joining words, and everyone in People is a pronoun.
const TH_SLOTS = ['ppl', 'time', 'place', 'amt', 'ask', 'yn', 'do', 'join'];
const TH_PALS = [
  ['original', 'Original', '#e6679f #97221a #f5c070 #79e5fa #866ac3 #393ff5 #7db674 #d2d0d0'],
  ['balanced', 'Balanced', '#e8679f #b8433a #f3bf66 #86d9ee #8d6dcb #4a68e4 #79b86d #d3d1d2'],
  ['reef', 'Reef', '#ff7e6b #1f5673 #f0dba6 #4fd0cb #6f5bd6 #f9bd3c #2f8a66 #c3d2de'],
  ['berry', 'Berry', '#d8407f #6a3385 #ffb48c #93cbf3 #b99ff2 #cdd94f #4c9a68 #efe5d6'],
  ['retro', 'Retro', '#e0744a #215f69 #e6b845 #8fd0c6 #85456f #3f6fc8 #8ca64c #e5dccb']
];
// the slices: [id, name, what it says on the start screen, the word's field, {group: [name, colour]}]
const TH_SLICES = [
  ['dna', 'By aspect', 'The groups inside the DNA packs', 'g', null], // its groups: "groups" in three.json
  [
    'aspect',
    'By aspect v1',
    'The eight bigger groups from before',
    'a',
    {
      ppl: ['People', 'ppl'],
      time: ['Time', 'time'],
      place: ['Places', 'place'],
      amt: ['Amounts', 'amt'],
      ask: ['Questions', 'ask'],
      yn: ['Yes, no, with', 'yn'],
      do: ['Doing', 'do'],
      join: ['Joining', 'join']
    }
  ],
  [
    'function',
    'By function',
    'What it does to a sentence',
    'f',
    {
      yes: ['Yes, all', 'yn'],
      part: ['Partly', 'amt'],
      no: ['No, none', 'time'],
      ask: ['Question', 'ask'],
      point: ['Pointing', 'ppl'],
      do: ['Doing', 'do'],
      join: ['Joining', 'join']
    }
  ],
  [
    'kind',
    'Parts of speech',
    'The grammar box it lives in',
    'k',
    {
      pron: ['Pronouns', 'ppl'],
      verb: ['Verbs', 'do'],
      askw: ['Question words', 'ask'],
      adv: ['Adverbs', 'time'],
      join: ['Joining words', 'join'],
      prep: ['Prepositions', 'place']
    }
  ],
  ['pair', 'Word pairs', 'A word and its own translation', '', null]
];
const thSlice = v => TH_SLICES.find(x => x[0] === v) || TH_SLICES[0];
// how many groups there are to draw from, and how many can be in play
const thAll = v => {
  if (v === 'pair') return thPool().length;
  const f = thSlice(v)[3],
    ws = thPool();
  return Object.keys(thSlice(v)[4] || thNames()).filter(k => ws.filter(w => w[f] === k).length >= 3).length;
};
const thMax = v => (thWords().length ? Math.min(TH_SLOTS.length, thAll(v)) : TH_SLOTS.length);
// how it ends: [id, name, the choices, the one to start with, what a choice is called]
const TH_ENDS = [
  ['moves', 'Moves', [20, 30, 50], 30, n => n + ' moves'],
  ['time', 'Timer', [1, 2, 3], 2, n => n + ' min'],
  ['stuck', 'Until you’re stuck', [20, 40, 60], 40, n => n + ' matches']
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
    'Colours',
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
    'Look',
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
const thSwitches = () =>
  TH_SW.map(
    ([k, n, o]) =>
      `<div class="thsw"><span id="thsw-${k}">${n}</span><div role="group" aria-labelledby="thsw-${k}">${o.map(([v, t]) => `<button type="button" data-th="${k}" data-v="${v}" aria-pressed="${thP(k) === v}">${t}</button>`).join('')}</div></div>`
  ).join('');
function thDress() {
  const b = stageEl.querySelector('.thboard');
  if (!b) return;
  for (const [k] of TH_SW) b.dataset[k] = thP(k);
  stageEl
    .querySelectorAll('[data-th]')
    .forEach(x => x.setAttribute('aria-pressed', thP(x.dataset.th) === x.dataset.v));
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-th]');
  if (!b) return;
  thPut({ [b.dataset.th]: b.dataset.v });
  thDress();
});

// ---------- the colours: a palette, and your own colour for a group (the squares beside the board) ----------
const thPal = () => TH_PALS.find(x => x[0] === thStore().pal) || TH_PALS[0];
// key: the slice and its group ('aspect.time'; word pairs: 'pair.0'…), slot: its colour in the palettes
const thCol = (key, slot) => {
  const own = (thStore().own || {})[key];
  return /^#[0-9a-f]{6}$/i.test(own) ? own : thPal()[2].split(' ')[TH_SLOTS.indexOf(slot)];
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
const thPals = () =>
  `<div class="thpals" role="group" aria-label="Palettes">${TH_PALS.map(
    ([id, n, cs]) =>
      `<button type="button" data-thpal="${id}" title="${n}" aria-label="${n}">${cs
        .split(' ')
        .slice(0, 8)
        .map(c => `<i style="background:${c}"></i>`)
        .join('')}</button>`
  ).join('')}</div>`;
// give the board and its list the colours that are picked now
function thPaint(s) {
  const own = Object.keys(thStore().own || {}).length;
  s.G.forEach((g, i) => {
    g.c = thCol(g.key, g.slot);
    const x = stageEl.querySelector(`[data-thcol="${i}"]`);
    if (x && x.value !== g.c) x.value = g.c;
  });
  s.b.forEach(t => {
    const e = t && thEl(t);
    if (e)
      thVars(s.G[t.g].c)
        .split(';')
        .forEach(v => e.style.setProperty(...v.split(':')));
  });
  stageEl
    .querySelectorAll('[data-thpal]')
    .forEach(x => x.setAttribute('aria-pressed', !own && x.dataset.thpal === thPal()[0]));
}
// ---------- the words ----------
const THD = {};
async function thLoad() {
  const c = sgBase();
  if (!THD[c]) THD[c] = await window.palLoadThree(c);
  return THD[c];
}
const thBare = w => w.w.replace(/[¿?]/g, '');
// the groups are the DNA packs' own (docs/dna.md): their names, and the group each word is in there
const thNames = () => {
  const ps = FAM.filter(f => f.dna).flatMap(f => f.parts);
  return ps.length ? Object.fromEntries(ps.map(x => [x.id, x.en])) : (THD[sgBase()] || {}).groups || {};
};
function thWords() {
  const d = THD[sgBase()];
  if (!d) return [];
  if (d.from !== C) {
    d.from = C; // once per loaded language
    for (const w of d.words) {
      const cs = C.filter(c => c.grp && c.es === thBare(w)),
        c = cs.find(x => x.grp === w.g) || cs[0];
      w.card = c ? c.id : '';
      if (c) w.g = c.grp;
    }
  }
  return d.words;
}
// the words of a game: the DNA packs and groups picked in the Library, or all of them when none is picked
function thChosen() {
  const ids = tIds(sharedT()).filter(id => tOk(id) && fam(tPack(id)).dna);
  if (ids.length && playNew) ids.push(...playNew); // "Play it now": the new ones join the others
  return ids.length
    ? new Set(ids.flatMap(id => (partOf(id) ? [partOf(id).id] : fam(id).parts.map(x => x.id))))
    : null;
}
// "Play it now" on an end screen: the groups that must be in this game
const thNew = () => (playNew || []).map(id => partOf(id).id);
const thPool = () => {
  const on = thChosen(),
    open = new Set(dnaFams().flatMap(f => openParts(f).map(x => x.id))); // the groups that are open (core/progression.js)
  return thWords().filter(w => (!on || on.has(w.g)) && open.has(w.g));
};
// every group by aspect that has enough words
const thAspects = () =>
  Object.entries(thNames())
    .map(([k, n]) => ({ k, n, w: thPool().filter(w => w.g === k) }))
    .filter(x => x.w.length >= 3);
// the groups of a game: {n: name, key and slot: see thCol, c: colour, w: its words}
const thGroup = (key, slot, d) => Object.assign({ key, slot, c: thCol(key, slot) }, d);
function thGroups(cfg) {
  const all = thPool(),
    sym = thP('show') === 'sym';
  if (cfg.v === 'pair') {
    const signs = all.filter(w => w.s),
      ws = frShuffle(sym && signs.length >= cfg.g ? signs : all);
    return ws
      .slice(0, cfg.g)
      .map((w, i) => thGroup('pair.' + i, TH_SLOTS[i], { n: w.w, w: [w], pair: true }));
  }
  const [, , , f, G0] = thSlice(cfg.v),
    G = G0 || Object.fromEntries(Object.entries(thNames()).map(([k, n]) => [k, [n, 'ppl']])),
    gs = frShuffle(Object.keys(G))
      .map(k => thGroup(cfg.v + '.' + k, G[k][1], { n: G[k][0], k, w: all.filter(w => w[f] === k) }))
      .filter(x => x.w.length >= 3);
  // symbols only: the groups that have symbols come first
  if (sym) gs.sort((a, b) => b.w.some(w => w.s) - a.w.some(w => w.s));
  // a new pack is always in; with the board full, one of the others stays out
  const must = thNew();
  if (cfg.v === 'dna' && must.length) gs.sort((a, b) => must.includes(b.k) - must.includes(a.k));
  const out = gs.slice(0, cfg.g);
  // by aspect: more groups than colours, so every game hands them out anew
  return G0 ? out : out.map((x, i) => thGroup('dna.' + i, TH_SLOTS[i], { n: x.n, w: x.w }));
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
      const n = s.length * (/[\u3040-\u30ff]/.test(s) ? 1.6 : 1);
      return n > 9 ? (/[^\s/]{12}/.test(s) ? ' xl xx' : ' xl') : n > 6 ? ' l' : '';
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
  `<div class="thgs"><ul>${G.map((g, i) => `<li><label title="Pick a colour"><input type="color" data-thcol="${i}" value="${g.c}"><span${g.pair ? ` lang="${sgBase()}"` : ''}>${esc(g.n)}</span></label></li>`).join('')}</ul></div>`;
const thFold = () =>
  `<details class="thfold"${thStore().fold ? ' open' : ''}><summary>Styling</summary>${thPals()}${thSwitches()}</details>`;
// the space above the board: words and what they mean
const thMatched = ws =>
  [...new Map(ws.map(w => [w.w, w])).values()]
    .slice(0, 5)
    .map(w => `<span class="thm"><b lang="${sgBase()}">${esc(w.w)}</b> ${esc(w.en)}</span>`)
    .join('');

// ---------- the start screen ----------
// the two games on this board: [id, name, what you do]
const TH_ACTS = [
  ['three', 'Three in a row', 'Line up words of the same group'],
  ['hunt', 'Word Hunt', 'Find the word that fits the meaning']
];
// three looks for the start page, to choose from (switch at its bottom; css/36-three-start.css)
const TH_PAGES = [
  ['blocks', 'Blocks'],
  ['flood', 'Flood'],
  ['wall', 'Wall']
];
const thPage = () => (TH_PAGES.find(x => x[0] === thStore().page) || TH_PAGES[0])[0];
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-thpage]');
  if (!b) return;
  thPut({ page: b.dataset.thpage });
  $('#hp').dataset.pg = thPage();
  b.parentNode
    .querySelectorAll('[data-thpage]')
    .forEach(x => x.setAttribute('aria-pressed', x.dataset.thpage === thPage()));
});
// Word Hunt's modes in a picture, in the block's own ink: blocks (faint), and what matters in full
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
  casual: `<svg viewBox="0 0 168 62">${hpBits(['o.o', 'oxo', '.oo'], '<path d="M102 19 90 31l12 12M134 19l12 12-12 12" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>')}</svg>`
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
            return `<i style="--n:${n};${thVars(thCol('dna.' + (n % 8), TH_SLOTS[n % 8]))}">${ch}</i>`;
          })
          .join('')}</span>`
    )
    .join(' ');
// read the choices again: another pick in the Library, or the words have just been loaded
const thAgain = () =>
  setCfg && setCfg.m === 'thr' && !inProg && stageEl.querySelector('.thact') && thUpd && thUpd(setCfg.cfg);
let thUpd = null;
SUI.thr = cfg => {
  const pills = (k, list, on) =>
    list
      .map(
        ([v, t]) =>
          `<button type="button" data-v="${v}" aria-pressed="${String(v) === String(on)}">${t}</button>`
      )
      .join('');
  const on = (k, v) => `aria-pressed="${cfg[k] === v}"`,
    onOff = [
      ['on', 'On'],
      ['off', 'Off']
    ],
    // a big block to pick: a mode of Word Hunt, or a way to match
    big = (k, v, slot, art, name, what) =>
      `<button type="button" data-v="${v}" ${on(k, v)} style="${thVars(thCol('dna.' + slot, TH_SLOTS[slot]))}"><span class="hpart" aria-hidden="true">${art}</span><b>${name}</b><span>${what}</span></button>`,
    // a number of tile groups, as that many colours
    squares = (k, now) =>
      [4, 5, 6, 7, 8]
        .map(
          n =>
            `<button type="button" data-v="${n}" aria-pressed="${n === now}" aria-label="${n} tile groups"><span class="hpsq">${TH_SLOTS.slice(
              0,
              n
            )
              .map((s, i) => `<i style="background:${thCol('dna.' + i, s)}"></i>`)
              .join('')}</span><b>${n}</b></button>`
        )
        .join(''),
    // never, in each language (Japanese has no single word for it, so there it is always)
    sample = { sv: 'aldrig', es: 'nunca', de: 'nie', fr: 'jamais', ja: 'いつも', en: 'never' }[sgBase()],
    means = sgBase() === 'ja' ? 'always' : 'never';
  const ui = {
    html: `<div class="hp" id="hp" data-pg="${thPage()}">
 <div class="hphero"><div class="hpwall" id="hpwall" aria-hidden="true"></div><div class="hpin"><div class="thact" role="group" aria-label="Which game?" data-k="act">${TH_ACTS.map(([v, n]) => `<button type="button" data-v="${v}" ${on('act', v)}>${n}</button>`).join('')}</div>
 <h3 class="hptitle" id="thname"></h3><p id="thwhat"></p></div><div class="thdemo" aria-hidden="true"></div></div>
 <div data-act="hunt"><div class="hpbig" role="group" aria-label="How do you want to play?" data-k="hm">${HU_MODES.map(([v, n, d], i) => big('hm', v, [0, 3, 6][i], HP_ART[v], n, d)).join('')}</div>
 <div class="hprow"><div><h4 id="huzh">Board</h4><div class="hpo" role="group" aria-labelledby="huzh" data-k="hz">${HU_SIZES.map(([n, w, h]) => `<button type="button" data-v="${n}" aria-pressed="${n === Number(cfg.hz)}"><svg viewBox="0 0 ${w * 6} ${h * 5}" style="width:${w * 7}px" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<rect x="${(i % w) * 6 + 0.5}" y="${Math.floor(i / w) * 5 + 0.5}" width="5" height="4" rx="1"/>`).join('')}</svg><b>${n} words</b></button>`).join('')}</div></div>
 <div><h4 id="huth">On top</h4><div class="hpo hptop" role="group" aria-labelledby="huth" data-k="ht"><button type="button" data-v="meaning" ${on('ht', 'meaning')}><span><em>${means}</em><i lang="${sgBase()}">${sample}</i></span><b>The meaning</b></button><button type="button" data-v="word" ${on('ht', 'word')}><span><em lang="${sgBase()}">${sample}</em><i>${means}</i></span><b>The word</b></button></div></div>
 <div><h4 id="hugh">Tile groups</h4><div class="hpo" role="group" aria-labelledby="hugh" data-k="hg">${squares('hg', Number(cfg.hg))}</div></div></div>
 <p class="hpnote" id="hugn"></p>
 <details class="hpmore" id="hpmore"><summary>More choices</summary><div>
 <div id="husrow"><h4 id="hush">Sentence under the word</h4><div class="thpills" role="group" aria-labelledby="hush" data-k="hs">${pills('hs', onOff, cfg.hs)}</div></div>
 <div data-hm="survival"><h4 id="huxh">New groups join</h4><div class="thpills" role="group" aria-labelledby="huxh" data-k="hx">${pills('hx', onOff, cfg.hx)}</div><p class="thnote" id="huxn"></p></div>
 <div data-hm="survival"><h4 id="hudh">Duplicates</h4><div class="thpills" role="group" aria-labelledby="hudh" data-k="hd">${pills('hd', onOff, cfg.hd)}</div><p class="thnote" id="hudn"></p></div></div></details></div>
 <div data-act="three"><div class="hpbig five" role="group" aria-label="Match by" data-k="v">${TH_SLICES.map(([v, n, what], i) => big('v', v, [0, 3, 2, 4, 6][i], `<span class="hpex" data-ex="${v}"></span>`, n, what)).join('')}</div>
 <div class="hprow"><div><h4 id="thgh">Tile groups</h4><div class="hpo" role="group" aria-labelledby="thgh" data-k="g">${squares('g', Number(cfg.g))}</div></div>
 <div><h4 id="theh">Play until</h4><div class="thpills" role="group" aria-labelledby="theh" data-k="e">${pills(
   'e',
   TH_ENDS.map(x => [x[0], x[1]]),
   cfg.e
 )}</div>
 ${TH_ENDS.map(
   ([id, , ns, , nm]) =>
     `<div class="thpills sub" data-k="${id}" data-of="${id}" role="group" aria-label="How many">${pills(
       id,
       ns.map(n => [n, nm(n)]),
       cfg[id]
     )}</div>`
 ).join('')}</div></div><p class="hpnote" id="thgn"></p><p class="hpnote" id="thuntil"></p></div>
 <p class="hpnote hpwords"><span id="thwords"></span> <button type="button" id="thclear">Use everything</button></p>
 <div class="hppages" role="group" aria-label="The look of this page"><span>This page</span>${TH_PAGES.map(([v, n]) => `<button type="button" data-thpage="${v}" aria-pressed="${v === thPage()}">${n}</button>`).join('')}</div></div>
 <div class="gofoot thgo"><span class="gico" aria-hidden="true"><i></i><i></i><i></i></span><div class="pinfo"><b id="dsum"></b><span id="sinfo"></span></div><button class="pri go" id="sgo">Start</button></div>`,
    upd: c => {
      if (!stageEl.querySelector('.thact')) return;
      ['g', 'moves', 'time', 'stuck', 'hg', 'hz'].forEach(k => (c[k] = Number(c[k])));
      const hunt = c.act === 'hunt',
        show = (at, v) =>
          stageEl.querySelectorAll(`#hp [data-${at}]`).forEach(x => (x.hidden = x.dataset[at] !== v));
      // the rows of the game and the mode that are picked
      show('act', c.act);
      if (hunt) {
        show('hm', c.hm === 'survival' ? 'survival' : 'board');
        $('#hpmore').hidden = c.hm !== 'survival' && c.ht !== 'word';
      }
      const name = tr(hunt ? 'Word Hunt' : 'Three in a row'),
        h = $('#thname');
      if (h.getAttribute('aria-label') !== name) {
        h.setAttribute('aria-label', name);
        h.innerHTML = hpTitle(name);
      }
      $('#hp').dataset.act = c.act; // (data-act rows are the ones inside it)
      $('#hp').dataset.mode = hunt ? c.hm : 'three';
      $('#thwhat').textContent = hunt
        ? c.ht === 'word'
          ? 'A word comes up. Find what it means on the board.'
          : 'A meaning comes up. Find the word on the board.'
        : 'Every block is a word. Line up three of the same group.';
      const on = thChosen(),
        names = on
          ? Object.entries(thNames())
              .filter(([k]) => on.has(k))
              .map(x => x[1])
          : [];
      $('#thwords').textContent = on
        ? `Your pick in the Library: ${names.length > 5 ? `${names.length} tile groups` : names.join(', ')} · ${thPool().length} words.`
        : 'All DNA words. Pick packs or groups in the Library to play with those.';
      $('#thclear').hidden = !on;
      // the number of tile groups: what the pick has, 8 at most
      const row = (k, max) => {
        const g = Math.min(c[k], max);
        stageEl.querySelectorAll(`[data-k="${k}"] button`).forEach(b => {
          b.hidden = Number(b.dataset.v) > max;
          b.setAttribute('aria-pressed', Number(b.dataset.v) === g);
        });
        return g;
      };
      const v = hunt ? 'dna' : c.v,
        all = thAll(v),
        max = thMax(v),
        g = row(hunt ? 'hg' : 'g', max),
        few = thWords().length > 0 && max < 4 && (!hunt || c.hm === 'survival'),
        short = `Your pick has ${pl(max, 'tile group')}. Pick at least ${4 - max} more in the Library to play this.`;
      $('#sgo').disabled = few || (thWords().length > 0 && !max);
      if (hunt) {
        $('#hugn').textContent = few
          ? short
          : max < 4
            ? `Your pick has ${pl(max, 'tile group')}, so you play with all of it.`
            : c.hm === 'survival' && c.hz < 56 && g > 5
              ? 'On a small board, fewer tile groups give more matches, and more lives.'
              : '';
        $('#husrow').hidden = c.ht !== 'word';
        $('#huxn').textContent =
          c.hx === 'on'
            ? all > g
              ? 'A group you have matched a few times gets no new blocks. When its last one is gone, a new group joins.'
              : 'Every group you picked is already in play, so there is no new one to join. Pick more, or fewer tile groups.'
            : 'The same groups all the way.';
        $('#hudn').textContent =
          c.hd === 'on'
            ? 'A few words are on the board twice. Either one is right, so you can choose the one that makes a match.'
            : g < 8 && c.hz === 56
              ? 'Every word is there once, as far as the words go. The board has 56 blocks, so with fewer than 8 tile groups some come twice.'
              : 'Every word is there once, as far as the words go.';
        const k = huMode(c.hm),
          [n] = huSize(c.hz),
          best = (thStore().hunt || {})[huKey(Object.assign({}, c, { hg: g, hz: n }))];
        $('#dsum').textContent =
          c.hm === 'survival'
            ? `Word Hunt: Survival, ${g} tile groups, ${n} words`
            : `Word Hunt: ${k[1]}, ${n} words`;
        $('#sinfo').textContent = best
          ? `Your best: ${c.hm === 'survival' ? best.toLocaleString(LOC()) + ' points' : huTime(best)}`
          : 'Counts for your word progress. No chips.';
        return;
      }
      const en = thEnd(c.e);
      stageEl.querySelectorAll('.thpills.sub').forEach(x => (x.hidden = x.dataset.of !== c.e));
      $('#thgn').textContent = few
        ? short
        : c.v === 'pair'
          ? 'Each word matches its own translation, and its symbol when it has one.'
          : 'More tile groups is harder.';
      $('#thuntil').textContent =
        c.e === 'stuck'
          ? 'Reach that many matches before there are no moves left. With 4 or 5 groups you never get stuck; 7 is a fight and 8 is hard.'
          : c.e === 'time'
            ? 'The clock stops while blocks fall.'
            : 'As many points as you can.';
      $('#dsum').textContent = `${thSlice(c.v)[1]}, ${g} tile groups, ${en[4](c[c.e])}`;
      const best = (thStore().best || {})[thBestKey(Object.assign({}, c, { g }))];
      $('#sinfo').textContent = best ? `Your best: ${best} points` : 'No chips, just points.';
    },
    bind: () => {
      const demo = stageEl.querySelector('.thdemo'),
        draw = () => {
          if (!demo.isConnected) return;
          const ws = thWords(),
            tile = (w, slot) =>
              `<span style="${thVars(thCol('dna.' + slot, TH_SLOTS[slot]))}" lang="${sgBase()}">${esc(w.w)}</span>`,
            // a little board: three of a kind across the middle
            rows = ['time', 'ppl', 'amt', 'ask', 'ask', 'ask', 'yn', 'do', 'time'],
            used = new Set();
          demo.innerHTML = rows
            .map(a => {
              const w = ws.find(x => x.a === a && !used.has(x) && x.w.length < 9);
              used.add(w);
              return w ? tile(w, TH_SLOTS.indexOf(a)) : '';
            })
            .join('');
          $('#hpwall').innerHTML = frShuffle(ws)
            .slice(0, 110)
            .map(w => tile(w, Math.floor(Math.random() * 8)))
            .join('');
          // each way to match, shown with real words
          const ex = { dna: 'often', aspect: 'place', function: 'no', kind: 'verb' };
          stageEl.querySelectorAll('[data-ex]').forEach(el => {
            const v = el.dataset.ex,
              f = thSlice(v)[3],
              w3 = ws.filter(w => f && w[f] === ex[v] && w.w.length < 9).slice(0, 3),
              p = ws.find(w => w.s === 'never') || ws[0];
            el.innerHTML = (v === 'pair' ? [p.w, p.en] : w3.map(w => w.w))
              .map(x => `<i>${esc(x)}</i>`)
              .join('');
          });
        };
      const ready = () => {
        draw();
        thAgain(); // the number of groups is known now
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
  const hunt = cfg.act === 'hunt'; // Word Hunt: games/hunt.js
  if (!thWords().length) {
    thLoad().then(
      () => mode === 'thr' && !inProg && thrGo(cfg),
      () => toast('The words could not be loaded. Try again.', true)
    );
    return;
  }
  if (hunt) return huGo(cfg);
  if (thMax(cfg.v) < 4) return toast('Pick more groups in the Library first.');
  const c = Object.assign({}, cfg, { g: Math.min(Number(cfg.g), thMax(cfg.v)) }),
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
    `<aside class="thside"><div class="thscore"><div><b id="thpts">0</b><span>points</span></div><div><b id="thcnt"></b><span id="thcl"></span></div></div><div class="thbar"><i id="thbari"></i></div>` +
    `${thLegend(G)}<button type="button" class="thhint" id="thhint">Show me a move</button>${thFold()}</aside></div>`;
  thDress();
  thPlace(s, Array(TW).fill(TH + 1));
  thPaint(s);
  thHud(s);
  thPlay(s);
  if (c.e === 'time') thClock(s);
}
function thHud(s) {
  const e = s.c.e,
    n = e === 'moves' ? s.goal - s.moves : e === 'stuck' ? s.match : Math.ceil(s.left / 1000),
    k = e === 'moves' ? s.moves / s.goal : e === 'stuck' ? s.match / s.goal : 1 - s.left / (s.goal * 60000);
  $('#thpts').textContent = s.pts.toLocaleString(LOC());
  $('#thcnt').textContent =
    e === 'time'
      ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`
      : e === 'stuck'
        ? `${Math.min(n, s.goal)}/${s.goal}`
        : n;
  $('#thcl').textContent =
    e === 'time' ? 'left' : e === 'stuck' ? 'matches' : n === 1 ? 'move left' : 'moves left';
  $('#thbari').style.width = Math.min(100, k * 100) + '%';
}
// the clock runs only while you can play: not while blocks fall, not in another window
function thClock(s) {
  let was = performance.now();
  const t = setInterval(() => {
    if (!thLive(s)) return clearInterval(t);
    const now = performance.now(),
      d = Math.min(500, now - was);
    was = now;
    if (s.busy || s.hold || document.hidden || document.querySelector('dialog[open]')) return;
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
  // picking a colour stops the clock until you touch the board again
  stageEl.querySelector('.thgs').onclick = () => (s.hold = true);
  box.addEventListener('pointerdown', () => (s.hold = false));
  box.addEventListener('keydown', () => (s.hold = false));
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
  if (e === 'stuck' && s.match >= s.goal) return thOver(s, true);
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
    title = stuck
      ? won
        ? 'You won!'
        : 'You’re stuck'
      : s.c.e === 'time'
        ? 'Time’s up'
        : 'That was your last move',
    sub = stuck
      ? won
        ? `${s.goal} matches, and there were still moves left.`
        : `No moves left after ${s.match} of ${s.goal} matches.`
      : rec && was
        ? `Your best so far. It was ${was.toLocaleString(LOC())}.`
        : '',
    stat = (a, b) => `<div><b>${a}</b><span>${b}</span></div>`,
    ws = [...s.seen.values()];
  $('#stage').innerHTML =
    `<div class="thend ${won ? 'won' : ''}"><h3>${title}</h3>${sub ? `<p>${sub}</p>` : ''}<div class="thstats">${stat(s.pts.toLocaleString(LOC()), 'points')}${stat(s.match, 'matches')}${stat(s.best, 'longest chain')}</div>` +
    (ws.length
      ? `<h4>The words you matched</h4><div class="thlist">${ws.map(w => `<button type="button" data-say="${esc(w.w.replace(/[¿?]/g, ''))}"><b lang="${sgBase()}">${esc(w.w)}</b><span>${esc(w.en)}</span></button>`).join('')}</div>`
      : '') +
    `</div><div class="btns endb"><button class="pri" id="same">Play again</button><button id="endx">Exit</button></div>`;
  window.scrollTo({ top: 0, behavior: 'instant' });
  bindEnd(s);
}

// the styling fold stays as it was left
document.addEventListener(
  'toggle',
  e => e.target.classList && e.target.classList.contains('thfold') && thPut({ fold: e.target.open ? 1 : 0 }),
  true
);
// the colour pickers and the palettes beside the board
document.addEventListener('input', e => {
  const x = e.target;
  if (!x.dataset || x.dataset.thcol == null || !tr3) return;
  thPut({ own: Object.assign({}, thStore().own, { [tr3.G[x.dataset.thcol].key]: x.value }) });
  thPaint(tr3);
});
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-thpal]');
  if (!b || !tr3) return;
  thPut({ pal: b.dataset.thpal, own: {} }); // a palette replaces your own colours
  thPaint(tr3);
});

// ---------- this game in the list of activities (core/games.js) ----------
game('thr', {
  tab: 91,
  test: true, // still being tried out: only with Test mode on, switched on in Settings → Games in the header
  show: () => thHas(),
  name: 'Three in a row',
  short: 'Three',
  art: '<rect width="64" height="64" fill="#1d1e24"/><rect x="4.5" y="21" width="17" height="23" rx="4" fill="#a8456f"/><rect x="4.5" y="21" width="17" height="19.500" rx="4" fill="#e6679f"/><path d="M8.5 23.500h9" stroke="#ffc4dc" stroke-width="2" stroke-linecap="round"/><rect x="23.5" y="21" width="17" height="23" rx="4" fill="#a8456f"/><rect x="23.5" y="21" width="17" height="19.500" rx="4" fill="#e6679f"/><path d="M27.5 23.500h9" stroke="#ffc4dc" stroke-width="2" stroke-linecap="round"/><rect x="42.5" y="21" width="17" height="23" rx="4" fill="#a8456f"/><rect x="42.5" y="21" width="17" height="19.500" rx="4" fill="#e6679f"/><path d="M46.5 23.500h9" stroke="#ffc4dc" stroke-width="2" stroke-linecap="round"/><path d="M50 5.500c1 5.500 2.500 7 8 8-5.500 1-7 2.500-8 8-1-5.500-2.500-7-8-8 5.500-1 7-2.500 8-8z" fill="#fff"/><path d="M15 46.500c.6 3.400 1.600 4.400 5 5-3.400.6-4.400 1.600-5 5-.6-3.400-1.600-4.400-5-5 3.400-.6 4.400-1.600 5-5z" fill="#79e5fa"/>',
  icon: '<rect x="2" y="2" width="5.600" height="5.600" rx="1.400"/><rect x="9.2" y="2" width="5.600" height="5.600" rx="1.400"/><rect x="16.4" y="2" width="5.600" height="5.600" rx="1.400"/><rect x="2" y="9.2" width="5.600" height="5.600" rx="1.400" fill="currentColor"/><rect x="9.2" y="9.2" width="5.600" height="5.600" rx="1.400" fill="currentColor"/><rect x="16.4" y="9.2" width="5.600" height="5.600" rx="1.400" fill="currentColor"/><rect x="2" y="16.4" width="5.600" height="5.600" rx="1.400"/><rect x="9.2" y="16.4" width="5.600" height="5.600" rx="1.400"/><rect x="16.4" y="16.4" width="5.600" height="5.600" rx="1.400"/>',
  tip: 'Match 3 with the small words',
  look: 'thr',
  go: 'thrGo',
  onPick: () => thAgain(), // a pick in the Library
  // with the groups of the pick, a random one left out when there is no room
  withNew: (s, ids) => {
    const has = id => thWords().filter(w => w.g === partOf(id).id).length >= 3;
    if ((!s.hunt && s.c.v !== 'dna') || !ids.some(has)) return null;
    return () => playWith(ids, () => thrGo(s.cfg));
  },
  sizes: [[30], 30],
  topic: () => '',
  extra: d => {
    const of = (list, v, df) => (list.includes(Number(v)) ? Number(v) : df);
    return {
      // the first time: Word Hunt, Casual, 16 words, the word on top (her defaults, 17 Dec 2026)
      act: d.act === 'three' ? 'three' : 'hunt',
      hm: huMode(d.hm)[0],
      hg: of([4, 5, 6, 7, 8], d.hg, 8),
      hz: huSize(d.hz)[0],
      hx: d.hx === 'off' ? 'off' : 'on',
      hd: d.hd === 'on' ? 'on' : 'off',
      ht: d.ht === 'meaning' ? 'meaning' : 'word',
      hs: d.hs === 'off' ? 'off' : 'on',
      v: thSlice(d.v)[0],
      g: of([4, 5, 6, 7, 8], d.g, 6),
      e: thEnd(d.e)[0],
      moves: of(TH_ENDS[0][2], d.moves, TH_ENDS[0][3]),
      time: of(TH_ENDS[1][2], d.time, TH_ENDS[1][3]),
      stuck: of(TH_ENDS[2][2], d.stuck, TH_ENDS[2][3])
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
    if (a.act === 'hunt') {
      p.sub_game = 'hunt_' + a.hm;
      p.game_parameters = `groups=${a.hg},top=${a.ht},words=${a.hz},join=${a.hx},duplicates=${a.hd},colours=${thP('col')},show=${thP('show')}`;
      return;
    }
    p.sub_game = a.v;
    p.game_parameters = `groups=${a.g},until=${a.e},${a.e}=${a[a.e]},colours=${thP('col')},show=${thP('show')}`;
  }
});
