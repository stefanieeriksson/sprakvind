// core/navigation.js: Moving between games: switchTo, the "Leave this set?" dialog, pausing for the kiosk, start().

// ---------- moving between activities ----------
let inProg = null, // the mode whose round is running right now, or null on set-up/end screens
  parked = null; // a round paused while the kiosk is open: {m, f (its DOM), …}
// Nothing parks a round since El kiosco was removed (Dec 2026, PR "Remove El kiosco"); kept for a comeback.
function park() {
  const f = document.createDocumentFragment();
  while (stageEl.firstChild) f.appendChild(stageEl.firstChild);
  parked = {
    m: mode,
    f,
    minH: stageEl.style.minHeight,
    look: stageEl.dataset.look || '',
    hot: stageEl.dataset.hot
  };
}
function unpark() {
  const p = parked;
  parked = null;
  stageEl.style.minHeight = p.minH;
  stageEl.replaceChildren(p.f);
  look(p.look);
  if (p.m === 'run') scDraw();
  if (p.hot) stageEl.dataset.hot = p.hot;
  if (p.go) return p.go();
  document.querySelectorAll('#stage .tiles').forEach(fitTiles);
  if (p.m === 'bet' && bs && !bs.replay && inProg === 'bet') {
    const ch = $('#stage .bchips'),
      bv = $('#balv');
    if (ch && !ch.dataset.bet) {
      if (S.chips < 1) {
        S.chips = 1;
        bs.bstart--;
        paint();
        toast('Out of chips: the house spots you one');
      }
      const mu = +ch.dataset.mult || 1;
      ch.querySelectorAll('.bchip').forEach(x => (x.disabled = +x.dataset.b * mu > S.chips));
    }
    if (bv && !$('#stage .fb').dataset.done) bv.textContent = S.chips - ((ch && +ch.dataset.bet) || 0);
  }
  if (p.m === 'mkt') mktResume();
}
function switchTo(m, then) {
  if (m === mode && !then) {
    if (!inProg && !parked) start();
    return;
  }
  if (parked && parked.m === m && !then) {
    mode = m;
    tabs();
    unpark();
    return;
  }
  const busy = inProg;
  if (busy)
    return askLeave(
      busy,
      () => {
        mktStop();
        inProg = null;
        parked = null;
        mode = m;
        tabs();
        then ? then() : start();
      },
      () => {
        if (parked) {
          mode = parked.m;
          tabs();
          unpark();
        }
      }
    );
  mode = m;
  tabs();
  then ? then() : start();
}
let leaveDlg = null,
  leaveYes = null,
  leaveNo = null;
function askLeave(m, yes, no) {
  leaveYes = yes;
  leaveNo = no;
  $('#lvh').textContent =
    m === 'mkt'
      ? 'Leave the shop?'
      : m === 'run'
        ? 'Leave this run?'
        : m === 'bet'
          ? 'Leave the table?'
          : m === 'pet'
            ? 'Leave your pet?'
            : m === 'wit'
              ? 'Leave the case?'
              : 'Leave this set?';
  $('#lvp').textContent =
    (m === 'mkt'
      ? 'The customers so far still count toward your words.'
      : (bs && bs.replay && m === 'bet') || (run && run.s && run.s.replay && m === 'run')
        ? 'This replay is practice: nothing to lose.'
        : 'Your answers so far still count toward your words.') +
    (rlN() ? ' Your replay list will be cleared.' : '');
  if (leaveDlg.showModal) {
    if (!leaveDlg.open) leaveDlg.showModal();
  } else leaveDlg.setAttribute('open', '');
  $('#lvgo').focus(); // Leave is the default: you asked to leave
}
function closeLeave(ok) {
  const f = ok ? leaveYes : leaveNo;
  leaveYes = leaveNo = null;
  if (leaveDlg.close) leaveDlg.close();
  else leaveDlg.removeAttribute('open');
  if (f) f();
  if (ok) progCheck(); // left a round: the same check as an end screen (core/progression.js)
}
let topEl = null;
// on phones the Pet page's trackers sit just above the game: scroll to them, not past them
const toGame = () => {
  const ms = document.getElementById('mstats'),
    el = ms && !ms.hidden ? ms : stageEl,
    r = el.getBoundingClientRect(),
    hh = topEl.offsetHeight;
  if (r.top >= hh && r.top < innerHeight * 0.45) return;
  el.scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'start'
  });
};
function practise(oid) {
  switchTo('cards', () => {
    S.setup = S.setup || {};
    S.setup.cards = { ...setupOf('cards'), t: oid };
    shareT(oid);
    start();
  });
  toGame();
}
function start() {
  rPrev = null;
  dPrev = null;
  RL = null;
  if (parked && !inProg) parked = null;
  stageEl.style.minHeight = '';
  look('');
  if ((mode === 'pet' && !hasPet()) || (mode === 'wit' && !hasWit()) || phoneOff(mode) || !modeOn(mode)) {
    mode = 'cards';
    tabs();
  }
  if (SETM.includes(mode)) setup(mode);
  else if (mode === 'col') colStart();
}
