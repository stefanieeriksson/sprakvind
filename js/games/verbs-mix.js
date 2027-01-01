// games/verbs-mix.js: Verbs' fifth card, Mix (her design, 18 Dec 2026): a set of 4, 7 or 12 verbs, one after another.
// Which verbs (her design, 1 Jan 2027): from the verb packs you picked in the Library, one or more; nothing picked = every open
// verb pack that has content in the language, and DNA's Action. Locked packs never; other packs in the pick (Café, Adjectives) don't count here. The
// start page shows them as pills (vbFromUpd). Each verb gets a board like a verb's round (games/verbs.js): every person
// (or the ones picked in More options), in order, each sentence with a fresh third word, built from the word packs' Verbs data
// (`vb` on a word, docs/verbs.md, "Growing the content").
//
// Where the third word comes from: the verb's `takes` (verbs.json, list `more`) names what fits; mostly words from open packs,
// now and then a locked one, so the same words don't come back all the time (her call). The rules that put the article (or
// the particle) round a word are here, one language at a time (VB_LANGS).

const VB_PACKS = ['verb', 'verb2', 'verb3']; // the verbs that can follow "can", "want"…
const VB_LEAST = 4; // a pack with fewer verbs than the smallest set is not ready yet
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
const vbHasMix = () => vbMore().length > 0 || Object.keys((vbD() && vbD().packs) || {}).length > 0;

// ---------- which packs ----------
// a pack's verbs: from its own file (languages/<code>/verbs/<pack>.json), else the ones of verbs.json (`more`) that are in it
function vbOfPack(id) {
  const d = vbD(),
    kept = (d.byPack = d.byPack || {});
  if (!kept[id]) {
    const f = (d.packs || {})[id],
      has = f ? null : new Set(C.filter(c => c.o === id).map(c => c.es));
    kept[id] = f ? f.verbs : vbMore().filter(v => has.has(v.of));
  }
  return kept[id];
}
// the verb packs of the language, with content or not
const vbPackIds = () => FAM.filter(f => f.t === 'v' && !f.dna).map(f => f.id);
// DNA's Action counts too (her wish, 1 Jan 2027), as a whole or one group of it (dact:ser): its words are single forms (soy, tengo),
// so its verbs are the ones behind its present-tense words, in the groups
// that are open. A new player has nothing else. Its past and polite forms (era, quería, podría) have boards of their own, in the file
// verbs/dact.json (docs/verbs.md, "DNA's Action, the past and polite forms")
const vbDnaId = id => FAM.some(f => f.id === tPack(id) && f.t === 'v' && f.dna);
const vbDnaIds = () => FAM.filter(f => vbDnaId(f.id)).map(f => f.id);
function vbOfDna(id) {
  const d = vbD(),
    cards = C.filter(c => c.o === tPack(id)),
    words = new Set(cards.map(c => c.es)),
    own = ((d.packs || {})[tPack(id)] || {}).verbs || [];
  // form → its verb. Two verbs can share a form (creo: creer, crear): the one with more of its forms in Action is meant
  if (!d.byForm) {
    d.byForm = {};
    const n = v => new Set(v.forms.filter(w => words.has(w))).size;
    // (not the ones with a loose part: steht is stehen, not stehe … auf)
    for (const v of [...vbPackIds().flatMap(vbOfPack), ...vbMore()].filter(v => !v.tail))
      for (const w of new Set(v.forms))
        if (words.has(w) && (!d.byForm[w] || n(v) > n(d.byForm[w]))) d.byForm[w] = v;
    // the words with a board of their own: the past, the polite ones, hat gemacht (the form and its loose part)
    for (const v of own) for (const w of v.forms) d.byForm[w + (v.tail ? ' ' + v.tail : '')] = v;
  }
  const open = cardOpen(),
    part = partOf(id);
  return [
    ...new Set(
      cards
        .filter(c => open(c) && (!part || c.grp === part.id))
        .map(c => d.byForm[c.es])
        .filter(Boolean)
    )
  ];
}
const vbOfPick = id => (vbDnaId(id) ? vbOfDna(id) : vbOfPack(id));
// what you play with: {open: the packs there are, mine: the picked ones, use: the ones that count, bare: picked, but there is
// nothing to play in them, picked: something is picked}
function vbFrom() {
  const dna = vbDnaIds(),
    ready = id => vbOfPick(id).length >= (vbDnaId(id) ? 1 : VB_LEAST),
    open = [...dna, ...vbPackIds()].filter(id => packOpen(id) && ready(id)),
    picked = tIds(sharedT()),
    kinds = picked.filter(id => vbDnaId(id) || vbPackIds().includes(id)),
    mine = kinds.filter(id => packOpen(id) && ready(id));
  return {
    open,
    mine,
    use: mine.length ? mine : open,
    bare: kinds.filter(id => !ready(id)),
    picked: picked.length > 0
  };
}
// the pills on the start page (the same as in the other games: packPills, core/sets.js), and whether you can start
const vbFromBox = () => `<section class="vbfrom" id="vbfrom" aria-label="Verb packs"></section>`;
function vbFromUpd(mix = true) {
  const el = $('#vbfrom');
  if (!el) return;
  const f = vbFrom(),
    on = f.mine.length > 0,
    n = vbPool().length;
  el.hidden = !mix;
  el.innerHTML = !f.open.length
    ? '<h4>No verb packs yet</h4><p>You need an open verb pack for this. They open as you learn other packs.</p>'
    : `<div><h4>${on ? pl(f.mine.length, f.mine.some(partOf) ? 'pick' : 'verb pack') : 'All your verb packs'}, ${pl(n, 'verb')}</h4><p>${
        !on && f.bare.length
          ? `Nothing to play in ${esc(f.bare.map(oName).join(', '))}, so you play with all of these.`
          : !on && f.picked
            ? 'Your pick in the Library has no verb packs, so you play with all of these.'
            : f.use.length > 1 || on
              ? 'You play with all of these. Click one to take it out.'
              : 'More packs open as you learn.'
      }</p>${on ? '<button type="button" id="vball">Use everything</button>' : ''}</div><ul class="pkpills">${
        on || f.open.length > 1
          ? f.use.map(id => packPill(id, oName(id), 'vbout')).join('')
          : `<li><span class="pkall ${status(f.open[0])}">${esc(oName(f.open[0]))}</span></li>`
      }</ul>`;
  const all = $('#vball');
  if (all)
    all.onclick = () => {
      shareT('');
      paintMini();
      vbFromPick();
    };
  if ($('#sgo')) $('#sgo').disabled = mix && !f.open.length;
}
// × on a pill. With everything in play, the pick becomes all the others (her wish, 1 Jan 2027: every pill can be taken out)
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-vbout]');
  if (!b) return;
  const f = vbFrom(),
    other = tIds(sharedT()).filter(id => !f.mine.includes(id) && !f.bare.includes(id)); // what the other games have in the pick
  shareT([...other, ...f.use.filter(id => id !== b.dataset.vbout)].join('+'));
  paintMini();
  vbFromPick();
});
// another pick, in the Library or on a pill: the start page follows
function vbFromPick() {
  if (mode === 'vrb' && !inProg && setCfg && setCfg.m === 'vrb' && $('#vbfrom')) {
    vbExample = null;
    setCfg.upd(setCfg.cfg);
  }
}
// the sentence on the start page: a short one from a verb you can get, kept until the pick changes
let vbExample = null;
function vbMixEx() {
  if (!vbExample || vbExample.l !== sgBase()) {
    const len = r => r.w.join('').length;
    vbExample = {
      l: sgBase(),
      x:
        vbMixVerbs(5)
          .flatMap(vbMixRows)
          .sort((a, b) => len(a) - len(b))[0] || null
    };
  }
  return vbExample.x;
}

// ---------- the third word ----------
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
const vbBare = w => String(w).replace(/^(an?|ett|en)\s+/i, ''); // the English pack writes its nouns with a / en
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
  if (L === 'en') {
    // the English pack: a cup, en kopp; a coffee without its article: coffee, kaffe
    const w = vb.mass ? vbBare(c.es) : c.es;
    return [w, w === c.es ? en : vbBare(en)];
  }
  if (L === 'fr') {
    if (def) return [c.es, english];
    const el = /^l’/.test(c.es), // l’eau
      w = bare.replace(/^l’/, '');
    if (plural) return ['des ' + w, english];
    if (vb.mass) return [el ? 'de ' + c.es : (c.g === 'f' ? 'de la ' : 'du ') + w, english]; // je bois du café
    return [(c.g === 'f' ? 'une ' : 'un ') + w, english];
  }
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
    my = !!(c.vb || {}).my;
  if (L === 'en') {
    const sv = vbEnOf(c.en);
    return my ? ['my ' + vbBare(c.es), (/^ett\s/.test(sv) ? 'mitt ' : 'min ') + vbBare(sv)] : [c.es, sv];
  }
  const [art, bare] = vbArt(c.es),
    en = (my ? 'my ' : 'the ') + vbEnOf(c.en),
    dat = v.case === 'dat';
  if (L === 'ja') return [c.es + (v.p || ''), en];
  if (L === 'sv') return [my ? (c.g === 'n' ? 'mitt ' : 'min ') + bare : c.def || c.es, en];
  if (L === 'fr') {
    if (!my) return [c.es.replace(/^le\/la /, 'le '), en];
    const mon = c.g !== 'f' || /^[aeiouhéèê]/i.test(bare); // mon amie, for the sound
    return [(/^les$/.test(art) ? 'mes ' : mon ? 'mon ' : 'ma ') + bare.replace(/^l’/, ''), en];
  }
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
  if (L === 'en') return null; // Swedish needs trött or trötta, and the English pack doesn't have those forms
  if (!fm) return [c.es, en];
  if (L === 'sv') return [(many ? fm[2] : fm[0]) || c.es, en];
  return [fm[(many ? 2 : 0) + (fem ? 1 : 0)] || c.es, en];
}
// the English verb for a person: am / are / is for "be", the he/she form, or the base
// (one form: the same for everybody; three: I, you / we / they, he / she, as in was, were, was). "be quiet" is "am quiet" too.
// The English pack has Swedish here: the last one is the present tense, for everybody
const vbEnVerb = (v, per) => {
  const e = v.en;
  if (uiSv()) return e[e.length - 1].replace(/^(är skyldig)\b/, per.g === 'p' ? '$1a' : '$1');
  if (e.length === 3) return e[per.k];
  if (e.length === 1) return e[0];
  return /^be\b/.test(e[0]) ? e[0].replace(/^be/, ['am', 'are', 'is'][per.k]) : e[per.k === 2 ? 1 : 0];
};
// {my} and {self} in a translation, for a person
const VB_MY = [
  [/^I\b/i, 'my', 'myself'],
  [/^you all/i, 'your', 'yourselves'],
  [/^you/i, 'your', 'yourself'],
  [/^he\b/i, 'his', 'himself'],
  [/^she\b/i, 'her', 'herself'],
  [/^we\b/i, 'our', 'ourselves'],
  [/^they/i, 'their', 'themselves'],
  // the English pack: {self} in Swedish
  [/^jag\b/i, 'min', 'mig'],
  [/^du\b/i, 'din', 'dig'],
  [/^(han|hon|de)\b/i, 'sin', 'sig'],
  [/^vi\b/i, 'vår', 'oss']
];
const vbMine = (en, per) => {
  const m = VB_MY.find(x => x[0].test(per.en)) || VB_MY[2];
  return en.replace(/\{my\}/g, m[1]).replace(/\{self\}/g, m[2]);
};
// the third word for a verb from one word: [word, English], or null when the word doesn't fit it
function vbThird(c, tag, v, per) {
  const vb = c.vb || {},
    L = sgBase();
  if (tag === 'go' || tag === 'at' || tag === 'in')
    return Array.isArray(vb[tag]) ? [vb[tag][0], vb[tag][1]] : null;
  if (tag === 'play' || tag === 'inst') return Array.isArray(vb[tag]) ? [vb[tag][0], vb[tag][1]] : null;
  if (tag === 'act') {
    if (L === 'en')
      return [
        c.es.replace(/^to /, v.of === 'to want' ? 'to ' : ''),
        vbEnOf(c.en)
          .replace(/^att\s+/i, '')
          .replace(/\bsig\b/, '{self}')
      ];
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
// the verbs you can get: every verb of the packs that count, once
function vbPool() {
  const seen = new Set();
  return vbFrom()
    .use.flatMap(vbOfPick)
    .filter(v => !seen.has(v.of + v.forms[0]) && seen.add(v.of + v.forms[0]));
}
// the endings that go with a verb besides the packs' words: its own, and the general ones it takes (times, how often, where…)
const vbEnds2 = v => ({
  own: v.own || [],
  ends: (v.ends || []).flatMap(k => ((vbD().general || {}).ends || {})[k] || [])
});

// Who is in a Mix board (More options on the start page; her design): all the persons, only one, several, or from I up to we.
// They always stand in their order.
// (VB_WHO and vbWho live in games/verbs.js: its dressing needs them as it loads)
function vbWhoIdx() {
  const ps = vbD().persons,
    all = ps.map((_, i) => i),
    we = ps.findIndex(p => /^(we|vi)\b/i.test(p.en)),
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
  const pool = frShuffle(
    vbPool().filter(v => (v.own || []).length > 0 || vbFits(v, () => true).all.length > 0)
  );
  if (!pool.length) return [];
  return Array.from({ length: n }, (_, i) => pool[i % pool.length]);
}
// French: je is j’ before a vowel and a silent h (j’habite, but je hurle)
const vbElide = (w, form) =>
  w === 'je' &&
  /^[aeiouhœæ]/i.test(form.normalize('NFD')) &&
  !/^(hach|hoch|hurl|hauss|heurt|harc|hai|haï|hant|hiss)/i.test(form)
    ? 'j’'
    : w;
// one verb's board: a sentence for every person picked, in their order, each with its own third word:
// {who: the row, p: the person, w: the three words, en, part: the verb with | between stem and ending, v}
function vbMixRows(v) {
  const d = vbD(),
    open = cardOpen(),
    f = vbFits(v, open),
    more = vbEnds2(v),
    used = new Set(), // no ending twice on a board, and no translation twice
    free = t => !used.has(t[0]) && !used.has('=' + t[1]),
    rows = [];
  // the three kinds of endings, mixed: half the time the verb's own, else a general one or a word from the packs
  const from = {
    own: () => frShuffle(more.own).find(free),
    ends: () => frShuffle(more.ends).find(free)
  };
  for (const p of vbWhoIdx()) {
    let third = null;
    const r = Math.random(),
      kinds = !more.own.length
        ? []
        : r < 0.5
          ? ['own', 'pack', 'ends']
          : r < 0.75
            ? ['ends', 'pack', 'own']
            : ['pack', 'ends', 'own'];
    for (const k of kinds) {
      if (k === 'pack' && f.all.length) break; // from the packs, below
      third = from[k] && from[k]();
      if (third) break;
    }
    for (let tries = 0; tries < 40 && !third; tries++) {
      // mostly words from open packs; a locked one now and then, or when the open ones run out (her call)
      const from = f.mine.length && Math.random() < 0.85 ? f.mine : f.all;
      if (!from.length) break;
      const [tag, c] = from[Math.floor(Math.random() * from.length)],
        t = vbThird(c, tag, v, d.persons[p]);
      if (t && free(t)) third = t;
    }
    if (!third && more.own.length) third = from.own() || from.ends(); // the packs had nothing new
    if (!third) continue;
    used.add(third[0]).add('=' + third[1]);
    const per = d.persons[p],
      one = v.forms.length === 1, // Swedish and Japanese: one form for everybody (not for jag tvättar mig)
      last = v.tail ? `${third[0]} ${v.tail}` : third[0], // German: ich rufe meine Mutter an
      form = one ? v.forms[0] : v.forms[p],
      part = (v.parts || [])[one ? 0 : p] || '';
    if (!form) continue;
    rows.push({
      who: rows.length,
      p,
      v,
      part: part.includes('|') ? part : '',
      w: vbAt() === 2 ? [per.w, last, form] : [vbElide(per.w, form), form, last],
      en: vbMine(`${per.en} ${vbEnVerb(third[2] ? { en: third[2] } : v, per)} ${third[1]}`, per)
    });
  }
  return rows;
}
