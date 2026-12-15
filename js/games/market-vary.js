// games/market-vary.js: the hand-written goods orders, with another colour or number each time they come up.
//
// Her idea (15 Dec 2026): an order for two red caps can be for any colour the cap comes in, and for another number. The
// language files need no marks: the order's own phrase for the thing is built with the generator's grammar (article,
// gender, plural, colour agreement: games/market-orders.js) and changed only where it stands in the text word for word.
//  - Colour: any the thing comes in.
//  - Number: 2 to 6 change places, so the verbs and pronouns around them stay right; 1 is never changed. Things that
//    come in pairs (boots, gloves) stay even. Not in Japanese: its counters change with the thing and the number.
//  - Left as written: the colours when the rest of the order names a colour ("not the red one"), the numbers when the
//    rest has a number or something that depends on one ("one each for the twins"), and anything the tables can't make.
//  - The translation changes along with it, or nothing does.
//  - "keep": 1 on an order in the language file: always exactly as written.

// big and small, in the generator's forms: es/fr [m sg, f sg, m pl, f pl]; de [stem]; sv [en-word, ett-word, plural]
const VARY_SIZE = {
  es: {
    big: ['grande', 'grande', 'grandes', 'grandes'],
    small: ['pequeño', 'pequeña', 'pequeños', 'pequeñas']
  },
  fr: { big: ['grand', 'grande', 'grands', 'grandes'], small: ['petit', 'petite', 'petits', 'petites'] },
  de: { big: 'groß', small: 'klein' },
  sv: { big: ['stor', 'stort', 'stora'], small: ['liten', 'litet', 'små'] },
  en: { big: 'big', small: 'small' }
};
// Japanese colours as they stand before a thing (nothing agrees), by the language file's colour keys
const VARY_JA = {
  aka: 'あかい',
  ao: 'あおい',
  shiro: 'しろい',
  kuro: 'くろい',
  kiiro: 'きいろい',
  chairo: 'ちゃいろい',
  midori: 'みどりの',
  pinku: 'ピンクの',
  murasaki: 'むらさきの',
  gure: 'グレーの',
  orenji: 'オレンジの'
};
// words in the rest of a translation that can depend on the number asked for (English; Swedish for the English pack)
const VARY_TIED =
  /\b(one|both|twins?|triplets|couple|pairs?|each|either|every|double|half|dozen|single|another|spare|enough|båda|bägge|tvilling\w*|trilling\w*|par|paret|var|vardera|varje|varsin|varsitt|varsina|dubbel\w*|halv\w*|dussin)\b/i;
// things that come in pairs, by picture
const VARY_PAIRS = '🧦 👟 👞 👠 🩰 👢 👡 🩴 🧤 🛼 ⛸ 🥊 🎿 🥢'.split(' ');

const varyLang = () => (LANG.script === 'kana' ? 'ja' : GEN_COL[LANG.code] ? LANG.code : null);
const varyRx = (ws, flags) =>
  new RegExp(
    `(?<![\\p{L}\\p{N}])(?:${ws
      .slice()
      .sort((a, b) => b.length - a.length)
      .map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('|')})(?![\\p{L}\\p{N}])`,
    flags || 'giu'
  );
// where a phrase stands in a text: [start, end] when it is there exactly once, else null
function varyAt(L, text, phrase) {
  if (L === 'ja') {
    const i = text.indexOf(phrase);
    return i < 0 || text.indexOf(phrase, i + 1) >= 0 ? null : [i, i + phrase.length];
  }
  const ms = [...text.matchAll(varyRx([phrase]))];
  return ms.length === 1 ? [ms[0].index, ms[0].index + ms[0][0].length] : null;
}
// a text with its edits [start, end, new] put in; a capital stays a capital
const varyPut = (text, edits) =>
  edits
    .slice()
    .sort((a, b) => b[0] - a[0])
    .reduce(
      (s, [a, b, w]) => s.slice(0, a) + (/^\p{Lu}/u.test(text.slice(a, b)) ? genCap(w) : w) + s.slice(b),
      text
    );
// the ways a thing can stand in an order, with its number, colour and size; the same list position is the same wording
function varyNPs(L, l, q, col) {
  if (L === 'ja') return col && VARY_JA[col] ? [`${VARY_JA[col]} ${l.c.es}`] : [];
  const N = genNoun(l.c, L);
  if (!N || (q > 1 && !N.pl) || (col && !GEN_COL[L][col])) return [];
  // English: "a red cap" and "one red cap"
  const one = p => (L === 'en' && q === 1 ? [p, p.replace(/^an? /, 'one ')] : [p]);
  if (!l.size) return one(genNP(L, l.c, q, col));
  const Z = VARY_SIZE[L][l.size],
    F = col ? GEN_COL[L][col] : null;
  if (L === 'es' || L === 'fr') {
    const i = (q > 1 ? 2 : 0) + (N.g === 'f' ? 1 : 0),
      n = q > 1 ? N.pl : N.n,
      a = q > 1 ? genNum(q) : genNP(L, l.c, 1).split(' ')[0];
    if (L === 'fr') return [`${a} ${Z[i]} ${n}${F ? ' ' + F[i] : ''}`];
    return F
      ? [
          `${a} ${n} ${F[i]} ${Z[i]}`,
          `${a} ${n} ${Z[i]} y ${F[i]}`,
          `${a} ${n} ${F[i]} y ${Z[i]}`,
          `${a} ${n} ${Z[i]} ${F[i]}`
        ]
      : [`${a} ${n} ${Z[i]}`];
  }
  // de, sv, en: size, colour, thing
  const np = genNP(L, l.c, q, col),
    [a, ...rest] = np.split(' ');
  const end = L === 'de' ? (q > 1 ? 'e' : { m: 'en', f: 'e', n: 'es' }[N.g]) : '',
    z = L === 'sv' ? Z[q > 1 ? 2 : N.art === 'ett' ? 1 : 0] : Z + end;
  return one(`${L === 'en' && q === 1 ? 'a' : a} ${z} ${rest.join(' ')}`);
}
// the edit that gives a translation another colour, or null: the colour word must be there once
function varyColEdit(L, en, l, k) {
  if (L !== 'en') {
    const from = (COLS[l.col] || {}).en,
      to = (COLS[k] || {}).en,
      at = from && to && varyAt('', en, from);
    if (!at) return null;
    // a / an in front of it
    const an = en.slice(0, at[0]).match(/(?<!\p{L})(an?) $/iu);
    return an
      ? [at[0] - an[0].length, at[1], `a${/^[aeiou]/i.test(to) ? 'n' : ''} ${to}`]
      : [at[0], at[1], to];
  }
  // the English pack's Swedish translation: the same form (en, ett, plural) of the new colour
  const a = GEN_SVCOL[l.col],
    b = GEN_SVCOL[k],
    ms = a && b ? [...en.matchAll(varyRx([...new Set(a)]))] : [];
  if (ms.length !== 1) return null;
  const m = ms[0],
    art = en.slice(0, m.index).match(/(?<!\p{L})(en|ett)(?: \p{L}+)? $/iu),
    i = l.q > 1 ? 2 : art ? (art[1].toLowerCase() === 'ett' ? 1 : 0) : -1;
  return i >= 0 && a[i] === m[0].toLowerCase() ? [m.index, m.index + m[0].length, b[i]] : null;
}
// a picked order ({o, lines}) with its colours and numbers drawn again; itself when nothing can change
function mkVary(x) {
  const L = varyLang();
  if (!L || x.o.keep || !x.o.en) return x;
  const t = x.o.t,
    en = x.o.en,
    nums = L === 'en' ? GEN_NUM_SV : GEN_NUM_EN,
    // each line's phrase in the order: [start, end], and which wording it is
    at = x.lines.map(l => {
      const ps = varyNPs(L, l, l.q, l.col);
      for (let i = 0; i < ps.length; i++) {
        const p = varyAt(L, t, ps[i]);
        if (p) return { p, i };
      }
      return null;
    }),
    blank = (s, ps) =>
      varyPut(
        s,
        ps.map(([a, b]) => [a, b, ' · '])
      ),
    rest = blank(
      t,
      at.filter(Boolean).map(a => a.p)
    );
  // the rest of the translation: without the colours and numbers of the order's own lines
  const own = (ws, n) => {
    const ms = [...en.matchAll(varyRx(ws))];
    return ms.length === n; // as many as the lines have: none of them belongs to the rest
  };
  const colWords = Object.keys(COLS).flatMap(k =>
      L === 'ja' ? [VARY_JA[k]].filter(Boolean) : [].concat(GEN_COL[L][k] || [])
    ),
    colEn =
      L === 'en'
        ? Object.values(GEN_SVCOL).flat()
        : Object.values(COLS)
            .map(c => c.en)
            .filter(Boolean),
    colRest = L === 'ja' ? colWords.some(w => rest.includes(w)) : varyRx(colWords).test(rest),
    colFree = !colRest && own([...new Set(colEn)], x.lines.filter(l => l.col).length),
    numFree =
      L !== 'ja' &&
      !/\d/.test(t + en) &&
      !varyRx(C.filter(c => c.o === 'num' && +c.en > 1).map(c => c.es)).test(rest) &&
      own(
        nums.slice(2).concat(L === 'en' ? ['sju', 'åtta', 'nio', 'tio'] : ['seven', 'eight', 'nine', 'ten']),
        x.lines.filter(l => l.q > 1).length
      ) &&
      !VARY_TIED.test(en);
  const te = [],
    ee = [];
  const lines = x.lines.map((l, i) => {
    const a = at[i];
    if (!a) return l;
    let { q, col } = l,
      ce = null,
      ne = null;
    if (col && colFree) {
      const ks = (l.c.col || []).filter(k => COLS[k] && varyNPs(L, l, l.q, k).length),
        k = ks[Math.floor(Math.random() * ks.length)];
      ce = k && k !== col ? varyColEdit(L, en, l, k) : null;
      if (ce) col = k;
    }
    if (q > 1 && q <= MK_MAX && numFree) {
      const n = genPick(GEN_Q.filter(([v]) => v > 1 && (v % 2 === 0 || !VARY_PAIRS.includes(emo(l.c.e))))),
        p = n !== q ? varyAt('', en, nums[q]) : null;
      if (p) {
        ne = [...p, nums[n]];
        q = n;
      }
    }
    if (!ce && !ne) return l;
    te.push([...a.p, varyNPs(L, l, q, col)[a.i]]);
    if (ce) ee.push(ce);
    if (ne) ee.push(ne);
    return { ...l, q, col };
  });
  return te.length ? { o: { ...x.o, t: varyPut(t, te), en: varyPut(en, ee) }, lines } : x;
}
