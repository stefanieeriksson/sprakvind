// games/pet.js: Pocket pet: one creature for the account, its meters, growth, wardrobe and room colours.

// ================= Pocket pet =================
// One pet for the whole account: a round little creature you pick (kind and colour) and name. It speaks whichever
// language you practise, grows a day older on each day you visit (newborn in a basket, baby, small, half-grown, grown-up),
// and its four meters slowly drift down between visits. It never dies: at worst it sulks until you come back.
const PETM = ['food', 'energy', 'fun', 'clean'],
  PETL = { food: 'Food', energy: 'Energy', fun: 'Fun', clean: 'Clean' };
const PETMI = {
  food: '<path d="M4 13h16a8 8 0 0 1-16 0z"/><path d="M9 9c0-2 2-2 2-4M13 9c0-2 2-2 2-4"/>',
  energy: '<path d="M13 3 6 13h5l-1 8 7-10h-5z"/>',
  fun: '<circle cx="12" cy="12" r="7.5"/><path d="M5 10.5q7 3 14 0M12 4.5v15"/>',
  clean: '<path d="M12 4s-6 6.5-6 10.5a6 6 0 0 0 12 0C18 10.5 12 4 12 4z"/>'
};
// a 5th meter, Wishes, joins on difficulty levels 3 and 4 (random demands: a story, a photo, a dance…)
const PETM5 = PETM.concat(['wish']);
PETL.wish = 'Wishes';
PETMI.wish = '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>';
let PWISH = false; // show the Wishes meter (set from the chosen difficulty)
const NEEDM = {
  eat: 'food',
  drink: 'food',
  sleep: 'energy',
  play: 'fun',
  run: 'fun',
  swim: 'clean',
  wash: 'clean',
  read: 'fun',
  listen: 'fun'
};
const CLASH = [
  ['play', 'run', 'swim'],
  ['swim', 'drink', 'wash']
];
const clash = (a, b) =>
  a === b || CLASH.concat((PACK.pet && PACK.pet.near) || []).some(g => g.includes(a) && g.includes(b));
// the four levels of "How tricky?": level 1 = the language file's first care verbs; each verb may say which level it joins
// ("lv") and which meter it fills ("m"); level 3 opens on day 3 (baby), level 4 on day 7 (small). See docs/pet-schema.md.
const PLV = [
  [1, 'Easy', 0],
  [2, 'Medium', 0],
  [3, 'Hard', 4],
  [4, 'Expert', 7]
];
const vLv = k => {
  const v = PACK.pet && PACK.pet.verbs[k];
  return v && v.lv ? +v.lv : 1;
};
const needM = k => NEEDM[k] || ((PACK.pet && PACK.pet.verbs[k]) || {}).m || '';
// what the pet wanted, in the base language: "eat" (English base, from NEEDEN or the verb's meaning without "to"), or the Swedish meaning as it is ("lyssna på musik")
const needEn = k => {
  const m = ((PACK.pet && PACK.pet.verbs[k]) || {}).en;
  if (uiSv())
    return String(m || k)
      .replace(/[()]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  return NEEDEN[k] || String(m || k).replace(/^to /, '');
};
const petPool = L => {
  const P = PACK.pet;
  return P ? Object.keys(P.verbs).filter(k => vLv(k) <= L && needM(k) && P.lines.some(l => l.n === k)) : [];
};
const petLvHas = L => {
  for (let i = 2; i <= L; i++)
    if (
      !Object.keys((PACK.pet || {}).verbs || {}).some(
        k => vLv(k) === i && PACK.pet.lines.some(l => l.n === k)
      )
    )
      return false;
  return !!PACK.pet;
};
const petLvOpen = (L, p) => (p.days || 0) >= PLV[L - 1][2];
// language pack progression (core/progression.js): levels 2–4 need the packs their verbs come from; level 1 is always open
const petLvNeed = L =>
  L <= 1 || !PACK.pet
    ? []
    : packsMissing(
        Object.keys(PACK.pet.verbs)
          .filter(k => vLv(k) <= L)
          .map(k => PACK.pet.verbs[k].w)
      );
const petLvOk = (L, p) => petLvHas(L) && petLvOpen(L, p) && !petLvNeed(L).length;
const petLvFit = (t, p) => {
  let L = Math.min(4, Math.max(1, +t || 1));
  while (L > 1 && !petLvOk(L, p)) L--;
  return L;
};
const RATE = { food: 14, energy: 20, fun: 17, clean: 24, wish: 30 }; // minutes per point
const NEEDEN = {
  eat: 'eat',
  drink: 'drink',
  sleep: 'sleep',
  play: 'play',
  run: 'run',
  swim: 'swim',
  wash: 'wash',
  read: 'read',
  listen: 'listen to music'
};
const PKINDS = [
  ['kitty', 'Kitty-ish', 'pointy ears and a curly tail'],
  ['bear', 'Bear-ish', 'round ears'],
  ['bug', 'Bug-ish', 'two bobbly antennae'],
  ['goat', 'Goat-ish', 'little horns'],
  ['bunny', 'Bunny-ish', 'long floppy ears'],
  ['sprout', 'Sprout', 'a leaf on top']
];
const PCOLS = [
  ['coral', 8],
  ['tangerine', 28],
  ['butter', 46],
  ['mint', 150],
  ['sky', 202],
  ['lavender', 262],
  ['rose', 330],
  ['cocoa', 24]
];
const PSTAGES = [
  [0, 'new', 'Newborn'], // in its basket (13 Dec 2026: replaced the egg and the hatchling), the first three visit days
  [4, 'baby', 'Baby'],
  [7, 'small', 'Small'],
  [14, 'half', 'Half-grown'],
  [30, 'adult', 'Grown-up']
];
const pstage = d => {
  let s = PSTAGES[0];
  for (const x of PSTAGES) if ((d || 0) >= x[0]) s = x;
  return s;
};
const pnext = d => PSTAGES.find(x => x[0] > (d || 0));
function petState() {
  let p = S.pet;
  if (!p || typeof p !== 'object')
    p = S.pet = {
      name: '',
      he: 0,
      days: 0,
      lastDay: '',
      m: { food: 72, energy: 68, fun: 60, clean: 80 },
      t: Date.now()
    };
  p.m = p.m || {};
  for (const m of PETM5) if (typeof p.m[m] !== 'number') p.m[m] = 70;
  p.wear = p.wear && typeof p.wear === 'object' ? p.wear : {};
  const now = Date.now(),
    dt = Math.max(0, now - (p.t || now));
  if (dt > 6e4) {
    for (const m of PETM5) p.m[m] = Math.max(5, p.m[m] - dt / (RATE[m] * 6e4));
    p.t = now;
  }
  return p;
}
const petName = () => {
  const p = petState();
  return p.name || 'Pixel';
};
const petMood = p => {
  const lo = Math.min(...PETM.map(m => p.m[m])),
    av = PETM.reduce((s, m) => s + p.m[m], 0) / 4;
  return lo < 20 ? 'sulk' : av > 70 ? 'happy' : 'ok';
};
const wardrobe = () => (S.wardrobe && typeof S.wardrobe === 'object' ? S.wardrobe : (S.wardrobe = {}));
// the wardrobe: cosmetic only. Names come from the language file, so dressing your pet is clothing vocabulary too.
const PITEMS = {
  hat: { slot: 'head', p: 165, en: 'hat' },
  cap: { slot: 'head', p: 95, en: 'cap' },
  beanie: { slot: 'head', p: 115, en: 'woolly hat' },
  crown: { slot: 'head', p: 260, en: 'crown' },
  bow: { slot: 'head', p: 45, en: 'bow' },
  scarf: { slot: 'neck', p: 85, en: 'scarf' },
  bandana: { slot: 'neck', p: 60, en: 'bandana' },
  tie: { slot: 'neck', p: 140, en: 'tie' },
  glasses: { slot: 'eyes', p: 75, en: 'glasses' },
  sunglasses: { slot: 'eyes', p: 215, en: 'sunglasses' },
  socks: { slot: 'feet', p: 55, en: 'socks' }
};
// each wardrobe item: a solid tile with a simple white drawing of the item on it (were the kiosk's)
const PBG = {
  hat: '#3A4C8F',
  cap: '#C8453A',
  beanie: '#E07B2A',
  crown: '#B8861B',
  bow: '#C2477A',
  scarf: '#3E8E4F',
  bandana: '#7A4E2D',
  tie: '#2F6DB5',
  glasses: '#2E8A86',
  sunglasses: '#4A4458',
  socks: '#7B5EA7'
};
const PGLY = {
  hat: '<path d="M3.5 18.5h17"/><path d="M7 18.5V6.5h10v12"/><path d="M7 14.5h10"/>',
  cap: '<path d="M4.5 16.5a7.5 7.5 0 0 1 15 0z"/><path d="M19.5 16.5h2"/><path d="M12 9V8"/>',
  beanie:
    '<path d="M5.5 16.5a6.5 6.5 0 0 1 13 0"/><rect x="4.5" y="16.5" width="15" height="3.5" rx="1.5"/><circle cx="12" cy="7.5" r="2"/>',
  crown: '<path d="M4 18.5V8l4.5 4.5L12 6l3.5 6.5L20 8v10.5z"/><path d="M4 15.5h16"/>',
  bow: '<path d="M12 12 4 7.5v9zM12 12l8-4.5v9z"/><circle cx="12" cy="12" r="1.8" fill="#fff"/>',
  scarf: '<path d="M5 8.5q7 4 14 0v4q-7 4-14 0z"/><path d="M13.5 14.3V20.5h3.5v-7.2"/>',
  bandana:
    '<path d="M4 7h16l-8 13z"/><circle cx="9.5" cy="10" r="1" fill="#fff" stroke="none"/><circle cx="14.5" cy="10" r="1" fill="#fff" stroke="none"/><circle cx="12" cy="14" r="1" fill="#fff" stroke="none"/>',
  tie: '<path d="M10 3.5h4l-1 3 2.5 9.5L12 20l-3.5-4L11 6.5z"/><path d="M10.6 6.5h2.8"/>',
  glasses:
    '<circle cx="7.5" cy="13" r="3.8"/><circle cx="16.5" cy="13" r="3.8"/><path d="M11.3 12.6h1.4M3.7 12.2 2.5 10M20.3 12.2l1.2-2.2"/>',
  sunglasses:
    '<path d="M3.5 10h7v3.5a3 3 0 0 1-3 3h-1a3 3 0 0 1-3-3zM13.5 10h7v3.5a3 3 0 0 1-3 3h-1a3 3 0 0 1-3-3z" fill="#fff"/><path d="M10.5 11h3"/>',
  socks: '<path d="M9 3.5h6v9l4.3 3.3a2.5 2.5 0 0 1-1.7 4.5l-6.4-2.5A4 4 0 0 1 9 14.3z"/><path d="M9 7h6"/>'
};
const pglyph = (k, sz = 28) =>
  `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PGLY[k] || ''}</svg>`;
const PSLOTS = [
  ['head', 'On the head'],
  ['neck', 'Round the neck'],
  ['eyes', 'Over the eyes'],
  ['feet', 'On the feet']
];
const pitemName = k => {
  const t = PACK && PACK.petItems && PACK.petItems[k];
  return t ? t[0] : PITEMS[k].en;
};
// what the item is, in the base language: the language file's second name for it when the base is Swedish, else English
const pitemMean = k => {
  const t = PACK && PACK.petItems && PACK.petItems[k];
  return uiSv() && t && t[1] ? t[1] : PITEMS[k].en;
};
const PITC = {
  hat: '#3b4a8c',
  cap: '#d7322e',
  beanie: '#f08a2b',
  crown: '#f4c430',
  bow: '#f08cb6',
  scarf: '#2f9a46',
  bandana: '#d7322e',
  tie: '#2f5fd0',
  glasses: '#2a1d16',
  sunglasses: '#18181b',
  socks: '#8a4fc0'
};
// the pet itself: a round creature in our own style, drawn at its stage, with its face, clothes and what it's doing
function petArt(p, face, act) {
  const kind = p.kind || 'kitty',
    hue = (PCOLS.find(c => c[0] === p.col) || PCOLS[0])[1],
    cocoa = p.col === 'cocoa',
    st = pstage(p.days)[1],
    ink = '#2a1d16';
  const body = cocoa ? 'hsl(24 38% 52%)' : `hsl(${hue} 72% 70%)`,
    dark = cocoa ? 'hsl(24 40% 34%)' : `hsl(${hue} 50% 44%)`,
    belly = cocoa ? 'hsl(30 48% 80%)' : `hsl(${hue} 85% 90%)`;
  const W = p.wear || {};
  let g = '';
  // a newborn: the baby drawing, peeking over the rim of a little basket with its paws on the edge (no clothes yet)
  if (st === 'new')
    return (
      '<ellipse cx="60" cy="100" rx="27" ry="3.4" fill="rgba(0,0,0,.14)"/>' +
      petArt(Object.assign({}, p, { days: 4, wear: {} }), face, act) +
      '<path d="M33 86h54l-5 14H38z" fill="#c99a68" stroke="#8a5f38" stroke-width="1.4" stroke-linejoin="round"/><path d="M37 91h46M39 96h42" stroke="#a8764a" stroke-width="1.3"/><rect x="31" y="83" width="58" height="5" rx="2.5" fill="#d9ab78" stroke="#8a5f38" stroke-width="1.2"/>' +
      `<ellipse cx="50" cy="83.5" rx="5" ry="3.2" fill="${body}" stroke="${dark}" stroke-width="1.2"/><ellipse cx="70" cy="83.5" rx="5" ry="3.2" fill="${body}" stroke="${dark}" stroke-width="1.2"/>`
    );
  const S0 = { hatch: [16, 14], baby: [19, 17], small: [23, 21], half: [27, 25], adult: [31, 28] }[st],
    rx = S0[0],
    ry = S0[1],
    cy = 100 - ry - 4,
    top = cy - ry,
    sc = rx / 23;
  g += `<ellipse cx="60" cy="${st === 'hatch' ? 101 : 99}" rx="${f1(st === 'hatch' ? rx + 6 : rx * 0.95)}" ry="${f1(st === 'hatch' ? 3.4 : 2.6 + rx * 0.06)}" fill="rgba(0,0,0,.12)"/>`;
  // ears, antennae, horns, leaf
  let ears = '';
  const E = s =>
    s
      .replace(/\$x\(([-\d.]+)\)/g, (m, v) => f1(60 + +v * sc))
      .replace(/\$y\(([-\d.]+)\)/g, (m, v) => f1(top + +v * sc));
  if (st !== 'hatch') {
    if (kind === 'kitty')
      ears = E(
        `<path d="M$x(-15) $y(7)L$x(-19) $y(-12)L$x(-3) $y(2)ZM$x(15) $y(7)L$x(19) $y(-12)L$x(3) $y(2)Z" fill="${body}" stroke="${dark}" stroke-width="1.4"/><path d="M$x(-14) $y(4)L$x(-16) $y(-6)L$x(-7) $y(2)ZM$x(14) $y(4)L$x(16) $y(-6)L$x(7) $y(2)Z" fill="${belly}"/>`
      );
    else if (kind === 'bear')
      ears = E(
        `<circle cx="$x(-15)" cy="$y(4)" r="${f1(7 * sc)}" fill="${body}" stroke="${dark}" stroke-width="1.4"/><circle cx="$x(15)" cy="$y(4)" r="${f1(7 * sc)}" fill="${body}" stroke="${dark}" stroke-width="1.4"/><circle cx="$x(-15)" cy="$y(4)" r="${f1(3.6 * sc)}" fill="${belly}"/><circle cx="$x(15)" cy="$y(4)" r="${f1(3.6 * sc)}" fill="${belly}"/>`
      );
    else if (kind === 'bug')
      ears = E(
        `<path d="M$x(-5) $y(2)Q$x(-9) $y(-9) $x(-14) $y(-15)M$x(5) $y(2)Q$x(9) $y(-9) $x(14) $y(-15)" stroke="${dark}" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="$x(-14)" cy="$y(-15)" r="${f1(3.6 * sc)}" fill="${belly}" stroke="${dark}" stroke-width="1.2"/><circle cx="$x(14)" cy="$y(-15)" r="${f1(3.6 * sc)}" fill="${belly}" stroke="${dark}" stroke-width="1.2"/>`
      );
    else if (kind === 'goat')
      ears = E(
        `<path d="M$x(-9) $y(4)q-6-10 2-16q-1 8 5 13zM$x(9) $y(4)q6-10-2-16q1 8-5 13z" fill="#f1e3c2" stroke="${dark}" stroke-width="1.2"/><ellipse cx="$x(-21)" cy="$y(12)" rx="${f1(6 * sc)}" ry="${f1(3 * sc)}" fill="${body}" stroke="${dark}" stroke-width="1.2" transform="rotate(20 $x(-21) $y(12))"/><ellipse cx="$x(21)" cy="$y(12)" rx="${f1(6 * sc)}" ry="${f1(3 * sc)}" fill="${body}" stroke="${dark}" stroke-width="1.2" transform="rotate(-20 $x(21) $y(12))"/>`
      );
    else if (kind === 'bunny')
      ears = E(
        `<ellipse cx="$x(-8)" cy="$y(-10)" rx="${f1(5 * sc)}" ry="${f1(14 * sc)}" fill="${body}" stroke="${dark}" stroke-width="1.4" transform="rotate(-12 $x(-8) $y(-10))"/><ellipse cx="$x(8)" cy="$y(-10)" rx="${f1(5 * sc)}" ry="${f1(14 * sc)}" fill="${body}" stroke="${dark}" stroke-width="1.4" transform="rotate(12 $x(8) $y(-10))"/><ellipse cx="$x(-8)" cy="$y(-9)" rx="${f1(2.2 * sc)}" ry="${f1(9 * sc)}" fill="${belly}" transform="rotate(-12 $x(-8) $y(-9))"/><ellipse cx="$x(8)" cy="$y(-9)" rx="${f1(2.2 * sc)}" ry="${f1(9 * sc)}" fill="${belly}" transform="rotate(12 $x(8) $y(-9))"/>`
      );
    else
      ears = E(
        `<path d="M$x(0) $y(2)q-1-7 2-11" stroke="#3d8b3d" stroke-width="2" fill="none"/><path d="M$x(2) $y(-8)c4-6 12-6 15-2c-4 5-11 6-15 2z" fill="#6cc46a" stroke="#3d8b3d" stroke-width="1.2"/><path d="M$x(0) $y(-4)c-3-5-10-6-13-2c3 4 10 5 13 2z" fill="#8fd68a" stroke="#3d8b3d" stroke-width="1.2"/>`
      );
  }
  const tail =
    (kind === 'kitty' || kind === 'goat') && st !== 'hatch'
      ? `<path d="M${f1(60 + rx - 3)} ${f1(cy + ry * 0.3)}q${f1(14 * sc)} ${f1(2 * sc)} ${f1(12 * sc)}-${f1(12 * sc)}" stroke="${dark}" stroke-width="${f1(3.4 * sc)}" fill="none" stroke-linecap="round"/>`
      : kind === 'bunny' && st !== 'hatch'
        ? `<circle cx="${f1(60 + rx - 2)}" cy="${f1(cy + ry * 0.45)}" r="${f1(5 * sc)}" fill="#fff" stroke="${dark}" stroke-width="1"/>`
        : '';
  const feet =
    st === 'hatch'
      ? ''
      : `<ellipse cx="${f1(60 - rx * 0.45)}" cy="${f1(cy + ry - 1)}" rx="${f1(6 * sc)}" ry="${f1(3.6 * sc)}" fill="${W.socks ? PITC.socks : dark}"/><ellipse cx="${f1(60 + rx * 0.45)}" cy="${f1(cy + ry - 1)}" rx="${f1(6 * sc)}" ry="${f1(3.6 * sc)}" fill="${W.socks ? PITC.socks : dark}"/>` +
        (W.socks
          ? `<path d="M${f1(60 - rx * 0.45 - 5 * sc)} ${f1(cy + ry - 2)}h${f1(10 * sc)}M${f1(60 + rx * 0.45 - 5 * sc)} ${f1(cy + ry - 2)}h${f1(10 * sc)}" stroke="#fff" stroke-width="1.2" opacity=".8"/>`
          : '');
  const wave =
    act === 'wave'
      ? `<g class="pwave" style="transform-origin:${f1(60 + rx - 3)}px ${f1(cy + 2)}px"><path d="M${f1(60 + rx - 3)} ${f1(cy + 2)}q${f1(9 * sc)}-${f1(2 * sc)} ${f1(9 * sc)}-${f1(13 * sc)}" stroke="${dark}" stroke-width="${f1(3.4 * sc)}" fill="none" stroke-linecap="round"/><circle cx="${f1(60 + rx + 6 * sc)}" cy="${f1(cy - 12 * sc)}" r="${f1(3.4 * sc)}" fill="${body}" stroke="${dark}" stroke-width="1.2"/></g>`
      : '';
  const arms = ['small', 'half', 'adult'].includes(st)
    ? `<path d="M${f1(60 - rx + 2)} ${f1(cy + 3)}q-${f1(7 * sc)} ${f1(4 * sc)}-${f1(6 * sc)} ${f1(10 * sc)}${wave ? '' : `M${f1(60 + rx - 2)} ${f1(cy + 3)}q${f1(7 * sc)} ${f1(4 * sc)} ${f1(6 * sc)} ${f1(10 * sc)}`}" stroke="${dark}" stroke-width="${f1(3.2 * sc)}" fill="none" stroke-linecap="round"/>`
    : '';
  g +=
    tail +
    feet +
    ears +
    `<ellipse cx="60" cy="${f1(cy)}" rx="${rx}" ry="${ry}" fill="${body}" stroke="${dark}" stroke-width="1.6"/><ellipse cx="60" cy="${f1(cy + ry * 0.35)}" rx="${f1(rx * 0.58)}" ry="${f1(ry * 0.46)}" fill="${belly}"/>` +
    arms +
    wave;
  const shell =
    st !== 'hatch'
      ? ''
      : `<path d="M${f1(60 - rx - 5)} ${f1(cy + 3)}L${f1(60 - rx + 3)} ${f1(cy - 3)}L${f1(60 - rx + 10)} ${f1(cy + 4)}L${f1(60 - 4)} ${f1(cy - 3)}L60 ${f1(cy + 4)}L${f1(60 + 5)} ${f1(cy - 3)}L${f1(60 + rx - 9)} ${f1(cy + 4)}L${f1(60 + rx - 2)} ${f1(cy - 3)}L${f1(60 + rx + 5)} ${f1(cy + 3)}V${f1(cy + ry + 1)}Q60 ${f1(cy + ry + 8)} ${f1(60 - rx - 5)} ${f1(cy + ry + 1)}Z" fill="#fbf3e4" stroke="${dark}" stroke-width="1.4"/>`;
  // face (a hatchling peeks out above the crack, so its face sits higher; the shell front is drawn after it)
  const hk = st === 'hatch',
    ex = rx * 0.36,
    ey = hk ? cy - ry * 0.55 : cy - ry * 0.22,
    es = Math.max(2.6, rx * 0.13),
    my = hk ? cy - ry * 0.3 : cy + ry * 0.12,
    chy = hk ? cy - ry * 0.3 : cy + 1;
  let f = '';
  const eyesO = `<circle cx="${f1(60 - ex)}" cy="${f1(ey)}" r="${f1(es)}" fill="#fff"/><circle cx="${f1(60 + ex)}" cy="${f1(ey)}" r="${f1(es)}" fill="#fff"/><circle cx="${f1(60 - ex + es * 0.2)}" cy="${f1(ey + es * 0.15)}" r="${f1(es * 0.62)}" fill="${ink}"/><circle cx="${f1(60 + ex + es * 0.2)}" cy="${f1(ey + es * 0.15)}" r="${f1(es * 0.62)}" fill="${ink}"/><circle cx="${f1(60 - ex + es * 0.45)}" cy="${f1(ey - es * 0.2)}" r="${f1(es * 0.22)}" fill="#fff"/><circle cx="${f1(60 + ex + es * 0.45)}" cy="${f1(ey - es * 0.2)}" r="${f1(es * 0.22)}" fill="#fff"/>`;
  const shut = `<path d="M${f1(60 - ex - es)} ${f1(ey)}q${f1(es)} ${f1(es * 0.9)} ${f1(2 * es)} 0M${f1(60 + ex - es)} ${f1(ey)}q${f1(es)} ${f1(es * 0.9)} ${f1(2 * es)} 0" stroke="${ink}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  const cheeks = `<circle cx="${f1(60 - rx * 0.6)}" cy="${f1(chy)}" r="${f1(rx * 0.12)}" fill="#ff8fa3" opacity=".55"/><circle cx="${f1(60 + rx * 0.6)}" cy="${f1(chy)}" r="${f1(rx * 0.12)}" fill="#ff8fa3" opacity=".55"/>`;
  const m = w => `<path d="${w}" stroke="${ink}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  if (face === 'sleep') f = shut + `<circle cx="60" cy="${f1(my + 2)}" r="1.6" fill="${ink}"/>`;
  else if (face === 'sulk')
    f =
      eyesO +
      `<path d="M${f1(60 - ex - es)} ${f1(ey - es * 1.5)}l${f1(2 * es)} ${f1(es * 0.7)}M${f1(60 + ex + es)} ${f1(ey - es * 1.5)}l${f1(-2 * es)} ${f1(es * 0.7)}" stroke="${ink}" stroke-width="1.5" stroke-linecap="round"/>` +
      m(`M${f1(60 - 4)} ${f1(my + 3)}q4-3 8 0`);
  else if (face === 'eat')
    f = shut + cheeks + `<ellipse cx="60" cy="${f1(my + 2)}" rx="3.4" ry="2.8" fill="#7a2c22"/>`;
  else if (face === 'huh')
    f =
      eyesO +
      `<path d="M${f1(60 + ex - es)} ${f1(ey - es * 1.7)}q${f1(es)} -2 ${f1(2 * es)} 0" stroke="${ink}" stroke-width="1.4" fill="none"/>` +
      m(`M${f1(60 - 3)} ${f1(my + 2)}h6`) +
      `<text x="${f1(60 + rx + 2)}" y="${f1(top + 6)}" font-size="16" font-weight="900" fill="${dark}" font-family="Manrope,system-ui,sans-serif">?</text>`;
  else if (face === 'happy')
    f = shut + cheeks + `<path d="M${f1(60 - 5)} ${f1(my)}q5 6 10 0z" fill="#7a2c22"/>`;
  else f = eyesO + cheeks + m(`M${f1(60 - 4)} ${f1(my)}q4 3.4 8 0`);
  g += f + shell;
  // what it wears
  const wc = k => PITC[k];
  {
    const out = st !== 'hatch';
    if (W.eyes === 'glasses')
      g += `<circle cx="${f1(60 - ex)}" cy="${f1(ey)}" r="${f1(es * 1.55)}" fill="none" stroke="${wc('glasses')}" stroke-width="1.5"/><circle cx="${f1(60 + ex)}" cy="${f1(ey)}" r="${f1(es * 1.55)}" fill="none" stroke="${wc('glasses')}" stroke-width="1.5"/><path d="M${f1(60 - ex + es * 1.55)} ${f1(ey)}H${f1(60 + ex - es * 1.55)}" stroke="${wc('glasses')}" stroke-width="1.5"/>`;
    if (W.eyes === 'sunglasses')
      g += `<rect x="${f1(60 - ex - es * 1.7)}" y="${f1(ey - es * 1.2)}" width="${f1(es * 3.4)}" height="${f1(es * 2.3)}" rx="${f1(es * 0.9)}" fill="${wc('sunglasses')}"/><rect x="${f1(60 + ex - es * 1.7)}" y="${f1(ey - es * 1.2)}" width="${f1(es * 3.4)}" height="${f1(es * 2.3)}" rx="${f1(es * 0.9)}" fill="${wc('sunglasses')}"/><path d="M${f1(60 - ex + es * 1.7)} ${f1(ey - es * 0.4)}H${f1(60 + ex - es * 1.7)}" stroke="${wc('sunglasses')}" stroke-width="1.6"/><path d="M${f1(60 - ex - es)} ${f1(ey - es * 0.5)}l${f1(es * 0.8)} -${f1(es * 0.4)}" stroke="rgba(255,255,255,.5)" stroke-width="1"/>`;
    const ny = cy + ry * 0.3;
    if (out && W.neck === 'scarf')
      g += `<path d="M${f1(60 - rx * 0.72)} ${f1(ny)}q${f1(rx * 0.72)} ${f1(ry * 0.22)} ${f1(rx * 1.44)} 0v${f1(5 * sc)}q-${f1(rx * 0.72)} ${f1(ry * 0.22)}-${f1(rx * 1.44)} 0z" fill="${wc('scarf')}"/><rect x="${f1(60 + rx * 0.25)}" y="${f1(ny + 3 * sc)}" width="${f1(6 * sc)}" height="${f1(10 * sc)}" rx="2" fill="${wc('scarf')}"/>`;
    if (out && W.neck === 'bandana')
      g += `<path d="M${f1(60 - rx * 0.7)} ${f1(ny)}q${f1(rx * 0.7)} ${f1(ry * 0.2)} ${f1(rx * 1.4)} 0l-${f1(rx * 0.7)} ${f1(11 * sc)}z" fill="${wc('bandana')}"/><circle cx="${f1(60 - 3 * sc)}" cy="${f1(ny + 4 * sc)}" r="1.2" fill="#fff"/><circle cx="${f1(60 + 4 * sc)}" cy="${f1(ny + 3 * sc)}" r="1.2" fill="#fff"/>`;
    if (out && W.neck === 'tie')
      g += `<path d="M${f1(60 - 2.6 * sc)} ${f1(ny)}h${f1(5.2 * sc)}l-${f1(1 * sc)} ${f1(2.4 * sc)}l${f1(2 * sc)} ${f1(8 * sc)}l-${f1(3.6 * sc)} ${f1(3.2 * sc)}l-${f1(3.6 * sc)}-${f1(3.2 * sc)}l${f1(2 * sc)}-${f1(8 * sc)}z" fill="${wc('tie')}"/>`;
    const hx = 60,
      hy0 = top + 2 * sc;
    if (W.head === 'hat')
      g += `<rect x="${f1(hx - 15 * sc)}" y="${f1(hy0 - 1)}" width="${f1(30 * sc)}" height="${f1(4 * sc)}" rx="2" fill="${wc('hat')}"/><path d="M${f1(hx - 9 * sc)} ${f1(hy0)}v-${f1(11 * sc)}q0-3 3-3h${f1(18 * sc - 6)}q3 0 3 3v${f1(11 * sc)}z" fill="${wc('hat')}"/><rect x="${f1(hx - 9 * sc)}" y="${f1(hy0 - 5 * sc)}" width="${f1(18 * sc)}" height="${f1(2.6 * sc)}" fill="#f4c430"/>`;
    if (W.head === 'cap')
      g += `<path d="M${f1(hx - 12 * sc)} ${f1(hy0 + 2)}q0-${f1(12 * sc)} ${f1(12 * sc)}-${f1(12 * sc)}t${f1(12 * sc)} ${f1(12 * sc)}z" fill="${wc('cap')}"/><path d="M${f1(hx)} ${f1(hy0 + 1)}h${f1(18 * sc)}q1 3-3 3h-${f1(15 * sc)}z" fill="${wc('cap')}"/><circle cx="${hx}" cy="${f1(hy0 - 10 * sc)}" r="1.6" fill="#fff"/>`;
    if (W.head === 'beanie')
      g += `<path d="M${f1(hx - 13 * sc)} ${f1(hy0 + 3)}q0-${f1(15 * sc)} ${f1(13 * sc)}-${f1(15 * sc)}t${f1(13 * sc)} ${f1(15 * sc)}z" fill="${wc('beanie')}"/><rect x="${f1(hx - 14 * sc)}" y="${f1(hy0)}" width="${f1(28 * sc)}" height="${f1(5 * sc)}" rx="2" fill="${wc('beanie')}" stroke="rgba(0,0,0,.2)" stroke-width=".8"/><circle cx="${hx}" cy="${f1(hy0 - 13 * sc)}" r="${f1(4 * sc)}" fill="#fff"/>`;
    if (W.head === 'crown')
      g += `<path d="M${f1(hx - 11 * sc)} ${f1(hy0 + 2)}v-${f1(10 * sc)}l${f1(5.5 * sc)} ${f1(5 * sc)}l${f1(5.5 * sc)}-${f1(8 * sc)}l${f1(5.5 * sc)} ${f1(8 * sc)}l${f1(5.5 * sc)}-${f1(5 * sc)}v${f1(10 * sc)}z" fill="${wc('crown')}" stroke="#b8861b" stroke-width="1"/><circle cx="${hx}" cy="${f1(hy0 - 3 * sc)}" r="${f1(1.8 * sc)}" fill="#d7322e"/>`;
    if (W.head === 'bow')
      g += `<path d="M${f1(hx + 6 * sc)} ${f1(hy0 + 1)}l-${f1(9 * sc)}-${f1(6 * sc)}v${f1(12 * sc)}zM${f1(hx + 6 * sc)} ${f1(hy0 + 1)}l${f1(9 * sc)}-${f1(6 * sc)}v${f1(12 * sc)}z" fill="${wc('bow')}" stroke="#c4577f" stroke-width="1"/><circle cx="${f1(hx + 6 * sc)}" cy="${f1(hy0 + 1)}" r="${f1(2.6 * sc)}" fill="#c4577f"/>`;
  }
  // what it's doing
  const R = 60 + rx + 6,
    Y = cy;
  const ACT = {
    eat: `<path d="M${R} ${f1(Y + 12)}h22a11 7 0 0 1-22 0z" fill="#e4813b"/><path d="M${R + 3} ${f1(Y + 11)}q8-6 16 0" fill="#f4c430"/>`,
    drink: `<path d="M${R + 3} ${f1(Y)}h14l-2 16h-10z" fill="#d6ecf7" stroke="#5aa0c8" stroke-width="1"/><path d="M${R + 4} ${f1(Y + 6)}h12l-1.3 9.5h-9.4z" fill="#7cc4ef"/>`,
    sleep: `<text x="${R}" y="${f1(top + 4)}" font-size="16" font-weight="800" fill="#7d8fb3" font-family="Manrope,system-ui">z<tspan font-size="22" dy="-8">Z</tspan></text>`,
    play: `<circle cx="${R + 10}" cy="${f1(Y + 14)}" r="9" fill="#f4c430" stroke="#b8861b" stroke-width="1"/><path d="M${R + 1} ${f1(Y + 14)}h18M${R + 10} ${f1(Y + 5)}v18" stroke="#b8861b" stroke-width="1"/>`,
    run: `<path d="M${f1(60 - rx - 8)} ${f1(Y - 6)}h-14M${f1(60 - rx - 8)} ${f1(Y + 2)}h-20M${f1(60 - rx - 8)} ${f1(Y + 10)}h-12" stroke="${dark}" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>`,
    swim: `<path d="M10 ${f1(cy + ry * 0.55)}q8-5 16 0t16 0t16 0t16 0t16 0t16 0t16 0" stroke="#5aa0c8" stroke-width="3" fill="none" opacity=".8"/>`,
    wash: `${[
      [R + 4, Y - 8, 5],
      [R + 14, Y - 16, 4],
      [R + 10, Y + 2, 3.4],
      [60 - rx - 10, Y - 12, 4]
    ]
      .map(
        ([x, y, r2]) =>
          `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r2}" fill="rgba(180,220,245,.55)" stroke="#7fb8dd" stroke-width="1"/>`
      )
      .join('')}`,
    read: `<path d="M${R} ${f1(Y + 4)}l11 3 11-3v14l-11 3-11-3z" fill="#fff" stroke="#3f6fb0" stroke-width="1.2"/><path d="M${R + 11} ${f1(Y + 7)}v14" stroke="#3f6fb0" stroke-width="1"/>`,
    listen: `<text x="${R}" y="${f1(top + 10)}" font-size="18" fill="#8a4fc0" font-family="system-ui">♪</text><text x="${R + 12}" y="${f1(top - 2)}" font-size="15" fill="#2f5fd0" font-family="system-ui">♫</text>`
  };
  if (act && ACT[act]) g += `<g class="pact">${ACT[act]}</g>`;
  // every other verb: its picture (pet-pictures.js) as a small prop beside the pet
  else if (act && typeof PETPIC !== 'undefined' && PETPIC[act])
    g += `<g class="pact" transform="translate(${f1(Math.min(R, 94))} ${f1(Y - 14)}) scale(0.5)">${PETPIC[act]}</g>`;
  return g;
}
const petSvg = (p, face, act, cls) =>
  `<svg class="pcrit${cls ? ' ' + cls : ''}" viewBox="0 0 120 112" aria-hidden="true"><g class="pbod">${petArt(p, face, act)}</g></svg>`;
// the pet's room colours: unlock a colour once (chips), then switch freely. Shared across languages, like the pet.
const RPP = {
    walls: 300,
    floor: 255,
    rug: 215,
    window: 180,
    bed: 145,
    pillow: 110,
    frame: 85,
    pot: 60,
    bowl: 40
  },
  rpr = pt => RPP[pt] || 40;
// a whole look: colours you don't own at full price, ones you already own at 60%, rounded to 5; free when nothing is missing
const setPr = m => {
  const e = Object.entries(m);
  if (e.every(([pt, id]) => rOwns(pt, id))) return 0;
  return Math.round(e.reduce((t, [pt, id]) => t + (rOwns(pt, id) ? 0.6 : 1) * rpr(pt), 0) / 5) * 5;
};
const RPARTS = [
  ['walls', 'Walls', '--rw'],
  ['floor', 'Floor', '--rf'],
  ['rug', 'Rug', '--rrug'],
  ['window', 'Window frame', '--rwin'],
  ['bed', 'Bed', '--rbed'],
  ['pillow', 'Pillow', '--rpil'],
  ['frame', 'Picture frame', '--rpf'],
  ['pot', 'Plant pot', '--rpot'],
  ['bowl', 'Food bowl', '--rbowl']
];
const RPAL = {
  walls: [
    ['sage', '#cfe0cf'],
    ['sky', '#cfe3f2'],
    ['lilac', '#e2d6ef'],
    ['butter', '#f8e7a6'],
    ['blush', '#f6d1d6'],
    ['mint', '#d3efe3'],
    ['midnight', '#2f3557']
  ],
  floor: [
    ['oak', '#c99a6a'],
    ['walnut', '#8a5a3a'],
    ['birch', '#ead9c2'],
    ['slate', '#8b95a3'],
    ['terracotta', '#c97d5b'],
    ['teal', '#7fb3ad']
  ],
  rug: [
    ['teal', '#6cc1b6'],
    ['sun', '#f4c95d'],
    ['lavender', '#b9a6e3'],
    ['leaf', '#8fcf8a'],
    ['navy', '#4a5a8f'],
    ['coral', '#f08a5d']
  ],
  window: [
    ['oak', '#b7835a'],
    ['black', '#2b2b2b'],
    ['sage', '#8fb39a'],
    ['blue', '#5b7fc4'],
    ['red', '#c8553d'],
    ['white', '#ffffff']
  ],
  bed: [
    ['rose', '#f2a7b5'],
    ['sage', '#a9cba4'],
    ['mustard', '#e8b54a'],
    ['navy', '#3f4f84'],
    ['lilac', '#b9a6e3'],
    ['coral', '#f08a5d']
  ],
  pillow: [
    ['lemon', '#fbe7a1'],
    ['pink', '#f9cfdc'],
    ['mint', '#cdeedf'],
    ['sky', '#cfe3f2'],
    ['grey', '#d9d9de'],
    ['navy', '#4a5a8f']
  ],
  frame: [
    ['gold', '#d4a72c'],
    ['black', '#2b2b2b'],
    ['oak', '#b7835a'],
    ['teal', '#3f9a92'],
    ['red', '#c8553d'],
    ['white', '#ffffff']
  ],
  pot: [
    ['white', '#f4f1ea'],
    ['navy', '#3f4f84'],
    ['yellow', '#e8b54a'],
    ['sage', '#8fb39a'],
    ['pink', '#e98aa6'],
    ['black', '#2b2b2b']
  ],
  bowl: [
    ['blue', '#4f7fd0'],
    ['green', '#4fa36a'],
    ['pink', '#e98aa6'],
    ['yellow', '#f0c03c'],
    ['grey', '#8b8f98'],
    ['black', '#2b2b2b']
  ]
};
const RDEF = {
  walls: '#fde7d6',
  floor: '#e9c9a8',
  rug: '#f6b9a8',
  window: '#ffffff',
  bed: '#9fb7e8',
  pillow: '#ffffff',
  frame: '#ffffff',
  pot: '#c76b4a',
  bowl: '#e4813b'
};
const RSETS = [
  [
    'midnight',
    'Midnight',
    {
      walls: 'midnight',
      floor: 'walnut',
      rug: 'navy',
      window: 'black',
      bed: 'navy',
      pillow: 'sky',
      frame: 'gold',
      pot: 'navy',
      bowl: 'blue'
    }
  ],
  [
    'forest',
    'Forest',
    {
      walls: 'sage',
      floor: 'oak',
      rug: 'leaf',
      window: 'oak',
      bed: 'sage',
      pillow: 'mint',
      frame: 'oak',
      pot: 'sage',
      bowl: 'green'
    }
  ],
  [
    'sunny',
    'Sunny',
    {
      walls: 'butter',
      floor: 'birch',
      rug: 'sun',
      window: 'white',
      bed: 'mustard',
      pillow: 'lemon',
      frame: 'gold',
      pot: 'yellow',
      bowl: 'yellow'
    }
  ]
];
const roomS = () => {
  const r = S.room && typeof S.room === 'object' ? S.room : (S.room = {});
  r.own = r.own && typeof r.own === 'object' ? r.own : {};
  r.pick = r.pick && typeof r.pick === 'object' ? r.pick : {};
  return r;
};
const rHex = (part, id) => {
  const c = (RPAL[part] || []).find(x => x[0] === id);
  return c ? c[1] : '';
};
const rOwns = (part, id) => !id || !!S.petTest || !!roomS().own[part + ':' + id];
const petOwns = k => !!S.petTest || !!wardrobe()[k];
let rPrev = null; // preview: try any colour for free; nothing is bought or saved
let dPrev = null; // the same for clothes (Dress up): what the pet wears while previewing
const dressView = p => (dPrev ? Object.assign({}, p, { wear: dPrev }) : p);
function roomStyle() {
  const r = roomS(),
    pk = rPrev || r.pick;
  let o = '';
  for (const [part, , v] of RPARTS) {
    const id = pk[part];
    if (!id || (!rPrev && !rOwns(part, id))) continue;
    const h = rHex(part, id);
    if (!h) continue;
    o += `${v}:${h};`;
    if (part === 'floor') o += `--rf2:color-mix(in srgb,${h} 80%,#000);`;
    if (part === 'rug') o += `--rrug2:color-mix(in srgb,${h} 40%,#fff);`;
    if (part === 'walls' && id === 'midnight') o += '--rsky:#24365c;--rsun:#f2e3a0;--rpic:#3e4466;';
  }
  return o;
}
// test mode off again: take off what wasn't bought, put back colours that weren't bought
function petTidy() {
  const p = S.pet;
  if (p && p.wear)
    for (const sl in p.wear) {
      if (!wardrobe()[p.wear[sl]]) delete p.wear[sl];
    }
  const r = roomS();
  for (const part in r.pick) {
    if (!r.own[part + ':' + r.pick[part]]) delete r.pick[part];
  }
}
const LOCKI =
  '<svg viewBox="0 0 10 10" aria-hidden="true"><rect x="1.6" y="4.4" width="6.8" height="4.6" rx="1"/><path d="M3.2 4.4V3a1.8 1.8 0 0 1 3.6 0v1.4"/></svg>';
let rpart = 'walls';
function decoHTML() {
  const r = roomS(),
    pal = [['', RDEF[rpart]]].concat(RPAL[rpart]),
    cur = rPrev ? rPrev[rpart] || '' : r.pick[rpart] && rOwns(rpart, r.pick[rpart]) ? r.pick[rpart] : '';
  const sw = pal
    .map(([id, h]) => {
      const own = rOwns(rpart, id),
        lab = id || 'original';
      return `<button type="button" data-rc="${id}" class="${own ? '' : 'lk'}" aria-pressed="${cur === id}" aria-label="${esc(lab)}${own ? '' : `: locked, ${rpr(rpart)} chips`}" style="--c:${h}"><span class="rc"></span>${own ? '' : `<span class="rlk">${LOCKI}${rpr(rpart)}</span>`}<small>${esc(lab)}</small></button>`;
    })
    .join('');
  const sets =
    RSETS.map(([k, n, m]) => {
      const pr = setPr(m),
        miss = pr;
      return `<button type="button" data-rset="${k}"><span class="rmini">${['walls', 'rug', 'bed'].map(pt => `<i style="background:${rHex(pt, m[pt])}"></i>`).join('')}</span>${n}${miss ? ` <em>${pr}</em>` : ''}</button>`;
    }).join('') + `<button type="button" data-rset="">Original</button>`;
  return `<div class="rdin"><p class="rnote">${S.petTest ? 'Test mode is on: every colour is free to try.' : `${RPARTS.find(x => x[0] === rpart)[1]}: a new colour costs ${rpr(rpart)} chips, then switch freely. Prices run from 300 (walls) down to 40 (food bowl). A whole look costs the sum of its colours; ones you already own count at 60%. You have ${S.chips}.`}</p>
 <div class="rprev${rPrev ? ' on' : ''}"><button type="button" data-rpv role="switch" aria-checked="${!!rPrev}"><span class="sw" aria-hidden="true"></span>Preview mode</button><span>${rPrev ? 'Previewing: try any colour or look for free. Nothing is bought or saved. Turn it off to snap back.' : 'Try colours for free before you buy.'}</span></div>
 <div class="rparts" role="group" aria-label="Part of the room">${RPARTS.map(([k, n]) => `<button type="button" data-rp="${k}" aria-pressed="${k === rpart}">${n}</button>`).join('')}</div>
 <div class="rsw" role="group" aria-label="${esc(RPARTS.find(x => x[0] === rpart)[1])} colour">${sw}</div>
 <div class="rsets" role="group" aria-label="Whole looks">${sets}</div></div>`;
}
function decoBind(redraw) {
  const box = $('#stage .pdeco .rdin');
  if (!box) return;
  const again = () => {
    box.outerHTML = decoHTML();
    decoBind(redraw);
    redraw();
  };
  box.onclick = e => {
    const pb = e.target.closest('[data-rp]');
    if (pb) {
      rpart = pb.dataset.rp;
      again();
      return;
    }
    if (e.target.closest('[data-rpv]')) {
      rPrev = rPrev ? null : Object.assign({}, roomS().pick);
      again();
      return;
    }
    if (rPrev) {
      const c2 = e.target.closest('[data-rc]');
      if (c2) {
        const id = c2.dataset.rc;
        if (id) rPrev[rpart] = id;
        else delete rPrev[rpart];
        again();
        return;
      }
      const s2 = e.target.closest('[data-rset]');
      if (s2) {
        const k = s2.dataset.rset;
        rPrev = k ? Object.assign({}, RSETS.find(x => x[0] === k)[2]) : {};
        again();
        return;
      }
    }
    const cb = e.target.closest('[data-rc]');
    if (cb) {
      const id = cb.dataset.rc,
        r = roomS();
      if (!rOwns(rpart, id)) {
        const P = rpr(rpart);
        if (S.chips < P) return toast(`Need ${P - S.chips} more chips for that colour`);
        track('store_purchase', {
          item: rpart + ':' + id,
          item_type: 'room_colour',
          cost: P,
          chips_before: S.chips
        });
        spend(P);
        r.own[rpart + ':' + id] = 1;
        beep(true);
        toast(`${id} unlocked for the ${RPARTS.find(x => x[0] === rpart)[1].toLowerCase()}`);
        paint();
      }
      if (id) r.pick[rpart] = id;
      else delete r.pick[rpart];
      track('pet_item_equipped', { item: rpart + ':' + (id || 'none'), item_type: 'room_colour' });
      save();
      again();
      return;
    }
    const sb = e.target.closest('[data-rset]');
    if (sb) {
      const k = sb.dataset.rset,
        r = roomS();
      if (!k) {
        r.pick = {};
        save();
        again();
        return;
      }
      const m = RSETS.find(x => x[0] === k)[2],
        miss = Object.entries(m).filter(([pt, id]) => !rOwns(pt, id)),
        pr = setPr(m);
      if (pr) {
        if (S.chips < pr) return toast(`Need ${pr - S.chips} more chips for that look`);
        track('store_purchase', { item: 'set:' + k, item_type: 'room_set', cost: pr, chips_before: S.chips });
        spend(pr);
        for (const [pt, id] of miss) r.own[pt + ':' + id] = 1;
        beep(true);
        toast(`${RSETS.find(x => x[0] === k)[1]} unlocked`);
        paint();
      }
      for (const [pt, id] of Object.entries(m)) r.pick[pt] = id;
      save();
      again();
    }
  };
}
// Dress up (the pet's set-up screen): every item as a tile, like the room colours. A locked tile shows its price;
// tap it to buy it (chips) and put it on; tap a bought one to put it on, "Nothing" to take that slot off.
// (These were sold in El kiosco until Dec 2026.)
const PNONE =
  '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><path d="M7 17 17 7"/></svg>';
function dressHTML(p, inShell) {
  const w = dPrev || p.wear,
    prs = Object.values(PITEMS).map(it => it.p);
  const rows = PSLOTS.map(([sl, lab]) => {
    const its = Object.keys(PITEMS).filter(k => PITEMS[k].slot === sl);
    const tiles = its
      .map(k => {
        const own = petOwns(k),
          pr = PITEMS[k].p;
        return `<button type="button" data-pi="${k}" class="pdt${own ? '' : ' lk'}" aria-pressed="${w[sl] === k}" aria-label="${esc(pitemName(k))} (${esc(pitemMean(k))})${own ? '' : `: locked, ${pr} chips`}"><span class="rc" style="--c:${PBG[k] || '#7A4E2D'}">${pglyph(k, 26)}</span>${own ? '' : `<span class="rlk">${LOCKI}${pr}</span>`}<small lang="${LANG.code}">${esc(pitemName(k))}</small></button>`;
      })
      .join('');
    return `<div class="pdrow"><span class="pdl" id="pd-${sl}">${lab}${inShell && (sl === 'neck' || sl === 'feet') ? '<small class="pdn">shows once out of the shell</small>' : ''}</span><span class="rsw pdsw" role="group" aria-labelledby="pd-${sl}" data-ps="${sl}"><button type="button" data-pi="" class="pdt" aria-pressed="${!w[sl]}" aria-label="Nothing"><span class="rc pdx">${PNONE}</span><small>Nothing</small></button>${tiles}</span></div>`;
  }).join('');
  return `<div class="pdin"><p class="rnote">${S.petTest ? 'Test mode is on: every item is free to try.' : `Just for looks, named in ${esc(LANG.name)}. Buy an item once (${Math.min(...prs)}–${Math.max(...prs)} chips), then put it on or take it off freely. You have ${S.chips}.`}</p>
 <div class="rprev${dPrev ? ' on' : ''}"><button type="button" data-dpv role="switch" aria-checked="${!!dPrev}"><span class="sw" aria-hidden="true"></span>Preview mode</button><span>${dPrev ? 'Previewing: try anything on for free. Nothing is bought or saved. Turn it off to snap back.' : 'Try things on for free before you buy.'}</span></div>${rows}</div>`;
}
function dressBind(p, inShell, redraw) {
  const box = $('#stage .pdress .pdin');
  if (!box || !box.querySelector('[data-ps]')) return;
  const again = () => {
    box.outerHTML = dressHTML(p, inShell);
    dressBind(p, inShell, redraw);
    redraw();
  };
  box.onclick = e => {
    if (e.target.closest('[data-dpv]')) {
      dPrev = dPrev ? null : Object.assign({}, p.wear);
      again();
      return;
    }
    const b = e.target.closest('[data-pi]');
    if (!b) return;
    const sl = b.closest('[data-ps]').dataset.ps,
      k = b.dataset.pi;
    if (dPrev) {
      if (k) dPrev[sl] = k;
      else delete dPrev[sl];
      again();
      return;
    }
    if (k && !petOwns(k)) {
      const pr = PITEMS[k].p;
      if (S.chips < pr) return toast(`Need ${pr - S.chips} more chips for that`);
      track('store_purchase', { item: k, item_type: 'pet_item', cost: pr, chips_before: S.chips });
      spend(pr);
      wardrobe()[k] = 1;
      beep(true);
      toast('Added to ' + petName() + '’s wardrobe: ' + pitemName(k));
      paint();
    }
    if (k) p.wear[sl] = k;
    else delete p.wear[sl];
    track('pet_item_equipped', { item: sl + ':' + (k || 'none'), item_type: 'pet_item' });
    save();
    again();
  };
}
// the pet's room: a soft corner with a window, a bed and a bowl
function roomHTML(p, face, act, bump, big) {
  const st = pstage(p.days);
  return (
    `<div class="proom${big ? ' big' : ''}" aria-hidden="true" style="${roomStyle()}"><svg class="pscene" viewBox="0 0 300 268" preserveAspectRatio="xMidYMax slice"><rect width="300" height="268" fill="var(--rw)"/><rect y="188" width="300" height="80" fill="var(--rf)"/><path d="M0 188h300" stroke="var(--rf2)" stroke-width="3"/>` +
    `<rect x="186" y="34" width="78" height="66" rx="7" fill="var(--rsky)" stroke="var(--rwin)" stroke-width="5"/><path d="M225 34v66M186 67h78" stroke="var(--rwin)" stroke-width="3"/><circle cx="205" cy="51" r="8" fill="var(--rsun)"/><path d="M234 82q6-6 12 0q6-5 12 1" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>` +
    `<path d="M40 80h44v30H40z" fill="var(--rpic)" stroke="var(--rpf,var(--rwin))" stroke-width="4"/><path d="M44 106l12-12 9 8 7-6 10 10" fill="none" stroke="var(--rsun)" stroke-width="2.4"/>` +
    `<path d="M10 196h74a8 8 0 0 0 8-8v-14a10 10 0 0 0-10-10H18a10 10 0 0 0-10 10v14a8 8 0 0 0 2 8z" fill="var(--rbed)"/><rect x="16" y="160" width="30" height="13" rx="6.5" fill="var(--rpil)"/>` +
    `<ellipse cx="150" cy="226" rx="104" ry="22" fill="var(--rrug)"/><ellipse cx="150" cy="226" rx="88" ry="15" fill="none" stroke="var(--rrug2)" stroke-width="2.6" stroke-dasharray="4 5"/>` +
    `<path d="M234 200h30a15 9 0 0 1-30 0z" fill="var(--rbowl)"/><path d="M286 190v-30M286 172q-11-7-13-18q11 2 13 11M286 166q9-9 17-7q-4 10-17 11" stroke="#5a9a52" stroke-width="2.4" fill="#6cc46a"/><rect x="277" y="186" width="18" height="14" rx="2" fill="var(--rpot,#c76b4a)"/></svg>` +
    `<div class="ppet ${face}" id="ppet">${petSvg(p, face, act)}</div>` +
    `<div class="ptag"><b>${esc(petName())}</b><span>${st[2]} · day ${p.days || 0}</span></div>${meterHTML(p, bump)}</div>`
  );
}
function meterHTML(p, bump) {
  return `<ul class="pmet${PWISH ? ' m5' : ''}">${(PWISH ? PETM5 : PETM).map(m => `<li${bump === m ? ' class="up"' : ''} title="${PETL[m]}: ${Math.round(p.m[m])}%"><svg viewBox="0 0 24 24" aria-hidden="true">${PETMI[m]}</svg><span class="sr">${PETL[m]}</span><i><b style="width:${Math.round(p.m[m])}%"></b></i></li>`).join('')}</ul>`;
}
// the set-up screen's start bar (stuck to the bottom, like the Study Hall's): a paw, one line about the visit, the button
const PAW =
  '<svg viewBox="0 0 48 48" width="44" height="44"><circle cx="24" cy="24" r="23" fill="#fff" fill-opacity=".09"/>' +
  '<g style="fill:var(--pa)"><ellipse cx="24" cy="30" rx="9" ry="7.5"/><ellipse cx="14" cy="21" rx="3.6" ry="4.6" transform="rotate(-18 14 21)"/>' +
  '<ellipse cx="20.5" cy="14.5" rx="3.6" ry="4.8" transform="rotate(-6 20.5 14.5)"/><ellipse cx="27.5" cy="14.5" rx="3.6" ry="4.8" transform="rotate(6 27.5 14.5)"/>' +
  '<ellipse cx="34" cy="21" rx="3.6" ry="4.6" transform="rotate(18 34 21)"/></g></svg>';
// first = before the pet exists: "Adopt only" makes it without starting a visit (Dec 2026)
const petGoBar = first =>
  `<div class="gofoot pgo"><span class="gico pgico" aria-hidden="true">${PAW}</span><div class="pinfo"><b id="dsum"></b><span id="sinfo"></span></div>${first ? '<button type="button" class="go padopt" id="padopt">Just adopt</button>' : ''}<button class="pri go" id="sgo"></button></div>`;
// about 15–25 seconds a round
function petBarSync(cfg, nm, first) {
  const n = cfg.n,
    b = $('#dsum'),
    sm = $('#sinfo');
  if (!b) return;
  b.textContent = n
    ? `${n} rounds with ${nm}, about ${minsRange(n, 15, 25)} minutes`
    : `4 to 10 rounds with ${nm}, ${minsOf(4, 15)} to ${minsOf(10, 25)} minutes`;
  if (first) sm.textContent = `${nm} arrives in its basket on this first visit.`;
  else {
    const L = +cfg.t || 1;
    sm.textContent = `${PLV[L - 1][1]}: ${pl(petPool(L).length, 'verb')} to understand.`;
  }
}
// set-up: choose your pet the first time; after that, its room, the dress-up corner and how long a visit
const PETSIZES = [
  [4, 'Small'],
  [7, 'Medium'],
  [10, 'Large'],
  [0, 'Surprise me']
];
// a new pet's start (Dec 2026): a random colour, name and pronoun, all changeable before you meet it
const PNAMES = [
  'Mochi',
  'Bean',
  'Luna',
  'Juniper',
  'Sunny',
  'Fizz',
  'Kiwi',
  'Pixel',
  'Zuzu',
  'Pimo',
  'Tibbo',
  'Nimi',
  'Wobi',
  'Bloop',
  'Fipsy',
  'Ruru',
  'Zibbi',
  'Luppi',
  'Tuki',
  'Mipo'
];
const pick1 = a => a[Math.floor(Math.random() * a.length)];
SUI.pet = cfg => {
  petIconUp();
  const p = petState(),
    mood = petMood(p),
    made = !!p.kind;
  cfg.g = cfg.g || (made ? (p.he ? 'he' : 'she') : pick1(['he', 'she']));
  cfg.t = String(petLvFit(cfg.t, p));
  PWISH = +cfg.t >= 3;
  if (!made) {
    cfg.kind = cfg.kind || 'kitty';
    cfg.col = cfg.col || pick1(PCOLS)[0];
    cfg.pn = cfg.pn || pick1(PNAMES);
    const prev = k => {
      const q = Object.assign({}, p, { kind: k, col: cfg.col, days: 7, wear: {} });
      return `<svg viewBox="0 0 120 112" aria-hidden="true">${petArt(q, 'ok', '')}</svg>`;
    };
    return {
      html: `<div class="peth"><div><h3>Pocket pet</h3><p>Choose a little creature to look after. It arrives as a newborn in a little basket and grows up day by day: tell it what to do when it says it’s hungry, tired or bored, in ${esc(LANG.name)}.</p></div></div>
  <div class="pmake"><div class="pkinds" role="group" aria-label="Kind of creature" data-k="kind">${PKINDS.map(([k, l, d]) => `<button class="pkind" data-v="${k}" aria-pressed="${cfg.kind === k}" aria-label="${l}: ${d}">${prev(k)}<b>${l}</b><small>${d}</small></button>`).join('')}</div>
  <div class="pform"><h4 id="pcl">Colour</h4><div class="pcols" role="group" aria-labelledby="pcl" data-k="col">${PCOLS.map(([k, h]) => `<button class="pcol" data-v="${k}" aria-pressed="${cfg.col === k}" aria-label="${k}" title="${k}" style="--pc:${k === 'cocoa' ? 'hsl(24 38% 52%)' : `hsl(${h} 72% 70%)`}"></button>`).join('')}</div>
  <label class="pnl" for="pname">Name</label><input id="pname" class="pname" maxlength="16" autocomplete="off" value="${esc(p.name || cfg.pn)}" placeholder="${esc(cfg.pn)}">
  <h4 id="pg">Pronoun</h4><div class="seg pseg2" role="group" aria-labelledby="pg" data-k="g"><button data-v="he" aria-pressed="${cfg.g === 'he'}"><b>he</b></button><button data-v="she" aria-pressed="${cfg.g === 'she'}"><b>she</b></button></div>
  <h4 id="pz">How long a visit?</h4><div class="seg" role="group" aria-labelledby="pz" data-k="n">${PETSIZES.map(([v, l]) => `<button data-v="${v}" aria-pressed="${v === cfg.n}" aria-label="${l}: ${v || '4 to 10'} rounds"><b>${v || '?'}</b><span>${l === 'Surprise me' ? 'Surprise' : l}</span></button>`).join('')}</div>
  <details class="mkadv petadv"><summary>Advanced options</summary>${hideCtl('pet')}</details></div></div>${petGoBar(true)}`,
      upd: cfg => {
        const nm = ($('#pname') && $('#pname').value.trim()) || cfg.pn;
        $('#sgo').textContent = `Meet ${nm}` + (cfg.n ? ` · ${cfg.n} rounds` : '');
        $('#padopt').textContent = `Just adopt ${nm}`;
        petBarSync(cfg, nm, true);
        document.querySelectorAll('.pkind svg').forEach((s, i) => {
          const q = Object.assign({}, p, { kind: PKINDS[i][0], col: cfg.col, days: 7, wear: {} });
          s.innerHTML = petArt(q, 'ok', '');
        });
      },
      // the pet without a visit: it waits in its basket on the Pet page (its first visit day comes with the first visit)
      bind: () => {
        $('#padopt').onclick = () => {
          const q = petMake(cfg);
          track('pet_adopted', { game: 'pet', item: q.kind, item_type: 'adopt_only' });
          save();
          tabs();
          toast(`Welcome, ${q.name}!`);
          start();
        };
      }
    };
  }
  const st = pstage(p.days),
    nx = pnext(p.days),
    inShell = false;
  const ln = (PACK.pet && PACK.pet.say) || 'Hi!';
  const dress = dressHTML(p, inShell);
  return {
    html: `<div class="peth"><div><h3>Pocket pet</h3><p>${esc(petName())} tells you how ${p.he ? 'he' : 'she'} feels in ${esc(LANG.name)}: hungry, tired, bored, dirty… You pick what to do about it. Its meters drift down slowly between visits.</p></div></div>
 <div class="pset">${roomHTML(dressView(p), mood === 'sulk' ? 'sulk' : 'happy', '', '', true)}
 <div class="pform"><p class="pmsg">${mood === 'sulk' ? `${esc(petName())} is sulking a bit. A visit will cheer ${p.he ? 'him' : 'her'} up.` : `<span lang="${LANG.code}">${esc(ln)}</span> ${esc(petName())} is ${mood === 'happy' ? 'doing great' : 'fine, but could use some care'}.`}<small>${st[2]}${nx ? ` · ${nx[2].toLowerCase()} on day ${nx[0]}` : ' · all grown up'}</small></p>
 ${S.petTest ? '<p class="ptest">Test mode: every item and room colour is free to try. Switch it off in Settings.</p>' : ''}
 <details class="pdress"><summary>Dress up</summary>${st[1] === 'new' ? `<div class="pdin"><p class="muted pdnone">${esc(petName())} can dress up from day 4, as a baby.</p></div>` : dress}</details>
 <details class="pdeco"><summary>Decorate the room</summary>${decoHTML()}</details>
 ${S.petTest ? `<details class="pchg"><summary>Change colour</summary><div class="pcols" role="group" aria-label="Colour">${PCOLS.map(([k, h]) => `<button class="pcol" data-pcol="${k}" aria-pressed="${p.col === k}" aria-label="${k}" title="${k}" style="--pc:${k === 'cocoa' ? 'hsl(24 38% 52%)' : `hsl(${h} 72% 70%)`}"></button>`).join('')}</div></details>` : '' /* colour is picked once; test mode can change it */}
 <h4 id="pz">How long a visit?</h4><div class="seg" role="group" aria-labelledby="pz" data-k="n">${PETSIZES.map(([v, l]) => `<button data-v="${v}" aria-pressed="${v === cfg.n}" aria-label="${l}: ${v || '4 to 10'} rounds"><b>${v || '?'}</b><span>${l === 'Surprise me' ? 'Surprise' : l}</span></button>`).join('')}</div>
 <h4 id="plv">How tricky?</h4><div class="seg plvseg" role="group" aria-labelledby="plv" data-k="t">${PLV.map(
   ([L, l, d]) => {
     const has = petLvHas(L),
       open = petLvOpen(L, p),
       nd = petLvNeed(L),
       ok = has && open && !nd.length,
       n = petPool(L).length,
       why = !has
         ? 'Coming soon for this language'
         : !open
           ? `Opens on day ${d}, when ${esc(petName())} is ${d === 4 ? 'a baby' : 'small'}`
           : nd.length
             ? 'Needs the word packs: ' + esc(packNames(nd))
             : n + ' things to do';
     return `<button data-v="${L}" aria-pressed="${String(L) === cfg.t}"${ok ? '' : ' disabled'} aria-label="${l}: ${ok ? n + ' things to do' : why}" title="${why}"><b>${ok ? L : '🔒'}</b><span>${l}</span><small>${ok ? pl(n, 'verb') : !has ? 'coming soon' : !open ? 'opens on day ' + d : 'needs packs'}</small></button>`;
   }
 ).join('')}</div>
 ${(() => {
   const nd = [2, 3, 4].map(petLvNeed).find(x => x.length);
   return nd
     ? `<p class="hh plvn">🔒 Higher levels need more word packs: ${esc(packNames(nd))}. Unlock them with your picks.</p>`
     : '';
 })()}
 <details class="mkadv petadv"><summary>Advanced options</summary>${hideCtl('pet')}<div class="pswap"><button type="button" class="pswapb" id="pswap">Swap ${esc(petName())} for a new pet</button></div></details></div></div>${petGoBar()}`,
    upd: cfg => {
      $('#sgo').textContent =
        `Visit ${petName()}` +
        (cfg.n ? ` · ${cfg.n} rounds` : '') +
        (+cfg.t > 1 ? ` · ${PLV[+cfg.t - 1][1].toLowerCase()}` : '');
      petBarSync(cfg, petName(), false);
      const w = +cfg.t >= 3;
      if (w !== PWISH) {
        PWISH = w;
        const mt = $('#stage .pmet');
        if (mt) mt.outerHTML = meterHTML(petState());
      }
    },
    bind: () => {
      const redraw = () => {
        const r = $('#stage .proom');
        if (r)
          r.outerHTML = roomHTML(
            dressView(petState()),
            petMood(p) === 'sulk' ? 'sulk' : 'happy',
            '',
            '',
            true
          );
      };
      dressBind(p, inShell, redraw);
      document.querySelectorAll('[data-pcol]').forEach(
        b =>
          (b.onclick = () => {
            p.col = b.dataset.pcol;
            document.querySelectorAll('[data-pcol]').forEach(x => x.setAttribute('aria-pressed', x === b));
            save();
            redraw();
            petIconUp();
          })
      );
      decoBind(redraw);
      $('#pswap').onclick = petBye;
    }
  };
};
// saying goodbye to the pet (Advanced options → Swap): it waves; progress stays; its things go to the new pet or not.
// A photo of it is kept (S.room.past, shared and synced with the room) for a wall of old pets later.
function petBye() {
  const p = petState(),
    nm = esc(petName()),
    st = $('#stage');
  look('pet');
  stageEl.style.minHeight = '';
  track('pet_goodbye_opened', { game: 'pet', item: p.kind, score: p.days || 0 });
  st.innerHTML = `<div class="pbye"><div class="pgv">${petSvg(p, 'happy', 'wave', 'pbyeart')}</div>
 <h3>Say goodbye to ${nm}?</h3>
 <p class="pbyesay"><span>Thank you for looking after me!</span> <span>I’m off on an adventure.</span> <span>Good luck with your ${esc(LANG.name)}!</span></p>
 <p class="pbyenote">Your words, chips, streak and progress stay exactly as they are. Only the pet changes, and Hard and Expert open again as your new pet grows.</p>
 <div class="pbyech" role="radiogroup" aria-label="${nm}’s things">
  <label><input type="radio" name="pbyek" value="keep" checked><span><b>Hand down ${nm}’s things</b><small>The new pet gets the clothes and the room as they are.</small></span></label>
  <label><input type="radio" name="pbyek" value="fresh"><span><b>Start fresh</b><small>A plain room and nothing worn. Everything you bought stays in the wardrobe.</small></span></label>
 </div>
 <div class="btns"><button type="button" class="pri" id="pbyego">Say goodbye</button><button type="button" id="pbyeno">Keep ${nm}</button></div></div>`;
  $('#pbyeno').onclick = () => start();
  $('#pbyego').onclick = () => {
    const keep = (document.querySelector('[name=pbyek]:checked') || {}).value !== 'fresh',
      r = roomS();
    track('pet_said_goodbye', {
      game: 'pet',
      item: p.kind,
      item_type: keep ? 'hand_down' : 'start_fresh',
      score: p.days || 0
    });
    r.past = (Array.isArray(r.past) ? r.past : [])
      .concat([{ name: p.name, kind: p.kind, col: p.col, he: p.he ? 1 : 0, days: p.days || 0 }])
      .slice(-12);
    if (!keep) r.pick = {};
    const wear = keep ? Object.assign({}, p.wear) : {};
    S.pet = null;
    petState().wear = wear;
    save();
    toast(`Goodbye, ${p.name}!`);
    start();
  };
  $('#pbyego').focus({ preventScroll: true });
}
// the Pet's header icon is the pet itself: redraw it whenever the pet changes (made, swapped, recoloured, a visit)
function petIconUp() {
  const g = document.querySelector('#tabs [data-m="pet"] .gi');
  if (g) g.innerHTML = gameSVG('pet');
}
// the set-up's name, pronoun, kind and colour onto the pet (kind and colour only the first time)
function petMake(cfg) {
  const p = petState(),
    inp = $('#pname');
  const nm = inp ? inp.value.trim().slice(0, 16) : '';
  if (nm) p.name = nm;
  else if (!p.name) p.name = cfg.pn || 'Pixel';
  p.he = cfg.g === 'he' ? 1 : 0;
  if (!p.kind) {
    p.kind = cfg.kind || 'kitty';
    p.col = cfg.col || 'coral';
  }
  petIconUp();
  return p;
}
function petGo(cfg) {
  const isNew = !petState().kind,
    p = petMake(cfg);
  if (isNew) track('pet_adopted', { game: 'pet', item: p.kind, item_type: 'visit' });
  const before = pstage(p.days)[1],
    t = today();
  if (p.lastDay !== t) {
    p.days = (p.days || 0) + 1;
    p.lastDay = t;
  }
  const after = pstage(p.days);
  let n = cfg.n,
    sn = false;
  if (!n) {
    n = 4 + Math.floor(Math.random() * 7);
    sn = true;
  }
  const lv = petLvFit(cfg.t, p);
  PWISH = lv >= 3;
  const s = {
    m: 'pet',
    cfg,
    n,
    lv,
    i: 0,
    ans: 0,
    right: 0,
    sn,
    key: 'pet',
    t: '',
    recent: [],
    lastBonus: -3,
    miss: []
  };
  pv = s;
  inProg = 'pet';
  save();
  if (sn) toast('Surprise: ' + pl(n, 'round'));
  if (before !== after[1]) return petGrow(before, after, () => petNext());
  petNext();
}
// the moment it grows into its next stage
function petGrow(from, to, then) {
  const p = petState();
  look('pet');
  const st = $('#stage');
  stageEl.style.minHeight = '';
  const q = Object.assign({}, p, { days: PSTAGES.find(x => x[1] === from)[0] });
  st.innerHTML =
    `<div class="pgrow"><div class="pgv"><svg class="pcrit old" viewBox="0 0 120 112" aria-hidden="true">${petArt(q, 'ok', '')}</svg><svg class="pcrit new" viewBox="0 0 120 112" aria-hidden="true">${petArt(p, 'happy', '')}</svg></div>` +
    `<h3>${esc(petName())} grew: ${to[2].toLowerCase()} now</h3><p>${from === 'new' ? `Out of the basket! ${esc(petName())} can dress up now. Small on day 7, half-grown on day 14 and grown-up on day 30.` : 'Every day you visit counts.'}</p><div class="btns"><button class="pri" id="pgo">Start the visit</button></div></div>`;
  toast(`${petName()} grew!`);
  $('#pgo').onclick = then;
  $('#pgo').focus({ preventScroll: true });
}
let pv = null;
function pickNeed(p, lv) {
  const needs = petPool(lv || 1);
  const w = needs.map(n => Math.pow(105 - p.m[needM(n)], 1.6) + 8);
  let r = Math.random() * w.reduce((a, b) => a + b, 0),
    i = 0;
  while (r > w[i] && i < w.length - 1) {
    r -= w[i];
    i++;
  }
  return needs[i];
}
function petNext() {
  const st = $('#stage'),
    s = pv;
  if (s.i >= s.n) return petEnd();
  look('pet');
  const p = petState(),
    P = PACK.pet,
    ear0 = hideOf('pet', 'word') === 'off',
    ear = ear0 && canSpeak();
  // no "is this right?" questions in picture mode: they need reading
  const bonus =
    petPics() !== 'pics' && (P.did || []).length && s.i >= 2 && s.i - s.lastBonus >= 4 && Math.random() < 0.4;
  let line,
    need,
    A,
    list,
    isBonus = false,
    claim = '';
  if (bonus) {
    isBonus = true;
    s.lastBonus = s.i;
    line = mix(P.did.filter(d => !s.recent.includes(d.t)))[0] || P.did[0];
    need = line.n;
    const yes = Math.random() < 0.5;
    A = yes ? 'yes' : 'no';
    claim = (yes ? line.yes : line.no).replace(/\{name\}/g, petName());
    list = [
      ['yes', 'Yes, that’s correct'],
      ['no', 'No, that’s not it']
    ];
  } else {
    need = pickNeed(p, s.lv);
    const cand = P.lines.filter(l => l.n === need);
    line = mix(cand.filter(l => !s.recent.includes(l.t)))[0] || cand[0];
    const V = P.verbs[need];
    A = V.w;
    // picture mode (pet-pictures.js): no two look-alike pictures among the choices, if the level has enough verbs
    const pm = petPics(),
      ks = mix(petPool(s.lv).filter(k => !clash(k, need) && P.verbs[k].w !== V.w)),
      pick = [];
    for (const k of ks)
      if (
        pick.length < 3 &&
        (pm === 'words' || (PETPIC[k] && !picNear(k, need) && !pick.some(c => picNear(c, k))))
      )
        pick.push(k);
    for (const k of ks) if (pick.length < 3 && !pick.includes(k)) pick.push(k);
    const lab = k =>
      pm === 'words'
        ? esc(P.verbs[k].w)
        : petPicSvg(k) + (pm === 'both' || !PETPIC[k] ? `<span class="ppw">${esc(P.verbs[k].w)}</span>` : '');
    list = mix([need].concat(pick)).map(k => [P.verbs[k].w, lab(k), P.verbs[k].w]);
  }
  s.recent = s.recent.concat([line.t]).slice(-6);
  const txt = !isBonus && line.tf && !p.he ? line.tf : line.t;
  Object.assign(s, { line, need, A, txt, isBonus, claim });
  const face = isBonus
    ? 'happy'
    : need === 'sleep' || (P.verbs[need] || {}).face === 'sleep'
      ? 'sleep'
      : petMood(p) === 'sulk'
        ? 'sulk'
        : 'ok';
  st.innerHTML =
    progHTML(
      s,
      `Visit · ${esc(petName())}${s.lv > 1 ? ' · ' + PLV[s.lv - 1][1].toLowerCase() : ''}${s.sn ? ' · surprise size' : ''}`,
      'Round'
    ) +
    `<div class="petrow">${roomHTML(p, face, '')}<div class="pbub"><div class="pbw">${ear ? earCard(txt, 'what your pet says') : `<p class="ptxt" lang="${LANG.code}" data-sayq="${esc(txt)}">${esc(txt)}</p>${spk(txt, 1, 'Q')}`}</div>` +
    `<p class="pq">${isBonus ? `${esc(petName())} tells you about its day. Is this correct? <b>“${esc(claim)}”</b>` : `What should ${esc(petName())} do?`}${ear0 && !ear ? ' <span class="muted">(No voice here, so the words are shown.)</span>' : ''}</p></div></div>`;
  speakNew(txt, ear);
  tiles4(
    list,
    A,
    ok => petAnswer(ok),
    [isBonus ? 'two' : '', petPics() !== 'words' ? 'pics' : ''].join(' ').trim(),
    !isBonus
  );
  actRow();
  fbSlot(
    res(
      'bad',
      'Not quite',
      `<p class="ptx" lang="${LANG.code}">${esc(txt)}</p><p>${esc(line.en)}</p><p>The answer: <b>${esc(A)}</b></p>`
    ),
    '',
    B('nx', 'Next', 1)
  );
}
function petAnswer(ok) {
  const s = pv,
    p = petState(),
    P = PACK.pet,
    V = P.verbs[s.need] || { w: '', en: '' },
    m = needM(s.need);
  if (ok && m) p.m[m] = Math.min(100, p.m[m] + (s.isBonus ? 10 : 24));
  p.t = Date.now();
  recW(s.line.w, ok);
  recW([V.w], ok);
  if (!ok) s.miss.push(s.line);
  scored(s, ok);
  save();
  const rm = $('#stage .proom');
  if (rm) {
    const vf = V.face,
      face = ok
        ? s.need === 'sleep' || vf === 'sleep'
          ? 'sleep'
          : s.need === 'eat' || s.need === 'drink' || vf === 'eat'
            ? 'eat'
            : 'happy'
        : 'huh';
    rm.outerHTML = roomHTML(p, face, ok && !s.isBonus ? V.act || s.need : '', ok ? m : '');
    const pp = $('#ppet');
    if (pp) pp.classList.add(ok ? 'act' : 'conf');
  }
  const ln = `<p class="ptx"><span lang="${LANG.code}">${esc(s.txt)}</span>${spk(s.txt, 0, 'A')}</p><p class="muted">${esc(s.line.en)}</p>`;
  if (s.isBonus)
    fill(
      res(
        ok ? 'good' : 'bad',
        ok ? 'Correct' : 'Not quite',
        `${ln}<p>${esc(petName())} ${s.A === 'yes' ? 'really did' : 'didn’t do'} that: the sentence says “${esc(s.line.en)}”</p>`
      ),
      B('nx', 'Next', 1)
    );
  else
    fill(
      res(
        ok ? 'good' : 'bad',
        ok
          ? `Correct · ${esc(V.w)}: ${esc(V.en)}`
          : `Not quite · ${esc(petName())} wanted to ${esc(needEn(s.need))}`,
        `${ln}${ok ? '' : `<p>The answer: <b lang="${LANG.code}">${esc(V.w)}</b> <span class="muted">(${esc(V.en)})</span></p>`}`
      ),
      B('nx', 'Next', 1)
    );
  $('#stage').dataset.saya = V.w || '';
  $('#nx').onclick = () => {
    s.i++;
    petNext();
  };
  // like the Market's customer: tapping the pet (its room) brings the next question
  const room = $('#stage .proom');
  if (room)
    room.onclick = () => {
      const nx = $('#nx');
      if (nx && pv === s) nx.click();
    };
}
function petEnd() {
  const s = pv,
    p = petState();
  inProg = null;
  stageEl.style.minHeight = '';
  look('pet');
  const earned = chipsEarned(Math.floor(s.right / 3) + (perkOn('verb') ? 1 : 0));
  const mood = petMood(p),
    nx = pnext(p.days);
  $('#stage').innerHTML =
    `<div class="pend">${roomHTML(p, mood === 'sulk' ? 'sulk' : 'happy', mood === 'happy' ? 'play' : '', '', true)}<div class="pendb"><h3>${mood === 'happy' ? `${esc(petName())} is very happy` : mood === 'sulk' ? `${esc(petName())} still needs a little care` : `${esc(petName())} is doing fine`}</h3>` +
    `<div class="big"><b>${s.right} of ${s.n}</b><span>correct · ${pct(s)}%</span></div><dl class="rstats"><div><dt>Chips</dt><dd>+${earned}</dd></div><div><dt>Day</dt><dd>${p.days || 1}</dd></div></dl>` +
    `<p class="muted">The meters drift down slowly between visits. Come back tomorrow and ${esc(petName())} will be a day older${nx ? `: ${nx[2].toLowerCase()} on day ${nx[0]}` : ''}.</p></div></div>` +
    endBtns(s);
  bindEnd(s);
}

// ---------- this game in the list of activities (core/games.js) ----------
game('pet', {
  tab: 10,
  show: () => hasPet(),
  name: 'Pocket pet',
  short: 'Pet',
  // the tile: your own pet, young, with its mood, on the night room's navy (no clothes: they hide the ears at this size).
  // At its real age (a newborn in its basket for the first days).
  art: () => {
    const p = petState();
    return `<rect width="64" height="64" fill="#2b3f70"/><svg x="2" y="4" width="60" height="60" viewBox="24 27 72 72">${petArt({ ...p, wear: {} }, petMood(p), '')}</svg>`;
  },
  icon: '<path d="M7.3 8.4C6.5 6.7 6.8 4.9 8.2 4.5c1.3-.3 2.3.8 2.6 1.9M16.7 8.4c.8-1.7.5-3.5-.9-3.9-1.3-.3-2.3.8-2.6 1.9" fill="#fff6fb"/><path d="M12 6.2c-4.6 0-7.6 3.3-7.6 7.3S7.6 20 12 20s7.6-2.5 7.6-6.5-3-7.3-7.6-7.3z" fill="#fff6fb"/><circle cx="9.3" cy="12.7" r="1.35" fill="currentColor" stroke="none"/><circle cx="14.7" cy="12.7" r="1.35" fill="currentColor" stroke="none"/><circle cx="9.7" cy="12.2" r=".4" fill="#fff" stroke="none"/><circle cx="15.1" cy="12.2" r=".4" fill="#fff" stroke="none"/><ellipse cx="7.6" cy="15.1" rx="1.2" ry=".75" fill="#ff8fb3" stroke="none"/><ellipse cx="16.4" cy="15.1" rx="1.2" ry=".75" fill="#ff8fb3" stroke="none"/><path d="M10.9 15.3c.6.6 1.6.6 2.2 0"/>',
  tip: ln => `Look after your pet: tell it what to do, in ${ln}`,
  look: 'pet',
  go: 'petGo',
  sizes: [[4, 7, 10, 0], 4],
  sizeMap: { 20: 10 },
  topic: t => (['1', '2', '3', '4'].includes(t) ? t : '1'),
  opts: [
    [
      'word',
      'on',
      [
        ['on', 'On'],
        ['off', 'Off (listen only)']
      ],
      'Show what it says'
    ],
    [
      'btn',
      'words',
      [
        ['words', 'Words'],
        ['pics', 'Pictures'],
        ['both', 'Both']
      ],
      'Buttons'
    ]
  ],
  optsNote:
    'Listen only: you hear what your pet says; the words show after you answer. Pictures: for players who don’t read yet (try them with listen only).',
  keys: [
    ['1 2 | 3 4', 'answer: left column | right column'],
    ['↵', 'next'],
    ['Q', 'hear it again'],
    ['A', 'hear the answer']
  ],
  leave: 'Leave your pet?',
  state: () => pv,
  track: 'pet',
  view: 'pet',
  play: 'pet',
  params: (p, a) => {
    p.difficulty = 'level_' + (a.t || '1');
    p.question_count = a.n || 'surprise';
    p.game_parameters = 'show_text=' + (trkHide('pet', 'word') || 'on');
  }
});
