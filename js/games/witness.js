// games/witness.js: The witness: a statement in the language; you sketch the suspect. Only what is mentioned counts.

// ================= The witness =================
// A witness describes someone; you draw them. Only what the witness mentions is checked: every other control is free.
const WCOL = [
  'red',
  'blue',
  'green',
  'yellow',
  'black',
  'white',
  'grey',
  'brown',
  'pink',
  'purple',
  'orange'
];
const WHEX = {
  red: '#d7322e',
  blue: '#2f5fd0',
  green: '#2f9a46',
  yellow: '#f4c430',
  black: '#26262a',
  white: '#f6f6f2',
  grey: '#8d8f94',
  brown: '#8a5a33',
  pink: '#f08cb6',
  purple: '#8a4fc0',
  orange: '#f08a2b'
};
const WHAIRC = ['black', 'brown', 'blond', 'red', 'grey', 'white'];
const HAIRHEX = {
  black: '#1f1a17',
  brown: '#6b4226',
  blond: '#e3bf63',
  red: '#c4531f',
  grey: '#9d9d9d',
  white: '#ececea'
};
const WMOODS = ['happy', 'sad', 'tired', 'angry', 'scared', 'surprised', 'bored', 'calm', 'nervous'];
const WOBJ = [
  'book',
  'umbrella',
  'guitar',
  'rod',
  'skateboard',
  'backpack',
  'pan',
  'icecream',
  'flowers',
  'balloon',
  'phone',
  'suitcase',
  'bag',
  'ball',
  'gun',
  'newspaper',
  'coffee',
  'camera'
];
const WOBJC = ['umbrella', 'balloon', 'backpack', 'bag', 'ball', 'suitcase'];
const WANI = ['dog', 'cat', 'bird', 'rabbit', 'mouse', 'fish', 'parrot', 'snake', 'hamster'];
// every control: key, label, values, kind (seg = words, sw = colour swatches, hsw = hair swatches)
const WV = {
  p: ['man', 'woman', 'boy', 'girl'],
  h: ['tall', 'short'],
  a: ['young', 'old'],
  hl: ['short', 'long', 'bald'],
  hs: ['straight', 'curly'],
  hc: WHAIRC,
  bd: ['none', 'beard', 'moustache'],
  gl: ['none', 'glasses', 'sunglasses'],
  m: WMOODS,
  d: ['quite', 'very'],
  dn: ['no', 'yes'],
  hd: ['none', 'hat', 'cap', 'beanie'],
  hdc: WCOL,
  tp: ['tshirt', 'shirt', 'sweater', 'jacket', 'coat', 'dress'],
  tpc: WCOL,
  bt: ['trousers', 'jeans', 'shorts', 'skirt'],
  btc: WCOL,
  sh: ['shoes', 'boots', 'trainers', 'sandals'],
  shc: WCOL,
  soc: ['none'].concat(WCOL),
  sop: ['plain', 'stripes', 'dots', 'checked'],
  sc: ['none'].concat(WCOL),
  gv: ['none'].concat(WCOL),
  ti: ['none'].concat(WCOL),
  ob: ['none'].concat(WOBJ),
  obc: WCOL,
  an: ['none'].concat(WANI),
  as: ['small', 'big'],
  ac: WCOL,
  pl: [
    'street',
    'square',
    'park',
    'shop',
    'market',
    'hospital',
    'chemist',
    'station',
    'beach',
    'cinema',
    'school',
    'kitchen',
    'living',
    'bedroom',
    'garden'
  ]
};
const WN = {
  p: 'Person',
  h: 'Height',
  a: 'Age',
  hl: 'Hair',
  hs: 'Hair style',
  hc: 'Hair colour',
  bd: 'Beard',
  gl: 'Glasses',
  m: 'Mood',
  d: 'How much',
  dn: 'Dancing',
  hd: 'Head',
  hdc: 'Colour',
  tp: 'Top',
  tpc: 'Colour',
  bt: 'Bottom',
  btc: 'Colour',
  sh: 'Shoes',
  shc: 'Colour',
  soc: 'Socks',
  sop: 'Pattern',
  sc: 'Scarf',
  gv: 'Gloves',
  ti: 'Tie',
  ob: 'Holding',
  obc: 'Colour',
  an: 'Animal',
  as: 'Size',
  ac: 'Colour',
  pl: 'Seen at'
};
const WNL = {
  hdc: 'head colour',
  tpc: 'top colour',
  btc: 'bottom colour',
  shc: 'shoe colour',
  soc: 'socks',
  sop: 'sock pattern',
  obc: 'colour of what they carry',
  as: 'animal size',
  ac: 'animal colour',
  hl: 'hair length',
  hc: 'hair colour',
  hs: 'hair style',
  d: 'how much',
  pl: 'place'
};
const WEN = {
  '?': 'unknown',
  tshirt: 'T-shirt',
  none: 'none',
  rod: 'fishing rod',
  pan: 'frying pan',
  icecream: 'ice cream',
  phone: 'mobile phone',
  coffee: 'cup of coffee',
  beanie: 'woolly hat',
  sweater: 'jumper',
  checked: 'checked',
  stripes: 'stripes',
  dots: 'dots',
  no: 'no',
  yes: 'yes',
  plain: 'plain',
  fish: 'goldfish',
  chemist: 'chemist’s',
  living: 'living room'
};
// the same values in Swedish, for a language file with a Swedish base (the result box speaks the player's language)
const WSV = {
  '?': 'okänt',
  man: 'man',
  woman: 'kvinna',
  boy: 'pojke',
  girl: 'flicka',
  tall: 'lång',
  short: 'kort',
  young: 'ung',
  old: 'gammal',
  long: 'långt',
  bald: 'flintskallig',
  straight: 'rakt',
  curly: 'lockigt',
  red: 'röd',
  blue: 'blå',
  green: 'grön',
  yellow: 'gul',
  black: 'svart',
  white: 'vit',
  grey: 'grå',
  brown: 'brun',
  pink: 'rosa',
  purple: 'lila',
  orange: 'orange',
  blond: 'blond',
  none: 'ingen',
  beard: 'skägg',
  moustache: 'mustasch',
  glasses: 'glasögon',
  sunglasses: 'solglasögon',
  happy: 'glad',
  sad: 'ledsen',
  tired: 'trött',
  angry: 'arg',
  scared: 'rädd',
  surprised: 'förvånad',
  bored: 'uttråkad',
  calm: 'lugn',
  nervous: 'nervös',
  quite: 'ganska',
  very: 'mycket',
  no: 'nej',
  yes: 'ja',
  hat: 'hatt',
  cap: 'keps',
  beanie: 'mössa',
  tshirt: 't-shirt',
  shirt: 'skjorta',
  sweater: 'tröja',
  jacket: 'jacka',
  coat: 'kappa',
  dress: 'klänning',
  trousers: 'byxor',
  jeans: 'jeans',
  shorts: 'shorts',
  skirt: 'kjol',
  shoes: 'skor',
  boots: 'stövlar',
  trainers: 'gympaskor',
  sandals: 'sandaler',
  plain: 'enfärgade',
  stripes: 'randiga',
  dots: 'prickiga',
  checked: 'rutiga',
  book: 'bok',
  umbrella: 'paraply',
  guitar: 'gitarr',
  rod: 'fiskespö',
  skateboard: 'skateboard',
  backpack: 'ryggsäck',
  pan: 'stekpanna',
  icecream: 'glass',
  flowers: 'blommor',
  balloon: 'ballong',
  phone: 'mobiltelefon',
  suitcase: 'resväska',
  bag: 'väska',
  ball: 'boll',
  gun: 'pistol',
  newspaper: 'tidning',
  coffee: 'kopp kaffe',
  camera: 'kamera',
  dog: 'hund',
  cat: 'katt',
  bird: 'fågel',
  rabbit: 'kanin',
  mouse: 'mus',
  fish: 'guldfisk',
  parrot: 'papegoja',
  snake: 'orm',
  hamster: 'hamster',
  small: 'liten',
  big: 'stor',
  street: 'gatan',
  square: 'torget',
  park: 'parken',
  shop: 'affären',
  market: 'marknaden',
  hospital: 'sjukhuset',
  chemist: 'apoteket',
  station: 'stationen',
  beach: 'stranden',
  cinema: 'bion',
  school: 'skolan',
  kitchen: 'köket',
  living: 'vardagsrummet',
  bedroom: 'sovrummet',
  garden: 'trädgården'
};
const wen = v => (uiSv() ? WSV[v] || WEN[v] || v : WEN[v] || v);
const SWK = new Set(['hdc', 'tpc', 'btc', 'shc', 'soc', 'sc', 'gv', 'ti', 'obc', 'ac']);
const WTABS = [
  ['who', 'Person', ['p', 'h', 'a']],
  ['hair', 'Hair & face', ['hl', 'hs', 'hc', 'bd', 'gl']],
  ['mood', 'Mood', ['m', 'd', 'dn']],
  ['top', 'Head & top', ['hd', 'hdc', 'tp', 'tpc']],
  ['legs', 'Legs & feet', ['bt', 'btc', 'sh', 'shc', 'soc', 'sop']],
  ['extra', 'Scarf, gloves, tie', ['sc', 'gv', 'ti']],
  ['carry', 'Holding', ['ob', 'obc']],
  ['ani', 'Animal', ['an', 'as', 'ac']],
  ['place', 'Place', ['pl']]
];
const WLT = {
  easy: ['who', 'mood', 'ani'],
  medium: ['who', 'hair', 'mood', 'top', 'carry', 'ani'],
  hard: ['who', 'hair', 'mood', 'top', 'legs', 'extra', 'carry', 'ani', 'place']
};
const wTabsFor = (lv, a) =>
  WTABS.filter(t => (WLT[lv] || WLT.hard).includes(t[0]) || (a && t[2].some(k => k in a)));
const wTabNames = lv => WTABS.filter(t => (WLT[lv] || WLT.hard).includes(t[0])).map(t => t[1]);
const WDEF = {
  p: 'man',
  h: 'tall',
  a: 'young',
  hl: 'short',
  hs: 'straight',
  hc: 'brown',
  bd: 'none',
  gl: 'none',
  m: 'calm',
  d: 'quite',
  dn: 'no',
  hd: 'none',
  hdc: 'red',
  tp: 'tshirt',
  tpc: 'white',
  bt: 'trousers',
  btc: 'blue',
  sh: 'shoes',
  shc: 'black',
  soc: 'none',
  sop: 'plain',
  sc: 'none',
  gv: 'none',
  ti: 'none',
  ob: 'none',
  obc: 'red',
  an: 'none',
  as: 'small',
  ac: 'brown'
};
// a blank sketch: every detail Unknown ("?"), drawn as "not seen"
const WBLANK = Object.fromEntries(Object.keys(WV).map(k => [k, '?']));
const WUNK = v => v == null || v === '?';
const adult = p => p === 'man' || p === 'woman';
// language files from before this version described a hat, cap, scarf, jacket or T-shirt with one colour: read those too
function wconv(a) {
  const x = Object.assign({}, a);
  if (x.c) {
    const c = x.c,
      cc = x.cc;
    delete x.c;
    delete x.cc;
    if (c === 'hat' || c === 'cap') {
      x.hd = c;
      if (cc) x.hdc = cc;
    } else if (c === 'scarf') {
      x.sc = cc || 'red';
    } else if (c === 'jacket' || c === 'tshirt') {
      x.tp = c;
      if (cc) x.tpc = cc;
    }
  }
  if (x.an === 'none') {
    delete x.an;
    delete x.as;
    delete x.ac;
  }
  return x;
}
const wcount = a => Object.keys(a).filter(k => k !== 'id').length;
const wlvl = c =>
  c.lvl ||
  (() => {
    const n = wcount(wconv(c.a));
    return n <= 3 ? 'easy' : n <= 7 ? 'medium' : 'hard';
  })();
// how the sketch reads: what each key means for the drawing (dress hides the bottom, bald hides the rest of the hair)
const kidP = p => p === 'boy' || p === 'girl';
// a control that has nothing to say yet: a colour before its item, age for a child, how much before a mood
const wdis = (k, s) =>
  (k === 'a' && kidP(s.p)) ||
  ((k === 'hs' || k === 'hc') && s.hl === 'bald') ||
  (k === 'bd' && (s.p === 'woman' || kidP(s.p))) ||
  ((k === 'bt' || k === 'btc') && s.tp === 'dress') ||
  (k === 'hdc' && (WUNK(s.hd) || s.hd === 'none')) ||
  (k === 'tpc' && WUNK(s.tp)) ||
  (k === 'btc' && WUNK(s.bt)) ||
  (k === 'shc' && WUNK(s.sh)) ||
  (k === 'sop' && (WUNK(s.soc) || s.soc === 'none')) ||
  (k === 'obc' && !WOBJC.includes(s.ob)) ||
  ((k === 'as' || k === 'ac') && (WUNK(s.an) || s.an === 'none')) ||
  (k === 'ac' && s.an === 'fish') ||
  (k === 'd' && WUNK(s.m));
// the suspect, drawn in layers from the attributes. Skin tone and anything the witness doesn't mention come from a seed.
function suspectSvg(a0, seed, uid, opt) {
  const a = Object.assign({}, WBLANK, a0),
    r = rng('w' + seed),
    U = 's' + (uid || '') + (seed | 0),
    K = v => !WUNK(v),
    pk = K(a.p),
    hints = opt && opt.hints;
  const sk0 = ['#f1c9a5', '#e0ac85', '#c68a5e', '#8d5a3b', '#f6d7bf', '#b07a52'][(r() * 6) | 0],
    sk = pk ? sk0 : '#cdc8bd',
    ink = '#2a1d16';
  const kid = kidP(a.p),
    fem = a.p === 'woman' || a.p === 'girl',
    tall = a.h === 'tall',
    midH = !K(a.h),
    old = a.a === 'old' && !kid,
    dance = a.dn === 'yes';
  // "not seen": a pencil hatch, and dashed edges for a whole part nobody described
  const HX = `url(#${U}hx)`,
    dsh = ' stroke="#8b8579" stroke-width="1.1" stroke-dasharray="3 2"';
  const G = 212,
    H = kid ? (midH ? 120 : tall ? 132 : 108) : midH ? 170 : tall ? 186 : 154,
    hr = kid ? H * 0.118 : H * 0.084,
    top = G - H,
    cx = 60;
  const hy = top + hr,
    shY = hy + hr + 3,
    tl = H * (kid ? 0.29 : 0.31),
    hipY = shY + tl,
    lgL = G - hipY - 2,
    tw = kid ? 26 : fem ? 30 : 34,
    lw = kid ? 9 : 10.5,
    aw = kid ? 7 : 8;
  const hairUnk = !K(a.hl) && !K(a.hs) && !K(a.hc),
    hl = K(a.hl) ? a.hl : 'short',
    hs = K(a.hs) ? a.hs : 'straight';
  const hcol = HAIRHEX[a.hc] || (K(a.hc) ? '#6b4226' : HX),
    hline =
      a.hc === 'white'
        ? ' stroke="#b8b8b4" stroke-width=".8"'
        : K(a.hc)
          ? ''
          : ' stroke="#9a9488" stroke-width=".8"';
  const C = c => WHEX[c] || c,
    col = (k, d) => (a[k] === '?' ? HX : a[k] && WHEX[a[k]] ? WHEX[a[k]] : d),
    ol = c =>
      c === '#f6f6f2'
        ? ' stroke="#b9b9b3" stroke-width=".8"'
        : String(c).startsWith('url(')
          ? ' stroke="#9a9488" stroke-width=".9"'
          : '';
  let defs = `<pattern id="${U}hx" width="4.5" height="4.5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4.5" height="4.5" fill="#e6e1d5"/><rect width="1.3" height="4.5" fill="#b9b3a6"/></pattern>`,
    g = `<ellipse cx="${cx + 12}" cy="${G + 2}" rx="${kid ? 36 : 46}" ry="4" fill="rgba(0,0,0,.18)"/>`;
  // limbs: shoulder and hand points
  const sL = [cx - tw / 2 + 3, shY + 4],
    sR = [cx + tw / 2 - 3, shY + 4],
    al = tl * 1.02;
  const hL = dance ? [cx - tw / 2 - 15, shY - al * 0.62] : [cx - tw / 2 - 6, shY + al],
    hR = dance ? [cx + tw / 2 + 15, shY - al * 0.62] : [cx + tw / 2 + 6, shY + al];
  const fL = dance ? [cx - 15, G] : [cx - 7, G],
    fR = dance ? [cx + 13, G] : [cx + 7, G];
  const limb = (p, q, w, fill, extra) =>
    `<path d="M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}" stroke="${fill}" stroke-width="${w}" stroke-linecap="round"${extra || ''}/>`;
  const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  // backpack behind
  if (a.ob === 'backpack') {
    const bc = col('obc', '#3b6fb6');
    g += `<rect x="${cx - tw / 2 - 5}" y="${shY + 6}" width="${tw + 10}" height="${tl * 0.78}" rx="7" fill="${bc}"${ol(bc)}/>`;
  }
  // long hair, behind the shoulders
  if (!hairUnk && hl === 'long') {
    const ly = shY + tl * (kid ? 0.45 : 0.5);
    g +=
      hs === 'curly'
        ? `<path d="M${cx - hr - 4} ${hy}q-6 ${(ly - hy) / 2} 0 ${ly - hy}q${hr + 4} 8 ${2 * hr + 8} 0q6-${(ly - hy) / 2} 0-${ly - hy}z" fill="${hcol}"${hline}/>` +
          [0, 1, 2, 3]
            .map(
              i =>
                `<circle cx="${cx - hr - 3 + ((2 * hr + 6) / 3) * i}" cy="${ly - 1}" r="5" fill="${hcol}"/>`
            )
            .join('')
        : `<path d="M${cx - hr - 3} ${hy}V${ly}q${hr + 3} 6 ${2 * hr + 6} 0V${hy}z" fill="${hcol}"${hline}/>`;
  }
  // legs, bottoms, socks and shoes
  const legSkin = a.bt === 'shorts' || a.bt === 'skirt' || a.tp === 'dress',
    btUnk = !K(a.bt) && a.tp !== 'dress';
  const bcol =
    a.tp === 'dress'
      ? col('tpc', '#7c6a9e')
      : btUnk
        ? HX
        : col('btc', a.bt === 'jeans' ? '#3f5f9b' : '#4b5563');
  const hipL = [cx - 5, hipY],
    hipR = [cx + 5, hipY],
    ankL = [fL[0], G - 7],
    ankR = [fR[0], G - 7];
  const socksOn = K(a.soc) && a.soc !== 'none',
    sockTop = legSkin ? 0.62 : 0.86;
  if (socksOn) {
    const sc = C(a.soc);
    let fill = sc;
    if (K(a.sop) && a.sop !== 'plain') {
      const pc = ['white', 'yellow', 'pink'].includes(a.soc) ? '#3a3a3a' : '#ffffff';
      defs += `<pattern id="${U}p" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${sc}"/>${a.sop === 'stripes' ? `<rect y="0" width="6" height="2.2" fill="${pc}"/>` : a.sop === 'dots' ? `<circle cx="3" cy="3" r="1.25" fill="${pc}"/>` : `<rect width="3" height="3" fill="${pc}" opacity=".55"/><rect x="3" y="3" width="3" height="3" fill="${pc}" opacity=".55"/>`}</pattern>`;
      fill = `url(#${U}p)`;
    }
    for (const [h0, an] of [
      [hipL, ankL],
      [hipR, ankR]
    ])
      g += limb(lerp(h0, an, sockTop), an, lw + 1, fill, ol(sc));
  }
  for (const [h0, an] of [
    [hipL, ankL],
    [hipR, ankR]
  ]) {
    if (legSkin) g += limb(h0, socksOn ? lerp(h0, an, sockTop) : an, lw, sk);
    else {
      if (btUnk)
        g += limb(h0, socksOn ? lerp(h0, an, sockTop) : an, lw + 3.2, '#8b8579', ' stroke-dasharray="3 2"');
      g += limb(h0, socksOn ? lerp(h0, an, sockTop) : an, lw + 1, bcol, ol(bcol));
    }
  }
  if (!legSkin && a.bt === 'jeans')
    for (const [h0, an] of [
      [hipL, ankL],
      [hipR, ankR]
    ])
      g += `<path d="M${f1(h0[0] + 2)} ${f1(h0[1] + 4)}L${f1(an[0] + 2)} ${f1(an[1] - 3)}" stroke="rgba(255,255,255,.35)" stroke-width=".9" stroke-dasharray="2 2"/>`;
  if (a.bt === 'shorts' && a.tp !== 'dress')
    for (const [h0, an] of [
      [hipL, ankL],
      [hipR, ankR]
    ])
      g += limb(h0, lerp(h0, an, 0.36), lw + 2.5, bcol, ol(bcol));
  if (a.bt === 'skirt' && a.tp !== 'dress')
    g += `<path d="M${cx - tw / 2 + 1} ${hipY - 4}h${tw - 2}l${7} ${lgL * 0.42}h-${tw + 12}z" fill="${bcol}"${ol(bcol)}/>`;
  const shUnk = !K(a.sh),
    shoeC = shUnk ? HX : col('shc', a.sh === 'trainers' ? '#e8e8e8' : '#2a2a2e'),
    sol = shUnk ? dsh : ol(shoeC);
  for (const [fx, dir] of [
    [fL[0], -1],
    [fR[0], 1]
  ]) {
    const x = fx - 6 + (dir > 0 ? 1 : -1);
    if (a.sh === 'boots')
      g += `<path d="M${x} ${G - 14}h${lw + 0.5}v9q6 0 6 5h-${lw + 6.5}z" fill="${shoeC}"${ol(shoeC)}/>`;
    else if (a.sh === 'trainers')
      g += `<path d="M${x} ${G - 6}h${lw}q7 1 7 4v2h-${lw + 7}z" fill="${shoeC}"${ol(shoeC)}/><rect x="${x}" y="${G - 1.8}" width="${lw + 7}" height="2.2" rx="1" fill="#ffffff" stroke="#bbb" stroke-width=".5"/>`;
    else if (a.sh === 'sandals')
      g += `<rect x="${x}" y="${G - 2}" width="${lw + 6}" height="2.6" rx="1.2" fill="${shoeC}"${ol(shoeC)}/><path d="M${x + 2} ${G - 6}l${lw} 4M${x + lw} ${G - 6}l-${lw - 3} 4" stroke="${shoeC}" stroke-width="1.8"/>`;
    else g += `<path d="M${x} ${G - 6}h${lw}q7 0 7 5v1h-${lw + 7}z" fill="${shoeC}"${sol}/>`;
  }
  // torso and arms
  const tpk = K(a.tp) ? a.tp : '?',
    tpUnk = tpk === '?',
    tc = tpUnk
      ? HX
      : col(
          'tpc',
          {
            tshirt: '#cfd3d8',
            shirt: '#e9edf2',
            sweater: '#7d8fa8',
            jacket: '#5b6b7d',
            coat: '#6d5a4a',
            dress: '#7c6a9e'
          }[tpk] || '#cfd3d8'
        );
  const long = tpk !== 'tshirt' && tpk !== 'dress';
  const armFill = long ? tc : sk;
  if (tpUnk)
    g +=
      limb(sL, hL, aw + 3, '#8b8579', ' stroke-dasharray="3 2"') +
      limb(sR, hR, aw + 3, '#8b8579', ' stroke-dasharray="3 2"');
  g += limb(sL, hL, aw, armFill, long ? ol(tc) : '') + limb(sR, hR, aw, armFill, long ? ol(tc) : '');
  if (!long) {
    g += limb(sL, lerp(sL, hL, 0.3), aw + 2, tc, ol(tc)) + limb(sR, lerp(sR, hR, 0.3), aw + 2, tc, ol(tc));
  }
  const tBot = tpk === 'coat' ? hipY + lgL * 0.42 : hipY + 2;
  if (tpk === 'dress')
    g += `<path d="M${cx - tw / 2 + 2} ${shY}h${tw - 4}q3 0 3 4l1 ${tl - 6}l${10} ${lgL * 0.45}h-${tw + 24}l10-${lgL * 0.45}l1-${tl - 6}q0-4 3-4z" fill="${tc}"${ol(tc)}/>`;
  else
    g += `<rect x="${cx - tw / 2}" y="${shY}" width="${tw}" height="${f1(tBot - shY)}" rx="${kid ? 7 : 8}" fill="${tc}"${tpUnk ? dsh : ol(tc)}/>`;
  if (tpk === 'jacket')
    g += `<path d="M${cx - 4} ${shY + 1}l4 ${tl * 0.55}l4-${tl * 0.55}z" fill="#f4f4f0"/><path d="M${cx} ${shY + tl * 0.55}V${hipY}" stroke="rgba(0,0,0,.25)" stroke-width="1"/><path d="M${cx - 7} ${shY}l3 9M${cx + 7} ${shY}l-3 9" stroke="rgba(0,0,0,.3)" stroke-width="1.4"/>`;
  if (tpk === 'coat')
    g += `<path d="M${cx} ${shY + 3}V${tBot - 1}" stroke="rgba(0,0,0,.28)" stroke-width="1.2"/>${[0, 1, 2, 3].map(i => `<circle cx="${cx + 3}" cy="${f1(shY + 10 + (i * (tBot - shY - 16)) / 3)}" r="1.4" fill="rgba(0,0,0,.4)"/>`).join('')}<path d="M${cx - 8} ${shY}l8 7l8-7" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="1.4"/>`;
  if (tpk === 'shirt')
    g += `<path d="M${cx - 7} ${shY}l7 6l7-6" fill="#fff" stroke="rgba(0,0,0,.3)" stroke-width="1"/>${[0, 1, 2].map(i => `<circle cx="${cx}" cy="${f1(shY + 11 + (i * (tl - 14)) / 2)}" r="1.1" fill="rgba(0,0,0,.35)"/>`).join('')}`;
  if (tpk === 'sweater')
    g += `<path d="M${cx - tw / 2} ${tBot - 4}h${tw}" stroke="rgba(0,0,0,.22)" stroke-width="3"/><path d="M${cx - 6} ${shY + 1}q6 5 12 0" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="2"/>`;
  // tie and scarf
  if (K(a.ti) && a.ti !== 'none') {
    const t = C(a.ti);
    g += `<path d="M${cx - 2.5} ${shY + 2}h5l-1 3l3 ${tl * 0.55}l-4.5 5l-4.5-5l3-${tl * 0.55}z" fill="${t}"${ol(t)}/>`;
  }
  // hands (gloves)
  const gC = K(a.gv) && a.gv !== 'none' ? C(a.gv) : sk;
  g += `<circle cx="${f1(hL[0])}" cy="${f1(hL[1])}" r="${aw * 0.62}" fill="${gC}"${ol(gC)}/><circle cx="${f1(hR[0])}" cy="${f1(hR[1])}" r="${aw * 0.62}" fill="${gC}"${ol(gC)}/>`;
  // neck and head
  g += `<rect x="${cx - 4}" y="${hy + hr - 3}" width="8" height="7" fill="${sk}"/><circle cx="${cx}" cy="${f1(hy)}" r="${f1(hr)}" fill="${sk}"/>`;
  if (K(a.sc) && a.sc !== 'none') {
    const s = C(a.sc);
    g += `<rect x="${cx - 11}" y="${f1(shY - 4)}" width="22" height="8" rx="4" fill="${s}"${ol(s)}/><rect x="${cx + 3}" y="${f1(shY + 2)}" width="7" height="${kid ? 15 : 20}" rx="3" fill="${s}"${ol(s)}/><path d="M${cx + 3} ${f1(shY + (kid ? 14 : 19))}h7" stroke="rgba(0,0,0,.18)" stroke-width="2"/>`;
  }
  // hair in front
  if (hairUnk)
    g += `<path d="M${f1(cx - hr - 1)} ${f1(hy + 1)}c0-${f1(hr * 1.35)} ${f1(2 * hr + 2)}-${f1(hr * 1.35)} ${f1(2 * hr + 2)} 0" fill="none" stroke="#8b8579" stroke-width="1.1" stroke-dasharray="2.5 2"/>`;
  else if (hl === 'bald') {
    g += `<path d="M${f1(cx - hr)} ${f1(hy + 2)}q-1-5 2-7M${f1(cx + hr)} ${f1(hy + 2)}q1-5-2-7" stroke="${hcol}" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M${f1(cx - hr * 0.4)} ${f1(hy - hr * 0.55)}q3-2 6-1" stroke="rgba(255,255,255,.55)" stroke-width="1.4" fill="none"/>`;
  } else if (hs === 'curly') {
    let c = '';
    const n = 7;
    for (let i = 0; i < n; i++) {
      const t = Math.PI * (1.06 + (i * 0.88) / (n - 1));
      c += `<circle cx="${f1(cx + Math.cos(t) * hr * 0.92)}" cy="${f1(hy + Math.sin(t) * hr * 0.92)}" r="${f1(hr * 0.36)}" fill="${hcol}"${hline}/>`;
    }
    g += c;
  } else
    g += `<path d="M${f1(cx - hr - 1)} ${f1(hy + 1)}c0-${f1(hr * 1.35)} ${f1(2 * hr + 2)}-${f1(hr * 1.35)} ${f1(2 * hr + 2)} 0c-4-5-9-6-${f1(hr + 1)}-6.5c-2 2.5-7 4.5-${f1(hr + 1)} 6.5z" fill="${hcol}"${hline}/>`;
  if (a.p === 'girl' && !hairUnk && hl !== 'long' && hl !== 'bald')
    g += `<circle cx="${f1(cx - hr - 2)}" cy="${f1(hy - 2)}" r="4.5" fill="${hcol}"/><circle cx="${f1(cx + hr + 2)}" cy="${f1(hy - 2)}" r="4.5" fill="${hcol}"/>`;
  // beard, moustache
  const my = hy + hr * 0.5;
  if ((a.p === 'man' || !pk) && a.bd === 'beard')
    g += `<path d="M${f1(cx - hr + 1)} ${f1(hy + hr * 0.28)}q0 ${f1(hr * 0.95)} ${f1(hr - 1)} ${f1(hr * 1.15)}q${f1(hr - 1)} 0 ${f1(hr - 1)}-${f1(hr * 1.15)}q-3 5-${f1(hr - 1)} 5q${f1(-hr + 4)} 0-${f1(hr - 1)}-5z" fill="${hcol}"${hline}/>`;
  if ((a.p === 'man' || !pk) && (a.bd === 'moustache' || a.bd === 'beard'))
    g += `<path d="M${cx - 6} ${f1(my - 1.5)}q3-3 6 0q3-3 6 0q-3 2.5-6 1q-3 1.5-6-1z" fill="${a.bd === 'beard' ? 'rgba(0,0,0,.25)' : hcol}"/>`;
  // the face: mood, and how much
  const ey = hy + 1,
    ex = hr * 0.38,
    v = a.d === 'very';
  let f = '';
  const dot = (x, r2) => `<circle cx="${f1(x)}" cy="${f1(ey)}" r="${r2 || 1.8}" fill="${ink}"/>`;
  const mouth = d => `<path d="${d}" stroke="${ink}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
  const brow = (dx, tilt) =>
    `<path d="M${f1(cx + dx - 3)} ${f1(ey - 4.5 + tilt)}l6 ${f1(-2 * tilt)}" stroke="${ink}" stroke-width="1.4" stroke-linecap="round"/>`;
  switch (a.m) {
    case 'happy':
      f =
        dot(cx - ex) +
        dot(cx + ex) +
        (v
          ? `<path d="M${cx - 6} ${f1(my - 1.5)}q6 9 12 0z" fill="#7a2c22"/><circle cx="${f1(cx - ex - 3)}" cy="${f1(ey + 5)}" r="2.6" fill="rgba(230,90,90,.4)"/><circle cx="${f1(cx + ex + 3)}" cy="${f1(ey + 5)}" r="2.6" fill="rgba(230,90,90,.4)"/>`
          : mouth(`M${cx - 4.5} ${f1(my)}q4.5 4 9 0`));
      break;
    case 'sad':
      f =
        dot(cx - ex) +
        dot(cx + ex) +
        brow(-ex, -1) +
        brow(ex, 1) +
        mouth(`M${cx - 5} ${f1(my + 3)}q5 ${v ? -6 : -4} 10 0`) +
        (v ? `<path d="M${f1(cx - ex)} ${f1(ey + 3)}q-1.8 3.4 0 4.8q1.8-1.4 0-4.8z" fill="#5aa9e6"/>` : '');
      break;
    case 'tired':
      f =
        `<path d="M${f1(cx - ex - 3)} ${f1(ey)}h6M${f1(cx + ex - 3)} ${f1(ey)}h6" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/>` +
        mouth(`M${cx - 3} ${f1(my + 1)}h6`) +
        `<text x="${f1(cx + hr - 1)}" y="${f1(hy - hr + 3)}" font-size="${v ? 12 : 9}" font-weight="800" fill="#6a7cc4" font-family="Manrope,system-ui,sans-serif">z${v ? '<tspan font-size="15" dy="-6">Z</tspan>' : ''}</text>`;
      break;
    case 'angry':
      f =
        dot(cx - ex) +
        dot(cx + ex) +
        brow(-ex, 1.6) +
        brow(ex, -1.6) +
        mouth(`M${cx - 5} ${f1(my + 2.5)}q5 -3 10 0`) +
        (v
          ? `<circle cx="${f1(cx - ex - 3)}" cy="${f1(ey + 5)}" r="2.8" fill="rgba(220,50,40,.45)"/><circle cx="${f1(cx + ex + 3)}" cy="${f1(ey + 5)}" r="2.8" fill="rgba(220,50,40,.45)"/><path d="M${f1(cx + hr - 2)} ${f1(hy - hr - 2)}l3-4M${f1(cx + hr + 2)} ${f1(hy - hr + 1)}l4-2M${f1(cx + hr - 6)} ${f1(hy - hr - 4)}l0-4" stroke="#d7322e" stroke-width="1.6" stroke-linecap="round"/>`
          : '');
      break;
    case 'scared':
      f =
        `<circle cx="${f1(cx - ex)}" cy="${f1(ey)}" r="2.8" fill="#fff" stroke="${ink}" stroke-width=".8"/><circle cx="${f1(cx + ex)}" cy="${f1(ey)}" r="2.8" fill="#fff" stroke="${ink}" stroke-width=".8"/>${dot(cx - ex, 1)}${dot(cx + ex, 1)}` +
        brow(-ex, -1.4) +
        brow(ex, 1.4) +
        mouth(`M${cx - 4} ${f1(my + 1.5)}q1-2 2 0t2 0t2 0t2 0`) +
        (v
          ? `<path d="M${f1(cx + hr + 1)} ${f1(hy - 2)}q-2 3 0 4.4q2-1.4 0-4.4zM${f1(cx - hr - 1)} ${f1(hy)}q-2 3 0 4.4q2-1.4 0-4.4z" fill="#7cc4ef"/><path d="M${f1(cx - hr - 6)} ${f1(hy - 6)}l-3 2M${f1(cx - hr - 6)} ${f1(hy + 6)}l-3-2" stroke="${ink}" stroke-width="1" stroke-linecap="round"/>`
          : '');
      break;
    case 'surprised':
      f =
        `<circle cx="${f1(cx - ex)}" cy="${f1(ey)}" r="2.3" fill="${ink}"/><circle cx="${f1(cx + ex)}" cy="${f1(ey)}" r="2.3" fill="${ink}"/>` +
        brow(-ex, -2) +
        brow(ex, 2) +
        `<ellipse cx="${cx}" cy="${f1(my + 1.5)}" rx="${v ? 3.6 : 2.4}" ry="${v ? 4.6 : 3}" fill="#7a2c22"/>` +
        (v
          ? `<text x="${f1(cx + hr + 1)}" y="${f1(hy - hr + 4)}" font-size="13" font-weight="900" fill="#d7322e" font-family="Manrope,system-ui,sans-serif">!</text>`
          : '');
      break;
    case 'bored':
      f =
        `<path d="M${f1(cx - ex - 2.5)} ${f1(ey - 0.5)}h5M${f1(cx + ex - 2.5)} ${f1(ey - 0.5)}h5" stroke="${ink}" stroke-width="1.4"/>${dot(cx - ex + 0.6, 1.3)}${dot(cx + ex + 0.6, 1.3)}`.replace(
          /cy="([\d.]+)"/g,
          (m, y) => `cy="${f1(+y + 1)}"`
        ) +
        mouth(`M${cx - 2} ${f1(my + 1.5)}h6`) +
        (v
          ? `<text x="${f1(cx + hr - 2)}" y="${f1(hy - hr + 2)}" font-size="11" font-weight="800" fill="#7b7b7b" font-family="Manrope,system-ui,sans-serif">…</text>`
          : '');
      break;
    case 'calm':
      f =
        `<path d="M${f1(cx - ex - 2.5)} ${f1(ey)}q2.5 2.4 5 0M${f1(cx + ex - 2.5)} ${f1(ey)}q2.5 2.4 5 0" stroke="${ink}" stroke-width="1.4" fill="none" stroke-linecap="round"/>` +
        mouth(`M${cx - 3} ${f1(my + 0.5)}q3 2 6 0`) +
        (v
          ? `<path d="M${f1(cx + hr + 2)} ${f1(hy - hr + 1)}l1.2 2.6 2.6 1.2-2.6 1.2-1.2 2.6-1.2-2.6-2.6-1.2 2.6-1.2z" fill="#f4c430"/>`
          : '');
      break;
    case 'nervous':
      f =
        dot(cx - ex) +
        dot(cx + ex) +
        brow(-ex, -0.8) +
        brow(ex, 0.8) +
        mouth(`M${cx - 5} ${f1(my + 1.5)}q1.25-2 2.5 0t2.5 0t2.5 0t2.5 0`) +
        `<path d="M${f1(cx + hr - 1)} ${f1(hy - 4)}q-2 3 0 4.4q2-1.4 0-4.4z" fill="#7cc4ef"/>` +
        (v
          ? `<path d="M${f1(cx + hr + 3)} ${f1(hy + 1)}q-2 3 0 4.4q2-1.4 0-4.4zM${f1(cx - hr - 2)} ${f1(hy - 5)}q-2 3 0 4.4q2-1.4 0-4.4z" fill="#7cc4ef"/>`
          : '');
      break;
    default:
      f = dot(cx - ex) + dot(cx + ex) + mouth(`M${cx - 3} ${f1(my + 1)}h6`);
  }
  g += f;
  if (old)
    g += `<path d="M${f1(cx - hr + 3)} ${f1(hy - hr * 0.55)}q3-1.6 6 0M${f1(cx + hr - 9)} ${f1(hy - hr * 0.55)}q3-1.6 6 0" stroke="rgba(0,0,0,.22)" stroke-width="1" fill="none"/><path d="M${f1(cx - hr + 2)} ${f1(hy + 4)}q2 2 4 1M${f1(cx + hr - 6)} ${f1(hy + 4)}q2 2 4-1" stroke="rgba(0,0,0,.2)" stroke-width="1" fill="none"/>`;
  // glasses
  if (a.gl === 'glasses')
    g += `<circle cx="${f1(cx - ex)}" cy="${f1(ey)}" r="3.8" fill="none" stroke="#3b2f2a" stroke-width="1.2"/><circle cx="${f1(cx + ex)}" cy="${f1(ey)}" r="3.8" fill="none" stroke="#3b2f2a" stroke-width="1.2"/><path d="M${f1(cx - ex + 3.8)} ${f1(ey)}H${f1(cx + ex - 3.8)}" stroke="#3b2f2a" stroke-width="1.2"/>`;
  if (a.gl === 'sunglasses')
    g += `<path d="M${f1(cx - ex - 4.4)} ${f1(ey - 2.6)}h8.6v2.6q0 3.6-4.3 3.6t-4.3-3.6zM${f1(cx + ex - 4.2)} ${f1(ey - 2.6)}h8.6v2.6q0 3.6-4.3 3.6t-4.3-3.6z" fill="#18181b"/><path d="M${f1(cx - ex + 4.2)} ${f1(ey - 1.8)}H${f1(cx + ex - 4.2)}" stroke="#18181b" stroke-width="1.4"/>`;
  // head wear
  const HC = col('hdc', '#555');
  if (a.hd === 'hat')
    g += `<rect x="${f1(cx - hr - 6)}" y="${f1(hy - hr + 1)}" width="${f1(hr * 2 + 12)}" height="4" rx="2" fill="${HC}"${ol(HC)}/><path d="M${f1(cx - hr + 3)} ${f1(hy - hr + 2)}v-9q0-3 3-3h${f1(hr * 2 - 12)}q3 0 3 3v9z" fill="${HC}"${ol(HC)}/><rect x="${f1(cx - hr + 3)}" y="${f1(hy - hr - 3)}" width="${f1(hr * 2 - 6)}" height="2.5" fill="rgba(0,0,0,.22)"/>`;
  if (a.hd === 'cap')
    g += `<path d="M${f1(cx - hr)} ${f1(hy - 3)}q0-${f1(hr + 1)} ${f1(hr)}-${f1(hr + 1)}t${f1(hr)} ${f1(hr + 1)}z" fill="${HC}"${ol(HC)}/><path d="M${cx} ${f1(hy - 4)}h${f1(hr + 9)}q1 3-3 3h-${f1(hr + 6)}z" fill="${HC}"${ol(HC)}/>`;
  if (a.hd === 'beanie')
    g += `<path d="M${f1(cx - hr - 1)} ${f1(hy - 2)}q0-${f1(hr + 3)} ${f1(hr + 1)}-${f1(hr + 3)}t${f1(hr + 1)} ${f1(hr + 3)}z" fill="${HC}"${ol(HC)}/><rect x="${f1(cx - hr - 1.5)}" y="${f1(hy - 5)}" width="${f1(2 * hr + 3)}" height="5" rx="2" fill="${HC}" stroke="rgba(0,0,0,.25)" stroke-width=".8"/><circle cx="${cx}" cy="${f1(hy - hr - 4)}" r="3.4" fill="${HC}"${ol(HC)}/>`;
  // what they hold, at the left hand (their right)
  const [x0, y0] = hL,
    oc = col('obc', '');
  const OB = {
    book: () =>
      `<rect x="${f1(x0 - 9)}" y="${f1(y0 - 4)}" width="13" height="16" rx="1.5" fill="#3f6fb0"/><path d="M${f1(x0 - 6.5)} ${f1(y0 - 1)}h8M${f1(x0 - 6.5)} ${f1(y0 + 2)}h8" stroke="#fff" stroke-width=".9"/>`,
    umbrella: () => {
      const c = oc || '#2b3a67',
        tx = x0 - 4,
        ty = Math.min(y0 - 62, top - 6);
      return `<path d="M${f1(x0)} ${f1(y0 + 3)}q0 4-3 4" stroke="#3a2a20" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M${f1(x0)} ${f1(y0)}L${f1(tx)} ${f1(ty + 4)}" stroke="#3a2a20" stroke-width="1.6"/><path d="M${f1(tx - 28)} ${f1(ty + 6)}a28 22 0 0 1 56 0q-4.7-4-9.3 0q-4.7-4-9.3 0q-4.7-4-9.3 0q-4.7-4-9.3 0q-4.7-4-9.3 0q-4.7-4-9.3 0z" fill="${c}"${ol(c)}/>`;
    },
    guitar: () =>
      `<g transform="rotate(-28 ${f1(x0)} ${f1(y0)})"><rect x="${f1(x0 - 2)}" y="${f1(y0 - 38)}" width="4" height="36" fill="#5a3a22"/><circle cx="${f1(x0)}" cy="${f1(y0 + 4)}" r="9" fill="#c98a3c"/><circle cx="${f1(x0)}" cy="${f1(y0 + 13)}" r="11" fill="#c98a3c"/><circle cx="${f1(x0)}" cy="${f1(y0 + 7)}" r="3" fill="#3a2414"/><rect x="${f1(x0 - 4)}" y="${f1(y0 - 42)}" width="8" height="6" rx="1.5" fill="#3a2414"/></g>`,
    rod: () =>
      `<path d="M${f1(x0)} ${f1(y0 + 4)}L${f1(x0 - 30)} ${f1(top - 10)}" stroke="#6b4a2a" stroke-width="2.2" stroke-linecap="round"/><path d="M${f1(x0 - 30)} ${f1(top - 10)}q-6 30-4 ${f1(G - top - 30)}" stroke="#555" stroke-width=".7" fill="none"/><circle cx="${f1(x0 - 3)}" cy="${f1(y0 - 3)}" r="3" fill="#444"/>`,
    skateboard: () =>
      `<rect x="${f1(x0 - 14)}" y="${f1(y0 - 26)}" width="9" height="50" rx="4.5" fill="#e0703a" stroke="#7a3b1d" stroke-width="1"/><circle cx="${f1(x0 - 16)}" cy="${f1(y0 - 18)}" r="2.6" fill="#333"/><circle cx="${f1(x0 - 16)}" cy="${f1(y0 + 16)}" r="2.6" fill="#333"/>`,
    backpack: () => {
      const c = col('obc', '#3b6fb6');
      return `<path d="M${cx - tw / 2 + 5} ${shY + 1}l-1 ${tl * 0.75}M${cx + tw / 2 - 5} ${shY + 1}l1 ${tl * 0.75}" stroke="${c}" stroke-width="3.2" stroke-linecap="round"/>`;
    },
    pan: () =>
      `<path d="M${f1(x0)} ${f1(y0)}l-6 -3" stroke="#2a2a2e" stroke-width="3" stroke-linecap="round"/><ellipse cx="${f1(x0 - 16)}" cy="${f1(y0 - 7)}" rx="11" ry="9" fill="#3a3a40"/><ellipse cx="${f1(x0 - 16)}" cy="${f1(y0 - 8)}" rx="8" ry="6" fill="#55555c"/>`,
    icecream: () =>
      `<path d="M${f1(x0 - 4)} ${f1(y0 - 3)}l4 12 4-12z" fill="#d8a45a"/><circle cx="${f1(x0)}" cy="${f1(y0 - 7)}" r="5.4" fill="#f7b6cf"/><circle cx="${f1(x0 + 2)}" cy="${f1(y0 - 11)}" r="1.4" fill="#d94a6a"/>`,
    flowers: () =>
      `<path d="M${f1(x0)} ${f1(y0 + 2)}l-3-18M${f1(x0)} ${f1(y0 + 2)}l3-17M${f1(x0)} ${f1(y0 + 2)}v-20" stroke="#3d8b3d" stroke-width="1.4"/>${[
        [-3, -18, '#f08cb6'],
        [3, -17, '#f4c430'],
        [0, -21, '#d7322e']
      ]
        .map(
          ([dx, dy, c]) =>
            `<circle cx="${f1(x0 + dx)}" cy="${f1(y0 + dy)}" r="3.6" fill="${c}"/><circle cx="${f1(x0 + dx)}" cy="${f1(y0 + dy)}" r="1.2" fill="#fff6c8"/>`
        )
        .join('')}`,
    balloon: () => {
      const c = oc || '#d7322e',
        bx = x0 - 10,
        by = Math.min(top + 8, y0 - 70);
      return `<path d="M${f1(x0)} ${f1(y0)}q-8 ${f1((by - y0) / 2)} ${f1(bx - x0)} ${f1(by - y0 + 13)}" stroke="#666" stroke-width=".8" fill="none"/><ellipse cx="${f1(bx)}" cy="${f1(by)}" rx="10" ry="12.5" fill="${c}"${ol(c)}/><path d="M${f1(bx - 1.5)} ${f1(by + 12)}l1.5 2.5 1.5-2.5z" fill="${c}"/><ellipse cx="${f1(bx - 3.5)}" cy="${f1(by - 4.5)}" rx="2.2" ry="3.4" fill="rgba(255,255,255,.45)"/>`;
    },
    phone: () =>
      `<rect x="${f1(x0 - 4)}" y="${f1(y0 - 10)}" width="8" height="14" rx="1.6" fill="#1f2430"/><rect x="${f1(x0 - 3)}" y="${f1(y0 - 8.5)}" width="6" height="10" rx=".8" fill="#6fb3e8"/>`,
    suitcase: () => {
      const c = oc || '#7a4e2d',
        bot = G - 1;
      return `<path d="M${f1(x0 - 4)} ${f1(y0 + 2)}v-3h8v3" fill="none" stroke="#333" stroke-width="1.6"/><path d="M${f1(x0)} ${f1(y0 + 2)}V${f1(bot - 26)}" stroke="#333" stroke-width="1.2"/><rect x="${f1(x0 - 15)}" y="${f1(bot - 26)}" width="30" height="26" rx="3" fill="${c}"${ol(c)}/><path d="M${f1(x0 - 15)} ${f1(bot - 18)}h30" stroke="rgba(0,0,0,.25)" stroke-width="1.4"/>`;
    },
    bag: () => {
      const c = oc || '#9a3b5c';
      return `<path d="M${f1(x0 - 5)} ${f1(y0 + 10)}q5-14 10 0" fill="none" stroke="${c}" stroke-width="1.8"/><path d="M${f1(x0 - 9)} ${f1(y0 + 9)}h18l-2 13h-14z" fill="${c}"${ol(c)}/>`;
    },
    ball: () => {
      const c = oc || '#f2f2f2';
      return `<circle cx="${f1(x0 - 2)}" cy="${f1(y0 - 6)}" r="8" fill="${c}" stroke="${c === '#f6f6f2' || c === '#f2f2f2' ? '#999' : 'rgba(0,0,0,.35)'}" stroke-width=".9"/><path d="M${f1(x0 - 10)} ${f1(y0 - 6)}h16M${f1(x0 - 2)} ${f1(y0 - 14)}v16" stroke="rgba(0,0,0,.3)" stroke-width="1"/>`;
    },
    gun: () =>
      `<path d="M${f1(x0 - 3)} ${f1(y0 - 3)}h-14v5h8l2 7h5l-1-7z" fill="#3b3d42"/><rect x="${f1(x0 - 18)}" y="${f1(y0 - 4)}" width="3" height="2" fill="#3b3d42"/>`,
    newspaper: () =>
      `<rect x="${f1(x0 - 10)}" y="${f1(y0 - 14)}" width="13" height="18" fill="#ecebe4" stroke="#999" stroke-width=".8" transform="rotate(-8 ${f1(x0)} ${f1(y0)})"/><path d="M${f1(x0 - 8)} ${f1(y0 - 10)}h9M${f1(x0 - 8)} ${f1(y0 - 6)}h9M${f1(x0 - 8)} ${f1(y0 - 2)}h6" stroke="#888" stroke-width="1" transform="rotate(-8 ${f1(x0)} ${f1(y0)})"/>`,
    coffee: () =>
      `<path d="M${f1(x0 - 5)} ${f1(y0 - 8)}h10l-1.4 9h-7.2z" fill="#f4f4f0" stroke="#8a5a33" stroke-width="1"/><path d="M${f1(x0 + 5)} ${f1(y0 - 6)}q3 0 3 2.5t-3 2.5" fill="none" stroke="#8a5a33" stroke-width="1"/><path d="M${f1(x0 - 2)} ${f1(y0 - 11)}q-2-3 0-5M${f1(x0 + 2)} ${f1(y0 - 11)}q-2-3 0-5" stroke="#aaa" stroke-width=".9" fill="none"/>`,
    camera: () =>
      `<rect x="${f1(x0 - 11)}" y="${f1(y0 - 9)}" width="16" height="11" rx="2" fill="#2f3138"/><circle cx="${f1(x0 - 3)}" cy="${f1(y0 - 3.5)}" r="3.6" fill="#7f8fa6" stroke="#111" stroke-width="1"/><rect x="${f1(x0 - 9)}" y="${f1(y0 - 11)}" width="5" height="2.6" rx="1" fill="#2f3138"/>`
  };
  if (K(a.ob) && a.ob !== 'none' && OB[a.ob]) g += OB[a.ob]();
  else if (hints && !K(a.ob))
    g += `<g opacity=".55"><circle cx="${f1(x0 - 4)}" cy="${f1(y0 - 4)}" r="8" fill="none"${dsh}/><text x="${f1(x0 - 4)}" y="${f1(y0 - 0.6)}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#8b8579" font-family="Manrope,system-ui,sans-serif">?</text></g>`;
  // the animal: beside them on the floor, or on the shoulder
  if (K(a.an) && a.an !== 'none') {
    const big = a.as === 'big',
      sc2 = big ? 1.25 : a.as === 'small' ? 0.82 : 1,
      ACD = {
        dog: '#8a5a33',
        cat: '#8d8f94',
        bird: '#f4c430',
        rabbit: '#f6f6f2',
        mouse: '#8d8f94',
        fish: '#f08a2b',
        parrot: '#2f9a46',
        snake: '#2f9a46',
        hamster: '#d9a066'
      };
    const c = a.an === 'fish' ? ACD.fish : a.ac === '?' ? HX : WHEX[a.ac] || ACD[a.an],
      ln =
        c === '#f6f6f2'
          ? ' stroke="#9aa0a6" stroke-width="1"'
          : ' stroke="rgba(0,0,0,.25)" stroke-width=".8"',
      eye = c === '#26262a' ? '#f3e28a' : '#111';
    const AN = {
      dog: `<rect x="0" y="-22" width="26" height="13" rx="6" fill="${c}"${ln}/><rect x="2" y="-12" width="4" height="12" rx="2" fill="${c}"${ln}/><rect x="19" y="-12" width="4" height="12" rx="2" fill="${c}"${ln}/><circle cx="27" cy="-25" r="7.5" fill="${c}"${ln}/><path d="M23 -30q-3 6 0 11" stroke="rgba(0,0,0,.35)" stroke-width="3.5" stroke-linecap="round" fill="none"/><circle cx="29" cy="-26" r="1.3" fill="${eye}"/><circle cx="34" cy="-23" r="1.6" fill="#111"/><path d="M0 -18q-6-4-5-11" stroke="${c}" stroke-width="3" stroke-linecap="round" fill="none"/>`,
      cat: `<path d="M2 0q-2-14 8-17h10q8 3 6 17z" fill="${c}"${ln}/><circle cx="16" cy="-22" r="7" fill="${c}"${ln}/><path d="M10.5 -26l1-7 4 4zM21.5 -26l-1-7-4 4z" fill="${c}"${ln}/><circle cx="13.5" cy="-22.5" r="1.2" fill="${eye}"/><circle cx="18.5" cy="-22.5" r="1.2" fill="${eye}"/><path d="M8 -20h-5M8 -18.5h-5M24 -20h5M24 -18.5h5" stroke="#666" stroke-width=".6"/><path d="M26 -2q10-2 8-16" stroke="${c}" stroke-width="3" stroke-linecap="round" fill="none"/>`,
      bird: `<ellipse cx="12" cy="-9" rx="9" ry="7.5" fill="${c}"${ln}/><circle cx="19" cy="-15" r="5" fill="${c}"${ln}/><path d="M23.5 -15.5l4 1.5-4 1.5z" fill="#f08a2b"/><circle cx="20" cy="-16" r="1" fill="#111"/><path d="M5 -10q5-4 11 0" stroke="rgba(0,0,0,.3)" stroke-width="1.2" fill="none"/><path d="M10 -2v3M14 -2v3" stroke="#d07a2a" stroke-width="1.2"/><path d="M3 -10l-5 -3v5z" fill="${c}"/>`,
      rabbit: `<ellipse cx="12" cy="-8" rx="11" ry="8" fill="${c}"${ln}/><circle cx="21" cy="-14" r="6" fill="${c}"${ln}/><ellipse cx="19" cy="-27" rx="2.4" ry="8" fill="${c}"${ln}/><ellipse cx="23.5" cy="-26" rx="2.4" ry="8" fill="${c}"${ln} transform="rotate(14 23.5 -26)"/><circle cx="23" cy="-15" r="1.1" fill="${eye}"/><circle cx="1.5" cy="-9" r="3" fill="#fff"${ln}/>`,
      mouse: `<ellipse cx="11" cy="-5" rx="9" ry="5.5" fill="${c}"${ln}/><circle cx="18" cy="-10" r="3.4" fill="${c}"${ln}/><circle cx="20.5" cy="-6.5" r="1" fill="${eye}"/><circle cx="23" cy="-5" r="1" fill="#e57a8a"/><path d="M2 -4q-8 0-10-6" stroke="#c98a8a" stroke-width="1" fill="none"/>`,
      fish: `<path d="M0 0h30l-2-22h-26z" fill="rgba(170,215,240,.55)" stroke="#7fb0cc" stroke-width="1.2"/><path d="M1 -14h28" stroke="#7fb0cc" stroke-width=".8"/><ellipse cx="15" cy="-8" rx="6" ry="3.6" fill="${c}"/><path d="M9 -8l-4-3v6z" fill="${c}"/><circle cx="18" cy="-8.6" r=".8" fill="#111"/>`,
      snake: `<path d="M0 -2q10-6 20 0t20 0" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M38 -2q8-2 6-12" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="44" cy="-15" rx="4.6" ry="3.6" fill="${c}"${ln}/><circle cx="45" cy="-16" r=".9" fill="${eye}"/><path d="M48.5 -14.5l3 .8" stroke="#d7322e" stroke-width=".8"/>`,
      hamster: `<ellipse cx="11" cy="-7" rx="10" ry="8" fill="${c}"${ln}/><circle cx="5" cy="-14" r="2.4" fill="${c}"${ln}/><circle cx="17" cy="-14" r="2.4" fill="${c}"${ln}/><ellipse cx="11" cy="-5" rx="6" ry="4" fill="rgba(255,255,255,.55)"/><circle cx="8" cy="-9" r="1" fill="${eye}"/><circle cx="14" cy="-9" r="1" fill="${eye}"/><circle cx="11" cy="-7" r=".9" fill="#d77"/>`
    };
    if (a.an === 'parrot') {
      const px = sR[0] + 2,
        py = shY - 6;
      g += `<g transform="translate(${f1(px)} ${f1(py)}) scale(${kid ? 0.75 : 0.9})"><ellipse cx="0" cy="-6" rx="5.5" ry="8" fill="${c}"${ln}/><circle cx="1" cy="-15" r="4.6" fill="${c}"${ln}/><path d="M5 -15.5q4 1 1.5 4z" fill="#f4c430"/><circle cx="2.2" cy="-16" r="1" fill="#111"/><path d="M-3 0l-2 9 4-6z" fill="${c}"/><path d="M-4 -8q3-4 7-1" stroke="rgba(0,0,0,.3)" stroke-width="1" fill="none"/></g>`;
    } else
      g += `<g transform="translate(${cx + 24} ${G}) scale(${a.an === 'fish' ? 0.95 : sc2})">${AN[a.an] || ''}</g>`;
  } else if (hints && !K(a.an))
    g += `<g opacity=".5"><rect x="${cx + 26}" y="${G - 20}" width="30" height="19" rx="8" fill="none"${dsh}/><text x="${cx + 41}" y="${G - 6.5}" text-anchor="middle" font-size="10" font-weight="800" fill="#8b8579" font-family="Manrope,system-ui,sans-serif">?</text></g>`;
  if (dance)
    g += `<text x="${cx - tw / 2 - 24}" y="${f1(top + 18)}" font-size="13" fill="#8a4fc0" font-family="system-ui">♪</text><text x="${cx + tw / 2 + 16}" y="${f1(top + 8)}" font-size="16" fill="#2f5fd0" font-family="system-ui">♫</text>`;
  return `<svg class="sus-fig" viewBox="-6 -8 146 224" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs>${defs}</defs>${g}</svg>`;
}
// what the witness said, in plain English words for the result box
const wDesc = (k, v) => wen(v);
const wTabSet = (a, t) => t[2].some(k => !WUNK(a[k]));
const WDIFF = [
  ['easy', 'Easy', '3–4 details'],
  ['medium', 'Medium', '5–6 details'],
  ['hard', 'Hard', '7–9 details']
];
const WSIZES = [
  [3, 'Small'],
  [7, 'Medium'],
  [10, 'Large'],
  [0, 'Surprise me']
];
// language pack progression (core/progression.js): Medium and Hard need the packs their statements' words come from. Easy
// needs only these three, and without them the Witness is locked (her rule, 17 Dec 2026); its other packs are grey in play
const WEASY = ['gente', 'col', 'adj'];
const wLvNeed = lv => {
  if (lv === 'easy') return WEASY.filter(id => FAM.some(f => f.id === id) && !packOpen(id));
  const ws = [];
  for (const c of PACK.witness.cases)
    if (wlvl(c) === lv) for (const v of Object.values(c.wa || {})) ws.push(...(Array.isArray(v) ? v : [v]));
  return packsMissing(ws);
};
SUI.wit = cfg => {
  if (![3, 7, 10, 0].includes(cfg.n)) cfg.n = 7;
  if (wLvNeed(cfg.t).length) cfg.t = 'easy';
  const cs = PACK.witness.cases,
    cnt = l => cs.filter(c => wlvl(c) === l).length;
  return {
    html: `<div class="nh"><div><h3>Witness</h3><p>Someone saw it all. Read (or listen to) the statement in ${esc(LANG.name)}, then draw the person. Easy cases ask about who they are, their mood and any animal; Medium adds hair and face, what’s on their head and top, and what they carry; Hard uses everything, plus where they were seen. Only what the witness mentions counts.</p></div><svg class="nbadge" viewBox="0 0 60 60" aria-hidden="true"><path d="M30 4l6 7 9-1 1 9 7 6-5 8 2 9-9 2-3 8-8-4-8 4-3-8-9-2 2-9-5-8 7-6 1-9 9 1z" fill="#c9a24a"/><circle cx="30" cy="30" r="12" fill="#a8822f"/><path d="M30 22l2.4 5 5.4.6-4 3.7 1.1 5.4L30 34l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z" fill="#f3dc93"/></svg></div>
 <h4 id="wa">Difficulty</h4><div class="wmodes w3" role="group" aria-labelledby="wa" data-k="t">${WDIFF.map(
   ([v, l, s], i) => {
     const nd = wLvNeed(v);
     return `<button class="wmode" data-v="${v}" aria-pressed="${cfg.t === v}"${nd.length ? ` disabled title="Needs the word packs: ${esc(packNames(nd))}"` : ''}><span class="wmi dl" aria-hidden="true">${[0, 1, 2].map(j => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</span><b>${nd.length ? '🔒 ' : ''}${l}</b><small>${s} per statement · ${pl(cnt(v), 'statement')}</small><small class="wcats">${nd.length ? 'Needs the word packs: ' + esc(packNames(nd)) : esc(wTabNames(v).join(' · '))}</small></button>`;
   }
 ).join('')}</div>
 <div class="segw"><h4 id="wz">Statements in the case</h4><div class="seg" role="group" aria-labelledby="wz" data-k="n">${WSIZES.map(([v, l]) => `<button data-v="${v}" aria-pressed="${v === cfg.n}" aria-label="${l}: ${v || '3 to 10'} statements"><b>${v || '?'}</b><span>${l === 'Surprise me' ? 'Surprise' : l}</span></button>`).join('')}</div></div>
 ${hideCtl('wit')}<div class="wgo"><p id="sinfo"></p><button class="pri go" id="sgo"></button></div>`,
    upd: cfg => {
      const nd = wLvNeed(cfg.t);
      $('#sgo').textContent = `Open the case file${cfg.n ? ` · ${cfg.n} statements` : ''}`;
      $('#sgo').disabled = !!nd.length;
      if (nd.length)
        return void ($('#sinfo').textContent =
          'The Witness opens when you have these word packs: ' + packNames(nd));
      $('#sinfo').textContent =
        'Each sketch that matches every detail the witness mentions earns a chip.' +
        (perkOn('cosas') ? ' Bonus on: +1 more for each.' : '');
    }
  };
};
let wv = null;
function witGo(cfg) {
  if (![3, 7, 10, 0].includes(cfg.n)) cfg.n = 7;
  let n = cfg.n,
    sn = false;
  if (!n) {
    n = 3 + Math.floor(Math.random() * 8);
    sn = true;
  }
  let lv = ['easy', 'medium', 'hard'].includes(cfg.t) ? cfg.t : 'easy';
  if (wLvNeed(lv).length) lv = 'easy';
  if (wLvNeed(lv).length) return toast('The Witness is not open yet');
  let cs = PACK.witness.cases.map((c, i) => Object.assign({ id: 'w' + i }, c)).filter(c => wlvl(c) === lv);
  if (!cs.length) cs = PACK.witness.cases.map((c, i) => Object.assign({ id: 'w' + i }, c));
  const q = fillSet(cs, n);
  wv = {
    m: 'wit',
    cfg,
    t: 'sketch',
    lv,
    n,
    q,
    i: 0,
    ans: 0,
    right: 0,
    sn,
    key: 'wit',
    miss: [],
    sk: null,
    tab: 'who'
  };
  inProg = 'wit';
  if (sn) toast('Surprise: ' + pl(n, 'statement'));
  witNext();
}
const stmtTxt = c => (Array.isArray(c.s) ? c.s.join(' ') : String(c.s));
const stmtEn = c => (Array.isArray(c.en) ? c.en.join(' ') : String(c.en));
function fitStmt() {
  const p = $('#stage .wtxt');
  if (!p) return;
  const box = p.parentNode;
  let f = 20;
  p.style.fontSize = f + 'px';
  while (p.scrollHeight > box.clientHeight - 8 && f > 13) {
    f -= 0.5;
    p.style.fontSize = f + 'px';
  }
}
function witNext() {
  const st = $('#stage'),
    s = wv;
  if (s.i >= s.n) return witEnd();
  look('noir');
  const c = s.q[s.i],
    a = wconv(c.a),
    txt = stmtTxt(c),
    ear0 = hideOf('wit', 'word') === 'off',
    ear = ear0 && canSpeak();
  s.c = c;
  s.a = a;
  s.txt = txt;
  const seed = s.i * 97 + 7;
  st.innerHTML =
    progHTML(
      s,
      `Sketch · ${{ easy: 'Easy', medium: 'Medium', hard: 'Hard' }[s.lv]}${s.sn ? ' · surprise size' : ''}`,
      'Statement'
    ) +
    `<div class="wstmt"><div class="wst-h"><span>Witness statement</span><span>No. ${String(s.i + 1).padStart(3, '0')} · ${pl(Object.keys(a).filter(k => k !== 'id' && k !== 'p').length, 'detail')}</span></div><div class="wst-b">${ear ? earCard(txt, 'the statement') : `<p class="wtxt" lang="${LANG.code}" data-sayq="${esc(txt)}">${esc(txt)}</p>${spk(txt, 1, 'Q')}`}</div>${ear0 && !ear ? '<p class="muted wnv">No voice here, so the statement is shown.</p>' : ''}</div>`;
  speakNew(txt, ear);
  fitStmt();
  s.sk = Object.assign({}, WBLANK);
  s.tab = 'who';
  st.insertAdjacentHTML(
    'beforeend',
    `<div class="wsk"><div class="wboard" id="wboard"></div><div class="wpanel"><div class="wtabs" role="tablist" aria-label="Parts of the sketch" id="wtabs"></div><div class="wctl" id="wctl" role="tabpanel"></div><div class="wfoot"><span>Only what the witness mentions counts.</span><button type="button" class="wreset" id="wreset">Clear sketch</button></div><div class="wres" id="wres" hidden></div></div></div>`
  );
  drawSketch(seed);
  $('#wreset').onclick = () => {
    if ($('#stage .fb').dataset.done) return;
    s.sk = Object.assign({}, WBLANK);
    drawSketch(seed);
  };
  actRow();
  fbSlot('', B('wdone', 'Done: compare with the statement', 1), B('nx', 'Next', 1));
  $('#wdone').onclick = () => {
    if ($('#stage .fb').dataset.done) return;
    witAnswer();
  };
}
function drawSketch(seed) {
  const s = wv,
    a = s.sk;
  $('#wboard').innerHTML = `<div class="wchart">${suspectSvg(a, seed, 'k', { hints: 1 })}</div>`;
  const TB = wTabsFor(s.lv, s.a);
  if (!TB.some(t => t[0] === s.tab)) s.tab = TB[0][0];
  if (!WUNK(a.pl))
    $('#wboard').insertAdjacentHTML(
      'beforeend',
      `<div class="wseen">Seen at: <b>${esc(wen(a.pl))}</b></div>`
    );
  const tabs = $('#wtabs');
  tabs.innerHTML = TB.map(t => {
    const [id, lab] = t,
      on = wTabSet(a, t);
    return `<button type="button" role="tab" id="wt-${id}" aria-selected="${s.tab === id}" aria-controls="wctl" data-wt="${id}"${on ? ` aria-label="${lab} (filled in)"` : ''}>${lab}${on ? '<i class="wdot" aria-hidden="true"></i>' : ''}</button>`;
  }).join('');
  tabs.onclick = e => {
    const b = e.target.closest('[data-wt]');
    if (!b) return;
    s.tab = b.dataset.wt;
    drawSketch(seed);
    const nb = $('#wt-' + s.tab);
    if (nb) nb.focus();
  };
  const rows = (TB.find(t => t[0] === s.tab) || TB[0])[2],
    ctl = $('#wctl');
  ctl.setAttribute('aria-labelledby', 'wt-' + s.tab);
  const lab = v => esc(wen(v)).replace(/^./, x => x.toUpperCase());
  ctl.innerHTML = rows
    .map(k => {
      const dis = wdis(k, a),
        sw = SWK.has(k) || k === 'hc',
        vals = ['?'].concat(WV[k]);
      return `<div class="wrow${dis ? ' off' : ''}"><span class="wl" id="wl-${k}">${WN[k]}</span><span class="wseg${sw ? ' wsw' : ''}" role="group" aria-labelledby="wl-${k}">${vals.map(v => (v === '?' ? `<button type="button" data-sk="${k}" data-v="?" aria-pressed="${a[k] === '?'}" class="wnone wunk"${dis ? ' disabled' : ''}>Unknown</button>` : sw && v !== 'none' ? `<button type="button" data-sk="${k}" data-v="${v}" aria-pressed="${a[k] === v}" aria-label="${v}" title="${v}" style="--sw:${k === 'hc' ? HAIRHEX[v] : WHEX[v]}"${dis ? ' disabled' : ''}></button>` : `<button type="button" data-sk="${k}" data-v="${v}" aria-pressed="${a[k] === v}"${dis ? ' disabled' : ''}${sw ? ' class="wnone"' : ''}>${lab(v)}</button>`)).join('')}</span></div>`;
    })
    .join('');
  ctl.onclick = e => {
    const b = e.target.closest('button[data-sk]');
    if (!b || b.disabled || $('#stage .fb').dataset.done) return;
    a[b.dataset.sk] = b.dataset.v;
    for (const k of Object.keys(WV)) if (a[k] !== '?' && wdis(k, a)) a[k] = '?';
    drawSketch(seed);
  };
}
function wdiff(a, sk) {
  return Object.keys(a)
    .filter(k => k !== 'id')
    .filter(k => String(a[k]) !== String(sk[k] == null ? '' : sk[k]));
}
function witAnswer() {
  const s = wv,
    a = s.a,
    c = s.c,
    wa = c.wa || {},
    sk = s.sk;
  const off = wdiff(a, sk),
    ok = !off.length;
  // every word of the statement counts: the details you got wrong count as misses
  for (const k of Object.keys(wa)) {
    for (const w of [].concat(wa[k])) {
      const c2 = wcard(w);
      if (c2) record(c2, !off.includes(k));
    }
  }
  if (!ok) s.miss.push(c);
  scored(s, ok);
  const ctl = $('#wctl');
  if (ctl) ctl.querySelectorAll('button').forEach(b => (b.disabled = true));
  const rs = $('#wreset');
  if (rs) rs.disabled = true;
  const bd = $('#wboard');
  if (bd)
    bd.insertAdjacentHTML(
      'beforeend',
      `<div class="wtruth"><span>The person</span>${suspectSvg(a, s.i * 97 + 7, 't')}${a.pl ? `<em>${esc(wen(a.pl))}</em>` : ''}</div>`
    );
  const lst = off.length
    ? `<p class="woff"><b>Off:</b> ${off.map(k => `${tr(WNL[k] || WN[k]).toLowerCase()} <span class="muted">(</span>${esc(wDesc(k, a[k]))}<span class="muted">, ${WUNK(sk[k]) ? tr('left unknown') : tr('not {x}', { x: esc(wDesc(k, sk[k])) })})</span>`).join(' · ')}</p>`
    : '';
  const body = `<p class="ptx"><span lang="${LANG.code}">${esc(s.txt)}</span>${spk(s.txt, 0, 'A')}</p><p class="muted">${esc(stmtEn(c))}</p>${lst}`;
  const wr = $('#wres');
  wr.innerHTML = res(
    ok ? 'good' : 'bad',
    ok ? 'Spot on: every detail matches' : `Close · ${pl(off.length, 'detail')} off`,
    body
  );
  wr.hidden = false;
  fill('', B('nx', 'Next', 1));
  $('#nx').onclick = () => {
    s.i++;
    witNext();
  };
}
function witEnd() {
  const s = wv;
  inProg = null;
  stageEl.style.minHeight = '';
  look('noir');
  const earned = chipsEarned(s.right * (perkOn('cosas') ? 2 : 1));
  $('#stage').innerHTML =
    `<div class="wend"><div class="wst-h"><span>Case closed</span><span>${{ easy: 'Easy', medium: 'Medium', hard: 'Hard' }[s.lv]} sketches</span></div><div class="wendb"><div class="big"><b>${s.right} of ${s.n}</b><span>sketches spot on · ${pct(s)}%</span></div>` +
    `<dl class="rstats"><div><dt>Chips</dt><dd>+${earned}</dd></div><div><dt>Difficulty</dt><dd>${{ easy: 'Easy', medium: 'Medium', hard: 'Hard' }[s.lv]}</dd></div></dl>` +
    (s.miss.length
      ? `<h4>Statements to read again</h4><ul class="wmiss">${uniq(s.miss)
          .slice(0, 6)
          .map(
            c =>
              `<li><span lang="${LANG.code}">${esc(stmtTxt(c))}</span><small>${esc(stmtEn(c))}</small></li>`
          )
          .join('')}</ul>`
      : '<p>Every statement solved.</p>') +
    `</div></div>` +
    endBtns(s);
  bindEnd(s);
}

// ---------- this game in the list of activities (core/games.js) ----------
game('wit', {
  tab: 60,
  show: () => hasWit(),
  phone: false, // phones: only with Test mode on
  name: 'Witness',
  short: 'Witness',
  art: '<rect width="64" height="64" fill="#8a6238"/><rect x="5" y="5" width="54" height="54" rx="6" fill="#e9dcb5"/><g transform="translate(5 5) scale(.84375)"><circle cx="32" cy="35" r="9.5" fill="none" stroke="#2b2416" stroke-width="2.6"/><path d="M15 62c2-10 10-14 17-14s15 4 17 14" fill="none" stroke="#2b2416" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="32" cy="27" rx="20" ry="4.2" fill="#2b2416"/><path d="M19 27c0-11 4-16 13-16s13 5 13 16z" fill="#2b2416"/><path d="M19.7 23.5h24.6" stroke="#c9a24a" stroke-width="3"/></g>',
  icon: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="M14.5 14.5 20 20"/><path d="M8.5 12.5c.5-1.5 1.5-2.2 2-2.2s1.5.7 2 2.2M10.5 8.3v.1"/>',
  tip: ln => `Read a witness statement in ${ln}, then draw the person`,
  look: 'noir',
  go: 'witGo',
  sizes: [[3, 7, 10, 0], 10],
  topic: t => (['easy', 'medium', 'hard'].includes(t) ? t : 'easy'),
  opts: [
    [
      'word',
      'on',
      [
        ['on', 'On'],
        ['off', 'Off (listen only)']
      ],
      'Statement text'
    ]
  ],
  optsNote: 'Listen only: the statement is read aloud and shows after you answer.',
  keys: [
    ['↵', 'done, then next'],
    ['Q', 'hear the statement']
  ],
  leave: 'Leave the case?',
  state: () => wv,
  track: 'witness',
  view: 'witness',
  play: 'witness',
  params: (p, a) => {
    p.difficulty = a.t || 'easy';
    p.question_count = a.n || 'surprise';
    p.game_parameters = 'statement_text=' + (trkHide('wit', 'word') || 'on');
  }
});
