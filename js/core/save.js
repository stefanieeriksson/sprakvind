// core/save.js: Saving: the page's database (per person) and this browser (localStorage key "palabritas"; per product).

// ---------- saving: the page's database (per person, private), else this browser ----------
const LS = (window.PAL_PRODUCT && window.PAL_PRODUCT.storageKey) || 'palabritas'; // per product (startgrind: palabritas)
// the saved state as one JSON string: every language's progress plus what they share (chips, streak, settings)
function saveData() {
  stash();
  const o = Object.assign({}, S);
  for (const k of PERL) delete o[k];
  return JSON.stringify(o);
}
async function saveNow() {
  clearTimeout(saveT);
  syTouch(); // "last played" moves when this language's progress changed (core/sync.js)
  const data = saveData();
  try {
    localStorage.setItem(LS, data);
  } catch (e) {}
  if (store)
    try {
      await store.set({ state: data, saved: new Date().toISOString() });
    } catch (e) {}
}
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(saveNow, 600);
}
function load(json) {
  try {
    const v = JSON.parse(json);
    if (v && (v.b || v.L)) {
      S = Object.assign(fresh(), v);
      if (!('wel' in v)) S.wel = 1; // saves from before the welcome screen: already seen

      if (!v.L) {
        S.L = {};
        S.lang = 'es';
        stash();
      } // a save from before language files: it was all Spanish
      for (const k of ['inv', 'customs', 'hide']) if (!S[k] || typeof S[k] !== 'object') S[k] = {};
      // Dec 2026: Trains' options moved from S.hide.snt to S.hide.trn (its mode id)
      if (S.hide.snt) {
        S.hide.trn = Object.assign({}, S.hide.snt, S.hide.trn);
        delete S.hide.snt;
      }
      if (!packOf(S.lang)) S.lang = LANG0();
      // Dec 2026: chips, charity, the pet and the streak became per language; the language active then keeps them
      // (the other languages start fresh), quietly, once
      if (!v.plv) {
        const o = (S.L[S.lang] = S.L[S.lang] || {});
        for (const k of ['chips', 'cas', 'chr', 'pet', 'room', 'wardrobe', 'streak', 'last'])
          if (v[k] !== undefined && o[k] === undefined) o[k] = v[k];
        S.plv = 1;
      }
      unstash(S.lang);
    }
  } catch (e) {}
  for (const k of ['setup', 'bests', 'hs', 'inv', 'stats']) if (!S[k] || typeof S[k] !== 'object') S[k] = {};
  S.colv = 'garden';
}
