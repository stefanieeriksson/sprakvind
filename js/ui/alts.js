// ui/alts.js: The designs being tried out for one screen: small round buttons 1 2 3 on the screen itself (like in the syv repo).

// Every design of a screen has the same content in the same place; only the look differs. Which one is picked is kept on
// this device. A dropped design leaves a gap: nothing is renumbered. Settings → Testing hides the buttons (what is picked
// stays). They never show on the public address, where design 1 is used. Meant for try/ branches and the preview:
// when a design is chosen, its list here goes, with the others' code and CSS.
const ALTS = {
  wel: ['0', '1', '2', '3', '6', '6a', '6b', '6c', '6d', '6e', '9'], // the welcome screen (ui/welcome.js); 0 = the original (ui/welcome-original.js), 6 and 9 the town (ui/welcome-town.js)
  aft: ['1', '2', '3'], // the screen after the first round (games/after-round.js)
  prg: ['1', '2', '3', '4', '5', '6', '7'] // the progress panel (ui/progress.js); 4–7 other content (ui/progress-ideas.js)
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
// the public address: index.html sets up dataLayer there and nowhere else, before any script (core/analytics.js loads too late to ask)
const altPublic = () => !!window.dataLayer;
const altsOn = () => !altS.off && !altPublic();
const altOf = k => (ALTS[k].includes(altS[k]) && !altPublic() ? altS[k] : '1');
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
// Settings → Testing: the design buttons' switch and, in Test mode, the new start's screens again (they normally show once)
function altRows() {
  const el = $('#altrows');
  if (!el) return;
  if (altPublic()) return (el.innerHTML = '');
  const row = (lab, sub, btns) =>
      `<div class="xrow"><span class="xlab">${lab}<small>${sub}</small></span><span class="altsee">${btns}</span></div>`,
    btn = (id, t, off) =>
      `<button type="button" class="xbtn" id="${id}"${off ? ' disabled' : ''}>${t}</button>`,
    last = frLast();
  el.innerHTML =
    `<div class="xrow"><span class="xlab" id="altl">Design buttons<small>The round 1 2 3 on screens with more than one design. What you picked stays when they are hidden.</small></span><button type="button" class="xsw" id="altb" role="switch" aria-checked="${!altS.off}" aria-labelledby="altl"><i></i></button></div>` +
    (S.petTest
      ? `<div class="xrow"><span class="xlab" id="madl">Adaptive Market<small>The mix of customers in the goods shops follows how you do (games/market-adapt.js). The Chatty and Decoy switches are not used while it’s on.</small></span><button type="button" class="xsw" id="madb" role="switch" aria-checked="${!!S.mad}" aria-labelledby="madl"><i></i></button></div>` +
        row('Welcome screen', 'As on a first visit.', btn('altwel', 'Show')) +
        (frHas()
          ? row(
              'Play the first round again',
              'With questions you haven’t seen.',
              btn('altbet', 'Casino') + btn('altrun', 'Arcade')
            ) +
            row(
              'After your latest first round',
              last ? 'The screen that round ended on.' : `No first round played in ${LANG.name} yet.`,
              btn('altaft', 'Show', !last)
            )
          : '')
      : '');
  $('#altb').onclick = () => {
    altS.off = !altS.off;
    altKeep();
    altRows();
    if (stageEl.querySelector('.aft')) afterDraw();
  };
  if (!S.petTest) return;
  $('#madb').onclick = () => {
    S.mad = S.mad ? 0 : 1;
    save();
    altRows();
  };
  // not over a running round: that one is left first
  const go = (id, f) => {
    const b = $('#' + id);
    if (b)
      b.onclick = () => {
        closeSettings();
        inProg ? toast('Leave the round first', true) : f();
      };
  };
  go('altwel', () => openWelcome(false));
  go('altbet', () => frOpen('bet'));
  go('altrun', () => frOpen('run'));
  go('altaft', () => afterShow(last, frCat(last.log)));
}
