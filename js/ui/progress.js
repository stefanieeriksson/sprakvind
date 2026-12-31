// ui/progress.js: The progress panel: opens from the Språkvind logo, on top of the game, and closes back to the same spot.

// Her calls, 21 Dec 2026: the logo never takes anyone out of the game, and only opens this between rounds. Made to also work
// once a day by itself later; for now it is only on the logo. Three designs with the same content (ui/alts.js), and 4–7
// with other content to look at (ui/progress-ideas.js).
const dayStr = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
const dayOff = n => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d;
};
// the streak, or 0 once a whole day has been missed (S.streak itself only moves with the next answer)
const prgStreak = () => (S.last === dayStr(dayOff(0)) || S.last === dayStr(dayOff(-1)) ? S.streak : 0);
// this week, Monday to Sunday: played (S.dy; the streak fills in the days before S.dy was kept), today, still to come
function prgWeek() {
  const played = new Set(Object.keys(S.dy || {})),
    now = (new Date().getDay() + 6) % 7;
  if (prgStreak()) {
    const from = S.last === dayStr(dayOff(0)) ? 0 : -1;
    for (let i = 0; i < Math.min(S.streak, 14); i++) played.add(dayStr(dayOff(from - i)));
  }
  return Array.from({ length: 7 }, (_, i) => {
    const d = dayOff(i - now);
    return {
      n: d.toLocaleDateString(LOC(), { weekday: 'short' }).replace('.', ''),
      on: played.has(dayStr(d)),
      today: i === now,
      later: i > now
    };
  });
}
// the open pack or DNA group nearest to Solid (SOLID of its words right three times or more): {n: name, k: how far, left}
function prgClosest() {
  const cand = [];
  for (const f of openFAM())
    if (f.dna && f.parts.length) openParts(f).forEach(x => cand.push([f.id + ':' + x.id, x.en]));
    else cand.push([f.id, f.en]);
  let best = null;
  for (const [id, n] of cand) {
    const cs = C.filter(inT([id])),
      need = Math.ceil(cs.length * SOLID),
      hi = cs.filter(c => box(c.id).b >= 4).length,
      // the words on their way: one right answer is a third of it, two are two thirds
      part = cs.reduce((t, c) => t + ([0, 0, 1, 2][box(c.id).b] || 0) / 3, 0);
    if (!cs.length || hi >= need) continue;
    const k = Math.min(0.99, (hi + part) / need);
    if (k > 0 && (!best || k > best.k)) best = { id, n, k, left: need - hi };
  }
  return best;
}
// what opens next: a pack to pick, or the next shop with the perfect shifts so far
function prgNext() {
  if (progOn() && pg().pk > 0)
    return { t: 'A new word pack is waiting', d: 'Pick it after your next round.', k: 1 };
  if (!gameIn('mkt') || !SHOPS.length || S.mopen) return null;
  const m = mkNeed();
  if (!m.next) return null;
  const done = m.sizes.filter(x => x.ok).length,
    of = m.sizes.length;
  return {
    t: mkShop(m.next).en,
    d: done < of ? `${done} of ${of} perfect shifts at the ${mkShop(m.cur).en}` : 'Almost there',
    k: done / of
  };
}
function prgLast() {
  const nm = gv(gameOf(mode).name) || '',
    sh = mode === 'mkt' && mkShop(setupOf('mkt').t);
  return { nm, d: sh ? sh.en : '' };
}
const PRG_MOOD = { happy: '* is doing great', ok: '* could use some care', sulk: '* is sulking a bit' };
function prgHTML() {
  const v = altOf('prg'),
    st = prgStreak(),
    today = S.last === dayStr(dayOff(0)),
    fl = C.filter(c => wordLv(c) === 'solid'),
    gr = C.filter(c => ['shaky', 'getting'].includes(wordLv(c))),
    show = fl.concat(gr).slice(0, 6),
    cl = prgClosest(),
    nx = prgNext(),
    la = prgLast(),
    pet = gameIn('pet') && hasPet() && S.pet && S.pet.kind ? petState() : null,
    bar = (k, lab) =>
      `<span class="prgbar" role="img" aria-label="${lab}"><i style="width:${Math.max(4, Math.round(k * 100))}%"></i></span>`;
  const idea = PRG_IDEA[v]; // designs 4–7: one idea in place of the two cards below (ui/progress-ideas.js)
  return `<div class="prgc ${idea ? 'prg3 prgx ' : ''}prg${v}"><button type="button" class="welx" id="prgx" aria-label="Close"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg></button>
 <h2 id="prgh">Your progress in ${LANG.name}</h2>
 <section class="ps pstreak"><p class="pbig"><b>${st}</b><span>${st === 1 ? 'day in a row' : 'days in a row'}</span></p>
  <ol class="pwk">${prgWeek()
    .map(
      d =>
        `<li class="${d.on ? 'on' : ''}${d.today ? ' now' : ''}${d.later ? ' later' : ''}"><i aria-hidden="true"></i><span>${esc(d.n)}</span><span class="sr">${d.on ? 'played' : d.later ? '' : 'not played'}</span></li>`
    )
    .join('')}</ol>
  <p class="pnote">${today ? 'Today is done. Anything more is a bonus.' : st ? 'One round today keeps it going.' : 'One round starts a new streak.'}</p></section>
 <section class="ps pflow"><p class="pbig"><b>${fl.length}</b><span>${fl.length === 1 ? 'flower grown' : 'flowers grown'}</span></p>
  ${show.length ? `<div class="pbed" aria-hidden="true">${show.map(c => `<svg viewBox="0 0 60 70">${plantArt(c, wordLv(c), false)}</svg>`).join('')}</div>` : ''}
  <p class="pnote">${gr.length ? `${pl(gr.length, 'more word')} growing` : fl.length ? '' : 'A word flowers when you get it correct three times.'}</p></section>
 ${idea ? idea() : ''}
 ${!idea && cl ? `<section class="ps pclose"><h3>Closest to Solid</h3><p class="pnm">${esc(cl.n)}</p>${bar(cl.k, Math.round(cl.k * 100) + '%')}<p class="pnote">${pl(cl.left, 'word')} to go</p></section>` : ''}
 ${!idea && nx ? `<section class="ps pnext"><h3>Next up</h3><p class="pnm">${esc(nx.t)}</p>${bar(nx.k, Math.round(nx.k * 100) + '%')}<p class="pnote">${esc(nx.d)}</p></section>` : ''}
 ${pet ? `<section class="ps ppetc"><span class="prgpic" aria-hidden="true"><svg viewBox="0 0 120 112">${petArt(pet, petMood(pet) === 'ok' ? 'ok' : petMood(pet), '')}</svg></span><p class="pnm">${PRG_MOOD[petMood(pet)].replace('*', esc(petName()))}</p><button type="button" class="plink" id="prgpet">Visit ${esc(petName())}</button></section>` : ''}
 <div class="prgfoot"><button type="button" class="pri" id="prggo"><span>Continue</span><small>${esc(la.nm)}${la.d ? ` · <span>${esc(la.d)}</span>` : ''}</small></button>${altDots('prg')}</div></div>`;
}
function prgRender() {
  $('#prgin').innerHTML = prgHTML();
}
function openProgress() {
  const d = $('#prgd');
  if (inProg || d.open) return;
  closeSettings();
  prgRender();
  if (d.showModal) d.showModal();
  else d.setAttribute('open', '');
  $('#prggo').focus({ preventScroll: true });
  d.scrollTop = 0;
}
function closeProgress() {
  const d = $('#prgd');
  if (d.close) d.close();
  else d.removeAttribute('open');
}
$('#prgd').addEventListener('click', e => {
  if (e.target === e.currentTarget || e.target.closest('#prgx, #prggo')) return closeProgress();
  if (e.target.closest('#prgpet')) {
    closeProgress();
    switchTo('pet');
    toGame();
  }
});
$('#wlogo').onclick = openProgress;
