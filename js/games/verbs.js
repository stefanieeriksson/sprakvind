// games/verbs.js: Verbs ("vrb", Test mode; tablets and laptops): one verb at a time. Build the sentence the English asks for from three columns: who, the verb, the rest.
//
// Stefanie's design, 17 Dec 2026 (docs/verbs.md). Every person and every form of the verb is on the screen at once.
// - Click one word in each column, in any order; the third one checks it. A click on a picked word puts it back.
// - Right: the three join and go to the safe place, where every person has a fixed spot, so the whole verb stands there at
//   the end. A star beside it: right on the first try. Their words leave the columns; the others stay where they are.
// - Wrong: it shows the right three, the words stay, and the question goes to the back.
// - The arrows (and the keys ← →) go to another sentence, as often as you like, without a sound. A selected word is read aloud.
// - "Adjust display", on the start page and under the game: the theme, the colours (hex; games/verbs-picker.js) and the lit endings (kept on
//   the device). Every person has a shape of their own ("s" in verbs.json). The other shapes, moving them around, and the safe place
//   on the left went on 1 Jan 2027 (her call; to read them: git show 6cf6209e:js/games/verbs.js).
// - Word progress: only the verb counts, and only where its form has a card in the DNA packs (pack "dact"). One box up for
//   right on the first try while VB_EARLY or more sentences are left (after that you can work it out), one down for a wrong
//   verb on the first try; each form moves once a round at most. No chips.
// - A language whose verbs don't change with the person ("given" in its file: Swedish): the verb already stands in the
//   middle, and only who and the last word are picked. One adjective is there twice, for one person and for several (trött,
//   trötta). Nothing counts for word progress there (her call).
// - Mix, the fifth card (her design, 18 Dec 2026; Original theme): random verbs from the Library, 4, 7 or 12 questions, with the
//   set's progress on top: games/verbs-mix.js.
// - The ending of the verb is lit (com|o: the stem and the ending, "parts" in the file), on every card; Adjust display can turn it off.
// - Two themes, Heist and Mosaic, play Mix only (1 Jan 2027): games/verbs-heist.js, games/verbs-mosaic.js.
// The words: languages/<code>/verbs.json, fetched when the screen opens. Styles: css/37-verbs.css.

const VB_LANGS = ['es', 'en', 'de', 'fr', 'sv', 'ja']; // the languages with a verbs.json
let vb = null; // the round that is being played
const VB_EARLY = 4;
const VB_MIX = [4, 7, 12]; // Mix: how many verbs in a set (her choice), games/verbs-mix.js
const VB_COLS = ['Who', 'Verb', '?']; // "?": it has no good name yet
// the English around it: [I, you / we / they, he / she]
const VB_EN = {
  be: ['am', 'are', 'is'],
  was: ['was', 'were', 'was'],
  have: ['have', 'have', 'has'],
  get: ['get', 'get', 'gets'],
  go: ['go', 'go', 'goes'],
  make: ['make', 'make', 'makes'],
  do: ['do', 'do', 'does'],
  take: ['take', 'take', 'takes']
};
const VBD = {};
const vbD = () => VBD[sgBase()];
async function vbLoad() {
  const c = sgBase();
  if (!VBD[c]) {
    // the verbs of the verb packs come with it (games/verbs-mix.js)
    const [d, more] = await Promise.all([
      window.palLoadVerbs(c),
      window.palLoadVerbPacks(c, [...vbPackIds(), ...vbDnaIds()]).catch(() => ({}))
    ]);
    VBD[c] = Object.assign(d, { general: more.general, packs: more.packs || {} });
  }
  return VBD[c];
}
// English and French have no four verbs of their own: they play Mix only
const vbFour = () => !vbD() || vbD().verbs.length > 0;
const vbVerb = t => vbD().verbs[Number(t) - 1] || vbD().verbs[0];
const vbIsMix = t => t === 'mix' && vbHasMix();
// where the verb stands: in the middle, or last ("verbLast": Japanese)
const vbAt = () => (vbD().verbLast ? 2 : 1);
const vbCols = () => (vbAt() === 2 ? [VB_COLS[0], VB_COLS[2], VB_COLS[1]] : VB_COLS);
// a word in brackets is one people leave out, (わたしは): read on its own when you click it, but not in the sentence
const vbJoin = w => w.join(' ').replace(/^j’ /, 'j’'); // French: j’habite, in one
const vbTalk = r => vbJoin(r.w.filter(w => w[0] !== '('));
const vbLa = () => ` lang="${LANG.code}"`;

// ---------- the sentences ----------
// one for every person, each with another "rest": {w: the three words, en, who: the person's number}
function vbRows(v) {
  const d = vbD(),
    rest = frShuffle(d.rest[v.rest]);
  if (d.given) {
    // the same adjective twice, so that who it is decides its form
    const k = rest.findIndex(x => Array.isArray(x[0]) && x[0][0] !== x[0][2]),
      one = p => frShuffle(d.persons.map((_, i) => i).filter(i => (d.persons[i].g === 'p') === p))[0];
    if (k >= 0) {
      const [a] = rest.splice(k, 1),
        at = [one(false), one(true)].sort((x, y) => x - y);
      at.forEach(i => rest.splice(i, 0, a));
    }
  }
  return d.persons.map((p, i) => {
    const [r, en, own] = rest[i], // own: another English verb for this one (Pause machen = take a break)
      g = p.g === '*' ? (Math.random() < 0.5 ? 'm' : 'f') : p.g, // cansado or cansada: I and you can be either
      last = Array.isArray(r) ? r['mfp'.indexOf(g)] : r,
      say = VB_EN[own || v.say][p.k];
    const parts = v.parts || [],
      part = parts[i] || (d.given ? parts[0] : '') || '';
    return {
      who: i,
      p: i,
      part: part.includes('|') ? part : '',
      w: vbAt() === 2 ? [p.w, last, v.forms[i]] : [p.w, v.forms[i], last],
      en: `${p.en} ${say} ${en}`
    };
  });
}

// ---------- the pieces ----------
// a word as a piece that fits the next one: k = 0 who, 1 the verb, 2 the rest; who = the person's number, done = it is in its
// sentence. The shape itself is set by vbShapes()
const vbRole = k => (k && k !== vbAt() ? ' re' : ''); // the rest has its own colour, wherever it stands
// a word on a piece: the verb with its ending lit, when the file splits it (com|o; me cepill|o| los dientes)
const vbWord = (w, part) => {
  const [a, b, c = ''] = String(part || '').split('|');
  return part && b !== undefined && a + b + c === w ? `${esc(a)}<em>${esc(b)}</em>${esc(c)}` : esc(w);
};
const vbPiece = (w, k, who, p = who, part = '') =>
  `<span class="vbp k${k}${vbRole(k)}" data-k="${k}" data-who="${who}" data-p="${p}" data-done${vbLa()}><b>${vbWord(w, k === vbAt() ? part : '')}</b></span>`;
const vbStrip = r =>
  `<span class="vbstrip">${r.w.map((w, k) => vbPiece(w, k, r.who, r.p == null ? r.who : r.p, r.part)).join('')}</span>`;

// The shapes: one line from top to bottom, [x, y] in a piece 46 high, cut out of both pieces. Every line gets VB_PTS points,
// so that the browser can let any shape flow into any other (clip-path, css/37-verbs.css). A third number: how far a
// rounded corner pulls back, on either side of the line.
const VB_PTS = 40,
  VB_HI = 0.4, // how far a line can go to the right and to the left, in piece heights (--hi and --lo in the css)
  VB_LO = 0.26;
const vbCurve = (p, a, b, e) =>
  Array.from({ length: 11 }, (_, i) => {
    const t = i / 10,
      u = 1 - t;
    return [0, 1].map(j => u ** 3 * p[j] + 3 * u * u * t * a[j] + 3 * u * t * t * b[j] + t ** 3 * e[j]);
  });
const VB_TOP = [
    [0, 0, 9],
    [0, 0.7, 5.6],
    [0, 2.6, 2.6],
    [0, 5.6, 0.7],
    [0, 9]
  ],
  VB_END = VB_TOP.map(([, y, c]) => [0, 46 - y, c]).reverse();
const VB_LINES = {
  plain: [...VB_TOP, ...VB_END],
  round: [
    ...VB_TOP,
    ...Array.from({ length: 15 }, (_, i) => {
      const a = ((-109.5 + (219 * i) / 14) * Math.PI) / 180;
      return [2.8 + 8.3 * Math.cos(a), 23 + 8.3 * Math.sin(a)];
    }),
    ...VB_END
  ],
  wave: [...vbCurve([0, 0], [14, 8], [14, 15], [0, 23]), ...vbCurve([0, 23], [-14, 31], [-14, 38], [0, 46])],
  pebble: vbCurve([0, 0], [20, 4], [20, 42], [0, 46]),
  moon: vbCurve([0, 0], [-15, 5], [-15, 41], [0, 46]),
  castle: [
    [0, 0],
    [0, 8],
    [10, 8],
    [10, 18],
    [0, 18],
    [0, 28],
    [10, 28],
    [10, 38],
    [0, 38],
    [0, 46]
  ],
  mushroom: [
    ...VB_TOP,
    [0, 18],
    [5, 18],
    ...vbCurve([5, 12], [20, 12], [20, 34], [5, 34]),
    [5, 28],
    [0, 28],
    ...VB_END
  ],
  zigzag: [0, 1, 2, 3, 4, 5, 6].map(i => [i % 2 ? 11 : 0, (46 * i) / 6]),
  steps: [
    [14, 0],
    [14, 15],
    [7, 15],
    [7, 31],
    [0, 31],
    [0, 46]
  ],
  stairs: [
    [0, 0],
    [0, 15],
    [7, 15],
    [7, 31],
    [14, 31],
    [14, 46]
  ]
};
// more points on the longest parts, until there are enough
for (const l of Object.values(VB_LINES))
  while (l.length < VB_PTS) {
    const d = l.slice(1).map((p, i) => Math.hypot(p[0] - l[i][0], p[1] - l[i][1])),
      i = d.indexOf(Math.max(...d));
    l.splice(
      i + 1,
      0,
      [0, 1, 2].map(j => ((l[i][j] || 0) + (l[i + 1][j] || 0)) / 2)
    );
  }
const vbClip = (shape, k) => {
  const l = VB_LINES[shape],
    at = (side, x, y) => `calc(${side} + var(--ph) * ${x.toFixed(3)}) ${((y / 46) * 100).toFixed(1)}%`,
    right = l.map(([x, y, c = 0]) => at('100%', (x - c) / 46 - VB_HI, y)),
    left = l.map(([x, y, c = 0]) => at('0%', (x + c) / 46 + VB_LO, y)).reverse();
  return `polygon(${(k === 0 ? ['0 0', ...right, '0 100%'] : k === 1 ? [...right, ...left] : ['100% 0', '100% 100%', ...left]).join(', ')})`;
};
// which shape a piece has now: every person has a shape of their own ("s" in verbs.json, the same one for the same person in every
// language; her setup), the verb and the rest have none yet, and take that person's shape when the sentence is correct
// p: the person
const vbShapeOf = (k, done, p) => (done || k === 0 ? (vbD().persons[p] || vbD().persons[0]).s : 'plain');
function vbShapes() {
  if (!vbD()) return;
  stageEl.querySelectorAll('.vbp').forEach(e => {
    const k = Number(e.dataset.k);
    e.style.setProperty(
      '--cp',
      vbClip(vbShapeOf(k, 'done' in e.dataset, Number(e.dataset.p == null ? e.dataset.who : e.dataset.p)), k)
    );
  });
}

// ---------- the display: the theme, the colours and the endings ----------
// [what it is called, the custom property, its colour (hers, 17 Dec 2026)]; the words on a piece turn light or dark by themselves
const VB_COLOURS = [
  ['Who', '--vc0', '#af4b8f'],
  ['Verb', '--vc1', '#ffffff'],
  ['?', '--vc2', '#3e51e5'],
  ['Background', '--vbg', '#1f2130']
];
const VB_KEY = 'sprakvind-verbs';
const vbStore = () => {
  try {
    return JSON.parse(localStorage.getItem(VB_KEY) || '{}') || {};
  } catch (e) {
    return {};
  }
};
const vbPut = x => {
  try {
    localStorage.setItem(VB_KEY, JSON.stringify(Object.assign(vbStore(), x)));
  } catch (e) {}
};
// a theme whose places are the four verbs can't be played without them
const vbPlays = t => vbFour() || !t.world || !!t.mix;
// the theme (games/verbs-art.js), to try out; each has its own colours, and keeps the changes made to them
const vbTheme = () => {
  const t = VB_THEMES[vbStore().theme];
  return t && vbPlays(t) && (!t.mix || !vbD() || vbHasMix()) ? vbStore().theme : 'original';
};
// a theme that plays Mix only (Heist, Mosaic: games/verbs-art.js says what such a theme can have)
const vbOnlyMix = () => !vbFour() || !!VB_THEMES[vbTheme()].mix;
const vbColKey = () => (vbTheme() === 'original' ? 'col' : 'col-' + vbTheme());
const vbCol = i => {
  const c = (vbStore()[vbColKey()] || [])[i];
  return /^#[0-9a-f]{6}$/i.test(c) ? c : (VB_THEMES[vbTheme()].cols || VB_COLOURS.map(x => x[2]))[i];
};
// the verb's ending lit: on unless switched off (her wish, 18 Dec 2026)
const vbEnds = () => (vbStore().ends === 'off' ? 'off' : 'on');
// Mix: who is in a board (More options; games/verbs-mix.js)
const VB_WHO = [
  ['all', 'All'],
  ['sg', 'Singular'],
  ['pl', 'Plural'],
  ['we', 'Up to we']
];
const vbWho = () => (VB_WHO.find(x => x[0] === vbStore().who) || VB_WHO[0])[0];
// the start page's measures, for its start bar at the bottom of the window (css/37-verbs.css)
let vbHeld = null;
function vbHold() {
  const set = stageEl.querySelector('.vbset'),
    bar = stageEl.querySelector('.vbgo');
  if (!set || !bar || !window.ResizeObserver || (vbHeld && vbHeld.set === set)) return;
  if (vbHeld) vbHeld.eye.disconnect();
  const put = (k, v) => stageEl.style.setProperty(k, Math.round(v) + 'px'),
    eye = new ResizeObserver(() => {
      put('--vbtop', stageEl.getBoundingClientRect().top + scrollY);
      put('--vbsh', set.offsetHeight);
      put('--vbbh', bar.offsetHeight);
    });
  vbHeld = { set, eye };
  eye.observe(set);
  eye.observe(bar);
}
function vbDress() {
  vbShapes();
  VB_COLOURS.forEach(([, p], i) => {
    const c = vbCol(i);
    stageEl.style.setProperty(p, c);
    stageEl.style.setProperty(p + 't', thInk(c)[0]); // dark words on a light colour (games/three.js)
    const x = stageEl.querySelector(`[data-vbcol="${i}"]`);
    if (x && x !== document.activeElement) x.value = c; // (not while a code is being typed)
  });
  const box = stageEl.querySelector('.vb'),
    id = vbTheme(),
    th = VB_THEMES[id],
    was = stageEl.querySelector('.vbscene');
  stageEl.dataset.vbth = th.look || id; // look: the theme whose colours and boxes it shares (Heist 2)
  if (th.look) stageEl.dataset.vb2 = id;
  else delete stageEl.dataset.vb2;
  stageEl.dataset.vbends = vbEnds();
  vbSafe();
  // the theme's room, behind the round
  if ((was ? was.dataset.th : '') !== (box && th.room ? id : '')) {
    if (was) was.remove();
    if (box && th.room)
      stageEl.insertAdjacentHTML('afterbegin', `<div class="vbscene" data-th="${id}">${th.room()}</div>`);
  }
  if (!box) vbHold();
  if ($('#vbsh')) $('#vbsh').textContent = th.safe || 'Safe place';
  // what the theme puts at the top of the safe place
  const fx = $('#vbfx');
  if (fx && fx.dataset.th !== id) {
    fx.dataset.th = id;
    fx.innerHTML = '';
    if (th.fx && vb) th.fx(vb, fx);
  }
  const unit = stageEl.querySelector('.prog .pq');
  if (unit && vb && vb.mix) {
    unit.firstChild.data = `${th.unit || 'Verb'} `;
    stageEl.querySelector('.prog .pt').textContent = th.title && th.mix ? th.title : 'Mix';
  }
  if (th.dress) th.dress(stageEl);
  stageEl
    .querySelectorAll('[data-vbset]')
    .forEach(b =>
      b.setAttribute(
        'aria-pressed',
        b.dataset.v === { theme: vbTheme, ends: vbEnds, who: vbWho }[b.dataset.vbset]()
      )
    );
}
const vbPick = (name, k, list) =>
  `<div role="group" aria-label="${name}"><span>${name}</span>${list.map(([v, n]) => `<button type="button" data-vbset="${k}" data-v="${v}">${n}</button>`).join('')}</div>`;
// a clean edge round a piece in the colour behind it, which makes the thin gap (two, because the end screen has another colour)
const VB_GAP = ['vd', 'vf']
  .map(
    c =>
      `<filter id="gap-${c}" x="-20%" y="-30%" width="140%" height="160%"><feMorphology in="SourceAlpha" operator="dilate" radius="2.6" result="a"/><feFlood style="flood-color:var(--${c})"/><feComposite in2="a" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>`
  )
  .join('');
const vbGap = () => `<svg class="vbgap" width="0" height="0" aria-hidden="true">${VB_GAP}</svg>`;
// More options on the start page: how you play, and how it looks; under a round only how it looks. Open or closed, it stays that way
const vbAdjust = start =>
  `<details class="vbadj"${vbStore().fold ? ' open' : ''}><summary>${start ? 'More options' : 'Adjust display'}</summary>${
    start
      ? `<section id="vbplays"><h4>Gameplay</h4><div>${vbPick('Who is in', 'who', VB_WHO)}</div></section><section><h4>Display</h4>`
      : ''
  }<div>${vbPick(
    'Theme',
    'theme',
    Object.entries(VB_THEMES)
      .filter(([, t]) => vbPlays(t))
      .map(([k, t]) => [k, t.name])
  )}<div role="group" aria-label="Colours"><span>Colours</span>${VB_COLOURS.map(
    ([n, p], i) =>
      `<div class="vbcl"><button type="button" class="vbsw" data-vbsw="${i}" style="--sw:var(${p})" aria-expanded="false" aria-label="${n}: pick a colour"></button><label><span>${n}</span><input type="text" data-vbcol="${i}" value="${vbCol(i)}" maxlength="7" spellcheck="false" autocomplete="off" aria-label="${n}: hex code"></label></div>`
  ).join('')}<button type="button" data-vbreset>Reset colours</button></div>${vbPick('Endings', 'ends', [
    ['on', 'On'],
    ['off', 'Off']
  ])}</div>${start ? '</section>' : ''}</details>`;
// the start bar's small picture: three pieces, in the colours of who, the verb and the rest
const VB_BITS = '<span class="gico vbbits" aria-hidden="true"><i></i><i></i><i></i></span>';
function vbPaint(i, hex) {
  const col = VB_COLOURS.map((_, k) => vbCol(k));
  col[i] = hex;
  vbPut({ [vbColKey()]: col });
  vbDress();
}
document.addEventListener('input', e => {
  const x = e.target;
  if (!x.dataset || x.dataset.vbcol == null) return;
  const hex = pkCode(x.value);
  if (hex) vbPaint(Number(x.dataset.vbcol), hex);
});
document.addEventListener('focusout', e => {
  // half a code goes back to the colour it was
  const x = e.target;
  if (x.dataset && x.dataset.vbcol != null) x.value = vbCol(Number(x.dataset.vbcol));
});
// (a named function: the start-up order check reads into the ones written inside addEventListener)
function vbSwitch(e) {
  const b = e.target.closest && e.target.closest('[data-vbset], [data-vbreset], [data-vbsw]');
  if (!b) return;
  const d = b.dataset;
  if (d.vbsw) return pkOpen(b, vbCol(Number(d.vbsw)), hex => vbPaint(Number(d.vbsw), hex));
  vbPut(d.vbset ? { [d.vbset]: d.v } : { [vbColKey()]: [] });
  if (d.vbset === 'who') {
    // the start bar's minutes change with who is in: the picked size, clicked again, updates it
    const now = stageEl.querySelector('.vbset [data-k="n"] [aria-pressed="true"]');
    if (now) now.click();
  }
  if (d.vbset === 'theme' && stageEl.querySelector('.vbset')) {
    setup('vrb'); // the start page is another one
    const t = stageEl.querySelector(`[data-vbset="theme"][data-v="${d.v}"]`);
    if (t) t.focus();
    return;
  }
  vbDress();
  vbFit();
}
document.addEventListener('click', vbSwitch);
document.addEventListener(
  'toggle',
  e => e.target.classList && e.target.classList.contains('vbadj') && vbPut({ fold: e.target.open ? 1 : 0 }),
  true
);

// ---------- the start screen ----------
// the game's V: two legs that meet, in the colours of the first and the last piece
const VB_V =
  '<g fill="none" stroke-width="15" stroke-linecap="round"><path d="M52 14 32 53" stroke="#26328f"/><path d="M12 14 32 53" stroke="#6b2d57"/><path d="M52 11 32 50" stroke="#3e51e5"/><path d="M12 11 32 50" stroke="#af4b8f"/></g><path d="M11 10 16 20" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>';
SUI.vrb = cfg => {
  if (!vbD())
    return {
      html: `<div class="vbset" data-v="${cfg.t}"><h3 class="vbttl">Verbs</h3><p class="vbwait" id="vbwait">Fetching the verbs…</p><button class="pri go" id="sgo" hidden>Start</button></div>`,
      upd: () => {},
      bind: () =>
        vbLoad().then(
          () => mode === 'vrb' && !inProg && $('#vbwait') && setup('vrb'),
          () =>
            $('#vbwait') &&
            ($('#vbwait').textContent = 'The verbs could not be loaded. Try again in a moment.')
        )
    };
  // a sentence with I for each verb, a short one so that it fits its box
  const ex = vbD().verbs.map(
      v =>
        Array.from({ length: 12 }, () => vbRows(v)[0]).sort((a, b) => a.w[2].length - b.w[2].length)[
          Math.floor(Math.random() * 4)
        ]
    ),
    mins = n => Math.max(1, Math.round((n * vbWhoIdx().length * 13) / 60)); // about 13 seconds a sentence
  const th = VB_THEMES[vbTheme()],
    at = ([x, y, w, h]) =>
      `left:${(x / 12).toFixed(2)}%;top:${(y / 6.2).toFixed(2)}%;width:${(w / 12).toFixed(2)}%;height:${(h / 6.2).toFixed(2)}%`;
  // a theme whose places are the four verbs has no Mix: the first one, when Mix was played last
  if (th.world && !th.mix && cfg.t === 'mix') cfg.t = '1';
  // a theme that plays Mix only: the places in the picture are the sizes of a set
  if (th.mix)
    return {
      html: `<div class="vbset vbthemed vbmx" data-n="${cfg.n}">${vbGap()}<div class="vbwall"><div class="vbworld">${th.world()}<div class="vbtitle"><h3 class="vbttl">${th.title}</h3><p>${th.line}</p></div>
 <div class="vbspots" role="group" aria-label="How many verbs?" data-k="n">${VB_MIX.map(
   (n, i) =>
     `<button type="button" data-v="${n}" aria-pressed="${n === Number(cfg.n)}" style="${at(th.spots[i])}"><span class="vbtag"><b>${pl(n, 'verb')}</b><span>${th.places[i]}</span></span></button>`
 ).join('')}</div></div></div>${vbFromBox()}${vbAdjust(1)}</div>
 <div class="gofoot vbgo">${VB_BITS}<div class="pinfo"><b id="dsum"></b></div><button class="pri go" id="sgo">${th.go}</button></div>`,
      upd: c => {
        const box = stageEl.querySelector('.vbset'),
          n = Number(c.n) || VB_MIX[0];
        if (!box || !$('#dsum')) return;
        box.dataset.n = n;
        vbDress();
        vbFromUpd();
        $('#dsum').textContent =
          `${pl(n, 'verb')}, ${pl(n * vbWhoIdx().length, 'sentence')}, about ${pl(mins(n), 'minute')}`;
      }
    };
  return {
    html: th.world
      ? // a theme: the verbs are places in a picture (games/verbs-art.js)
        `<div class="vbset vbthemed" data-v="${cfg.t}">${vbGap()}<div class="vbworld">${th.world()}<div class="vbtitle"><h3 class="vbttl">${th.title}</h3><p>${th.line}</p></div>
 <div class="vbspots" role="group" aria-label="Which verb?" data-k="t">${vbD()
   .verbs.map(
     (v, i) =>
       `<button type="button" data-v="${i + 1}" aria-pressed="${String(i + 1) === cfg.t}" style="${at(th.spots[i])}"><span class="vbtag"><b${vbLa()}>${esc(v.name)}</b><span>${esc(v.en)}, ${v.when}</span></span></button>`
   )
   .join(
     ''
   )}</div>${th.shut.map(p => `<span class="vbshut" style="${at(p)}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7.500 11V7.500a4.500 4.500 0 0 1 9 0V11" fill="none" stroke="currentColor" stroke-width="2.500"/><rect x="4.500" y="10.500" width="15" height="11" rx="2.500" fill="currentColor"/></svg></span>`).join('')}</div>${vbAdjust(1)}</div>
 <div class="gofoot vbgo">${VB_BITS}<div class="pinfo"><b id="dsum"></b></div><button class="pri go" id="sgo">${th.go}</button></div>`
      : `<div class="vbset" data-v="${cfg.t}"><div class="vbhero"><div><h3 class="vbttl">Verbs <small class="dvtest">test mode</small></h3><p>One verb, everyone who can use it. Put the three parts of each sentence together, until you have the whole verb.</p></div>
 ${vbGap()}<div class="vbdemo" aria-hidden="true"><em id="vbden"></em><div id="vbdemo"></div></div></div>
 ${
   vbFour()
     ? `<h4 id="vbh">Which verb?</h4><div class="vbcards" role="group" aria-labelledby="vbh" data-k="t">${vbD()
         .verbs.map(
           (v, i) =>
             `<button type="button" data-v="${i + 1}" aria-pressed="${String(i + 1) === cfg.t}"><b${vbLa()}>${esc(v.name)}</b><span class="vbwhen">${v.when}</span><strong>${esc(v.en)}${v.of ? ` <i${vbLa()}>${esc(v.of)}</i>` : ''}</strong><span>${esc(v.what)}</span></button>`
         )
         .join(
           ''
         )}${vbHasMix() ? `<button type="button" data-v="mix" aria-pressed="${cfg.t === 'mix'}"><b>Mix</b><span class="vbwhen">now</span><strong>Many verbs</strong><span>Verbs from your packs at random, one after another</span></button>` : ''}</div>`
     : ''
 }
 <div class="vbsize" id="vbsize" hidden><h4 id="vbnh">How many verbs?</h4><div class="vbsz" role="group" aria-labelledby="vbnh" data-k="n">${VB_MIX.map(n => `<button type="button" data-v="${n}" aria-pressed="${n === Number(cfg.n)}">${n}</button>`).join('')}</div></div>${vbFromBox()}${vbAdjust(1)}</div>
 <div class="gofoot vbgo">${VB_BITS}<div class="pinfo"><b id="dsum"></b><span id="sinfo"></span></div><button class="pri go" id="sgo">Start</button></div>`,
    upd: c => {
      const box = stageEl.querySelector('.vbset'),
        mix = vbIsMix(c.t) || vbOnlyMix(),
        v = mix ? null : vbVerb(c.t),
        x = mix ? vbMixEx() : ex[Number(c.t) - 1] || ex[0],
        n = Number(c.n) || 7;
      if (!box || !$('#dsum')) return;
      if ($('#vbplays')) $('#vbplays').hidden = !mix; // everybody is in when it is one verb
      if ($('#vbsize')) $('#vbsize').hidden = !mix;
      vbFromUpd(mix);
      box.dataset.v = c.t;
      vbDress();
      if ($('#vbdemo')) {
        $('#vbden').textContent = x ? x.en : '';
        $('#vbdemo').innerHTML = x ? vbStrip(x) : '';
        vbShapes();
        vbFit();
      }
      $('#dsum').innerHTML = mix
        ? `Mix, ${pl(n, 'verb')}, about ${pl(mins(n), 'minute')}`
        : `<i${vbLa()}>${esc(v.name)}</i>, ${v.forms.length} sentences, about 2 minutes`;
      if (!$('#sinfo')) return;
      $('#sinfo').textContent = mix
        ? 'Random verbs from your packs. ' +
          (vbD().given
            ? 'Just for practice: no chips, no word progress.'
            : 'Counts for your word progress. No chips.')
        : vbD().given
          ? 'Just for practice: no chips, no word progress.'
          : 'Counts for your word progress. No chips.';
    }
  };
};

// ---------- a round ----------
const vbLive = s => vb === s && inProg === 'vrb' && !!stageEl.querySelector('.vbplay');
const vbWait = ms => new Promise(r => setTimeout(r, ms));
const vbCalm = matchMedia('(prefers-reduced-motion: reduce)');
function vrbGo(cfg) {
  if (!vbD()) {
    vbLoad().then(
      () => mode === 'vrb' && !inProg && vrbGo(cfg),
      () => toast('The verbs could not be loaded. Try again.', true)
    );
    return;
  }
  const mix = vbIsMix(cfg.t) || vbOnlyMix(),
    s = (vb = {
      m: 'vrb',
      cfg: Object.assign({}, cfg, mix ? { t: 'mix' } : {}),
      mix,
      given: false, // set for every board (vbBoard)
      last: ''
    });
  if (mix) {
    // Mix (her design, 18 Dec 2026): n verbs, one after another, each on its own board like a verb's round
    const n = VB_MIX.includes(Number(cfg.n)) ? Number(cfg.n) : VB_MIX[0];
    s.q = { verbs: vbMixVerbs(n), k: 0, n, i: 0, ans: 0, right: 0, done: [] };
    if (!s.q.verbs.length) return toast('No verbs to mix in this language yet.');
  }
  vbBoard(s, mix ? s.q.verbs[0] : vbVerb(cfg.t));
}
// ---------- every word fits its piece (1 Jan 2027: nothing is cut off any more) ----------
// The columns share the width by what is in them: a column whose words need more gets it from the ones that have room. A word that
// still doesn't fit gets smaller letters, it alone.
// need: what the words need on one line; least: with the phrases on two lines
function vbShare(width, need, least, like) {
  const sum = l => l.reduce((a, b) => a + b, 0),
    all = sum(need),
    low = sum(least);
  if (low >= width) return least.map(n => (n * width) / low);
  if (all >= width) return least.map((n, i) => n + ((need[i] - n) * (width - low)) / (all - low));
  const fix = need.map(() => false);
  let w = [];
  for (let go = true; go;) {
    go = false;
    const left = width - need.reduce((a, n, i) => a + (fix[i] ? n : 0), 0),
      rest = like.reduce((a, l, i) => a + (fix[i] ? 0 : l), 0);
    w = need.map((n, i) => (fix[i] ? n : (left * like[i]) / rest));
    for (let i = 0; i < need.length; i++) if (!fix[i] && need[i] > w[i]) fix[i] = go = true;
  }
  return w;
}
const VB_SMALL = 13; // smaller than this: on two lines instead
function vbShrink(bs) {
  bs = [...bs];
  const tight = () =>
    bs
      .map(b => [b, b.clientWidth, b.scrollWidth, parseFloat(getComputedStyle(b).fontSize)])
      .filter(([, has, needs]) => has > 0 && needs > has);
  bs.forEach(b => {
    b.style.fontSize = '';
    b.classList.remove('two');
  });
  tight().forEach(([b, has, needs, f]) => {
    const z = (f * (has - 1)) / needs,
      two = z < VB_SMALL && b.textContent.includes(' ');
    b.classList.toggle('two', two);
    b.style.fontSize = (two ? VB_SMALL : z).toFixed(1) + 'px';
  });
  // a long word on one of the two lines
  tight().forEach(([b, has, needs, f]) => (b.style.fontSize = ((f * (has - 1)) / needs).toFixed(1) + 'px'));
}
function vbFit() {
  vbWatch();
  const box = stageEl.querySelector('.vb'),
    cols = box && box.querySelector('.vbcols');
  if (cols) {
    const css = getComputedStyle(cols),
      px = v => parseFloat(v) || 0,
      wide = cols.clientWidth - px(css.paddingLeft) - px(css.paddingRight) - 2 * px(css.columnGap),
      last = vbAt() === 2,
      text = [0, 1, 2].map(k => {
        const ps = [...cols.querySelectorAll(`[data-c="${k}"]`)],
          c = getComputedStyle(ps[0]);
        ps.forEach(p => (p.firstChild.style.fontSize = ''));
        const full = ps.map(p => p.firstChild.scrollWidth + 3),
          two = ps.map((p, n) => {
            const t = p.textContent,
              long = Math.max(...t.split(' ').map(x => x.length)) / t.length;
            return full[n] * (t.includes(' ') ? Math.max(0.6, long) * 0.95 : 1); // (0.95: and a little smaller)
          });
        return [Math.max(...full), px(c.paddingLeft) + px(c.paddingRight), Math.max(...two)];
      }),
      fr = w => w.map(x => `minmax(0, ${x.toFixed(1)}fr)`).join(' '),
      row = box.querySelector('.vbsafe ol');
    box.style.setProperty(
      '--c3',
      fr(
        vbShare(
          wide,
          text.map(t => t[0] + t[1]),
          text.map(t => t[2] + t[1]),
          last ? [1.35, 1.35, 1] : [1, 1.05, 1.5]
        )
      )
    );
    // the rows of the safe place have smaller letters (0.38 to 0.42) and less room round them
    box.style.setProperty(
      '--l3',
      fr(
        vbShare(
          row.clientWidth - px(getComputedStyle(row).paddingLeft) - 8,
          text.map(t => t[0] * 0.91 + t[1] - 9),
          text.map(t => t[2] * 0.91 + t[1] - 9),
          last ? [3.6, 3.6, 2.8] : [3, 3.1, 4]
        )
      )
    );
  }
  vbShrink(stageEl.querySelectorAll('.vbp b, .vbtx span'));
}
// again when the page gets another width (the window, or the Library folding away)
let vbWidth = 0,
  vbEye = null;
function vbWatch() {
  if (vbEye || !window.ResizeObserver) return;
  vbEye = new ResizeObserver(() => {
    if (stageEl.clientWidth === vbWidth || mode !== 'vrb') return;
    vbWidth = stageEl.clientWidth;
    if (stageEl.querySelector('.vbp')) vbFit();
  });
  vbEye.observe(stageEl);
}
if (document.fonts)
  document.fonts.ready.then(() => mode === 'vrb' && stageEl.querySelector('.vbp') && vbFit());
// one verb's board: a sentence for every person (in Mix the persons picked in More options), in their order
function vbBoard(s, v) {
  let rows = s.mix ? vbMixRows(v) : vbRows(v);
  // Mix: a verb whose board comes out empty is swapped for another (empty boards never show, her rule)
  for (let k = 0; s.mix && !rows.length && k < 20; k++) {
    v = s.q.verbs[s.q.k] = vbMixVerbs(1)[0];
    rows = v ? vbMixRows(v) : [];
  }
  const ids = rows.map((_, i) => i);
  Object.assign(s, {
    v,
    given: !!vbD().given && (!s.mix || v.forms.length === 1), // one form for everybody (not for jag tvättar mig)
    rows,
    n: rows.length,
    i: 0, // sentences in the safe place
    ans: 0,
    right: 0, // right on the first try
    deck: frShuffle(ids),
    // the columns: who in their own order, the others mixed
    cols: [ids, frShuffle(ids), frShuffle(ids)].map((o, k) =>
      o.map(i => ({ w: rows[i].w[k], part: k === vbAt() ? rows[i].part : '', p: rows[i].p, gone: false }))
    ),
    pick: [-1, -1, -1],
    tried: new Set(),
    moved: new Set(),
    busy: false,
    wait: false // a miss is up: a click or Enter goes on
  });
  if (s.given) s.cols[vbAt()] = rows.map(r => ({ w: r.w[vbAt()], part: r.part, p: r.p, gone: false })); // level with the persons
  inProg = 'vrb';
  look('vrb');
  stageEl.style.minHeight = '';
  $('#stage').innerHTML =
    (s.mix ? progHTML(Object.assign({ m: 'vrb' }, s.q), 'Mix', 'Verb') : '') + // the verbs done, on top (her wish)
    `<div class="vb${vbAt() === 2 ? ' last' : ''}${s.mix ? ' mix' : ''}" data-v="${s.cfg.t}" style="--rows:${s.n}"><section class="vbsafe" aria-labelledby="vbsh"><div class="vbhead"><div class="vbfx" id="vbfx" aria-hidden="true"></div><p><b${vbLa()}>${esc(v.name || v.of)}</b><span id="vbfirst"></span></p><h4><b id="vbsh">Safe place</b> <span id="vbn"></span></h4></div><ol>${rows.map((r, i) => `<li data-r="${i}"><span class="vbhole"${vbLa()}>${esc(r.w[0])}</span></li>`).join('')}</ol></section>` +
    `<section class="vbplay"><div class="vbhead"><div class="vbask"><button type="button" class="vbturn" data-turn="-1" aria-label="The sentence before">‹</button><button type="button" class="vbturn" data-turn="1" aria-label="The next sentence">›</button><p class="vbq" id="vbq" aria-live="polite"></p><span id="vbmsg"></span></div>` +
    `<div class="vbtray" id="vbtray" role="group" aria-label="Your sentence">${vbCols()
      .map((n, k) => `<span class="vbsock k${k}" data-n="${tr(n)}"></span>`)
      .join('')}</div></div>` +
    `<div class="vbcols">${s.cols.map((c, k) => `<div role="group" aria-label="${vbCols()[k]}"${k === vbAt() && s.given ? ' class="given" inert' : ''}>${c.map((x, i) => `<button type="button" class="vbp k${k}${vbRole(k)}" data-k="${k}" data-who="${i}" data-p="${k === 0 ? x.p : i}" data-c="${k}" data-i="${i}" aria-pressed="false"${vbLa()}><b>${vbWord(x.w, x.part)}</b></button>`).join('')}</div>`).join('')}</div></section>${vbAdjust()}${vbGap()}</div>`;
  vbDress();
  vbFit();
  stageEl.querySelector('.vbplay').onclick = e => vbClick(s, e);
  vbAsk(s);
}
const vbBtn = (k, i) => stageEl.querySelector(`.vbcols [data-c="${k}"][data-i="${i}"]`);
function vbAsk(s) {
  const r = (s.now = s.rows[s.deck[0]]);
  s.wait = false;
  s.pick = [-1, -1, -1];
  if (s.given) s.pick[vbAt()] = s.deck[0]; // the verb is the same for everybody: it stands there already
  stageEl.querySelector('.vb').classList.remove('miss');
  stageEl.querySelectorAll('.vbcols .vbp').forEach(b => {
    b.classList.remove('up', 'yes');
    b.setAttribute('aria-pressed', 'false');
  });
  $('#vbq').textContent = r.en;
  vbCount(s);
  $('#vbmsg').innerHTML = '';
  // start with empty places, so a verb that is given doesn't keep the last sentence's shape
  stageEl.querySelectorAll('.vbsock').forEach(el => {
    el.dataset.w = '';
    el.innerHTML = '';
  });
  stageEl.querySelectorAll('.vbturn').forEach(b => (b.disabled = s.deck.length < 2));
  vbTray(s);
}
function vbTray(s) {
  stageEl.querySelectorAll('.vbsock').forEach((el, k) => {
    const i = s.pick[k],
      x = i < 0 ? null : s.cols[k][i],
      w = x ? x.w : '';
    if ((el.dataset.w || '') === w && !!el.firstChild === !!w) return;
    el.dataset.w = w;
    el.innerHTML = w
      ? `<button type="button" class="vbp k${k}${vbRole(k)} in" data-k="${k}" data-who="${i}" data-p="${k === 0 ? x.p : i}" data-back="${k}"${vbLa()}><b>${vbWord(w, x.part)}</b></button>`
      : '';
  });
  vbShapes();
  vbShrink(stageEl.querySelectorAll('.vbtray .vbp b'));
}
function vbClick(s, e) {
  if (!vbLive(s) || s.busy) return;
  if (s.wait) return vbOn(s);
  const turn = e.target.closest('[data-turn]');
  if (turn) return vbTurn(s, Number(turn.dataset.turn));
  const back = e.target.closest('[data-back]'),
    b = e.target.closest('.vbcols [data-c]');
  if (!back && !b) return;
  const k = Number(back ? back.dataset.back : b.dataset.c),
    i = back ? s.pick[k] : Number(b.dataset.i),
    was = s.pick[k];
  if ((!back && s.cols[k][i].gone) || (k === vbAt() && s.given)) return;
  if (was >= 0) {
    vbBtn(k, was).classList.remove('up');
    vbBtn(k, was).setAttribute('aria-pressed', 'false');
  }
  s.pick[k] = was === i ? -1 : i;
  if (s.pick[k] >= 0) {
    vbBtn(k, i).classList.add('up');
    vbBtn(k, i).setAttribute('aria-pressed', 'true');
  }
  vbTray(s);
  if (!s.pick.includes(-1)) return vbCheck(s); // the whole sentence is read then
  if (s.pick[k] >= 0) {
    s.last = s.cols[k][i].w.replace(/[()]/g, '');
    vbSay(s);
  }
}
// another sentence: the one before (-1) or the next one; the words picked so far go back
function vbTurn(s, d) {
  if (s.deck.length < 2) return;
  if (d > 0) s.deck.push(s.deck.shift());
  else s.deck.unshift(s.deck.pop());
  vbAsk(s);
}
// the keys ← →; after a miss → goes on
function vbArrow(k) {
  const s = vb;
  if (!s || !vbLive(s) || s.busy) return false;
  if (s.wait) {
    if (k === 'ArrowRight') vbOn(s);
    return true;
  }
  vbTurn(s, k === 'ArrowRight' ? 1 : -1);
  return true;
}
// the verb's card moves a box (see the top of this file); returns whether record() has already made the sound
function vbRecord(s, form, ok) {
  const c = C.find(x => x.o === 'dact' && x.es === form);
  if (s.given || !c || s.moved.has(form)) return false;
  s.moved.add(form);
  record(c, ok);
  return true;
}
async function vbCheck(s) {
  s.busy = true;
  const at = s.deck[0],
    r = s.rows[at],
    got = s.pick.map((i, k) => s.cols[k][i].w),
    good = got.map((w, k) => w === r.w[k]), // two blocks can have the same word (él está, ella está): either is right
    ok = good.every(Boolean),
    first = !s.tried.has(at),
    left = s.n - s.i;
  s.tried.add(at);
  s.ans++;
  if (s.mix) s.q.ans++;
  if (first && ok) {
    s.right++;
    if (s.mix) s.q.right++;
    r.star = true; // right on the first try: a star beside this person's spot
  }
  const told =
    first && ((ok && left >= VB_EARLY) || !good[vbAt()])
      ? vbRecord(s, r.w[vbAt()] + (r.v && r.v.tail ? ' ' + r.v.tail : ''), ok)
      : false;
  if (!told) beep(ok);
  s.last = vbTalk(r);
  await vbWait(vbCalm.matches ? 60 : 160); // the third word lands first
  if (!vbLive(s)) return;
  if (!ok) return vbMiss(s, r, good);
  s.deck.shift();
  s.i++;
  await vbHome(s, at);
  if (!vbLive(s)) return;
  s.busy = false;
  if (s.deck.length) vbAsk(s);
  else {
    await vbWait(500);
    if (!vbLive(s)) return;
    // the whole verb stands there: a theme can celebrate it (the vault opens, the mosaic is shown whole)
    const th = VB_THEMES[vbTheme()];
    if (th.open) await th.open(s);
    if (!vbLive(s)) return;
    if (!s.mix) return vbEnd(s);
    // Mix: this verb is done; the bar ticks, and the next verb comes on a new board
    s.q.done.push({ v: s.v, rows: s.rows });
    s.q.i = ++s.q.k;
    vbCount(s);
    if (s.q.k >= s.q.n) return vbEnd(s);
    await vbWait(450);
    if (vbLive(s)) vbBoard(s, s.q.verbs[s.q.k]);
  }
}
// wrong: the wrong words turn red in the tray, the right three light up in their columns
function vbMiss(s, r, good) {
  stageEl.querySelector('.vb').classList.add('miss');
  stageEl.querySelectorAll('.vbsock').forEach((el, k) => el.classList.toggle('no', !good[k]));
  r.w.forEach((w, k) => {
    const i = good[k] ? s.pick[k] : s.cols[k].findIndex(x => !x.gone && x.w === w);
    vbBtn(k, i).classList.remove('up');
    vbBtn(k, i).classList.add('yes');
  });
  $('#vbmsg').innerHTML =
    `<button type="button" class="pri" id="vbon" aria-label="It’s ${esc(vbJoin(r.w))}. Go on">Go on</button>`;
  vbSay(s);
  s.deck.push(s.deck.shift());
  s.wait = true;
  s.busy = false;
}
function vbOn(s) {
  stageEl.querySelectorAll('.vbsock').forEach(el => el.classList.remove('no'));
  vbAsk(s);
}
// "Read aloud on a question" in Settings counts here too
const vbSay = s => autoSay !== 'none' && say(s.last);
// right: the three slide together, then the sentence goes to its spot in the safe place
async function vbHome(s, at) {
  const tray = $('#vbtray'),
    ps = [...tray.querySelectorAll('.vbp')],
    li = stageEl.querySelector(`.vbsafe [data-r="${at}"]`),
    fast = vbCalm.matches;
  vbSay(s);
  // two persons can have the same word (sie): the one whose sentence it is leaves, so the rows stay level
  if (s.pick[0] !== at) {
    vbBtn(0, s.pick[0]).classList.remove('up');
    s.pick[0] = at;
  }
  // the pieces take the shape of their sentence, if that is another one
  ps.forEach(p => {
    p.dataset.who = at;
    p.dataset.p = s.rows[at].p;
    p.dataset.done = '';
  });
  vbShapes();
  s.pick.forEach((i, k) => {
    s.cols[k][i].gone = true;
    const b = vbBtn(k, i);
    b.disabled = true;
    b.classList.add('gone');
  });
  $('#vbmsg').innerHTML = '';
  if (!fast && tray.animate) {
    const [a, b, c] = ps.map(p => p.getBoundingClientRect()),
      ease = 'cubic-bezier(0.3, 1.5, 0.5, 1)',
      gap = 5, // the thin gap stays all the way to the safe place (and shrinks to 4 with the trip)
      slide = (p, x) =>
        p.animate([{ transform: 'none' }, { transform: `translateX(${x}px)` }], {
          duration: 230,
          easing: ease,
          fill: 'forwards'
        });
    await vbWait(380); // time to see them change
    if (!vbLive(s)) return;
    tray.classList.add('joined');
    slide(ps[0], b.left - a.right - gap);
    await slide(ps[2], b.right - c.left + gap).finished;
    await vbWait(170);
    if (!vbLive(s)) return;
    const x0 = ps[0].getBoundingClientRect(),
      x1 = ps[2].getBoundingClientRect(),
      t = tray.getBoundingClientRect(),
      to = li.getBoundingClientRect(),
      z = to.width / (x1.right - x0.left);
    tray.classList.add('fly');
    tray.style.transformOrigin = `${x0.left - t.left}px 50%`;
    const mid = r => r.top + r.height / 2;
    await tray.animate(
      [
        { transform: 'none' },
        { transform: `translate(${to.left - x0.left}px, ${mid(to) - mid(t)}px) scale(${z.toFixed(3)})` }
      ],
      { duration: 420, easing: 'cubic-bezier(0.5, 0, 0.2, 1)' }
    ).finished;
    if (!vbLive(s)) return;
    tray.classList.remove('fly', 'joined');
  }
  li.dataset.done = '';
  vbSafe(li);
  vbShapes();
  vbShrink(li.querySelectorAll('.vbp b, .vbtx span'));
  li.classList.add('in');
  if (s.rows[at].star) li.classList.add('star');
  vbCount(s);
  const th = VB_THEMES[vbTheme()];
  if (th.step && $('#vbfx')) th.step(s, $('#vbfx'), s.i);
}
// how many are in the safe place, and how many of them were right on the first try
function vbCount(s) {
  $('#vbn').textContent = `${s.i} of ${s.n}`;
  $('#vbfirst').textContent = s.i ? `★ ${s.right} correct first time` : '';
  if (!s.mix || !$('#pq')) return;
  const q = s.q;
  $('#pq').textContent = Math.min(q.k + 1, q.n);
  $('#pp').textContent = q.ans ? pct(q) + '%' : '–';
  $('#pb').style.width = ((100 * q.k) / q.n).toFixed(1) + '%';
  $('#pb').parentNode.setAttribute('aria-valuenow', q.k);
}
// a finished sentence; a click says it
const vbRow = r =>
  `<button type="button" data-say="${esc(vbTalk(r))}" title="Listen" aria-label="Listen: ${esc(vbJoin(r.w))}${r.star ? ' (correct first time)' : ''}">${vbStrip(r)}</button>`;
// in the safe place of Original: small text instead of the pieces, the ending marked (her wish, 1 Jan 2027: it took too much space)
const vbText = r =>
  `<button type="button" class="vbtx" data-say="${esc(vbTalk(r))}" title="Listen" aria-label="Listen: ${esc(vbJoin(r.w))}${r.star ? ' (correct first time)' : ''}"${vbLa()}>${r.w
    .map((w, k) => `<span class="k${k}${vbRole(k)}">${vbWord(w, k === vbAt() ? r.part : '')}</span>`)
    .join('')}</button>`;
// the finished sentences, the way the theme writes them: one (li), or all of them after a switch of theme
function vbSafe(li) {
  const box = stageEl.querySelector('.vbsafe'),
    how = vbTheme() === 'original' ? vbText : vbRow;
  if (!box || !vb || (!li && box.dataset.how === how.name)) return;
  box.dataset.how = how.name;
  (li ? [li] : box.querySelectorAll('li[data-done]')).forEach(
    x => (x.innerHTML = how(vb.rows[Number(x.dataset.r)]))
  );
}
// Q: whatever was heard last in this game, a word or a sentence (on the end screen too)
function vbKeyQ() {
  if (!vb || !vb.last || !stageEl.querySelector('.vb')) return false;
  say(vb.last);
  return true;
}
// A: the whole sentence of the question that is up
function vbKeyA() {
  if (!vb || !inProg || !vb.now) return false;
  vb.last = vbTalk(vb.now);
  say(vb.last);
  return true;
}
// a click on a finished sentence is read by the page (app/wiring.js); Q repeats that one too
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.vb [data-say]');
  if (b && vb) vb.last = b.dataset.say;
});

// ---------- the end: the whole verb ----------
function vbEnd(s) {
  inProg = null;
  look('vrb');
  // Mix: every verb of the set, each with its sentences
  const sets = s.mix ? s.q.done : [{ v: s.v, rows: s.rows }],
    right = s.mix ? s.q.right : s.right,
    n = sets.reduce((a, x) => a + x.rows.length, 0),
    all = right === n,
    th = VB_THEMES[vbTheme()],
    list = rows =>
      `<ol class="vball">${rows.map(r => `<li class="in${r.star ? ' star' : ''}">${vbRow(r)}<span>${esc(r.en)}</span></li>`).join('')}</ol>`;
  $('#stage').innerHTML =
    `<div class="vb vbdone${vbAt() === 2 ? ' last' : ''}" data-v="${s.cfg.t}">${vbGap()}<div class="vbfin"><h3>${s.mix ? (th.done ? th.done(sets.length) : `Mix, ${pl(sets.length, 'verb')}`) : `<span${vbLa()}>${esc(s.v.name)}</span>, the whole verb`}</h3><p>${all ? 'Every sentence correct first time!' : `<b>${right} of ${n}</b> correct first time`}</p></div>` +
    (s.mix
      ? sets
          .map(
            (x, i) =>
              `<section class="vbmixs">${th.fin ? th.fin(s, i) : ''}<h4 class="vbmixv"${vbLa()}>${esc(x.v.of || x.v.name)}</h4>${list(x.rows)}</section>`
          )
          .join('')
      : list(s.rows)) +
    `</div><div class="btns endb"><button class="pri" id="same">Play again</button><button id="endx">Exit</button></div>`;
  vbDress();
  window.scrollTo({ top: 0, behavior: 'instant' });
  bindEnd(s);
}

// ---------- this game in the list of activities (core/games.js) ----------
game('vrb', {
  tab: 93,
  test: true, // still being tried out: only with Test mode on, switched on in Settings → Games in the header
  show: () => VB_LANGS.includes(sgBase()) && !PHONE.matches,
  name: 'Verbs',
  short: 'Verbs',
  art: '<rect width="64" height="64" fill="#1d1e24"/>' + VB_V,
  icon: '<path d="M4 4.500 12 20 20 4.500" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>',
  tip: 'One verb, everyone who can use it',
  look: 'vrb',
  go: 'vrbGo',
  sizes: [VB_MIX, 4], // Mix: how many verbs (4 at first, her choice); a verb's round has one sentence per person
  topic: t => (['1', '2', '3', '4', 'mix'].includes(t) ? t : '1'),
  keys: [
    ['← →', 'the sentence before, the next one'],
    ['↵', 'go on after a miss'],
    ['Q', 'hear the last one again'],
    ['A', 'hear the sentence']
  ],
  leave: 'Leave this verb?',
  state: () => vb,
  track: 'verbs',
  view: 'verbs',
  play: 'verbs',
  onPick: () => vbFromPick(), // a pick in the Library
  params: (p, a) => {
    p.sub_game = a.t === 'mix' || vbOnlyMix() ? 'mix' : vbD() ? vbVerb(a.t).name : a.t;
  }
});
