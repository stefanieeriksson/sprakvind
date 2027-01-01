// games/verbs-heist3.js: Heist 3 (games/verbs.js; her ask, 1 Jan 2027): the same game as every other theme, in another layout.
//
// No table and no side panel. A museum room at night, in three layers that share one left and one right edge: on the wall the safe place,
// the persons left and right of a glass case (one person on the left, several on the right); under it one line with the question and the
// sentence you are building, no bigger than the other pieces (her note); at the bottom the loose pieces at their own size, in three groups.
// The wall is plain; the lasers are only there for a moment after a mistake (her note).
// In the case stands one of Heist 2's things (HS2_LOOT, games/verbs-heist2.js), in the dark: every correct sentence turns the lamp up a
// little. With the last one it is in full light and the case comes forward, into the space the pieces have left, with what it is under it.
// How you play is games/verbs.js's, unchanged. Where things stand: css/48-verbs-heist3.css and hs3Fit here.

// ---------- the start page: Heist's city, graded like a film ----------
// every colour of the drawing by how light it is, on one scale from ink over wine and ember to paper, with a little of itself left
const HS3_SCALE = [
  [0, 12, 6, 10],
  [0.13, 32, 13, 24],
  [0.26, 66, 22, 38],
  [0.42, 118, 40, 48],
  [0.58, 176, 78, 58],
  [0.75, 222, 150, 88],
  [1, 250, 232, 200]
];
function hs3Grade(hex) {
  const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)),
    l = (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255,
    i = Math.max(
      1,
      HS3_SCALE.findIndex(s => s[0] >= l)
    ),
    [a, b] = [HS3_SCALE[i - 1], HS3_SCALE[i]],
    t = (l - a[0]) / (b[0] - a[0]);
  return (
    '#' +
    [0, 1, 2]
      .map(k =>
        Math.round((a[k + 1] + (b[k + 1] - a[k + 1]) * t) * 0.86 + c[k] * 0.14)
          .toString(16)
          .padStart(2, '0')
      )
      .join('')
  );
}
const hs3World = () => vaSvg(1200, 620, hsWorld().replace(/#[0-9a-f]{6}\b/gi, hs3Grade), 'vbart');

// ---------- a round ----------
// the glass case: a lamp, the thing in it, the cabinet it stands on
const hs3Case = (i, id = 'hs3') =>
  `<svg viewBox="0 0 450 150" aria-hidden="true"><defs><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d9a6"/><stop offset=".75" stop-color="#b9673f"/><stop offset="1" stop-color="#6a2c2a"/></linearGradient><linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1a22"/><stop offset="1" stop-color="#1a0a10"/></linearGradient><radialGradient id="${id}g"><stop offset="0" stop-color="#ffe9c2" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9c2" stop-opacity="0"/></radialGradient></defs>` +
  `<path d="M6 8h438v102H6z" fill="#14080d"/><path class="h3glow" d="M6 8h438v102H6z" fill="url(#${id}b)"/><ellipse class="h3glow" cx="225" cy="22" rx="190" ry="64" fill="url(#${id}g)"/>` +
  `<g class="h3thing"><ellipse cx="225" cy="106" rx="176" ry="5" fill="#000" opacity=".4"/><g transform="translate(13.500 17.300) scale(.94 .97)">${HS2_LOOT[i][1]}</g></g>` +
  // glass: its edges, and the window of another room in it
  `<path d="M34 8h46L46 110H6V92z" fill="#fff" opacity=".035"/><path d="M96 8h14L74 110H60z" fill="#fff" opacity=".035"/><g fill="none" stroke="#d3a24c"><path d="M6 8h438v102H6z" stroke-width="1.600"/></g><path d="M0 2h450v6H0z" fill="#8b6430"/><path d="M0 2h450v1.500H0z" fill="#e6c07a"/>` +
  `<path d="M0 110h450v5H0z" fill="#a67a3a"/><path d="M0 110h450v1.500H0z" fill="#f0d196"/><path d="M8 115h434v35H8z" fill="url(#${id}c)"/></svg>`;
const hs3Dark = s => {
  const q = s.n ? s.i / s.n : 0;
  stageEl.style.setProperty('--lit', q.toFixed(3));
};
// one person on the left wall, several on the right; in two halves when one side would be all but empty
function hs3Walls(s) {
  const many = s.rows.map(r => (vbD().persons[r.p] || {}).g === 'p'),
    n = many.filter(Boolean).length,
    half = Math.ceil(s.n / 2),
    right = i => (n < 2 || s.n - n < 2 ? i >= half : many[i]),
    at = [0, 0];
  stageEl.querySelectorAll('.vbsafe li').forEach((li, i) => {
    const k = right(i) ? 1 : 0;
    li.style.setProperty('--side', k ? 3 : 1);
    li.style.setProperty('--at', ++at[k]);
    li.dataset.wall = k ? 'right' : 'left';
  });
}
// the set on top: a line for every verb
function hs3Set() {
  const p = stageEl.querySelector('.prog');
  if (!p || !vb || !vb.q) return;
  let x = p.querySelector('.h3set');
  if (!x) {
    x = document.createElement('div');
    x.className = 'h3set';
    x.setAttribute('aria-hidden', 'true');
    x.innerHTML = vb.q.verbs.map(() => '<i></i>').join('');
    p.append(x);
  }
  [...x.children].forEach((d, i) => (d.className = i < vb.q.k ? 'on' : i === vb.q.k ? 'now' : ''));
}
// The sizes. The loose pieces are as wide as their words; each group is as narrow as it can be in the fewest rows that fit side by side.
// The three places of the sentence are as wide as the longest word that can come there
function hs3Fit(box) {
  const px = v => parseFloat(v) || 0,
    cols = box.querySelector('.vbcols'),
    tray = box.querySelector('.vbtray'),
    groups = [...cols.children].map(g => [...g.querySelectorAll('.vbp')]),
    gaps = [...cols.children].map(g => px(getComputedStyle(g).columnGap)),
    wide = cols.clientWidth,
    between = Math.max(20, wide * 0.03);
  groups.flat().forEach(p => (p.firstChild.style.fontSize = ''));
  const ws = groups.map(g => g.map(p => Math.ceil(p.getBoundingClientRect().width) + 1)),
    // how many rows a group has at a width, and the narrowest width for a number of rows
    rows = (l, w, gap) =>
      l.reduce(([r, x], p) => (x && x + gap + p > w ? [r + 1, p] : [r, x ? x + gap + p : p]), [1, 0])[0],
    least = (l, r, gap) => {
      let a = Math.max(...l),
        b = l.reduce((x, y) => x + y + gap, 0);
      while (b - a > 2) {
        const m = (a + b) / 2;
        if (rows(l, m, gap) <= r) b = m;
        else a = m;
      }
      return Math.ceil(b) + 1;
    };
  let w = null;
  for (let r = 1; r < 10; r++) {
    w = ws.map((l, k) => least(l, r, gaps[k]));
    if (w.reduce((x, y) => x + y, 0) + 2 * between <= wide) break;
  }
  box.style.setProperty('--c3', w.map(x => x + 'px').join(' '));
  box.style.setProperty('--between', between + 'px');
  // the sentence
  const ph = tray.querySelector('.vbsock').clientHeight,
    from = groups.map(g => parseFloat(getComputedStyle(g[0]).fontSize)),
    text = groups.map(g => Math.max(...g.map(p => p.firstChild.scrollWidth)) + 3),
    room = tray.parentNode.clientWidth * 0.6 - 2 * px(getComputedStyle(tray).columnGap);
  let big = from[0];
  const need = f => text.map((t, k) => (t * f) / from[k] + ph * 0.34 + 34);
  while (big > 15 && need(big).reduce((x, y) => x + y, 0) > room) big -= 1;
  box.style.setProperty('--big', big.toFixed(1) + 'px');
  box.style.setProperty(
    '--t3',
    need(big)
      .map(x => Math.ceil(x) + 'px')
      .join(' ')
  );
  // the safe place: three columns in every row, so that the endings stand under each other, and one size of word in all of them
  const li = box.querySelector('.vbsafe li'),
    takes = f => text.map((t, k) => (t * f) / from[k] + li.clientHeight * 0.3 + 15);
  let f = Math.min(li.clientHeight * 0.42, 20);
  while (f > 12.5 && takes(f).reduce((x, y) => x + y, 0) > li.clientWidth - 8) f -= 0.25;
  const one = takes(f);
  box.style.setProperty('--lf', f.toFixed(2) + 'px');
  box.style.setProperty(
    '--l3',
    vbShare(
      li.clientWidth - 8,
      one,
      one.map((x, k) => (k && k !== vbAt() ? x * 0.6 : x)),
      vbAt() === 2 ? [3.6, 3.6, 2.8] : [2.6, 3.1, 4.3]
    )
      .map(x => `minmax(0, ${x.toFixed(1)}fr)`)
      .join(' ')
  );
}
// the whole verb stands there: full light, and what it is. A click goes on
async function hs3Open(s) {
  const box = stageEl.querySelector('.vb'),
    say = stageEl.querySelector('.h3what');
  if (!box || !say) return;
  box.classList.add('whole');
  say.textContent = HS2_LOOT[hs2Which(s)][0];
  // forward: as large as the room between the wall and the bottom of the board lets it be
  const c = stageEl.querySelector('.vbfx').getBoundingClientRect(),
    b = box.getBoundingClientRect(),
    top = stageEl.querySelector('.vbplay').getBoundingClientRect().top,
    low = Math.min(b.bottom, innerHeight) - 12,
    z = Math.max(1, Math.min(2, (low - top) / c.height, (b.width * 0.94) / c.width));
  if (z > 1.1) {
    box.style.setProperty('--z', z.toFixed(3));
    box.style.setProperty('--down', (top + (low - top - c.height * z) / 2 - c.top).toFixed(0) + 'px');
  }
  await Promise.race([vbWait(3400), new Promise(r => box.addEventListener('click', r, { once: true }))]);
}

VB_THEMES.heist3 = {
  name: 'Heist 3',
  mix: true,
  cols: ['#8ea8cf', '#f4ecdc', '#d8a548', '#1a0b11'],
  title: 'Heist',
  line: 'In and out before sunrise.',
  places: VB_THEMES.heist.places,
  unit: 'Vault',
  go: 'Break in',
  done: VB_THEMES.heist2.done,
  world: hs3World,
  spots: VB_THEMES.heist.spots,
  room: () =>
    '<svg class="h3las" viewBox="0 0 1400 820" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90 1400 330M0 420 1400 150M0 560 1400 700M260 0 90 820M1190 0 1330 820M760 0 540 820"/></svg>',
  dress: hs3Set,
  fx: (s, el) => {
    el.innerHTML = hs3Case(hs2Which(s)) + '<p class="h3what"></p>';
    hs3Walls(s);
    hs3Dark(s);
    hs3Set();
  },
  fit: hs3Fit,
  step: hs3Dark,
  open: hs3Open,
  fin: (s, k) =>
    `<div class="h3fin">${hs3Case(hs2Which(s, k), 'h3f' + k)}<p>${esc(HS2_LOOT[hs2Which(s, k)][0])}</p></div>`
};
