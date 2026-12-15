// ui/focus.js: Focus mode (always on): during a round of Study Hall, Run, The Casino, El Mercado, Pocket pet or The witness, no side pane and a header with only "Språkvind" and Settings.
// On while a round is in progress (after Start); off on set-up and end screens, in the Garden and the Kiosk. Clicking "Språkvind" then asks "Leave this…?" and goes back to that game's set-up screen.
let focOn = false;
const focWanted = () => !!inProg && isRound(inProg) && mode === inProg;
function focusSync() {
  const on = focWanted();
  if (on === focOn) return;
  focOn = on;
  document.documentElement.classList.toggle('focus', on);
  if (on) window.scrollTo({ top: 0, behavior: 'instant' }); // a round starts at the top, however far down Start was
  const b = document.getElementById('wlogo');
  if (b) {
    b.title = tr(on ? 'Leave this round' : 'Welcome screen');
    if (on) b.removeAttribute('aria-haspopup');
    else b.setAttribute('aria-haspopup', 'dialog');
    const sr = b.querySelector('.sr');
    if (sr) sr.textContent = ' ' + tr(on ? '– leave this round' : '– welcome screen');
  }
  if (typeof statsPlace === 'function') statsPlace();
  hdrFitSoon();
}
// the logo while focused: leave the round for its set-up screen (the usual "Leave this…?" question)
function focusLeave() {
  const m = inProg;
  if (!m) return focusSync();
  askLeave(
    m,
    () => {
      mktStop();
      inProg = null;
      parked = null;
      start();
    },
    null
  );
}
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
