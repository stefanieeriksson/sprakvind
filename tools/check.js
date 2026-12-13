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
const checkPack = new Function('BUILTIN', code + '\nreturn checkPack;')(BUILTIN);
for (const c of codes) {
  const E = layout[c].concat(checkPack(BUILTIN[c]));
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
