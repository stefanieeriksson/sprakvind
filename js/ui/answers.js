// ui/answers.js: The result box after answering and the four answer tiles (options, fitTiles).

const ruleOut = b => {
  b.disabled = true;
  b.classList.add('out');
};
// the row under a question that holds the Next / Check buttons
function actRow() {
  $('#stage').insertAdjacentHTML('beforeend', '<div class="act"><div class="nx"></div></div>');
}
const noId = h => h.replace(/ id="[^"]*"/g, '');
const ghost = h => `<span class="ghost" aria-hidden="true" inert>${noId(h)}</span>`;
function fbSlot(placeholder, before, after) {
  const st = $('#stage');
  fbRelease();
  let act = st.querySelector('.act');
  if (!act) {
    st.insertAdjacentHTML('beforeend', '<div class="act"><div class="nx"></div></div>');
    act = st.querySelector('.act');
  }
  act.querySelector('.nx').innerHTML =
    `<div class="nb">${before || ''}</div><div class="na">${after ? ghost(after) : ''}</div>`;
  st.insertAdjacentHTML(
    'beforeend',
    `<div class="fb"><div class="hid" aria-hidden="true">${noId(placeholder)}</div><div class="cur"></div></div>`
  );
  fbOverlay();
}
function fill(html, btns) {
  const st = $('#stage'),
    f = st.querySelector('.fb');
  f.dataset.done = 1;
  f.querySelector('.cur').innerHTML = html;
  const nx = st.querySelector('.act .nx');
  if (nx) {
    const nb = nx.querySelector('.nb'),
      na2 = nx.querySelector('.na');
    if (nb) nb.classList.add('off');
    if (na2) na2.innerHTML = btns || '';
  }
  nxOver();
  fbOverlay();
}
// the result card and Next wait until the game's own animation has finished (Run's runner, the Casino's chips),
// so they never cover it mid-move. fbHold() before fill(); fbRelease() when the animation is done (or after ms).
let fbT = 0;
function fbHold(ms) {
  const st = $('#stage');
  clearTimeout(fbT);
  st.classList.add('fbwait');
  fbT = setTimeout(fbRelease, ms == null ? 3000 : ms); // never longer than that, whatever happens to the animation
}
function fbRelease() {
  clearTimeout(fbT);
  const st = $('#stage');
  if (st && st.classList.contains('fbwait')) {
    st.classList.remove('fbwait');
    if (typeof legend === 'function') legend();
  }
}
// laptops and tablets: in Run and the Casino the result card, with Replay list and Next under it, sits over the
// right of the scene / table (full width on narrow tablets), so nothing below the answer tiles needs scrolling to
const FBO = { 'run-arc': '.rtrack', table: '.chd + *' };
function fbOverlay() {
  if (typeof PHONE === 'undefined' || PHONE.matches) return;
  const st = $('#stage'),
    sel = FBO[st.dataset.look];
  if (!sel) return;
  const fb = st.querySelector(':scope > .fb'),
    act = st.querySelector(':scope > .act'),
    at = st.querySelector(':scope > ' + sel);
  if (!fb || !at) return;
  let o = st.querySelector(':scope > .fbo');
  if (!o) {
    o = document.createElement('div');
    o.className = 'fbo';
    st.appendChild(o);
  }
  o.style.top = at.offsetTop + (st.dataset.look === 'run-arc' ? 14 : 0) + 'px';
  o.append(fb);
  if (act) o.append(act);
}
// phones: in Run and the Casino the Next button sits on top of the middle of the running scene / the betting table, so there's no scrolling
// phones (Dec 2026): Next stays in its normal row under the answers; tapping the scene / table moves on instead
// (games/run.js, games/casino.js). Kept as a no-op so the games' calls stay harmless.
function nxOver() {
  return;
  const st = $('#stage'),
    b = st.querySelector('#nx'),
    lk = st.dataset.look;
  if (!b) return;
  const host =
      lk === 'run-arc' ? st.querySelector('.rtrack') : lk === 'table' ? st.querySelector('.betrow') : null,
    ref = lk === 'run-arc' ? st.querySelector('#scene') : host;
  if (!host || !ref) return;
  host.classList.add('nxhost');
  host.appendChild(b);
  b.classList.add('nxover');
  b.style.top =
    Math.round(ref === host ? host.clientHeight / 2 : ref.offsetTop + ref.offsetHeight / 2) + 'px';
}
// the answer piece by piece (the Market and Trains, Dec 2026): each piece you picked is right (green ✓), wrong (red ✗,
// then the right one) or not asked for, and anything you left out shows as missing. {k: 'ok' | 'bad' | 'miss' |
// 'extra', a: your piece, b: the right one (text), tl: the pieces are in the language being learned}
const vChip = x => {
  const w = t => `<span${x.tl === false ? '' : ` lang="${LANG.code}"`}>${esc(t)}</span>`;
  return x.k === 'ok'
    ? `<span class="vc ok"><i aria-hidden="true">✓</i>${w(x.a)}</span>`
    : x.k === 'miss'
      ? `<span class="vc miss"><i aria-hidden="true">+</i>${w(x.b)}<small>missing</small></span>`
      : x.k === 'extra'
        ? `<span class="vc bad"><i aria-hidden="true">✗</i><s>${w(x.a)}</s><small>not asked for</small></span>`
        : `<span class="vc bad"><i aria-hidden="true">✗</i><s>${w(x.a)}</s>${x.b != null ? `<span class="vto" aria-label="should be">→</span><b>${w(x.b)}</b>` : ''}</span>`;
};
const vChips = (xs, lab) =>
  xs && xs.length
    ? `<div class="vchips">${lab ? `<span class="vlab">${lab}</span>` : ''}${xs
        .map((x, i) => [x, i])
        .sort((a, b) => (a[0].k === 'miss') - (b[0].k === 'miss') || a[1] - b[1]) // what you picked first, then what's missing
        .map(([x]) => vChip(x))
        .join('')}</div>`
    : '';
const B = (id, t, pri) => `<button${pri ? ' class="pri"' : ''} id="${id}">${t}</button>`;
const res = (kind, title, body, label) =>
  `<div class="res ${kind}">${label ? `<div class="rl">${label}</div>` : ''}<div class="rh">${kind === 'good' || kind === 'bad' ? `<span class="ri" aria-hidden="true">${kind === 'good' ? '✓' : '✗'}</span>` : ''}<span>${title}</span></div>${body ? `<div class="rb">${body}</div>` : ''}</div>`;
// answer tiles: four equal tiles, each its own colour and shape; long answers shrink to fit, tiles never resize
const SHP = [
  '<circle cx="10" cy="10" r="7"/>',
  '<path d="M10 2.6 17.6 16.4H2.4z"/>',
  '<path d="M10 2.2 16.8 6.1v7.8L10 17.8 3.2 13.9V6.1z"/>',
  '<path d="m10 1.8 2.5 5.3 5.8.7-4.3 4 1.1 5.7L10 14.7l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z"/>'
];
const SHN = ['Circle', 'Triangle', 'Hexagon', 'Star'];
// six answers (the first round): two more shapes; their colours are .six .t4 / .t5 in css/05-game-common.css
const SHP6 = SHP.concat(
    '<rect x="3.2" y="3.2" width="13.6" height="13.6" rx="1.2"/>',
    '<path d="M7.3 2.2h5.4v5.1h5.1v5.4h-5.1v5.1H7.3v-5.1H2.2V7.3h5.1z"/>'
  ),
  SHN6 = SHN.concat('Square', 'Cross');
function fitTiles(bx) {
  if (!bx) return;
  for (const b of bx.querySelectorAll('.tile')) {
    const t = b.querySelector('.tx');
    if (!t) continue;
    const cs = getComputedStyle(b),
      room = b.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    if (room <= 0) continue;
    t.classList.remove('hy', 'brk');
    const over = () => t.scrollHeight > room + 0.5 || t.scrollWidth > t.clientWidth + 1;
    let f = 20;
    t.style.fontSize = f + 'px';
    while (over() && f > 14) {
      f -= 0.5;
      t.style.fontSize = f + 'px';
    }
    if (over()) {
      t.classList.add('hy');
      f = 17;
      t.style.fontSize = f + 'px';
      while (over() && f > 11.5) {
        f -= 0.5;
        t.style.fontSize = f + 'px';
      }
    }
    if (over()) t.classList.add('brk');
  }
}
const tileRO = new ResizeObserver(es => {
  for (const e of es) fitTiles(e.target);
});
try {
  document.fonts && document.fonts.ready.then(() => document.querySelectorAll('.tiles').forEach(fitTiles));
} catch (e) {}
function options(c, onDone, hide, hidden) {
  const st = $('#stage');
  const A = mcA(c),
    opts = mc(c).filter(a => !(hide || []).includes(a));
  const L = c.dir === 'p' ? ` lang="${LANG.code}"` : '';
  st.insertAdjacentHTML(
    'beforeend',
    `<div class="opts tiles${opts.length === 6 ? ' six' : ''}${hidden ? ' slot hid' : ''}" role="group" aria-label="Answer options">${opts.map((a, i) => `<button class="tile t${i}" data-a="${esc(a)}" aria-label="${SHN6[i]}: ${esc(a)}"><svg class="shp" viewBox="0 0 20 20" aria-hidden="true">${SHP6[i]}</svg><span class="tx"${L}>${esc(String(a).replace(/(^|\s)(\S{1,5}) (\S{1,3})$/, '$1$2 $3'))}</span><span class="mk" aria-hidden="true"></span></button>`).join('')}</div>`
  );
  const bx = st.querySelector('.opts');
  fitTiles(bx);
  tileRO.observe(bx);
  bx.onclick = e => {
    const b = e.target.closest('button');
    if (!b || b.disabled || bx.dataset.done || bx.closest('.hid')) return;
    bx.dataset.done = 1;
    bx.classList.add('done');
    const ok = b.dataset.a === A;
    b.classList.add(ok ? 'ok' : 'bad');
    b.setAttribute(
      'aria-label',
      b.getAttribute('aria-label') + (ok ? ', your answer, correct' : ', your answer, wrong')
    );
    if (!ok) {
      const r = [...bx.children].find(x => x.dataset.a === A);
      if (r) {
        r.classList.add('ok');
        r.setAttribute('aria-label', r.getAttribute('aria-label') + ', the correct answer');
      }
    }
    [...bx.children].forEach(x => (x.disabled = true));
    onDone(ok, b.dataset.a);
  };
}
