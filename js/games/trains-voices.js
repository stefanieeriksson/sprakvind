// games/trains-voices.js: Trains with the voiced example sentences (docs/voices.md).
//
// For everyone since 31 Dec 2026 (her call), in Translate: a word that has voiced sentences of the length picked uses one about
// half the time, else its own example (tvoMix). Dropped ones never come. The files (languages/<code>/voiced/<pack>.json;
// languages/meta.json says which packs have one) are fetched with the start screen, once per language and pack.
// Test mode adds, on her plan (18 Dec 2026): who said it above the train and on the answer, with Approve / Drop (either goes
// on to the next train); Skip, which shows the sentence without answering; and Voiced only on the start screen (Off / On / All /
// Unapproved, setup cfg.vo; core/voiced.js). On: only voiced sentences, as many as the size picked, every length (the ones that
// fit come first); All: one game with every one of them; Unapproved: one game with every one not marked yet.
const TVO = {}; // 'sv:feel' -> [{i, w, x, v, lv, id, ok, drop}]
const tvoKey = id => LANG.code + ':' + id;
const tvoOn = cfg => vrMode(cfg) !== 'off';
const tvoPacks = cards => [...new Set(cards.map(c => c.o))];
// a pack without a file is known from meta.json
const tvoHas = id => {
  const m = (window.PAL_META || {})[LANG.code];
  return !m || (m.voiced || []).includes(id);
};
const tvoNeed = cards => tvoPacks(cards).some(id => tvoHas(id) && !TVO[tvoKey(id)]);
function tvoLoad(cards) {
  return Promise.all(
    tvoPacks(cards)
      .filter(id => tvoHas(id) && !TVO[tvoKey(id)])
      .map(id => {
        const k = tvoKey(id);
        return window.palLoadVoiced(LANG.code, id).then(
          d =>
            (TVO[k] = ((d && d.words) || []).flatMap(w =>
              (w.s || [])
                .filter(s => s && Array.isArray(s.x) && s.x[0] && s.x[1])
                .map(s => ({
                  i: w.i,
                  w: w.w,
                  x: s.x,
                  v: s.v || '',
                  lv: s.lv || '',
                  id: s.id,
                  ok: s.ok,
                  drop: s.drop
                }))
            )),
          () => (TVO[k] = [])
        );
      })
  );
}
// the trains: one per voiced sentence, as a copy of its word's card with the voiced sentence as its example; vr is
// the sentence itself (for the label and the review)
function tvoPool(cards, mode) {
  const open = new Set(cards.map(c => c.id)),
    out = [];
  for (const id of tvoPacks(cards)) {
    const own = C.filter(c => c.o === id); // the pack's words in order: a voiced sentence's "i" is its place here
    for (const s of vrPick(TVO[tvoKey(id)] || [], mode)) {
      const c = own[s.i];
      if (!c || c.es !== s.w || !open.has(c.id)) continue;
      out.push(Object.assign({}, c, { x: s.x, xa: [], q: null, vr: s, vf: id }));
    }
  }
  return out;
}
// Translate for everyone: each word's own sentence or, about half the time, a voiced one that fits the length (fits: a test)
function tvoMix(own, fits) {
  const by = new Map();
  for (const c of tvoPool(own, 'mix')) if (fits(c)) by.set(c.id, (by.get(c.id) || []).concat(c));
  return own.map(c => {
    const vs = by.get(c.id);
    return vs && (Math.random() < 0.5 || !fits(c)) ? vs[Math.floor(Math.random() * vs.length)] : c;
  });
}
const tvoRev = c => !!(c && c.vr && S.petTest); // her review of a voiced sentence: Test mode only
// who said it (above the train), with Approve / Drop on the result card; the end screen's list
const tvoTag = c => (c && c.vr ? vrTag(c.vr, c.vf) : '');
const tvoWho = c =>
  tvoRev(c)
    ? ` <small class="sntvoice">${esc(String(c.vr.v).split('@')[0])}${c.vr.lv === 'P' ? ' · harder' : ''}</small>`
    : '';
