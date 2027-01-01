// games/verbs-plain.js: Plain (games/verbs.js; her OK, 1 Jan 2027): a layout of its own for a round, without a picture or a world.
//
// The question and its three places run across the middle; the loose pieces stand over and under them, each group by its own place, so
// that a piece never has far to go. A correct sentence snaps together and is gone (there is no safe place), and the pieces further out
// move a step in: the board closes around the middle. When the verb is done, all its sentences come up as plain text, with the endings
// marked; a click or Enter goes on. How you play is games/verbs.js's, unchanged.
// The places are worked out here (plLay) and set as --x and --y on every piece; the rest is css/48-verbs-plain.css.

// where a piece belongs at the start of a verb: over (-1) or under (1) the line, its lane, and how many steps from the line
function plHome(i, n, per) {
  const up = Math.floor(Math.ceil(n / per) / 2);
  return i < up * per
    ? { side: -1, lane: i % per, far: up - 1 - Math.floor(i / per) }
    : { side: 1, lane: (i - up * per) % per, far: Math.floor((i - up * per) / per) };
}
function plLay(box) {
  const s = vb,
    groups = [0, 1, 2].map(k => [...box.querySelectorAll(`.vbcols [data-c="${k}"]`)]),
    set = (k, v) => box.style.setProperty(k, typeof v === 'number' ? v.toFixed(1) + 'px' : v),
    wide = box.clientWidth,
    // the board is as high as the window leaves it
    high = Math.max(430, innerHeight - (box.getBoundingClientRect().top + scrollY) - 84),
    low = wide < high * 1.25, // a tablet held upright: one piece beside the other is too wide
    per = low ? 1 : 2,
    rows = Math.ceil(s.n / per),
    up = Math.floor(rows / 2),
    gap = high > 700 && !low ? 12 : low ? 8 : 10,
    line = 150; // the line in the middle: the question and the three places
  const ph = Math.max(38, Math.min(64, (high - line - 24) / rows - gap));
  set('--ph', ph);
  const many = [0, 1, 2].map(k => (s.given && k === vbAt() ? 1 : per)), // (a given verb is not among the loose pieces)
    lane = [12 + ph * 0.3, 12, 12].map((x, k) => x * (many[k] - 1)); // (the persons' shapes stick out)
  // as wide as the longest word of the group; smaller letters when the three don't fit beside each other
  box.classList.add('size');
  groups.flat().forEach(p => {
    p.firstChild.style.fontSize = '';
    p.firstChild.classList.remove('two');
  });
  let f = Math.min(22, ph * 0.38),
    w = [],
    between = 0;
  for (; ; f -= 0.5) {
    set('--pf', f);
    w = groups.map(g => Math.max(74, ...g.map(p => p.offsetWidth)) + 2);
    between = Math.min(84, (wide - w.reduce((a, x, k) => a + x * many[k] + lane[k], 0)) / 2);
    if (between >= 22 || f <= 13) break;
  }
  box.classList.remove('size');
  if (between < 22) {
    const room = wide - 44 - lane[0] - lane[1] - lane[2],
      all = w.reduce((a, x, k) => a + x * many[k], 0);
    w = w.map(x => (x * room) / all);
    between = 22;
  }
  const c = w.map((x, k) => x * many[k] + lane[k]), // the groups
    x0 = (wide - c[0] - c[1] - c[2] - 2 * between) / 2,
    left = [x0, x0 + c[0] + between, x0 + c[0] + c[1] + 2 * between],
    step = ph + gap,
    // the line in the middle of the window, as far as the rows let it
    top = Math.max(up * step, Math.min((high - line) / 2, high - line - (rows - up) * step));
  set('--high', Math.max(high, top + line + (rows - up) * step));
  set('--line', line);
  set('--top', top);
  set('--pc3', c.map(x => x.toFixed(1) + 'px').join(' '));
  set('--between', between);
  const at = open =>
    groups.forEach((g, k) => {
      const here = g
        .map((p, i) => ({ p, i, ...plHome(i, s.n, per) }))
        .filter(x => !s.cols[k][x.i].gone)
        .sort((a, b) => a.far - b.far);
      for (const x of here)
        x.now = here.filter(y => y.side === x.side && y.lane === x.lane && y.far < x.far).length;
      for (const x of here) {
        const alone = !here.some(y => y !== x && y.side === x.side && y.now === x.now),
          put = (n, v) => x.p.style.setProperty(n, v.toFixed(1) + 'px');
        put('--w', w[k]);
        put('--x', left[k] + (alone || !open ? (c[k] - w[k]) / 2 : x.lane * (w[k] + lane[k])));
        put(
          '--y',
          !open
            ? top + (line - ph) / 2
            : x.side < 0
              ? top - (x.now + 1) * step
              : top + line + gap + x.now * step
        );
      }
      box.style.setProperty('--w' + k, w[k].toFixed(1) + 'px');
    });
  // a new verb: the pieces come out of the line
  if (!box.dataset.laid) {
    box.dataset.laid = '1';
    at(false);
    void box.offsetWidth;
    box.classList.add('laid');
  }
  at(true);
}
// one sentence as text: who, the verb with its ending marked, the rest; a click says it
const plRow = r =>
  `<li><button type="button" data-say="${esc(vbTalk(r))}" title="Listen" aria-label="Listen: ${esc(vbJoin(r.w))}"${vbLa()}>${r.w
    .map(
      (w, k) =>
        `<span class="k${k}${k === vbAt() ? ' verb' : ''}">${vbWord(w, k === vbAt() ? r.part : '')}</span>`
    )
    .join('')}</button><i>${r.star ? '★' : ''}</i><small>${esc(r.en)}</small></li>`;
const plList = rows => `<ol class="pllist">${rows.map(plRow).join('')}</ol>`;
// the verb is done: the whole list, until a click or Enter
async function plOpen(s) {
  const box = stageEl.querySelector('.vb');
  if (!box || !s.mix || s.q.k + 1 >= s.q.n) return; // (the last one is on the end screen)
  box.classList.add('whole');
  box.insertAdjacentHTML(
    'beforeend',
    `<section class="plall"><h3${vbLa()}>${esc(s.v.name || s.v.of)}</h3>${plList(s.rows)}<button type="button" class="pri" id="plgo">Go on</button></section>`
  );
  const go = $('#plgo');
  go.focus({ preventScroll: true });
  await new Promise(r => go.addEventListener('click', r, { once: true }));
}
// the three have snapped together: a flash of light, and they are gone, while the others move in
async function plGone(s, tray) {
  const box = stageEl.querySelector('.vb');
  plLay(box);
  if (vbCalm.matches || !tray.animate) return;
  await tray.animate(
    [
      { transform: 'none', opacity: 1, filter: 'brightness(1)' },
      { transform: 'scale(1.07)', opacity: 1, filter: 'brightness(1.35)', offset: 0.35 },
      { transform: 'scale(0.9)', opacity: 0, filter: 'brightness(1.1)' }
    ],
    { duration: 480, easing: 'ease-out', fill: 'forwards' }
  ).finished;
  tray.classList.remove('joined');
  tray.getAnimations().forEach(a => a.cancel());
  tray.querySelectorAll('.vbsock').forEach(el => (el.innerHTML = ''));
}
// another height of the window (the width is watched in games/verbs.js)
addEventListener('resize', () => {
  const box = mode === 'vrb' && vbTheme() === 'plain' && stageEl.querySelector('.vb:not(.vbdone)');
  if (box) vbFit();
});

VB_THEMES.plain = { name: 'Plain', fit: plLay, home: plGone, open: plOpen, list: plList };
