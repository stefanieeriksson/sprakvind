// app/start.js: Start: load saved progress, apply the language, first paint, then the account's saved state.

loadLocalPacks();
try {
  const l = localStorage.getItem(LS);
  if (l) load(l);
} catch (e) {}
// the language of the link, or the guess on a first visit (js/boot.js); the link's own ?lang= then leaves the address,
// so a reload doesn't switch back
if (window.PAL_LANG_LINK && window.PAL_LANG_LINK !== S.lang) {
  if (S.wel || Object.keys(S.b).length) stash();
  if (!S.wel) S.lang = window.PAL_LANG_LINK;
  unstash(window.PAL_LANG_LINK);
  save();
} else if (window.PAL_LANG_FIRST && !S.wel) S.lang = window.PAL_LANG_FIRST;
if (window.PAL_LANG_LINK)
  try {
    const u = new URL(location.href);
    u.searchParams.delete('lang');
    history.replaceState(history.state, '', u.pathname + u.search + u.hash);
  } catch (e) {}
applyLang();
mode = lastMode();
const bootMode = mode;
tabs();
paint();
start();
voiceNote();
ovSync();
// a window that becomes phone-sized (or stops being one) updates the tabs; the Market and the Witness close there
PHONE.addEventListener('change', () => {
  if (phoneOff(mode) && !inProg) start();
  else tabs();
  if (mode === 'col' && !inProg) colStart(); // the Garden picks its packs another way on phones
});
if (!S.wel) openWelcome(true);
setTimeout(syncStart); // sync across devices, when this device has a code (core/sync.js; after every script)
(async () => {
  try {
    if (!window.claude || !claude.use) return;
    const db = await claude.use('db'),
      user = await claude.use('user');
    if (!db || !user) return;
    const id = await user.id();
    if (!id) return;
    udb = db;
    uid = id;
    store = db.collection('data/users/' + id).doc(LS);
    const snap = await store.get();
    const d = snap && (snap.data ? snap.data() : snap);
    if (d && d.state) {
      const was = S.lang;
      let st = null;
      try {
        st = JSON.parse(d.state);
      } catch (e) {}
      for (const k of Object.keys((st && st.customs) || {})) S.customs[k] = st.customs[k];
      await fetchPacks();
      load(d.state);
      if (welAuto && S.wel) closeWelcome();
      if (!inProg && !parked && mode === bootMode) mode = lastMode();
      ovSync();
      try {
        await ensureLang(S.lang);
      } catch (e) {}
      if (S.lang !== was || !PACK || PACK !== packOf(S.lang)) applyLang();
      else langUI();
      tabs();
      paint();
      if (!inProg && !parked) start();
    }
  } catch (e) {}
})();
