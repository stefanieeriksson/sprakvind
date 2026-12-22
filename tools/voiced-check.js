// tools/voiced-check.js: checks the voiced sentences and orders (languages/<code>/voiced/*.json; docs/voices.md).
//
//   node tools/voiced-check.js                 every voiced file
//   node tools/voiced-check.js <file> …         only these (paths under languages/)
//
// Errors (the exit code is 1): bad JSON or format, a sentence's word not at its place in the pack, an unknown voice or
// a version newer than docs/voices.md, a missing or repeated id (run tools/voiced-ids.js), a sentence or translation
// missing, an order's item the shop doesn't sell, a number outside 1–6, a level that isn't chatty / decoy / dna, a DNA order
// without "keep", "why" or a word from the DNA packs; the spread of a shop's hard chatty, hard decoy and DNA orders
// (each kind with 6 or more: at least a third with two things or more, at least half with a number above 1, and at
// least a third with a colour or size when the shop has things that take one; docs/gemini-tasks.md); in a generic DNA file (sprakvind-voiced-dna/1) a gap that doesn't
// match "ask", or "ask" outside 0–6.
// Warnings (worth a look, not wrong by themselves): a word without 1–4 sentences, a sentence over 12 words or an order
// over 25 (hard and DNA: 30), a semicolon, more than one "!" in three per voice, and a Chatty order that names another item of the shop
// (that is a decoy), a hard or DNA order that stands in a short sentence of its own, and a hard decoy with a tell (it
// names no other thing of the shop, or only the wanted thing has en/ett, a/an, un/una… or a number before it). It checks the files, not the language: a language pass stays a separate job.
const fs = require('fs'),
  path = require('path');
const root = path.join(__dirname, '..'),
  L = path.join(root, 'languages');
const rd = p => JSON.parse(fs.readFileSync(p, 'utf8'));
// the voices and their current versions, from the headings in docs/voices.md: "### deadpan (v3, weight 3, she)"
const VOICES = {};
for (const m of fs
  .readFileSync(path.join(root, 'docs', 'voices.md'), 'utf8')
  .matchAll(/^### (\w+) \(v(\d+),/gm))
  VOICES[m[1]] = +m[2];
const words = t =>
  String(t || '')
    .split(/\s+/)
    .filter(w => /[\p{L}\p{N}]/u.test(w)).length;
function voiceErr(v) {
  const m = /^(\w+)@(\d+)$/.exec(v || '');
  if (!m) return `voice "${v}" isn't id@version`;
  if (!(m[1] in VOICES)) return `unknown voice "${m[1]}"`;
  if (+m[2] > VOICES[m[1]]) return `${v} is newer than docs/voices.md (v${VOICES[m[1]]})`;
  return '';
}
// what a shop sells: its pack(s)' words with "sell", or its "shelf"; PL: their plurals, by word
const PL = {};
function sold(code, shopId) {
  const lang = rd(path.join(L, code, 'language.json')),
    sh = (lang.shops || []).find(s => s.id === shopId);
  if (!sh) return null;
  if (Array.isArray(sh.shelf)) return sh.shelf.slice();
  const out = [];
  for (const g of sh.groups || (sh.group ? [sh.group] : [])) {
    const p = path.join(L, code, 'packs', g + '.json');
    if (fs.existsSync(p))
      for (const w of rd(p).words || [])
        if (w.sell) {
          out.push(w.w);
          if (w.pl) PL[w.w] = w.pl;
        }
  }
  return out;
}
// does the text name this item? Its noun without the article ("sweet potato"); long nouns also by their stem
// (plurals), at a word's start. The order's own items are taken out of the text first, and their plurals (`pl`,
// e.g. "zapatos de tacón", where the stem of the singular doesn't reach).
const noun = w => {
  const a = String(w).toLocaleLowerCase().split(/\s+/);
  return (a.length > 1 && a[0].length <= 3 ? a.slice(1) : a).join(' ');
};
const stem = n => (n.length >= 8 ? n.slice(0, -2) : n.length >= 6 ? n.slice(0, -1) : n);
const flat = s =>
  ' ' +
  String(s)
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ') +
  ' ';
function names(text, w, mine) {
  let t = flat(text);
  for (const m of mine) {
    if (PL[m]) t = t.split(' ' + noun(PL[m])).join(' ');
    t = t.split(' ' + stem(noun(m))).join(' ');
  }
  const n = noun(w);
  return n.length >= 6 ? t.includes(' ' + stem(n)) : t.includes(' ' + n + ' ');
}
// things that take a colour or size: pack words with "col", and things the shop's own orders give a colour or size
const COL = {};
function colourable(code, shopId) {
  const k = code + ':' + shopId;
  if (!COL[k]) {
    const lang = rd(path.join(L, code, 'language.json')),
      sh = (lang.shops || []).find(s => s.id === shopId) || {},
      set = new Set();
    for (const o of sh.orders || []) for (const i of o.items || []) if (i.col || i.size) set.add(i.w);
    for (const g of sh.groups || (sh.group ? [sh.group] : [])) {
      const p = path.join(L, code, 'packs', g + '.json');
      if (fs.existsSync(p))
        for (const w of rd(p).words || []) if (w.sell && Array.isArray(w.col) && w.col.length) set.add(w.w);
    }
    COL[k] = set;
  }
  return COL[k];
}
// words that count a thing ("en", "two"…): the tell is when only the wanted thing has one
const COUNT = {
  sv: 'en ett två tre fyra fem sex',
  en: 'a an one two three four five six',
  es: 'un una uno unos unas dos tres cuatro cinco seis',
  de: 'ein eine einen einem einer eines zwei drei vier fünf sechs',
  fr: 'un une deux trois quatre cinq six'
};
function counted(code, text, w) {
  const set = new Set((COUNT[code] || '').split(' ')),
    t = flat(text).trim().split(' '),
    n = stem(noun(w)).split(' ');
  for (let i = 0; i < t.length; i++)
    if (
      t[i].startsWith(n[0]) &&
      t
        .slice(i, i + n.length)
        .join(' ')
        .startsWith(n.join(' '))
    )
      if (set.has(t[i - 1]) || set.has(t[i - 2]) || /^\d+$/.test(t[i - 1] || '')) return true;
  return false;
}
// the small words of a language, from its DNA packs
const DNA = {};
function dnaWords(code) {
  if (!DNA[code]) {
    DNA[code] = new Set();
    for (const id of ['dwho', 'dact', 'dptm', 'dplot']) {
      const p = path.join(L, code, 'packs', id + '.json');
      if (fs.existsSync(p)) for (const w of rd(p).words || []) DNA[code].add(w.w);
    }
  }
  return DNA[code];
}
// a hard or DNA order whose things all stand in one short sentence can be served without reading the rest
function alone(o) {
  const its = (o.items || []).map(i => i.w),
    small = (o.dna || []).flatMap(w => w.split('…').map(x => x.trim().toLocaleLowerCase()));
  return String(o.t || '')
    .split(/(?<=[.!?…])\s+/)
    .some(
      s =>
        words(s) <= its.length * 2 + 2 &&
        !small.some(w => flat(s).includes(' ' + w + ' ')) && // the deciding word stands in it: then it has to be read
        its.every(
          w => flat(s).includes(' ' + stem(noun(w))) || (PL[w] && flat(s).includes(' ' + noun(PL[w]) + ' '))
        )
    );
}
const files = process.argv.slice(2).length
  ? process.argv.slice(2).map(f => path.resolve(f))
  : fs.readdirSync(L).flatMap(c => {
      const d = path.join(L, c, 'voiced');
      return fs.existsSync(d)
        ? fs
            .readdirSync(d)
            .filter(f => f.endsWith('.json'))
            .map(f => path.join(d, f))
        : [];
    });
let bad = 0;
for (const file of files) {
  const rel = path.relative(L, file),
    code = rel.split(path.sep)[0],
    E = [],
    W = [];
  let d;
  try {
    d = rd(file);
  } catch (e) {
    console.log(`${rel}: not valid JSON: ${e.message}`);
    bad++;
    continue;
  }
  const ids = new Set(),
    bang = {};
  const idOk = (id, where) => {
    if (!id) E.push(`${where}: no id (run node tools/voiced-ids.js)`);
    else if (ids.has(id)) E.push(`${where}: id ${id} twice`);
    else ids.add(id);
  };
  if (d.format === 'sprakvind-voiced/1') {
    const pp = path.join(L, code, 'packs', d.pack + '.json');
    const pack = fs.existsSync(pp) ? rd(pp).words || [] : null;
    if (!pack) E.push(`pack "${d.pack}" doesn't exist in ${code}`);
    for (const w of d.words || []) {
      const where = `word ${w.i} "${w.w}"`;
      if (pack && (!pack[w.i] || pack[w.i].w !== w.w)) E.push(`${where}: not at that place in the pack`);
      const n = (w.s || []).length;
      if (n < 1 || n > 4) W.push(`${where}: ${n} sentences (1–4 expected)`);
      for (const s of w.s || []) {
        const at = `${where}, ${s.id || '?'}`;
        idOk(s.id, at);
        const ve = voiceErr(s.v);
        if (ve) E.push(`${at}: ${ve}`);
        if (!Array.isArray(s.x) || !s.x[0] || !s.x[1]) E.push(`${at}: sentence or translation missing`);
        else {
          if (code !== 'ja' && words(s.x[0]) > 12) W.push(`${at}: ${words(s.x[0])} words`);
          if (s.x[0].includes(';')) W.push(`${at}: semicolon`);
          const v = String(s.v).split('@')[0];
          bang[v] = bang[v] || [0, 0];
          bang[v][0]++;
          if (s.x[0].includes('!')) bang[v][1]++;
        }
        if (s.lv && !['1', 'P'].includes(s.lv)) E.push(`${at}: level "${s.lv}" (1 or P)`);
      }
    }
  } else if (d.format === 'sprakvind-voiced-orders/1') {
    const items = sold(code, d.shop);
    if (!items) E.push(`shop "${d.shop}" doesn't exist in ${code}`);
    for (const o of d.orders || []) {
      const at = `order ${o.id || '?'}`;
      idOk(o.id, at);
      const ve = voiceErr(o.v);
      if (ve) E.push(`${at}: ${ve}`);
      if (!o.t || !o.en) E.push(`${at}: text or translation missing`);
      if (!['chatty', 'decoy', 'dna'].includes(o.lv)) E.push(`${at}: level "${o.lv}" (chatty, decoy or dna)`);
      if (o.lv === 'dna') {
        if (!o.keep) E.push(`${at}: a DNA order needs "keep": 1`);
        if (!o.why) E.push(`${at}: a DNA order needs "why"`);
        if (!Array.isArray(o.dna) || !o.dna.length) E.push(`${at}: no "dna" words`);
        const known = dnaWords(code);
        for (const w of o.dna || []) if (!known.has(w)) E.push(`${at}: "${w}" isn't in the DNA packs`);
      }
      if ((o.hard || o.lv === 'dna') && alone(o)) W.push(`${at}: the order stands on its own: ${o.t}`);
      if (!Array.isArray(o.items) || !o.items.length) E.push(`${at}: no items`);
      for (const it of o.items || []) {
        if (items && !items.includes(it.w)) E.push(`${at}: "${it.w}" isn't sold in ${d.shop}`);
        if (!(+it.q >= 1 && +it.q <= 6)) E.push(`${at}: number ${it.q} (1–6)`);
      }
      if (o.t) {
        if (code !== 'ja' && words(o.t) > (o.hard || o.lv === 'dna' ? 30 : 25))
          W.push(`${at}: ${words(o.t)} words`);
        if (o.t.includes(';')) W.push(`${at}: semicolon`);
        if (o.lv === 'chatty' && items) {
          const mine = new Set((o.items || []).map(i => i.w)),
            other = items.filter(w => !mine.has(w) && names(o.t, w, [...mine]));
          if (other.length) W.push(`${at}: chatty but names ${other.join(', ')} (a decoy?): ${o.t}`);
        }
        if (o.lv === 'decoy' && o.hard && items && COUNT[code]) {
          const mine = (o.items || []).map(i => i.w),
            other = items.filter(w => !mine.includes(w) && names(o.t, w, mine));
          if (!other.length && !(o.items || []).some(i => i.q > 1))
            W.push(`${at}: a hard decoy that names no other thing of the shop: ${o.t}`);
          else if (
            other.length &&
            mine.every(w => counted(code, o.t, w)) &&
            !other.some(w => counted(code, o.t, w))
          )
            W.push(`${at}: tell, only the wanted thing is counted (${other.join(', ')} isn't): ${o.t}`);
        }
        const v = String(o.v).split('@')[0];
        bang[v] = bang[v] || [0, 0];
        bang[v][0]++;
        if (o.t.includes('!')) bang[v][1]++;
      }
    }
    // the spread of what lands on the counter, per kind (docs/gemini-tasks.md, "New orders (hard and DNA)")
    if (items) {
      const cols = colourable(code, d.shop),
        kinds = {
          'hard chatty': o => o.lv === 'chatty' && o.hard,
          'hard decoy': o => o.lv === 'decoy' && o.hard,
          DNA: o => o.lv === 'dna'
        };
      for (const [k, f] of Object.entries(kinds)) {
        const a = (d.orders || []).filter(o => o.src === 'bar1' && !o.drop && f(o)),
          n = a.length;
        if (n < 6) continue;
        const two = a.filter(o => (o.items || []).length >= 2).length,
          many = a.filter(o => (o.items || []).some(i => +i.q > 1)).length,
          col = a.filter(o => (o.items || []).some(i => i.col || i.size)).length;
        if (two * 3 < n) E.push(`${k}: ${two} of ${n} have two things or more (at least a third)`);
        if (many * 2 < n) E.push(`${k}: ${many} of ${n} have a number above 1 (at least half)`);
        if (cols.size && col * 3 < n) E.push(`${k}: ${col} of ${n} have a colour or size (at least a third)`);
      }
    }
  } else if (d.format === 'sprakvind-voiced-dna/1') {
    // generic DNA orders (games/market-dna.js; docs/gemini-tasks.md, "Generic DNA orders"): gaps {x:1} {x:pl} {x:2}…{x:6}
    const GAP = /\{([xy]):(1|pl|[2-6])\}/g,
      known = dnaWords(code),
      use = {},
      all = d.orders || [];
    for (const o of all) {
      const at = `order ${o.id || '?'}`;
      idOk(o.id, at);
      const ve = voiceErr(o.v);
      if (ve) E.push(`${at}: ${ve}`);
      if (!o.t || !o.en) E.push(`${at}: text or translation missing`);
      if (!o.why) E.push(`${at}: no "why"`);
      if (!Array.isArray(o.dna) || !o.dna.length) E.push(`${at}: no "dna" words`);
      for (const w of o.dna || []) {
        if (!known.has(w)) E.push(`${at}: "${w}" isn't in the DNA packs`);
        use[w] = (use[w] || 0) + 1;
      }
      const ask = o.ask && typeof o.ask === 'object' ? o.ask : null;
      if (!ask) E.push(`${at}: no "ask"`);
      else {
        if (!Object.values(ask).some(n => +n > 0)) E.push(`${at}: "ask" wants nothing`);
        for (const [k, n] of Object.entries(ask)) {
          if (k !== 'x' && k !== 'y') E.push(`${at}: "ask" has "${k}" (only x and y)`);
          if (!(Number.isInteger(+n) && +n >= 0 && +n <= 6)) E.push(`${at}: number ${n} for ${k} (0–6)`);
        }
      }
      const gaps = t => [...String(t || '').matchAll(GAP)].map(m => m[1]),
        gt = new Set(gaps(o.t)),
        ge = new Set(gaps(o.en));
      if (
        String(o.t || '')
          .replace(GAP, '')
          .includes('{')
      )
        E.push(`${at}: a gap that isn't {x:1}, {x:pl} or {x:2}…{x:6}`);
      for (const k of Object.keys(ask || {})) {
        if (!gt.has(k)) E.push(`${at}: ${k} is in "ask" but has no gap in the text`);
        if (!ge.has(k)) E.push(`${at}: ${k} is in "ask" but has no gap in the translation`);
      }
      for (const k of gt) if (!ask || !(k in ask)) E.push(`${at}: gap ${k} isn't in "ask"`);
      if (o.t) {
        if (code !== 'ja' && words(o.t) > 30) W.push(`${at}: ${words(o.t)} words`);
        if (o.t.includes(';')) W.push(`${at}: semicolon`);
        const v = String(o.v).split('@')[0];
        bang[v] = bang[v] || [0, 0];
        bang[v][0]++;
        if (o.t.includes('!')) bang[v][1]++;
      }
    }
    for (const [w, n] of Object.entries(use))
      if (all.length >= 10 && n > all.length * 0.2)
        W.push(`"${w}" decides in ${n} of ${all.length} (over 20%)`);
  } else
    E.push(
      `format "${d.format}" isn't sprakvind-voiced/1, sprakvind-voiced-orders/1 or sprakvind-voiced-dna/1`
    );
  for (const [v, [n, b]] of Object.entries(bang))
    if (b > Math.ceil(n / 3)) W.push(`${v}: "!" in ${b} of ${n}`);
  if (E.length) bad++;
  // the same message many times (say, missing ids): once, with a count
  const fold = a => {
    const n = {};
    for (const m of a) {
      const k = m.replace(/^(word \d+ "[^"]*"|order [\w?-]+)(, [\w?-]+)?: /, '');
      n[k] = (n[k] || 0) + 1;
    }
    return a
      .filter((m, i) => {
        const k = m.replace(/^(word \d+ "[^"]*"|order [\w?-]+)(, [\w?-]+)?: /, '');
        return (
          n[k] < 4 ||
          a.findIndex(x => x.replace(/^(word \d+ "[^"]*"|order [\w?-]+)(, [\w?-]+)?: /, '') === k) === i
        );
      })
      .map(m => {
        const k = m.replace(/^(word \d+ "[^"]*"|order [\w?-]+)(, [\w?-]+)?: /, '');
        return n[k] >= 4 ? `${k} (×${n[k]})` : m;
      });
  };
  E.splice(0, E.length, ...fold(E));
  W.splice(0, W.length, ...fold(W));
  console.log(
    `${rel}: ${E.length ? E.length + ' errors' : 'ok'}${W.length ? `, ${W.length} warnings` : ''}` +
      E.map(e => '\n  error: ' + e).join('') +
      W.map(w => '\n  warning: ' + w).join('')
  );
}
process.exit(bad ? 1 : 0);
