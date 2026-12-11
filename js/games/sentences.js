// games/sentences.js: Trains ("trn") and Snake ("snk"), Test mode: put shuffled word tiles in order to rebuild an example sentence.
//
// One game in two looks being tried out: Trains (each word a carriage behind an engine that drives off when the
// sentence is right) and Snake (each word a segment of a snake that grows). They share everything else, including
// their options (S.hide.snt) and the start screen's choices (each game keeps its own set-up).
// The sentences are the example sentences of the unlocked packs; with packs picked in the Library, only those packs'
// sentences (each has at least one of their words). Sentences seen lately (S.sntr) come last, so they don't repeat.
// The start screen picks their length (SNTLEN: 3–4, 4–6 or 5–9 words; Japanese, whose words are longer: 2–3, 3–4,
// 4+). Tap a tile (or press its number: a tile keeps its number) to add it to your sentence, tap it there (or
// Backspace) to send it back, then Check. The tiles have no capital at the start and no full stop; your sentence
// shows them (a capital on the first word, the end mark after the last). Options: read the sentence aloud at the
// start, show the translation at the start (otherwise after you answer). Only the original order counts.
// It doesn't change the words' progress (ordering a sentence isn't knowing its word); a chip for every 3 right.
const SNTSIZES = [
  [5, 'Small'],
  [10, 'Medium'],
  [15, 'Large'],
  [0, 'Surprise me']
];
const SNTLEN = {
  s: [3, 4, 'Short', '3–4 words'],
  m: [4, 6, 'Medium', '4–6 words'],
  l: [5, 9, 'Long', '5–9 words']
};
const SNTLEN_JA = { s: [2, 3], m: [3, 4], l: [4, 9] };
const SNTM = ['trn', 'snk'];
const sntTheme = () => ((sb ? sb.m : mode) === 'snk' ? 'snake' : 'train');
const sntToks = t =>
  String(t || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
// the Library's picked packs (shared by the Study Hall, the Casino and Run), if any
const sntPicked = () =>
  tIds(((S.setup || {}).cards || {}).t).filter(id => FAM.some(f => f.id === id) && packOpen(id));
// the sentences to build: one per word, no repeats; the ones not seen lately first, in a random order
function sntPool(len) {
  const [lo, hi] = ((LANG.script === 'kana' ? SNTLEN_JA : SNTLEN)[len] || SNTLEN.m).slice(0, 2),
    pk = sntPicked(),
    from = pk.length ? C.filter(c => pk.includes(c.o)) : openC(),
    seen = new Set(),
    out = [];
  for (const c of mix(from.slice())) {
    const t = (c.x || [])[0],
      n = sntToks(t).length;
    if (!t || !c.x[1] || n < lo || n > hi || seen.has(t)) continue;
    seen.add(t);
    out.push(c);
  }
  const R = new Set(S.sntr || []);
  return out.filter(c => !R.has(c.x[0])).concat(out.filter(c => R.has(c.x[0])));
}
function sntSetup(cfg, m) {
  const tr = m === 'trn',
    pk = sntPicked();
  return {
    html: `<div class="snth ${tr ? 'sh-trn' : 'sh-snk'}"><div><h3>${tr ? 'Trains' : 'Snake'}</h3><p>${tr ? `Build the train: every word is a carriage. Put them in the right order to make a sentence in ${esc(LANG.name)}, and the engine pulls it out of the station.` : `Feed the snake: every word makes it grow. Put the words in the right order to make a sentence in ${esc(LANG.name)}, and watch it wriggle.`} Hear the sentence, read the translation, then tap the words in order.</p><p class="snfrom">${pk.length ? `Sentences from your Library pick: ${esc(tName(pk.join('+')))}.` : 'Sentences from all your unlocked packs. Pick packs in the Library to practise those.'}</p></div>${tr ? SNT_BANNER_TRN : SNT_BANNER_SNK}</div>
 <h4 id="snl">How long?</h4><div class="seg" role="group" aria-labelledby="snl" data-k="t">${Object.entries(
   SNTLEN
 )
   .map(
     ([v, [, , l, d]]) =>
       `<button data-v="${v}" aria-pressed="${cfg.t === v}"><b>${l}</b><span>${d}</span></button>`
   )
   .join('')}</div>
 <h4 id="snz">How many sentences?</h4><div class="seg" role="group" aria-labelledby="snz" data-k="n">${SNTSIZES.map(([v, l]) => `<button data-v="${v}" aria-pressed="${v === cfg.n}" aria-label="${l}: ${v || '5 to 15'} sentences"><b>${v || '?'}</b><span>${l === 'Surprise me' ? 'Surprise' : l}</span></button>`).join('')}</div>
 ${hideCtl('snt')}<div class="gofoot"><div class="pinfo"><b id="dsum"></b><span id="sinfo"></span></div><button class="pri go" id="sgo"></button></div>`,
    upd: cfg => {
      const n = cfg.n;
      $('#sgo').textContent = (tr ? 'All aboard' : 'Start') + (n ? ` · ${n} sentences` : '');
      $('#dsum').textContent = n
        ? `${n} sentences, about ${minsRange(n, 20, 35)} minutes`
        : `5 to 15 sentences, ${minsOf(5, 20)} to ${minsOf(15, 35)} minutes`;
      $('#sinfo').textContent = 'A chip for every 3 sentences right.';
    }
  };
}
SUI.trn = cfg => sntSetup(cfg, 'trn');
SUI.snk = cfg => sntSetup(cfg, 'snk');
// two themes being tried out (Test mode; Settings in the game's options): a train whose carriages are the words,
// pulled by an engine that drives off when the sentence is right, or a snake that grows a segment per word
const SNT_ENGINE_G =
  '<g stroke="#2b2233" stroke-width="2.5" stroke-linejoin="round"><path d="M14 46V14h22v32z" fill="#e5413b"/><path d="M10 12h30v6H10z" fill="#2b2233"/><rect x="19" y="20" width="12" height="10" rx="2" fill="#bfe6ff"/><path d="M36 46V26h38c6 0 8 4 8 8v12z" fill="#2f6fe0"/><path d="M62 26V14h8v12z" fill="#3a3540"/><path d="M82 46l8 8H76z" fill="#ffd23f"/><circle cx="80" cy="36" r="3" fill="#ffd23f"/></g><g class="smoke" fill="#e8e8ee"><circle cx="66" cy="8" r="5"/><circle cx="58" cy="4" r="4"/></g><g fill="#3a3540" stroke="#8a8f98" stroke-width="3"><circle cx="26" cy="50" r="7"/><circle cx="50" cy="50" r="6"/><circle cx="68" cy="50" r="6"/></g>';
const SNT_ENGINE = `<svg class="sntfront" viewBox="0 0 92 60" aria-hidden="true">${SNT_ENGINE_G}</svg>`;
const SNT_HEAD_G =
  '<path class="tongue" d="M60 30h8l3-3M68 30l3 3" fill="none" stroke="#e5413b" stroke-width="2.5" stroke-linecap="round"/><path d="M2 14c10-6 28-10 44-6 10 3 16 10 16 18s-6 15-16 18c-16 4-34 0-44-6z" fill="#4fb35f" stroke="#1f6b33" stroke-width="2.5"/><circle cx="40" cy="18" r="6" fill="#fff" stroke="#1f6b33" stroke-width="2"/><circle cx="42" cy="18" r="3" fill="#2b2233"/><circle cx="53" cy="29" r="1.6" fill="#1f6b33"/><path d="M14 22c4 3 8 3 12 0M14 32c4 3 8 3 12 0" fill="none" stroke="#2f8a45" stroke-width="2"/>';
const SNT_HEAD = `<svg class="sntfront" viewBox="0 0 70 52" aria-hidden="true">${SNT_HEAD_G}</svg>`;
// the snake's tail: always there, so a new snake is a tail and a head
const SNT_TAIL =
  '<svg class="snttail" viewBox="0 0 30 30" aria-hidden="true"><path d="M30 6C18 6 6 10 2 18c6 0 14 4 28 6z" fill="#8fd694" stroke="#1f6b33" stroke-width="2.5" stroke-linejoin="round"/></svg>';
// the start screens' pictures
const SNT_BANNER_TRN = `<svg class="snban" viewBox="0 0 260 110" aria-hidden="true"><path d="M0 70c40-22 80-26 120-12s80 12 140-8v60H0z" fill="#cfe9c5"/><path d="M0 92h260" stroke="#8a6b4a" stroke-width="3"/><path d="M6 96h8M26 96h8M46 96h8M66 96h8M86 96h8M106 96h8M126 96h8M146 96h8M166 96h8M186 96h8M206 96h8M226 96h8M246 96h8" stroke="#a5876a" stroke-width="4"/><g stroke="#2b2233" stroke-width="2"><rect x="10" y="62" width="44" height="22" rx="3" fill="#ffd23f"/><rect x="60" y="62" width="44" height="22" rx="3" fill="#8fd0ff"/><rect x="110" y="62" width="44" height="22" rx="3" fill="#9be3a6"/></g><g fill="#3a3540" stroke="#8a8f98" stroke-width="2"><circle cx="20" cy="88" r="4"/><circle cx="44" cy="88" r="4"/><circle cx="70" cy="88" r="4"/><circle cx="94" cy="88" r="4"/><circle cx="120" cy="88" r="4"/><circle cx="144" cy="88" r="4"/></g><g transform="translate(160 34) scale(.6)">${SNT_ENGINE_G}</g><g fill="#fff" opacity=".9"><ellipse cx="200" cy="20" rx="14" ry="6"/><ellipse cx="222" cy="14" rx="10" ry="5"/></g></svg>`;
const SNT_BANNER_SNK = `<svg class="snban" viewBox="0 0 260 110" aria-hidden="true"><path d="M0 80c50-10 90-6 140 2s90 6 120-4v32H0z" fill="#cfeec0"/><path d="M14 70c20-30 50-30 66-6s46 26 66 0 46-26 66 0" fill="none" stroke="#1f6b33" stroke-width="20" stroke-linecap="round"/><path d="M14 70c20-30 50-30 66-6s46 26 66 0 46-26 66 0" fill="none" stroke="#8fd694" stroke-width="15" stroke-linecap="round" stroke-dasharray="14 4"/><g transform="translate(200 44) scale(.75)">${SNT_HEAD_G}</g><circle cx="248" cy="74" r="8" fill="#e5413b" stroke="#2b2233" stroke-width="2"/><path d="M248 66c0-4 2-6 4-7" stroke="#2f8a45" stroke-width="2.5" fill="none"/></svg>`;
let sb = null;
function trnGo(cfg) {
  sntGo(cfg, 'trn');
}
function snkGo(cfg) {
  sntGo(cfg, 'snk');
}
function sntGo(cfg, m) {
  let n = cfg.n,
    sn = false;
  if (!n) {
    n = 5 + Math.floor(Math.random() * 11);
    sn = true;
  }
  const pool = sntPool(cfg.t);
  if (!pool.length) return toast('No sentences in your packs yet');
  const q = fillSet(pool.slice(0, Math.max(n, Math.min(pool.length, n * 2))), n);
  // remember them, so the next sets start with other sentences
  S.sntr = (S.sntr || [])
    .filter(t => !q.some(c => c.x[0] === t))
    .concat(q.map(c => c.x[0]))
    .slice(-150);
  sb = { m, cfg, t: '', n: q.length, q, i: 0, ans: 0, right: 0, sn, miss: [] };
  inProg = m;
  look(m);
  sntNext();
}
function sntNext() {
  const s = sb;
  if (s.i >= s.n) return sntEnd();
  const c = s.q[s.i],
    raw = sntToks(c.x[0]),
    lead = (raw[0].match(/^[¿¡]+/) || [''])[0],
    end = (raw[raw.length - 1].match(/[.!?。！？…]+$/) || [''])[0],
    toks = raw.slice();
  // the tiles: no opening ¿ ¡, no capital on the first word, no end mark (the sentence shows them when placed)
  toks[0] = toks[0].slice(lead.length);
  if (LANG.script !== 'kana') toks[0] = toks[0].charAt(0).toLocaleLowerCase(LANG.code) + toks[0].slice(1);
  toks[toks.length - 1] = toks[toks.length - 1].slice(0, toks[toks.length - 1].length - end.length);
  // shuffle until the order differs from the sentence (when it can)
  let order = toks.map((t, k) => k);
  for (let k = 0; k < 12; k++) {
    order = mix(order.slice());
    if (order.some((o, j) => toks[o] !== toks[j])) break;
  }
  const trOn = hideOf('snt', 'tr') === 'on';
  s.cur = { c, toks, order, picked: [], lead, end };
  $('#stage').innerHTML =
    progHTML(s, (s.m === 'trn' ? 'Trains' : 'Snake') + (s.sn ? ' · surprise size' : ''), 'Sentence') +
    `<div class="sntq">${spk(c.x[0], true, 'Q')}<p class="sntt">${trOn ? esc(c.x[1]) : '<em>Listen, then build the sentence.</em>'}</p></div>` +
    `<div class="sntans th-${sntTheme()}" id="sntans" aria-label="Your sentence" aria-live="polite"></div>` +
    `<div class="sntbank th-${sntTheme()}" id="sntbank" role="group" aria-label="Words to place"></div>` +
    `<div class="act"><div class="nx"><div class="na"><button id="sntclr">Clear</button><button class="pri" id="sntck" disabled>Check</button></div></div></div><div class="sntres" id="sntres"></div>`;
  sntDraw();
  $('#stage .sntans').onclick = e => {
    const b = e.target.closest('[data-pk]');
    if (!b || s.cur.done) return;
    s.cur.picked.splice(+b.dataset.pk, 1);
    sntDraw();
  };
  $('#stage .sntbank').onclick = e => {
    const b = e.target.closest('[data-tk]');
    if (!b || s.cur.done || b.disabled) return;
    s.cur.picked.push(+b.dataset.tk);
    sntDraw();
  };
  $('#sntclr').onclick = () => {
    if (s.cur.done) return;
    s.cur.picked = [];
    sntDraw();
  };
  $('#sntck').onclick = sntCheck;
  if (hideOf('snt', 'say') === 'on') say(c.x[0]);
}
function sntDraw() {
  const s = sb,
    cu = s.cur,
    L = LANG.code;
  const full = cu.picked.length === cu.toks.length,
    look = (t, j) => {
      // how the word looks in the sentence: a capital (and ¿ ¡) on the first, the end mark after the last
      if (j === 0)
        t = cu.lead + (LANG.script === 'kana' ? t : t.charAt(0).toLocaleUpperCase(LANG.code) + t.slice(1));
      if (full && j === cu.toks.length - 1) t += cu.end;
      return t;
    };
  // the words, then the engine or the snake's head at the front (on the right): it moves along as the sentence grows
  const snake = sntTheme() === 'snake';
  $('#sntans').innerHTML =
    (snake ? SNT_TAIL : '') +
    (cu.picked.length
      ? cu.picked
          .map(
            (k, j) =>
              `<button type="button" class="stile${cu.done ? (cu.toks[k] === cu.toks[j] ? ' ok' : ' no') : ''}" data-pk="${j}" style="--i:${j}" lang="${L}"${cu.done ? ' disabled' : ''}>${esc(look(cu.toks[k], j))}</button>`
          )
          .join('')
      : snake
        ? ''
        : '<span class="sntph">Tap the words below in order</span>') +
    (snake ? SNT_HEAD : SNT_ENGINE);
  // each tile keeps its number (its key) wherever the others go
  $('#sntbank').innerHTML = cu.order
    .map(
      (k, n) =>
        `<button type="button" class="stile" data-tk="${k}" data-n="${n + 1}" aria-keyshortcuts="${n + 1}" lang="${L}"${cu.picked.includes(k) || cu.done ? ' disabled' : ''}><kbd class="snk" aria-hidden="true">${n + 1}</kbd>${esc(cu.toks[k])}</button>`
    )
    .join('');
  const ck = $('#sntck');
  if (ck) ck.disabled = cu.done || cu.picked.length !== cu.toks.length;
}
function sntCheck() {
  const s = sb,
    cu = s.cur;
  if (cu.done || cu.picked.length !== cu.toks.length) return;
  const ok = cu.picked.map(k => cu.toks[k]).join('\u0001') === cu.toks.join('\u0001');
  cu.done = true;
  beep(ok);
  if (!ok) s.miss.push(cu.c);
  scored(s, ok);
  sntDraw();
  $('#sntans').classList.add(ok ? 'go' : 'bump'); // the train drives off / the snake slithers; a wrong order jolts
  $('#stage .sntt').innerHTML = esc(cu.c.x[1]);
  $('#stage .act .na').innerHTML = B('nx', s.i + 1 >= s.n ? 'See results' : 'Next', 1);
  $('#sntres').innerHTML = res(
    ok ? 'good' : 'bad',
    ok ? 'Correct' : 'Not quite',
    `<span lang="${LANG.code}">${esc(cu.c.x[0])}</span> ${spk(cu.c.x[0])}`
  );
  $('#nx').onclick = () => {
    s.i++;
    sntNext();
  };
  $('#nx').focus();
}
function sntEnd() {
  const s = sb;
  inProg = null;
  stageEl.style.minHeight = '';
  const earned = chipsEarned(Math.floor(s.right / 3));
  look(s.m);
  $('#stage').innerHTML =
    `<div class="sntend"><h3>${s.m === 'trn' ? 'All trains have left' : 'The snake is full'}</h3><div class="big"><b>${s.right} of ${s.n}</b><span>right first time · ${pct(s)}%</span></div>` +
    `<dl class="rstats"><div><dt>Chips</dt><dd>+${earned}</dd></div></dl>` +
    (s.miss.length
      ? `<h4>To look at again</h4><ul class="sntmiss">${s.miss.map(c => `<li><span lang="${LANG.code}">${esc(c.x[0])}</span> ${spk(c.x[0])}<small>${esc(c.x[1])}</small></li>`).join('')}</ul>`
      : '') +
    `</div>` +
    endBtns(s);
  bindEnd(s);
}
