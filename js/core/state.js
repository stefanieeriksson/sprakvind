// core/state.js: The saved state S (per language and shared), word boxes, levels and recording answers.

// ---------- state ----------
const DAY = 864e5,
  IV = [0, 0, DAY, 3 * DAY, 7 * DAY, 14 * DAY];
// S, the saved state (see save.js). Never rename these keys: saved progress depends on them.
const fresh = () => ({
  b: {}, // word boxes by card id: {b: box 1–5 (Leitner), d: when it is due again}
  stats: {}, // per-game stats
  chips: 10, // the chip balance (shared by every language since 13 Dec 2026: PSH)
  streak: 0, // days in a row played
  last: '', // the last day played (today() format)
  inv: {}, // old boost inventory: no longer read (boosts were removed)
  setup: {}, // last set-up choice per mode: {t: topic/shop/level, n: size}
  bests: {}, // best Run score (bests.all)
  hs: {}, // Run high-score table (hs.all, top 5)
  kn: {}, // letters known in Pairs (Japanese)
  colv: 'garden', // the garden view: 'garden' (plants) or 'creatures'
  mk: {}, // Market progress
  lang: LANG0(), // the active language code
  L: {}, // per-language parts (PERL below), swapped in and out by stash/unstash
  customs: {}, // language files loaded by the player
  hide: {}, // "listen only" / label choices per mode
  wel: 0, // 1 once the welcome screen has been seen
  plv: 1 // chips, charity, pet and streak are per language (saves without it are moved over once, in load())
});
// per language: word boxes, stats, set-up choices, best runs and high scores, family bonuses. Everything else is shared.
// Since Dec 2026 also today's Casino (cap, charity pick), the charity history and the streak. The chips and the pet with
// its room and wardrobe were per language for a few days; since 13 Dec 2026 they are shared again (PSH below).
// pg: which word packs are unlocked (core/progression.js). ld: the daily Letter drop points (games/letterdrop.js).
// gl: the HP gull (games/gull.js): last visit, stolen words, words won back.
// mv: which word moves between packs this language's progress has had (core/moves.js).
// cl: the chip ledger (chipLedger below). at: when this language was last played (ms), for "newest wins" in sync.
const PERL = [
  'b',
  'stats',
  'setup',
  'bests',
  'hs',
  'perks',
  'mk',
  'trp', // Trains' How tricky? unlocks (games/trains-tricky.js)
  'chips',
  'cas',
  'chr',
  'pet',
  'room',
  'wardrobe',
  'streak',
  'last',
  'pg',
  'ld',
  'dlv', // Delivery's perfect shifts per map (games/delivery.js)
  'mv',
  'gl',
  'cl',
  'fr', // the first round: {c: level, t: when, via: bet / run, need: {situation: 1}} (games/first-round.js, after-round.js)
  'kn', // Pairs' Letters (Japanese): how well each letter is known, 0–4 (games/pairs-letters.js)
  'dy', // the days played, {today(): 1}, the last two weeks (ui/progress.js)
  'at'
];
// the per-language keys that are not objects, with what a language starts with
const PERLDEF = { chips: 10, streak: 0, last: '', pet: null, cas: null, cl: null, at: 0 };
// Shared by every language since 13 Dec 2026 (her choice): one pet with its room and wardrobe, and one chip pot. They
// live in S.L['*'] (PSHK), so sync carries and merges them like a language's parts (same rules, the ledger for chips).
// A save from before: the first unstash takes the active language's pet and chips (the others' copies are dropped).
const PSHK = '*',
  PSH = ['chips', 'cl', 'pet', 'room', 'wardrobe'];
const isLangKey = k => k !== PSHK;
function stash() {
  S.L = S.L && typeof S.L === 'object' ? S.L : {};
  const o = {},
    sh = {},
    old = S.L[PSHK] || {};
  for (const k of PERL) if (S[k] !== undefined) (PSH.includes(k) ? sh : o)[k] = S[k];
  sh.at = Math.max(+old.at || 0, +S.at || 0);
  S.L[S.lang || LANG0()] = o;
  S.L[PSHK] = sh;
}
function unstash(k) {
  const o = (S.L || {})[k] || {},
    sh = (S.L || {})[PSHK];
  for (const k2 of PERL) {
    const v = sh && PSH.includes(k2) ? sh[k2] : o[k2];
    if (k2 in PERLDEF) S[k2] = v !== undefined && v !== null ? v : PERLDEF[k2];
    else S[k2] = v && typeof v === 'object' ? v : {};
  }
  S.lang = k;
  stash();
}
let S = fresh(); // everything that is saved; see fresh() above
// ---------- the chip ledger (Dec 2026, for sync across devices, js/core/sync.js) ----------
// Per language, S.cl = {b: chips from before the ledger, d: {device id: [earned, spent]}}. The balance is always
// b + everything earned − everything spent, on every device. Both totals only grow, so sync keeps each device's higher
// totals: a purchase on one device is never undone by another device's older, higher balance. Games change chips only
// with earn(n) / spend(n). A direct change to S.chips (tests) moves b, so the balance and the ledger always agree.
const DEV = (() => {
  try {
    let d = localStorage.getItem('sprakvind-device');
    if (!d) {
      d = (
        crypto.randomUUID
          ? crypto.randomUUID()
          : Math.random().toString(36).slice(2) + Date.now().toString(36)
      )
        .replace(/-/g, '')
        .slice(0, 12);
      localStorage.setItem('sprakvind-device', d);
    }
    return d;
  } catch (e) {
    return 'nostore';
  }
})();
const clSum = l =>
  Object.values(l.d || {}).reduce((n, x) => n + (+(x && x[0]) || 0) - (+(x && x[1]) || 0), +l.b || 0);
// a language's ledger (o: S or a part of S.L), made from its balance the first time; returns it
function chipLedger(o) {
  if (!o.cl || typeof o.cl !== 'object' || !o.cl.d || typeof o.cl.d !== 'object')
    o.cl = { b: +o.chips || 0, d: {} };
  const ch = o.chips === undefined || o.chips === null ? PERLDEF.chips : +o.chips || 0,
    off = ch - clSum(o.cl);
  if (off) o.cl.b = (+o.cl.b || 0) + off;
  return o.cl;
}
function earn(n) {
  n = Math.round(+n || 0);
  if (!n) return;
  const l = chipLedger(S),
    x = (l.d[DEV] = Array.isArray(l.d[DEV]) ? l.d[DEV] : [0, 0]);
  if (n > 0) x[0] += n;
  else x[1] -= n;
  S.chips = clSum(l);
  S.at = Date.now();
}
const spend = n => earn(-n);
let sound = true, // beeps on/off (on by default; js/app/wiring.js reads palSound)
  store = null,
  saveT = null;
const $ = s => document.querySelector(s);
const esc = t =>
  String(t).replace(
    /[&<>"']/g,
    m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]
  );
const allO = () => FAM,
  allC = () => C;
const fam = id => FAM.find(f => f.id === id) || { id: '', en: '', es: '', hue: 20 };
// a pick is a whole pack ("dptm") or one group of words inside it ("dptm:often"); see docs/dna.md
const tPack = id => String(id).split(':')[0];
const partOf = id => {
  const [p, g] = String(id).split(':');
  return (g && (fam(p).parts || []).find(x => x.id === g)) || null;
};
// is a word in one of these picks?
const inT = ids => {
  const s = new Set(ids);
  return c => s.has(c.o) || (!!c.grp && s.has(c.o + ':' + c.grp));
};
const cardBy = id => C.find(c => c.id === id);
const byEs = es => C.find(c => c.es === es);
const box = id => S.b[id] || { b: 1, d: 0 };
const today = () => {
  const d = new Date();
  return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
};
// A word's box (her rules, 16 Dec 2026): a right answer goes up one box (a new word: to box 2), a wrong one down one and the
// word is due at once. Box 2 = right once, 3 = twice, 4 and 5 = three times or more. Box 1 = never right, or lost again.
// A pack's level, by the share of its words: Solid = 65% in box 4 or higher, so words that are Solid themselves (30 Dec 2026;
// it was 75% in box 3, which came too early); Getting there = 50% in box 2 or higher and 15%
// (of all the words) in box 3 or higher; Emerging ('shaky' in the code) = 15% in box 2 or higher. Time lowers nothing.
const SOLID = 0.65;
function status(oid) {
  const cs = C.filter(inT([oid])); // a pack, or a group inside one
  if (!cs.length) return 'need';
  const from = b => cs.filter(c => box(c.id).b >= b).length / cs.length,
    up = from(2),
    hi = from(3);
  if (from(4) >= SOLID) return 'solid';
  if (up >= 0.5 && hi >= 0.15) return 'getting';
  return up >= 0.15 ? 'shaky' : 'need';
}
// a word's own level, which is also its plant's (or creature's) stage: none yet (box 1), sprout, young, in flower
const wordLv = c => ['need', 'need', 'shaky', 'getting', 'solid', 'solid'][box(c.id).b] || 'need';
const wilt = c => {
  const x = S.b[c.id];
  return !!x && x.d <= Date.now();
};
const watered = c => {
  const x = S.b[c.id];
  return !!x && x.t && Date.now() - x.t < 10 * 60e3 && x.d > Date.now();
};
function due(c) {
  const x = S.b[c.id];
  return !x || x.d <= Date.now();
}
// what the player sees as "to review" (her rule, 13 Dec 2026): a word right at least 3 times (box 4+) whose review date
// has passed. Words in a lower box never count. due() above still decides what the Study Hall picks.
function toReview(c) {
  const x = S.b[c.id];
  return !!x && x.b >= 4 && x.d <= Date.now();
}
function rank() {
  const w = { need: 0, shaky: 1, getting: 2, solid: 3 };
  return openFAM().sort((a, b) => w[status(a.id)] - w[status(b.id)] || b.ex - a.ex);
}
// every word in a family in flower: its small bonus is on for good
const perkOn = fid => {
  const cs = C.filter(c => c.o === fid);
  return cs.length > 0 && cs.every(c => box(c.id).b >= 4);
};
// the days played are kept for two weeks (the progress panel's week)
// S.dy: the days played (the last 14), each with its number of answers (1 before 22 Dec 2026)
function dayNote(t) {
  const d = Object.assign({}, S.dy, { [t]: 1 }),
    old = Object.keys(d).slice(0, -14);
  old.forEach(k => delete d[k]);
  S.dy = d;
}
// top: the highest box this answer can give (Pairs: Getting there); a word that is higher already stays as it is
function record(c, ok, top = 5) {
  const x = box(c.id);
  const b = ok ? Math.min(top, x.b + 1) : Math.max(1, x.b - 1);
  if (!ok || x.b <= top) S.b[c.id] = { b, d: Date.now() + (ok ? IV[b] : 0), t: Date.now() };
  S.at = Date.now();
  const st = S.stats[c.o] || (S.stats[c.o] = { r: 0, w: 0 });
  ok ? st.r++ : st.w++;
  const t = today();
  if (S.last !== t) {
    const y = new Date(Date.now() - DAY);
    const ys = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
    if (!S.last || S.last === ys) S.streak = S.last ? S.streak + 1 : 1;
    else S.streak = 1;
    S.last = t;
    dayNote(t);
  } else if (S.dy && S.dy[t]) S.dy[t]++; // answers a day (from 22 Dec 2026), for the progress panel's week
  beep(ok);
  // no pop-ups mid-game when a word or pack goes up a level (removed Dec 2026): a new Solid pack shows after the
  // activity, with its pick (core/progression.js)
  if (perkOn(c.o) && !(S.perks || {})[c.o]) {
    S.perks = S.perks || {};
    S.perks[c.o] = 1;
  }
  paint();
  save();
}
const mix = a => a.sort(() => Math.random() - 0.5),
  uniq = a => [...new Set(a)];
