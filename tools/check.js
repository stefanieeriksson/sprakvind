// tools/check.js: runs the game's own language-file checker (checkPack) on every built-in language.
//   node tools/check.js            (the repo folder)
//   node tools/check.js <folder>   (another copy of the site)
// Each language is a folder (languages/<code>/language.json + packs/<id>.json), put together as js/boot.js does.
// Prints "<code> ok" per language, or the list of problems. Also keeps languages/meta.json up to date. No dependencies.
const fs = require('fs'),
  path = require('path');
const dir = process.argv[2] || path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(dir, f), 'utf8');
// a piece of a source file: from `start` up to (not including) `end`, or to the end of the file
const grab = (file, start, end) => {
  const s = read(file),
    i = s.indexOf(start);
  if (i < 0) throw new Error(`check.js: "${start}" not found in ${file}`);
  const j = end ? s.indexOf(end, i) : -1;
  return s.slice(i, j < 0 ? undefined : j) + '\n';
};
let code = 'const esc=t=>String(t);\n';
code += grab('js/core/languages.js', 'const LFMT =', '\n');
code += grab('js/ui/flags.js', 'const FLAGS = {');
code += grab('js/core/languages.js', 'const DV_ROADS =', 'function checkPack(p) {');
code += grab('js/core/languages.js', 'function checkPack(p) {');
code += grab('js/games/market-services.js', 'const FDAYS =', '\nconst fLab ');
code += grab('js/games/witness.js', 'const WCOL =', '\nconst wcount =');
// every product's languages (products/<id>.json: langRoot); each root has its own index.json and meta.json.
// Products may share a root (the same languages). One code in two DIFFERENT roots is an error: they'd be two
// languages with one code (one would go unchecked, and progress files could mix them up).
const PRODS = {}; // root → the product ids that use it
for (const f of fs.readdirSync(path.join(dir, 'products')).filter(f => f.endsWith('.json'))) {
  const p = JSON.parse(read('products/' + f));
  (PRODS[p.langRoot] = PRODS[p.langRoot] || []).push(p.id);
}
const roots = Object.keys(PRODS);
const ROOT = {}; // language code → its root folder
let bad = 0;
for (const r of roots)
  for (const c of JSON.parse(read(r + '/index.json'))) {
    if (ROOT[c] && ROOT[c] !== r) {
      bad++;
      console.log(c, [
        `The code "${c}" is used by two different language folders: ${ROOT[c]}/${c} and ${r}/${c}. Give one of them its own code.`
      ]);
      continue;
    }
    ROOT[c] = r;
  }
const label = c => PRODS[ROOT[c]].join('+') + ': ' + c; // "hp: sv-hp", so a failure says which product
const codes = Object.keys(ROOT);
const BUILTIN = {};
const layout = {}; // problems with the folder layout itself, per language
// the same assembly as js/boot.js: languages/<code>/language.json + languages/<code>/packs/<id>.json
for (const c of codes) {
  const E = (layout[c] = []);
  const main = JSON.parse(read(`${ROOT[c]}/${c}/language.json`));
  const ids = Array.isArray(main.packs) ? main.packs : [];
  if (!ids.length) E.push('language.json: "packs" should list the pack ids in display order.');
  if (new Set(ids).size !== ids.length) E.push('language.json: a pack id is listed twice in "packs".');
  const files = fs
    .readdirSync(path.join(dir, `${ROOT[c]}/${c}/packs`))
    .filter(f => f.endsWith('.json'))
    .map(f => f.slice(0, -5));
  for (const f of files)
    if (!ids.includes(f))
      E.push(`packs/${f}.json is not listed in "packs" in language.json, so the game ignores it.`);
  const out = {};
  for (const [k, v] of Object.entries(main)) {
    if (k !== 'packs') {
      out[k] = v;
      continue;
    }
    out.groups = [];
    out.words = {};
    for (const id of ids) {
      if (!files.includes(id)) {
        E.push(`"packs" lists ${id}, but packs/${id}.json does not exist.`);
        continue;
      }
      let p;
      try {
        p = JSON.parse(read(`${ROOT[c]}/${c}/packs/${id}.json`));
      } catch (e) {
        E.push(`packs/${id}.json is not valid JSON: ${e.message}`);
        continue;
      }
      const { words, ...group } = Object.assign({ id }, p);
      if (group.id !== id) E.push(`packs/${id}.json has "id": "${group.id}"; it must match its file name.`);
      // built-in packs are stricter than files players load: every word needs an example pair
      (words || []).forEach((w, i) => {
        if (!(w && Array.isArray(w.x) && w.x.length === 2 && w.x[0] && w.x[1]))
          E.push(`packs/${id}.json, word ${i + 1}: needs "x": [example sentence, its meaning].`);
      });
      out.groups.push(group);
      out.words[group.id] = words || [];
    }
  }
  BUILTIN[c] = out;
}
// the first round's questions (<code>/first-round.json, docs/first-round-recipe.md): counts, one right answer, known
// readings, unique ids, and key words that are really in the sentence. It names ids only, never a question.
const FIRST_R = ['right', 'trap', 'refused', 'added', 'part', 'literal', 'lost'];
function checkFirst(c) {
  const f = path.join(dir, `${ROOT[c]}/${c}/first-round.json`),
    on = !!BUILTIN[c].firstRound,
    E = [];
  if (!fs.existsSync(f))
    return on ? ['language.json has "firstRound", but first-round.json does not exist.'] : [];
  if (!on)
    E.push(
      'first-round.json: add "firstRound": true to language.json, or the game does not show the button.'
    );
  let d;
  try {
    d = JSON.parse(fs.readFileSync(f, 'utf8'));
  } catch (e) {
    return E.concat('first-round.json is not valid JSON.');
  }
  if (d.format !== 'sprakvind-first-round/1')
    E.push('first-round.json: "format" should be "sprakvind-first-round/1".');
  if (d.lang !== c) E.push(`first-round.json: "lang" should be "${c}".`);
  const qs = Array.isArray(d.questions) ? d.questions : [],
    ids = new Set();
  for (let st = 0; st <= 5; st++)
    if (!qs.some(q => q.step === st)) E.push(`first-round.json: no questions for step ${st}.`);
  qs.forEach((q, i) => {
    const bad = t => E.push(`first-round.json, ${q.id || 'question ' + (i + 1)}: ${t}`),
      as = Array.isArray(q.answers) ? q.answers : [],
      want = q.step === 1 || q.step === 2 ? 4 : 6;
    if (!q.id) bad('needs an "id".');
    else if (ids.has(q.id)) bad('this id is used twice.');
    ids.add(q.id);
    if (![0, 1, 2, 3, 4, 5].includes(q.step)) bad('"step" should be 0 to 5.');
    for (const k of ['say', 'en', 'ask', 'why']) if (!q[k] || typeof q[k] !== 'string') bad(`needs "${k}".`);
    if (as.length !== want) bad(`needs ${want} answers, has ${as.length}.`);
    if (as.filter(a => a.r === 'right').length !== 1) bad('needs exactly one "right" answer.');
    if (as.some(a => !a.t || !FIRST_R.includes(a.r)))
      bad('an answer has no text, or an "r" the game does not know.');
    if (new Set(as.map(a => a.t)).size !== as.length) bad('two answers have the same text.');
    if (!Array.isArray(q.key) || !q.key.length) bad('needs "key".');
    else if (q.key.some(k => !String(q.say).includes(k))) bad('a "key" is not in "say".');
  });
  return E;
}
// Signs (<code>/signs.json, docs/signs.md): the 30 words, questions for the 8 question words, the 7 guests and the door
const signArt = fs.readFileSync(path.join(dir, 'js/games/signs-art.js'), 'utf8'),
  SIGN = new Function(signArt + '\nreturn {art: Object.keys(SG_ART), guests: Object.keys(SG_GUEST)};')();
// Three in a row (<code>/three.json, docs/three.md): every word once, its groups known, its sign drawn
const THREE = {
  a: ['ppl', 'time', 'place', 'amt', 'ask', 'yn', 'do', 'join'],
  f: ['yes', 'part', 'no', 'ask', 'point', 'do', 'join'],
  k: ['pron', 'verb', 'askw', 'adv', 'join', 'prep']
};
function checkThree(c) {
  const f = path.join(dir, `${ROOT[c]}/${c}/three.json`),
    E = [];
  if (!fs.existsSync(f)) return E;
  let d;
  try {
    d = JSON.parse(fs.readFileSync(f, 'utf8'));
  } catch (e) {
    return ['three.json is not valid JSON.'];
  }
  if (d.format !== 'sprakvind-three/1') E.push('three.json: "format" should be "sprakvind-three/1".');
  const ws = d.words || [];
  ws.forEach((w, i) => {
    if (!w.w || !w.en) E.push(`three.json, word ${i + 1}: needs "w" and "en".`);
    for (const k of ['w', 'en'])
      if (ws.findIndex(x => x[k] === w[k]) !== i) E.push(`three.json: "${w[k]}" is there twice.`);
    for (const k in THREE)
      if (w[k] && !THREE[k].includes(w[k])) E.push(`three.json, "${w.w}": "${k}" can't be "${w[k]}".`);
    if (w.s && !SIGN.art.includes(w.s)) E.push(`three.json, "${w.w}": there is no sign "${w.s}".`);
  });
  // by aspect: the same groups as in the DNA packs, and every word in the group it has there
  const gs = d.groups || {},
    at = {},
    L = JSON.parse(fs.readFileSync(path.join(dir, `${ROOT[c]}/${c}/language.json`), 'utf8'));
  for (const id of L.packs || []) {
    const p = JSON.parse(fs.readFileSync(path.join(dir, `${ROOT[c]}/${c}/packs/${id}.json`), 'utf8'));
    if (!p.dna) continue;
    for (const x of p.parts || [])
      if (gs[x.id] !== x.en)
        E.push(`three.json: "groups" should have "${x.id}": "${x.en}" (from the pack ${id}).`);
    for (const w of p.words) (at[w.w] = at[w.w] || []).push(w.grp);
  }
  ws.forEach(w => {
    const k = String(w.w).replace(/[¿?]/g, '');
    if (!(at[k] || []).includes(w.g))
      E.push(`three.json, "${w.w}": "g" should be its group in the DNA packs.`);
  });
  for (const k in THREE)
    for (const g of THREE[k])
      if (ws.filter(w => w[k] === g).length < 3) E.push(`three.json: "${k}": "${g}" needs at least 3 words.`);
  return E;
}
function checkSigns(c) {
  const f = path.join(dir, `${ROOT[c]}/${c}/signs.json`),
    E = [];
  if (!fs.existsSync(f)) return E;
  let d;
  try {
    d = JSON.parse(fs.readFileSync(f, 'utf8'));
  } catch (e) {
    return ['signs.json is not valid JSON.'];
  }
  if (d.format !== 'sprakvind-signs/1') E.push('signs.json: "format" should be "sprakvind-signs/1".');
  for (const id of SIGN.art) {
    const w = (d.words || {})[id];
    if (!w || !w.w || !w.en || !Array.isArray(w.x) || w.x.length !== 2)
      E.push(`signs.json: the sign "${id}" needs "w", "en" and "x".`);
  }
  (d.questions || []).forEach((q, i) => {
    if (!SIGN.art.slice(0, 8).includes(q.s))
      E.push(`signs.json, question ${i + 1}: "s" is not a question word.`);
    if (!q.en || !q.a || !q.aen || !q.k || !String(q.q).includes(q.k))
      E.push(`signs.json, question ${i + 1}: needs "q" with "k" in it, "en", "a" and "aen".`);
  });
  for (const id of SIGN.art.slice(0, 8))
    if (!(d.questions || []).some(q => q.s === id)) E.push(`signs.json: no question for "${id}".`);
  for (const g of SIGN.guests)
    if (!((d.guests || {})[g] || {}).w) E.push(`signs.json: the guest "${g}" needs "w".`);
  (d.door || []).forEach((x, i) => {
    const has = k => new RegExp(`\\{${k}\\d?\\}`, 'i').test(x.t);
    if (![1, 2, 3].includes(x.lv) || !/^(\*?(-[abc]+)?|[abc]+)$/.test(x.in))
      E.push(`signs.json, door ${i + 1}: "lv" should be 1 to 3 and "in" like "a", "ab", "*" or "*-a".`);
    else if ([...x.in.replace(/[*-]/g, '')].some(k => !has(k)))
      E.push(`signs.json, door ${i + 1}: "in" names a guest the sentence doesn't.`);
  });
  for (const lv of [1, 2, 3])
    if (!(d.door || []).some(x => x.lv === lv)) E.push(`signs.json: no door sentences at level ${lv}.`);
  return E;
}
const checkPack = new Function('BUILTIN', code + '\nreturn checkPack;')(BUILTIN);
for (const c of codes) {
  const E = layout[c].concat(checkPack(BUILTIN[c]), checkFirst(c), checkSigns(c), checkThree(c));
  if (E.length) bad++;
  console.log(label(c), E.length ? E : 'ok');
}
// <root>/meta.json (languages/meta.json for startgrind): what the game loads at start-up about EVERY language of that
// root (its meta and word count), so only the active language's files are fetched (js/boot.js). It is made from the
// folders above. When it is out of date this check rewrites it (commit the change); in CI (env CI set) it fails instead.
for (const r of roots) {
  const want = {};
  for (const c of codes.filter(c => ROOT[c] === r)) {
    let n = 0;
    for (const ws of Object.values(BUILTIN[c].words || {})) n += (ws || []).length;
    want[c] = { meta: BUILTIN[c].meta || { code: c, name: c }, words: n };
    // which packs have Subtext / What fits? questions (docs/sense.md): {pack: [subtext, fits]}, so the Casino knows
    // before fetching (games/casino-subtext.js); the notes files don't count
    const sd = path.join(dir, r, c, 'sense'),
      sense = {};
    if (fs.existsSync(sd))
      for (const f of fs.readdirSync(sd).filter(f => f.endsWith('.json') && !f.endsWith('.notes.json'))) {
        try {
          const d = JSON.parse(read(`${r}/${c}/sense/${f}`)),
            k = [(d.subtext || []).length, (d.fits || []).length];
          if (k[0] || k[1]) sense[f.slice(0, -5)] = k;
        } catch (e) {}
      }
    if (Object.keys(sense).length) want[c].sense = sense;
    // which packs have voiced sentences (docs/voices.md), so Trains only fetches those (games/trains-voices.js)
    const vo = path.join(dir, r, c, 'voiced'),
      voiced = fs.existsSync(vo)
        ? fs
            .readdirSync(vo)
            .filter(f => f.endsWith('.json') && !f.startsWith('market-'))
            .map(f => f.slice(0, -5))
            .sort()
        : [];
    if (voiced.length) want[c].voiced = voiced;
  }
  const txt = JSON.stringify(want, null, 1) + '\n';
  let have = '';
  try {
    have = read(r + '/meta.json');
  } catch (e) {}
  if (have !== txt) {
    if (process.env.CI) {
      bad++;
      console.log('meta.json', [
        `${r}/meta.json is out of date: run node tools/check.js locally and commit it.`
      ]);
    } else {
      fs.writeFileSync(path.join(dir, r, 'meta.json'), txt);
      console.log('meta.json', `updated (commit ${r}/meta.json)`);
    }
  } else console.log('meta.json', r, 'ok');
}
process.exit(bad ? 1 : 0);
