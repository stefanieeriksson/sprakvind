// core/languages.js: Language files: what one language brings (words, groups, shops, pet and witness lines), turned into cards.
// BUILTIN comes from the languages/<code>/ folders (put together by js/boot.js). buildLang() makes the cards; checkPack() checks a file.

const BUILTIN = window.PAL_LANGS; // filled by js/boot.js from languages/<code>/ (language.json + packs/)
// the product (js/boot.js, products/<id>.json) and its fallback language: Spanish, or the product's first language
const PRODUCT = (window.PAL_PRODUCT && window.PAL_PRODUCT.id) || 'startgrind';
const LANG0 = () => (BUILTIN.es ? 'es' : Object.keys(BUILTIN)[0] || 'es');
// ---------- language files ----------
// Everything language-specific comes from one JSON "language file": its words and groups, articles, letters for typing,
// the speech voice, the market's shops with ready-written orders, and the names of things in that language.
// Built in: the files in languages/ (listed in languages/index.json). More can be loaded from a file (settings drawer).
// Progress (word boxes, best runs, set-up choices) is kept per language; chips and the streak are shared.
const LFMT = 'palabritas-language/1';
// What buildLang() fills in for the active language:
let PACK = null, // the whole language file (pet, witness, shops… are read straight from it)
  LANG = {}, // the language's meta: code, name, speech voices, letters, articles…
  UIX = {}, // names of things in that language (kiosk, garden…), from the file's "ui"
  FAM = [], // the word packs ("families"/groups), in display order: {id, en, es (native name), ic, hue, lv…}
  C = [], // every word as a card: {id, o (pack id), es (the word), en (meaning), t (type), x (example)…}
  EXCL = [], // pairs of words never offered as each other's wrong answers
  EXS = new Set(), // EXCL as "a|b" strings for quick lookups
  COLS = {}, // colours by key, for the Market
  SHOPS = [], // the Market's shops and services
  SIZEW = {}, // clothing sizes, for the Market
  ARTSG = [],
  ARTPL = [],
  ARTRE = /(?!)/,
  CUSTOM = {}; // language files the player loaded, by code
const rxq = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ELID = a => /['’]$/.test(a);
const packOf = k => BUILTIN[k] || CUSTOM[k] || null;
// a built-in language that has not been fetched yet is a stub {meta, stub: true, words: n} (see js/boot.js)
const langReady = k => {
  const p = packOf(k);
  return !!(p && !p.stub);
};
// fetch a built-in language if it is still a stub; resolves when packOf(k) is the whole language
function ensureLang(k) {
  return langReady(k) || !BUILTIN[k] ? Promise.resolve() : window.palLoadLang(k);
}
const langKeys = () => Object.keys(BUILTIN).concat(Object.keys(CUSTOM));
const langName = k => {
  const p = packOf(k);
  return p ? p.meta.native || p.meta.name : k;
};
function buildLang(p) {
  PACK = p;
  LANG = Object.assign(
    {
      fold: {},
      letters: [],
      genders: {},
      articles: { sg: [], pl: [] },
      diacritics: 'accents',
      f1Label: '1st person',
      defLabel: ''
    },
    p.meta
  );
  UIX = Object.assign(
    {
      market: 'Market',
      marketShort: 'Market',
      kiosk: 'The kiosk',
      kioskShort: 'Kiosk',
      priceList: 'Price list',
      bye: 'Thank you!',
      garden: 'Your garden',
      creatures: 'Your creatures',
      great: 'Great!',
      nice: 'Nice!',
      thanks: 'Thanks!'
    },
    p.ui || {}
  );
  FAM = p.groups.map(g => ({
    id: String(g.id),
    lv: /^[ABC][12]$/.test(g.lv || '') ? g.lv : 'A1',
    area: PACK_AREAS.some(a => a[0] === g.area) ? g.area : 'core', // its life area (PACK_AREAS)
    t: g.t,
    en: g.en || g.id,
    es: g.native || g.en || g.id,
    ex: +g.ex || 3,
    ic: g.ic || g.id,
    hue: +g.hue || (String(g.id).length * 47) % 360,
    perk: g.perk || '',
    dna: !!g.dna, // a DNA pack (the small words, docs/dna.md): first in the Library; its groups open one by one
    parts: (Array.isArray(g.parts) ? g.parts : []).filter(x => x && x.id && x.en) // its groups: [{id, en, why, with}]
  }));
  C = [];
  for (const f of FAM)
    (p.words[f.id] || []).forEach((w, i) => {
      const c = {
        id: f.id + (/\d$/.test(f.id) ? '_' : '') + i,
        o: f.id,
        t: (typeof w.t === 'string' && w.t) || f.t,
        es: w.w,
        en: w.en,
        e: w.e || '',
        x: Array.isArray(w.x) ? w.x : ['', ''],
        xa: Array.isArray(w.xa) ? w.xa.filter(a => typeof a === 'string' && a) : [], // other right word orders
        q: Array.isArray(w.q) && w.q.length === 2 && w.q[0] ? w.q : null, // Trains' Question mode: [question, meaning]
        xs: w.xs && typeof w.xs === 'object' && Array.isArray(w.xs.d) ? w.xs : null, // the example's slot (docs/slots.md)
        hk: w.hk || '', // memory hook: optional (the Garden shows it when there is one)
        nt: w.nt || ''
      };
      if (w.grp && f.parts.some(x => x.id === w.grp)) c.grp = w.grp; // its group inside the pack
      if (w.f1) c.yo = w.f1;
      if (w.r) c.r = w.r;
      if (Array.isArray(w.alt)) c.alt = w.alt;
      // the extended field: definition, synonyms… (games/casino-sense.js); called "more" until 18 Dec 2026, still read
      const ext = w.extended || w.more;
      if (ext && typeof ext === 'object') c.more = ext;
      if (Array.isArray(w.wo)) c.wo = w.wo; // hand-picked wrong options (HP; the gull uses them)
      if (w.vb && typeof w.vb === 'object') c.vb = w.vb; // data for Verbs' Mix (games/verbs-mix.js, docs/verbs.md)
      if (c.t === 'n') {
        c.g = w.g || '';
        if (w.plOnly) c.plOnly = 1;
        c.col = Array.isArray(w.col) ? w.col : [];
        c.s = !!w.sell && !!c.e && !c.plOnly;
        if (w.both) c.both = 1; // a shop with two packs (toys & sports) shows it in either half
        c.pl = w.pl || '';
        c.def = w.def || '';
      }
      C.push(c);
    });
  // a word that is both an adjective and an adverb, spelled the same (mostly German: "gut"): tw = which one this card is
  const adjs = new Set(C.filter(c => c.t === 'a').map(c => c.es)),
    advs = new Set(C.filter(c => c.t === 'd').map(c => c.es));
  for (const c of C) if (adjs.has(c.es) && advs.has(c.es)) c.tw = c.t === 'a' ? 'adj' : 'adv';
  EXCL = p.exclude || [];
  EXS = new Set(EXCL.flatMap(([a, b]) => [a + '|' + b, b + '|' + a]));
  COLS = {};
  (p.colours || []).forEach(k => {
    COLS[k.k] = k;
  });
  SHOPS = (p.shops || [])
    .filter(s => s && s.id)
    .map(s => {
      const kind = ['book', 'ticket'].includes(s.kind) ? s.kind : 'items';
      return {
        id: String(s.id),
        es: s.name,
        en: s.en || '',
        f: s.group || '',
        aw: s.aw || ['#7a3b1d', '#fff'],
        orders: s.orders || [],
        more: kind === 'ticket' && Array.isArray(s.more) ? s.more : [],
        kind,
        cat: s.cat === 'service' || kind !== 'items' ? 'service' : 'shop',
        shelf: Array.isArray(s.shelf) ? s.shelf.map(String) : null,
        groups: Array.isArray(s.groups) && s.groups.length > 1 ? s.groups.map(String) : null,
        fix: s.fix && typeof s.fix === 'object' && Array.isArray(s.fix.rooms) ? s.fix : null,
        resto: s.resto && typeof s.resto === 'object' && s.resto.menu ? s.resto : null,
        icon: s.icon || '',
        sz: !!s.sizes,
        countries: Array.isArray(s.countries)
          ? s.countries
              .filter(c => c && c.v && c.w && FLAGS[c.v] && c.v !== (p.meta && p.meta.home))
              .map(c => ({ v: String(c.v), w: String(c.w) }))
          : [],
        venues: s.venues && typeof s.venues === 'object' ? s.venues : {}
      };
    });
  SIZEW = p.sizes && typeof p.sizes === 'object' ? p.sizes : {};
  ARTSG = (LANG.articles && LANG.articles.sg) || [];
  ARTPL = (LANG.articles && LANG.articles.pl) || [];
  const all = [...new Set(ARTSG.concat(ARTPL))];
  ARTRE = all.length
    ? new RegExp('^(' + all.map(a => (ELID(a) ? rxq(a) : rxq(a) + '(?= )')).join('|') + ') ?(.+)$')
    : /(?!)/;
}
// a language file that came from outside: check it before it is used
// Delivery's language part ("delivery", docs/delivery.md): every key, every road, cuisine and shop, pack words, frames
const DV_ROADS = ['mayor', 'sol', 'luna', 'rio', 'real', 'est', 'nueva', 'mar', 'larga'],
  DV_CU = ['it', 'mx', 'cn', 'es', 'us'],
  DV_SHOPS = ['fruta', 'ropa', 'toys', 'ciudad', 'farmacia'];
function checkDelivery(p, E) {
  const d = p.delivery,
    W = new Set(
      Object.values(p.words || {})
        .flat()
        .map(w => w && w.w)
    ),
    bad = m => E.push('delivery: ' + m),
    str = v => typeof v === 'string' && v.length > 0;
  if (!d || typeof d !== 'object') return bad('should be an object (docs/delivery.md).');
  for (const r of DV_ROADS) if (!str((d.streets || {})[r])) bad(`"streets" needs a name for "${r}".`);
  if (!str(d.street) || !d.street.includes('{n}')) bad('"street" is a text with {n} (the name).');
  if (!str(d.restName) || !d.restName.includes('{c}')) bad('"restName" is a text with {c} (the cuisine).');
  if (!(Array.isArray(d.num) && d.num.length === 4 && d.num.slice(1).every(str)))
    bad('"num" is ["", one, two, three].');
  if (typeof d.and !== 'string') bad('"and" is the word between the last two things, e.g. " y ".');
  for (const w of d.words || []) if (!W.has(w)) bad(`"words": “${w}” is not in the packs.`);
  // the forms a frame asks for ({C:<name>}) must exist in every cuisine / shop
  const forms = fs => [
    ...new Set(fs.flatMap(f => [...String((f || [])[0] || '').matchAll(/\{C:([^}]+)\}/g)].map(m => m[1])))
  ];
  const names = (key, ids, fs, items) => {
    const need = forms(fs);
    for (const id of ids) {
      const v = (d[key] || {})[id];
      if (!(
        Array.isArray(v) &&
        v.length === 2 &&
        str(v[1]) &&
        (str(v[0]) || (v[0] && typeof v[0] === 'object'))
      ))
        bad(`"${key}" needs "${id}": [form, English].`);
      else
        for (const n of need)
          if (!(v[0] && typeof v[0] === 'object' && str(v[0][n])))
            bad(`"${key}.${id}" needs the form "${n}" (a frame uses {C:${n}}).`);
      const it = (d[items] || {})[id];
      if (!(Array.isArray(it) && it.length === 4)) bad(`"${items}.${id}" needs 4 things.`);
      else
        it.forEach(x => {
          if (!x || !W.has(x.w)) bad(`"${items}.${id}": “${(x && x.w) || '?'}” is not a word in the packs.`);
          else if (!str(x.s) || !str(x.es) || !(x.p === null || str(x.p)) || !(x.p === null || str(x.ep)))
            bad(`"${items}.${id}": “${x.w}” needs "s", "es", and "p" / "ep" (or "p": null).`);
        });
    }
  };
  const frames = (key, min) => {
    const fs = d[key];
    if (!(Array.isArray(fs) && fs.length >= min)) return (bad(`"${key}" needs at least ${min} frames.`), []);
    fs.forEach((f, i) => {
      const [t, en] = f || [];
      if (!str(t) || !str(en)) return bad(`"${key}" ${i + 1}: [text, English].`);
      for (const k of ['{I}', '{S}', '{N}'])
        if (!t.includes(k)) bad(`"${key}" ${i + 1}: the text needs ${k}.`);
      if (!/\{C(:[^}]+)?\}/.test(t)) bad(`"${key}" ${i + 1}: the text needs {C} (or {C:<form>}).`);
      for (const k of ['{i}', '{c}', '{s}', '{n}'])
        if (!en.includes(k)) bad(`"${key}" ${i + 1}: the English needs ${k}.`);
      if (f[2] !== undefined && f[2] !== 'many') bad(`"${key}" ${i + 1}: the third item can only be "many".`);
    });
    return fs;
  };
  names('cu', DV_CU, frames('frames', 1), 'menu');
  names('shops', DV_SHOPS, frames('cframes', 1), 'goods');
}
// the life areas a word pack belongs to (its "area"; the Library's "Life area" view, ui/sidebar.js), in Library order
const PACK_AREAS = [
  ['food', 'Food & drink'],
  ['home', 'Home'],
  ['shop', 'Shopping & money'],
  ['health', 'Body & health'],
  ['around', 'Getting around'],
  ['nature', 'Nature & animals'],
  ['free', 'Free time'],
  ['work', 'Work & society'],
  ['people', 'People, feelings & ideas'],
  ['core', 'Words for everything']
];
function checkPack(p) {
  const E = [];
  const ok = (c, m) => {
    if (!c) E.push(m);
  };
  if (!p || typeof p !== 'object') return ['The file is not a language file (no JSON object).'];
  ok(p.format === LFMT, `"format" should be "${LFMT}".`);
  ok(p.meta && typeof p.meta === 'object', '"meta" is missing.');
  if (p.meta) {
    ok(
      typeof p.meta.code === 'string' && /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$/.test(p.meta.code),
      'meta.code should be a language code like "it" or "pt-BR".'
    );
    ok(typeof p.meta.name === 'string' && p.meta.name, 'meta.name is missing.');
    ok(
      Array.isArray(p.meta.speech) && p.meta.speech.length,
      'meta.speech should list voice languages, e.g. ["it-IT","it"].'
    );
  }
  ok(Array.isArray(p.groups) && p.groups.length, '"groups" should be a list of word groups.');
  ok(p.words && typeof p.words === 'object', '"words" is missing.');
  let n = 0;
  if (Array.isArray(p.groups) && p.words)
    for (const g of p.groups) {
      if (!g || !g.id) {
        E.push('A group has no id.');
        continue;
      }
      ok('nvadpxkch'.includes(g.t) && g.t, `Group ${g.id}: t should be one of n, v, a, d, p, x, k, c, h.`);
      if (g.lv !== undefined)
        ok(/^[ABC][12]$/.test(g.lv), `Group ${g.id}: lv (level) should be A1, A2, B1, B2, C1 or C2.`);
      if (g.area !== undefined)
        ok(
          PACK_AREAS.some(a => a[0] === g.area),
          `Group ${g.id}: area should be one of ${PACK_AREAS.map(a => a[0]).join(', ')}.`
        );
      const ws = p.words[g.id];
      if (!Array.isArray(ws) || !ws.length) {
        E.push(`Group ${g.id} has no words.`);
        continue;
      }
      if (g.parts !== undefined) {
        const ids = (Array.isArray(g.parts) ? g.parts : []).map(x => x && x.id);
        ok(
          ids.length && ids.every(x => /^[a-z]+$/.test(x || '')) && new Set(ids).size === ids.length,
          `Group ${g.id}: "parts" should be a list of {id, en, why}, each id once and in small letters.`
        );
        ws.forEach(w =>
          ok(w && ids.includes(w.grp), `${w && w.w}: "grp" is not one of the parts of ${g.id}.`)
        );
        ids.forEach(x =>
          ok(
            ws.some(w => w && w.grp === x),
            `Group ${g.id}: no word is in the part ${x}.`
          )
        );
      }
      ws.forEach((w, i) => {
        n++;
        if (!w || typeof w.w !== 'string' || !w.w || typeof w.en !== 'string' || !w.en)
          E.push(`Group ${g.id}, word ${i + 1}: needs "w" and "en".`);
        else if (w.x && !(Array.isArray(w.x) && w.x.length === 2))
          E.push(`${w.w}: "x" should be [sentence, English].`);
        else if (w.xa && !(Array.isArray(w.xa) && w.xa.every(a => typeof a === 'string')))
          E.push(`${w.w}: "xa" should be a list of the sentence in other right word orders.`);
        else if (w.q && !(Array.isArray(w.q) && w.q.length === 2 && w.x))
          E.push(`${w.w}: "q" should be [question, English], and needs "x" (its answer).`);
        else if (
          w.t !== undefined &&
          !(typeof w.t === 'string' && w.t.length === 1 && 'nvadpxkch'.includes(w.t))
        )
          E.push(`${w.w}: "t" (its own word type) should be one of n, v, a, d, p, x, k, c, h.`);
      });
    }
  ok(n >= 4, 'A language file needs at least 4 words.');
  if (Array.isArray(p.shops)) {
    const W = new Set(
      Object.values(p.words || {})
        .flat()
        .map(w => w && w.w)
    );
    for (const s of p.shops) {
      if (!s || !s.id) {
        E.push('A shop has no id.');
        continue;
      }
      const kind = s.kind || 'items';
      if (!['items', 'book', 'ticket'].includes(kind)) {
        E.push(`Shop ${s.id}: "kind" should be items, book or ticket.`);
        continue;
      }
      for (const w of s.shelf || [])
        if (!W.has(w)) E.push(`Shop ${s.id}: the shelf item “${w}” is not in the words.`);
      if (s.more !== undefined && (kind !== 'ticket' || !Array.isArray(s.more)))
        E.push(`Shop ${s.id}: "more" is a list, and only the ticket office has one.`);
      const MO = new Set(Array.isArray(s.more) ? s.more : []);
      for (const o of (s.orders || []).concat(Array.isArray(s.more) ? s.more : [])) {
        if (!o || typeof o !== 'object') {
          E.push(`Shop ${s.id}: an order is not an object.`);
          continue;
        }
        if (
          o.hard !== undefined &&
          !(o.hard && typeof o.hard.t === 'string' && o.hard.t && typeof o.hard.en === 'string' && o.hard.en)
        )
          E.push(`Shop ${s.id}: the order “${o.t}”: "hard" needs "t" and "en".`);
        // customer levels (games/market-harder.js): none = basic
        if (o.lv !== undefined && !['chatty', 'decoy'].includes(o.lv))
          E.push(`Shop ${s.id}: the order “${o.t}”: "lv" is "chatty" or "decoy" (leave it out for basic).`);
        if (o.hard && o.hard.lv !== undefined && !['chatty', 'decoy'].includes(o.hard.lv))
          E.push(`Shop ${s.id}: the order “${o.t}”: "hard.lv" is "chatty" or "decoy".`);
        for (const it of o.items || [])
          for (const w of [it.w].concat(it.alt || []))
            if (!W.has(w)) E.push(`Shop ${s.id}: the order “${o.t}” uses “${w}”, which is not in the words.`);
        for (const w of o.words || [])
          if (!W.has(w))
            E.push(`Shop ${s.id}: the order “${o.t}” lists the word “${w}”, which is not in the words.`);
        for (const it of o.items || [])
          if (it.size !== undefined && !['big', 'small'].includes(it.size))
            E.push(`Shop ${s.id}: the order “${o.t}”: size should be "big" or "small".`);
        if (kind !== 'items') {
          const b = formBad(kind, o.f, s, MO.has(o));
          if (b) E.push(`Shop ${s.id}: the order “${o.t}”: ${b}.`);
        }
      }
    }
  }
  if (p.pet !== undefined) {
    const P = p.pet;
    if (!P || typeof P !== 'object' || !P.verbs || !Array.isArray(P.lines))
      E.push('"pet" needs "verbs" and "lines".');
    else {
      P.lines.forEach((l, i) => {
        if (!l || !l.t || !l.en || !l.n) E.push(`pet line ${i + 1}: needs "n", "t" and "en".`);
        else if (!P.verbs[l.n] || !P.verbs[l.n].w)
          E.push(`pet line “${l.t}”: no verb for "${l.n}" in pet.verbs.`);
      });
      (P.did || []).forEach((d, i) => {
        if (!d || !d.t || !d.en || !d.yes || !d.no)
          E.push(`pet.did ${i + 1}: needs "t", "en", "yes" and "no".`);
      });
      for (const k in P.verbs) {
        const v = P.verbs[k] || {};
        if (v.lv !== undefined && ![1, 2, 3, 4].includes(+v.lv))
          E.push(`pet verb ${k}: "lv" should be 1, 2, 3 or 4.`);
        if (
          !['eat', 'drink', 'sleep', 'play', 'run', 'swim', 'wash', 'read', 'listen'].includes(k) &&
          !['food', 'energy', 'fun', 'clean', 'wish'].includes(v.m)
        )
          E.push(`pet verb ${k}: "m" (the meter it fills) should be food, energy, fun, clean or wish.`);
      }
      if (P.near !== undefined && !(Array.isArray(P.near) && P.near.every(g => Array.isArray(g))))
        E.push('pet.near should be a list of lists of verb keys.');
    }
  }
  if (p.witness !== undefined) {
    const Wt = p.witness;
    if (!Wt || !Array.isArray(Wt.cases)) E.push('"witness" needs a list of "cases".');
    else
      Wt.cases.forEach((c, i) => {
        const a = c && c.a && wconv(c.a);
        if (!c || !c.s || !c.en || !a || !a.p)
          E.push(`witness case ${i + 1}: needs "s", "en" and "a" (with at least a.p).`);
        else
          for (const k in a) {
            if (!WV[k]) E.push(`witness case ${i + 1}: unknown detail "${k}".`);
            else if (!WV[k].includes(a[k]))
              E.push(`witness case ${i + 1}: a.${k} should be one of ${WV[k].join(', ')}.`);
          }
      });
  }
  if (p.delivery !== undefined) checkDelivery(p, E);
  return E.slice(0, 8);
}
