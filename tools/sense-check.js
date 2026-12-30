// tools/sense-check.js: checks the Subtext and What fits? files (languages/<code>/sense/<pack>.json and its notes file; docs/sense.md).
//
//   node tools/sense-check.js                    every sense file
//   node tools/sense-check.js <file> …           only these (paths under languages/)
//   node tools/sense-check.js --variety 6 …      a plug needs at least 6 words per gender (default 4)
//
// Errors (the exit code is 1): bad JSON or format, a question's word not at its place in the pack, an unknown voice,
// a missing or repeated id, not six answers / options, not exactly one right answer, an unknown answer label, two
// answers or options the same, a gap count that doesn't match, a placeholder without a plug (or a plug never used),
// a plug in an option, a gender key the language doesn't have, a plug with fewer words than Variety for a gender it
// is used with, a plug list entry without its word / gender / base form, "a" or "an" right before a plug in English
// (it would give "a apple"), an unknown slot kind, a What fits? question without its reasons in the notes file.
// Warnings (worth a look): the fixed / dynamic share far from half, the one-gap share far from 30%, fewer questions than the
// recipe's default, a word with a third question while another has none, the same voice twice in a row, an answer
// over 8 words. It checks the files, not the language: the review pass stays a separate job.
const fs = require('fs'),
  path = require('path');
const root = path.join(__dirname, '..'),
  L = path.join(root, 'languages');
const rd = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const args = process.argv.slice(2);
let variety = 4;
const vi = args.indexOf('--variety');
if (vi >= 0) {
  variety = +args[vi + 1] || 4;
  args.splice(vi, 2);
}
// the voices and their current versions, from the headings in docs/voices.md: "### deadpan (v3, weight 3, she)"
const VOICES = {};
for (const m of fs
  .readFileSync(path.join(root, 'docs', 'voices.md'), 'utf8')
  .matchAll(/^### (\w+) \(v(\d+),/gm))
  VOICES[m[1]] = +m[2];
function voiceErr(v) {
  const m = /^(\w+)@(\d+)$/.exec(v || '');
  if (!m) return `voice "${v}" isn't id@version`;
  if (!(m[1] in VOICES)) return `unknown voice "${m[1]}"`;
  if (+m[2] > VOICES[m[1]]) return `${v} is newer than docs/voices.md (v${VOICES[m[1]]})`;
  return '';
}
// the genders a plug can take, from the words' `g` (docs/sense.md); English has none
const GK = { de: ['m', 'f', 'n'], sv: ['c', 'n'], es: ['m', 'f'], fr: ['m', 'f'] };
const LABELS = new Set(['right', 'refused', 'added', 'literal', 'part', 'lost']);
const words = t =>
  String(t || '')
    .split(/\s+/)
    .filter(w => /[\p{L}\p{N}]/u.test(w)).length;
const packCache = {};
function packWords(code, id) {
  const k = code + '/' + id;
  if (!(k in packCache)) {
    const p = path.join(L, code, 'packs', id + '.json');
    packCache[k] = fs.existsSync(p) ? rd(p).words || [] : null;
  }
  return packCache[k];
}
// the words a plug can take for one gender key (null = English, no gender): its own list, or words of a pack
function pool(code, spec, key) {
  if (Array.isArray(spec.list))
    return spec.list.filter(e => e && e.w && e.en && (key === null || e.g === key));
  const ws = packWords(code, spec.from) || [],
    only = Array.isArray(spec.words) ? new Set(spec.words) : null,
    not = new Set(Array.isArray(spec.not) ? spec.not : []);
  return ws.filter((w, i) => {
    if (only && !only.has(i)) return false;
    if (not.has(i)) return false;
    if (spec.tag && !(w.vb && Array.isArray(w.vb.t) && w.vb.t.includes(spec.tag))) return false;
    return key === null ? /^(a|an) /i.test(w.w || '') : w.g === key;
  });
}
const PH = /\{([A-Z])\+?\}/g,
  SL = /\{@(\w+)\}/g;
const textsOf = x => (x && typeof x === 'object' && !Array.isArray(x) ? Object.values(x) : [x]);

function checkFile(file) {
  const E = [],
    W = [];
  let D;
  try {
    D = rd(file);
  } catch (e) {
    return { E: ['bad JSON: ' + e.message], W };
  }
  const code = path.basename(path.dirname(path.dirname(file))),
    pack = path.basename(file, '.json');
  if (D.format !== 'sprakvind-sense/1') E.push(`format is "${D.format}", not sprakvind-sense/1`);
  if (D.lang !== code) E.push(`lang is "${D.lang}", the folder says ${code}`);
  if (D.pack !== pack) E.push(`pack is "${D.pack}", the file name says ${pack}`);
  if (code === 'ja') E.push('Japanese has no sense files (docs/sense.md)');
  const ws = packWords(code, pack);
  if (!ws) return { E: E.concat(`no pack languages/${code}/packs/${pack}.json`), W };
  const notesP = file.replace(/\.json$/, '.notes.json'),
    N = fs.existsSync(notesP) ? rd(notesP) : null;
  if (N && N.format !== 'sprakvind-sense-notes/1') E.push(`notes: format is "${N.format}"`);
  const notes = (N && N.notes) || {};
  const slotsP = path.join(L, code, 'slots.json'),
    slots = fs.existsSync(slotsP) ? rd(slotsP).kinds || {} : {};
  const ids = new Set(),
    perWord = {},
    keys = GK[code] || null;

  function common(q, at, kind) {
    const tag = `${at} (${q.id || 'no id'})`;
    if (!q.id || !new RegExp(`^${pack}-${kind}-\\d+$`).test(q.id))
      E.push(`${tag}: id should be ${pack}-${kind}-<n>`);
    else if (ids.has(q.id)) E.push(`${tag}: id used twice`);
    ids.add(q.id);
    if (!Number.isInteger(q.i) || !ws[q.i]) E.push(`${tag}: i ${q.i} is not a word of the pack`);
    else if (ws[q.i].w !== q.w) E.push(`${tag}: word ${q.i} is "${ws[q.i].w}", not "${q.w}"`);
    else perWord[q.i] = (perWord[q.i] || 0) + 1;
    const ve = voiceErr(q.v);
    if (ve) E.push(`${tag}: ${ve}`);
    for (const f of ['en', 'why'].concat(kind === 'st' ? ['ask'] : []))
      if (typeof q[f] !== 'string' || !q[f].trim()) E.push(`${tag}: ${f} missing (a plain string)`);
    // say: a string, or (with plugs, in a language with genders) one line per gender
    const plugs = q.plugs && typeof q.plugs === 'object' ? q.plugs : null;
    if (typeof q.say === 'string') {
      if (plugs && keys) E.push(`${tag}: with plugs, say needs one line per gender (${keys.join(', ')})`);
    } else if (q.say && typeof q.say === 'object') {
      if (!keys) E.push(`${tag}: say is keyed by gender, but ${code} has none`);
      else {
        const bad = Object.keys(q.say).filter(k => !keys.includes(k));
        if (bad.length) E.push(`${tag}: gender key(s) ${bad.join(', ')} (${code} has ${keys.join(', ')})`);
        if (!plugs) E.push(`${tag}: say is keyed by gender but there are no plugs`);
      }
      for (const [k, s] of Object.entries(q.say))
        if (typeof s !== 'string' || !s.trim()) E.push(`${tag}: say.${k} is empty`);
    } else E.push(`${tag}: say missing`);
    // placeholders and plugs
    const texts = textsOf(q.say)
      .concat([q.en, q.ask, q.why])
      .concat(kind === 'st' ? (q.answers || []).map(a => a && a.t) : [])
      .filter(s => typeof s === 'string');
    const used = new Set();
    for (const s of texts) for (const m of s.matchAll(PH)) used.add(m[1]);
    for (const s of texts)
      for (const m of s.matchAll(SL))
        if (!slots[m[1]]) E.push(`${tag}: no slot kind "${m[1]}" in slots.json`);
    for (const p of used) if (!plugs || !plugs[p]) E.push(`${tag}: {${p}} has no plug`);
    // English: never "a" / "an" right before a plug (base-language fields, or the line itself in the English course)
    const eng =
      code === 'en' ? textsOf(q.say) : [q.en, q.ask, q.why].concat((q.answers || []).map(a => a && a.t));
    for (const s of eng)
      if (typeof s === 'string' && /\b(a|an) \{[A-Z]\+?\}/i.test(s))
        E.push(`${tag}: "a"/"an" before a plug in "${s}" (use "the {A}", or {A+} with a list)`);
    if (plugs) {
      for (const [p, spec] of Object.entries(plugs)) {
        if (!used.has(p)) E.push(`${tag}: plug ${p} is never used`);
        if (spec && Array.isArray(spec.list)) {
          spec.list.forEach((e, n) => {
            if (!e || typeof e.w !== 'string' || !e.w.trim() || typeof e.en !== 'string' || !e.en.trim())
              E.push(`${tag}: plug ${p}, list entry ${n + 1} needs w and en`);
            else if (keys && !keys.includes(e.g))
              E.push(`${tag}: plug ${p}, "${e.w}" needs g (${keys.join(', ')})`);
          });
        } else if (!spec || !spec.from || !packWords(code, spec.from)) {
          E.push(`${tag}: plug ${p} has no list and no pack (from)`);
          continue;
        }
        const ks = keys ? Object.keys(q.say && typeof q.say === 'object' ? q.say : {}) : [null];
        for (const k of ks) {
          const n = pool(code, spec, k).length;
          if (n < variety)
            E.push(`${tag}: plug ${p} has ${n} word(s)${k ? ` for "${k}"` : ''}, needs ${variety}`);
        }
      }
    }
    return { tag, used, plugs };
  }

  const st = Array.isArray(D.subtext) ? D.subtext : [],
    wf = Array.isArray(D.fits) ? D.fits : [];
  let dyn = 0;
  st.forEach((q, n) => {
    const { tag, plugs } = common(q, `subtext ${n + 1}`, 'st');
    if (plugs) dyn++;
    const A = Array.isArray(q.answers) ? q.answers : [];
    if (A.length !== 6) E.push(`${tag}: ${A.length} answers, needs 6`);
    if (A.filter(a => a && a.r === 'right').length !== 1) E.push(`${tag}: needs exactly one right answer`);
    const seen = new Set();
    for (const a of A) {
      if (!a || typeof a.t !== 'string' || !a.t.trim()) {
        E.push(`${tag}: an answer has no text`);
        continue;
      }
      if (!LABELS.has(a.r)) E.push(`${tag}: label "${a.r}" (${[...LABELS].join(', ')})`);
      const k = a.t.trim().toLocaleLowerCase();
      if (seen.has(k)) E.push(`${tag}: answer "${a.t}" twice`);
      seen.add(k);
      if (words(a.t) > 8) W.push(`${tag}: answer over 8 words: "${a.t}"`);
    }
  });
  let one = 0;
  wf.forEach((q, n) => {
    const { tag } = common(q, `fits ${n + 1}`, 'wf');
    if (q.gaps !== 1 && q.gaps !== 2) E.push(`${tag}: gaps must be 1 or 2`);
    if (q.gaps === 1) one++;
    for (const s of textsOf(q.say))
      if (typeof s === 'string' && (s.match(/___/g) || []).length !== q.gaps)
        E.push(`${tag}: say has ${(s.match(/___/g) || []).length} gap(s), gaps says ${q.gaps}`);
    if (typeof q.en === 'string' && q.en.includes('___'))
      E.push(`${tag}: en should be the whole sentence, no gap`);
    const O = Array.isArray(q.options) ? q.options : [];
    if (O.length !== 6) E.push(`${tag}: ${O.length} options, needs 6`);
    const seen = new Set();
    for (const o of O) {
      if (!Array.isArray(o) || o.length !== q.gaps || o.some(x => typeof x !== 'string' || !x.trim())) {
        E.push(`${tag}: an option isn't ${q.gaps} filled gap(s): ${JSON.stringify(o)}`);
        continue;
      }
      if (o.some(x => /\{@?\w+\+?\}/.test(x)))
        E.push(`${tag}: a plug or slot in an option: ${JSON.stringify(o)}`);
      const k = o.join(' | ').toLocaleLowerCase();
      if (seen.has(k)) E.push(`${tag}: option ${JSON.stringify(o)} twice`);
      seen.add(k);
    }
    const f = notes[q.id] && notes[q.id].fails;
    if (
      !Array.isArray(f) ||
      f.length !== 6 ||
      f[0] !== '' ||
      f.slice(1).some(x => typeof x !== 'string' || !x.trim())
    )
      E.push(`${tag}: the notes file needs fails: ["", and a reason for each of the 5 wrong options]`);
  });
  for (const id of Object.keys(notes)) if (!ids.has(id)) W.push(`notes: ${id} is not a question in the file`);
  // the shares, the volume, the spread over the words, the voices
  if (st.length) {
    const share = (st.length - dyn) / st.length;
    if (share < 0.35 || share > 0.65)
      W.push(`subtext: ${st.length - dyn} fixed, ${dyn} dynamic (the default is half and half)`);
  }
  if (wf.length) {
    const share = one / wf.length;
    if (share < 0.15 || share > 0.45)
      W.push(`fits: ${one} with one gap, ${wf.length - one} with two (the default is 30% with one gap)`);
  }
  const want = Math.max(35, ws.length);
  for (const [name, list] of [
    ['subtext', st],
    ['fits', wf]
  ])
    if (list.length && list.length < want)
      W.push(`${name}: ${list.length} questions, the default is ${want}`);
  const counts = ws.map((_, i) => perWord[i] || 0);
  if (counts.some(c => c >= 3) && counts.some(c => c === 0))
    W.push(`a word has 3+ questions while ${counts.filter(c => c === 0).length} word(s) have none`);
  for (const list of [st, wf])
    for (let n = 1; n < list.length; n++)
      if (list[n].v && list[n - 1].v && list[n].v.split('@')[0] === list[n - 1].v.split('@')[0])
        W.push(`${list[n].id}: the same voice as the question before`);
  return { E, W };
}

let files = args.length
  ? args.map(a => path.resolve(a))
  : fs
      .readdirSync(L)
      .filter(c => fs.existsSync(path.join(L, c, 'sense')))
      .flatMap(c =>
        fs
          .readdirSync(path.join(L, c, 'sense'))
          .filter(f => f.endsWith('.json') && !f.endsWith('.notes.json'))
          .map(f => path.join(L, c, 'sense', f))
      );
files = files.filter(f => !f.endsWith('.notes.json'));
let bad = 0;
for (const f of files) {
  const { E, W } = checkFile(f),
    rel = path.relative(root, f);
  console.log(
    `${rel}: ${E.length ? E.length + ' error(s)' : 'ok'}${W.length ? `, ${W.length} warning(s)` : ''}`
  );
  for (const e of E) console.log('  error: ' + e);
  for (const w of W) console.log('  warning: ' + w);
  if (E.length) bad = 1;
}
if (!files.length) console.log('no sense files yet');
process.exit(bad);
