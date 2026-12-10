// core/save.js: Saving: the page's database (per person) and this browser (localStorage key "palabritas").

// ---------- saving: the page's database (per person, private), else this browser ----------
const LS = 'palabritas';
// the saved state as one JSON string: every language's progress plus what they share (chips, streak, settings)
function saveData() {
  stash();
  const o = Object.assign({}, S);
  for (const k of PERL) delete o[k];
  return JSON.stringify(o);
}
async function saveNow() {
  clearTimeout(saveT);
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
      if (!packOf(S.lang)) S.lang = 'es';
      unstash(S.lang);
    }
  } catch (e) {}
  for (const k of ['setup', 'bests', 'hs', 'inv', 'stats']) if (!S[k] || typeof S[k] !== 'object') S[k] = {};
  S.colv = 'garden';
}
