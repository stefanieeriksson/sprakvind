// games/colouring.js: Colouring ("clr", Test mode): for little ones who can't read yet. Hear "Paint the cat blue", pick the colour, tap the cat.
//
// One silly scene per round (CLRSCENES: a kitchen with a cat chef, a picnic on the moon, a parade down the street),
// with about 15 outlined things; a round of 4, 7 or 12 questions asks about some of them and the painting stays.
// Easy: the thing is highlighted and only the colour is said. Medium: the thing and the colour.
// A wrong thing or colour just wiggles; nothing is painted wrong. At the end the rest can be coloured freely.
// Things are matched to the language's words by their picture (the word's emoji), so every language gets the same
// scenes; a thing the language has no word for is left out of the questions. No word progress; a chip per 3 right.

// ---------- the drawings: each thing is a group; its .f parts take the paint ----------
const CK = 'stroke="#2b2233" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
const cf = d => `<path class="f" d="${d}" fill="#fff" ${CK}/>`; // a paintable part
const cl = d => `<path d="${d}" fill="none" ${CK}/>`; // a line
const cd = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r || 2.4}" fill="#2b2233"/>`; // a dot (eyes)
const cc = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const ce = (x, y, rx, ry) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
// the things, drawn around (0,0), about 70 units wide
const CLRART = {
  '🐈': () =>
    cf('M-26 30c-4-22 6-38 26-38s30 16 26 38z') +
    cf('M-18-14l-2-24 12 10zM18-14l2-24-12 10z') +
    cf(cc(0, -18, 18)) +
    cl('M26 22c16 0 18-14 10-20') +
    cd(-7, -20) +
    cd(7, -20) +
    cl('M-3-12l3 3 3-3M-22-12l-12-2M-22-8l-12 2M22-12l12-2M22-8l12 2'),
  '🐕': () =>
    cf(ce(4, 16, 30, 18)) +
    cf(cc(-22, -10, 17)) +
    cf('M-36-20c-10 4-10 22-2 26 4-8 6-18 2-26zM-8-20c10 4 10 22 2 26-4-8-6-18-2-26z') +
    cl('M34 8c10-6 12-16 8-22M-14 30v12M22 30v12') +
    cd(-27, -12) +
    cd(-17, -12) +
    `<ellipse cx="-22" cy="-2" rx="5" ry="3.5" fill="#2b2233"/>`,
  '🐟': () =>
    cf('M-30 0c14-22 40-22 50 0-10 22-36 22-50 0z') +
    cf('M20 0l18-16v32z') +
    cd(-16, -4) +
    cl('M-2-12c4 8 4 16 0 24'),
  '🐘': () =>
    cf('M-30 30v-30c0-20 14-30 34-30s34 10 34 30v30h-14v-14h-40v14z') +
    cf('M-28-6c-18 0-22-26-6-34 12-6 22 4 22 16') +
    cf('M-30-2c-12 2-16 16-18 30 8 0 10-8 12-16') +
    cd(-24, -16),
  '🐇': () =>
    cf(ce(0, 18, 24, 20)) +
    cf(cc(0, -14, 14)) +
    cf('M-8-24c-6-20-4-34 2-34s6 14 2 34zM8-24c6-20 4-34-2-34s-6 14-2 34z') +
    cd(-5, -16) +
    cd(5, -16) +
    cl('M-2-8l2 2 2-2'),
  '🐧': () =>
    cf('M0-38c-20 0-26 26-26 46 0 18 10 28 26 28s26-10 26-28c0-20-6-46-26-46z') +
    `<path d="M0-18c-12 0-14 18-14 30s6 18 14 18 14-6 14-18-2-30-14-30z" fill="#fff" ${CK}/>` +
    cd(-7, -26) +
    cd(7, -26) +
    `<path d="M-5-20h10l-5 7z" fill="#ffb02e" ${CK}/>` +
    cl('M-12 36h-8M12 36h8'),
  '🦒': () =>
    cf(
      'M-26 40v-30c0-10 8-16 22-16h10v-40c0-6 6-8 10-8h10c6 0 8 6 4 8l-10 2v60c8 0 12 6 12 14v10h-10v-10h-38v10z'
    ) +
    cl('M16-54l-2-8M24-54l2-8') +
    cd(22, -46) +
    `<g fill="none" ${CK}><circle cx="-12" cy="10" r="4"/><circle cx="4" cy="14" r="4"/><circle cx="12" cy="-20" r="3"/></g>`,
  '🐄': () =>
    cf('M-34 30v-34c0-8 6-14 14-14h40c8 0 14 6 14 14v34h-12v-10h-44v10z') +
    cf('M24-24c0-10 8-16 18-16s14 8 14 16-6 16-16 16-16-6-16-16z') +
    cl('M30-38l-4-8M50-38l4-8M-6-14c-6 6-4 14 4 14s8-10 2-14z') +
    cd(36, -26) +
    cd(48, -26),
  '🦆': () =>
    cf(
      'M-30 10c0-14 16-18 30-12 0-20 10-30 22-30s18 10 18 20-8 14-14 18c8 4 12 12 6 20-8 10-28 10-44 6-14-4-18-12-18-22z'
    ) +
    `<path d="M40-16l14 4-14 6z" fill="#ffb02e" ${CK}/>` +
    cd(28, -18) +
    cl('M-6 8c8 10 22 10 28 0'),
  '🐖': () =>
    cf(ce(0, 10, 36, 24)) +
    cf('M-22-10l-6-14 14 6zM22-10l6-14-14 6z') +
    `<ellipse cx="0" cy="12" rx="11" ry="8" fill="#fff" ${CK}/>` +
    cd(-4, 12, 2) +
    cd(4, 12, 2) +
    cd(-12, -2) +
    cd(12, -2) +
    cl('M-20 34v8M20 34v8M36 4c8-6 4-12 0-8'),
  '🦉': () =>
    cf('M-26 30c-6-30 0-56 26-56s32 26 26 56z') +
    cf('M-22-22l-6-14 14 8zM22-22l6-14-14 8z') +
    `<g fill="#fff" ${CK}><circle cx="-10" cy="-10" r="9"/><circle cx="10" cy="-10" r="9"/></g>` +
    cd(-10, -10, 3.5) +
    cd(10, -10, 3.5) +
    `<path d="M-4 0h8l-4 7z" fill="#ffb02e" ${CK}/>`,
  '🐢': () =>
    cf('M-34 10c0-24 16-34 34-34s34 10 34 34z') +
    cf('M34 6c4-10 18-10 20 0s-10 12-20 6zM-26 10v10h10v-10zM16 10v10h10v-10z') +
    cd(46, 2) +
    cl('M-16-14l16 10 16-10M0-4v14'),
  '🐻': () =>
    cf(ce(0, 18, 28, 22)) +
    cf(cc(0, -14, 18)) +
    cf(cc(-14, -30, 7) + cc(14, -30, 7)) +
    `<ellipse cx="0" cy="-8" rx="7" ry="5" fill="#fff" ${CK}/>` +
    cd(0, -10, 2.4) +
    cd(-7, -18) +
    cd(7, -18),
  '🦜': () =>
    cf('M-6-30c16 0 22 14 18 30-2 10-8 18-16 22l-10 26-6-2 8-26c-10-8-12-22-8-34 2-10 8-16 14-16z') +
    `<path d="M10-26c8 0 12 4 10 10-4-2-8-2-10 0z" fill="#ffb02e" ${CK}/>` +
    cd(2, -22),
  '🍳': () =>
    cf(cc(-8, 0, 26)) +
    cf('M18-4h40v8h-40z') +
    `<path d="M-14-6c0-8 12-8 12 0s-12 8-12 0z" fill="#ffd84d" ${CK}/>`,
  '🍰': () =>
    cf('M-30 30v-22l30-18 30 18v22z') +
    cl('M-30 8l30 0 30 0M0-10v40') +
    cf('M-3-10v-14h6v14z') +
    `<path d="M0-26c-4-4 0-10 0-10s4 6 0 10z" fill="#ffb02e" ${CK}/>`,
  '🪑': () => cf('M-20-40h40v38h-40z') + cf('M-26-2h52v10h-52z') + cl('M-22 8v32M22 8v32M-14 8v22M14 8v22'),
  '🍌': () => cf('M-34-10c10 30 50 34 68 6-4-4-8-4-10 0-14 16-40 12-50-10z') + cl('M-34-10l-4-6'),
  '🍎': () =>
    cf('M0-16c-14-10-32-2-32 16s14 34 32 26c18 8 32-8 32-26s-18-26-32-16z') +
    cl('M0-16c0-8 2-14 6-18') +
    cf('M4-28c6-8 16-8 18-4-6 6-14 6-18 4z'),
  '🥚': () => cf('M0-30c14 0 24 22 24 36s-10 24-24 24-24-10-24-24 10-36 24-36z'),
  '🧀': () =>
    cf('M-32 20v-20l58-24 6 44z') +
    `<g fill="none" ${CK}><circle cx="-12" cy="8" r="5"/><circle cx="12" cy="0" r="4"/><circle cx="18" cy="14" r="3"/></g>`,
  '🕰️': () => cf(cc(0, 0, 28)) + `<circle cx="0" cy="0" r="20" fill="#fff" ${CK}/>` + cl('M0 0v-14M0 0l10 6'),
  '💡': () =>
    cf('M0-32c-16 0-24 12-24 24 0 10 8 16 10 24h28c2-8 10-14 10-24 0-12-8-24-24-24z') +
    cl('M-12 18h24M-10 24h20M-6 30h12'),
  '🪴': () =>
    cf('M-22 4h44l-6 30h-32z') +
    cl('M0 4c0-20-14-30-24-34 0 14 10 30 24 34zM0 4c0-22 12-34 26-38 0 16-10 34-26 38z'),
  '🎈': () =>
    cf('M0-40c-16 0-24 14-24 26s12 26 24 26 24-14 24-26-8-26-24-26z') + cl('M0 12l-4 6 4 6c-6 8 2 12-2 22'),
  '🍉': () =>
    cf('M-36-6a36 36 0 0 0 72 0z') +
    `<path d="M-28-6a28 28 0 0 0 56 0z" fill="#fff" ${CK}/>` +
    cd(-12, 4) +
    cd(0, 10) +
    cd(12, 4),
  '🍓': () =>
    cf('M0 30c-18-12-30-28-26-40 4-10 18-12 26-6 8-6 22-4 26 6 4 12-8 28-26 40z') +
    `<path d="M-14-18l14 8 14-8-8-4-6-6-6 6z" fill="#6cc36b" ${CK}/>` +
    cd(-8, 0, 1.6) +
    cd(6, 6, 1.6) +
    cd(0, 16, 1.6),
  '🍕': () =>
    cf('M-30-24h60l-30 56z') +
    cf('M-32-30h64v8h-64z') +
    `<g fill="none" ${CK}><circle cx="-8" cy="-10" r="5"/><circle cx="10" cy="-6" r="5"/><circle cx="0" cy="10" r="4"/></g>`,
  '🎸': () =>
    cf(cc(-14, 14, 18) + cc(2, -2, 13)) +
    cf('M8-12l30-30 6 6-30 30z') +
    `<circle cx="-8" cy="8" r="5" fill="#2b2233"/>`,
  '📷': () =>
    cf('M-34-16h18l6-8h20l6 8h18v40h-68z') +
    `<circle cx="0" cy="4" r="13" fill="#fff" ${CK}/>` +
    `<circle cx="0" cy="4" r="6" fill="#2b2233"/>`,
  '🧳': () => cf('M-34-18h68v44h-68z') + cl('M-10-18v-10h20v10M-20-18v44M20-18v44'),
  '🌸': () =>
    cf(cc(0, -16, 10) + cc(15, -5, 10) + cc(9, 13, 10) + cc(-9, 13, 10) + cc(-15, -5, 10)) +
    `<circle cx="0" cy="0" r="7" fill="#ffd84d" ${CK}/>` +
    cl('M0 22v22'),
  '🕶️': () =>
    cf('M-36-8h30v12c0 8-6 12-14 12s-16-4-16-12zM6-8h30v12c0 8-6 12-14 12s-16-4-16-12z') + cl('M-6-4h12'),
  '🧣': () =>
    cf('M-30-10c20 10 40 10 60 0v12c-20 10-40 10-60 0zM10 4h14v34h-14z') + cl('M12 38v6M18 38v6M22 38v6'),
  '🧢': () => cf('M-26 6c0-22 12-32 26-32s26 10 26 32z') + cf('M20 2c14 0 22 4 22 8h-22z') + cd(0, -26, 3),
  '☂️': () =>
    cf('M-40 0c0-24 18-36 40-36s40 12 40 36c-6-6-14-6-20 0-6-6-14-6-20 0-6-6-14-6-20 0-6-6-14-6-20 0z') +
    cl('M0 0v34c0 6-10 6-10 0'),
  '🎒': () =>
    cf('M-24-24c0-10 8-14 24-14s24 4 24 14v54h-48z') +
    cf('M-16 6h32v18h-32z') +
    cl('M-10-38c0-10 20-10 20 0'),
  '👓': () =>
    `<g class="f" fill="#fff" ${CK}><circle cx="-16" cy="0" r="13"/><circle cx="16" cy="0" r="13"/></g>` +
    cl('M-3-2c2-3 4-3 6 0M-29-2l-10-6M29-2l10-6'),
  '🛹': () =>
    cf('M-40-6h80c6 0 6 10 0 10h-80c-6 0-6-10 0-10z') +
    `<g fill="#fff" ${CK}><circle cx="-24" cy="12" r="6"/><circle cx="24" cy="12" r="6"/></g>`,
  '👢': () => cf('M-16-36h24v44c10 2 24 8 24 20v6h-48z') + cl('M-16 28h48'),
  '📚': () =>
    cf('M-30-36h60v72h-60z') + cl('M-30-12h60M-30 12h60M-20-34v20M-12-34v20M4-10v20M14-10v20M-18 14v20'),
  '🛋️': () =>
    cf('M-40-10c0-10 8-14 14-14h52c6 0 14 4 14 14v30h-80z') +
    cf('M-48-4h12v28h-12zM36-4h12v28h-12z') +
    cl('M-32 4h64M-44 24v10M44 24v10'),
  '📺': () =>
    cf('M-36-24h72v46h-72z') +
    `<rect x="-28" y="-16" width="56" height="30" fill="#fff" ${CK}/>` +
    cl('M-12-24l-8-12M12-24l8-12M-16 22l-6 10M16 22l6 10')
};
// ---------- the scenes: a background and where each thing stands (x, y, scale, rotation) ----------
const CLRSCENES = [
  {
    id: 'kitchen',
    n: 'The cat’s kitchen',
    bg: `<rect width="480" height="320" fill="#fffdf6"/><path d="M0 236h480" ${CK} fill="none"/><path d="M0 236h480v84h-480z" fill="#f3efe4"/><rect x="320" y="34" width="120" height="84" fill="#fff" ${CK}/><path d="M380 34v84M320 76h120" fill="none" ${CK}/>`,
    items: [
      ['🐈', 170, 190, 1.4, -6],
      ['🍳', 236, 116, 1, -30],
      ['🐕', 330, 214, 1.2, 0],
      ['🍰', 74, 210, 1, 0],
      ['🪑', 420, 260, 0.9, 8],
      ['🍌', 260, 50, 0.7, 40],
      ['🍎', 120, 60, 0.8, 0],
      ['🥚', 300, 150, 0.6, 20],
      ['🧀', 60, 120, 0.8, -12],
      ['🕰️', 240, 270, 0.7, 0],
      ['💡', 170, 36, 0.7, 0],
      ['🪴', 40, 274, 0.9, 0],
      ['🐟', 400, 150, 0.8, -20],
      ['🎈', 110, 130, 0.8, -10],
      ['🛋️', 200, 290, 0.6, 0]
    ]
  },
  {
    id: 'moon',
    n: 'A picnic on the moon',
    bg: `<rect width="480" height="320" fill="#f4f1ff"/><path d="M0 248c80-30 160-30 240 0s160 30 240 0v72h-480z" fill="#eceaf3" ${CK}/><g fill="none" ${CK}><circle cx="80" cy="290" r="10"/><circle cx="400" cy="286" r="12"/><circle cx="260" cy="300" r="7"/></g><g fill="#2b2233"><circle cx="40" cy="40" r="2"/><circle cx="300" cy="24" r="2"/><circle cx="450" cy="60" r="2"/><circle cx="200" cy="80" r="1.6"/></g>`,
    items: [
      ['🐘', 140, 214, 1.4, 0],
      ['🐇', 330, 222, 1, 0],
      ['🐧', 420, 214, 1, 10],
      ['🕶️', 420, 186, 0.6, 10],
      ['🎸', 250, 200, 1, -20],
      ['🍉', 60, 250, 0.8, 0],
      ['🍓', 200, 270, 0.6, 0],
      ['🧀', 380, 60, 1.1, 10],
      ['🍕', 290, 280, 0.7, 20],
      ['📷', 300, 70, 0.8, -10],
      ['🧳', 230, 120, 0.8, 14],
      ['🦉', 120, 60, 0.9, 0],
      ['🌸', 440, 290, 0.6, 0],
      ['🐢', 340, 140, 0.8, -8],
      ['🎈', 30, 70, 0.8, 0]
    ]
  },
  {
    id: 'parade',
    n: 'The great street parade',
    bg: `<rect width="480" height="320" fill="#f7fbff"/><path d="M0 250h480v70h-480z" fill="#eef1f5"/><path d="M0 250h480M40 285h40M160 285h40M280 285h40M400 285h40" fill="none" ${CK}/><path d="M20 250v-120h70v120M380 250v-150h80v150" fill="none" ${CK}/><path d="M34 150h16v18h-16zM60 150h16v18h-16zM396 120h16v18h-16zM428 120h16v18h-16z" fill="none" ${CK}/>`,
    items: [
      ['🦒', 230, 180, 1.3, 0],
      ['🧣', 252, 130, 0.55, 0],
      ['🧢', 262, 96, 0.5, 10],
      ['🐟', 110, 196, 0.9, -10],
      ['🛹', 110, 236, 0.9, 0],
      ['🐄', 360, 220, 1, 0],
      ['☂️', 380, 140, 0.8, -10],
      ['🦆', 50, 280, 0.8, 0],
      ['🎒', 160, 290, 0.6, 0],
      ['🐖', 300, 290, 0.8, 0],
      ['👓', 300, 278, 0.4, 0],
      ['🐻', 440, 286, 0.8, 0],
      ['🦜', 150, 70, 0.8, -10],
      ['🎈', 330, 50, 0.8, 8],
      ['👢', 60, 210, 0.6, 0]
    ]
  }
];
// ---------- saying it: "Paint the cat blue" in each language ----------
const CLR_KEYS = ['red', 'blue', 'green', 'yellow', 'black', 'white', 'grey'];
const CLR_HEX = {
  red: '#e5413b',
  blue: '#2f6fe0',
  green: '#34a853',
  yellow: '#ffd23f',
  black: '#3a3540',
  white: '#ffffff',
  grey: '#9aa0a8'
};
// Japanese: the colour as a noun (Easy) and as "…く / …に" before ぬって (Medium)
const CLR_JA = {
  red: ['あか', 'あかく'],
  blue: ['あお', 'あおく'],
  green: ['みどり', 'みどりに'],
  yellow: ['きいろ', 'きいろく'],
  black: ['くろ', 'くろく'],
  white: ['しろ', 'しろく'],
  grey: ['グレー', 'グレーに']
};
const SV_NT = {
  röd: 'rött',
  blå: 'blått',
  grön: 'grönt',
  gul: 'gult',
  svart: 'svart',
  vit: 'vitt',
  grå: 'grått'
};
// the language's colour entry for an English colour key (en is the Swedish-base pack: its k is English)
const clrCol = k => {
  const L = LANG.code;
  return Object.values(COLS).find(c => (L === 'en' ? c.k : (c.en || '').toLowerCase()) === k);
};
const clrBase = k => {
  const c = clrCol(k);
  return c ? String(c.w).split('/')[0] : k;
};
function clrSay(card, k, easy) {
  const L = LANG.code,
    col = clrBase(k);
  if (L === 'ja') return easy ? CLR_JA[k][0] : `${card.es}を ${CLR_JA[k][1]} ぬって ください。`;
  if (easy) return col;
  const w = card.es;
  if (L === 'es') return `Pinta ${w} de ${col}.`;
  if (L === 'fr') return `Colorie ${w} en ${col}.`;
  if (L === 'de') {
    let n = w;
    if (card.g === 'm') {
      const b = w.replace(/^der /, '');
      n = 'den ' + (GEN_DE_WEAK[b] || b);
    }
    return `Mal ${n} ${col} an.`;
  }
  if (L === 'sv') {
    const c2 = card.g === 'n' ? SV_NT[col] || col + 't' : col;
    return `Måla ${card.def} ${c2}.`;
  }
  if (L === 'en') return `Paint ${w.replace(/^(a|an) /, 'the ').replace(/^(?!the )/, 'the ')} ${col}.`;
  return `${w}: ${col}`;
}
const clrCard = e =>
  C.find(
    c => c.e === e && c.t === 'n' && (LANG.code !== 'sv' || c.def) && !(LANG.code === 'de' && c.g === 'pl')
  );
// ---------- the game ----------
const CLRSIZES = [
  [4, 'Small'],
  [7, 'Medium'],
  [12, 'Large']
];
SUI.clr = cfg => {
  if (![4, 7, 12].includes(cfg.n)) cfg.n = 7;
  if (!['easy', 'medium'].includes(cfg.t)) cfg.t = 'easy';
  return {
    html: `<div class="clrh"><div><h3>Colouring</h3><p>For little ones who can’t read yet. Listen to what to paint, pick the colour, then tap the thing. The picture stays as you go, and at the end you can colour the rest.</p></div></div>
 <h4 id="clv">How tricky?</h4><div class="seg" role="group" aria-labelledby="clv" data-k="t"><button data-v="easy" aria-pressed="${cfg.t === 'easy'}"><b>1</b><span>Easy</span><small>Just the colour</small></button><button data-v="medium" aria-pressed="${cfg.t === 'medium'}"><b>2</b><span>Medium</span><small>The thing and the colour</small></button></div>
 <h4 id="clz">How many?</h4><div class="seg" role="group" aria-labelledby="clz" data-k="n">${CLRSIZES.map(([v, l]) => `<button data-v="${v}" aria-pressed="${v === cfg.n}"><b>${v}</b><span>${l}</span></button>`).join('')}</div>
 ${hideCtl('clr')}<div class="gofoot"><div class="pinfo"><b id="dsum"></b><span id="sinfo"></span></div><button class="pri go" id="sgo"></button></div>`,
    upd: cfg => {
      $('#sgo').textContent = `Start colouring · ${cfg.n}`;
      $('#dsum').textContent = `${cfg.n} things to paint, about ${minsRange(cfg.n, 12, 25)} minutes`;
      $('#sinfo').textContent = 'Turn the sound on: the game says what to paint.';
    }
  };
};
let cv = null;
function clrGo(cfg) {
  const n = [4, 7, 12].includes(cfg.n) ? cfg.n : 7,
    easy = cfg.t !== 'medium',
    sc = CLRSCENES[Math.floor(Math.random() * CLRSCENES.length)],
    can = mix(sc.items.map(it => it[0]).filter((e, i, a) => a.indexOf(e) === i && clrCard(e)));
  const q = can.slice(0, n).map(e => ({ e, k: CLR_KEYS[Math.floor(Math.random() * CLR_KEYS.length)] }));
  // no white for a thing that is already white (it would look unpainted): pick again
  q.forEach(x => {
    if (x.k === 'white') x.k = mix(CLR_KEYS.filter(k => k !== 'white'))[0];
  });
  cv = {
    m: 'clr',
    cfg,
    t: '',
    sc,
    q,
    n: q.length,
    i: 0,
    ans: 0,
    right: 0,
    easy,
    paint: {},
    pick: '',
    miss: 0,
    free: false
  };
  inProg = 'clr';
  look('clr');
  clrDraw();
  clrAsk();
}
function clrSceneSvg() {
  const s = cv;
  return `<svg class="clrsc" viewBox="0 0 480 320" role="img" aria-label="${esc(s.sc.n)}">${s.sc.bg}${s.sc.items
    .map(([e, x, y, k, r], j) => {
      const p = s.paint[j];
      return `<g class="it" data-j="${j}" data-e="${e}" transform="translate(${x} ${y}) rotate(${r}) scale(${k})"${p ? ` style="--pc:${CLR_HEX[p]}"` : ''}>${CLRART[e] ? CLRART[e]() : ''}</g>`;
    })
    .join('')}</svg>`;
}
function clrDraw() {
  const s = cv,
    st = $('#stage');
  const pal = CLR_KEYS.map(
    k =>
      `<button type="button" class="clrpot${s.pick === k ? ' on' : ''}" data-k="${k}" style="--c:${CLR_HEX[k]}" aria-label="${k}" aria-pressed="${s.pick === k}"></button>`
  ).join('');
  st.innerHTML =
    (s.free
      ? `<div class="clrfree"><b>Well done! ${s.right} of ${s.n} right first time.</b><span>Now colour the rest any way you like.</span></div>`
      : progHTML(s, 'Colouring · ' + s.sc.n, 'Thing')) +
    `<div class="clrw"><div class="clrbar"><button type="button" class="spk big clrsay" aria-label="Hear it again">${SPK}</button><p class="clrtx" id="clrtx" lang="${LANG.code}"></p></div>${clrSceneSvg()}<div class="clrpal" role="group" aria-label="Colours">${pal}</div></div>` +
    (s.free ? endBtns(s) : '');
  st.querySelector('.clrpal').onclick = e => {
    const b = e.target.closest('.clrpot');
    if (!b) return;
    s.pick = b.dataset.k;
    st.querySelectorAll('.clrpot').forEach(x => {
      x.classList.toggle('on', x === b);
      x.setAttribute('aria-pressed', x === b);
    });
    if (s.cur && s.cur.easy) clrTap(s.cur.j);
  };
  st.querySelector('.clrsc').onclick = e => {
    const g = e.target.closest('.it');
    if (g) clrTap(+g.dataset.j);
  };
  st.querySelector('.clrsay').onclick = () => s.cur && say(s.cur.t);
  if (s.free) bindEnd(s);
}
function clrAsk() {
  const s = cv;
  if (s.i >= s.n) return clrEnd();
  const x = s.q[s.i],
    j = s.sc.items.findIndex(it => it[0] === x.e && !s.paint[s.sc.items.indexOf(it)]),
    t = clrSay(clrCard(x.e), x.k, s.easy);
  s.cur = { e: x.e, k: x.k, j, t, easy: s.easy, miss: false };
  const pq = $('#pq'),
    pb = $('#pb');
  if (pq) pq.textContent = s.i + 1;
  if (pb) pb.style.width = ((100 * s.i) / s.n).toFixed(1) + '%';
  $('#clrtx').textContent = hideOf('clr', 'txt') === 'on' ? t : '';
  $('#stage .clrsc')
    .querySelectorAll('.it')
    .forEach(g => g.classList.toggle('hl', s.easy && +g.dataset.j === j));
  say(t);
}
const clrWiggle = el => {
  if (!el) return;
  el.classList.remove('wig');
  void el.getBoundingClientRect();
  el.classList.add('wig');
};
function clrTap(j) {
  const s = cv;
  const g = $(`#stage .clrsc .it[data-j="${j}"]`);
  if (s.free) {
    if (!s.pick) return clrWiggle($('#stage .clrpal'));
    s.paint[j] = s.pick;
    g.style.setProperty('--pc', CLR_HEX[s.pick]);
    return;
  }
  const cu = s.cur;
  if (!cu || cu.done) return;
  if (j !== cu.j) {
    // the wrong thing: it wiggles
    if (!cu.easy) {
      cu.miss = true;
      beep(false);
    }
    return clrWiggle(g);
  }
  if (!s.pick) return clrWiggle($('#stage .clrpal'));
  if (s.pick !== cu.k) {
    cu.miss = true;
    beep(false);
    return clrWiggle($(`#stage .clrpot[data-k="${s.pick}"]`));
  }
  cu.done = true;
  s.paint[j] = cu.k;
  g.style.setProperty('--pc', CLR_HEX[cu.k]);
  g.classList.remove('hl');
  g.classList.add('pop');
  beep(true);
  s.ans++;
  if (!cu.miss) s.right++;
  s.i++;
  setTimeout(() => {
    if (cv === s && inProg === 'clr') clrAsk();
  }, 900);
}
function clrEnd() {
  const s = cv;
  inProg = null;
  stageEl.style.minHeight = '';
  chipsEarned(Math.floor(s.right / 3));
  s.free = true;
  s.cur = null;
  s.pick = '';
  look('clr');
  clrDraw();
}
