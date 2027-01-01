// games/market-dna.js: Generic DNA orders (her design, 22 Dec 2026): written once per language with a gap for the thing, filled from the shelf.
// So every goods shop (and the mixed market) has DNA customers, not only the shops with their own DNA orders.
// languages/<code>/voiced/market-dna.json (format sprakvind-voiced-dna/1; recipe "Generic DNA orders", docs/gemini-tasks.md):
// orders in the voices (docs/voices.md) with "t" and "en" holding gaps for one or two things, x and y:
//   {x:1}   one, with its article: "en kaka", "a cake", "una manzana", "einen Apfel" (German: the accusative)
//   {x:pl}  the plural without a number: "kakor", "cakes"
//   {x:2} … {x:6}  that many: "tre kakor", "three cakes"
// and "ask": {"x": 3, "y": 0}: how many of each the customer wants (0: mentioned, not wanted). Plus "dna" (the small
// words that decide it) and "why", as in a shop's own DNA orders. The things come from the shift's shelf (ones the
// generator can phrase; a plural only from things that have one). In a shop with its own DNA orders 35% of the DNA
// customers say a general one (her choice), otherwise all of them do. Test mode: Approve / Drop per order, as always.
const MKD = {}; // language → its general DNA orders
const MKD_RE = /\{([xy]):(1|pl|[2-6])\}/g;
const mkdList = () => vrPick(MKD[LANG.code] || [], 'off');
const mkdNeed = () => !!genLang() && !MKD[LANG.code];
function mkdLoad() {
  const code = LANG.code;
  if (!mkdNeed()) return Promise.resolve();
  return window.palLoadVoiced(code, 'market-dna').then(
    d =>
      (MKD[code] = ((d && d.orders) || [])
        .filter(o => o && o.t && o.en && o.ask)
        .map(o => ({ ...o, lv: 'dna', keep: 1, vt: o.t, vf: 'market-dna' }))),
    () => {
      MKD[code] = [];
      keptMiss(() => delete MKD[code]);
    }
  );
}
// a gap's words: in the language being learnt, and in the translation
function mkdNP(L, c, f) {
  if (f === 'pl') return genNoun(c, L).pl;
  return genNP(L, c, f === '1' ? 1 : +f);
}
function mkdGloss(L, c, f) {
  if (f === 'pl') return genGloss(L, c, 2).replace(/^\S+\s(×\s)?/, ''); // "two cakes" → "cakes"
  return genGloss(L, c, f === '1' ? 1 : +f);
}
// a general DNA order for this shop, its things from the shelf (or the shop's own pick): {o, lines}, as mkOrder gives
function mkdMake(shop, shelf) {
  const L = genLang(),
    all = mkdList();
  if (!L || !all.length) return null;
  const pool = (shelf && shelf.length ? shelf : pickShelf(shop, 'rand')).filter(c => genOk(c));
  const fresh = all.filter(o => !MKV_SEEN.has(o.vt));
  for (const o of mix((fresh.length ? fresh : all).slice())) {
    const gaps = [...o.t.matchAll(MKD_RE)],
      slots = [...new Set(gaps.map(g => g[1]).concat(Object.keys(o.ask)))],
      plural = s => gaps.some(g => g[1] === s && g[2] !== '1') || (+o.ask[s] || 0) > 1;
    const got = {};
    for (const s of slots) {
      const c = mix(pool.filter(c => !Object.values(got).includes(c) && (!plural(s) || genNoun(c, L).pl)))[0];
      if (!c) break;
      got[s] = c;
    }
    if (slots.some(s => !got[s])) continue;
    const fill = (text, f) => text.replace(MKD_RE, (m, s, form) => f(L, got[s], form)),
      items = slots.filter(s => (+o.ask[s] || 0) > 0).map(s => ({ w: got[s].es, q: +o.ask[s] }));
    if (!items.length) continue;
    const od = { ...o, t: fill(o.t, mkdNP), en: fill(o.en, mkdGloss), items };
    return {
      o: od,
      lines: items.map(it => ({ c: itemOf(it.w), q: it.q, col: null, size: null, alts: [] }))
    };
  }
  return null;
}
// a DNA customer: the shop's own order or a general one (35%; always when the shop has none of its own)
const mkdTurn = ownN => mkdList().length > 0 && (!ownN || Math.random() < 0.35);
