// games/sentences.js: Sentence builder ("snt", Test mode): put shuffled word tiles in order to rebuild an example sentence.
//
// The sentences are the example sentences of the unlocked packs (3–8 words), words due for review first. Tap a tile
// to add it to your sentence, tap it there to send it back, then Check. Options (S.hide.snt): read the sentence aloud
// at the start, show the translation at the start (otherwise after you answer). Only the original order counts.
// It doesn't change the words' progress (ordering a sentence isn't knowing its word); a chip for every 3 right.
const SNTSIZES = [
  [5, 'Small'],
  [10, 'Medium'],
  [15, 'Large'],
  [0, 'Surprise me']
];
const sntToks = t =>
  String(t || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
// the sentences to build: one per word, no repeats, words due for review first
function sntPool() {
  const seen = new Set(),
    out = [];
  for (const c of orderCards(openC())) {
    const t = (c.x || [])[0],
      n = sntToks(t).length;
    if (!t || !c.x[1] || n < 3 || n > 8 || seen.has(t)) continue;
    seen.add(t);
    out.push(c);
  }
  return out;
}
SUI.snt = cfg => ({
  html: `<div class="snth"><div><h3>Sentence builder</h3><p>Put the words in order to build a sentence in ${esc(LANG.name)}. Hear it, read the translation, then tap the words in the right order. The sentences come from your unlocked word packs.</p></div></div>
 <h4 id="snz">How many sentences?</h4><div class="seg" role="group" aria-labelledby="snz" data-k="n">${SNTSIZES.map(([v, l]) => `<button data-v="${v}" aria-pressed="${v === cfg.n}" aria-label="${l}: ${v || '5 to 15'} sentences"><b>${v || '?'}</b><span>${l === 'Surprise me' ? 'Surprise' : l}</span></button>`).join('')}</div>
 ${hideCtl('snt')}<div class="gofoot"><div class="pinfo"><b id="dsum"></b><span id="sinfo"></span></div><button class="pri go" id="sgo"></button></div>`,
  upd: cfg => {
    const n = cfg.n;
    $('#sgo').textContent = 'Start' + (n ? ` · ${n} sentences` : '');
    $('#dsum').textContent = n
      ? `${n} sentences, about ${minsRange(n, 20, 35)} minutes`
      : `5 to 15 sentences, ${minsOf(5, 20)} to ${minsOf(15, 35)} minutes`;
    $('#sinfo').textContent = 'A chip for every 3 sentences right.';
  }
});
let sb = null;
function sntGo(cfg) {
  let n = cfg.n,
    sn = false;
  if (!n) {
    n = 5 + Math.floor(Math.random() * 11);
    sn = true;
  }
  const pool = sntPool();
  if (!pool.length) return toast('No sentences in your packs yet');
  const q = fillSet(pool.slice(0, Math.max(n * 3, 30)), n);
  sb = { m: 'snt', cfg, t: '', n: q.length, q, i: 0, ans: 0, right: 0, sn, miss: [] };
  inProg = 'snt';
  look('snt');
  sntNext();
}
function sntNext() {
  const s = sb;
  if (s.i >= s.n) return sntEnd();
  const c = s.q[s.i],
    toks = sntToks(c.x[0]);
  // shuffle until the order differs from the sentence (when it can)
  let order = toks.map((t, k) => k);
  for (let k = 0; k < 12; k++) {
    order = mix(order.slice());
    if (order.some((o, j) => toks[o] !== toks[j])) break;
  }
  const trOn = hideOf('snt', 'tr') === 'on';
  s.cur = { c, toks, order, picked: [] };
  $('#stage').innerHTML =
    progHTML(s, 'Sentence builder' + (s.sn ? ' · surprise size' : ''), 'Sentence') +
    `<div class="sntq">${spk(c.x[0], true)}<p class="sntt">${trOn ? esc(c.x[1]) : '<em>Listen, then build the sentence.</em>'}</p></div>` +
    `<div class="sntans" id="sntans" aria-label="Your sentence" aria-live="polite"></div>` +
    `<div class="sntbank" id="sntbank" role="group" aria-label="Words to place"></div>` +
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
  $('#sntans').innerHTML = cu.picked.length
    ? cu.picked
        .map(
          (k, j) =>
            `<button type="button" class="stile${cu.done ? (cu.toks[k] === cu.toks[j] ? ' ok' : ' no') : ''}" data-pk="${j}" lang="${L}"${cu.done ? ' disabled' : ''}>${esc(cu.toks[k])}</button>`
        )
        .join('')
    : '<span class="sntph">Tap the words below in order</span>';
  $('#sntbank').innerHTML = cu.order
    .map(
      k =>
        `<button type="button" class="stile" data-tk="${k}" lang="${L}"${cu.picked.includes(k) || cu.done ? ' disabled' : ''}>${esc(cu.toks[k])}</button>`
    )
    .join('');
  const ck = $('#sntck');
  if (ck) ck.disabled = cu.done || cu.picked.length !== cu.toks.length;
}
function sntCheck() {
  const s = sb,
    cu = s.cur;
  if (cu.done || cu.picked.length !== cu.toks.length) return;
  const ok = cu.picked.map(k => cu.toks[k]).join(' ') === cu.toks.join(' ');
  cu.done = true;
  beep(ok);
  if (!ok) s.miss.push(cu.c);
  scored(s, ok);
  sntDraw();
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
  look('snt');
  $('#stage').innerHTML =
    `<div class="sntend"><h3>Sentences built</h3><div class="big"><b>${s.right} of ${s.n}</b><span>right first time · ${pct(s)}%</span></div>` +
    `<dl class="rstats"><div><dt>Chips</dt><dd>+${earned}</dd></div></dl>` +
    (s.miss.length
      ? `<h4>To look at again</h4><ul class="sntmiss">${s.miss.map(c => `<li><span lang="${LANG.code}">${esc(c.x[0])}</span> ${spk(c.x[0])}<small>${esc(c.x[1])}</small></li>`).join('')}</ul>`
      : '') +
    `</div>` +
    endBtns(s);
  bindEnd(s);
}
