// games/trains-slots.js: Trains swaps a sentence's slot phrase (`xs`) about half the time, in Translate mode (docs/slots.md).
//
// Her plan (18 Dec 2026): a word's `xs` names the phrase in its example (`d`, both sides) and where the other
// phrases come from: its own list (`o`, a local slot) or its kind's list in languages/<code>/slots.json (`k`, a global
// slot; fetched when a Translate game starts, once per language). The meaning, the carriages, read aloud, the result
// card and "To look at again" follow the swap. Question mode and Voiced only never swap. On Medium, Hard and Expert up
// to half of the extra carriages are words of the slot's other phrases (trExtras in games/trains-tricky.js).
// The preview build shows "swapped: <kind>" on a swapped train's answer (to come out before it goes to main).
const TSL = {}; // language code -> {kind: [[phrase, meaning], ...]}
const tslNeed = () => !TSL[LANG.code];
function tslLoad() {
  const c = LANG.code;
  return window.palLoadSlots(c).then(
    d => (TSL[c] = (d && d.kinds) || {}),
    () => (TSL[c] = {})
  );
}
const tslLow = s => s.toLocaleLowerCase(LANG.code);
// the other phrases the slot can take: its own (local) or its kind's (global), never the one in the sentence
function tslAlts(xs) {
  const L = Array.isArray(xs.o) ? xs.o : (TSL[LANG.code] || {})[xs.k] || [];
  return L.filter(a => Array.isArray(a) && a[0] && a[1] && tslLow(a[0]) !== tslLow(xs.d[0]));
}
// t with phrase b where a stands (found in any case); at the start of the sentence b gets its capital
function tslPut(t, a, b) {
  const i = t.indexOf(a) >= 0 ? t.indexOf(a) : tslLow(t).indexOf(tslLow(a));
  if (i < 0) return null;
  const first = /^[\s¿¡«"“„]*$/.test(t.slice(0, i));
  return t.slice(0, i) + (first ? sntCase(b, true) : b) + t.slice(i + a.length);
}
// a copy of the card with another phrase in its slot (half the time), or the card itself
function tslSwap(c) {
  const xs = c.xs;
  if (!xs || !Array.isArray(xs.d) || !xs.d[0] || !xs.d[1] || Math.random() >= 0.5) return c;
  const alts = tslAlts(xs);
  if (!alts.length) return c;
  const a = alts[Math.floor(Math.random() * alts.length)],
    x0 = tslPut(c.x[0], xs.d[0], a[0]),
    x1 = tslPut(c.x[1], xs.d[1], a[1]);
  if (x0 == null || x1 == null) return c;
  const xa = (c.xa || []).map(t => tslPut(t, xs.d[0], a[0])).filter(Boolean);
  return Object.assign({}, c, { x: [x0, x1], xa, ox: c.x[0], sl: { k: xs.k || 'local', a, alts } });
}
// words of the slot's other phrases, for the extra carriages
const tslWords = c =>
  c && c.sl
    ? trMix(c.sl.alts.filter(a => a !== c.sl.a))
        .slice(0, 3)
        .flatMap(a => sntToks(a[0]))
    : [];
// the preview tag on a swapped train's answer
const tslTag = c => (c && c.sl ? `<span class="sntvoice">swapped: ${esc(c.sl.k)}</span>` : '');
