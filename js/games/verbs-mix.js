// games/verbs-mix.js: Verbs' fifth card, Mix (her design, 18 Dec 2026): a set of 4, 7 or 12 verbs, at random from the Verbs packs
// you have open (from the Library), one after another. Each verb gets a board like a verb's round (games/verbs.js): every person
// (or the ones picked in More options), in order, each sentence with a fresh third word, built from the word packs' Verbs data
// (`vb` on a word, docs/verbs.md, "Growing the content").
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
// an adjective after "be", in the person's form (cansado, cansada, cansados; trött, trötta): vb.fm in the pack, by rule
function vbAdj(c, tag, per) {
  const fm = Array.isArray((c.vb || {}).fm) ? c.vb.fm : null,
    L = sgBase(),
    many = per.g === 'p',
    fem = per.g === 'f' || (per.g !== 'm' && Math.random() < 0.5), // I, you, we…: either, at random (as a verb's round does)
    en = ((c.vb || {}).en2 || {})[tag] || vbEnOf(c.en);
  if (!fm) return [c.es, en];
  if (L === 'sv') return [(many ? fm[2] : fm[0]) || c.es, en];
  return [fm[(many ? 2 : 0) + (fem ? 1 : 0)] || c.es, en];
}
// the English verb for a person: am / are / is for "be", the he/she form, or the base
const vbEnVerb = (v, per) =>
  v.en[0] === 'be' ? ['am', 'are', 'is'][per.k] || v.en[0] : v.en[per.k === 2 ? 1 : 0];
// the third word for a verb from one word: [word, English], or null when the word doesn't fit it
function vbThird(c, tag, v, per) {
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
  if (tag === 'state' || tag === 'trait') return per ? vbAdj(c, tag, per) : null;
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

// Who is in a Mix board (More options on the start page; her design): all the persons, only one, several, or from I up to we.
// They always stand in their order.
const VB_WHO = [
  ['all', 'All'],
  ['sg', 'Singular'],
  ['pl', 'Plural'],
  ['we', 'Up to we']
];
const vbWho = () => (VB_WHO.find(x => x[0] === vbStore().who) || VB_WHO[0])[0];
function vbWhoIdx() {
  const ps = vbD().persons,
    all = ps.map((_, i) => i),
    we = ps.findIndex(p => /^we\b/i.test(p.en)),
    pick = {
      sg: all.filter(i => ps[i].g !== 'p'),
      pl: all.filter(i => ps[i].g === 'p'),
      we: we >= 0 ? all.filter(i => i <= we) : all
    }[vbWho()];
  return pick && pick.length ? pick : all;
}
// the verbs of a set: n different ones at random from your Library (some again when there are fewer)
function vbMixVerbs(n) {
  // only verbs that have third words: no empty boards (her rule)
  const pool = frShuffle(vbPool().filter(v => vbFits(v, () => true).all.length > 0));
  if (!pool.length) return [];
  return Array.from({ length: n }, (_, i) => pool[i % pool.length]);
}
// one verb's board: a sentence for every person picked, in their order, each with its own third word:
// {who: the row, p: the person, w: the three words, en, part: the verb with | between stem and ending, v}
function vbMixRows(v) {
  const d = vbD(),
    open = cardOpen(),
    f = vbFits(v, open),
    used = new Set(),
    rows = [];
  for (const p of vbWhoIdx()) {
    let third = null;
    for (let tries = 0; tries < 40 && !third; tries++) {
      // mostly words from open packs; a locked one now and then, or when the open ones run out (her call)
      const from = f.mine.length && Math.random() < 0.85 ? f.mine : f.all;
      if (!from.length) break;
      const [tag, c] = from[Math.floor(Math.random() * from.length)],
        t = vbThird(c, tag, v, d.persons[p]);
      if (t && !used.has(t[0])) third = t;
    }
    if (!third) continue;
    used.add(third[0]);
    const per = d.persons[p],
      one = d.given || v.forms.length === 1, // Swedish and Japanese: one form for everybody
      form = one ? v.forms[0] : v.forms[p],
      part = (v.parts || [])[one ? 0 : p] || '';
    if (!form) continue;
    rows.push({
      who: rows.length,
      p,
      v,
      part: part.includes('|') ? part : '',
      snap: VB_SNAP[Math.floor(Math.random() * VB_SNAP.length)],
      w: vbAt() === 2 ? [per.w, third[0], form] : [per.w, form, third[0]],
      en: `${per.en} ${vbEnVerb(v, per)} ${third[1]}`
    });
  }
  return rows;
}
