// core/progression.js: Language pack progression: which word packs are open (per language), picks and what needs what.
//
// Rules (Dec 2026, the owner's design):
// - A language with DNA packs (her design, 17 Dec 2026) starts with Café, Numbers and the first groups of each DNA pack
//   (a language without them: the 11 packs in PSTART). What is locked is not in Smart mix, Surprise, the Library (left
//   panel), the Garden or the header counts. Its words still count when another activity uses them; the Library then shows
//   it in grey ("In play").
// - The small words open group by group: in each DNA pack the groups stand in the order they open ("parts" in the pack
//   file), and a group opens the next one the first time it is Solid. "with": opens together with the one before it; groups
//   that open together must all be Solid before the next one opens. What comes next is not shown.
//   Every DNA group Solid once: ONE pick. DNA gives no other picks, and neither picks nor the Market open DNA groups.
// - The first time an unlocked pack is Solid (checked after an activity: its end screen, or leaving a round) earns ONE
//   pick: any locked pack whose prerequisite is unlocked (PREQ: in a numbered series, Verbs 1–9, Adjectives 1–8 and
//   Adverbs 1–8, each pack needs the one before it). The topic verb packs need Verbs 1 Solid once, never a later one
//   (PSOL: Verbs (Health), (Money), (Discussion), (Society), (Travel & outdoors), her rule, 20 Dec 2026; (Kitchen),
//   (Daily routine), (Relationships), (Media & tech), (Free time), (Work), 31 Dec 2026).
//   The Study Hall never opens anything, not on its end screen and not when it is left (her rule, 17 Dec 2026): its words
//   count, so a group or pack that got Solid there opens the next one at the end of the next other activity.
//   Losing Solid takes nothing away; getting it back earns nothing.
// - A Market promotion unlocks the packs the new shop uses (shopGroups). A pick already spent on one is not given back.
// - "Enable all language packs" (Settings, S.apk): every pack is open while it is on and progress counts as usual.
//   Unlocked packs still earn picks then, but picks are made with it off. A locked pack that reached Solid under it
//   earns nothing until it is unlocked; then it earns its pick at the next check.
// - The Pet's levels 2–4 and the Witness's Medium and Hard need the packs their words come from (petLvNeed in games/pet.js,
//   wLvNeed in games/witness.js). The Pet's level 1 is always open; the Witness opens (Easy) with People, Colours and
//   Adjectives.
// - Saved per language in S.pg (PERL): {v, un: {pack or "pack:group": 1} unlocked, sol: {the same: 1} was Solid once
//   (a pack: earned its pick; "dna": all the small words), pk: picks waiting}. v 2 = the DNA start: an older save starts
//   over with it and keeps its word progress, so groups that are Solid already open the next ones at once.
// - A language with none of the starter packs (a custom language file) has every pack open.
const PSTART = ['cafe', 'num', 'col', 'adj', 'adv', 'gente', 'ani', 'ciudad', 'fruta', 'verb', 'pron'];
const PSTART_DNA = ['cafe', 'num'];
const PREQ = {
  verb2: 'verb',
  verb3: 'verb2',
  verb4: 'verb3',
  verb5: 'verb4',
  verb6: 'verb5',
  verb7: 'verb6',
  verb8: 'verb7',
  verb9: 'verb8',
  adj2: 'adj',
  adv2: 'adv',
  adj3: 'adj2',
  adv3: 'adv2',
  adj4: 'adj3',
  adj5: 'adj4',
  adj6: 'adj5',
  adj7: 'adj6',
  adj8: 'adj7',
  adv4: 'adv3',
  adv5: 'adv4',
  adv6: 'adv5',
  adv7: 'adv6',
  adv8: 'adv7'
};
// packs that can only be picked once another pack has been Solid (its first Solid counts; losing it takes nothing)
const PSOL = {
  vhealth: 'verb',
  vmoney: 'verb',
  vtalk: 'verb',
  vsoc: 'verb',
  vtravel: 'verb',
  vcook: 'verb',
  vroutine: 'verb',
  vrelat: 'verb',
  vtech: 'verb',
  vfree: 'verb',
  vwork: 'verb'
};
const psolOk = id => !PSOL[id] || !FAM.some(x => x.id === PSOL[id]) || !!pg().sol[PSOL[id]];
const progOn = () => FAM.some(f => PSTART.includes(f.id));
const dnaFams = () => FAM.filter(f => f.dna && f.parts.length);
// the groups of a DNA pack in steps: [[the first ones], [the next], …]
const dnaSteps = f =>
  f.parts.reduce((out, x) => {
    if (out.length && x.with) out[out.length - 1].push(x);
    else out.push([x]);
    return out;
  }, []);
// opens every group whose turn it is; returns the new ones ("pack:group")
function dnaGrow(g) {
  const got = [];
  for (const f of dnaFams()) {
    let go = true;
    for (const st of dnaSteps(f)) {
      if (!go) break;
      for (const x of st) {
        const id = f.id + ':' + x.id;
        if (!g.un[id]) {
          g.un[id] = 1;
          got.push(id);
        }
        if (!g.sol[id] && status(id) === 'solid') g.sol[id] = 1;
      }
      go = st.every(x => g.sol[f.id + ':' + x.id]);
    }
  }
  return got;
}
function pg() {
  let g = S.pg;
  const dna = dnaFams();
  if (dna.length && !(g && g.v >= 2)) {
    g = S.pg = { v: 2, un: {}, sol: {}, pk: 0 };
    for (const id of PSTART_DNA) g.un[id] = 1;
    dnaGrow(g);
  } else if (!g || typeof g !== 'object' || !g.v) {
    g = S.pg = { v: 1, un: {}, sol: {}, pk: 0 };
    for (const id of PSTART) g.un[id] = 1;
    // the Market shops already earned bring their packs, as a promotion would
    try {
      for (const id of mkHave())
        for (const o of shopGroups(mkShop(id), new Set())) if (!o.includes(':')) g.un[o] = 1;
    } catch (e) {}
  }
  g.un = g.un || {};
  // a DNA pack itself is always there, with its first groups; the others open one by one
  for (const f of dna) {
    g.un[f.id] = 1;
    for (const x of dnaSteps(f)[0]) g.un[f.id + ':' + x.id] = 1;
  }
  g.sol = g.sol || {};
  g.pk = +g.pk || 0;
  return g;
}
// truly unlocked (what picks and requirements count) vs. open right now (also everything with "Enable all language packs")
// id: a pack, or a group in one ("dptm:often")
const packOwn = id => {
  if (!progOn()) return true;
  const u = pg().un,
    p = tPack(id);
  return !!u[p] && (id === p || !fam(p).dna || !!u[id]);
};
const packOpen = id => !!S.apk || packOwn(id);
const openParts = f => f.parts.filter(x => packOpen(f.id + ':' + x.id));
const openFAM = () => FAM.filter(f => packOpen(f.id));
const openC = () => {
  if (S.apk || !progOn()) return C;
  return C.filter(cardOpen());
};
// is a word open? (make the test once, then use it on many words)
function cardOpen() {
  if (S.apk || !progOn()) return () => true;
  const u = pg().un,
    dna = new Set(dnaFams().map(f => f.id));
  return c => !!u[c.o] && (!c.grp || !dna.has(c.o) || !!u[c.o + ':' + c.grp]);
}
// the open words in these picks (packs or groups)
const openIn = ids => {
  const t = inT(ids),
    o = cardOpen();
  return C.filter(c => t(c) && o(c));
};
// why a pack or group in the Library is grey, and what opens it
function lockWhy(id) {
  const p = partOf(id);
  if (p) {
    const st = dnaSteps(fam(tPack(id))),
      i = st.findIndex(s => s.includes(p)),
      w = (st[i - 1] || []).map(x => x.en);
    return w.length ? `${p.en}: opens when ${w.join(' + ')} ${w.length > 1 ? 'are' : 'is'} Solid` : p.en;
  }
  const f = fam(id),
    q = PREQ[id];
  if (!psolOk(id)) return `${f.en}: you can pick it once ${fam(PSOL[id]).en} is Solid`;
  return q && FAM.some(x => x.id === q) && !packOwn(q)
    ? `${f.en}: you can pick it after ${fam(q).en}`
    : `${f.en}: you can pick it when one of your packs turns Solid`;
}
// the packs a player can pick now: locked, with their prerequisite (if the language has it) unlocked
const pickable = () =>
  FAM.filter(
    f =>
      !packOwn(f.id) &&
      (!PREQ[f.id] || !FAM.some(x => x.id === PREQ[f.id]) || packOwn(PREQ[f.id])) &&
      psolOk(f.id)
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
    for (const o of shopGroups(mkShop(shopId), new Set()))
      if (!o.includes(':') && unlockPack(o, 'promotion')) got.push(o);
  } catch (e) {}
  if (got.length) {
    save();
    paint();
  }
  return got;
}
// word packs that have just opened, told at the top of the end screen, where every unlock goes (as "Employee of the month"
// in the Market), or in a toast when a round was left. s: the round that ended
function dnaTell(ids, s) {
  const names = ids.map(id => partOf(id).en).join(', '),
    one = ids.length === 1,
    title = (one ? 'New word pack: ' : 'New word packs: ') + names;
  if (!s || !stageEl || !stageEl.querySelector('.endb')) return toast(title);
  const ws = ids.map(id => C.filter(inT([id]))),
    some = ws.flatMap(cs => cs.slice(0, one ? 6 : 3).map(c => c.es)),
    n = ws.reduce((k, cs) => k + cs.length, 0),
    go = newRound(s, ids),
    d = document.createElement('div');
  d.className = 'mkpromo newpk';
  d.setAttribute('role', 'status');
  d.innerHTML = `<span class="mkpst" aria-hidden="true">${rico(fam(tPack(ids[0])).ic)}</span><div><b>${esc(title)}</b><span><span>${pl(n, 'word')}:</span> <i lang="${LANG.code}">${esc(some.join(', '))}${some.length < n ? ' …' : ''}</i></span></div>${go ? `<button type="button">${one ? 'Play it now' : 'Play them now'}</button>` : ''}`;
  if (go)
    d.querySelector('button').onclick = () => {
      RL = null;
      go();
    };
  const up = stageEl.querySelector('.mkpromo, .seup'); // a promotion or a new Trains level stays first
  if (up) up.after(d);
  else stageEl.prepend(d);
}
// after an activity: new groups of small words; a first Solid in an unlocked pack earns a pick, and so does the last DNA
// group; then offer the picker (with the override off)
let progT = 0;
function progCheck(s) {
  if (!progOn()) return;
  const g = pg();
  let n = 0;
  const sol = Object.keys(g.sol).length,
    got = dnaGrow(g),
    dna = dnaFams();
  if (dna.length && !g.sol.dna && dna.every(f => f.parts.every(x => g.sol[f.id + ':' + x.id]))) {
    g.sol.dna = 1;
    g.pk++;
    n++;
  }
  for (const f of FAM)
    if (!f.dna && g.un[f.id] && !g.sol[f.id] && status(f.id) === 'solid') {
      g.sol[f.id] = 1;
      g.pk++;
      n++;
    }
  if (n || got.length || Object.keys(g.sol).length > sol) {
    save();
    paint();
  }
  if (got.length && !S.apk) dnaTell(got, s);
  clearTimeout(progT);
  // the picker opens by itself only when this activity earned a pick; otherwise the Library / Garden row waits
  if (n && !S.apk && picksWaiting() && typeof unlockOffer === 'function')
    progT = setTimeout(unlockOffer, 450);
}
