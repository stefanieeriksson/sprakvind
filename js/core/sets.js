// core/sets.js: Sets: what a set-up screen offers (topics, sizes), building a set, progress bars, end buttons.
// SUI holds each game's set-up screen; each game file adds its own (SUI.bet, SUI.run, ...).

// ---------- sets: picked on a set-up screen before the Study Hall, Runs, The Casino and El Mercado ----------
const SETM = ['cards', 'bet', 'run', 'mkt', 'pet', 'wit', 'snt', 'clr', 'drop'];
const SIZES = [
  [7, 'Small'],
  [12, 'Medium'],
  [20, 'Large'],
  [0, 'Surprise me']
];
// set sizes each mode allows, and its default (the pet and the witness have their own pickers)
const SIZEOK = {
    pet: [[4, 7, 10, 0], 4],
    wit: [[3, 7, 10, 0], 10],
    run: [[7, 12, 20, 0, -1], -1],
    mkt: [[4, 7, 12, 20, 0], 12],
    snt: [[5, 10, 15, 0], 10],
    clr: [[4, 7, 12], 7]
  },
  SIZEDEF = [[7, 12, 20, 0], 12];
const short = o => o.en;
const oName = id => fam(id).en;
const topics = () => openFAM(); // locked packs are never in Surprise (core/progression.js)
// a set-up topic: '' = Smart mix, '*' = Surprise me, 'verb' = one pack, 'verb+verb2' = several packs (One · Many)
const PICKM = ['cards', 'bet', 'run'];
const tIds = t => (t && t !== '*' ? String(t).split('+').filter(Boolean) : []);
const tName = t => {
  const ids = tIds(t);
  return ids.length === 1
    ? oName(ids[0])
    : ids.length === 2
      ? ids.map(oName).join(' + ')
      : ids.length + ' packs';
};
const pickMany = m => !!(S.pickMany && S.pickMany[m]);
// the pack choice (Smart mix, Surprise, one pack or several) is shared by the Study Hall, the Casino and Run: the last pick anywhere is preselected everywhere
function shareT(t) {
  S.setup = S.setup || {};
  for (const m of PICKM) S.setup[m] = Object.assign({}, S.setup[m], { t });
  save();
}
// while a Study Hall / Casino / Run set-up screen is open, the side panel picks packs too (ui/sidebar.js)
let pickCfg = null,
  setCfg = null;
const pickActive = () =>
  !!(
    pickCfg &&
    pickCfg.m === mode &&
    PICKM.includes(mode) &&
    !inProg &&
    stageEl &&
    stageEl.querySelector('.setup')
  );
function pickTopic(v) {
  const P = pickCfg;
  if (!P) return;
  const { m, cfg } = P;
  if (v === '' || v === '*' || !pickMany(m)) cfg.t = v;
  else {
    const ids = tIds(cfg.t);
    const i = ids.indexOf(v);
    if (i >= 0) ids.splice(i, 1);
    else ids.push(v);
    cfg.t = ids.join('+');
  }
  shareT(cfg.t);
  pickSync();
  P.ui.upd(cfg);
}
// the side panel picks packs on every screen but the Garden: outside a Study Hall / Casino / Run set-up screen it
// changes the shared pick (the next Study Hall, Casino or Run set starts from it); Market, Pet and Witness ignore it
const panelPicks = () => mode !== 'col';
const sharedT = () => setupOf('cards').t;
function panelPick(v) {
  if (pickActive()) return pickTopic(v);
  let t = sharedT();
  if (!pickMany('cards')) t = v;
  else {
    const ids = tIds(t),
      i = ids.indexOf(v);
    if (i >= 0) ids.splice(i, 1);
    else ids.push(v);
    t = ids.join('+');
  }
  shareT(t);
  paintMini();
}
function setPickMany(on) {
  const P = pickActive() ? pickCfg : null;
  S.pickMany = Object.assign({}, S.pickMany);
  for (const m of PICKM) S.pickMany[m] = on;
  let t = P ? P.cfg.t : sharedT();
  if (!on) {
    const ids = tIds(t);
    if (ids.length > 1) t = ids[0];
  }
  if (P) P.cfg.t = t;
  shareT(t);
  if (!P) return paintMini();
  pickSync();
  P.ui.upd(P.cfg);
}
function pickSync() {
  const P = pickCfg;
  if (!P) return;
  const ids = tIds(P.cfg.t),
    many = pickMany(P.m),
    box = stageEl.querySelector('.setup');
  if (box) box.classList.toggle('many', many);
  stageEl.querySelectorAll('[data-k="t"] button[data-v]').forEach(b => {
    const v = b.dataset.v;
    b.setAttribute('aria-pressed', v === P.cfg.t || (v !== '' && v !== '*' && ids.includes(v)));
  });
  paintMini();
}
function setupOf(m) {
  S.setup = S.setup || {};
  const d = S.setup[m] || {};
  let t = typeof d.t === 'string' ? d.t : '';
  if (m === 'mkt') {
    if (!SHOPS.some(s => s.id === t)) t = 'cafe';
  } else if (m === 'wit') {
    if (!['easy', 'medium', 'hard'].includes(t)) t = 'easy';
  } else if (m === 'pet') {
    if (!['1', '2', '3', '4'].includes(t)) t = '1';
  } else if (m === 'clr') {
    if (!['easy', 'medium'].includes(t)) t = 'easy';
  } else if (m === 'snt' || m === 'drop') {
    t = '';
  } else if (t && t !== '*')
    t = tIds(t)
      .filter(id => FAM.some(o => o.id === id) && packOpen(id))
      .join('+');
  const [ok, df] = SIZEOK[m] || SIZEDEF;
  let n = d.n;
  if ((!SIZEOK[m] || m === 'run') && n === 10) n = 12;
  if (m === 'pet' && n === 20) n = 10;
  const r = { t, n: ok.includes(n) ? n : df };
  if (m === 'mkt') r.pk = d.pk === 'weak' ? 'weak' : 'rand'; // goods shops: which 12 items (random / need most practice)
  if (m === 'mkt') r.so = d.so === 'row' ? 'row' : 'col'; // shelf order: down the columns (default) or along the rows
  return r;
}
function orderCards(cs) {
  const order = rank().map(o => o.id),
    oi = c => order.indexOf(c.o);
  return cs
    .filter(due)
    .sort((a, b) => oi(a) - oi(b) || box(a.id).b - box(b.id).b || Math.random() - 0.5)
    .concat(
      cs
        .filter(c => !due(c))
        .sort((a, b) => box(a.id).b - box(b.id).b || oi(a) - oi(b) || Math.random() - 0.5)
    );
}
function fillSet(pool, n) {
  if (!pool.length) return [];
  if (pool.length >= n) return mix(pool.slice(0, n));
  const out = [];
  while (out.length < n) {
    const b = mix(pool.slice());
    if (out.length && b.length > 1 && b[0].id === out[out.length - 1].id) [b[0], b[1]] = [b[1], b[0]];
    out.push(...b);
  }
  return out.slice(0, n);
}
// a set built from the words a market shift flagged: exactly those words, counted like any set (not a Smart-mix best)
function shiftSet(m, cards) {
  const q = mix(cards.slice());
  return {
    m,
    cfg: setupOf(m),
    t: '',
    n: q.length,
    q,
    i: 0,
    ans: 0,
    right: 0,
    st: false,
    sn: false,
    miss: [],
    key: 'shift',
    shift: true,
    q0: cards.slice(),
    reps: false
  };
}
function practiseShift(m, cards) {
  if (!cards.length) return;
  switchTo(m, () => {
    RL = null;
    curShift = { m, g: new Set(cards.map(c => c.o)) };
    stageEl.style.minHeight = '';
    GO[m](shiftSet(m, cards));
  });
  toGame();
}
function newSet(m, cfg) {
  let t = cfg.t,
    st = false;
  if (t === '*') {
    const ts = topics();
    t = ts[Math.floor(Math.random() * ts.length)].id;
    st = true;
  }
  let n = cfg.n,
    sn = false;
  const endless = n === -1;
  if (endless) n = 40;
  else if (!n) {
    n = 7 + Math.floor(Math.random() * 14);
    sn = true;
  }
  const ids = tIds(t),
    q = fillSet(orderCards(t ? C.filter(c => ids.includes(c.o)) : openC()), n);
  return {
    m,
    cfg,
    t,
    n: q.length,
    q,
    i: 0,
    ans: 0,
    right: 0,
    st,
    sn,
    endless,
    miss: [],
    key: endless ? 'survival' : cfg.n ? String(cfg.n) : 's',
    reps: q.length > new Set(q.map(c => c.id)).size
  };
}
// Survival: top the queue up before it runs out, so the set only ends when the lives do
function topUp(s) {
  if (!s.endless || s.i < s.q.length - 3) return;
  const ids = tIds(s.t),
    b = fillSet(orderCards(s.t ? C.filter(c => ids.includes(c.o)) : openC()), 20);
  if (!b.length) return;
  const last = s.q[s.q.length - 1];
  if (b.length > 1 && last && b[0].id === last.id) [b[0], b[1]] = [b[1], b[0]];
  s.q.push(...b);
  s.n = s.q.length;
}
const setLabel = s =>
  s.shift
    ? 'From your shift'
    : (s.t ? (s.st ? 'Surprise family: ' : '') + esc(tName(s.t)) : 'Smart mix') +
      (s.sn ? ' · surprise size' : '') +
      (s.endless ? ' · Survival' : '');
const pct = s => (s.ans ? Math.round((100 * s.right) / s.ans) : 0);
function progHTML(s, label, word) {
  if (stageEl) stageEl.classList.remove('rq', 'rqoff');
  return `<div class="prog" id="prog"><div class="ptop"><span class="pt">${label}</span><span class="pq">${word || 'Question'} <b id="pq">${Math.min(s.i + 1, s.n)}</b>${s.endless ? '' : ` of ${s.n}`}${rqBtn()}${s.m === 'bet' || s.m === 'run' ? `<span class="rlc" id="rlc"${rlN() ? '' : ' hidden'}>Replay list: ${rlN()}</span>` : ''}</span><span class="pc"><b id="pp">${s.ans ? pct(s) + '%' : '–'}</b> correct so far</span></div>${s.endless ? '' : `<div class="bar pbar" role="progressbar" aria-label="Progress through the set" aria-valuemin="0" aria-valuemax="${s.n}" aria-valuenow="${s.i}"><i id="pb" style="width:${((100 * s.i) / s.n).toFixed(1)}%"></i></div>`}</div>`;
}
function scored(s, ok) {
  s.ans++;
  if (ok) s.right++;
  const p = $('#pp'),
    b = $('#pb');
  if (p) p.textContent = pct(s) + '%';
  if (b) {
    b.style.width = ((100 * (s.i + 1)) / s.n).toFixed(1) + '%';
    b.parentNode.setAttribute('aria-valuenow', s.i + 1);
  }
}
const bests = () => (S.bests && typeof S.bests === 'object' ? S.bests : (S.bests = {}));
const STN = { need: 'Need', shaky: 'Shaky', getting: 'Getting there', solid: 'Solid' };
const LOOKS = {
  bet: 'table',
  run: 'run-arc',
  cards: 'hall',
  mkt: 'market',
  shop: 'kiosk',
  pet: 'pet',
  wit: 'noir',
  snt: 'snt',
  clr: 'clr',
  drop: 'drop'
};
const lookOf = m => (m === 'col' ? (S.colv === 'creatures' ? 'nest' : 'garden') : LOOKS[m]);
const LAMP = `<svg class="lamp" viewBox="0 0 120 100" aria-hidden="true"><ellipse cx="60" cy="94" rx="36" ry="4.5" fill="rgba(0,0,0,.35)"/><path d="M36 93h48c0-4-2.5-6.5-6-6.5H42c-3.5 0-6 2.5-6 6.5z" fill="#c38d2a"/><path d="M42 87h36" stroke="#f1cd72" stroke-width="1.4" stroke-linecap="round"/><rect x="57" y="44" width="6" height="44" rx="3" fill="#d8a640"/><rect x="58.2" y="46" width="1.6" height="40" rx=".8" fill="#f5d98c"/><path d="M12 45c0-16 21-27 48-27s48 11 48 27z" fill="#1f5a43"/><path d="M20 39c4-11 19-17 37-17.5" stroke="rgba(255,255,255,.28)" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M11 45.5h98" stroke="#d8a640" stroke-width="3.4" stroke-linecap="round"/><ellipse cx="60" cy="48.5" rx="42" ry="3.4" fill="#ffe6a3"/><path d="M78 47v13" stroke="#d8a640" stroke-width="1.2"/><circle cx="78" cy="62" r="2.2" fill="#d8a640"/></svg>`;
let stageEl = null;
function look(v) {
  if (v) stageEl.dataset.look = v;
  else {
    delete stageEl.dataset.look;
    delete stageEl.dataset.hot;
  }
}
// level labels (A1/A2/B1) are no longer shown in the game (Dec 2026); the language files keep them
const lvB = () => '';
function tdata() {
  return openFAM().map(o => {
    const cs = C.filter(c => c.o === o.id);
    return {
      id: o.id,
      lv: o.lv,
      name: o.en,
      sv: o.es,
      st: status(o.id),
      n: cs.length,
      due: cs.filter(due).length,
      sol: cs.filter(c => box(c.id).b >= 3).length,
      ex: o.ex,
      reg: o.ic
    };
  });
}
const dueAll = () => openC().filter(due).length;
// rough play time for a start bar: minutes for n questions at sec seconds each, or a range "lo–hi"
const minsOf = (n, sec) => Math.max(1, Math.round((n * sec) / 60));
const minsRange = (n, slo, shi) => {
  const lo = minsOf(n, slo);
  return lo + '–' + Math.max(lo + 1, minsOf(n, shi));
};
const tcount = t => {
  const ids = tIds(t);
  return C.filter(c => ids.includes(c.o)).length;
};
const repeats = cfg => cfg.t && cfg.t !== '*' && (cfg.n ? cfg.n > tcount(cfg.t) : tcount(cfg.t) < 20);
const repNote = cfg => {
  const k = tcount(cfg.t);
  return `${esc(tName(cfg.t))} ${tIds(cfg.t).length > 1 ? 'have' : 'has'} ${pl(k, 'word')}, so ${cfg.n ? 'some come back to fill the set' : 'a bigger set brings some back'}.`;
};
// Run keeps one best and one top-5 table for every length (key 'all'); older saves kept one per length, merged here on first read
function runHS() {
  const B = bests();
  S.hs = S.hs && typeof S.hs === 'object' ? S.hs : {};
  const H = S.hs;
  if (typeof B.all !== 'number')
    B.all = Math.max(
      0,
      ...Object.entries(B)
        .filter(([k, v]) => k !== 'all' && typeof v === 'number')
        .map(([, v]) => v)
    );
  if (!Array.isArray(H.all))
    H.all = Object.entries(H)
      .filter(([k, v]) => k !== 'all' && Array.isArray(v))
      .flatMap(([, v]) => v)
      .filter(e => e && typeof e.p === 'number')
      .sort((a, b) => b.p - a.p)
      .slice(0, 5);
  return { best: B.all, list: H.all };
}
const weakest = () =>
  rank()
    .slice(0, 2)
    .map(o => o.en);
const COMMON = ['', 'Rare', 'Useful', 'Common', 'Very common', 'Essential'];
// small family badges
const RIC = {
  pron: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c0-3.3 2.5-5.5 5.5-5.5s5.5 2.2 5.5 5.5"/><path d="M15.5 5.2a3 3 0 1 1 0 5.6M17 13.6c2.2.6 3.5 2.6 3.5 5.4"/>',
  opron:
    '<circle cx="15.5" cy="7.5" r="3.2"/><path d="M10 19.5c0-3.2 2.4-5.4 5.5-5.4s5.5 2.2 5.5 5.4"/><path d="M2.8 12h5.7"/><path d="m6.3 9.4 2.6 2.6-2.6 2.6"/>',
  verb: '<path d="M4 12h12"/><path d="m12 7 5 5-5 5"/><path d="M20 5v14"/>',
  cafe: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3.5c0 1.5 1.5 1.5 1.5 3M12 3.5c0 1.5 1.5 1.5 1.5 3"/>',
  num: '<path d="M9.5 4 8 20M16.5 4 15 20M4.5 9h16M3.5 15h16"/>',
  gente: '<circle cx="12" cy="7.5" r="3.5"/><path d="M5 20c0-4 3-6.5 7-6.5s7 2.5 7 6.5"/>',
  adv: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  adj: '<path d="M12 3.5l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2 5.5-2z"/>',
  col: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 2-1 2-2 0-1.4-1.3-1.7-1.3-3s1-2 2.3-2h2.2c1.8 0 3.3-1.5 3.3-3.4C20.5 6.6 16.8 3.5 12 3.5z"/><circle cx="7.8" cy="11" r="1.2"/><circle cx="10.5" cy="7.3" r="1.2"/><circle cx="15" cy="7.6" r="1.2"/>',
  fruta:
    '<path d="M12 7.5c-2-1.6-6.5-1.4-7 3.2-.5 4.6 2.7 9.3 5 9.3 1 0 1.3-.5 2-.5s1 .5 2 .5c2.3 0 5.5-4.7 5-9.3-.5-4.6-5-4.8-7-3.2z"/><path d="M12 7.5c0-2 1-3.5 3-4"/>',
  casa: '<path d="M4 11 12 4l8 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
  ropa: '<path d="M8.5 3.5 4 6l1.8 4 2.2-1V20h8V9l2.2 1L20 6l-4.5-2.5c-.5 1.5-1.8 2.5-3.5 2.5S9 5 8.5 3.5z"/>',
  ani: '<circle cx="7" cy="9.5" r="1.8"/><circle cx="10.5" cy="6" r="1.8"/><circle cx="14.5" cy="6.2" r="1.8"/><circle cx="17.5" cy="10" r="1.8"/><path d="M12 11c-3 0-5.5 3.5-5.5 6 0 1.7 1.3 2.5 2.7 2.5 1.2 0 1.8-.6 2.8-.6s1.6.6 2.8.6c1.4 0 2.7-.8 2.7-2.5 0-2.5-2.5-6-5.5-6z"/>',
  cosas: '<path d="M5 9h14l-1.2 11H6.2z"/><path d="M9 9V7a3 3 0 0 1 6 0v2"/>',
  esc: '<path d="M15.5 4.5 19.5 8.5 9 19H5v-4z"/><path d="m13.5 6.5 4 4"/>',
  smart:
    '<path d="M12 3.2l2.1 6.2 6.2 2.6-6.2 2.6L12 20.8l-2.1-6.2L3.7 12l6.2-2.6z" fill="currentColor" stroke="none"/>',
  surp: '<path d="M9.2 9.2a2.9 2.9 0 1 1 4.1 2.6c-.8.4-1.3 1.1-1.3 2v.7"/><circle cx="12" cy="17.6" r=".6" fill="currentColor"/>',
  idea: '<path d="M9.5 18h5M10.3 21h3.4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z"/>',
  work: '<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5v-2A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5v2"/><path d="M3.5 12.5h17M11 12.5v1.5h2v-1.5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  feel: '<path d="M12 19.5s-7.5-4.4-7.5-9.7A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5c0 5.3-7.5 9.7-7.5 9.7z"/>',
  body: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M12 7.8v8.4M7.8 12h8.4"/>',
  nature:
    '<path d="M5 19.5c0-8.3 5.2-13.5 14.5-14.5-.4 9.4-5.7 14.5-14.5 14.5z"/><path d="M5 19.5 14 10.5"/>',
  country:
    '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.9 5.2 3.9 8.5s-1.3 6.1-3.9 8.5c-2.6-2.4-3.9-5.2-3.9-8.5s1.3-6.1 3.9-8.5z"/>',
  travel:
    '<path d="M21 4.2c-.7-.7-2.2-.2-3.2.8L14.2 8.6 5.6 6.4 4 8l7 3.8-3.3 3.3-2.6-.4L4 15.8l3.3 1.5L8.8 20.6l1.1-1.1-.4-2.6 3.3-3.3L16.6 20.6l1.6-1.6-2.2-8.6 3.6-3.6c1-1 1.5-2.5.8-3.2z"/>',
  time: '<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/><path d="M8 14h2M11 14h2M14 14h2M8 17h2M11 17h2"/>',
  x: '<rect x="5.5" y="3.5" width="13" height="17" rx="2"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4"/>'
};
const rico = r =>
  `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${RIC[r] || RIC.x}</svg>`;
const segH = (m, k, opts, lab) =>
  `<span class="hl" id="h-${m}-${k}">${lab}</span><span class="hseg" role="group" aria-labelledby="h-${m}-${k}" data-hk="${k}">${opts.map(([v, t]) => `<button type="button" data-hv="${v}" aria-pressed="${hideOf(m, k) === v}">${t}</button>`).join('')}</span>`;
const hideCtl = m =>
  m === 'mkt'
    ? `<div class="hctl" data-hm="mkt">${segH(
        m,
        'labels',
        [
          ['auto', 'Auto'],
          ['on', 'On'],
          ['off', 'Off']
        ],
        'Labels under the pictures'
      )}${segH(
        m,
        'order',
        [
          ['on', 'On'],
          ['off', 'Off (listen only)']
        ],
        'Order text'
      )}<p class="hh">Auto: labels show until you know a word well. Listen only: the order is read aloud when the customer arrives and shows after you serve.</p></div>`
    : m === 'pet'
      ? `<div class="hctl" data-hm="pet">${segH(
          m,
          'word',
          [
            ['on', 'On'],
            ['off', 'Off (listen only)']
          ],
          'Show what it says'
        )}${segH(
          m,
          'btn',
          [
            ['words', 'Words'],
            ['pics', 'Pictures'],
            ['both', 'Both']
          ],
          'Buttons'
        )}<p class="hh">Listen only: you hear what your pet says; the words show after you answer. Pictures: for players who don’t read yet (try them with listen only).</p></div>`
      : m === 'wit'
        ? `<div class="hctl" data-hm="wit">${segH(
            m,
            'word',
            [
              ['on', 'On'],
              ['off', 'Off (listen only)']
            ],
            'Statement text'
          )}<p class="hh">Listen only: the statement is read aloud and shows after you answer.</p></div>`
        : m === 'clr'
          ? `<div class="hctl" data-hm="clr">${segH(
              m,
              'txt',
              [
                ['off', 'Off'],
                ['on', 'On']
              ],
              'Show what to paint as text'
            )}<p class="hh">Off: it is only said aloud (for players who can’t read yet). The speaker button says it again.</p></div>`
          : m === 'snt'
            ? `<div class="hctl" data-hm="snt">${segH(
                m,
                'say',
                [
                  ['on', 'On'],
                  ['off', 'Off']
                ],
                'Read the sentence aloud'
              )}${segH(
                m,
                'tr',
                [
                  ['on', 'On'],
                  ['off', 'Off']
                ],
                'Show the translation'
              )}<p class="hh">Both at the start of each sentence. The speaker button reads it aloud any time; with the translation off it shows after you answer.</p></div>`
            : `<div class="hctl" data-hm="${m}">${segH(
                m,
                'word',
                [
                  ['on', 'On'],
                  ['off', 'Off (listen only)']
                ],
                'Show the word'
              )}${
                m === 'run'
                  ? segH(
                      m,
                      'ghost',
                      [
                        ['off', 'Off'],
                        ['on', 'On']
                      ],
                      'Ghost runner'
                    )
                  : ''
              }<p class="hh">Listen only: the word is read aloud and shows after you answer. English questions are not affected.${m === 'run' ? ' Ghost runner: a see-through runner at the pace of your best run.' : ''}</p></div>`;
// each game's file adds its own set-up screen: SUI.bet (casino.js), SUI.run (run.js),
// SUI.cards (study-hall.js), SUI.mkt (market.js), SUI.pet (pet.js), SUI.wit (witness.js)
const SUI = {};
function setup(m) {
  inProg = null;
  RL = null;
  curShift = null;
  const cfg = setupOf(m),
    st = $('#stage'),
    ui = SUI[m](cfg, tdata());
  pickCfg = PICKM.includes(m) ? { m, cfg, ui } : null;
  setCfg = { m, cfg };
  look(lookOf(m));
  delete stageEl.dataset.shop; // the Market's shop colour is for a shift only
  stageEl.style.removeProperty('--shopc');
  stageEl.style.removeProperty('--shopt');
  st.innerHTML = `<div class="setup su-${lookOf(m) === 'run-arc' ? 'arcade' : lookOf(m)}${m === 'cards' ? ' su-planner' : ''}">${ui.html}</div>`;
  st.querySelectorAll('[data-hk]').forEach(
    g =>
      (g.onclick = e => {
        const b = e.target.closest('button[data-hv]');
        if (!b || b.disabled) return;
        S.hide = S.hide || {};
        S.hide[m] = Object.assign({}, S.hide[m], { [g.dataset.hk]: b.dataset.hv });
        g.querySelectorAll('button[data-hv]').forEach(x => x.setAttribute('aria-pressed', x === b));
        save();
        syncMini();
      })
  );
  st.querySelectorAll('[data-k]').forEach(
    g =>
      (g.onclick = e => {
        const b = e.target.closest('button[data-v]');
        if (!b || !g.contains(b) || b.disabled) return;
        const k = g.dataset.k;
        if (k === 't' && pickCfg) return pickTopic(b.dataset.v);
        cfg[k] = k === 'n' ? +b.dataset.v : b.dataset.v;
        g.querySelectorAll('button[data-v]').forEach(x => x.setAttribute('aria-pressed', x === b));
        ui.upd(cfg);
        syncMini();
      })
  );
  $('#sgo').onclick = () => {
    S.setup[m] = { t: cfg.t, n: cfg.n };
    if (m === 'mkt') S.setup[m].pk = cfg.pk === 'weak' ? 'weak' : 'rand';
    if (m === 'mkt') S.setup[m].so = cfg.so === 'row' ? 'row' : 'col';
    if (PICKM.includes(m)) shareT(cfg.t);
    save();
    if (m === 'mkt') {
      stageEl.style.minHeight = '';
      look('');
      return mktGo(cfg);
    }
    if (m === 'pet') {
      stageEl.style.minHeight = '';
      return petGo(cfg);
    }
    if (m === 'wit') {
      stageEl.style.minHeight = '';
      return witGo(cfg);
    }
    if (m === 'snt') {
      stageEl.style.minHeight = '';
      return sntGo(cfg);
    }
    if (m === 'clr') {
      stageEl.style.minHeight = '';
      return clrGo(cfg);
    }
    if (m === 'drop') {
      stageEl.style.minHeight = '';
      return dropGo(cfg);
    }
    const s = newSet(m, cfg);
    if (!s.n) return toast('No words in this family yet');
    stageEl.style.minHeight = '';
    if (m === 'bet') {
      inProg = 'bet';
      return slotReveal(s, () => {
        if (inProg !== 'bet') return;
        if (mode === 'bet') GO.bet(s);
        else if (parked && parked.m === 'bet') parked.go = () => GO.bet(s);
      });
    }
    if (s.st || s.sn) toast('Surprise: ' + (s.t ? fam(s.t).en : 'Smart mix') + ', ' + pl(s.n, 'question'));
    look('');
    GO[m](s);
  };
  {
    const pn = $('#pname');
    if (pn) {
      pn.onkeydown = e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          $('#sgo').click();
        }
      };
      pn.oninput = () => ui.upd(cfg);
    }
  }
  if (ui.bind) ui.bind();
  ui.upd(cfg);
  if (pickCfg) pickSync();
}
// every end screen: Play again (the same set and settings), the game's own extra (the replay list, the Study Hall's
// missed cards) when there is one, and Exit (back to this activity's start screen, where a new set is chosen)
function endBtns(s, extra) {
  return `<div class="btns endb"><button class="pri" id="same">Play again</button>${(extra || '').replace(/ class="pri"/g, '')}<button id="endx">Exit</button></div>`;
}
function bindEnd(s) {
  progCheck(); // a first Solid pack earns a pick, offered once the end screen is up (core/progression.js)
  $('#same').onclick = () => {
    RL = null;
    if (s.m === 'mkt') return mktGo(s.cfg, s);
    if (s.m === 'pet') return petGo(s.cfg);
    if (s.m === 'wit') return witGo(s.cfg);
    if (s.m === 'snt') return sntGo(s.cfg);
    if (s.m === 'clr') return clrGo(s.cfg);
    if (s.m === 'drop') return dropGo(s.cfg);
    if (s.shift) return GO[s.m](shiftSet(s.m, s.q0));
    const s2 = newSet(s.m, { t: s.t, n: s.endless ? -1 : s.n });
    s2.st = s.st;
    s2.sn = s.sn;
    s2.key = s.key;
    s2.cfg = s.cfg;
    GO[s.m](s2);
  };
  $('#endx').onclick = () => {
    RL = null;
    stageEl.style.minHeight = '';
    setup(s.m);
  };
}
