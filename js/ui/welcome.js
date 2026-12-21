// ui/welcome.js: The welcome screen (first visit only), and the garden panel that folds away.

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
// Only on a first visit (her calls, 21 Dec 2026): how much do you understand? Seven questions in the Casino or the Arcade
// (games/first-round.js), or straight to the Café for someone brand new. The language comes from the link or the browser
// (js/boot.js); "Not learning …?" shows the others. Designs: ui/alts.js, ui/welcome-art.js; 1 to 3 have the
// same content, 4 has one button instead of a choice of games, 0 is the screen as it was before (ui/welcome-original.js), 5 to 9 are the town (ui/welcome-town.js).
// A language without first-round questions has only the Café (or, in a product without the Market, the games themselves).
let welAuto = false, // opened by itself, on a first visit: only then its choices are tracked
  welMore = false, // the other languages are showing
  welDone = false; // something was picked, so closing isn't "closed without choosing"
const welX = () =>
  welAuto
    ? ''
    : '<button type="button" class="welx" id="welx" aria-label="Close the welcome screen"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg></button>';
// 4: nobody picks a game. One question, one button; the first round just happens to be at the Casino (her idea, 21 Dec 2026)
function wel4HTML(n, fr, cafe, keys) {
  const main = fr ? ['bet', 'Find out'] : cafe ? ['new', 'Go to the Café'] : ['bet', 'Start playing'];
  return `<div class="welc wel4">${welX()}${wlSkyful()}
 <div class="welhd"><h2 id="welh">${welHead(n, fr)}</h2><p id="weld">${welPitch(fr)}</p>
  <button type="button" class="w4go" data-wgo="${main[0]}">${main[1]}</button></div>
 <div class="w4else">${fr && cafe ? `<button type="button" data-wgo="new">I’m brand new to ${n}</button>` : ''}<button type="button" data-wgo="arcade">Just take me to the Arcade</button></div>
 ${welFoot(n, keys)}</div>`;
}
const welHead = (n, fr) => (fr ? `How much ${n} do you understand?` : `Start with your first ${n} words`);
const welPitch = fr =>
  fr
    ? '7 questions that get harder as you go. Then we set the game to fit you.'
    : 'A few minutes at a time, in short games.';
// "Not learning …?" with the other languages, and the design buttons
const welFoot = (n, keys) =>
  `<div class="welft">${
    keys.length
      ? `<button type="button" class="wmore" id="wmore" aria-expanded="${welMore}" aria-controls="wother">Not learning ${n}?</button>`
      : ''
  }${altDots('wel')}${
    welMore
      ? `<div class="wother" id="wother" role="group" aria-label="Pick a language">${keys
          .map(k => {
            const m = packOf(k).meta;
            return `<button type="button" data-wl="${esc(k)}"${langWant === k ? ' aria-busy="true"' : ''}><b lang="${esc(m.code)}">${esc(m.native || m.name)}</b><small>${esc(langSub(m))}</small></button>`;
          })
          .join('')}</div>`
      : ''
  }</div>`;
function welHTML() {
  const v = altOf('wel');
  if (v === '0') return wel0HTML(); // the original (ui/welcome-original.js)
  const n = LANG.name,
    fr = frHas(),
    cafe = gameIn('mkt'),
    games = fr || !cafe,
    keys = langKeys().filter(k => BUILTIN[k] && k !== S.lang);
  const go = (m, art, l, d) =>
    `<button type="button" class="weldoor weldoor-${m}" data-wgo="${m}"><span class="wgart">${art}</span><span class="wtx"><b>${l}</b><small>${d}</small></span></button>`;
  if (v === '4') return wel4HTML(n, fr, cafe, keys);
  if (+v >= 5) return welTownHTML(v, n, fr, cafe, keys); // the town (ui/welcome-town.js)
  const art = {
    1: { bet: wlCasino, run: wlArcade, new: wlCafe },
    2: { bet: wlCard, run: wlCartridge, new: () => aftSvg('cup') },
    3: { bet: () => gameSVG('bet'), run: () => gameSVG('run'), new: () => gameSVG('mkt') }
  }[v];
  return `<div class="welc wel${v}${games ? '' : ' onlynew'}">${welX()}
 ${v === '3' ? wlWind() : ''}
 <div class="welhd"><h2 id="welh">${welHead(n, fr)}</h2>
  <p id="weld">${welPitch(fr)}</p></div>
 <div class="weldoors">${v === '1' ? wlSky() : ''}${games ? go('bet', art.bet(), 'Casino', 'Bet on how sure you are') + go('run', art.run(), 'Arcade', 'Run, jump and answer') : ''}${cafe ? go('new', art.new(), `I’m brand new to ${n}`, 'Start with an easy shift at the Café') : ''}</div>
 ${welFoot(n, keys)}</div>`;
}
function welRender() {
  const d = $('#welc');
  if (!d) return;
  const f = document.activeElement,
    isIn = f && d.contains(f),
    id = isIn ? (f.dataset.wl ? `[data-wl="${f.dataset.wl}"]` : f.id ? '#' + f.id : '') : '',
    how = d.querySelector('.welhow[open]');
  $('#welin').innerHTML = welHTML();
  if (how && d.querySelector('.welhow')) d.querySelector('.welhow').open = true;
  const n = id && d.querySelector(id);
  if (n) n.focus({ preventScroll: true });
}
function openWelcome(auto) {
  const d = $('#welc');
  if (!d) return;
  welAuto = !!auto;
  welMore = welDone = false;
  wlPick = null;
  closeSettings();
  welRender();
  if (!d.open) {
    if (d.showModal) d.showModal();
    else d.setAttribute('open', '');
  }
  const f = d.querySelector('[data-wgo], #welpet, .welj');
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
  if (!welDone) welTrack('closed');
  welAuto = false;
  if (!S.wel) {
    S.wel = 1;
    save();
  }
}
// first visits only, so looking at it again from Settings doesn't count
const welTrack = c => {
  try {
    if (welAuto && typeof window.track === 'function') window.track('welcome_step', { step: c });
  } catch (e) {}
};
{
  const d = $('#welc');
  d.addEventListener('close', welSeen);
  d.addEventListener('click', e => {
    if (e.target === d || e.target.closest('#welx')) return closeWelcome();
    if (e.target.closest('#wmore')) {
      welMore = !welMore;
      return welRender();
    }
    const l = e.target.closest('[data-wl]');
    if (l) {
      const k = l.dataset.wl;
      if (k === S.lang) return;
      welTrack('lang:' + k);
      setLang(k).then(() => {
        if (S.lang !== k) return;
        welMore = false;
        welRender();
      });
      return;
    }
    // the original's buttons
    if (e.target.closest('#welfr')) return frOpen('bet');
    const o = e.target.closest('[data-wm]');
    if (o) {
      welTrack(o.dataset.wm);
      welDone = true;
      closeWelcome();
      switchTo(o.dataset.wm);
      return toGame();
    }
    const m = e.target.closest('[data-wgo]');
    if (m) {
      const to = m.dataset.wgo;
      welTrack(to);
      welDone = true;
      if (to === 'new') {
        closeWelcome();
        return goCafe(4);
      }
      if (frHas() && to !== 'arcade') return frOpen(to);
      closeWelcome();
      switchTo(to === 'arcade' ? 'run' : to);
      toGame();
    }
  });
}
