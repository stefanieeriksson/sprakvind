// tools/build-dist.js: builds the web copy (Netlify runs it: see netlify.toml). Node only, no dependencies.
//   node tools/build-dist.js [outDir]      (default: dist)
// What it does, so the web copy loads fast and caches well:
// 1. Every built-in language becomes ONE file, dist/v/<ver>/languages/<code>.json, put together exactly as
//    js/boot.js does from languages/<code>/language.json + packs/<id>.json (the repo keeps the packs separate).
// 2. js/, css/ and languages/ go under dist/v/<ver>/, where <ver> is a hash of their contents, and index.html
//    points there. Those files never change at a given address, so netlify.toml lets browsers keep them for a
//    year; index.html itself is re-checked on every visit, so a new deploy always comes with its own new files.
// An un-built copy (tools/serve.sh, the tests) still works: boot.js then loads the per-pack files.
const fs = require('fs'),
  path = require('path'),
  crypto = require('crypto');
const root = path.join(__dirname, '..');
const out = path.resolve(root, process.argv[2] || 'dist');
const rd = f => fs.readFileSync(path.join(root, f));
const walk = d =>
  fs
    .readdirSync(path.join(root, d), { withFileTypes: true })
    .flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]))
    .sort();

// the same assembly as js/boot.js (assemble) and tools/check.js
function assemble(c) {
  const main = JSON.parse(rd(`languages/${c}/language.json`));
  const o = {};
  for (const [k, v] of Object.entries(main)) {
    if (k !== 'packs') {
      o[k] = v;
      continue;
    }
    o.groups = [];
    o.words = {};
    for (const id of main.packs || []) {
      const { words, ...group } = Object.assign({ id }, JSON.parse(rd(`languages/${c}/packs/${id}.json`)));
      o.groups.push(group);
      o.words[group.id] = words || [];
    }
  }
  return o;
}

const files = ['js', 'css', 'languages'].flatMap(walk);
const h = crypto.createHash('sha256');
for (const f of files) h.update(f + '\0').update(rd(f));
const ver = h.digest('hex').slice(0, 12);
const vdir = path.join(out, 'v', ver);

fs.rmSync(out, { recursive: true, force: true });
for (const f of files.filter(f => !f.startsWith('languages'))) {
  fs.mkdirSync(path.dirname(path.join(vdir, f)), { recursive: true });
  fs.copyFileSync(path.join(root, f), path.join(vdir, f));
}
const codes = JSON.parse(rd('languages/index.json'));
fs.mkdirSync(path.join(vdir, 'languages'), { recursive: true });
for (const f of ['index.json', 'meta.json'])
  fs.copyFileSync(path.join(root, 'languages', f), path.join(vdir, 'languages', f));
for (const c of codes)
  fs.writeFileSync(path.join(vdir, 'languages', c + '.json'), JSON.stringify(assemble(c)));

let html = rd('index.html').toString();
const before = html;
html = html.replace(/href="css\//g, `href="v/${ver}/css/`);
html = html.replace(
  '<script src="js/boot.js"></script>',
  `<script src="v/${ver}/js/boot.js" data-combined="1"></script>`
);
const nCss = (before.match(/href="css\//g) || []).length;
if (!nCss || html.includes('href="css/') || !html.includes(`v/${ver}/js/boot.js`))
  throw new Error('build-dist: index.html did not have the expected css/ links and js/boot.js script');
fs.writeFileSync(path.join(out, 'index.html'), html);
console.log(
  `dist: version ${ver}, ${files.length} source files, ${codes.length} languages (${nCss} style sheets)`
);
