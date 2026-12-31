// games/hunt.js: Word Hunt's Survival, Tempo and Casual (Test mode; tablets and laptops): find the word. Its fourth way to play,
// Match 3, and the start screen: games/three.js.
//
// Her design (16 Dec 2026): the meaning stands above the board, one at a time, and you click the word.
// - Tempo: a right word disappears and leaves a hole. A missed word flashes, goes to the stack beside the board, and the
//   next one is already up. When the board is empty, the stack is laid out again, until the stack stays empty. Your time is
//   the score. The arrows beside the question go to another one, as often as you like.
// - Casual: the same without a clock; after a miss the right word stays lit until you click.
// - Survival: 3 lives and 7 skips. A right word goes and its column falls; three of the same group in a line is a match:
//   points and a life (5 at most). A miss costs a life.
// - Duplicates (Survival, off at first): off, every word is on the board once, as long as there are enough words; on, a few
//   are there twice, so you can choose which one to click.
// - "New groups join" (Survival): a group that has been matched HU_LAST times gets no new blocks; when its last block is
//   gone, a new group takes its place and its colour.
// - On top (all three): the meaning, with the words on the board; or the word, with the meanings on the board (easier, so it
//   keeps its own bests). With the word on top, its example sentence can stand under it, with the word lit up.
// - Score (Tempo, Casual; 31 Dec 2026): the words right the first time that you never went past with the arrows, and how often
//   you used the arrows. Leaving a hard word until few blocks are left makes it easier, so the aim is no skips.
// - Rounds (Tempo, Casual): the full board is round 1, every time the stack is laid out again is one more.
// - Sort, Shuffle, Zoom (Tempo, Casual; under the stack; her design, 31 Dec 2026): the colours in columns, in the order of the
//   list; everything somewhere else; and, once the words left fit a smaller board, that board with bigger blocks. The clock
//   keeps running and the game counts as always. Every round starts on the board the game started on.
// - After a game: the same words again (on other places), or new words.
// - Which words (30 Dec 2026): Starts with (core/starts.js) and the words' own levels (Need, Emerging, Getting there, Solid;
//   several at once), Prioritize (those first, others fill up) or Only. When there are too few words for the board, the
//   start screen says how many you are short, and Start stays off.
// The asked words count for word progress (not the stack's rounds); no chips. Words, colours, looks: games/three.js.

// the ways to play, in her order (17 Dec 2026): [id, name, what you do, in a few words]
const HU_MODES = [
  ['tempo', 'Tempo', 'Clear the board as fast as you can. Missed words come back.', 'Against the clock'],
  ['casual', 'Casual', 'Clear the board without a clock.', 'No clock'],
  [
    'survival',
    'Survival',
    'Three lives. Blocks fall, and three of a group in a line gives a life.',
    'Three lives'
  ],
  ['match3', 'Match 3', 'Swap two blocks to line up three of the same group.', 'Line up three'] // games/three.js
];
const HU_SIZES = [
  [16, 4, 4],
  [30, 6, 5],
  [56, 8, 7]
];
const HU_LIVES = 3,
  HU_MAX = 5,
  HU_LAST = 3,
  HU_SKIPS = 7,
  HU_TWICE = 6; // Survival: at most this many words are on the 8 x 7 board twice (fewer on a small one)
// words that mean the same: either one is right
const HU_SAME = {
  sv: [['förmodligen', 'nog']],
  es: [['quizás', 'a lo mejor']],
  de: [
    ['sicher', 'bestimmt'],
    ['weil', 'denn'],
    ['da', 'dort'],
    ['halt', 'eben']
  ],
  fr: [
    ['probablement', 'sans doute'],
    ['jamais', 'ne … jamais'],
    ['seulement', 'ne … que'],
    ['rien', 'ne … rien'],
    ['personne', 'ne … personne'],
    ['donc', 'du coup']
  ],
  ja: [
    ['すこし', 'ちょっと'],
    ['から', 'ので'],
    ['たぶん', 'でしょう'],
    ['できます', 'ことが できます']
  ],
  en: [
    ['maybe', 'perhaps'],
    ['must', 'have to']
  ]
};
// without a choice yet: Casual, 16 words
const huMode = v => HU_MODES.find(x => x[0] === v) || HU_MODES[1];
const huSize = n => HU_SIZES.find(x => x[0] === Number(n)) || HU_SIZES[0];
const huOk = (ask, w) =>
  ask.w === w.w ||
  ask.en.toLowerCase() === w.en.toLowerCase() || // two packs can have the same meaning: either one is right
  (HU_SAME[sgBase()] || []).some(p => p.includes(ask.w) && p.includes(w.w));
const huTime = ms => {
  const n = Math.floor(ms / 1000);
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
};
const huKey = c =>
  [
    sgBase(),
    c.hm,
    c.hz,
    c.hm === 'survival' ? (c.hx === 'on' ? 'join' : c.hg) + (c.hd === 'on' ? '-twice' : '') : ''
  ]
    .filter(Boolean)
    .concat(c.ht === 'word' ? 'word' : [])
    .join('-');
const HU_HEART =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500 4.200 12.800a4.900 4.900 0 0 1 7-6.900l.8.800.8-.800a4.900 4.900 0 0 1 7 6.900z"/></svg>';

// ---------- which words: letters and levels ----------
const huLv = w => {
  const c = huCard(w);
  return c ? wordLv(c) : 'need';
};
// the test for the levels picked (null: any)
const huWl = c => {
  const on = manyOf(c.wl, TH_LV);
  return on.length ? w => on.includes(huLv(w)) : null;
};
const huStrict = c => !!swTest(c.sw) || (!!huWl(c) && c.wo === 'only');
// the groups with the words that may be on the board. A group needs three words to make a match in Survival; in the other
// two a filtered group can be smaller
function huPool(c) {
  const sw = swTest(c.sw),
    wl = c.wo === 'only' ? huWl(c) : null;
  if (!sw && !wl) return thAspects();
  return thAspects()
    .map(x => Object.assign({}, x, { w: x.w.filter(w => (!sw || sw(thBare(w))) && (!wl || wl(w))) }))
    .filter(x => x.w.length >= (c.hm === 'survival' ? 3 : 1));
}
// the words a board needs: Survival without duplicates also needs a few to fall in
const huNeed = c => Number(c.hz) + (c.hm === 'survival' && c.hd !== 'on' ? 6 : 0);
// the most words a game can have: its biggest groups together
const huMost = (gs, n) =>
  gs
    .map(x => x.w.length)
    .sort((a, b) => b - a)
    .slice(0, n)
    .reduce((t, x) => t + x, 0);
const huShort = c => (huStrict(c) ? Math.max(0, huNeed(c) - huMost(huPool(c), TH_MOST)) : 0);
// the two rows on the start screen, and what they leave you with
const huPickRows = cfg =>
  `<div class="huf">${swHas() ? `<div><h4 id="hp-sw">Starts with</h4>${swRow(cfg.sw, 'hp-sw')}</div>` : ''}<div><h4 id="hp-wl">Which words</h4><div class="huwl">${manyRow(
    'wl',
    TH_LV.map(l => [l, STN[l]]),
    cfg.wl,
    'hp-wl'
  )}<div class="thpills" id="huwo" role="group" aria-label="First, or only these" data-k="wo">${[
    ['prio', 'Prioritize'],
    ['only', 'Only']
  ]
    .map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${cfg.wo === v}">${t}</button>`)
    .join('')}</div></div></div><p class="hufn" id="hufn" role="status"></p></div>`;
function huShortUpd(c) {
  const wl = !!huWl(c),
    note = $('#hufn'),
    need = huNeed(c),
    have = huMost(huPool(c), TH_MOST),
    short = huShort(c);
  $('#huwo').style.visibility = wl ? '' : 'hidden'; // it keeps its place, so nothing moves
  note.classList.toggle('short', short > 0);
  note.textContent = short
    ? `${have} of ${need} words: ${short} short. Pick more packs in the Library${wl && c.wo === 'only' ? ', or more kinds of words' : ''}${Number(c.hz) > 16 ? ', or a smaller board' : ''}.`
    : huStrict(c)
      ? `Enough words for this board.`
      : '';
  return short;
}

// ---------- the words on the board ----------
// the groups in play and the ones waiting: by aspect, from the Library pick (or everything)
// need: how many words they should have together; of a dozen draws, the first that has them, or else the one with the most
function huGroups(n, need, c) {
  const strict = huStrict(c),
    first = huWl(c),
    gs = huPool(c),
    // words asked for first (Prioritize) weigh the most
    sum = a =>
      a.slice(0, n).reduce((k, x) => k + x.w.length + (first ? 100 * x.w.filter(first).length : 0), 0),
    goal = need * (first ? 101 : 1),
    must = thNew(), // a new pack ("Play it now") is always in
    deal = () => {
      const a = strict || first ? frShuffle(gs) : thFirst(frShuffle(gs)); // letters or levels: from every open pack
      return a.filter(x => must.includes(x.k)).concat(a.filter(x => !must.includes(x.k)));
    };
  let all = deal();
  for (let k = 0; k < 12 && sum(all) < goal; k++) {
    const next = deal();
    if (sum(next) > sum(all)) all = next;
  }
  // a letter with few words: the biggest groups, when luck didn't find enough
  if (strict && all.slice(0, n).reduce((k, x) => k + x.w.length, 0) < need)
    all = all.slice().sort((a, b) => b.w.length - a.w.length);
  return { now: all.slice(0, n), wait: all.slice(n) };
}
const huDress = (x, i) => thGroup(i, { n: x.n, w: x.w });
// face: what stands on the blocks, the word ('w') or its meaning ('en')
const huBlock = (w, g, face) => ({ id: ++thId, g, w, f: face, bomb: false });
// Tempo and Casual: every word once, and again only when there are too few to fill the board
function huFill(s) {
  if (s.same) return frShuffle(s.same.start).map(x => huBlock(x.w, x.g, s.face));
  const all = s.G.flatMap((g, i) => g.w.map(w => [w, i])),
    list = [];
  const first = huWl(s.c); // Prioritize: those words before the others
  while (list.length < s.W * s.H) {
    const next = frShuffle(all);
    list.push(...(first ? next.sort((a, b) => first(b[0]) - first(a[0])) : next));
  }
  return frShuffle(list.slice(0, s.W * s.H)).map(([w, g]) => huBlock(w, g, s.face));
}
// Survival: one new block for board b; ban = groups it may not be
function huDeal(s, b, ban = []) {
  const on = new Map();
  b.forEach(t => t && on.set(t.w, (on.get(t.w) || 0) + 1));
  // the same words again: what fell in last time comes in the same order, as far as it fits the board
  for (let k = 0; k < s.script.length; k++) {
    const x = s.script[k],
      g = s.G.findIndex(y => y.n === x.n);
    if (g < 0 || g === s.ret || ban.includes(g) || (on.get(x.w) || 0) > (s.c.hd === 'on' ? 1 : 0)) continue;
    s.script.splice(k, 1);
    return huBlock(x.w, g, s.face);
  }
  const gs = s.G.map((_, i) => i).filter(i => i !== s.ret && !ban.includes(i)),
    from = gs.length ? gs : s.G.map((_, i) => i).filter(i => !ban.includes(i)),
    twice = [...on.values()].filter(n => n > 1).length,
    words = n => from.flatMap(i => s.G[i].w.filter(w => (on.get(w) || 0) === n).map(w => [w, i])),
    pick = list => {
      // a group first, then a word in it, so that small groups come as often as big ones
      const join = s.boost > 0 ? list.filter(x => x[1] === s.joined) : [];
      if (join.length && Math.random() < 0.5) {
        s.boost--;
        return frShuffle(join)[0];
      }
      const g = frShuffle([...new Set(list.map(x => x[1]))])[0];
      return frShuffle(list.filter(x => x[1] === g))[0];
    };
  const once = words(0),
    again = words(1);
  let hit;
  if (s.c.hd === 'on' && again.length && twice < (HU_TWICE * s.W * s.H) / 56 && Math.random() < 0.15)
    hit = pick(again);
  else if (once.length) {
    const wl = huWl(s.c),
      first = wl ? once.filter(x => wl(x[0])) : []; // Prioritize
    hit = pick(first.length ? first : once);
  } else if (again.length) hit = pick(again);
  else hit = pick(from.flatMap(i => s.G[i].w.map(w => [w, i]))); // a very small pick: more than twice then
  return huBlock(...hit, s.face);
}
// a full Survival board without a match in it
function huStart(s) {
  if (s.same) {
    const lay = xs => xs.map(x => huBlock(x.w, x.g, s.face));
    for (let k = 0; k < 400; k++) {
      const x = lay(frShuffle(s.same.start));
      if (!thRuns(x, s.W, s.H).length) return x;
    }
    return lay(s.same.start); // hardly ever: as it lay last time
  }
  const b = [];
  for (let i = 0; i < s.W * s.H; i++) {
    const ban = [];
    if (i % s.W > 1 && b[i - 1].g === b[i - 2].g) ban.push(b[i - 1].g);
    if (i >= 2 * s.W && b[i - s.W].g === b[i - 2 * s.W].g) ban.push(b[i - s.W].g);
    b.push(huDeal(s, b, ban));
  }
  return b;
}

// ---------- a game ----------
let huRep = null; // the game to play again with the same words (set by the end screen's button)
function huGo(cfg) {
  const same = huRep;
  huRep = null;
  const hm = huMode(cfg.hm)[0],
    surv = hm === 'survival',
    { g } = thGet(cfg);
  if (!same && g < thLeast(hm)) return toast('Pick more groups in the Library first.');
  // words can have moved up a level since the start screen
  if (!same && huShort(cfg)) return toast(`${huShort(cfg)} words short for this board: pick more packs`);
  const [n, W, H] = huSize(cfg.hz),
    c = Object.assign({}, cfg, { hm, hz: n, hg: g }),
    gr = same
      ? same.gr
      : huGroups(c.hg, huStrict(c) || huWl(c) || (surv && cfg.hd !== 'on') ? huNeed(c) : 0, c), // the blocks and a few to fall in
    s = (tr3 = {
      m: 'thr',
      cfg: Object.assign({}, cfg),
      c,
      hunt: true,
      face: cfg.ht === 'word' ? 'en' : 'w',
      sent: cfg.ht === 'word' && cfg.hs !== 'off',
      surv,
      W,
      H,
      G: gr.now.map(huDress),
      wait: gr.wait.slice(),
      gr,
      same,
      script: same ? same.dealt.slice() : [], // Survival: what fell in last time
      dealt: [], // … and this time
      b: [],
      q: [], // Tempo and Casual: the words still to find
      k: 0, // … and which of them is asked now
      skips: HU_SKIPS, // Survival
      ask: null,
      last: [], // Survival: the latest questions
      stack: [],
      missed: new Map(),
      round: 1,
      total: 0,
      first: 0, // right the first time
      clean: 0, // … and never gone past with the arrows (Tempo, Casual)
      turns: 0, // the arrows, how many times
      past: new Set(), // the words gone past in round 1
      right: 0,
      ans: 0,
      pts: 0,
      match: 0,
      lives: HU_LIVES,
      mg: Array(TH_MOST).fill(0), // matches per group
      ret: -1, // the group that gets no new blocks
      joined: -1,
      boost: 0, // new blocks the group that just joined still gets extra
      ms: 0,
      run: 0, // correct the first time in a row now, and the longest (for the end screen)
      streak: 0,
      lv: thLevels(gr.now.concat(gr.wait)), // the packs' levels at the start: the end tells the ones that moved up
      next: null, // waiting for a click to go on
      busy: true
    });
  s.b = surv ? huStart(s) : huFill(s);
  s.q = surv ? [] : frShuffle(s.b.map(t => t.w));
  s.total = s.b.length;
  s.start = s.b.map(t => ({ w: t.w, g: t.g }));
  inProg = 'thr';
  look('thr');
  stageEl.style.minHeight = '';
  $('#stage').innerHTML =
    `<div class="th hub${s.sent ? ' sent' : ''}"><div class="thmain"><div class="thtop huask" id="thtop" aria-live="polite"></div>` +
    `<div class="thboard" role="application"><div class="thtiles"></div><div class="thsay" id="thsay" aria-live="polite"></div></div></div>` +
    `<aside class="thside"><div class="thscore"><div><b id="hua"></b><span id="hual"></span></div>${surv ? '' : '<div class="hurnd"><b id="hur"></b><span>round</span></div><div class="hurnd"><b id="hus"></b><span id="husl"></span></div>'}<div><b id="hub"></b><span id="hubl"></span></div></div>${surv ? '' : '<div class="thbar"><i id="thbari"></i></div>'}` +
    `${thLegend(s.G)}${surv ? '' : '<div class="hustack"><div id="hustack" aria-label="The stack: the words you missed"></div></div>' + huTools()}</aside></div>`;
  huDims(s);
  thDress();
  huPlace(s, Array(W).fill(H + 1));
  thPaint(s);
  huHud(s);
  huStack(s);
  huPlay(s);
  s.busy = false;
  huNext(s);
  if (hm === 'tempo') huClock(s);
}
// the board's size on the page: s.W by s.H blocks
function huDims(s) {
  const { W, H } = s,
    ratio = ((W * 1.31) / H).toFixed(3),
    st = stageEl.querySelector('.hub').style;
  st.setProperty('--r', ratio);
  st.setProperty('--wide', W === 4 ? '880px' : '4000px'); // 16 blocks would get too big on a tall screen
  st.setProperty('--cols', W);
  st.setProperty('--rows', H);
  st.setProperty('--z', ((8 / W) * (W < 8 ? 0.88 : 1)).toFixed(2));
  stageEl.querySelector('.thtiles').style.aspectRatio = ratio;
  stageEl
    .querySelector('.thboard')
    .setAttribute('aria-label', `The board: ${W} by ${H} words. Arrow keys move, Enter picks the word.`);
}

// ---------- Sort, Shuffle and Zoom (Tempo, Casual) ----------
const HU_ICONS = {
  // three columns of blocks
  sort: '<path d="M4 4.5h4v4H4zM4 10.5h4v4H4zM4 16.5h4v4H4zM10 10.5h4v4h-4zM10 16.5h4v4h-4zM16 16.5h4v4h-4z"/>',
  // two arrows that cross
  shuffle: '<path d="M3 7h3.5L16 17h5M3 17h3.5l3-3.2M13 10.2 16 7h5M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  // a magnifying glass with a plus
  zoom: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3 20.5 20.5M10.5 7.7v5.6M7.7 10.5h5.6"/>'
};
const huTools = () =>
  `<div class="hutools" role="group" aria-label="Move the blocks">${[
    ['sort', 'Sort', 'the colours in columns'],
    ['shuffle', 'Shuffle', 'mix the blocks'],
    ['zoom', 'Zoom', 'a smaller board with bigger blocks']
  ]
    .map(
      ([k, n, t]) =>
        `<button type="button" data-hutool="${k}" aria-label="${n}" title="${n}: ${t}"${k === 'zoom' ? ' hidden' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${HU_ICONS[k]}</svg></button>`
    )
    .join('')}</div>`;
// the smallest board for n words
const huFits = n => HU_SIZES.find(x => x[0] >= n) || HU_SIZES[HU_SIZES.length - 1];
const huCanZoom = s => {
  const n = s.b.filter(Boolean).length;
  return n > 0 && huFits(n)[0] < s.W * s.H;
};
// the blocks in columns, a colour at a time in the order of the list: every colour in columns of its own when there is
// room, else one after the other
function huSorted(s) {
  const { W, H } = s,
    gs = s.G.map((_, g) => s.b.filter(t => t && t.g === g)),
    own = gs.reduce((n, ts) => n + Math.ceil(ts.length / H), 0) <= W,
    b = Array(W * H).fill(null);
  let k = 0; // the next place, counted down the columns
  gs.forEach(ts => {
    ts.forEach(t => {
      b[(k % H) * W + Math.floor(k / H)] = t;
      k++;
    });
    if (own) k = Math.ceil(k / H) * H;
  });
  return b;
}
function huTool(s, what) {
  // a missed word is still lit (Casual): go on first, like a click on the board
  if (s.next) {
    const go = s.next;
    s.next = null;
    go();
  }
  if (s.busy || !s.ask || !thLive(s)) return;
  if (what === 'zoom') {
    if (!huCanZoom(s)) return;
    const ts = s.b.filter(Boolean);
    [, s.W, s.H] = huFits(ts.length);
    s.b = Array.from({ length: s.W * s.H }, (_, i) => ts[i] || null);
    if (s.sorted) s.b = huSorted(s); // sorted stays sorted
    huDims(s);
  } else {
    s.sorted = what === 'sort';
    s.b = s.sorted ? huSorted(s) : frShuffle(s.b);
  }
  // blocks on their way out don't wait for their goodbye: another one may be coming to their place
  const on = new Set(s.b.filter(Boolean).map(t => String(t.id)));
  stageEl.querySelectorAll('.thtiles .tht').forEach(e => on.has(e.dataset.t) || e.remove());
  huPlace(s);
  huHud(s);
}
// put every block where it belongs; from = how many rows above the board a new one starts, per column
function huPlace(s, from) {
  const box = stageEl.querySelector('.thtiles');
  s.b.forEach((t, i) => {
    if (!t) return;
    const x = i % s.W,
      y = Math.floor(i / s.W);
    let e = thEl(t);
    if (!e) {
      box.insertAdjacentHTML('beforeend', thBlock(t, s.G, true));
      e = box.lastElementChild;
      e.style.setProperty('--x', x);
      e.style.setProperty('--y', y - ((from && from[x]) || 0));
      void e.offsetWidth;
    }
    e.style.setProperty('--x', x);
    e.style.setProperty('--y', y);
  });
}
function huHud(s) {
  const left = s.b.filter(Boolean).length,
    set = (id, v) => ($(id).textContent = v);
  if (s.surv) {
    set('#hua', s.pts.toLocaleString(LOC()));
    set('#hual', 'points');
    $('#hub').innerHTML =
      `<span class="hulives" role="img" aria-label="${s.lives} of ${HU_MAX} lives">${Array.from({ length: HU_MAX }, (_, i) => `<i class="${i < s.lives ? 'on' : ''}">${HU_HEART}</i>`).join('')}</span>`;
    set('#hubl', 'lives');
    return;
  }
  if (s.c.hm === 'tempo') set('#hua', huTime(s.ms));
  else set('#hua', s.first);
  set('#hual', s.c.hm === 'tempo' ? 'time' : 'first time');
  set('#hur', s.round);
  set('#hus', s.turns); // the arrows, as on the end screen
  set('#husl', s.turns === 1 ? 'skip' : 'skips');
  set('#hub', left);
  set('#hubl', left === 1 ? 'word left' : 'words left');
  const of = s.round === 1 ? s.total : s.laid || 1;
  $('#thbari').style.width = 100 - (100 * left) / of + '%';
  stageEl.querySelector('[data-hutool="zoom"]').hidden = !huCanZoom(s);
}
function huStack(s) {
  const el = $('#hustack');
  if (!el) return;
  el.innerHTML =
    `<b>${s.stack.length ? `Coming back: ${s.stack.length}` : 'The stack is empty'}</b>` +
    (s.stack.length
      ? `<div tabindex="0">${s.stack.map(t => `<span style="${thVars(s.G[t.g].c)}"><em lang="${sgBase()}">${esc(t.w.w)}</em><i>${esc(t.w.en)}</i></span>`).join('')}</div>`
      : '');
  const box = el.querySelector('div');
  if (box) box.scrollTop = box.scrollHeight;
}
// Tempo's clock: stops while a colour is picked, a question box is open or the window is hidden
function huClock(s) {
  let was = performance.now();
  const t = setInterval(() => {
    if (!thLive(s)) return clearInterval(t);
    const now = performance.now(),
      d = Math.min(500, now - was);
    was = now;
    if (s.busy || document.hidden || document.querySelector('dialog[open]')) return;
    s.ms += d;
    // written once a second, not at every tick (battery)
    const el = $('#hua'),
      v = huTime(s.ms);
    if (el.textContent !== v) el.textContent = v;
  }, 200);
}

// ---------- the question ----------
const huTop = html => {
  const el = $('#thtop');
  if (el) el.innerHTML = html;
};
// the word's example sentence, with the word itself marked ("både … och": both halves)
function huSentence(w) {
  const c = huCard(w),
    t = c && c.x[0];
  if (!t) return '';
  // nouns have their article, which the sentence may not have: then the word alone is lit up
  const own = thBare(w),
    ps = (t.toLowerCase().includes(own.toLowerCase()) ? own : own.replace(/^\S+ /, ''))
      .split(/\s*…\s*/)
      .filter(Boolean)
      .map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
    // Japanese puts its small words right behind the word they belong to, so only a single kana needs an end
    [a, z] =
      sgBase() === 'ja' ? ['', thBare(w).length > 1 ? '' : '(?!\\p{L})'] : ['(?<!\\p{L})', '(?!\\p{L})'],
    re = new RegExp(`${a}(${ps.join('|')})${z}`, 'giu');
  return t
    .split(re)
    .map((x, i) => (i % 2 ? `<mark>${esc(x)}</mark>` : esc(x)))
    .join('');
}
function huNext(s) {
  if (!thLive(s)) return;
  if (s.surv) {
    // any word on the board: the ones you know least a bit more often, and a group on its way out too
    const ts = s.b.filter(t => t && !s.last.includes(t.w.w)),
      from = ts.length ? ts : s.b.filter(Boolean),
      bag = from.flatMap(t => {
        const c = huCard(t.w);
        return Array((c ? 6 - box(c.id).b : 3) * (t.g === s.ret ? 3 : 1)).fill(t.w);
      });
    s.ask = bag[Math.floor(Math.random() * bag.length)];
    s.last = s.last.concat(s.ask.w).slice(-4);
  } else {
    if (!s.q.length) return huAgain(s);
    s.k = (s.k + s.q.length) % s.q.length;
    s.ask = s.q[s.k];
  }
  const btn = (d, t, lab, off) =>
    `<button type="button" data-hunt="${d}" aria-label="${lab}" title="${lab}"${off ? ' disabled' : ''}>${t}</button>`;
  huTop(
    `<div class="huq"><span>${
      s.surv
        ? btn('skip', `Skip <small>${s.skips}</small>`, `Another word: ${s.skips} left`, !s.skips)
        : btn(-1, '‹', 'The word before', s.q.length < 2) + btn(1, '›', 'The next word', s.q.length < 2)
    }</span><b${s.face === 'en' ? ` lang="${sgBase()}">${esc(s.ask.w)}` : `>${esc(s.ask.en)}`}</b></div>${s.sent ? `<p class="husent" lang="${sgBase()}">${huSentence(s.ask)}</p>` : ''}`
  );
  if (s.face === 'en') thSay(s.ask); // the word is the question, so it can be heard right away
}
// the arrows (Tempo, Casual) and Skip (Survival): another question, and nothing is lost
function huTurn(s, d) {
  if (s.busy || !s.ask) return;
  if (d === 'skip') {
    if (!s.skips) return;
    s.skips--;
  } else {
    if (s.q.length < 2) return;
    // how often you went past a word, and which ones: the end screen's score
    s.turns++;
    if (s.round === 1) s.past.add(s.ask);
    s.k += Number(d);
    huHud(s);
  }
  huNext(s);
}
// keys: left / right = the arrows, Enter (and right) = go on after a miss, Q = hear the word, A = hear its sentence
function huKeys(k) {
  const s = tr3;
  if (!s || !s.hunt || !inProg || !thLive(s)) return false;
  if ((k === 'Enter' || k === 'ArrowRight') && s.next) {
    const go = s.next;
    s.next = null;
    go();
    return true;
  }
  if (k === 'ArrowLeft' || k === 'ArrowRight') {
    if (!s.surv && !s.next) huTurn(s, k === 'ArrowRight' ? 1 : -1);
    return !s.surv;
  }
  if (k === 'Enter' || !s.ask) return false;
  // the meaning is the question: hearing the word would give the answer away
  if (s.face === 'w' && !s.next) {
    toast(k === 'a' ? 'The sentence comes after you answer' : 'You’ll hear the word after you answer', true);
    return true;
  }
  const c = k === 'a' && huCard(s.ask);
  say(c && c.x[0] ? c.x[0] : thBare(s.ask).replace(/\s*…\s*/g, ' '));
  return true;
}
// the board is empty: lay the stack out again, or stop
async function huAgain(s) {
  s.ask = null;
  if (!s.stack.length) return huOver(s);
  s.busy = true;
  huTop(`<b>Round ${s.round + 1}: ${pl(s.stack.length, 'word')} to go again</b>`);
  await thWait(800);
  if (!thLive(s)) return;
  stageEl.querySelector('.thtiles').innerHTML = '';
  s.sorted = false;
  // every round starts on the game's own board, also after Zoom
  [, s.W, s.H] = huSize(s.c.hz);
  huDims(s);
  const cells = frShuffle(Array.from({ length: s.W * s.H }, (_, i) => i)).slice(0, s.stack.length),
    b = Array(s.W * s.H).fill(null);
  s.stack.forEach((t, k) => (b[cells[k]] = huBlock(t.w, t.g, s.face)));
  s.b = b;
  s.laid = s.stack.length;
  s.q = frShuffle(s.stack.map(t => t.w));
  s.stack = [];
  s.round++;
  huPlace(s, Array(s.W).fill(s.H + 1));
  thPaint(s);
  huStack(s);
  huHud(s);
  s.busy = false;
  huNext(s);
}
const huCard = w => C.find(c => c.id === w.card) || C.find(c => c.es === thBare(w));
// the answer counts for the word, but not when it comes from the stack
function huRecord(s, w, ok) {
  const c = s.round === 1 && huCard(w);
  if (c) record(c, ok);
  else beep(ok);
}
function huPlay(s) {
  const main = stageEl.querySelector('.thmain'),
    box = stageEl.querySelector('.thtiles'),
    at = e => {
      const b = e.target.closest && e.target.closest('.tht');
      return b ? s.b.findIndex(t => t && t.id === Number(b.dataset.t)) : -1;
    };
  main.onclick = e => {
    if (s.next) {
      const go = s.next;
      s.next = null;
      return go();
    }
    const turn = e.target.closest('[data-hunt]');
    if (turn) return huTurn(s, turn.dataset.hunt);
    const i = at(e);
    if (i >= 0 && !s.busy && s.ask) huAnswer(s, i);
  };
  const tools = stageEl.querySelector('.hutools');
  if (tools)
    tools.onclick = e => {
      const b = e.target.closest('[data-hutool]');
      if (!b) return;
      if (e.detail) b.blur(); // a click or a tap: Enter belongs to the game again
      huTool(s, b.dataset.hutool);
    };
  box.onkeydown = e => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key],
      i = at(e);
    // left and right change the question, unless you walk the board with Tab
    if (!d || i < 0 || (d[0] && !tabNav && !s.surv)) return;
    e.preventDefault();
    e.stopPropagation();
    // the next block that way, over any holes
    let x = (i % s.W) + d[0],
      y = Math.floor(i / s.W) + d[1];
    while (x >= 0 && y >= 0 && x < s.W && y < s.H) {
      if (s.b[y * s.W + x]) return thEl(s.b[y * s.W + x]).focus();
      x += d[0];
      y += d[1];
    }
  };
}
// a block leaves the board; ms = how long its meaning shows first
async function huGone(e, ms) {
  if (!e) return;
  if (ms) {
    e.classList.add('show');
    await thWait(ms);
  }
  e.classList.remove('lit');
  e.classList.add('pop');
  await thWait(230);
  e.remove();
}
function huAnswer(s, i) {
  const t = s.b[i],
    ok = huOk(s.ask, t.w);
  s.ans++;
  if (ok) {
    s.right++;
    if (s.round === 1) {
      s.first++;
      if (!s.past.has(t.w)) s.clean++;
    }
    if (s.round === 1) s.streak = Math.max(s.streak, ++s.run);
    huRecord(s, t.w, true);
    if (s.face === 'w') thSay(t.w);
    if (s.surv) return huFall(s, i);
    // another word with the same meaning: that one is done, and the asked one still has to come
    s.q.splice(t.w === s.ask ? s.k : s.q.indexOf(t.w), 1);
    if (t.w !== s.ask) s.k = s.q.indexOf(s.ask) + 1;
    s.b[i] = null;
    huGone(thEl(t));
    huHud(s);
    return huNext(s);
  }
  // a miss: the block you clicked shakes, the right one lights up
  const wrong = thEl(t),
    k = s.b.findIndex(x => x && x.w === s.ask),
    r = s.b[k],
    el = thEl(r);
  wrong.style.setProperty('--nx', 0.5);
  wrong.style.setProperty('--ny', 0);
  wrong.classList.remove('nope');
  void wrong.offsetWidth;
  wrong.classList.add('nope');
  s.missed.set(s.ask.w, s.ask);
  s.run = 0;
  huRecord(s, s.ask, false);
  if (!s.surv) {
    s.b[k] = null;
    s.q.splice(s.k, 1);
    s.stack.push(r);
  }
  if (s.c.hm === 'tempo') {
    huGone(el, 750); // it shows what it means while the next question is already up
    huStack(s);
    huHud(s);
    return huNext(s);
  }
  if (s.surv) s.lives--;
  huHud(s);
  if (s.face === 'w') thSay(s.ask);
  el.classList.add('show', 'lit');
  huTop(
    `<b lang="${sgBase()}">${esc(s.ask.w)}</b><span>means</span><b>${esc(s.ask.en)}</b><em>Click or press Enter to go on</em>`
  );
  s.next = () => {
    if (!thLive(s)) return;
    if (!s.surv) {
      huGone(el);
      huStack(s);
      return huNext(s);
    }
    if (s.lives <= 0) return huOver(s);
    el.classList.remove('show', 'lit');
    huNext(s);
  };
}

// ---------- Survival: falling, matches, lives and new groups ----------
// holes fill from above; returns how many new blocks each column got
function huDrop(s) {
  const up = Array(s.W).fill(0),
    nb = s.b.slice();
  for (let x = 0; x < s.W; x++) {
    const col = [];
    for (let y = s.H - 1; y >= 0; y--) if (nb[y * s.W + x]) col.push(nb[y * s.W + x]);
    up[x] = s.H - col.length;
    for (let y = 0; y < s.H; y++) nb[(s.H - 1 - y) * s.W + x] = col[y] || null;
  }
  nb.forEach((t, i) => {
    if (t) return;
    nb[i] = huDeal(s, nb);
    s.dealt.push({ w: nb[i].w, n: s.G[nb[i].g].n });
  });
  s.b = nb;
  return up;
}
async function huFall(s, i) {
  s.busy = true;
  s.pts += 10;
  s.ask = null;
  huGone(thEl(s.b[i]));
  s.b[i] = null;
  huHud(s);
  await thWait(200);
  if (!thLive(s)) return;
  huPlace(s, huDrop(s));
  await thWait(330);
  let chain = 0;
  for (let rs = thRuns(s.b, s.W, s.H); rs.length; rs = thRuns(s.b, s.W, s.H)) {
    if (!thLive(s)) return;
    chain++;
    const gone = new Set(rs.flatMap(r => r.at)),
      more = Math.min(HU_MAX, s.lives + rs.length) - s.lives;
    s.match += rs.length;
    s.pts += gone.size * 10 * chain;
    s.lives += more;
    rs.forEach(r => s.mg[r.g]++);
    beep(true);
    const say = $('#thsay');
    say.textContent = more
      ? more > 1
        ? `+${more} lives`
        : '+1 life'
      : chain > 1
        ? `Chain × ${chain}`
        : 'Match!';
    say.classList.remove('go');
    void say.offsetWidth;
    say.classList.add('go');
    huTop(thMatched([...gone].map(k => s.b[k].w)));
    huHud(s);
    const els = [...gone].map(k => thEl(s.b[k]));
    gone.forEach(k => (s.b[k] = null));
    await Promise.all(els.map(e => huGone(e, 700)));
    if (!thLive(s)) return;
    huPlace(s, huDrop(s));
    await thWait(330);
  }
  if (!thLive(s)) return;
  if (s.c.hx === 'on') huJoin(s);
  s.busy = false;
  huNext(s);
}
// a group that is gone from the board makes room for a new one; one that has been matched enough gets no new blocks
function huJoin(s) {
  if (!s.wait.length) return;
  s.G.forEach((g, i) => {
    if (!s.wait.length || s.b.some(t => t && t.g === i)) return;
    const x = s.wait.shift();
    s.wait.push({ n: g.n, w: g.w });
    s.G[i] = huDress(x, i);
    s.mg[i] = 0;
    if (s.ret === i) s.ret = -1;
    s.joined = i;
    s.boost = 5;
    toast('New group: ' + x.n);
  });
  if (s.ret < 0) s.ret = s.mg.findIndex((n, i) => i < s.G.length && n >= HU_LAST);
  stageEl.querySelectorAll('.thgs li').forEach((li, i) => {
    li.querySelector('span').textContent = s.G[i].n;
    li.classList.toggle('last', i === s.ret);
    li.title = i === s.ret ? 'The last blocks of this group: when they are gone, a new group joins' : '';
  });
}

// ---------- the end ----------
async function huOver(s) {
  s.busy = true;
  await thWait(300);
  if (!thLive(s)) return;
  const hm = s.c.hm,
    k = huKey(s.c),
    best = Object.assign({}, thStore().hunt),
    was = best[k] || 0,
    val = s.surv ? s.pts : Math.round(s.ms),
    rec = hm !== 'casual' && val > 0 && (!was || (s.surv ? val > was : val < was));
  if (rec) {
    best[k] = val;
    thPut({ hunt: best });
  }
  inProg = null;
  look('thr');
  const show = v => (s.surv ? v.toLocaleString(LOC()) + ' points' : huTime(v)),
    perfect = !s.surv && s.first === s.total,
    flawless = perfect && !s.turns,
    firsts = `${s.first} of ${s.total} correct the first time`,
    // Tempo and Casual: words found at once, without going past them (her idea, 31 Dec 2026)
    skips = s.turns ? `<b>${s.turns}</b> ${s.turns === 1 ? 'skip' : 'skips'} with ‹ ›` : '<b>0</b> skips';
  thxView({
    head: s.surv
      ? 'Out of lives'
      : flawless
        ? 'Every word, first time, no skips!'
        : perfect
          ? 'Every word, first time!'
          : 'The board is clear!',
    big: s.surv ? s.pts.toLocaleString(LOC()) : hm === 'tempo' ? huTime(s.ms) : `${s.clean} of ${s.total}`,
    label: s.surv ? 'points' : hm === 'tempo' ? 'to clear the board' : 'first time, without skipping',
    sub: s.surv
      ? `${s.right} ${s.right === 1 ? 'word' : 'words'} found`
      : hm === 'tempo'
        ? firsts
        : firsts + (s.round > 1 ? `, in ${s.round} rounds` : ''),
    best:
      rec && was
        ? `New best! It was ${show(was)}.`
        : was && !rec && hm !== 'casual'
          ? `Your best is ${show(was)}.`
          : '',
    fill: s.surv ? (s.ans ? s.right / s.ans : 0) : s.total ? s.clean / s.total : 0,
    rec: rec && !!was,
    news: (s.surv ? [] : [skips])
      .concat(
        !s.surv && hm === 'tempo' ? [`<b>${s.clean} of ${s.total}</b> first time, without skipping`] : []
      )
      .concat(s.streak >= 3 ? [`<b>${s.streak}</b> correct in a row`] : []),
    ups: thUp(s.gr.now.concat(s.gr.wait), s.lv),
    wordsH: 'Missed words',
    words: [...s.missed.values()],
    btns: `<button class="pri" id="same">Replay same words</button><button id="hunew">New words</button><button id="endx">Exit</button>`
  });
  bindEnd(s);
  const again = $('#same').onclick;
  $('#hunew').onclick = again;
  $('#same').onclick = () => {
    huRep = s;
    s.same = null; // no chain of old games
    again();
  };
}
