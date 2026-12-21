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
  const bv = runHS().best; // no Due count in the header (her call, 13 Dec 2026: hundreds due on day one is too much)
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
    st('tr', `<svg viewBox="0 0 24 24">${SIC.tr}</svg>`, bv, 'Arcade best', `Arcade best: ${bv} points`);
  paintMini();
  hdrFitSoon();
}

// a product with its own logo (products/<id>.json: logo; HP's gull) shows it in the header instead of the leaf
if (window.PAL_PRODUCT && window.PAL_PRODUCT.logo) {
  const lg = document.querySelector('#wlogo svg');
  if (lg) lg.outerHTML = `<img class="plogo" src="${esc(window.PAL_PRODUCT.logo)}" alt="">`;
}
// ---------- the games ----------
// phones (narrower than 760 px) skip the games marked phone: false (the Witness), unless Test mode is on
const PHONE = matchMedia('(max-width:760px)'),
  phoneOff = m => gameOf(m).phone === false && PHONE.matches && !S.petTest;
// the tabs, from GAMES (core/games.js): [id, name, short name], in header order
// every game that could have a tab here; MODES leaves out the ones hidden in Settings → Games in the header (S.hg)
const tabGames = () =>
  Object.values(GAMES)
    .filter(
      g => g.tab != null && gameIn(g.id) && (!g.show || g.show()) && (!g.test || S.petTest) && !phoneOff(g.id)
    )
    .sort((a, b) => a.tab - b.tab);
// games still being tried out (Test mode) start switched off: S.tg lists the ones switched on (16 Dec 2026, her choice)
const hgHidden = () =>
  (Array.isArray(S.hg) ? S.hg : []).concat(
    Object.values(GAMES)
      .filter(g => g.test && !(S.tg || []).includes(g.id))
      .map(g => g.id)
  );
const MODES = () =>
  tabGames()
    .filter(g => !hgHidden().includes(g.id))
    .map(g => [g.id, gv(g.name), gv(g.short)]);
const modeOn = m => MODES().some(x => x[0] === m);
let mode = 'cards'; // the open activity: cards (Study Hall), bet (Casino), run, mkt, pet, wit, col (Garden)
// the last activity is remembered (S.lm), so a returning visitor lands where they left off
const lastMode = () => {
  const ks = MODES().map(x => x[0]);
  return ks.includes(S.lm) ? S.lm : !S.wel && ks.includes('mkt') ? 'mkt' : 'cards'; // a newcomer: the Market
};
function noteMode() {
  if (mode && S.lm !== mode) {
    S.lm = mode;
    save();
  }
}
// one line per activity, shown in the tab's tooltip when the header only has room for the icons
const TABD = k => gv(gameOf(k).tip, LANG.name || 'the language') || '';
function tabs() {
  document.body.dataset.m = mode || '';
  $('#tabs').innerHTML = MODES()
    .map(([k, v, s]) => {
      return `<button role="tab" class="g-${k}${gv(gameOf(k).tabClass) || ''}" aria-selected="${k === mode}" aria-controls="stage" aria-label="${v}" data-m="${k}" data-tip="${esc(v)}" data-tipd="${esc(TABD(k))}"><span class="gi" aria-hidden="true">${gameSVG(k)}</span><span class="ll" aria-hidden="true">${v}</span><span class="sl" aria-hidden="true">${s}</span></button>`;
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
