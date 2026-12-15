// ui/welcome.js: The welcome screen (first visit, or the Språkvind logo), the last activity on return, and the garden panel that folds away.

// ---------- remembered between visits (in S, so it follows the person: this browser + their database) ----------
// S.wel: the welcome screen has been seen (saves from before it existed count as seen, see core/save.js)
// S.lm: the last activity, so a returning visitor lands where they left off
// S.ovc: the garden panel beside the game is folded away
// (lastMode and noteMode live in ui/header.js, next to the tabs)

// ---------- the garden panel: fold it to a slim strip and back (the button sits top right of the panel; folded, the whole strip is the button) ----------
function ovSync() {
  const on = !!S.ovc,
    b = $('#ovtog');
  document.documentElement.classList.toggle('ovc', on);
  if (!b) return;
  const nm = 'Library', // the left panel's name (Dec 2026)
    what = 'library';
  b.setAttribute('aria-expanded', String(!on));
  b.setAttribute('aria-label', on ? `Show ${what}: ${nm}` : `Hide ${what}: ${nm}`);
  b.removeAttribute('title');
  b.dataset.tip = on ? `Show ${what}` : `Hide ${what}`;
  const t = $('#ovtl');
  if (t) {
    t.textContent = nm;
    t.lang = 'en';
  }
}
function ovToggle() {
  S.ovc = S.ovc ? 0 : 1;
  save();
  ovSync();
  const b = $('#ovtog');
  if (b) b.focus();
}
$('#ovtog').onclick = ovToggle;

// ---------- the welcome screen ----------
const WIC = {
  plant:
    '<path d="M12 21v-8"/><path d="M12 14c-4 0-6-2.5-6-6 3.5 0 6 2 6 6zM12 12c0-3.6 2.2-6 6-6 0 3.6-2.4 6-6 6z"/><path d="M7.5 21h9"/>',
  chip: '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="4.4"/><path d="M12 3.6v3M12 17.4v3M3.6 12h3M17.4 12h3M6 6l2.1 2.1M15.9 15.9 18 18M18 6l-2.1 2.1M8.1 15.9 6 18"/>',
  flame:
    '<path d="M12 21.2c-3.9 0-6.6-2.6-6.6-6.3 0-3.4 2.4-5.1 3.5-8.2 1.6 1.2 2.6 2.8 2.8 4.4 1-.8 1.6-2.1 1.7-3.5 2.6 1.9 5.2 4.8 5.2 7.6 0 3.5-2.7 6-6.6 6z"/>',
  x: '<path d="M5 5l10 10M15 5L5 15"/>'
};
const WJUMP = () => [
  ['cards', 'Study Hall', 'Flip index cards'],
  ['bet', 'Casino', 'Bet on how sure you are'],
  ['mkt', UIX.market, 'Serve customers who order out loud']
];
let welAuto = false;
// the creature on the big button: your own pet if you have one, else a friendly sample
function welPet() {
  const p =
    S.pet && S.pet.kind
      ? Object.assign({}, S.pet, { wear: S.pet.wear || {} })
      : { kind: 'bunny', col: 'coral', days: 7, wear: {} };
  let face = 'happy';
  try {
    if (p.days < 1) face = 'ok';
  } catch (e) {}
  try {
    return `<svg viewBox="0 0 120 112" aria-hidden="true"><g class="pbod">${petArt(p, face, '')}</g></svg>`;
  } catch (e) {
    return '';
  }
}
function welHTML() {
  const cur = S.lang,
    keys = langKeys().filter(k => BUILTIN[k]),
    pet = hasPet(),
    mine = !!(S.pet && S.pet.kind),
    nm = mine ? S.pet.name || 'Pixel' : '';
  const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${WIC[k]}</svg>`;
  return `<button type="button" class="welx" id="welx" aria-label="Close the welcome screen">${ic('x').replace('0 0 24 24', '0 0 20 20')}</button>
 <div class="welhd"><span class="wellogo" aria-hidden="true">${document.querySelector('.wlogo svg') ? document.querySelector('.wlogo svg').outerHTML : ''}</span>
  <h2 id="welh">Welcome to Språkvind</h2>
  <p id="weld">Learn the everyday words of a new language through short games, a few minutes at a time, and watch every word you learn grow into a plant.</p></div>
 <section class="welsec" aria-labelledby="wellh"><h3 id="wellh">Pick a language</h3>
  <div class="wellangs" role="group" aria-labelledby="wellh">${keys
    .map(k => {
      const m = packOf(k).meta;
      return `<button type="button" class="wellang" data-wl="${esc(k)}" aria-pressed="${k === cur}"${langWant === k ? ' aria-busy="true"' : ''}><span class="wlc" aria-hidden="true">${esc(m.code.toUpperCase())}</span><b lang="${esc(m.code)}">${esc(m.native || m.name)}</b><small>${esc(langSub(m))}</small></button>`;
    })
    .join('')}</div>
  <p class="welnote">Each language keeps its own progress. You can switch any time from the language button at the top.</p></section>
 ${pet ? `<button type="button" class="welpet" id="welpet" data-wm="pet"><span class="welpic">${welPet()}<i class="wlamp" aria-hidden="true"></i></span><span class="weltx"><b>${mine ? `Visit ${esc(nm)}` : 'Start by meeting your pet'}</b><small>${mine ? `${esc(nm)} is waiting for you. Look after ${S.pet.he ? 'him' : 'her'} in ${esc(LANG.name)}.` : `Pick a little creature, give it a name and look after it by telling it what to do, in ${esc(LANG.name)}.`}</small></span><span class="welgo" aria-hidden="true">→</span></button>` : ''}
 <section class="welsec" aria-labelledby="weljh"><h3 id="weljh">${pet ? 'Or jump straight in' : 'Jump straight in'}</h3>
  <div class="weljump">${WJUMP()
    .map(
      ([m, l, d]) =>
        `<button type="button" class="welj wj-${m}" data-wm="${m}"><span class="wji" aria-hidden="true">${gameSVG(m)}</span><span><b${m === 'mkt' ? ` lang="${esc(LANG.code)}"` : ''}>${esc(l)}</b><small>${esc(d)}</small></span></button>`
    )
    .join('')}</div></section>
 ${frHas() ? `<section class="welsec"><button type="button" class="welj" id="welfr"><span class="wji" aria-hidden="true">${gameSVG('bet')}</span><span><b>First round</b><small>7 questions at the Casino (Test mode)</small></span></button></section>` : ''}
 <details class="welhow"><summary>How it works</summary><ul>
  <li><span class="whi wh-plant">${ic('plant')}</span><span><b>Your words grow in a garden.</b> Every new word is a seed. Get it right a few times and it sprouts, grows and flowers.</span></li>
  <li><span class="whi wh-chip">${ic('chip')}</span><span><b>Earn chips as you play.</b> Spend them on helpers, and on hats, scarves and more to dress up your pet.</span></li>
  <li><span class="whi wh-flame">${ic('flame')}</span><span><b>Practise a little every day.</b> Your streak grows, and words come back just before you forget them.</span></li>
 </ul></details>`;
}
function welRender() {
  const d = $('#welc');
  if (!d) return;
  const hw = d.querySelector('.welhow'),
    op = !!(hw && hw.open),
    f = document.activeElement,
    fk =
      f && d.contains(f) ? (f.dataset.wl ? '[data-wl="' + f.dataset.wl + '"]' : f.id ? '#' + f.id : '') : '';
  $('#welin').innerHTML = welHTML();
  if (op) d.querySelector('.welhow').open = true;
  if (fk) {
    const n = d.querySelector(fk);
    if (n) n.focus();
  }
}
function openWelcome(auto) {
  const d = $('#welc');
  if (!d) return;
  welAuto = !!auto;
  closeSettings();
  welRender();
  if (!d.open) {
    if (d.showModal) d.showModal();
    else d.setAttribute('open', '');
  }
  const f = d.querySelector('#welpet') || d.querySelector('.welj');
  if (f) f.focus({ preventScroll: true });
  d.scrollTop = 0;
}
function closeWelcome() {
  const d = $('#welc');
  if (d && d.open) {
    if (d.close) d.close();
    else {
      d.removeAttribute('open');
      welSeen();
    }
  }
}
function welSeen() {
  welAuto = false;
  if (!S.wel) {
    S.wel = 1;
    save();
  }
}
const welTrack = c => {
  try {
    if (typeof window.track === 'function') window.track('welcome_step', { step: c });
  } catch (e) {}
};
{
  const d = $('#welc');
  d.addEventListener('close', welSeen);
  d.addEventListener('click', e => {
    if (e.target === d) return closeWelcome();
    if (e.target.closest('#welx')) return closeWelcome();
    if (e.target.closest('#welfr')) return frOpen();
    const l = e.target.closest('[data-wl]');
    if (l) {
      const k = l.dataset.wl;
      if (k !== S.lang) {
        setLang(k);
        welTrack('lang:' + k);
      }
      welRender();
      return;
    }
    const m = e.target.closest('[data-wm]');
    if (m) {
      const to = m.dataset.wm;
      welTrack(to);
      closeWelcome();
      switchTo(to);
      toGame();
    }
  });
  $('#wlogo').onclick = () => (focOn ? focusLeave() : openWelcome(false));
}
