// games/garden.js: The garden (collection): one bed per family, a plant per word, filters, one word up close.

// ---------- the collection: the page's progress overview ----------
// Garden: each family is a bed; each word a plant: seed → sprout → young plant → in flower. A plant wilts when its word is due.
// Creatures: each word a creature: egg → hatchling → youngster → fully grown. A creature falls asleep when its word is due.
// Only what you have collected is here (her rules, 16 Dec 2026): a word gets its plant when it is right once (box 2), and a
// pack shows when it has at least one plant. In a bed the best words come first; the beds are sorted by GD_SORTS. On laptops and tablets the left panel steers it: the packs picked there (the same pick as the games') and the
// status chips above its list; nothing picked = every pack you have started. Phones have no panel: there the garden has
// its own row of pack levels.
// filters on the garden strip (this visit only): stages are OR-ed, 'due for review' is AND-ed with them; pk: the pack levels
const GF = { st: new Set(), due: false, shut: {}, pk: new Set(), was: '' };
const gfOn = () => GF.st.size > 0 || GF.due;
const gfm = c => (!GF.st.size || GF.st.has(wordLv(c))) && (!GF.due || wilt(c));
const openBeds = () => {
  S.open = S.open && typeof S.open === 'object' ? S.open : {};
  return S.open;
};
const gdPick = () => (PHONE.matches ? [] : tIds(sharedT())); // the packs and groups picked in the left panel
const gdLevels = () => (PHONE.matches ? GF.pk : miniSt);
const gdLvName = st => (st === 'need' ? 'Just started' : STN[st]); // a pack in the garden has always been started
// the words a bed is about (the whole pack, or the groups picked in it), and the ones that have been started
const gdWords = f => {
  const ids = gdPick().filter(x => tPack(x) === f.id);
  return openIn(ids.length ? ids : [f.id]);
};
const gdStarted = f =>
  gdWords(f)
    .filter(c => wordLv(c) !== 'need')
    .sort((a, b) => box(b.id).b - box(a.id).b || wilt(a) - wilt(b)); // then the pack's own order
// the order of the beds (this device remembers it): recent = the pack you last answered a word of, right or wrong, in any
// game; progress = the highest level first, then how far its words are; library = as in the left panel
const GD_SORTS = [
  ['recent', 'Recent'],
  ['progress', 'Progress'],
  ['library', 'Library order']
];
const GD_SORT_KEY = 'sprakvind-garden-sort';
let gdSortPick = null;
function gdSort() {
  if (gdSortPick === null)
    try {
      gdSortPick = localStorage.getItem(GD_SORT_KEY) || '';
    } catch (e) {
      gdSortPick = '';
    }
  return (GD_SORTS.find(x => x[0] === gdSortPick) || GD_SORTS[0])[0];
}
function gdSorted(fs) {
  const by = gdSort();
  let val;
  if (by === 'library') {
    const ids = rank().map(f => f.id);
    val = f => (f.dna ? 1e3 - FAM.findIndex(x => x.id === f.id) : -ids.indexOf(f.id));
  } else if (by === 'progress')
    val = f => {
      const ws = gdWords(f),
        lv = ['need', 'shaky', 'getting', 'solid'].indexOf(status(f.id));
      return lv + ws.reduce((n, c) => n + box(c.id).b - 1, 0) / (4 * ws.length + 1);
    };
  else val = f => Math.max(...gdWords(f).map(c => (S.b[c.id] && S.b[c.id].t) || 0));
  return fs
    .map(f => [val(f), f])
    .sort((a, b) => b[0] - a[0])
    .map(x => x[1]);
}
// the beds; sorted as in the Library, they sit under the Library's folders, DNA first (her choice, 20 Dec 2026)
function gdBeds(fs) {
  if (gdSort() !== 'library') return fs.map(bedHTML).join('');
  const d = fs.filter(f => f.dna),
    hd = t => `<h4 class="bedh">${esc(t)}</h4>`;
  return (
    (d.length ? hd('DNA') + d.map(bedHTML).join('') : '') +
    packFolders(fs.filter(f => !f.dna))
      .map(g => hd(g.name) + g.fs.map(bedHTML).join(''))
      .join('')
  );
}
// the packs in the garden; every = without the level filter
function gdFams(every) {
  const ids = gdPick(),
    lv = gdLevels();
  return openFAM().filter(
    f =>
      (!ids.length || ids.some(x => tPack(x) === f.id)) &&
      (every || !lv.size || lv.has(status(f.id))) &&
      gdStarted(f).length
  );
}
function colStart() {
  inProg = null;
  look(lookOf('col'));
  const st = $('#stage'),
    cr = S.colv === 'creatures',
    K = cr ? 'creatures' : 'garden',
    ids = gdPick(),
    lv = gdLevels(),
    fs = gdSorted(gdFams()),
    ws = fs.flatMap(gdStarted),
    any = openC().some(c => wordLv(c) !== 'need');
  // another pick in the left panel: its beds open again
  const sig = ids.join('+') + '|' + [...lv].join();
  if (sig !== GF.was) GF.shut = {};
  GF.was = sig;
  if (fs.length && !fs.some(f => openBeds()[f.id])) openBeds()[fs[0].id] = 1;
  const cnt = { shaky: 0, getting: 0, solid: 0 };
  ws.forEach(c => cnt[wordLv(c)]++);
  const tired = ws.filter(wilt).length,
    ex = C.find(c => c.o === 'fruta') || C[0];
  const leg = ['shaky', 'getting', 'solid']
    .map(
      l =>
        `<button type="button" class="lg" data-gf="${l}" aria-pressed="${GF.st.has(l)}" title="Show only: ${STAGE[K][l]}"><svg viewBox="0 0 60 70" aria-hidden="true">${cr ? critArt(ex, l, false, false) : plantArt(ex, l, false)}</svg><b>${cnt[l]}</b><small>${STAGE[K][l]}</small></button>`
    )
    .join('');
  const styles = cr
      ? ''
      : `<div class="gart" role="group" aria-label="The look of the plants">${PLANT_STYLES.map(([v, n]) => `<button type="button" data-gart="${v}" aria-pressed="${v === plantStyle()}">${n}</button>`).join('')}</div>`,
    all = gdFams(true),
    packs = PHONE.matches
      ? `<div class="gpk" role="group" aria-label="Show packs by level"><span>Packs</span>${['need', 'shaky', 'getting', 'solid'].map(l => `<button type="button" data-gpk="${l}" aria-pressed="${GF.pk.has(l)}">${gdLvName(l)} <b>${all.filter(f => status(f.id) === l).length}</b></button>`).join('')}</div>`
      : '',
    names = ids.map(oName),
    pick = ids.length
      ? `<p class="gpick">Your pick in the Library: <b>${esc(names.slice(0, 4).join(', '))}${names.length > 4 ? ` + ${names.length - 4}` : ''}</b> <button type="button" class="linkb" data-gall>Show all my plants</button></p>`
      : '';
  const body = !any
    ? '<div class="gempty"><p><b>Nothing is growing here yet.</b> Every word you get correct gets a plant.</p><button type="button" class="pri" data-ggo>Go to the Study Hall</button></div>'
    : packs +
      pick +
      (fs.length
        ? `<div class="csum" role="group" aria-label="Filter the ${cr ? 'collection' : 'garden'}: pick one or more stages, and/or due for review">${leg}<button type="button" class="ltired" data-gfd aria-pressed="${GF.due}" title="Show only words due for review"><b>${tired}</b> ${cr ? 'asleep: due for review' : 'wilting: due for review'}</button><button type="button" class="gfall"${gfOn() ? '' : ' hidden'}>Show all</button></div>` +
          (fs.length > 1
            ? `<div class="gsort"><span>Sort</span><div class="gart" role="group" aria-label="Sort the packs">${GD_SORTS.map(([v, n]) => `<button type="button" data-gsort="${v}" aria-pressed="${v === gdSort()}">${n}</button>`).join('')}</div></div>`
            : '') +
          `<p class="gfnone"${gfOn() && !ws.some(gfm) ? '' : ' hidden'}>No plants match these filters. <button type="button" class="linkb gfall">Show all</button></p>`
        : `<p class="gfnone">${ids.length && !all.length ? 'Nothing is growing in the packs you picked yet.' : 'No packs match. Pick another status or show all.'}${ids.length ? '' : ' <button type="button" class="linkb" data-gall>Show all my plants</button>'}</p>`) +
      `<div class="beds">${gdBeds(fs)}</div>`;
  st.innerHTML =
    `<div class="colw">${unlockRowHTML()}<div class="colh"><div><h3 lang="${LANG.code}">${esc(cr ? UIX.creatures : UIX.garden)}</h3><p>${cr ? 'Every word is a creature. It hatches when you first get it correct and grows as you keep getting it correct. When a word is due for review, its creature falls asleep: practise it to wake it up.' : 'Every word is a plant. It sprouts when you first get it correct and grows as you keep getting it correct. When a word is due for review, its plant wilts: practise it to water it.'}</p></div>${styles}</div>` +
    `${body}</div>`;
  st.querySelector('.colw').onclick = gdClick;
}
// draw it again and keep the keyboard where it was
function gdAgain(sel) {
  colStart();
  const b = sel && $('#stage').querySelector(sel);
  if (b) b.focus({ preventScroll: true });
}
function gdClick(e) {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.gart) {
    setPlantStyle(d.gart);
    return gdAgain(`[data-gart="${d.gart}"]`);
  }
  if (d.gsort) {
    gdSortPick = d.gsort;
    try {
      localStorage.setItem(GD_SORT_KEY, d.gsort);
    } catch (e) {}
    return gdAgain(`[data-gsort="${d.gsort}"]`);
  }
  if (d.gpk) {
    GF.pk.has(d.gpk) ? GF.pk.delete(d.gpk) : GF.pk.add(d.gpk);
    return gdAgain(`[data-gpk="${d.gpk}"]`);
  }
  if (d.gf) {
    GF.st.has(d.gf) ? GF.st.delete(d.gf) : GF.st.add(d.gf);
    GF.shut = {};
    return gdAgain(`[data-gf="${d.gf}"]`);
  }
  if ('gfd' in d) {
    GF.due = !GF.due;
    GF.shut = {};
    return gdAgain('[data-gfd]');
  }
  if (b.classList.contains('gfall')) {
    GF.st.clear();
    GF.due = false;
    GF.shut = {};
    return gdAgain('.csum .lg');
  }
  if ('gall' in d) {
    // every pack again: the pick and the level chips go (the pick is the games' too: Smart mix)
    gdLevels().clear();
    if (!PHONE.matches) {
      shareT('');
      paintMini();
    }
    return gdAgain('.csum .lg');
  }
  if ('ggo' in d) {
    switchTo('cards');
    return toGame();
  }
  if (b.classList.contains('prac')) return practise(d.o);
  if (d.w) return wordDlg(cardBy(d.w));
  if (d.bed) {
    const id = d.bed;
    if (gfOn() || gdPick().length) GF.shut[id] = !GF.shut[id];
    else {
      const o = openBeds();
      o[id] = o[id] ? 0 : 1;
      save();
    }
    $('#bed-' + id).outerHTML = bedHTML(fam(id));
    const nb = $('#bed-' + id + ' [data-bed]');
    if (nb) nb.focus();
  }
}
function bedHTML(f) {
  const all = gdStarted(f),
    of = gdWords(f).length,
    fl = gfOn(),
    cs = fl ? all.filter(gfm) : all,
    cr = S.colv === 'creatures',
    K = cr ? 'creatures' : 'garden',
    open = fl || gdPick().length ? !GF.shut[f.id] : !!openBeds()[f.id];
  if (fl && !cs.length) return '';
  const cnt = { shaky: 0, getting: 0, solid: 0 };
  all.forEach(c => cnt[wordLv(c)]++);
  const tired = all.filter(wilt).length,
    st = status(f.id),
    on = perkOn(f.id);
  return (
    `<section class="bed${open ? ' open' : ''}" id="bed-${f.id}" style="--h:${f.hue}"><div class="bban"><button class="bt" data-bed="${f.id}" aria-expanded="${open}" aria-controls="bp-${f.id}"><span class="bic">${rico(f.ic)}</span><span class="bn"><b>${esc(f.en)}${lvB(f.lv)}</b><small><span lang="${LANG.code}">${esc(f.es)}</span> · ${all.length} of ${of} words${fl ? ` · <span class="bmatch">${cs.length} matching</span>` : ''}</small></span>` +
    `<span class="bcnt" aria-label="${cnt.shaky} ${STAGE[K].shaky}, ${cnt.getting} ${STAGE[K].getting}, ${cnt.solid} ${STAGE[K].solid}">${['shaky', 'getting', 'solid'].map(l => `<i class="bp ${l}" title="${STAGE[K][l]}">${cnt[l]}</i>`).join('')}</span>` +
    `<span class="bst"><i class="sdot ${st}" aria-hidden="true"></i>${gdLvName(st)}</span><span class="btd">${tired ? `${tired} ${cr ? 'asleep' : 'wilting'}` : 'All ' + (cr ? 'awake' : 'watered')}</span><span class="chev" aria-hidden="true"></span></button>` +
    `<button class="prac" data-o="${f.id}" aria-label="Practise ${esc(f.en)} in the Study Hall">Practise</button></div>` +
    (f.perk
      ? `<div class="bperk${on ? ' on' : ''}">${on ? '<b>Bonus on:</b> ' : `<b>Bonus</b> when every ${cr ? 'creature is fully grown' : 'plant is in flower'}: `}${esc(f.perk)}</div>`
      : `<div class="bperk${on ? ' on' : ''}">${on ? '<b>Complete:</b> every plant in this bed is in flower.' : 'No bonus for this bed: just the pride of a bed in full flower.'}</div>`) +
    `<div class="bplants" id="bp-${f.id}">${
      open
        ? cs
            .map(c => {
              const l = wordLv(c),
                w = wilt(c);
              return `<button class="plt lv-${l}${w ? ' wilt' : ''}${watered(c) ? ' wet' : ''}" data-w="${c.id}" aria-label="${esc(c.es)}: ${stageN(c)}${w ? (cr ? ', asleep' : ', wilting') : ''}"><svg viewBox="0 0 60 70" aria-hidden="true">${artOf(c)}</svg><span lang="${LANG.code}">${esc(c.es)}</span></button>`;
            })
            .join('')
        : ''
    }</div></section>`
  );
}
// one word up close
function wordDlg(c) {
  const d = $('#wdlg'),
    x = S.b[c.id],
    cr = S.colv === 'creatures',
    w = x && wilt(c);
  const when = !x
    ? 'Not met yet'
    : x.d <= Date.now()
      ? 'Due now'
      : (() => {
          const days = Math.ceil((x.d - Date.now()) / DAY);
          return days <= 1 ? 'Tomorrow' : 'In ' + days + ' days';
        })();
  $('#wdin').innerHTML =
    `<div class="wdh"><svg viewBox="0 0 60 70" class="wart" aria-hidden="true">${artOf(c)}</svg><div><p class="wfam">${esc(fam(c.o).en)} · ${tr(TYPN[c.t])}</p><h3 lang="${LANG.code}" id="wdt">${esc(c.es)}${spk(c.es, 1)}</h3><p class="wen">${esc(c.en)}</p>${c.yo ? `<p class="wyo"><span lang="${LANG.code}">${esc(c.yo)}</span>${spk(c.yo)}</p>` : ''}</div></div>` +
    `<dl class="wdl"><div><dt>Stage</dt><dd>${stageN(c)}${w ? (cr ? ' · asleep' : ' · wilting') : ''}</dd></div><div><dt>Next review</dt><dd>${when}</dd></div><div><dt>Box</dt><dd>${box(c.id).b} of 5</dd></div></dl>` +
    `<div class="wex"><p lang="${LANG.code}">${esc(c.x[0])}${spk(c.x[0])}</p><p class="muted">${esc(c.x[1])}</p></div>${c.hk ? `<p class="whk"><b>Memory hook:</b> ${esc(c.hk.replace(/\[([^\]]*)\]/g, '$1'))}</p>` : ''}${c.nt ? `<p class="wnt">${esc(c.nt)}</p>` : ''}`;
  if (d.showModal) {
    if (!d.open) d.showModal();
  } else d.setAttribute('open', '');
  $('#wdx').focus();
}

// ---------- this activity in the list of activities (core/games.js): no set-up screen, it opens straight away ----------
game('col', {
  products: ['startgrind', 'hp'],
  tab: 80,
  name: 'Garden',
  short: 'Garden',
  art: () =>
    S.colv === 'creatures'
      ? ''
      : '<rect width="64" height="64" fill="#4a6640"/><path d="M32 38V22" stroke="#e2f5c4" stroke-width="3" stroke-linecap="round"/><path d="M32 27c-2-7-9-9-14-8 1 6 7 9 14 8zM32 24c2-7 9-9 14-8-1 6-7 9-14 8z" fill="#e2f5c4"/><path d="M21 38h22l-3 16H24z" fill="#c8673d"/><rect x="19" y="35" width="26" height="5" rx="1.5" fill="#e07f52"/>',
  icon: () =>
    S.colv === 'creatures'
      ? '<path d="M12 3.5c-4.2 0-6.8 5-6.8 9.6 0 4.4 3 7.4 6.8 7.4s6.8-3 6.8-7.4c0-4.6-2.6-9.6-6.8-9.6z"/><circle cx="9.8" cy="11.5" r="1.1" fill="currentColor"/><circle cx="14.2" cy="11.5" r="1.1" fill="currentColor"/><path d="M10.5 15c1 .8 2 .8 3 0"/>'
      : '<path d="M12 21v-8"/><path d="M12 14c-4 0-6-2.5-6-6 3.5 0 6 2 6 6zM12 12c0-3.6 2.2-6 6-6 0 3.6-2.4 6-6 6z"/>',
  tabClass: () => ' t-' + S.colv,
  tip: 'See every word grow from seed to flower',
  look: () => (S.colv === 'creatures' ? 'nest' : 'garden'),
  open: () => colStart(),
  onPick: () => colStart(), // another pick in the left panel
  view: 'garden'
});
