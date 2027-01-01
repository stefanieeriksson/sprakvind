// games/pairs-looks.js: The looks of Pairs (games/pairs.js) being tried out, picked with the round 1 2 3 buttons (ui/alts.js):
// 1 Laundry day (a pair of socks on the line), 2 Flowers (two of a kind in a vase), 3 DNA (a base pair in the helix).
//
// Her picks (1 Jan 2027). The same content in the same place in each: a scene on the start page, a strip above the board where
// every match adds a pair, and all of them together on the end screen. The tiles stay plain and light. Colours: css/45-pairs.css.
// A look: w (the width of one pair in a picture 62 high), item(i) (pair number i), odd() (what a miss shows for a moment),
// ghost(i) (a place still to fill, if it has those), back (the picture behind).

const PRL_INK = '#4a3b35';
let prlIds = 0; // every clip path on the page needs an id of its own

// ---------- 1: Laundry day ----------
const PRL_SOCK = 'M3 8h15v22c0 3 1 5 4 8l3 3c4 5 0 12-7 10-7-1-13-6-14-13-1-4-1-7-1-10z';
const PRL_SOCKC = [
  ['#e8636b', '#fff3dd'],
  ['#ffd34d', '#4c7fd1'],
  ['#4c7fd1', '#ffd34d'],
  ['#fff8ea', '#d64037'],
  ['#9b7fd1', '#ffcf4d'],
  ['#ff9f45', '#fff3dd'],
  ['#7fc8ef', '#9b4f8f'],
  ['#f28cb1', '#5a3f8f'],
  ['#7cc46a', '#fff3dd']
];
const PRL_KNIT = [
  c => `<path d="M0 19h34M0 27h34M0 35h34M0 43h34" stroke="${c}" stroke-width="3.500"/>`,
  c =>
    `<g fill="${c}">${[
      [7, 19],
      [14, 23],
      [7, 28],
      [14, 32],
      [9, 37],
      [17, 40]
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2"/>`)
      .join('')}</g>`,
  c =>
    `<path d="M1 22l4-4 4 4 4-4 4 4 4-4M1 31l4-4 4 4 4-4 4 4 4-4" fill="none" stroke="${c}" stroke-width="2.400"/>`,
  c => `<path d="M10.500 16l5 7-5 7-5-7zM12 31l5 6-5 6-5-6z" fill="${c}"/>`,
  c =>
    `<path d="M10.500 27c-9-6-4-12 0-8 4-4 9 2 0 8z" fill="${c}"/><path d="M0 34h34" stroke="${c}" stroke-width="2"/>`,
  c => `<path d="M7 8v46M13 8v46M19 30v24" stroke="${c}" stroke-width="2.400"/>`
];
function prlSock(x, i, tilt) {
  const [a, b] = PRL_SOCKC[i % PRL_SOCKC.length],
    id = 'prs-k' + ++prlIds;
  return (
    `<g transform="translate(${x} 0) rotate(${tilt} 10 6)"><clipPath id="${id}"><path d="${PRL_SOCK}"/></clipPath>` +
    `<path d="${PRL_SOCK}" fill="${a}"/><g clip-path="url(#${id})">${PRL_KNIT[(i * 5 + Math.floor(i / 6)) % PRL_KNIT.length](b)}` +
    `<path d="M2 8h17v5.500H2z" fill="${b}"/><circle cx="27" cy="48" r="7" fill="${b}"/></g>` +
    `<path d="${PRL_SOCK}" fill="none" stroke="${PRL_INK}" stroke-width="1.700" stroke-linejoin="round"/>` +
    `<rect x="8.500" y="1" width="4" height="11" rx="1.200" fill="#d9a35b" stroke="${PRL_INK}" stroke-width="1.200"/></g>`
  );
}
// ---------- 2: Flowers, from the side ----------
const PRL_FAN = (c, n, rx) =>
  Array.from({ length: n }, (_, k) => {
    const a = -70 + (140 * k) / (n - 1);
    return `<ellipse cy="-5.500" rx="${rx}" ry="7" transform="rotate(${a} 0 4)" fill="${c}"/>`;
  }).join('');
const PRL_BELL = 'M-3.600 4.500q-.400-8 3.600-8t3.600 8l-1.800-1.500-1.800 1.500-1.800-1.500z';
const PRL_BLOOM = [
  () => '<path d="M-7-9l3.500 4L0-10l3.500 5L7-9v8q0 8-7 8t-7-8z" fill="#e8636b"/>',
  () => PRL_FAN('#fff', 7, 2.6) + '<path d="M-5 4a5 5 0 0 1 10 0z" fill="#ffc933"/>',
  () =>
    '<path d="M-10-5q5-5 10-1 5-4 10 1 0 11-10 12-10-1-10-12z" fill="#ff7f3f"/><path d="M-4 1q4-4 8 0" fill="none" stroke="#4a3b35" stroke-width="2"/>',
  () =>
    `<g fill="#7f9df0"><path d="${PRL_BELL}" transform="translate(-6 2)"/><path d="${PRL_BELL}" transform="translate(6 2)"/><path d="${PRL_BELL}" transform="translate(0 -4)"/></g>`,
  () =>
    `<g fill="#a982dd">${[4, 0, -4, -8]
      .map(
        (y, k) =>
          `<ellipse cx="-2.600" cy="${y}" rx="${3.6 - k * 0.4}" ry="2.600"/><ellipse cx="2.600" cy="${y}" rx="${3.6 - k * 0.4}" ry="2.600"/>`
      )
      .join('')}<ellipse cy="-11.500" rx="2" ry="2.600"/></g>`,
  () => PRL_FAN('#ffcf3a', 8, 2.3) + '<path d="M-5.500 4a5.500 5.500 0 0 1 11 0z" fill="#8a5a32"/>',
  () => PRL_FAN('#f28cb1', 5, 3.6) + '<path d="M-3 4.500a3 3 0 0 1 6 0z" fill="#7cae5a"/>'
];
const PRL_VASE = [
  'M19 38h12v5q6 3 6 9 0 8-12 8t-12-8q0-6 6-9z',
  'M15 39h20l-3 21H18z',
  'M21 36h8v8l5 5v11H16V49l5-5z',
  'M14 42h22q2 18-11 18T14 42z'
];
const PRL_VASEC = ['#7fc8ef', '#fff3dd', '#f7a8a0', '#c9b6ea', '#ffe08a'];
function prlVase(i, a, b, sad) {
  const g = (k, x, y, r) =>
    `<g transform="translate(${x} ${y}) rotate(${r})" stroke="${PRL_INK}" stroke-width="1.100" stroke-linejoin="round">${PRL_BLOOM[k % PRL_BLOOM.length]()}</g>`;
  return (
    `<path d="${sad ? 'M25 42Q24 22 14 22 7 23 8 31M26 42q1-18 9-26' : 'M25 42Q22 28 14 19M26 42q2-16 10-25'}" fill="none" stroke="#5a9a4a" stroke-width="2.200" stroke-linecap="round"/>` +
    `<path d="M24 33q-9 1-10-5 8-2 10 5zM28 31q8 1 10-5-8-2-10 5z" fill="#7cc46a"/>` +
    (sad ? g(a, 8, 33, 175) : g(a, 14, 16, -14)) +
    g(b, 36, 13, 12) +
    `<path d="${PRL_VASE[i % PRL_VASE.length]}" fill="${PRL_VASEC[i % PRL_VASEC.length]}" stroke="${PRL_INK}" stroke-width="1.700" stroke-linejoin="round"/>` +
    `<path d="M20 48v6" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`
  );
}
// ---------- 3: DNA ----------
const PRL_TURN = (2 * Math.PI) / 10; // ten pairs to a turn
const prlY = (i, up) => 31 + up * 24 * Math.sin(i * PRL_TURN);
function prlStrands(i, ghost) {
  const line = up =>
    Array.from(
      { length: 7 },
      (_, k) => `${k ? 'L' : 'M'}${((26 * k) / 6).toFixed(1)} ${prlY(i + k / 6, up).toFixed(1)}`
    ).join('');
  return `<g fill="none" stroke-width="5" stroke-linecap="round"${ghost ? ' opacity=".28"' : ''}><path d="${line(-1)}" stroke="#e0559a"/><path d="${line(1)}" stroke="#4a3fb0"/></g>`;
}
const PRL_BASE = [
  ['#ff7a59', '#ffcf3a'],
  ['#35b6d6', '#a982dd'],
  ['#ffcf3a', '#ff7a59'],
  ['#a982dd', '#35b6d6']
];
function prlRung(i, off) {
  const a = prlY(i + 0.5, 1),
    b = prlY(i + 0.5, -1),
    [p, q] = PRL_BASE[off ? 0 : (i * 7 + Math.floor(i / 3)) % 4],
    half = (y, x, c) =>
      `<path d="M${13 + x} ${y.toFixed(1)}V${(31 + (off ? Math.sign(y - 31) * 5 : 0)).toFixed(1)}" stroke="#221d52" stroke-width="9"/><path d="M${13 + x} ${y.toFixed(1)}V${(31 + (off ? Math.sign(y - 31) * 5 : 0)).toFixed(1)}" stroke="${c}" stroke-width="6"/>`;
  return (
    half(a, off ? -4 : 0, p) +
    half(b, off ? 4 : 0, off ? p : q) +
    (off ? '' : '<circle cx="13" cy="31" r="3" fill="#fff" stroke="#221d52" stroke-width="1.500"/>')
  );
}

const PRL = {
  1: {
    w: 52,
    item: i => prlSock(1, i, 2) + prlSock(20, i, -3),
    odd: i => prlSock(1, i + 2, 5) + prlSock(20, i + 6, -7),
    back: '<svg viewBox="0 0 720 100" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="640" cy="24" r="17" fill="#ffd34d"/><g fill="#fff"><path d="M70 52a13 13 0 0 1 22-9 16 16 0 0 1 30 3 11 11 0 0 1 2 21H76a9 9 0 0 1-6-15zM430 40a10 10 0 0 1 17-7 13 13 0 0 1 24 3 9 9 0 0 1 1 17h-36a8 8 0 0 1-6-13z"/></g><path d="M0 84q120-22 260-6t250-4 210 2v24H0z" fill="#b9dd9a"/><path d="M0 93q180-14 380-3t340-5v15H0z" fill="#9ccc7c"/></svg>'
  },
  2: {
    w: 50,
    item: i => prlVase(i, i, i),
    odd: i => prlVase(i, i + 2, i + 5, true),
    back:
      '<svg viewBox="0 0 720 100" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g stroke="#f3cbd9" stroke-width="10">' +
      Array.from({ length: 24 }, (_, k) => `<path d="M${15 + k * 30} 0v100"/>`).join('') +
      '</g></svg>'
  },
  3: {
    w: 26,
    item: i => prlStrands(i) + prlRung(i),
    odd: i => prlStrands(i, true) + prlRung(i, true),
    ghost: i => prlStrands(i, true),
    back:
      '<svg viewBox="0 0 720 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#cfcdf5" stroke-width="2">' +
      [
        [60, 24, 12],
        [150, 78, 7],
        [245, 30, 6],
        [330, 74, 14],
        [455, 22, 9],
        [540, 76, 6],
        [625, 34, 15],
        [690, 80, 7]
      ]
        .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`)
        .join('') +
      '</g></svg>'
  }
};
const prl = () => PRL[altOf('prs')];
// one pair as an element; cls: new (it comes in), odd (a miss) or ahead (still empty)
const prlHTML = (inner, cls) =>
  `<span class="prit${cls ? ' ' + cls : ''}"><svg viewBox="0 0 ${prl().w} 62" style="aspect-ratio:${prl().w}/62" aria-hidden="true">${inner}</svg></span>`;
const prlItems = n => Array.from({ length: n }, (_, i) => prlHTML(prl().item(i))).join('');

// ---------- the scene on the start page ----------
const prlHero = () =>
  `<div class="prsc hero">${prl().back}<div class="prrow">${prlItems(prl().w < 40 ? 30 : 14)}</div></div>`;
// another look: only the drawings and the colours change, what is picked on the page stays
function prlSkin() {
  stageEl.dataset.prl = altOf('prs');
  const h = $('#stage .prsc.hero'),
    d = $('#stage .prdots');
  if (h) h.outerHTML = prlHero();
  if (d) d.innerHTML = altDots('prs');
}

// ---------- the strip above the board ----------
const PRL_AHEAD = 24; // DNA: how much of the empty helix stands ready
const prlStrip = () =>
  `<div class="prsc" aria-hidden="true">${prl().back}<div class="prrow">${prl().ghost ? Array.from({ length: PRL_AHEAD }, (_, i) => prlHTML(prl().ghost(i), 'ahead')).join('') : ''}</div></div>`;
function prlPut(i, html) {
  const row = stageEl.querySelector('.prsc .prrow'),
    was = row.children[i];
  if (was) was.outerHTML = html;
  else row.insertAdjacentHTML('beforeend', html);
  const el = row.children[i],
    wide = row.parentNode.clientWidth,
    room = prl().ghost ? 3 * el.offsetWidth : 14;
  // no more room: the whole row moves on
  row.style.transform = `translateX(${-Math.max(0, el.offsetLeft + el.offsetWidth + room - wide)}px)`;
  return el;
}
// a match: pair number i comes in, and the two tiles fly to it
function prlAdd(i, els) {
  const L = prl(),
    row = stageEl.querySelector('.prsc .prrow'),
    now = new DOMMatrix(getComputedStyle(row).transform).m41,
    el = prlPut(i, prlHTML(L.item(i), 'new')),
    to = parseFloat((row.style.transform.match(/-?[\d.]+/) || [0])[0]),
    r = row.parentNode.getBoundingClientRect(),
    x = r.left + el.offsetLeft + el.offsetWidth / 2 + to,
    y = r.top + r.height / 2;
  if (L.ghost && row.children.length < i + PRL_AHEAD)
    row.insertAdjacentHTML('beforeend', prlHTML(L.ghost(row.children.length), 'ahead'));
  if (now !== to) row.classList.add('on');
  els.forEach(e => {
    const b = e.getBoundingClientRect();
    e.style.setProperty('--fx', Math.round(x - b.left - b.width / 2) + 'px');
    e.style.setProperty('--fy', Math.round(y - b.top - b.height / 2) + 'px');
    e.classList.add('fly');
  });
}
// a miss: two that don't belong together, for a moment
function prlOdd(i) {
  const L = prl(),
    el = prlPut(i, prlHTML(L.odd(i), 'odd'));
  setTimeout(() => {
    if (!el.isConnected) return; // a match has taken its place
    if (L.ghost) el.outerHTML = prlHTML(L.ghost(i), 'ahead');
    else el.remove();
  }, 900);
}
// ---------- the end: every pair of the round ----------
const prlAll = n =>
  n
    ? `<div class="prsc all${n > 40 ? ' many most' : n > 24 ? ' many' : ''}" aria-hidden="true">${prl().back}<div class="prrow">${prlItems(n)}</div></div>`
    : '';
