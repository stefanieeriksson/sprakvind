// games/verbs-picker.js: a small colour picker that speaks hex (Verbs' Adjust display, games/verbs.js; her wish, 1 Jan 2027: the
// browser's own shows RGB, and that can't be changed). pkOpen(the swatch, its colour, put) opens it over the swatch; put(hex) is called for
// every change. A click outside or Esc closes it. Styles: css/37-verbs.css.
const PK_HEX = /^#?([0-9a-f]{6})$/i;
// a typed code as #rrggbb, or '' while it isn't one yet
const pkCode = t => {
  const m = PK_HEX.exec(String(t).trim());
  return m ? '#' + m[1].toLowerCase() : '';
};
const pkHsv = hex => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255),
    v = Math.max(r, g, b),
    d = v - Math.min(r, g, b),
    h = !d ? 0 : v === r ? ((g - b) / d + 6) % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, v ? d / v : 0, v];
};
const pkOf = ([h, s, v]) =>
  '#' +
  [5, 3, 1]
    .map(n => {
      const k = (n + h / 60) % 6;
      return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))))
        .toString(16)
        .padStart(2, '0');
    })
    .join('');
let pkNow = null; // {el, by: the swatch, c: [hue, saturation, brightness], put}
function pkClose(back) {
  if (!pkNow) return;
  const { el, by } = pkNow;
  pkNow = null;
  el.remove();
  by.setAttribute('aria-expanded', 'false');
  if (back && by.isConnected) by.focus();
}
function pkShow(typed) {
  const { el, c } = pkNow,
    hex = pkOf(c);
  el.style.setProperty('--hue', `hsl(${c[0]} 100% 50%)`);
  el.style.setProperty('--now', hex);
  const dot = el.querySelector('.pksv i');
  dot.style.left = c[1] * 100 + '%';
  dot.style.top = (1 - c[2]) * 100 + '%';
  el.querySelector('.pksv').setAttribute('aria-valuetext', hex);
  el.querySelector('.pkhue').value = c[0];
  if (!typed) el.querySelector('.pkhex').value = hex;
}
function pkSet(c, typed) {
  pkNow.c = c;
  pkShow(typed);
  pkNow.put(pkOf(c));
}
function pkOpen(by, hex, put) {
  const same = pkNow && pkNow.by === by;
  pkClose();
  if (same) return;
  const el = document.createElement('div');
  el.className = 'pk';
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', 'Colour');
  el.innerHTML =
    '<div class="pksv" tabindex="0" role="slider" aria-label="Shade: arrow keys" aria-valuenow="0"><i></i></div><input type="range" class="pkhue" min="0" max="359" aria-label="Colour"><div><i class="pknow"></i><input type="text" class="pkhex" maxlength="7" spellcheck="false" autocomplete="off" aria-label="Hex code"></div>';
  by.after(el);
  by.setAttribute('aria-expanded', 'true');
  pkNow = { el, by, c: pkHsv(hex), put };
  pkShow();
  const sv = el.querySelector('.pksv'),
    lim = x => Math.max(0, Math.min(1, x)),
    at = e => {
      const r = sv.getBoundingClientRect();
      pkSet([pkNow.c[0], lim((e.clientX - r.left) / r.width), 1 - lim((e.clientY - r.top) / r.height)]);
    };
  sv.onpointerdown = e => {
    sv.setPointerCapture(e.pointerId);
    at(e);
  };
  sv.onpointermove = e => sv.hasPointerCapture(e.pointerId) && at(e);
  el.querySelector('.pkhue').oninput = e => pkSet([Number(e.target.value), pkNow.c[1], pkNow.c[2]]);
  el.querySelector('.pkhex').oninput = e => {
    const h = pkCode(e.target.value);
    if (h) pkSet(pkHsv(h), true);
  };
  // its keys are its own: the game's arrows and Esc stay out of it
  el.onkeydown = e => {
    e.stopPropagation();
    if (e.key === 'Escape') return pkClose(true);
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!d || e.target !== sv) return;
    e.preventDefault();
    const [h, s, v] = pkNow.c;
    pkSet([h, lim(s + d[0] * 0.02), lim(v + d[1] * 0.02)]);
  };
  sv.focus({ preventScroll: true });
}
document.addEventListener('pointerdown', e => {
  if (pkNow && !pkNow.el.contains(e.target) && !pkNow.by.contains(e.target)) pkClose();
});
