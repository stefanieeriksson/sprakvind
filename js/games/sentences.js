// games/sentences.js: Trains ("trn"): put the word carriages in order to rebuild an example sentence; the engine pulls it away.
//
// The sentences are the example sentences of the unlocked packs; with packs picked in the Library, only those packs'
// sentences (each has at least one of their words). Sentences seen lately (S.sntr) come last, so they don't repeat.
// The start screen (a station: the train coming in carries a real sentence) picks their length (SNTLEN: 3–4, 4–6,
// 5–9 or 9–14 words, Extra long since 18 Dec 2026; Japanese, whose words are longer: 2–3, 3–4, 4+, no Extra long). Tap a crate (or press its number: a crate keeps its
// number) to add it as a carriage, tap a carriage (or Backspace) to send it back, then Check. The crates have no
// capital at the start and no full stop; the train shows them (a capital on the first word, the end mark after the
// last). Options (S.hide.trn): read the sentence aloud at the start, show the translation at the start (otherwise
// after you answer). Only the original order counts.
// Word progress (Dec 2026, her rule): only with packs picked in the Library. A train right first time is half a right
// answer for the word whose example sentence it is (two halves move the word up one step: S.b[id].h holds a half);
// a wrong order never counts against it. With no pick (all packs) it doesn't count at all. A chip for every 3 right.
// How many trains: 4, 7, 12, 20 or Endless (-1: three lives, a wrong order costs one; S.bests.trn is the most trains
// right in one Endless game). The scene (sky, hills, track, a meadow for the crates) has a time of day (SNTTOD, on
// the stage as data-tod): a set of 4–20 keeps one, picked at random; Endless starts at sunrise and moves on to the
// next time every 7–10 trains, round and round.
// (Dec 2026: a Snake look was tried next to this one and dropped.)
// Mode (Dec 2026, in the start bar): Translate (as above) or Question: a question in the language (its "q" in the pack,
// [question, meaning]) and you answer it with the words given; the word's example sentence is the answer (every pack in
// every language). Test mode adds Voices: the voiced sentences (games/trains-voices.js). How tricky? (Easy, Medium,
// Hard, Expert: extra word carriages) and
// how the levels unlock are in games/trains-tricky.js. Word mode (30 Dec 2026) and the one retry after a miss, in every mode:
// games/trains-words.js.
const SNTMODE = [
  ['tr', 'Translate'],
  ['q', 'Question'],
  ['w', 'Word'] // spell a word: games/trains-words.js (only the languages it has)
];
const sntHasQ = () => C.some(c => c.q);
// Other right word orders (Dec 2026): the word's "xa" (the same words in another order, e.g. a time phrase moved:
// "Vi äter glass på sommaren." for "På sommaren äter vi glass."), and two words joined by "and" at the end swapped
// ("små och gröna" / "gröna och små"). Compared without capitals, as tiles.
const SNTAND = {
  es: ['y', 'e', 'o'],
  de: ['und', 'oder'],
  sv: ['och', 'eller'],
  fr: ['et', 'ou'],
  en: ['and', 'or']
};
function sntTiles(t) {
  const raw = sntToks(t);
  if (!raw.length) return [];
  raw[0] = raw[0].replace(/^[¿¡]+/, '');
  raw[raw.length - 1] = raw[raw.length - 1].replace(SNTEND, '');
  return raw;
}
function sntOrders(c, toks) {
  const low = a => a.map(t => t.toLocaleLowerCase(LANG.code)).join('\u0001'),
    out = new Set([low(toks)]);
  for (const a of c.xa || []) out.add(low(sntTiles(a)));
  const n = toks.length,
    plain = t => /^[\p{L}\p{N}’'-]+$/u.test(t);
  if (
    n >= 3 &&
    (SNTAND[LANG.code] || []).includes(toks[n - 2].toLocaleLowerCase(LANG.code)) &&
    plain(toks[n - 3]) &&
    plain(toks[n - 1])
  ) {
    const s = toks.slice();
    [s[n - 3], s[n - 1]] = [s[n - 1], s[n - 3]];
    out.add(low(s));
  }
  return out;
}
const SNTSIZES = [
  [4, 'Quick'],
  [7, 'Small'],
  [12, 'Medium'],
  [20, 'Large'],
  [-1, 'Survival']
];
const SNTTOD = [
  ['dawn', 'Sunrise'],
  ['noon', 'Noon'],
  ['aft', 'Afternoon'],
  ['dusk', 'Sunset'],
  ['night', 'Night']
];
const sntTodIn = () => 7 + Math.floor(Math.random() * 4); // trains until the next time of day (Endless)
// the scene behind the train: the sun (or moon and stars) and two rows of hills; the colours come from data-tod
const SNT_SKY =
  '<span class="sntsky" aria-hidden="true"><i class="sntsun"></i><i class="sntstars"></i><i class="sntcl c1"></i><i class="sntcl c2"></i><svg viewBox="0 0 1000 100" preserveAspectRatio="none"><path class="h1" d="M0 100V52C90 20 190 22 300 46S470 70 560 40 760 14 860 38 960 50 1000 44V100z"/><path class="h2" d="M0 100V74C120 52 240 58 360 72S560 86 680 66 880 58 1000 70V100z"/></svg></span>';
const SNTLEN = {
  s: [3, 4, 'Short', '3–4 words'],
  m: [4, 6, 'Medium', '4–6 words'],
  l: [5, 9, 'Long', '5–9 words'],
  xl: [9, 14, 'Extra long', '9–14 words'] // her choice, 18 Dec 2026: 14 so a train still fits the screen (not ja)
};
const SNTLEN_JA = { s: [2, 3], m: [3, 4], l: [4, 9] };
const SNTM = ['trn'];
// the words of a sentence, one per carriage. Punctuation standing alone (French "facile !", "noir :", "« Tu") is never
// a carriage of its own (it was an empty one: bug report 13 Dec 2026): an opening mark joins the next word, the rest the
// word before.
const SNTPUN = /^[^\p{L}\p{N}]+$/u,
  SNTOPEN = /^[«¿¡„‚“‘(\[]+$/;
// the end mark of a sentence, with the space French puts before it ("facile !")
const SNTEND = /\s*[.!?。！？…]+$/;
function sntToks(t) {
  const out = [];
  let open = '';
  for (const w of String(t || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)) {
    if (!SNTPUN.test(w)) {
      out.push(open + w);
      open = '';
    } else if (out.length && !SNTOPEN.test(w)) out[out.length - 1] += ' ' + w;
    else open += w + ' ';
  }
  if (open) out.length ? (out[out.length - 1] += ' ' + open.trim()) : out.push(open.trim());
  return out;
}
// the first letter of a word, after any opening mark ("« Tu"), in lower or upper case
const sntCase = (t, up) =>
  t.replace(/\p{L}/u, ch => (up ? ch.toLocaleUpperCase(LANG.code) : ch.toLocaleLowerCase(LANG.code)));
// the Library's picked packs (shared by the Study Hall, the Casino and Run), if any; or the new packs ("Play it now")
const sntPicked = () => playNew || tIds(((S.setup || {}).cards || {}).t).filter(tOk);
// the sentences to build: one per word, no repeats; the ones not seen lately first, in a random order
function sntPool(len, qm, vm) {
  let [lo, hi] = ((LANG.script === 'kana' ? SNTLEN_JA : SNTLEN)[len] || SNTLEN.m).slice(0, 2);
  const pk = sntPicked(),
    open = pk.length ? openIn(pk) : openC(),
    from = vm ? tvoPool(open, vm) : qm ? open : open.map(tslSwap), // Translate: slot swaps (games/trains-slots.js)
    // Voiced only (Test mode): the voiced sentences, every length (games/trains-voices.js)
    seen = new Set(),
    out = [];
  // Voiced only: every length, but the ones that fit the length picked come first (her wish, 18 Dec 2026)
  const [plo, phi] = [lo, hi],
    fit = c => {
      const n = sntToks(c.x[0]).length;
      return n >= plo && n <= phi;
    };
  if (vm) [lo, hi] = [1, 99];
  for (const c of mix(from.slice())) {
    const t = (c.x || [])[0],
      n = sntToks(t).length;
    if (!t || !c.x[1] || n < lo || n > hi || seen.has(c.ox || t) || (qm && !c.q)) continue;
    seen.add(c.ox || t);
    out.push(c);
  }
  const R = new Set(S.sntr || []);
  const fresh = out.filter(c => !R.has(c.ox || c.x[0])).concat(out.filter(c => R.has(c.ox || c.x[0])));
  return vm ? fresh.filter(fit).concat(fresh.filter(c => !fit(c))) : fresh;
}
// the start screen's station: hills, the sun, a station, and the train coming in with a real sentence on board
function sntHero(words) {
  const W = (words.length ? words : ['·', '·', '·']).slice(0, 6),
    ws = W.map(w => Math.max(64, w.length * 11 + 28)),
    gap = 12,
    front = 500,
    total = ws.reduce((t, w) => t + w + gap, 0);
  let x = front - total;
  const cars = W.map((w, i) => {
    const cw = ws[i],
      g = `<g class="car"><rect x="${x}" y="150" width="${cw}" height="40" rx="6" fill="${['#ffd23f', '#8fd0ff', '#9be3a6', '#ffb3a6', '#d9b8ff', '#ffd9a0'][i % 6]}" stroke="#2b2233" stroke-width="3"/><text x="${x + cw / 2}" y="176" text-anchor="middle" lang="${LANG.code}">${esc(w)}</text><circle cx="${x + 16}" cy="194" r="8" fill="#3a3540" stroke="#8a8f98" stroke-width="3"/><circle cx="${x + cw - 16}" cy="194" r="8" fill="#3a3540" stroke="#8a8f98" stroke-width="3"/><path d="M${x + cw} 178h${gap}" stroke="#2b2233" stroke-width="3"/></g>`;
    x += cw + gap;
    return g;
  }).join('');
  return `<svg class="snhero" viewBox="0 0 800 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="snsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd3ff"/><stop offset="1" stop-color="#fff1d6"/></linearGradient></defs><rect width="800" height="230" fill="url(#snsky)"/><circle cx="690" cy="58" r="44" fill="#ffe7a3" opacity=".6"/><circle cx="690" cy="58" r="30" fill="#ffd166"/><g class="cloud" fill="#fff"><ellipse cx="120" cy="50" rx="44" ry="15"/><ellipse cx="150" cy="40" rx="28" ry="14"/></g><g class="cloud c2" fill="#fff" opacity=".85"><ellipse cx="420" cy="34" rx="36" ry="12"/><ellipse cx="444" cy="27" rx="22" ry="11"/></g><path d="M0 150c90-60 190-70 300-34s200 20 300-20 160-20 200 0v134H0z" fill="#b7e0a8"/><path d="M0 182c120-34 240-40 380-18s260 10 420-10v76H0z" fill="#8fcf86"/><g fill="#5fae5a" stroke="#3c7d3a" stroke-width="2"><circle cx="90" cy="150" r="16"/><circle cx="240" cy="142" r="12"/><circle cx="330" cy="152" r="14"/></g><g stroke="#2b2233" stroke-width="3" stroke-linejoin="round"><path d="M612 196V120h160v76z" fill="#fff4e0"/><path d="M600 122l92-36 92 36z" fill="#e5413b"/><rect x="636" y="140" width="30" height="30" rx="3" fill="#bfe6ff"/><rect x="718" y="140" width="30" height="56" rx="3" fill="#c98b5a"/><circle cx="692" cy="108" r="11" fill="#fff"/><path d="M692 101v7l5 3" fill="none" stroke-width="2.5"/></g><text class="snsign" x="692" y="134" text-anchor="middle">${esc(LANG.native || LANG.name)}</text><path d="M0 198h800" stroke="#9e9a92" stroke-width="10"/><path d="M0 214h800" stroke="#8a6b4a" stroke-width="4"/><path d="${Array.from({ length: 40 }, (_, i) => `M${i * 20 + 4} 218h10`).join('')}" stroke="#a5876a" stroke-width="6"/><g class="herotrain">${cars}<g transform="translate(${front} 132) scale(1.05)">${SNT_ENGINE_G}</g><g class="puffs" fill="#fff"><circle class="puff" cx="${front + 70}" cy="122" r="9"/><circle class="puff p2" cx="${front + 64}" cy="112" r="7"/><circle class="puff p3" cx="${front + 72}" cy="104" r="5"/></g></g></svg>`;
}
// the start screen's "Today's cargo" line: the Library pick, or all unlocked packs (kept up to date by onPick)
const sntFrom = (pk, w) =>
  w
    ? pk.length
      ? `Today’s cargo: words from your Library pick, ${esc(tName(pk.join('+')))}.`
      : 'Today’s cargo: words from all your unlocked packs. They count for word progress when you pick packs in the Library.'
    : pk.length
      ? `Today’s cargo: sentences from your Library pick, ${esc(tName(pk.join('+')))}.`
      : 'Today’s cargo: sentences from all your unlocked packs. Pick packs in the Library to practise those.';
function sntSetup(cfg) {
  const pk = sntPicked(),
    hasQ = sntHasQ(),
    wm = cfg.md === 'w' && trwHas(),
    open = trOpen(pk, wm);
  if (!wm && (cfg.md !== 'q' || !hasQ)) cfg.md = 'tr';
  cfg.wm = wm; // the levels that are shown
  if (cfg.t === 'xl' && LANG.script === 'kana') cfg.t = 'l';
  if (trLv(cfg.d) > open) cfg.d = TRLV[open][0];
  const sample = (sntPool(cfg.t)[0] || { x: [''] }).x[0];
  return {
    html: `<h3 class="snttl">Trains</h3><div class="snh">${sntHero(sntToks(sample))}<div class="snhb"><p id="snlede">Every word is a carriage. Put them in the right order to make a sentence in ${esc(LANG.name)}, and the engine pulls your train out of the station. Hear it, read the translation, then tap the crates in order.</p><p class="snfrom">${sntFrom(pk)}</p></div></div>
 <div class="sntrow"><div id="snlen"><h4 id="snl">How long a train?</h4><div class="seg sntix" role="group" aria-labelledby="snl" data-k="t">${Object.entries(
   SNTLEN
 )
   .filter(([v]) => v !== 'xl' || LANG.script !== 'kana')
   .map(
     ([v, [, , l, d]]) =>
       `<button data-v="${v}" aria-pressed="${cfg.t === v}"><b>${l}</b><span>${d}</span></button>`
   )
   .join('')}</div></div>
 <div><h4 id="snz">How many questions?</h4><div class="seg sntix" role="group" aria-labelledby="snz" data-k="n">${SNTSIZES.map(([v, l]) => `<button data-v="${v}" aria-pressed="${v === cfg.n}" aria-label="${v < 0 ? 'Survival: play until you lose all three lives' : `${v} questions`}"><b>${v < 0 ? '∞' : v}</b>${v < 0 ? `<span>${l}</span>` : ''}</button>`).join('')}</div></div></div>
 <h4 id="sntd">How tricky?</h4><div class="seg sntix trlv" role="group" aria-labelledby="sntd" data-k="d">${sntLevels(cfg, open)}</div><p class="hh trnote" id="trlvn"></p><div id="trnext">${trNextHTML(pk, wm)}</div>${S.petTest ? `<div class="hctl trvo">${vrSeg(cfg)}</div>` : ''}
 ${hideCtl('trn')}<div class="gofoot trgo"><span class="gico trgico" aria-hidden="true"><svg viewBox="0 0 92 60">${SNT_ENGINE_G}</svg></span><div class="pinfo"><b id="dsum"></b><span id="sinfo"></span></div><div class="seg trmd" role="group" aria-label="Mode" data-k="md">${SNTMODE.filter(
   ([v]) => v !== 'w' || trwHas()
 )
   .map(
     ([v, l]) =>
       `<button data-v="${v}" aria-pressed="${cfg.md === v}"${v === 'q' && !hasQ ? ` disabled title="Question mode is coming later for ${esc(LANG.name)}"` : ''}>${l}</button>`
   )
   .join('')}</div><button class="pri go" id="sgo"></button></div>`,
    upd: cfg => {
      const n = cfg.n;
      sntModeUpd(cfg);
      $('#sgo').textContent = 'All aboard' + (n > 0 ? ` · ${n} trains` : ' · Survival');
      $('#dsum').textContent =
        n > 0
          ? `${n} questions, about ${cfg.md === 'w' ? minsRange(n, 12, 25) : minsRange(n, 20, 35)} minutes`
          : 'Survival, as long as your lives last';
      $('#sinfo').textContent =
        n > 0
          ? 'A chip for every 3 right.'
          : 'Three lives: a second miss on the same train costs one. The day goes by as you play. A chip for every 3 right.';
    }
  };
}
// the four tickets of How tricky?
const sntLevels = (cfg, open) =>
  TRLV.map(([v, l, d], i) => {
    const what = cfg.wm ? TRW_LV[v] : d;
    return `<button data-v="${v}" aria-pressed="${cfg.d === v}"${i > open ? ' disabled' : ''} aria-label="${l}: ${i > open ? 'locked' : what}" title="${i > open ? 'Locked' : what}"><b>${i > open ? '🔒' : i + 1}</b><span>${l}</span></button>`;
  }).join('');
// Word mode has levels and options of its own: swap them when the mode changes (od: the level of the other kind)
function sntModeUpd(cfg) {
  const w = cfg.md === 'w',
    pk = sntPicked();
  if (w !== cfg.wm) {
    [cfg.d, cfg.od] = [cfg.od || 'e', cfg.d];
    cfg.wm = w;
    const open = trOpen(pk, w);
    if (trLv(cfg.d) > open) cfg.d = TRLV[open][0];
    $('#stage [data-k="d"]').innerHTML = sntLevels(cfg, open);
    $('#trnext').innerHTML = trNextHTML(pk, w);
  }
  $('#snlen').hidden = w;
  $('#trlvn').textContent = w ? TRW_LV[cfg.d] + '.' : '';
  $('#snlede').textContent = w
    ? `Every carriage is a piece of a word. Put them in the right order to spell the word in ${LANG.name}, and the engine pulls your train out of the station.`
    : `Every word is a carriage. Put them in the right order to make a sentence in ${LANG.name}, and the engine pulls your train out of the station. Hear it, read the translation, then tap the crates in order.`;
  const from = $('#stage .snfrom');
  if (from) from.innerHTML = sntFrom(pk, w);
  // the options: What you get belongs to Word mode, the other two to the sentences
  for (const [k, on] of [
    ['say', !w],
    ['tr', !w],
    ['ask', w && canSpeak()]
  ])
    for (const e of [$('#h-trn-' + k), $(`#stage [data-hk="${k}"]`)])
      if (e) e.style.display = on ? '' : 'none';
  const note = $('#stage .hctl[data-hm] .hh');
  if (note) note.style.display = w ? 'none' : '';
  const vo = $('#stage .trvo');
  if (vo) vo.style.display = w ? 'none' : '';
}
SUI.trn = cfg => sntSetup(cfg);
// the engine at the front of the train (on the right): it moves along as the sentence grows
const SNT_ENGINE_G =
  '<g stroke="#2b2233" stroke-width="2.5" stroke-linejoin="round"><path d="M14 46V14h22v32z" fill="#e5413b"/><path d="M10 12h30v6H10z" fill="#2b2233"/><rect x="19" y="20" width="12" height="10" rx="2" fill="#bfe6ff"/><path d="M36 46V26h38c6 0 8 4 8 8v12z" fill="#2f6fe0"/><path d="M62 26V14h8v12z" fill="#3a3540"/><path d="M82 46l8 8H76z" fill="#ffd23f"/><circle cx="80" cy="36" r="3" fill="#ffd23f"/></g><g class="smoke" fill="#e8e8ee"><circle cx="66" cy="8" r="5"/><circle cx="58" cy="4" r="4"/></g><g fill="#3a3540" stroke="#8a8f98" stroke-width="3"><circle cx="26" cy="50" r="7"/><circle cx="50" cy="50" r="6"/><circle cx="68" cy="50" r="6"/></g>';
const SNT_ENGINE = `<svg class="sntfront" viewBox="0 0 92 60" aria-hidden="true">${SNT_ENGINE_G}</svg>`;
let sb = null;
function trnGo(cfg) {
  sntGo(cfg, 'trn');
}
function sntGo(cfg, m) {
  let endless = cfg.n === -1,
    n = endless ? 20 : cfg.n;
  const wm = cfg.md === 'w' && trwHas(),
    qm = cfg.md === 'q' && sntHasQ(),
    vm = !wm && tvoOn(cfg) && vrMode(cfg), // Voiced only (Test mode): fetch the voiced files first (games/trains-voices.js)
    pk = sntPicked();
  if (vm) {
    const open = pk.length ? openIn(pk) : openC();
    if (tvoNeed(open)) return void tvoLoad(open).then(() => sntGo(cfg, m));
  } else if (!qm && !wm && tslNeed()) return void tslLoad().then(() => sntGo(cfg, m)); // the slot lists first
  if (trLv(cfg.d) > trOpen(pk, wm)) cfg.d = TRLV[trOpen(pk, wm)][0];
  const pool = wm ? trwPool() : sntPool(cfg.t, qm && !vm, vm);
  if (!pool.length)
    return toast(
      wm
        ? 'No words in your packs yet'
        : vm === 'new'
          ? 'Every voiced sentence here is marked already'
          : vm
            ? 'No voiced sentences in these packs yet'
            : qm
              ? 'No questions in these packs yet'
              : 'No sentences in your packs yet'
    );
  if (vm === 'all' || vm === 'new') [n, endless] = [pool.length, false]; // one game with every one
  // Voiced only keeps the pool's order (the ones that fit the length first, each group already shuffled)
  const q =
    vm && pool.length >= n
      ? pool.slice(0, n)
      : fillSet(pool.slice(0, Math.max(n, Math.min(pool.length, n * 2))), n);
  if (!wm) sntSeen(q);
  sb = {
    m,
    cfg,
    t: '',
    n: q.length,
    q,
    i: 0,
    ans: 0,
    right: 0,
    miss: [],
    pick: pk.length > 0,
    pk,
    qm: qm && !vm,
    wm,
    vm,
    endless
  };
  if (endless) Object.assign(sb, { lives: 3, tod: 0, todIn: sntTodIn() });
  else sb.tod = Math.floor(Math.random() * SNTTOD.length);
  inProg = m;
  look(m);
  sntNext();
}
// remember them, so the next sets start with other sentences
function sntSeen(q) {
  S.sntr = (S.sntr || [])
    .filter(t => !q.some(c => (c.ox || c.x[0]) === t))
    .concat(q.map(c => c.ox || c.x[0]))
    .slice(-150);
}
// Endless: more sentences before the queue runs out (the ones not just played first)
function sntTopUp(s) {
  if (s.i < s.q.length - 3) return;
  if (s.wm) {
    const was = new Set(s.q.slice(-20).map(c => c.id)),
      all = trwPool(),
      next = all.filter(c => !was.has(c.id)).slice(0, 20);
    s.q.push(...(next.length ? mix(next) : fillSet(all, 10)));
    s.n = s.q.length;
    return;
  }
  const last = new Set(s.q.slice(-30).map(c => c.ox || c.x[0])),
    pool = sntPool(s.cfg.t, s.qm),
    b = pool.filter(c => !last.has(c.ox || c.x[0])).slice(0, 20);
  const add = b.length ? b : fillSet(pool, 10);
  sntSeen(add);
  s.q.push(...add);
  s.n = s.q.length;
}
function sntNext() {
  const s = sb;
  if (s.endless) {
    if (s.lives <= 0) return sntEnd();
    sntTopUp(s);
    // the day goes by: the next time of day every 7–10 trains
    if (s.i && --s.todIn <= 0) {
      s.tod = (s.tod + 1) % SNTTOD.length;
      s.todIn = sntTodIn();
    }
  }
  if (s.i >= s.n) return sntEnd();
  stageEl.dataset.tod = SNTTOD[s.tod][0];
  const c = s.q[s.i],
    w = s.wm ? trwTiles(c, s.cfg.d) : null, // Word mode: the pieces of a word (games/trains-words.js)
    raw = w ? w.toks : sntToks(c.x[0]),
    lead = (raw[0].match(/^[¿¡]+/) || [''])[0],
    end = (raw[raw.length - 1].match(SNTEND) || [''])[0],
    toks = raw.slice();
  // the tiles: no opening ¿ ¡, no capital on the first word, no end mark (the sentence shows them when placed)
  toks[0] = toks[0].slice(lead.length);
  if (LANG.script !== 'kana' && !w) toks[0] = sntCase(toks[0]);
  toks[toks.length - 1] = toks[toks.length - 1].slice(0, toks[toks.length - 1].length - end.length);
  // the extra words for this level (games/trains-tricky.js); the tiles are the sentence's words, then the extras
  const all = toks.concat(w ? w.extra : trExtras(toks, s.cfg.d, s.qm, c));
  // shuffle until the order differs from the sentence (when it can)
  let order = all.map((t, k) => k);
  for (let k = 0; k < 12; k++) {
    order = mix(order.slice());
    if (order.some((o, j) => all[o] !== toks[j])) break;
  }
  const trOn = hideOf('trn', 'tr') === 'on',
    ask = s.qm ? c.q : c.x; // what's shown and read aloud: the question, or the sentence to rebuild
  s.cur = { c, toks, all, order, picked: [], lead, end, ask, ok: w ? trwOk(c) : sntOrders(c, toks), w: !!w };
  $('#stage').innerHTML =
    progHTML(
      s,
      s.endless
        ? `Trains · Survival · <span class="sntod">${SNTTOD[s.tod][1]}</span> <span class="sntlv" role="img" aria-label="${s.lives} of 3 lives">${'♥'.repeat(s.lives)}<i>${'♥'.repeat(3 - s.lives)}</i></span>`
        : 'Trains',
      'Train'
    ) +
    (w
      ? trwHead(c)
      : `<div class="sntq${s.qm ? ' sntqq' : ''}">${c.vr ? tvoTag(c) : ''}${spk(ask[0], true, 'Q')}${s.qm ? `<p class="sntask" lang="${LANG.code}">${esc(ask[0])}</p>` : ''}<p class="sntt">${trOn ? esc(ask[1]) : s.qm ? '<em>Answer with the words below.</em>' : '<em>Listen, then build the sentence.</em>'}</p></div>`) +
    `<div class="sntscene${w ? ' trw' : ''}">${SNT_SKY}<div class="sntans th-train" id="sntans" aria-label="${w ? 'Your word' : 'Your sentence'}" aria-live="polite"></div>` +
    `<div class="sntbank th-train" id="sntbank" role="group" aria-label="${w ? 'Pieces to place' : 'Words to place'}"></div></div>` +
    `<div class="act"><div class="nx"><div class="na">${c.vr ? '<button id="sntskip" title="Show the sentence without answering (Test mode)">Skip</button>' : ''}<button id="sntclr">Clear</button><button class="pri" id="sntck" disabled>Check</button></div></div></div><div class="sntres" id="sntres"></div>`;
  sntDraw();
  $('#stage .sntans').onclick = e => {
    const b = e.target.closest('[data-pk]');
    if (!b || s.cur.done) return;
    sntTake(s.cur, +b.dataset.pk);
    sntDraw();
  };
  $('#stage .sntbank').onclick = e => {
    const b = e.target.closest('[data-tk]');
    if (!b || s.cur.done || b.disabled) return;
    sntAdd(s.cur, +b.dataset.tk);
    sntDraw();
  };
  $('#sntclr').onclick = () => {
    if (s.cur.done) return;
    sntWipe(s.cur);
    sntDraw();
  };
  $('#sntck').onclick = sntCheck;
  if (c.vr) {
    vrBind($('#stage .sntq'), [c.vr], sntOnFor(s.cur)); // Approve / Drop above the train: marks it and goes on (core/voiced.js)
    $('#sntskip').onclick = sntSkip;
  }
  if (w ? trwAsk() !== 'en' : hideOf('trn', 'say') === 'on') say(w ? c.es : ask[0]);
}
// after Approve or Drop (Test mode): on to the next train, answered or not (it counts neither way if not)
function sntOn() {
  const s = sb;
  if (!s || !s.cur || $('#stage .sntq') === null) return;
  s.i++;
  if (s.endless && s.lives <= 0) s.n = s.i;
  sntNext();
}
const sntOnFor = cu => () => sb && sb.cur === cu && sntOn(); // only once per train
// Skip (Test mode, a voiced train; her wish, 18 Dec 2026): shows the sentence without answering, so she can review it
// and go on; it counts neither way
function sntSkip() {
  const s = sb,
    cu = s.cur;
  if (!cu || cu.done) return;
  cu.done = true;
  cu.picked = cu.toks.map((t, k) => k);
  sntDraw();
  $('#stage .sntt').innerHTML = esc(cu.ask[1]);
  const over = s.endless ? s.lives <= 0 : s.i + 1 >= s.n;
  $('#stage .act .na').innerHTML = B('nx', over ? (s.endless ? 'Game over' : 'See results') : 'Next', 1);
  $('#sntres').innerHTML = res(
    '',
    'Skipped',
    `<span lang="${LANG.code}">${esc(cu.c.x[0])}</span> ${spk(cu.c.x[0])}${cu.c.vr ? tvoTag(cu.c) : ''}`
  );
  if (cu.c.vr) vrBind($('#sntres'), [cu.c.vr], sntOnFor(cu)); // Approve / Drop on the answer too: marks it and goes on
  $('#nx').onclick = () => {
    s.i++;
    sntNext();
  };
  $('#nx').focus();
}
function sntDraw() {
  const s = sb,
    cu = s.cur,
    L = LANG.code;
  const xtra = cu.all.length > cu.toks.length,
    full = xtra ? cu.done : cu.picked.length === cu.toks.length, // with extras the end mark would give the length away
    look = (t, j) => {
      // how the word looks in the sentence: a capital (and ¿ ¡) on the first, the end mark after the last
      if (cu.w) return t;
      if (j === 0) t = cu.lead + (LANG.script === 'kana' ? t : sntCase(t, true));
      if (full && j === cu.toks.length - 1) t += cu.end;
      return t;
    };
  // the answer is in: which carriages were right, and the right train under yours when it wasn't
  const good = cu.done && !cu.right ? sntGood(cu) : null,
    fix = good && (good.size < cu.toks.length || good.size < cu.picked.length),
    end = ok => (ok ? ' ok' : ' no');
  $('#sntans').classList.toggle('again', !!cu.tried && !cu.done);
  // the carriages, then the engine at the front (on the right): it moves along as the train grows
  $('#sntans').innerHTML =
    (cu.picked.length
      ? cu.picked
          .map((k, j) =>
            k === null
              ? `<button type="button" class="stile gap" data-pk="${j}" style="--i:${j}" aria-label="A gap: the next crate goes here"></button>`
              : k === cu.hint && !cu.done
                ? `<span class="stile ok" style="--i:${j}" lang="${L}">${SNT_MARK(true)}${esc(look(cu.all[k], j))}</span>`
                : `<button type="button" class="stile${cu.done ? end(!good || good.has(j)) : ''}" data-pk="${j}" style="--i:${j}" lang="${L}"${cu.done ? ' disabled' : ''}>${cu.done ? SNT_MARK(!good || good.has(j)) : ''}${esc(look(cu.all[k], j))}</button>`
          )
          .join('')
      : '') + SNT_ENGINE;
  $('#sntbank').classList.toggle('fix', !!fix);
  if (fix)
    $('#sntbank').innerHTML =
      `<p>The correct train</p><div class="sntans th-train">${cu.toks.map((t, j) => `<span class="stile ok" lang="${L}">${esc(look(t, j))}</span>`).join('')}${SNT_ENGINE}</div>`;
  // each tile keeps its number (its key) wherever the others go
  else
    $('#sntbank').innerHTML = cu.order
      .map(
        (k, n) =>
          `<button type="button" class="stile" data-tk="${k}"${n < 9 ? ` data-n="${n + 1}" aria-keyshortcuts="${n + 1}"` : ''} lang="${L}"${cu.picked.includes(k) || cu.done ? ' disabled' : ''}>${n < 9 ? `<kbd class="snk" aria-hidden="true">${n + 1}</kbd>` : ''}${esc(cu.all[k])}</button>`
      )
      .join('');
  const ck = $('#sntck');
  if (ck) ck.disabled = !sntReady(cu);
}
// half a right answer: the second half moves the word up like a right answer anywhere else (record in core/state.js)
function sntHalf(c) {
  const x = S.b[c.id];
  if (x && x.h) record(c, true);
  else {
    S.b[c.id] = Object.assign({}, box(c.id), { h: 1 });
    if (!x) S.b[c.id].d = Date.now(); // a new word: due now, like any word not seen yet
    save();
  }
}
function sntCheck() {
  const s = sb,
    cu = s.cur;
  if (!sntReady(cu)) return;
  const got = sntRight(cu), // right now
    ok = got && !cu.tried; // … and the first time: only that counts
  if (!got && !cu.tried) return sntRetry(s); // one more try (games/trains-words.js)
  cu.right = got;
  cu.done = true;
  beep(got);
  if (!got && s.endless) s.lives--;
  if (ok && s.pick) sntHalf(cu.c);
  scored(s, ok);
  sntDraw();
  $('#sntans').classList.remove('bump');
  void $('#sntans').offsetWidth;
  $('#sntans').classList.add(got ? 'go' : 'bump'); // the train drives off; a wrong order jolts
  $('#stage .sntt').innerHTML = esc(cu.w ? cu.c.en : cu.ask[1]);
  if (cu.w && autoSay !== 'none' && canSpeak()) say(cu.c.es);
  const over = s.endless ? s.lives <= 0 : s.i + 1 >= s.n;
  $('#stage .act .na').innerHTML = B('nx', over ? (s.endless ? 'Game over' : 'See results') : 'Next', 1);
  if (s.endless) {
    const lv = $('#stage .sntlv');
    lv.innerHTML = `${'♥'.repeat(s.lives)}<i>${'♥'.repeat(3 - s.lives)}</i>`;
    lv.setAttribute('aria-label', `${s.lives} of 3 lives`);
  }
  $('#sntres').innerHTML = res(
    got ? 'good' : 'bad',
    got
      ? ok
        ? 'Correct'
        : 'Correct on the second try'
      : s.endless
        ? `Not quite · ${s.lives ? '−1 life' : 'out of lives'}`
        : 'Not quite',
    cu.w
      ? trwAnswer(cu.c)
      : `<span lang="${LANG.code}">${esc(cu.c.x[0])}</span> ${spk(cu.c.x[0])}${cu.c.vr ? tvoTag(cu.c) : ''}`
  );
  if (cu.c.vr) vrBind($('#sntres'), [cu.c.vr], sntOnFor(cu)); // Approve / Drop on the answer too: marks it and goes on
  $('#nx').onclick = () => {
    s.i++;
    if (s.endless && s.lives <= 0) s.n = s.i; // the game ends here
    sntNext();
  };
  $('#nx').focus();
}
// The end screen (Dec 2026, "Station" picked from four looks): the train brings the score into the station, a round
// score medal, the stats, the unlock banner when a level opened, and the level line (what this game did toward the
// next How tricky? level, games/trains-tricky.js).
function sntEnd() {
  const s = sb;
  inProg = null;
  stageEl.style.minHeight = '';
  delete stageEl.dataset.tod;
  const earned = chipsEarned(Math.floor(s.right / 3)),
    r = trAfter(s); // a perfect game may tick a size or open the next How tricky? level
  // Survival: the most trains right in one game (per language, like Run's best)
  const best = s.endless && s.right > (S.bests.trn || 0);
  if (best) {
    S.bests.trn = s.right;
    save();
  }
  look(s.m);
  s.endv = { earned, r, best };
  $('#stage').innerHTML = `<div id="sntendv">${sntEndHTML(s)}${vrBar()}</div>` + endBtns(s);
  bindEnd(s);
  vrBarBind($('#stage')); // Test mode: the voiced review line (core/voiced.js)
}
function sntEndHTML(s) {
  const { earned, best } = s.endv,
    r = s.endv.r,
    perfect = !s.endless && s.right === s.n,
    p = pct(s),
    lv = TRLV[trLv(s.cfg.d)],
    title = s.endless ? 'Out of lives' : perfect ? 'Perfect run!' : 'All trains have left',
    kicker = `${s.wm ? 'Word' : s.qm ? 'Question' : 'Translate'} · ${lv[1]}`,
    digits = t => [...String(t)].map(ch => `<i>${esc(ch)}</i>`).join(''),
    score = s.endless
      ? `<b class="sesn">${digits(s.right)}</b><span>trains right</span>`
      : `<b class="sesn">${digits(s.right)}<em>/</em>${digits(s.n)}</b><span>correct the first time</span>`,
    stats = [
      ['Chips', `+${earned}`, 'chips'],
      ['Right', `${p}%`, 'pct'],
      ...(s.endless
        ? [
            ['Best', best ? 'New best!' : String(S.bests.trn || 0), 'best'],
            ['Got to', SNTTOD[s.tod][1], 'tod']
          ]
        : [])
    ],
    up =
      r.up !== null
        ? `<div class="seup" role="status"><span class="seburst" aria-hidden="true"></span><span class="sestar" aria-hidden="true">★</span><div><small>New level unlocked</small><b>${TRLV[r.up][1]}</b><span>${esc(TRLV[r.up][2])}.</span></div></div>`
        : '',
    lvl = `<div class="selv"><h5><span>How tricky?</span> ${lv[1]}</h5><p>${esc(trEndMsg(s, r))}</p>${S.tdo ? '' : trTickList(s.pk, r.up === null ? r.tick : 0, s.wm)}</div>`,
    miss = s.miss.length
      ? `<h4>To look at again</h4><ul class="sntmiss">${s.miss.map(c => (s.wm ? `<li><span lang="${LANG.code}">${esc(c.es)}</span> ${spk(c.es)}<small>${esc(c.en)}</small></li>` : `<li><span lang="${LANG.code}">${esc(c.x[0])}</span> ${spk(c.x[0])}<small>${esc(c.x[1])}</small>${tvoWho(c)}</li>`)).join('')}</ul>`
      : '';
  return (
    up + // what opened goes first, as on every end screen
    `<div class="sntend lk-c${perfect ? ' perfect' : ''}">` +
    `<div class="seart">${sntHero(s.endless ? [String(s.right), 'trains'] : [String(s.right), 'of', String(s.n)])}</div>` +
    `<div class="seh"><p class="sek">${kicker}</p><h3>${title}</h3><div class="ses">${score}</div>` +
    `<div class="sering" style="--p:${p}" aria-hidden="true"><b>${p}%</b></div></div>` +
    `<dl class="sest">${stats.map(([t, v, k]) => `<div class="st-${k}"><dt>${t}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` +
    lvl +
    `</div>` +
    miss
  );
}

// ---------- this game in the list of activities (core/games.js) ----------
game('trn', {
  onPick: () => {
    const e = $('#stage .snfrom');
    if (e) e.innerHTML = sntFrom(sntPicked(), setCfg && setCfg.cfg.md === 'w');
  },
  withNew: (s, ids) =>
    playWith(ids, () => (s.wm ? trwPool() : sntPool(s.cfg.t, s.qm)).length > 3)
      ? () => playWith(ids, () => trnGo(Object.assign({}, s.cfg)))
      : null,
  tab: 50,
  name: 'Trains',
  short: 'Trains',
  art: '<rect width="64" height="64" fill="#7cc7ff"/><rect y="48" width="64" height="16" fill="#7cc47a"/><path d="M26 48l-6 16M38 48l6 16" stroke="#5a3d22" stroke-width="2.5"/><rect x="18" y="14" width="28" height="32" rx="9" fill="#e0473a" stroke="#1c1830" stroke-width="2"/><rect x="23" y="19" width="18" height="11" rx="3" fill="#bfe6ff" stroke="#1c1830" stroke-width="1.6"/><circle cx="25" cy="38" r="3" fill="#ffd23f"/><circle cx="39" cy="38" r="3" fill="#ffd23f"/>',
  icon: '<path d="M2 16.2h20" stroke="#5a3d22" stroke-width="1.6"/><path d="M3.2 15.4V9.6h4.6v5.8z" fill="#ffd23f" stroke="#1c1830" stroke-width="1.2"/><path d="M8.6 15.4V9.6h4.6v5.8z" fill="#8fd0ff" stroke="#1c1830" stroke-width="1.2"/><path d="M14 15.4V7.2h3.2v3.2h2.6c.9 0 1.4.6 1.4 1.4v3.6z" fill="#e5413b" stroke="#1c1830" stroke-width="1.2" stroke-linejoin="round"/><path d="M18.6 10.4V7.6h1.6v2.8z" fill="#1c1830"/><circle cx="19.9" cy="4.6" r="1.4" fill="#fff" stroke="none"/><circle cx="18.2" cy="3.4" r="1" fill="#fff" stroke="none" opacity=".8"/><g fill="#1c1830" stroke="#c9ccd3" stroke-width=".9"><circle cx="5.5" cy="17" r="1.3"/><circle cx="10.9" cy="17" r="1.3"/><circle cx="15.6" cy="17" r="1.3"/><circle cx="19.2" cy="17" r="1.3"/></g>',
  tip: ln => `Couple the word carriages into a sentence in ${ln}`,
  look: 'trn',
  go: 'trnGo',
  sizes: [[4, 7, 12, 20, -1], 7],
  topic: t => (['s', 'm', 'l'].includes(t) ? t : 'm'),
  extra: d => ({
    md: d.md === 'q' || d.md === 'w' ? d.md : 'tr',
    d: TRLV.some(l => l[0] === d.d) ? d.d : 'e',
    od: TRLV.some(l => l[0] === d.od) ? d.od : 'e', // the level of the other kind (Word mode, or the sentences)
    vo: d.md === 'v' ? 'on' : vrSetup(d) // Test mode: Voiced only (core/voiced.js; 'v' was the first try, as a mode)
  }),
  opts: [
    [
      'say',
      'on',
      [
        ['on', 'On'],
        ['off', 'Off']
      ],
      'Read the sentence aloud'
    ],
    [
      'tr',
      'on',
      [
        ['on', 'On'],
        ['off', 'Off']
      ],
      'Show the translation'
    ],
    [
      'ask',
      'en',
      [
        ['en', 'English'],
        ['ear', 'Sound'],
        ['both', 'Both']
      ],
      'What you get'
    ]
  ],
  optsNote:
    'Both at the start of each sentence. The speaker button reads it aloud any time; with the translation off it shows after you answer.',
  keys: [
    ['1–9', 'place that word'],
    ['⌫', 'take the last word back'],
    ['Q', 'hear the sentence'],
    ['↵', 'check, then next']
  ],
  state: () => sb,
  track: 'trains',
  view: 'trains',
  play: 'trains',
  params: (p, a) => {
    p.question_count = a.n === -1 || a.endless ? 'survival' : a.n;
    p.game_parameters =
      'audio=' +
      (trkHide('trn', 'say') || 'on') +
      ';translation=' +
      (trkHide('trn', 'tr') || 'on') +
      ';mode=' +
      (a.vm || (a.cfg && vrMode(a.cfg) !== 'off')
        ? 'voices'
        : a.md === 'w' || a.wm
          ? 'word'
          : a.md === 'q' || a.qm
            ? 'question'
            : 'translate') +
      ';tricky=' +
      (a.d || (a.cfg && a.cfg.d) || 'e');
  }
});
