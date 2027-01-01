// core/sets.js: Sets: what a set-up screen offers (topics, sizes), building a set, progress bars, end buttons.
// SUI holds each game's set-up screen; each game file adds its own (SUI.bet, SUI.run, ...).

// ---------- sets: picked on a set-up screen before the Study Hall, Runs, The Casino and El Mercado ----------
const SIZES = [
  [7, 'Small'],
  [12, 'Medium'],
  [20, 'Large'],
  [0, 'Surprise me']
];
// set sizes when a game doesn't name its own (its sizes field in core/games.js)
const SIZEDEF = [[7, 12, 20, 0], 12];
const short = o => o.en;
const oName = id => (partOf(id) || fam(tPack(id))).en;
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
      : ids.length + (ids.every(partOf) ? ' groups' : ids.some(partOf) ? ' picks' : ' packs');
};
// can this pick be played: the pack is there and open, and so is the group
const tOk = id =>
  FAM.some(f => f.id === tPack(id)) && packOpen(id) && (!String(id).includes(':') || !!partOf(id));
// the choice after a click on v. "One" means one pack, and any number of groups inside it; "Many": any mix
function tPick(t, v, many) {
  if (v === '' || v === '*') return v;
  const ids = tIds(t),
    p = tPack(v),
    rest = many ? ids.filter(x => tPack(x) !== p) : [];
  let own = ids.filter(x => tPack(x) === p);
  if (v === p) own = many && own.includes(p) ? [] : [p];
  else {
    own = own.filter(x => x !== p);
    own = own.includes(v) ? own.filter(x => x !== v) : own.concat(v);
    if (!own.length ? !many : own.length === openParts(fam(p)).length) own = [p]; // none or all (that are open) of them: the whole pack
  }
  return rest.concat(own).join('+');
}
const pickMany = m => !(S.pickMany && S.pickMany[m] === false); // Many, until One is picked (her default, 17 Dec 2026)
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
  cfg.t = tPick(cfg.t, v, pickMany(m));
  shareT(cfg.t);
  pickSync();
  P.ui.upd(cfg);
}
// the side panel picks packs on every screen: outside a Study Hall / Casino / Run set-up screen it changes the shared
// pick (the next Study Hall, Casino or Run set starts from it, and the Garden shows it); Market, Pet and Witness ignore it
const sharedT = () => setupOf('cards').t;
function panelPick(v) {
  if (pickActive()) return pickTopic(v);
  shareT(tPick(sharedT(), v, pickMany('cards')));
  paintMini();
  if (!inProg) gv(gameOf(mode).onPick); // a start screen that shows the pick (Trains' picked packs)
}
// the packs you picked, shown the same way everywhere: a pill in the pack's Library colour, and a click takes it out
// (her standard, 31 Dec 2026; Word Hunt has its own data-thout, its groups are taken out in another way)
const packPill = (id, name, out = 'pkout') => {
  const st = status(id);
  return `<li><button type="button" class="${st}" data-${out}="${esc(id)}" title="${STN[st]}"><span>${esc(name)}</span><i aria-hidden="true">×</i></button></li>`;
};
const packPills = ids => ids.map(id => packPill(id, oName(id))).join('');
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-pkout]');
  if (!b) return;
  const P = pickActive() ? pickCfg : null,
    t = tIds(P ? P.cfg.t : sharedT())
      .filter(x => x !== b.dataset.pkout)
      .join('+');
  shareT(t);
  if (P) {
    P.cfg.t = t;
    pickSync();
    P.ui.upd(P.cfg);
  } else {
    paintMini();
    if (!inProg) gv(gameOf(mode).onPick);
  }
});
function setPickMany(on) {
  const P = pickActive() ? pickCfg : null;
  S.pickMany = Object.assign({}, S.pickMany);
  for (const m of PICKM) S.pickMany[m] = on;
  let t = P ? P.cfg.t : sharedT();
  if (!on) {
    const ids = tIds(t);
    if (ids.length > 1) t = ids.filter(x => tPack(x) === tPack(ids[0])).join('+'); // one pack: its groups may stay
  }
  if (P) P.cfg.t = t;
  shareT(t);
  if (!P) {
    paintMini();
    if (!inProg) gv(gameOf(mode).onPick);
    return;
  }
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
  partsRow(ids);
  stageEl.querySelectorAll('[data-k="t"] button[data-v]').forEach(b => {
    const v = b.dataset.v;
    b.setAttribute('aria-pressed', v === P.cfg.t || (v !== '' && v !== '*' && ids.includes(v)));
  });
  paintMini();
}
// the groups inside the picked packs, under the packs on a start screen (phones have no side panel to open a pack in)
function partsRow(ids) {
  const el = stageEl.querySelector('#gparts');
  if (!el) return;
  const ps = [...new Set(ids.map(tPack))].filter(p => (fam(p).parts || []).length);
  el.hidden = !ps.length;
  el.innerHTML = ps
    .map(p => {
      const f = fam(p),
        bs = openParts(f).map(
          x =>
            `<button type="button" data-v="${p}:${x.id}" title="${esc(x.why || '')}"><i class="sdot ${status(p + ':' + x.id)}" aria-hidden="true"></i>${esc(x.en)}</button>`
        );
      return `<div class="gpr"><b>${esc(f.en)}</b><div role="group" aria-label="${esc(f.en)}"><button type="button" data-v="${p}">All of it</button>${bs.join('')}</div></div>`;
    })
    .join('');
}
function setupOf(m) {
  S.setup = S.setup || {};
  const d = S.setup[m] || {},
    g = gameOf(m);
  let t = typeof d.t === 'string' ? d.t : '';
  if (g.topic) t = g.topic(t);
  else if (t && t !== '*') t = tIds(t).filter(tOk).join('+');
  const [ok, df] = g.sizes || SIZEDEF;
  let n = d.n;
  if (g.sizeMap && n in g.sizeMap) n = g.sizeMap[n];
  return Object.assign({ t, n: ok.includes(n) ? n : df }, g.extra ? g.extra(d) : {});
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
  // the Casino's other kinds of question (games/casino-sense.js): only words that have them
  const k = m === 'bet' ? wkOf(cfg.t) : 'orig',
    wk = k === 'orig' ? '' : k;
  // the Casino's Starts with (core/starts.js); its other kinds of question don't use it
  const st0 = m === 'bet' && !wk && swTest(setupOf(m).sw),
    sw = st0 && (c => st0(c.es));
  let t = cfg.t,
    st = false;
  if (t === '*') {
    const ts = topics().filter(f => (!wk || wkCards(f.id, wk).length) && (!sw || openIn([f.id]).some(sw)));
    if (!ts.length) return { m, n: 0 };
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
    from = wk ? wkPool(t, wk) : t ? openIn(ids) : openC(),
    q = fillSet(orderCards(sw ? from.filter(sw) : from), n);
  return {
    m,
    wk,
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
    sw: sw ? setupOf(m).sw : '',
    key: endless ? 'survival' : cfg.n ? String(cfg.n) : 's',
    reps: q.length > new Set(q.map(c => c.id)).size
  };
}
// Survival: top the queue up before it runs out, so the set only ends when the lives do
function topUp(s) {
  if (!s.endless || s.i < s.q.length - 3) return;
  const ids = tIds(s.t),
    b = fillSet(orderCards(s.t ? openIn(ids) : openC()), 20);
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
      (s.endless ? ' · Survival' : '') +
      (s.wk ? ' · ' + WKN[s.wk] : '');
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
const STN = { need: 'Need', shaky: 'Emerging', getting: 'Getting there', solid: 'Solid' };
const lookOf = m => gv(gameOf(m).look);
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
  const fs = openFAM();
  // the DNA packs first, as in the Library
  return [...fs.filter(f => f.dna), ...fs.filter(f => !f.dna)].map(o => {
    const cs = openIn([o.id]);
    return {
      id: o.id,
      lv: o.lv,
      name: o.en,
      sv: o.es,
      st: status(o.id),
      n: cs.length,
      due: cs.filter(toReview).length, // shown as "to review"; due() still picks the words
      sol: cs.filter(c => box(c.id).b >= 4).length,
      ex: o.ex,
      reg: o.ic
    };
  });
}
const reviewAll = () => openC().filter(toReview).length; // "to review" (core/state.js toReview)
// rough play time for a start bar: minutes for n questions at sec seconds each, or a range "lo–hi"
const minsOf = (n, sec) => Math.max(1, Math.round((n * sec) / 60));
const minsRange = (n, slo, shi) => {
  const lo = minsOf(n, slo);
  return lo + '–' + Math.max(lo + 1, minsOf(n, shi));
};
const tcount = t => openIn(tIds(t)).length;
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
  society:
    '<path d="M3.5 9 12 4.5l8.5 4.5Z"/><path d="M6.5 11.5v5.5M12 11.5v5.5M17.5 11.5v5.5M3.5 19.5h17"/>',
  adv: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  adj: '<path d="M12 3.5l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2 5.5-2z"/>',
  col: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 2-1 2-2 0-1.4-1.3-1.7-1.3-3s1-2 2.3-2h2.2c1.8 0 3.3-1.5 3.3-3.4C20.5 6.6 16.8 3.5 12 3.5z"/><circle cx="7.8" cy="11" r="1.2"/><circle cx="10.5" cy="7.3" r="1.2"/><circle cx="15" cy="7.6" r="1.2"/>',
  fruta:
    '<path d="M12 7.5c-2-1.6-6.5-1.4-7 3.2-.5 4.6 2.7 9.3 5 9.3 1 0 1.3-.5 2-.5s1 .5 2 .5c2.3 0 5.5-4.7 5-9.3-.5-4.6-5-4.8-7-3.2z"/><path d="M12 7.5c0-2 1-3.5 3-4"/>',
  casa: '<path d="M4 11 12 4l8 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
  housing:
    '<circle cx="8" cy="15.5" r="4.5"/><circle cx="8" cy="15.5" r="1.2"/><path d="M11.2 12.3 19.5 4M16.2 7.3l2.4 2.4M18.5 5l2 2"/>',
  bank: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M3.5 10h17"/><path d="M7 14.5h4"/>',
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
  opinion:
    '<path d="M3.5 5.5h10a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H8l-3 2.5v-2.5H3.5V5.5Z"/><path d="M17.5 9.5h1.5a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H19v2.5l-3-2.5h-4.5a1.5 1.5 0 0 1-1.5-1.5v-.5"/>',
  feel: '<path d="M12 19.5s-7.5-4.4-7.5-9.7A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5c0 5.3-7.5 9.7-7.5 9.7z"/>',
  body: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M12 7.8v8.4M7.8 12h8.4"/>',
  care: '<g transform="rotate(-45 12 12)"><rect x="2.5" y="8.5" width="19" height="7" rx="3.5"/><path d="M9 8.5v7M15 8.5v7"/></g>',
  nature:
    '<path d="M5 19.5c0-8.3 5.2-13.5 14.5-14.5-.4 9.4-5.7 14.5-14.5 14.5z"/><path d="M5 19.5 14 10.5"/>',
  outdoors: '<path d="M3.5 19.5 9.5 9.5l4 6.5 2.5-4 4.5 7.5Z"/><circle cx="17.5" cy="5.8" r="2.2"/>',
  country:
    '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.9 5.2 3.9 8.5s-1.3 6.1-3.9 8.5c-2.6-2.4-3.9-5.2-3.9-8.5s1.3-6.1 3.9-8.5z"/>',
  travel:
    '<path d="M21 4.2c-.7-.7-2.2-.2-3.2.8L14.2 8.6 5.6 6.4 4 8l7 3.8-3.3 3.3-2.6-.4L4 15.8l3.3 1.5L8.8 20.6l1.1-1.1-.4-2.6 3.3-3.3L16.6 20.6l1.6-1.6-2.2-8.6 3.6-3.6c1-1 1.5-2.5.8-3.2z"/>',
  time: '<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/><path d="M8 14h2M11 14h2M14 14h2M8 17h2M11 17h2"/>',
  vhealth: '<path d="M3.5 12.5h4l2.5-7.5 4.5 14 2.5-6.5h3.5"/>',
  vmoney:
    '<rect x="3.5" y="7.5" width="12" height="9" rx="1.5"/><circle cx="9.5" cy="12" r="2.2"/><path d="M17.5 12h3"/><path d="m18.8 10 2 2-2 2"/>',
  vtalk: '<path d="M4 10v4h3.5l7 4.5v-13L7.5 10Z"/><path d="M17.5 9a4 4 0 0 1 0 6"/>',
  vsoc: '<path d="M9 11.5H4V20h16v-8.5h-5"/><path d="M9.5 14V4h5v10"/>',
  vtravel: '<path d="M12 3.5v17"/><path d="M12 6h6.5l2 2-2 2H12"/><path d="M12 12.5H5.5l-2 2 2 2H12"/>',
  adj4: '<path d="M3.5 12.3V4.5a1 1 0 0 1 1-1h7.8l8.2 8.2-8.8 8.8z"/><circle cx="8" cy="8" r="1.4"/>',
  adv4: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="m12 17 4.2-5.5"/><path d="M4 20.5h16"/>',
  vcook:
    '<path d="M3.5 11H15l-1.3 3.6a2 2 0 0 1-1.9 1.4H6.7a2 2 0 0 1-1.9-1.4z"/><path d="M14.8 11.5 20.5 8.8"/>',
  vroutine:
    '<circle cx="12" cy="13" r="7"/><path d="M12 9.5V13l2.3 1.5"/><path d="M4 7.5 7.2 4.5M20 7.5l-3.2-3M7 18.5l-1.5 2M17 18.5l1.5 2"/>',
  relat:
    '<circle cx="6.5" cy="11.5" r="2.7"/><circle cx="17.5" cy="11.5" r="2.7"/><path d="M2.8 20.3c0-3 1.5-4.2 3.7-4.2s3.7 1.2 3.7 4.2M13.8 20.3c0-3 1.5-4.2 3.7-4.2s3.7 1.2 3.7 4.2"/><path d="M12 9S8.6 7 8.6 4.7A1.75 1.75 0 0 1 12 4a1.75 1.75 0 0 1 3.4.7C15.4 7 12 9 12 9z" fill="currentColor" stroke-width="1"/>',
  vrelat:
    '<path d="M20.5 13v4.7a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V9.5a2 2 0 0 1 2-2H10"/><path d="m4 10 8 5.3 2.7-1.8"/><path d="M16.8 11s-4.2-2.4-4.2-5.2a2.2 2.2 0 0 1 4.2-.9 2.2 2.2 0 0 1 4.2.9c0 2.8-4.2 5.2-4.2 5.2z" fill="currentColor" stroke-width="1"/>',
  person:
    '<path d="M4.5 5.5c5 1.5 10 1.5 15 0V12c0 4.5-3.5 7.5-7.5 8.5C8 19.5 4.5 16.5 4.5 12z"/><path d="M7.8 10.2q1.2-1 2.4 0M13.8 10.2q1.2-1 2.4 0"/><path d="M8.8 14q3.2 3 6.4 0"/>',
  emotion:
    '<circle cx="12" cy="12" r="8.5"/><path d="M8 13.5c.7 2 2.2 3 4 3s3.3-1 4-3"/><path d="M9 8.8v1M15 8.8v1"/>',
  vtech: '<rect x="7" y="3.5" width="10" height="17" rx="2"/><path d="M10.8 17.5h2.4"/>',
  vfree:
    '<path d="M14 3.5 20 10l-7.5 4.5L8.5 7z"/><path d="M14 3.5l-1.5 11"/><path d="M12.5 14.5c-1.5 3.5-4 1-5.5 3-1 1.3-2 2-3.5 2"/>',
  vwork:
    '<path d="M3.5 4h17M5 4v10.5h14V4"/><path d="m8.3 11.3 2.7-2.8 2 2 2.8-3.2"/><path d="M12 14.5V17M8.5 20.5 12 17l3.5 3.5"/>',
  hobby:
    '<circle cx="6.800" cy="17" r="2.800"/><circle cx="16.700" cy="15" r="2.800"/><path d="M9.600 17V6.200l9.900-2.200v11"/><path d="m9.600 9.900 9.900-2.200"/>',
  school:
    '<path d="M8 12.500H3.500v8h17v-8H16"/><path d="M8 20.500V10l4-3.200 4 3.200v10.500"/><path d="M12 6.800V3h3.800v2.300H12"/><path d="M12 20.500v-3.800"/><circle cx="12" cy="12.300" r=".9" fill="currentColor"/>',
  enviro:
    '<path d="M4.800 9.400A7.700 7.700 0 0 1 14 4.560"/><path d="M11.500 2.300 14.200 4.600 11.800 7.300"/><g transform="rotate(120 12 12)"><path d="M4.800 9.400A7.700 7.700 0 0 1 14 4.560"/><path d="M11.500 2.300 14.200 4.600 11.800 7.300"/></g><g transform="rotate(240 12 12)"><path d="M4.800 9.400A7.700 7.700 0 0 1 14 4.560"/><path d="M11.500 2.300 14.200 4.600 11.800 7.300"/></g>',
  tech: '<rect x="5" y="5" width="14" height="10.500" rx="1.500"/><path d="M3 19h18"/><path d="m10 8.200 2.200 2-2.200 2"/>',
  crime:
    '<path fill="currentColor" stroke-width=".6" d="M7.300 8.100 8.400 4.200c.4-1.300 1.700-1.600 2.700-1l.9.500.9-.500c1-.6 2.300-.3 2.700 1l1.100 3.900c2 .3 3.700.8 4.800 1.500-2.600 1.400-5.700 2-9.500 2s-6.900-.6-9.500-2c1.100-.7 2.800-1.200 4.800-1.500z"/><path fill="currentColor" stroke-width=".6" d="M7 13.200 4.400 15.400C3.400 16.700 3 18.400 3 20.700h18c0-2.300-.4-4-1.400-5.300L17 13.200l-5 5.300z"/>',
  career:
    '<path d="M3.500 20.500h4.300v-3.800h4.200v-3.800h4.200V9h4.300"/><path d="M4 11.500 11 4.500M6.800 4.500H11v4.200"/>',
  culture:
    '<path d="M4 10.500h16.500v8a1.500 1.500 0 0 1-1.500 1.500H5.500A1.500 1.500 0 0 1 4 18.500z"/><path d="M4 10.500 3.400 7.300 19.500 4l.6 3.200z"/><path d="m8.200 6.300 2.400 2.800M13.600 5.200l2.400 2.800"/>',
  expr: '<path d="M5.500 4h13a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H12l-4.500 4v-4h-2a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M8.300 12.300c1.500-.7 2.100-1.800 2.100-4.300M13.600 12.300c1.500-.7 2.100-1.800 2.100-4.300"/>',
  mind: '<path d="M8.500 20.500v-3.300C5.600 15.800 4 13.500 4 10.700 4 6.600 7.200 3.500 11.300 3.500c4 0 6.800 2.600 7.100 6.300l1.900 3.500-1.900.8v2.100a2 2 0 0 1-2 2h-2v2.300"/><path d="M11.400 10.700c.9-.3 1.700.5 1.400 1.400-.4 1.200-2.100 1.500-3.200.7-1.500-1.100-1.400-3.400.1-4.600 1.700-1.400 4.300-1 5.400.8"/>',
  news: '<rect x="3.500" y="4" width="17" height="16" rx="1.500"/><path d="M6.800 7.700h10.400"/><rect x="6.800" y="11.200" width="5" height="5.300"/><path d="M15 11.300h2.200M15 16.400h2.200"/>',
  business:
    '<path d="M3.500 20V10.500l5 3.300v-3.300l5 3.300V4h4.200l2.800 16z"/><path d="M7.500 17h2M12.500 17h2"/>',
  science:
    '<path d="M9 3.500h6M10.300 3.500v6L4.900 18a1.600 1.600 0 0 0 1.400 2.500h11.400a1.600 1.600 0 0 0 1.400-2.500l-5.400-8.500v-6"/><path d="M7.600 14.500h8.800"/>',
  x: '<rect x="5.5" y="3.5" width="13" height="17" rx="2"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4"/>'
};
// the Library's views of the word packs (ui/sidebar.js; the Garden and the pack picker follow it, her choice,
// 20 Dec 2026): by life area (the pack's "area", PACK_AREAS in core/languages.js), kind of word (its t) or level (its lv).
// The DNA packs are in none of them: they keep their own block. The view is remembered (S.mView).
const PACK_VIEWS = [
  ['area', 'Life area'],
  ['kind', 'Kind of word'],
  ['level', 'Level']
];
const PACK_KINDS = [
  ['n', 'Nouns'],
  ['v', 'Verbs'],
  ['a', 'Adjectives'],
  ['d', 'Adverbs'],
  ['p', 'Pronouns'],
  ['o', 'Other']
];
const PACK_LEVELS = [
  ['A1', 'Starter'],
  ['A2', 'Everyday'],
  ['B1', 'Confident'],
  ['B2', 'Advanced']
];
const packView = () => (PACK_VIEWS.some(v => v[0] === S.mView) ? S.mView : 'area');
// the folder a pack is in, in a view (C1 and C2 go with Advanced; numbers and linking words are Other)
function packFolderKey(f, v) {
  if (v === 'kind') return 'nvadp'.includes(f.t) ? f.t : 'o';
  if (v === 'level') return ['A1', 'A2', 'B1'].includes(f.lv) ? f.lv : 'B2';
  return f.area;
}
// the order inside the folders (her design, 20 Dec 2026), remembered (S.mSort): progress most learned first or weakest
// first (then by area), or by area or by kind of word (then most learned first). Progress = the pack's level, then how
// full its bar is. A series (Verbs, Verbs 2, Verbs 3) stays together, in order, where its first pack sorts.
const PACK_SORTS = [
  ['down', '↓', 'Progress: most learned first'],
  ['up', '↑', 'Progress: weakest first'],
  ['area', '1', 'Sort by area'],
  ['kind', '2', 'Sort by kind of word']
];
const packSort = () => (PACK_SORTS.some(s => s[0] === S.mSort) ? S.mSort : 'up');
function packProgress(f) {
  const cs = C.filter(c => c.o === f.id),
    w = { need: 0, shaky: 1, getting: 2, solid: 3 },
    fill = cs.length ? cs.reduce((n, c) => n + w[wordLv(c)], 0) / (3 * cs.length) : 0;
  return w[status(f.id)] + 0.99 * fill;
}
function packSorted(fs, by = packSort()) {
  const ix = (list, k) => list.findIndex(x => x[0] === k),
    area = f => ix(PACK_AREAS, f.area),
    kind = f => ix(PACK_KINDS, packFolderKey(f, 'kind')),
    pr = new Map(fs.map(f => [f.id, packProgress(f)])),
    file = f => FAM.indexOf(f),
    cmp = (a, b) =>
      by === 'down'
        ? pr.get(b.id) - pr.get(a.id) || area(a) - area(b)
        : by === 'up'
          ? pr.get(a.id) - pr.get(b.id) || area(a) - area(b)
          : (by === 'kind' ? kind(a) - kind(b) : area(a) - area(b)) || pr.get(b.id) - pr.get(a.id);
  // a series: an id that is another pack's id plus a digit (verb2 after verb); the first pack counts as 1
  const ser = f => {
    const m = /^(.*\D)(\d)$/.exec(f.id);
    return m && FAM.some(x => x.id === m[1]) ? [m[1], +m[2]] : [f.id, 1];
  };
  const blocks = new Map();
  for (const f of fs) {
    const [k] = ser(f);
    if (!blocks.has(k)) blocks.set(k, []);
    blocks.get(k).push(f);
  }
  return [...blocks.values()]
    .map(b => b.sort((x, y) => ser(x)[1] - ser(y)[1]))
    .sort((a, b) => cmp(a[0], b[0]) || file(a[0]) - file(b[0]))
    .flat();
}
// the packs fs in the view's folders, in the view's order, the packs in the order given; empty folders left out
function packFolders(fs, v = packView()) {
  const list = v === 'kind' ? PACK_KINDS : v === 'level' ? PACK_LEVELS : PACK_AREAS;
  return list
    .map(([key, name]) => ({ key, name, fs: fs.filter(f => packFolderKey(f, v) === key) }))
    .filter(x => x.fs.length);
}
const rico = r =>
  `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${RIC[r] || RIC.x}</svg>`;
const segH = (m, k, opts, lab) =>
  `<span class="hl" id="h-${m}-${k}">${lab}</span><span class="hseg" role="group" aria-labelledby="h-${m}-${k}" data-hk="${k}">${opts.map(([v, t]) => `<button type="button" data-hv="${v}" aria-pressed="${hideOf(m, k) === v}">${t}</button>`).join('')}</span>`;
// the options row on a set-up screen, from the game's opts (core/games.js); kept in S.hide[m]
const hideCtl = m => {
  const g = gameOf(m);
  return `<div class="hctl" data-hm="${m}">${(g.opts || []).map(([k, , vs, lab]) => segH(m, k, vs, lab)).join('')}${g.optsNote ? `<p class="hh">${gv(g.optsNote)}</p>` : ''}</div>`;
};
// each game's file adds its own set-up screen: SUI.bet (casino.js), SUI.run (run.js), SUI.trn (sentences.js) …
const SUI = {};
function setup(m) {
  inProg = null;
  RL = null;
  curShift = null;
  const cfg = setupOf(m),
    st = $('#stage'),
    ui = SUI[m](cfg, tdata());
  pickCfg = PICKM.includes(m) ? { m, cfg, ui } : null;
  setCfg = { m, cfg, upd: c => ui.upd(c) };
  look(lookOf(m));
  delete stageEl.dataset.shop; // the Market's shop colour is for a shift only
  stageEl.style.removeProperty('--shopc');
  stageEl.style.removeProperty('--shopt');
  st.innerHTML = `<div class="setup su-${lookOf(m) === 'run-arc' ? 'arcade' : lookOf(m)}${m === 'cards' ? ' su-planner' : ''}">${ui.html}</div>`;
  if (pickCfg)
    st.querySelector('[data-k="t"]').insertAdjacentHTML(
      'afterend',
      '<div class="gparts" id="gparts" data-k="t" hidden></div>'
    );
  st.querySelectorAll('[data-hk]').forEach(
    g =>
      (g.onclick = e => {
        const b = e.target.closest('button[data-hv]');
        if (!b || b.disabled) return;
        S.hide = S.hide || {};
        S.hide[m] = Object.assign({}, S.hide[m], { [g.dataset.hk]: b.dataset.hv });
        // the same setting can have two rows (the Market's Harder sentences: goods shops and ticket office)
        st.querySelectorAll(`[data-hk="${g.dataset.hk}"] button[data-hv]`).forEach(
          x => x.disabled || x.setAttribute('aria-pressed', x.dataset.hv === b.dataset.hv)
        );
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
        if (b.id === 'pselr') return; // stands for the packs picked in the side panel
        if (k === 't' && pickCfg) return pickTopic(b.dataset.v);
        cfg[k] = k === 'n' ? +b.dataset.v : b.dataset.v;
        g.querySelectorAll('button[data-v]').forEach(x => x.setAttribute('aria-pressed', x === b));
        ui.upd(cfg);
        syncMini();
      })
  );
  $('#sgo').onclick = () => {
    const g = gameOf(m);
    S.setup[m] = Object.assign({ t: cfg.t, n: cfg.n }, g.extra ? g.extra(cfg) : {});
    if (PICKM.includes(m)) shareT(cfg.t);
    save();
    // games that start from their set-up choices (the Market, the pet, the witness, Trains, Letter drop)
    if (!g.words) {
      stageEl.style.minHeight = '';
      return window[g.go](cfg);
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
// "Play it now" on an end screen: the packs that have just opened ("pack:group"), while that one round is being made. The
// player's own pick in the left panel stays as it is.
let playNew = null;
function playWith(ids, f) {
  playNew = ids;
  try {
    return f();
  } finally {
    playNew = null;
  }
}
// what starts a round of the same game with packs that have just opened, or null when this game can't choose its packs.
// Casino and Run: only the new ones. Trains and Word Hunt / Three in a row say it themselves (withNew, core/games.js).
function newRound(s, ids) {
  const g = gameOf(s.m);
  if (g.withNew) return g.withNew(s, ids);
  if (!g.words || s.m === 'cards') return null;
  const cfg = { t: ids.join('+'), n: againN(s) };
  if (!newSet(s.m, cfg).n) return null;
  return () => {
    const s2 = newSet(s.m, cfg);
    Object.assign(s2, { sn: s.sn, key: s.key, cfg: s.cfg || {}, solo: true });
    GO[s.m](s2);
  };
}
const againN = s => (s.shift ? setupOf(s.m).n : s.endless ? -1 : s.n);
// every end screen: Play again (the same set and settings, or what was picked in the left panel since), the game's own extra (the replay list, the Study Hall's
// missed cards) when there is one, and Exit (back to this activity's start screen, where a new set is chosen)
function endBtns(s, extra) {
  return `<div class="btns endb"><button class="pri" id="same">Play again</button>${(extra || '').replace(/ class="pri"/g, '')}<button id="endx">Exit</button></div>`;
}
function bindEnd(s) {
  // a first Solid pack earns a pick, offered once the end screen is up (core/progression.js); never after the Study Hall
  if (s.m !== 'cards') progCheck(s);
  if (s.pickAt === undefined) s.pickAt = sharedT(); // the left panel's pick when the round ended
  $('#same').onclick = () => {
    RL = null;
    if (!gameOf(s.m).words) return window[gameOf(s.m).go](s.cfg);
    // another pick in the left panel since, or a round with only a new pack: the panel decides (her rule, 17 Dec 2026)
    const t = sharedT(),
      other = s.solo || t !== s.pickAt;
    if (s.shift && !other) return GO[s.m](shiftSet(s.m, s.q0));
    const s2 = newSet(s.m, { t: other ? t : s.t, n: againN(s) });
    if (!s2.n) return toast('No words in this family yet');
    if (!other) s2.st = s.st;
    if (!s.shift) Object.assign(s2, { sn: s.sn, key: s.key });
    s2.cfg = other ? Object.assign({}, s.cfg, { t }) : s.cfg;
    GO[s.m](s2);
  };
  $('#endx').onclick = () => {
    RL = null;
    stageEl.style.minHeight = '';
    setup(s.m);
  };
}
