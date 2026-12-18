// games/verbs-mix.js: Verbs' fifth card, Mix (her design, 18 Dec 2026): every question is a random verb from the Verbs packs you
// have open (from the Library), a random person and a fresh third word, built from the word packs' Verbs data (`vb` on a word,
// docs/verbs.md, "Growing the content"). 4, 7 or 12 questions. The rest of the round is the same as a verb's (games/verbs.js).
//
// Where the third word comes from: the verb's `takes` (verbs.json, list `more`) names what fits; mostly words from open packs,
// now and then a locked one, so the same words don't come back all the time (her call). The rules that put the article (or
// the particle) round a word are here, one language at a time: Spanish, German, Swedish and Japanese (VB_LANGS).

const VB_PACKS = ['verb', 'verb2', 'verb3']; // where a verb has to be open
const VB_NOUN = ['food', 'drink', 'thing', 'wear', 'read', 'open', 'animal', 'vehicle'];
// German nouns that take -n or -en after den / einen / dem (the -e ones get it by rule)
const VB_WEAK = {
  Nachbar: 'Nachbarn',
  Herr: 'Herrn',
  Mensch: 'Menschen',
  Student: 'Studenten',
  Polizist: 'Polizisten',
  Tourist: 'Touristen',
  Patient: 'Patienten',
  Präsident: 'Präsidenten',
  Elefant: 'Elefanten',
  Bär: 'Bären'
};

const vbMore = () => (vbD() && Array.isArray(vbD().more) ? vbD().more : []);
const vbHasMix = () => vbMore().length > 0;
// a word without its article, and the article
const vbArt = es => {
  const m = String(es).match(/^(el|la|los|las|der|die|das|en|ett)\s+(.+)$/i);
  return m ? [m[1].toLowerCase(), m[2]] : ['', String(es)];
};
// the English, short: no brackets, the first meaning only
const vbEnOf = en =>
  String(en || '')
    .replace(/\s*\([^)]*\)/g, '')
    .split(/[,;/]/)[0]
    .trim();
const vbA = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
const vbWeak = (w, g) => (g !== 'm' ? w : VB_WEAK[w] || (/[^e]e$/.test(w) ? w + 'n' : w));

// a noun as the third word: [word, English]. def: with the definite article (take the bus)
function vbNoun(c, v, def) {
  const L = sgBase(),
    vb = c.vb || {},
    [art, bare] = vbArt(c.es),
    en = vbEnOf(c.en),
    plural = /^(los|las)$/.test(art) || (L === 'de' && art === 'die' && c.g === 'pl'),
    dat = v.case === 'dat';
  const english = vb.mass || plural ? en : def ? 'the ' + en : vbA(en);
  if (L === 'ja') return [c.es + (v.p || ''), english];
  if (L === 'sv') return [vb.mass ? bare : def ? c.def || c.es : c.es, english];
  if (L === 'es') {
    if (vb.mass || plural) return [bare, english];
    if (def) return [c.es, english];
    return [(c.g === 'f' && art !== 'el' ? 'una ' : 'un ') + bare, english];
  }
  if (L === 'de') {
    if (vb.mass || plural) return [bare, english];
    const g = c.g,
      w = vbWeak(bare, g),
      a = def
        ? dat
          ? { m: 'dem', f: 'der', n: 'dem' }
          : { m: 'den', f: 'die', n: 'das' }
        : dat
          ? { m: 'einem', f: 'einer', n: 'einem' }
          : { m: 'einen', f: 'eine', n: 'ein' };
    return [(a[g] || a.n) + ' ' + w, english];
  }
  return [c.es, english];
}
// a person as the third word: family words with "my" (vb.my), the others with "the"
function vbPerson(c, v) {
  const L = sgBase(),
    my = !!(c.vb || {}).my,
    [art, bare] = vbArt(c.es),
    en = (my ? 'my ' : 'the ') + vbEnOf(c.en),
    dat = v.case === 'dat';
  if (L === 'ja') return [c.es + (v.p || ''), en];
  if (L === 'sv') return [my ? (c.g === 'n' ? 'mitt ' : 'min ') + bare : c.def || c.es, en];
  if (L === 'es') {
    // a person after the verb takes "a" (llamo a mi madre); a + el = al
    if (my) return [`a ${/^l[ao]s$/.test(art) ? 'mis' : 'mi'} ${bare}`, en];
    return [art === 'el' ? 'al ' + bare : 'a ' + c.es, en];
  }
  if (L === 'de') {
    const g = c.g,
      w = vbWeak(bare, g),
      a = my
        ? dat
          ? { m: 'meinem', f: 'meiner', n: 'meinem' }
          : { m: 'meinen', f: 'meine', n: 'mein' }
        : dat
          ? { m: 'dem', f: 'der', n: 'dem' }
          : { m: 'den', f: 'die', n: 'das' };
    return [(a[g] || a.n) + ' ' + w, en];
  }
  return [c.es, en];
}
// the third word for a verb from one word: [word, English], or null when the word doesn't fit it
function vbThird(c, tag, v) {
  const vb = c.vb || {},
    L = sgBase();
  if (tag === 'go' || tag === 'at' || tag === 'in')
    return Array.isArray(vb[tag]) ? [vb[tag][0], vb[tag][1]] : null;
  if (tag === 'play' || tag === 'inst') return Array.isArray(vb[tag]) ? [vb[tag][0], vb[tag][1]] : null;
  if (tag === 'act') {
    const en = vbEnOf(c.en).replace(/^to\s+/i, '');
    return [L === 'ja' ? c.es + 'こと' + (v.p || '') : c.es, (v.en[0] === 'want' ? 'to ' : '') + en];
  }
  if (tag === 'time') {
    const en = vbEnOf(c.en);
    return [c.es, /^(mon|tues|wednes|thurs|fri|satur|sun)day$/i.test(en) ? 'on ' + en : en]; // come on Thursday
  }
  if (tag === 'person') return vbPerson(c, v);
  if (VB_NOUN.includes(tag)) return vbNoun(c, v, tag === 'vehicle' && v.en[0] === 'take');
  return null;
}
// the words that can follow this verb, by what it takes: [[tag, card]…]; open ones and all of them
function vbFits(v, open) {
  const all = [],
    mine = [];
  for (const c of C) {
    const t = (c.vb && c.vb.t) || [];
    for (const tag of v.takes || []) {
      const ok = ['go', 'at', 'in'].includes(tag) ? Array.isArray(c.vb && c.vb[tag]) : t.includes(tag);
      if (!ok) continue;
      if (tag === 'act' && !VB_PACKS.includes(c.o)) continue;
      all.push([tag, c]);
      if (open(c)) mine.push([tag, c]);
    }
  }
  return { all, mine };
}
// the verbs you can get: the ones whose card in the Verbs packs is open; all of them when too few are
function vbPool() {
  const open = cardOpen(),
    ok = new Set(C.filter(c => VB_PACKS.includes(c.o) && open(c)).map(c => c.es)),
    mine = vbMore().filter(v => ok.has(v.of));
  return mine.length >= 3 ? mine : vbMore();
}

// n questions: {who: the row, p: the person, w: the three words, en, part: the verb with | between stem and ending, v}
function vbMixRows(n) {
  const d = vbD(),
    open = cardOpen(),
    verbs = frShuffle(vbPool().slice()),
    used = new Set(),
    rows = [];
  for (let tries = 0; rows.length < n && tries < n * 30; tries++) {
    const v = verbs[tries % verbs.length],
      f = vbFits(v, open),
      // mostly words from open packs; a locked one now and then, or when the open ones run out (her call)
      from = f.mine.length && Math.random() < 0.85 ? f.mine : f.all;
    if (!from.length) continue;
    const [tag, c] = from[Math.floor(Math.random() * from.length)],
      third = vbThird(c, tag, v);
    if (!third || used.has(third[0])) continue; // the same third word only once a round
    const p = Math.floor(Math.random() * d.persons.length),
      per = d.persons[p],
      one = d.given || v.forms.length === 1, // Swedish and Japanese: one form for everybody
      form = one ? v.forms[0] : v.forms[p],
      part = ((v.parts || [])[one ? 0 : p] || '').includes('|') ? (v.parts || [])[one ? 0 : p] : '';
    if (!form) continue;
    used.add(third[0]);
    rows.push({
      who: rows.length,
      p,
      v,
      part,
      snap: VB_SNAP[Math.floor(Math.random() * VB_SNAP.length)],
      w: vbAt() === 2 ? [per.w, third[0], form] : [per.w, form, third[0]],
      en: `${per.en} ${v.en[per.k === 2 ? 1 : 0]} ${third[1]}`
    });
  }
  return rows;
}
