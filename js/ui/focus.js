// ui/focus.js: Focus mode (always on): during a round of Study Hall, Run, The Casino, El Mercado, Pocket pet or The witness, no side pane and a header with only "Språkvind" and ✕ Leave, which takes the place of Settings (in Test mode: ✕ beside Settings).
// On while a round is in progress (after Start); off on set-up and end screens, in the Garden and the Kiosk. ✕ Leave (or Esc) goes back to that
// game's start screen, the same in every game (21 Dec 2026, her call). It asks first only when something has been answered (askLeave).
// Språkvind does nothing during a round: it opens the progress panel between rounds (ui/progress.js).
let focOn = false;
const focWanted = () => !!inProg && isRound(inProg) && mode === inProg;
function focusSync() {
  const on = focWanted();
  document.documentElement.classList.toggle('tmode', !!(S && S.petTest)); // Settings shows beside ✕ only in Test mode
  if (on === focOn) return;
  focOn = on;
  document.documentElement.classList.toggle('focus', on);
  if (on) window.scrollTo({ top: 0, behavior: 'instant' }); // a round starts at the top, however far down Start was
  const b = document.getElementById('wlogo');
  if (b) {
    b.disabled = on;
    b.title = on ? '' : tr('Your progress');
  }
  if (typeof statsPlace === 'function') statsPlace();
  hdrFitSoon();
}
// ✕ Leave: back to the game's start screen; the first round has none of its own, so it goes to the Café
function focusLeave() {
  const m = inProg;
  if (!m) return focusSync();
  const first = frOn();
  askLeave(
    m,
    () => {
      mktStop();
      inProg = null;
      parked = null;
      if (first && gameIn('mkt')) return goCafe(7);
      start();
    },
    null
  );
}
$('#xleave').onclick = focusLeave;
{
  let q = false;
  const st = document.getElementById('stage');
  if (st)
    new MutationObserver(() => {
      if (q) return;
      q = true;
      requestAnimationFrame(() => {
        q = false;
        focusSync();
      });
    }).observe(st, { childList: true, subtree: true });
}
// phones: Next goes back to the top, so the new question shows (the answer card sits further down the screen)
document.addEventListener('click', e => {
  if (PHONE.matches && e.target.closest && e.target.closest('#nx'))
    window.scrollTo({ top: 0, behavior: 'instant' });
});
