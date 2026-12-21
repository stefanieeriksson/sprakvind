// ui/alts.js: The designs being tried out for one screen: small round buttons 1 2 3 on the screen itself (like in the syv repo).

// Every design of a screen has the same content in the same place; only the look differs. Which one is picked is kept on
// this device. A dropped design leaves a gap: nothing is renumbered. Settings → Testing hides the buttons (what is picked
// stays). They never show on the public address, where the first design is used. Meant for try/ branches and the preview:
// when a design is chosen, its list here goes, with the others' code and CSS.
const ALTS = {
  wel: ['1', '2', '3'], // the welcome screen (ui/welcome.js)
  aft: ['1', '2', '3'], // the screen after the first round (games/after-round.js)
  prg: ['1', '2', '3'] // the progress panel (ui/progress.js)
};
const ALT_KEY = 'sprakvind-designs';
let altS = {};
try {
  altS = JSON.parse(localStorage.getItem(ALT_KEY) || '{}') || {};
} catch (e) {}
const altKeep = () => {
  try {
    localStorage.setItem(ALT_KEY, JSON.stringify(altS));
  } catch (e) {}
};
const altsOn = () => !altS.off && !(typeof analyticsOn === 'function' && analyticsOn());
const altOf = k =>
  ALTS[k].includes(altS[k]) && !(typeof analyticsOn === 'function' && analyticsOn()) ? altS[k] : ALTS[k][0];
const altDots = k =>
  altsOn()
    ? `<div class="altd" role="group" aria-label="Design">${ALTS[k].map(v => `<button type="button" data-alt="${k}:${v}" aria-pressed="${v === altOf(k)}" title="Design ${v}">${v}</button>`).join('')}</div>`
    : '';
// what draws each screen again after a click
const ALT_DRAW = { wel: () => welRender(), aft: () => afterDraw(), prg: () => prgRender() };
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-alt]');
  if (!b) return;
  const [k, v] = b.dataset.alt.split(':');
  altS[k] = v;
  altKeep();
  ALT_DRAW[k]();
  const n = document.querySelector(`[data-alt="${b.dataset.alt}"]`);
  if (n) n.focus({ preventScroll: true });
});
// Settings → Testing: the switch, and the two screens that otherwise only show once
function altRows() {
  const el = $('#altrows');
  if (!el) return;
  if (typeof analyticsOn === 'function' && analyticsOn()) return (el.innerHTML = '');
  el.innerHTML = `<div class="xrow"><span class="xlab" id="altl">Design buttons<small>The round 1 2 3 on screens with more than one design. What you picked stays when they are hidden.</small></span><button type="button" class="xsw" id="altb" role="switch" aria-checked="${!altS.off}" aria-labelledby="altl"><i></i></button></div>
 <div class="xrow"><span class="xlab">See a screen again<small>They normally show once.</small></span><span class="altsee"><button type="button" class="xbtn" id="altwel">Welcome</button><button type="button" class="xbtn" id="altaft">After the first round</button></span></div>`;
  $('#altb').onclick = () => {
    altS.off = !altS.off;
    altKeep();
    altRows();
    if (stageEl.querySelector('.aft')) afterDraw();
  };
  $('#altwel').onclick = () => {
    closeSettings();
    openWelcome(false);
  };
  $('#altaft').onclick = () => {
    closeSettings();
    if (inProg) return toast('Leave the round first', true);
    afterShow(null, FR_CATS.find(c => c.id === (S.fr || {}).c) || FR_CATS[1]);
  };
}
