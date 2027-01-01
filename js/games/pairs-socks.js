// games/pairs-socks.js: Laundry day, how Pairs (games/pairs.js) looks (her pick, 1 Jan 2027): every match hangs a pair of socks on a
// clothesline. The line is on the start page, in a strip above the board, and with every pair of the round on the end screen.
// The tiles stay plain and light. Colours: css/45-pairs.css. (Flowers and DNA were tried too: commit b40d3eb0.)

const PRL_INK = '#4a3b35';
let prlIds = 0; // every clip path on the page needs an id of its own

// ---------- the drawings ----------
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
// pair number i, in a picture 52 x 62; and what a miss shows for a moment: two odd socks
const prlPair = i => prlSock(1, i, 2) + prlSock(20, i, -3);
const prlOddPair = i => prlSock(1, i + 2, 5) + prlSock(20, i + 6, -7);
// the sky and the grass behind the line
const PRL_BACK =
  '<svg viewBox="0 0 720 100" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="640" cy="24" r="17" fill="#ffd34d"/><g fill="#fff"><path d="M70 52a13 13 0 0 1 22-9 16 16 0 0 1 30 3 11 11 0 0 1 2 21H76a9 9 0 0 1-6-15zM430 40a10 10 0 0 1 17-7 13 13 0 0 1 24 3 9 9 0 0 1 1 17h-36a8 8 0 0 1-6-13z"/></g><path d="M0 84q120-22 260-6t250-4 210 2v24H0z" fill="#b9dd9a"/><path d="M0 93q180-14 380-3t340-5v15H0z" fill="#9ccc7c"/></svg>';
// one pair as an element; cls: new (it comes in) or odd (a miss)
const prlHTML = (inner, cls) =>
  `<span class="prit${cls ? ' ' + cls : ''}"><svg viewBox="0 0 52 62" style="aspect-ratio:52/62" aria-hidden="true">${inner}</svg></span>`;
const prlItems = n => Array.from({ length: n }, (_, i) => prlHTML(prlPair(i))).join('');

// ---------- the scene on the start page ----------
const prlHero = () => `<div class="prsc hero">${PRL_BACK}<div class="prrow">${prlItems(14)}</div></div>`;
// ---------- the strip above the board ----------
const prlStrip = () => `<div class="prsc" aria-hidden="true">${PRL_BACK}<div class="prrow"></div></div>`;
function prlPut(i, html) {
  const row = stageEl.querySelector('.prsc .prrow'),
    was = row.children[i];
  if (was) was.outerHTML = html;
  else row.insertAdjacentHTML('beforeend', html);
  const el = row.children[i],
    wide = row.parentNode.clientWidth;
  // no more room: the whole row moves on
  row.style.transform = `translateX(${-Math.max(0, el.offsetLeft + el.offsetWidth + 14 - wide)}px)`;
  return el;
}
// a match: pair number i comes in, and the two tiles fly to it
function prlAdd(i, els) {
  const row = stageEl.querySelector('.prsc .prrow'),
    el = prlPut(i, prlHTML(prlPair(i), 'new')),
    to = parseFloat((row.style.transform.match(/-?[\d.]+/) || [0])[0]),
    r = row.parentNode.getBoundingClientRect(),
    x = r.left + el.offsetLeft + el.offsetWidth / 2 + to,
    y = r.top + r.height / 2;
  els.forEach(e => {
    const b = e.getBoundingClientRect();
    e.style.setProperty('--fx', Math.round(x - b.left - b.width / 2) + 'px');
    e.style.setProperty('--fy', Math.round(y - b.top - b.height / 2) + 'px');
    e.classList.add('fly');
  });
}
// a miss: two that don't belong together, for a moment
function prlOdd(i) {
  const el = prlPut(i, prlHTML(prlOddPair(i), 'odd'));
  setTimeout(() => el.remove(), 900); // a match may have taken its place already
}
// ---------- the end: every pair of the round ----------
const prlAll = n =>
  n
    ? `<div class="prsc all${n > 40 ? ' many most' : n > 24 ? ' many' : ''}" aria-hidden="true">${PRL_BACK}<div class="prrow">${prlItems(n)}</div></div>`
    : '';
