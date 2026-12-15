// games/market-vary.js: the hand-written orders of the goods shops, with another colour or number each time they come up.
//
// Her idea (15 Dec 2026): "two red apples" in a written order can be any colour the thing comes in, and any number. No
// marks are needed in the language files: the order's own phrase for the thing is found with the generator's grammar
// (genNP in games/market-orders.js: articles, genders, agreement), and swapped only when it stands there word for word.
//  - Colour: any the item offers (and the tables have). Left alone when the rest of the order names a colour too
//    ("not the red one"), or the phrase is written another way ("una estantería grande y negra").
//  - Number: 2–6 swap with each other, so every verb and pronoun around them stays right; 1 is never changed. Left
//    alone when the rest of the order has a number or a word that depends on one ("both", "one each", "a pair").
//    Things that come in pairs (boots, gloves) stay in twos.
//  - Japanese: colours only (the colour word goes in front, nothing agrees); numbers need counters, so they stay.
// The translation changes with it, or nothing does. "keep": 1 on an order means: exactly as written.

// Japanese colour words as they stand before a noun, by the colour keys of the language file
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
// words that tie an order to its number, in the translations (English, and Swedish for the English pack)
const VARY_TIED =
  /\b(one|both|twins?|triplets|couple|pairs?|each|either|every|double|half|dozen|single|other|another|spare|enough|too many|first|second|third|last|båda|bägge|tvillingar\w*|par|var|varje|varsin|varsitt|dubbel\w*|halv\w*|dussin|annan|annat|andra|extra|första|sista|tredje)\b/i;
// things that come in pairs are only ordered in twos (no three boots); by picture
const VARY_PAIRS = '🧦 👟 👞 👠 🩰 👢 👡 🩴 🧤 🛼 ⛸ 🥊 🎿 🥢'.split(' ');
const varyForms = (L, k) =>
  L === 'ja' ? [VARY_JA[k]].filter(Boolean) : [].concat((GEN_COL[L] || {})[k] || []);
const varyEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// where a phrase stands in a text as whole words: [start, end] when it is there exactly once, else null
function varyAt(text, phrase) {
  const ms = [...text.matchAll(new RegExp(`(?<![\\p{L}\\p{N}])${varyEsc(phrase)}(?![\\p{L}\\p{N}])`, 'giu'))];
  return ms.length === 1 ? [ms[0].index, ms[0].index + ms[0][0].length] : null;
}
const varyPut = (text, at, s) =>
  text.slice(0, at[0]) + (/^\p{Lu}/u.test(text.slice(at[0])) ? genCap(s) : s) + text.slice(at[1]);
// swap one word of the translation (its number or colour); null when it isn't there exactly once
function varyWord(en, from, to) {
  if (from === to) return en;
  const at = varyAt(en, from);
  if (!at) return null;
  const out = varyPut(en, at, to);
  return out
    .replace(/\b(a)n? (?=orange\b)/gi, '$1n ')
    .replace(/\b(a)n (?=(red|blue|green|yellow|black|white|grey|brown|pink|purple)\b)/gi, '$1 ');
}
const varyCol = (L, en, l, k) => {
  if (L !== 'en') return varyWord(en, (COLS[l.col] || {}).en, (COLS[k] || {}).en);
  // the Swedish translation: the same form (en / ett / plural) of the new colour
  const a = GEN_SVCOL[l.col],
    b = GEN_SVCOL[k];
  if (!a || !b) return null;
  if (l.q > 1) return varyWord(en, a[2], b[2]);
  for (const i of [0, 1]) {
    const r = varyWord(en, `${['en', 'ett'][i]} ${a[i]}`, `${['en', 'ett'][i]} ${b[i]}`);
    if (r) return r;
  }
  return null;
};
// one order line's phrase in the order's language, or null when the grammar tables can't make it
function varyNP(L, l, q, col) {
  if (L === 'ja') return col && VARY_JA[col] ? `${VARY_JA[col]} ${l.c.es}` : null;
  if (!genNoun(l.c, L) || (q > 1 && !genNoun(l.c, L).pl) || (col && !GEN_COL[L][col])) return null;
  return genNP(L, l.c, q, col);
}
// a picked order ({o, lines}) with its colours and numbers drawn again; the order itself when nothing can change
function mkVary(x) {
  const L = LANG.script === 'kana' ? 'ja' : GEN_COL[LANG.code] ? LANG.code : null;
  if (!L || x.o.keep || !x.o.en) return x;
  let t = x.o.t,
    en = x.o.en;
  const lines = x.lines.map(l => ({ ...l })),
    colours = Object.keys(COLS).flatMap(k => varyForms(L, k)),
    numbers = C.filter(c => c.o === 'num').map(c => c.es);
  for (const l of lines) {
    const np = varyNP(L, l, l.q, l.col),
      at =
        np &&
        (L === 'ja'
          ? t.split(np).length === 2
            ? [t.indexOf(np), t.indexOf(np) + np.length]
            : null
          : varyAt(t, np));
    if (!at) continue;
    const rest = t.slice(0, at[0]) + ' · ' + t.slice(at[1]),
      has = ws =>
        ws.some(w =>
          L === 'ja'
            ? rest.includes(w)
            : new RegExp(`(?<![\\p{L}])${varyEsc(w)}(?![\\p{L}])`, 'iu').test(rest)
        );
    let col = l.col,
      q = l.q,
      e2 = en;
    if (l.col && !has(colours)) {
      const ks = (l.c.col || []).filter(k => varyNP(L, l, l.q, k) && (COLS[k] || {}).en),
        k = ks[Math.floor(Math.random() * ks.length)],
        e3 = k && varyCol(L, e2, l, k);
      if (e3) {
        col = k;
        e2 = e3;
      }
    }
    const num = L === 'en' ? GEN_NUM_SV : GEN_NUM_EN;
    if (L !== 'ja' && l.q > 1 && l.q <= 6 && !has(numbers) && !/\d/.test(rest)) {
      const nAt = varyAt(e2, num[l.q]),
        around = nAt && e2.slice(0, nAt[0]) + ' · ' + e2.slice(nAt[1]),
        n = genPick(GEN_Q.filter(([v]) => v > 1 && (v % 2 === 0 || !VARY_PAIRS.includes(emo(l.c.e)))));
      if (nAt && !VARY_TIED.test(around) && !num.slice(2).some(w => varyAt(around, w))) {
        q = n;
        e2 = varyPut(e2, nAt, num[n]);
      }
    }
    if (col === l.col && q === l.q) continue;
    t = varyPut(t, at, varyNP(L, l, q, col));
    en = e2;
    l.col = col;
    l.q = q;
  }
  return { o: { ...x.o, t, en }, lines };
}
