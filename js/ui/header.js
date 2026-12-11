// ui/header.js: The sticky header: the metrics (paint), the game tabs (tabs) and the list of games (MODES).

// ---------- header ----------
const SIC = {
  fl: '<path d="M12 21.2c-3.9 0-6.6-2.6-6.6-6.3 0-3.4 2.4-5.1 3.5-8.2 1.6 1.2 2.6 2.8 2.8 4.4 1-.8 1.6-2.1 1.7-3.5 2.6 1.9 5.2 4.8 5.2 7.6 0 3.5-2.7 6-6.6 6z"/>',
  so: '<path d="M12 3 5 6v5c0 4.6 3 8.3 7 10 4-1.7 7-5.4 7-10V6z"/><path d="m8.8 12.1 2.3 2.3 4.2-4.4"/>',
  du: '<rect x="4" y="8" width="12.5" height="12.5" rx="2"/><path d="M8 4.5h9.5a2 2 0 0 1 2 2V16"/>',
  tr: '<path d="M8 4h8v5.5a4 4 0 0 1-8 0z"/><path d="M8 6H5.2a3 3 0 0 0 3 4.2M16 6h2.8a3 3 0 0 1-3 4.2M12 13.5v3.5M8.5 20.5h7M9.8 17h4.4"/>'
};
const pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
function paint() {
  const OF = openFAM(),
    sol = OF.filter(o => status(o.id) === 'solid').length;
  const bv = runHS().best,
    du = openC().filter(due).length;
  const st = (k, icon, v, lab, full) =>
    `<div class="stat ${k}" role="listitem" data-tip="${full}" aria-label="${full}"><span class="si ${k}" aria-hidden="true">${icon}</span><span aria-hidden="true"><b>${esc(v)}</b><small>${lab}</small></span></div>`;
  $('#stats').innerHTML =
    st(
      'fl',
      `<svg viewBox="0 0 24 24">${SIC.fl}</svg>`,
      S.streak + ' d',
      'Streak',
      `Streak: ${pl(S.streak, 'day')}`
    ) +
    chStat() +
    st(
      'so',
      `<svg viewBox="0 0 24 24">${SIC.so}</svg>`,
      sol + '/' + OF.length,
      'Solid',
      `${sol} of ${OF.length} families solid`
    ) +
    st('du', `<svg viewBox="0 0 24 24">${SIC.du}</svg>`, du, 'Due', `${pl(du, 'word')} due`) +
    st('tr', `<svg viewBox="0 0 24 24">${SIC.tr}</svg>`, bv, 'Best run', `Best run: ${bv} points`);
  paintMini();
  hdrFitSoon();
}

// ---------- the games ----------
const COLN = () => ['Garden', 'Garden'];
// phones (narrower than 760 px) skip the Witness, unless the pet's test mode is on. The Market shows on phones,
// with its goods shops only (services stay test-mode only there: phoneServ in games/market.js)
const PHONE = matchMedia('(max-width:760px)'),
  phoneOff = m => m === 'wit' && PHONE.matches && !S.petTest; // phones: no Witness (test mode shows it); the Garden is back (Dec 2026: picks wait there)
const MODES = () =>
  [
    hasPet() && ['pet', 'Pocket pet', 'Pet'],
    ['cards', 'Study Hall', 'Study'],
    ['run', 'Run', 'Run'],
    ['bet', 'The Casino', 'Casino'],
    ['trn', 'Trains', 'Trains'],
    ['mkt', UIX.market, UIX.marketShort],
    hasWit() && ['wit', 'The witness', 'Witness'],
    ['col', ...COLN()],
    // games still being tried out: only with Test mode on (Settings)
    S.petTest && ['drop', 'Letter drop', 'Daily']
  ].filter(x => x && !phoneOff(x[0]));
const modeOn = m => MODES().some(x => x[0] === m);
const GIC = {
  cards:
    '<path d="M3 5.6c3-1.1 6-1 9 1 3-2 6-2.1 9-1V19c-3-1.1-6-1-9 1-3-2-6-2.1-9-1z"/><path d="M12 6.6V20"/>',
  get run() {
    return `<g transform="translate(4.8 3.6) scale(1.2)" shape-rendering="crispEdges">${SPR.a.svg}</g>`;
  },
  bet: '<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="3.9"/><path d="M12 3.4v3.4M12 17.2v3.4M3.4 12h3.4M17.2 12h3.4"/>',
  mkt: '<path d="M4 9.5h16l-1.3 9.2a1.5 1.5 0 0 1-1.5 1.3H6.8a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M8.5 9.5 11 4M15.5 9.5 13 4M9 13.5v3M12 13.5v3M15 13.5v3"/>',
  pet: '<path d="M7.3 8.4C6.5 6.7 6.8 4.9 8.2 4.5c1.3-.3 2.3.8 2.6 1.9M16.7 8.4c.8-1.7.5-3.5-.9-3.9-1.3-.3-2.3.8-2.6 1.9" fill="#fff6fb"/><path d="M12 6.2c-4.6 0-7.6 3.3-7.6 7.3S7.6 20 12 20s7.6-2.5 7.6-6.5-3-7.3-7.6-7.3z" fill="#fff6fb"/><circle cx="9.3" cy="12.7" r="1.35" fill="currentColor" stroke="none"/><circle cx="14.7" cy="12.7" r="1.35" fill="currentColor" stroke="none"/><circle cx="9.7" cy="12.2" r=".4" fill="#fff" stroke="none"/><circle cx="15.1" cy="12.2" r=".4" fill="#fff" stroke="none"/><ellipse cx="7.6" cy="15.1" rx="1.2" ry=".75" fill="#ff8fb3" stroke="none"/><ellipse cx="16.4" cy="15.1" rx="1.2" ry=".75" fill="#ff8fb3" stroke="none"/><path d="M10.9 15.3c.6.6 1.6.6 2.2 0"/>',

  drop: '<rect x="4" y="14" width="5" height="5" rx="1"/><rect x="9.5" y="14" width="5" height="5" rx="1"/><rect x="15" y="14" width="5" height="5" rx="1"/><rect x="9.5" y="8.5" width="5" height="5" rx="1"/><path d="M12 2.5v3.5M10.3 4.5 12 6.2l1.7-1.7"/>',
  trn: '<path d="M2 16.2h20" stroke="#5a3d22" stroke-width="1.6"/><path d="M3.2 15.4V9.6h4.6v5.8z" fill="#ffd23f" stroke="#1c1830" stroke-width="1.2"/><path d="M8.6 15.4V9.6h4.6v5.8z" fill="#8fd0ff" stroke="#1c1830" stroke-width="1.2"/><path d="M14 15.4V7.2h3.2v3.2h2.6c.9 0 1.4.6 1.4 1.4v3.6z" fill="#e5413b" stroke="#1c1830" stroke-width="1.2" stroke-linejoin="round"/><path d="M18.6 10.4V7.6h1.6v2.8z" fill="#1c1830"/><circle cx="19.9" cy="4.6" r="1.4" fill="#fff" stroke="none"/><circle cx="18.2" cy="3.4" r="1" fill="#fff" stroke="none" opacity=".8"/><g fill="#1c1830" stroke="#c9ccd3" stroke-width=".9"><circle cx="5.5" cy="17" r="1.3"/><circle cx="10.9" cy="17" r="1.3"/><circle cx="15.6" cy="17" r="1.3"/><circle cx="19.2" cy="17" r="1.3"/></g>',
  wit: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="M14.5 14.5 20 20"/><path d="M8.5 12.5c.5-1.5 1.5-2.2 2-2.2s1.5.7 2 2.2M10.5 8.3v.1"/>',
  garden:
    '<path d="M12 21v-8"/><path d="M12 14c-4 0-6-2.5-6-6 3.5 0 6 2 6 6zM12 12c0-3.6 2.2-6 6-6 0 3.6-2.4 6-6 6z"/>',
  creatures:
    '<path d="M12 3.5c-4.2 0-6.8 5-6.8 9.6 0 4.4 3 7.4 6.8 7.4s6.8-3 6.8-7.4c0-4.6-2.6-9.6-6.8-9.6z"/><circle cx="9.8" cy="11.5" r="1.1" fill="currentColor"/><circle cx="14.2" cy="11.5" r="1.1" fill="currentColor"/><path d="M10.5 15c1 .8 2 .8 3 0"/>'
};
let mode = 'cards'; // the open activity: cards (Study Hall), bet (Casino), run, mkt, pet, wit, col (Garden)
// the last activity is remembered (S.lm), so a returning visitor lands where they left off
const lastMode = () => {
  const ks = MODES().map(x => x[0]);
  return ks.includes(S.lm) ? S.lm : 'cards';
};
function noteMode() {
  if (mode && S.lm !== mode) {
    S.lm = mode;
    save();
  }
}
// one line per activity, shown in the tab's tooltip when the header only has room for the icons
const TABD = k => {
  const ln = LANG.name || 'the language';
  return (
    {
      pet: `Look after your pet: tell it what to do, in ${ln}`,
      cards: 'Flashcards: flip new words, type the ones you know',
      run: 'Arcade run: three lives, combos and power-ups',
      bet: 'Bet chips on how sure you are of each word',
      trn: `Couple the word carriages into a sentence in ${ln}`,
      drop: 'The daily letter puzzle: drop letters, make words',
      mkt: `Work a shift: serve customers who order in ${ln}`,
      wit: `Read a witness statement in ${ln}, then draw the person`,
      col: 'See every word grow from seed to flower'
    }[k] || ''
  );
};
function tabs() {
  document.body.dataset.m = mode || '';
  $('#tabs').innerHTML = MODES()
    .map(([k, v, s]) => {
      const ic = k === 'col' ? (S.colv === 'creatures' ? 'creatures' : 'garden') : k;
      return `<button role="tab" class="g-${k}${k === 'col' ? ' t-' + S.colv : ''}" aria-selected="${k === mode}" aria-controls="stage" aria-label="${v}" data-m="${k}" data-tip="${esc(v)}" data-tipd="${esc(TABD(k))}"><span class="gi" aria-hidden="true"><svg viewBox="0 0 24 24">${GIC[ic]}</svg></span><span class="ll" aria-hidden="true">${v}</span><span class="sl" aria-hidden="true">${s}</span></button>`;
    })
    .join('');
  noteMode();
  statsPlace();
  hdrFitSoon();
}
// phones: the progress trackers leave the header and sit at the top of the Pet page only
function statsPlace() {
  const s = $('#stats'),
    home = $('#top .hl'),
    st = $('#stage');
  if (!s || !home) return;
  let m = $('#mstats');
  if (!m && st) {
    m = document.createElement('div');
    m.className = 'mstats';
    m.id = 'mstats';
    m.hidden = true;
    st.before(m);
  }
  if (!m) return; // an older cached index.html has no slot
  const on = PHONE.matches && mode === 'pet';
  if (on && s.parentElement !== m) m.appendChild(s);
  else if (!on && s.parentElement === m) home.appendChild(s);
  m.hidden = !on;
}

// ---------- one header row: labels when they fit, then icon-only tabs, then compact metrics ----------
// Each step is tried in turn and the first that fits on one row wins (classes on .top):
//   (none) icons with labels · hi: icon-only tabs (tooltips) · hc: + metrics without their small labels
//   hx: + tighter spacing, language chip shows its code only · h2r: two rows (narrow windows and phones)
const HFIT = [[], ['hi'], ['hi', 'hc'], ['hi', 'hc', 'hx'], ['h2r']];
function hdrFit() {
  const t = document.getElementById('top'),
    r = t && t.querySelector('.hrow');
  if (!r) return;
  const slim = t.classList.contains('slim'),
    was = t.className;
  if (slim) t.classList.remove('slim');
  const set = cs => {
    t.classList.remove('hi', 'hc', 'hx', 'h2r');
    cs.forEach(c => t.classList.add(c));
  };
  let pick = HFIT.length - 1;
  if (innerWidth > 760)
    for (let i = 0; i < HFIT.length - 1; i++) {
      set(HFIT[i]);
      if (r.scrollWidth <= r.clientWidth + 1) {
        pick = i;
        break;
      }
    }
  set(HFIT[pick]);
  if (slim) {
    const h0 = t.offsetHeight;
    t.classList.add('slim');
    if (t.className !== was || t.style.marginBottom) t.style.marginBottom = h0 - t.offsetHeight + 'px';
  }
}
let hfitQ = 0;
function hdrFitSoon() {
  if (hfitQ) return;
  hfitQ = requestAnimationFrame(() => {
    hfitQ = 0;
    hdrFit();
  });
}
addEventListener('resize', hdrFitSoon);
if (document.fonts && document.fonts.addEventListener)
  document.fonts.addEventListener('loadingdone', hdrFitSoon);
