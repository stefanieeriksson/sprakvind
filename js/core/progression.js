// core/progression.js: Language pack progression: which word packs are open (per language), picks and what needs what.
//
// Rules (Dec 2026, the owner's design):
// - A language starts with the starter packs (PSTART). The others are locked: they are not in Smart mix, Surprise,
//   the Library (left panel), the Garden or the header counts. Their words still count when another activity uses them.
// - The DNA packs (the small words, "dna" in the pack file) are open from the start too.
// - The first time an unlocked pack is Solid (checked after an activity: its end screen, or leaving a round) earns ONE
//   pick: any locked pack whose prerequisite is unlocked (PREQ: Verbs 2 needs Verbs 1, Verbs 3 needs Verbs 2,
//   Adjectives 2 needs Adjectives, Adverbs 2 needs Adverbs, Adjectives 3 needs Adjectives 2, Adverbs 3 needs Adverbs 2).
//   Losing Solid takes nothing away; getting it back earns nothing.
// - A Market promotion unlocks the packs the new shop uses (shopGroups). A pick already spent on one is not given back.
// - "Enable all language packs" (Settings, S.apk): every pack is open while it is on and progress counts as usual.
//   Unlocked packs still earn picks then, but picks are made with it off. A locked pack that reached Solid under it
//   earns nothing until it is unlocked; then it earns its pick at the next check.
// - The Pet's levels 2–4 and the Witness's Medium and Hard need the packs their words come from (petLvNeed in
//   games/pet.js, wLvNeed in games/witness.js); level 1 / Easy are always open.
// - Saved per language in S.pg (PERL): {v: 1, un: {pack id: 1} unlocked, sol: {pack id: 1} already earned a pick,
//   pk: picks waiting}. A save from before starts with the starter packs plus the packs of the Market shops it had earned.
// - A language with none of the starter packs (a custom language file) has every pack open.
const PSTART = ['cafe', 'num', 'col', 'adj', 'adv', 'gente', 'ani', 'ciudad', 'fruta', 'verb', 'pron'];
const PREQ = { verb2: 'verb', verb3: 'verb2', adj2: 'adj', adv2: 'adv', adj3: 'adj2', adv3: 'adv2' };
const progOn = () => FAM.some(f => PSTART.includes(f.id));
function pg() {
  let g = S.pg;
  if (!g || typeof g !== 'object' || !g.v) {
    g = S.pg = { v: 1, un: {}, sol: {}, pk: 0 };
    for (const id of PSTART) g.un[id] = 1;
    // the Market shops already earned bring their packs, as a promotion would
    try {
      for (const id of mkHave()) for (const o of shopGroups(mkShop(id), new Set())) g.un[o] = 1;
    } catch (e) {}
  }
  g.un = g.un || {};
  for (const f of FAM) if (f.dna) g.un[f.id] = 1; // the DNA packs are always open (her rule, 16 Dec 2026)
  g.sol = g.sol || {};
  g.pk = +g.pk || 0;
  return g;
}
// truly unlocked (what picks and requirements count) vs. open right now (also everything with "Enable all language packs")
const packOwn = id => !progOn() || !!pg().un[id];
const packOpen = id => !!S.apk || packOwn(id);
const openFAM = () => FAM.filter(f => packOpen(f.id));
const openC = () => {
  if (S.apk || !progOn()) return C;
  const u = pg().un;
  return C.filter(c => u[c.o]);
};
// the packs a player can pick now: locked, with their prerequisite (if the language has it) unlocked
const pickable = () =>
  FAM.filter(
    f => !packOwn(f.id) && (!PREQ[f.id] || !FAM.some(x => x.id === PREQ[f.id]) || packOwn(PREQ[f.id]))
  );
const picksWaiting = () => (progOn() && pickable().length ? pg().pk : 0);
// the packs a list of words comes from that are not open now (for the Pet's and the Witness's levels)
function packsMissing(words) {
  const need = new Set();
  for (const w of words) {
    const c = byEs(w);
    if (c && c.o && !packOpen(c.o)) need.add(c.o);
  }
  return [...need];
}
const packNames = ids => ids.map(id => fam(id).en).join(', ');
function unlockPack(id, how) {
  const g = pg();
  if (!id || g.un[id]) return false;
  g.un[id] = 1;
  if (how === 'pick') g.pk = Math.max(0, g.pk - 1);
  if (window.track) window.track('pack_unlocked', { item: id, item_type: how }); // core/analytics.js loads last
  return true;
}
// a Market promotion: the new shop's packs come with it
function promoPacks(shopId) {
  if (!progOn()) return [];
  const got = [];
  try {
    for (const o of shopGroups(mkShop(shopId), new Set())) if (unlockPack(o, 'promotion')) got.push(o);
  } catch (e) {}
  if (got.length) {
    save();
    paint();
  }
  return got;
}
// after an activity: a first Solid in an unlocked pack earns a pick; then offer the picker (with the override off)
let progT = 0;
function progCheck() {
  if (!progOn()) return;
  const g = pg();
  let n = 0;
  for (const f of FAM)
    if (g.un[f.id] && !g.sol[f.id] && status(f.id) === 'solid') {
      g.sol[f.id] = 1;
      g.pk++;
      n++;
    }
  if (n) {
    save();
    paint();
  }
  clearTimeout(progT);
  // the picker opens by itself only when this activity earned a pick; otherwise the Library / Garden row waits
  if (n && !S.apk && picksWaiting() && typeof unlockOffer === 'function')
    progT = setTimeout(unlockOffer, 450);
}
