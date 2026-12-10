// tools/check.js: runs the game's own language-file checker (checkPack) on every built-in language.
//   node tools/check.js            (the repo folder)
//   node tools/check.js <folder>   (another copy of the site)
// Prints "<code> ok" per language, or the list of problems. No dependencies.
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
code += grab('js/core/languages.js', 'function checkPack(p) {');
code += grab('js/games/market-services.js', 'const FDAYS =', '\nconst fLab ');
code += grab('js/games/witness.js', 'const WCOL =', '\nconst wcount =');
const codes = JSON.parse(read('languages/index.json'));
let bad = 0;
const BUILTIN = {};
for (const c of codes) BUILTIN[c] = JSON.parse(read(`languages/${c}.json`));
const checkPack = new Function('BUILTIN', code + '\nreturn checkPack;')(BUILTIN);
for (const c of codes) {
  const E = checkPack(BUILTIN[c]);
  if (E.length) bad++;
  console.log(c, E.length ? E : 'ok');
}
process.exit(bad ? 1 : 0);
