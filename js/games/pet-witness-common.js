// games/pet-witness-common.js: Shared by Pocket pet and The witness: recording words, four answer tiles, hearing lines.

// ---------- Pocket pet and The witness: written per language in the "pet" and "witness" sections of a language file ----------
// A language file without those sections simply doesn't show these two games.
const wcard = w => C.find(c => c.es === w) || null;
function recW(ws, ok) {
  for (const w of uniq((ws || []).filter(Boolean))) {
    const c = wcard(w);
    if (c) record(c, ok);
  }
}
const hasPet = () =>
  !!(PACK && PACK.pet && Array.isArray(PACK.pet.lines) && PACK.pet.lines.length >= 4 && PACK.pet.verbs);
const hasWit = () =>
  !!(PACK && PACK.witness && Array.isArray(PACK.witness.cases) && PACK.witness.cases.length >= 4);
// four answer tiles, the same as everywhere else (keys 1–4), for a list of [value, label, aria] entries
function tiles4(list, A, onDone, cls, lang) {
  const st = $('#stage');
  st.insertAdjacentHTML(
    'beforeend',
    `<div class="opts tiles${cls ? ' ' + cls : ''}" role="group" aria-label="Answer options">${list.map(([v, html, aria], i) => `<button class="tile t${i}" data-a="${esc(v)}" aria-label="${SHN[i]}: ${esc(aria || v)}"><svg class="shp" viewBox="0 0 20 20" aria-hidden="true">${SHP[i]}</svg><span class="tx"${lang ? ` lang="${LANG.code}"` : ''}>${html}</span><span class="mk" aria-hidden="true"></span></button>`).join('')}</div>`
  );
  const bx = st.querySelector('.opts');
  if (!cls || !cls.includes('sus')) {
    fitTiles(bx);
    tileRO.observe(bx);
  }
  bx.onclick = e => {
    const b = e.target.closest('button');
    if (!b || b.disabled || bx.dataset.done || bx.closest('.hid')) return;
    bx.dataset.done = 1;
    bx.classList.add('done');
    const ok = b.dataset.a === A;
    b.classList.add(ok ? 'ok' : 'bad');
    b.setAttribute(
      'aria-label',
      b.getAttribute('aria-label') + (ok ? ', your answer, correct' : ', your answer, wrong')
    );
    if (!ok) {
      const r = [...bx.children].find(x => x.dataset.a === A);
      if (r) {
        r.classList.add('ok');
        r.setAttribute('aria-label', r.getAttribute('aria-label') + ', the right answer');
      }
    }
    [...bx.children].forEach(x => (x.disabled = true));
    onDone(ok, b.dataset.a);
  };
  return bx;
}
const earCard = (txt, what) =>
  `<button type="button" class="earc" data-say="${esc(txt)}" data-sayq="${esc(txt)}" aria-label="Listen to ${what} again">${SPK}<span><b>Listen</b><small>Play it again (Q)</small></span></button>`;
function speakNew(txt, ear) {
  if (ear) setTimeout(() => say(txt), 350);
  else if (autoSay !== 'none') setTimeout(() => say(txt), 350);
}
function chipsEarned(n, why) {
  if (n > 0) {
    S.chips += n;
    paint();
    save();
  }
  return n;
}
