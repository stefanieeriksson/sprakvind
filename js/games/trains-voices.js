// games/trains-voices.js: Trains' Voices mode (Test mode): rebuild the voiced example sentences (docs/voices.md).
//
// Her plan (18 Dec 2026): a third mode next to Translate and Question, only with Test mode on. The trains are the
// voiced sentences (languages/<code>/voiced/<pack>.json, recipe "Voiced sentences") of the packs you play (the Library
// pick, or every open pack); sentences marked "drop" are left out. They play like Translate (How tricky? works, word
// progress counts the same), every length up to 12 words (the length choice doesn't apply), and the result card and the
// end screen say who said it. The files are fetched when a Voices game starts, once per language and pack (a pack
// without one is remembered as empty).
const TVO = {}; // 'sv:feel' -> [{i, w, x, v, lv}]
const tvoKey = id => LANG.code + ':' + id;
const tvoOn = cfg => !!S.petTest && !!cfg && cfg.md === 'v';
const tvoPacks = cards => [...new Set(cards.map(c => c.o))];
const tvoNeed = cards => tvoPacks(cards).some(id => !TVO[tvoKey(id)]);
function tvoLoad(cards) {
  return Promise.all(
    tvoPacks(cards)
      .filter(id => !TVO[tvoKey(id)])
      .map(id => {
        const k = tvoKey(id);
        return window.palLoadVoiced(LANG.code, id).then(
          d =>
            (TVO[k] = ((d && d.words) || []).flatMap(w =>
              (w.s || [])
                .filter(s => s && !s.drop && Array.isArray(s.x) && s.x[0] && s.x[1])
                .map(s => ({ i: w.i, w: w.w, x: s.x, v: s.v || '', lv: s.lv || '' }))
            )),
          () => (TVO[k] = [])
        );
      })
  );
}
// the trains: one per voiced sentence, as a copy of its word's card with the voiced sentence as its example
function tvoPool(cards) {
  const open = new Set(cards.map(c => c.id)),
    out = [];
  for (const id of tvoPacks(cards)) {
    const own = C.filter(c => c.o === id); // the pack's words in order: a voiced sentence's "i" is its place here
    for (const s of TVO[tvoKey(id)] || []) {
      const c = own[s.i];
      if (!c || c.es !== s.w || !open.has(c.id)) continue;
      out.push(Object.assign({}, c, { x: s.x, xa: [], q: null, vv: s.v, vlv: s.lv }));
    }
  }
  return out;
}
// who said it, for the result card and the end screen
const tvoTag = c =>
  c && c.vv
    ? ` <small class="sntvoice">${esc(String(c.vv).split('@')[0])}${c.vlv === 'P' ? ' · harder' : ''}</small>`
    : '';
