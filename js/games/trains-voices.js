// games/trains-voices.js: Trains with the voiced example sentences (Test mode; docs/voices.md).
//
// Her plan (18 Dec 2026): with Test mode on, the start screen has Voiced only (Off / On / All / Unapproved, setup
// cfg.vo; core/voiced.js). On: the trains are voiced sentences (languages/<code>/voiced/<pack>.json) of the packs you
// play (the Library pick, or every open pack), as many as the size picked; All: one game with every one of them;
// Unapproved: one game with every one not marked yet. Dropped ones never come. They play like Translate (How tricky?
// works, word progress counts the same), every length up to 12 words (the ones that fit the length picked come first). Who said it
// shows above the train and on the answer, with Approve / Drop (either goes on to the next train); Skip (in the button
// row) shows the sentence without answering. The files are fetched when such a game starts, once per
// language and pack (a pack without one is remembered as empty).
const TVO = {}; // 'sv:feel' -> [{i, w, x, v, lv, id, ok, drop}]
const tvoKey = id => LANG.code + ':' + id;
const tvoOn = cfg => vrMode(cfg) !== 'off';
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
// who said it (above the train), with Approve / Drop on the result card; the end screen's list
const tvoTag = c => (c && c.vr ? vrTag(c.vr, c.vf) : '');
const tvoWho = c =>
  c && c.vr
    ? ` <small class="sntvoice">${esc(String(c.vr.v).split('@')[0])}${c.vr.lv === 'P' ? ' · harder' : ''}</small>`
    : '';
