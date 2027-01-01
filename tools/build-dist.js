// tools/build-dist.js: builds the web copy (Netlify runs it: see netlify.toml). Node only, no dependencies.
//   node tools/build-dist.js [outDir]      (default: dist)
// What it does, so the web copy loads fast and caches well:
// 0. One product per build (docs/products-design.md): PRODUCT=hp (env), default startgrind. Its config
//    (products/<id>.json) goes to dist/v/<ver>/product.json and its languages (langRoot) to dist/v/<ver>/languages/.
//    Optional in the config: title (the page title), icons (a folder like icons/), manifest (the app manifest) and
//    logo (the header's logo, shown from icons/ on the web copy).
// 1. Every built-in language becomes ONE file, dist/v/<ver>/languages/<code>.json, put together exactly as
//    js/boot.js does from languages/<code>/language.json + packs/<id>.json (the repo keeps the packs separate).
// 2. js/, css/ and languages/ go under dist/v/<ver>/, where <ver> is a hash of their contents, and index.html
//    points there. Those files never change at a given address, so netlify.toml lets browsers keep them for a
//    year; index.html itself is re-checked on every visit, so a new deploy always comes with its own new files.
// 3. manifest.webmanifest, icons/ and sw.js (stamped with this version) for the installable app.
// An un-built copy (tools/serve.sh, the tests) still works: boot.js then loads the per-pack files (and no service worker).
const fs = require('fs'),
  zlib = require('zlib'),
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

const PRODUCT = process.env.PRODUCT || 'startgrind';
if (!/^[a-z]+$/.test(PRODUCT)) throw new Error('build-dist: PRODUCT should be a product id like hp');
const CFG = JSON.parse(rd(`products/${PRODUCT}.json`));
const LROOT = CFG.langRoot.replace(/\/$/, '');
// the same assembly as js/boot.js (assemble) and tools/check.js
function assemble(c) {
  const main = JSON.parse(rd(`${LROOT}/${c}/language.json`));
  const o = {};
  for (const [k, v] of Object.entries(main)) {
    if (k !== 'packs') {
      o[k] = v;
      continue;
    }
    o.groups = [];
    o.words = {};
    for (const id of main.packs || []) {
      const { words, ...group } = Object.assign({ id }, JSON.parse(rd(`${LROOT}/${c}/packs/${id}.json`)));
      o.groups.push(group);
      o.words[group.id] = words || [];
    }
  }
  return o;
}

const files = ['js', 'css'].flatMap(walk),
  langFiles = walk(LROOT);
const h = crypto.createHash('sha256');
for (const f of files.concat(langFiles, [`products/${PRODUCT}.json`])) h.update(f + '\0').update(rd(f));
if (CFG.icons) for (const f of walk(CFG.icons)) h.update(f + '\0').update(rd(f));
const ver = h.digest('hex').slice(0, 12);
const vdir = path.join(out, 'v', ver);

fs.rmSync(out, { recursive: true, force: true });
for (const f of files) {
  fs.mkdirSync(path.dirname(path.join(vdir, f)), { recursive: true });
  fs.copyFileSync(path.join(root, f), path.join(vdir, f));
}
const codes = JSON.parse(rd(`${LROOT}/index.json`));
fs.mkdirSync(path.join(vdir, 'languages'), { recursive: true });
for (const f of ['index.json', 'meta.json'])
  fs.copyFileSync(path.join(root, LROOT, f), path.join(vdir, 'languages', f));
const ICONS = CFG.icons || 'icons',
  MANIFEST = CFG.manifest || 'manifest.webmanifest';
const CFGOUT = Object.assign({}, CFG);
if (CFG.logo) CFGOUT.logo = 'icons/' + path.basename(CFG.logo) + '?v=' + ver;
// which of the small files each language has: js/boot.js asks the service worker to keep them for offline play
CFGOUT.small = {};
for (const c of codes) {
  fs.writeFileSync(path.join(vdir, 'languages', c + '.json'), JSON.stringify(assemble(c)));
  // the first round's questions stay a file of their own, fetched when a round starts (games/first-round.js)
  // and so do the signs (games/signs.js) and Three in a row's words (games/three.js), and the verbs (games/verbs.js),
  // and the slot lists (games/trains-slots.js, docs/slots.md; Subtext reads them)
  for (const f of ['first-round.json', 'signs.json', 'three.json', 'verbs.json', 'slots.json']) {
    const fr = path.join(root, LROOT, c, f);
    if (!fs.existsSync(fr)) continue;
    fs.mkdirSync(path.join(vdir, 'languages', c), { recursive: true });
    fs.copyFileSync(fr, path.join(vdir, 'languages', c, f));
    (CFGOUT.small[c] = CFGOUT.small[c] || []).push(f);
  }
  // the verbs of the verb packs (games/verbs-mix.js) in one file, put together as palLoadVerbPacks in js/boot.js does
  const vbd = path.join(root, LROOT, c, 'verbs'),
    vbs = { general: null, packs: {} };
  if (fs.existsSync(vbd))
    for (const f of fs.readdirSync(vbd).filter(f => f.endsWith('.json'))) {
      const d = JSON.parse(fs.readFileSync(path.join(vbd, f), 'utf8'));
      if (f === 'general.json') vbs.general = d;
      else vbs.packs[f.slice(0, -5)] = d;
    }
  fs.mkdirSync(path.join(vdir, 'languages', c), { recursive: true });
  fs.writeFileSync(path.join(vdir, 'languages', c, 'verbs-packs.json'), JSON.stringify(vbs));
  (CFGOUT.small[c] = CFGOUT.small[c] || []).push('verbs-packs.json');
  // Subtext / What fits? (Test mode, docs/sense.md), fetched when the Casino needs them (palLoadSense in boot.js);
  // the notes files are for review only and never go to the web copy
  const sd = path.join(root, LROOT, c, 'sense');
  if (fs.existsSync(sd)) {
    fs.mkdirSync(path.join(vdir, 'languages', c, 'sense'), { recursive: true });
    for (const f of fs.readdirSync(sd).filter(f => f.endsWith('.json') && !f.endsWith('.notes.json')))
      fs.copyFileSync(path.join(sd, f), path.join(vdir, 'languages', c, 'sense', f));
  }
  // the voiced sentences (Test mode) and orders (everyone; docs/voices.md), fetched when they are used (palLoadVoiced in boot.js)
  const vd = path.join(root, LROOT, c, 'voiced');
  if (fs.existsSync(vd)) {
    fs.mkdirSync(path.join(vdir, 'languages', c, 'voiced'), { recursive: true });
    for (const f of fs.readdirSync(vd).filter(f => f.endsWith('.json')))
      fs.copyFileSync(path.join(vd, f), path.join(vdir, 'languages', c, 'voiced', f));
  }
  // what the Settings button for voiced content compares with (js/core/kept.js): each file's fingerprint, and the size of
  // the whole download in kB (gzipped, as it travels)
  const kept = { files: {}, kb: 0 };
  for (const d of ['voiced', 'sense']) {
    const dir = path.join(vdir, 'languages', c, d);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).sort()) {
      const buf = fs.readFileSync(path.join(dir, f));
      kept.files[d + '/' + f] = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);
      kept.kb += zlib.gzipSync(buf).length / 1000;
    }
  }
  kept.kb = Math.round(kept.kb);
  if (kept.kb) fs.writeFileSync(path.join(vdir, 'languages', c, 'kept.json'), JSON.stringify(kept));
}
fs.writeFileSync(path.join(vdir, 'product.json'), JSON.stringify(CFGOUT));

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
// the icons keep their address, so each deploy asks for them with its version: browsers and the service worker
// can't keep showing an old logo
html = html.replace(/(href|src)="icons\/([^"?]+)"/g, `$1="icons/$2?v=${ver}"`);
if (CFG.title) html = html.replace(/<title>[^<]*<\/title>/, `<title>${CFG.title}</title>`);
fs.writeFileSync(path.join(out, 'index.html'), html);

// 3. The installable app (PWA, docs/pwa.md): manifest, icons and the service worker at the site root. sw.js gets this
// deploy's version and the files to keep for offline play (the active language is added by the page, js/boot.js).
fs.writeFileSync(
  path.join(out, 'manifest.webmanifest'),
  rd(MANIFEST)
    .toString()
    .replace(/"src": "icons\/([^"?]+)"/g, `"src": "icons/$1?v=${ver}"`)
);
// the Letter drop word lists (games/letterdrop.js fetches data/letterdrop/<code>.txt when the game starts)
fs.mkdirSync(path.join(out, 'data', 'letterdrop'), { recursive: true });
for (const f of fs.readdirSync(path.join(root, 'data', 'letterdrop')))
  fs.copyFileSync(path.join(root, 'data', 'letterdrop', f), path.join(out, 'data', 'letterdrop', f));
// Preview's other versions of the pictures (games/preview.js, "New pictures")
fs.copyFileSync(path.join(root, 'data', 'preview-art.json'), path.join(out, 'data', 'preview-art.json'));
// Coverage's list of constructs (games/coverage.js)
fs.copyFileSync(path.join(root, 'data', 'coverage.json'), path.join(out, 'data', 'coverage.json'));
fs.mkdirSync(path.join(out, 'icons'), { recursive: true });
for (const f of fs.readdirSync(path.join(root, ICONS)))
  fs.copyFileSync(path.join(root, ICONS, f), path.join(out, 'icons', f));
const pre = files
  .concat(['languages/index.json', 'languages/meta.json', 'product.json'])
  .map(f => `v/${ver}/${f.split(path.sep).join('/')}`);
let sw = rd('sw.js').toString();
const swBefore = sw;
sw = sw
  .replace("const VER = 'dev';", `const VER = '${ver}';`)
  .replace('const PRECACHE = [];', `const PRECACHE = ${JSON.stringify(pre)};`);
if (sw === swBefore || sw.includes("VER = 'dev'"))
  throw new Error('build-dist: sw.js did not have the VER/PRECACHE lines');
fs.writeFileSync(path.join(out, 'sw.js'), sw);
console.log(
  `dist (${PRODUCT}): version ${ver}, ${files.length} source files, ${codes.length} languages (${nCss} style sheets)`
);
