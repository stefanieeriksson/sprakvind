// games/garden.js: The garden (collection): one bed per family, a plant per word, filters, one word up close.

// ---------- the collection: the page's progress overview ----------
// Garden: each family is a bed; each word a plant: seed → sprout → young plant → in flower. A plant wilts when its word is due.
// Creatures: each word a creature: egg → hatchling → youngster → fully grown. A creature falls asleep when its word is due.
// filters on the garden strip (this visit only): stages are OR-ed, 'due for review' is AND-ed with them
const GF = { st: new Set(), due: false, shut: {} };
const gfOn = () => GF.st.size > 0 || GF.due;
const gfm = c => (!GF.st.size || GF.st.has(wordLv(c))) && (!GF.due || !!(S.b[c.id] && wilt(c)));
const openBeds = () => {
  S.open = S.open && typeof S.open === 'object' ? S.open : {};
  return S.open;
};
function colStart(focus) {
  inProg = null;
  look(lookOf('col'));
  const st = $('#stage'),
    cr = S.colv === 'creatures',
    K = cr ? 'creatures' : 'garden';
  if (focus) {
    openBeds()[focus] = 1;
  } else if (!Object.values(openBeds()).some(Boolean)) openBeds()[rank()[0].id] = 1;
  const cnt = { need: 0, shaky: 0, getting: 0, solid: 0 },
    OC = openC(); // only the unlocked packs (core/progression.js)
  OC.forEach(c => cnt[wordLv(c)]++);
  const tired = OC.filter(c => S.b[c.id] && wilt(c)).length;
  const ex = C.find(c => c.o === 'fruta') || C[0];
  const leg = ['need', 'shaky', 'getting', 'solid']
    .map(
      l =>
        `<button type="button" class="lg" data-gf="${l}" aria-pressed="${GF.st.has(l)}" title="Show only: ${STAGE[K][l]}"><svg viewBox="0 0 60 70" aria-hidden="true">${cr ? critArt(ex, l, false, false) : plantArt(ex, l, false)}</svg><b>${cnt[l]}</b><small>${STAGE[K][l]}</small></button>`
    )
    .join('');
  st.innerHTML =
    `<div class="colw">${unlockRowHTML()}<div class="colh"><div><h3 lang="${LANG.code}">${esc(cr ? UIX.creatures : UIX.garden)}</h3><p>${cr ? 'Every word is a creature. It hatches when you first get it right and grows as you keep getting it right. When a word is due for review, its creature falls asleep: practise it to wake it up.' : 'Every word is a plant. It sprouts when you first get it right and grows as you keep getting it right. When a word is due for review, its plant wilts: practise it to water it.'}</p></div>` +
    `<div class="csum" role="group" aria-label="Filter the ${cr ? 'collection' : 'garden'}: pick one or more stages, and/or due for review">${leg}<button type="button" class="ltired" data-gfd aria-pressed="${GF.due}" title="Show only words due for review"><b>${tired}</b> ${cr ? 'asleep: due for review' : 'wilting: due for review'}</button><button type="button" class="gfall"${gfOn() ? '' : ' hidden'}>Show all</button></div></div>` +
    `<p class="gfnone" hidden>No plants match these filters. <button type="button" class="linkb gfall2">Show all</button></p><div class="beds">${openFAM()
      .map(f => bedHTML(f))
      .join('')}</div></div>`;
  gfPaint();
  st.querySelector('.csum').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.gf) {
      const l = b.dataset.gf;
      GF.st.has(l) ? GF.st.delete(l) : GF.st.add(l);
    } else if (b.hasAttribute('data-gfd')) GF.due = !GF.due;
    else if (b.classList.contains('gfall')) {
      GF.st.clear();
      GF.due = false;
    } else return;
    GF.shut = {};
    st.querySelector('.beds').innerHTML = openFAM()
      .map(f => bedHTML(f))
      .join('');
    gfPaint();
    if (b.classList.contains('gfall')) (st.querySelector('.csum .lg') || b).focus();
  };
  st.querySelector('.gfnone').onclick = e => {
    if (!e.target.closest('.gfall2')) return;
    GF.st.clear();
    GF.due = false;
    GF.shut = {};
    st.querySelector('.beds').innerHTML = openFAM()
      .map(f => bedHTML(f))
      .join('');
    gfPaint();
    const f0 = st.querySelector('.csum .lg');
    if (f0) f0.focus();
  };
  st.querySelector('.beds').onclick = e => {
    const t = e.target.closest('[data-bed]'),
      p = e.target.closest('.prac'),
      w = e.target.closest('[data-w]');
    if (p) return practise(p.dataset.o);
    if (w) return wordDlg(cardBy(w.dataset.w));
    if (t) {
      const id = t.dataset.bed;
      if (gfOn()) GF.shut[id] = !GF.shut[id];
      else {
        const o = openBeds();
        o[id] = o[id] ? 0 : 1;
        save();
      }
      const sec = $('#bed-' + id);
      sec.outerHTML = bedHTML(fam(id));
      const nb = $('#bed-' + id + ' [data-bed]');
      if (nb) nb.focus();
    }
  };
  if (focus) {
    const b = $('#bed-' + focus);
    if (b) setTimeout(() => b.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' }), 60);
  }
}
function gfPaint() {
  const st = $('#stage');
  if (!st) return;
  st.querySelectorAll('.csum [data-gf]').forEach(b =>
    b.setAttribute('aria-pressed', GF.st.has(b.dataset.gf))
  );
  const d = st.querySelector('.csum [data-gfd]');
  if (d) d.setAttribute('aria-pressed', GF.due);
  const a = st.querySelector('.csum .gfall');
  if (a) a.hidden = !gfOn();
  const n = st.querySelector('.gfnone');
  if (n) n.hidden = !(gfOn() && !C.some(gfm));
}
function bedHTML(f) {
  const all = C.filter(c => c.o === f.id),
    fl = gfOn(),
    cs = fl ? all.filter(gfm) : all,
    cr = S.colv === 'creatures',
    K = cr ? 'creatures' : 'garden',
    open = fl ? !GF.shut[f.id] : !!openBeds()[f.id];
  if (fl && !cs.length) return '';
  const cnt = { need: 0, shaky: 0, getting: 0, solid: 0 };
  all.forEach(c => cnt[wordLv(c)]++);
  const tired = all.filter(c => S.b[c.id] && wilt(c)).length,
    st = status(f.id),
    on = perkOn(f.id);
  return (
    `<section class="bed${open ? ' open' : ''}" id="bed-${f.id}" style="--h:${f.hue}"><div class="bban"><button class="bt" data-bed="${f.id}" aria-expanded="${open}" aria-controls="bp-${f.id}"><span class="bic">${rico(f.ic)}</span><span class="bn"><b>${esc(f.en)}${lvB(f.lv)}</b><small lang="${LANG.code}">${esc(f.es)}${fl ? ` · <span class="bmatch">${cs.length} matching</span>` : ''}</small></span>` +
    `<span class="bcnt" aria-label="${cnt.need} ${STAGE[K].need}, ${cnt.shaky} ${STAGE[K].shaky}, ${cnt.getting} ${STAGE[K].getting}, ${cnt.solid} ${STAGE[K].solid}">${['need', 'shaky', 'getting', 'solid'].map(l => `<i class="bp ${l}" title="${STAGE[K][l]}">${cnt[l]}</i>`).join('')}</span>` +
    `<span class="bst"><i class="sdot ${st}" aria-hidden="true"></i>${STN[st]}</span><span class="btd">${tired ? `${tired} ${cr ? 'asleep' : 'wilting'}` : 'All ' + (cr ? 'awake' : 'watered')}</span><span class="chev" aria-hidden="true"></span></button>` +
    `<button class="prac" data-o="${f.id}" aria-label="Practise ${esc(f.en)} in the Study Hall">Practise</button></div>` +
    (f.perk
      ? `<div class="bperk${on ? ' on' : ''}">${on ? '<b>Bonus on:</b> ' : `<b>Bonus</b> when every ${cr ? 'creature is fully grown' : 'plant is in flower'}: `}${esc(f.perk)}</div>`
      : `<div class="bperk${on ? ' on' : ''}">${on ? '<b>Complete:</b> every plant in this bed is in flower.' : 'No bonus for this bed: just the pride of a bed in full flower.'}</div>`) +
    `<div class="bplants" id="bp-${f.id}">${
      open
        ? cs
            .map(c => {
              const l = wordLv(c),
                w = S.b[c.id] && wilt(c);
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
  view: 'garden'
});
