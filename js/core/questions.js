// core/questions.js: Asking a word one way or the other, wrong options, speaking and "hear only".

// ---------- questions: a word asked one way or the other ----------
// New words are asked Spanish → English (recognise). From Getting there (box 3) most are asked English → Spanish (produce).
const TYPN = {
  n: 'noun',
  a: 'adjective',
  v: 'verb',
  d: 'adverb',
  p: 'pronoun',
  x: 'number',
  k: 'particle or question word',
  c: 'linking word',
  h: 'phrase'
};
const core = es => {
  const m = String(es).match(ARTRE);
  return m ? m[2] : String(es);
};
const swapArt = es => {
  const m = String(es).match(ARTRE);
  if (!m || ELID(m[1])) return '';
  const grp = ARTSG.includes(m[1]) ? ARTSG : ARTPL,
    o = grp.filter(a => a !== m[1] && !ELID(a));
  return o.length ? o[Math.floor(Math.random() * o.length)] + ' ' + m[2] : '';
};
const seedId = c => (LANG.code === 'es' ? '' : LANG.code + ':') + c.id;
const dirOf = c => (box(c.id).b >= 3 && Math.random() < 0.7 ? 'p' : 'r');
// wrong options: other words of the same family and type (same form, never a synonym). Numbers: the look-alikes first.
// pairs that must never meet (near-synonyms): see EXCL in the word list
function pool(c, dir) {
  const okx = x =>
    x.t === c.t && x.id !== c.id && x.es !== c.es && !EXS.has(c.es + '|' + x.es) && x.en !== c.en;
  let xs = mix(C.filter(x => x.o === c.o && okx(x)));
  if (c.grp) xs = xs.filter(x => x.grp === c.grp).concat(xs.filter(x => x.grp !== c.grp)); // its own group first
  if (xs.length < 4) xs = xs.concat(mix(C.filter(x => x.o !== c.o && okx(x))));
  if (c.t === 'x') {
    const n = +c.en,
      score = x => {
        const m = +x.en;
        return (m % 10 === n % 10 ? 0 : 9) + Math.min(Math.abs(m - n), 9);
      };
    xs = xs.sort((a, b) => score(a) - score(b));
  }
  // English → Spanish: nouns of the same gender and number first, so the article never gives the answer away
  else if (dir === 'p' && c.t === 'n') {
    const art = x => {
      const m = x.es.match(ARTRE);
      return m ? m[1] : '·' + x.g;
    };
    xs = xs.filter(x => art(x) === art(c)).concat(xs.filter(x => art(x) !== art(c)));
  }
  // object pronouns: the same role first (direct, indirect, after a preposition), so options compare like with like
  else if (c.r) {
    const rk = x => (x.r === c.r ? 0 : (x.r === 'p') === (c.r === 'p') ? 1 : 2);
    xs = xs.sort((a, b) => rk(a) - rk(b));
  }
  const v = x => (dir === 'r' ? x.en : x.es),
    A = dir === 'r' ? c.en : c.es;
  return uniq(xs.map(v))
    .filter(x => x !== A)
    .slice(0, 10);
}
// play by ear: hide the written word (Casino, Run, Study Hall) or the order and shelf labels (market). Per mode, for every language.
// the default of an option: the game's opts (core/games.js), or its other hidden options (hide)
const hideDef = (m, k) => {
  const g = gameOf(m),
    o = (g.opts || []).find(x => x[0] === k);
  return o ? o[1] : (g.hide || {})[k];
};
const hideOf = (m, k) => {
  const h = (S.hide && S.hide[m]) || {};
  const v = h[k];
  return v || hideDef(m, k) || 'on';
};
const canSpeak = () => !!vES || (!!(window.claude && claude.use) && ttsNS !== null);
let curQ = null;
let autoSay = 'word'; // read aloud on a new question: 'word' by default
function ask(c, dir) {
  dir = dir || dirOf(c);
  const q = Object.assign({}, c, { dir });
  q.a = dir === 'r' ? c.en : c.es;
  q.w = pool(c, dir);
  curQ = q;
  const ear = dir === 'r' && ['cards', 'bet', 'run'].includes(mode) && hideOf(mode, 'word') === 'off';
  q.ear = ear && canSpeak();
  q.earNo = ear && !q.ear;
  if (q.ear)
    setTimeout(() => {
      if (curQ === q) say(autoSay === 'sentence' ? q.es + '. ' + q.x[0] : q.es);
    }, 350);
  else if (autoSay !== 'none' && dir === 'r')
    setTimeout(() => {
      if (curQ === q) say(autoSay === 'word' ? q.es : q.x[0]);
    }, 350);
  return q;
}
const mcA = q => q.a;
function mc(q) {
  if (q.opts) return q.opts; // its own answers, already shuffled (the first round)
  let others =
    q.t === 'x'
      ? mix(q.w.slice(0, 5))
      : q.dir === 'p' && q.t === 'n'
        ? mix(q.w.slice(0, 6))
        : q.r
          ? mix(q.w.slice(0, 5))
          : mix(q.w.slice());
  if (q.dir === 'p' && q.t === 'n' && !q.plOnly && swapArt(q.es) && Math.random() < 0.5)
    others = [swapArt(q.es)].concat(others);
  return mix(
    uniq(others.filter(x => x !== q.a))
      .slice(0, 3)
      .concat([q.a])
  );
}
// what gets read aloud: both forms of an adjective, both pronouns
const sayText = t =>
  String(t)
    .replace(/^(\S+)o\/a$/, (m, b) => b + 'o, ' + b + 'a')
    .replace(/ \/ /g, ', ');
const SPK =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
const spk = (t, big, k) =>
  `<button class="spk${big ? ' big' : ''}" type="button" data-say="${esc(t)}"${k ? ` data-k="${k}" aria-keyshortcuts="${k}"` : ''} aria-label="Listen: ${esc(sayText(t))}" title="Listen${k ? ' (' + k + ')' : ''}">${SPK}</button>`;
const es1 = t => `<span lang="${LANG.code}">${esc(t)}</span>`;
// (adj) or (adv) after a word that is both with the same spelling, where it stands alone (tw: core/languages.js)
const twTag = c => (c.tw ? ` <span class="twt">(${c.tw})</span>` : '');
// "Hear only": an in-game switch in the Casino and Run (same setting as the set-up's "Show the word")
const EARI =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9.5a5 5 0 0 1 10 0c0 3-2.6 3.6-3.1 6.2-.4 2-1.7 3.3-3.6 3.3A2.8 2.8 0 0 1 7.5 16"/><path d="M10 9.5a2 2 0 0 1 4 0c0 1-.7 1.6-1.4 2"/></svg>';
const hearOn = () => hideOf(mode, 'word') === 'off';
const hearBtn = q =>
  ['bet', 'run'].includes(mode)
    ? `<button type="button" class="hob" data-hear role="switch" aria-checked="${hearOn()}" aria-keyshortcuts="H" ${q.dir !== 'r' ? 'disabled title="This question is in English, so there is nothing to hide"' : `title="Hear only: hide the word and just listen (H)"`}>${EARI}<span>Hear only</span></button>`
    : '';
function toggleHear() {
  if (!['bet', 'run'].includes(mode) || frOn() || wkOn()) return false;
  const on = !hearOn();
  S.hide = S.hide || {};
  S.hide[mode] = Object.assign({}, S.hide[mode], { word: on ? 'off' : 'on' });
  save();
  const q = curQ,
    btn = stageEl.querySelector('[data-hear]');
  if (q && q.dir === 'r' && btn) {
    q.ear = on && canSpeak();
    q.earNo = on && !q.ear;
    const t = btn.closest('.term'),
      qq = t && t.nextElementSibling,
      sub = qq && qq.nextElementSibling;
    if (qq && qq.classList.contains('q') && sub && sub.classList.contains('qsub')) {
      const tmp = document.createElement('div');
      tmp.innerHTML = head(q);
      qq.remove();
      sub.remove();
      t.replaceWith(...tmp.childNodes);
    }
    if (q.ear && !answered()) say(q.es);
  } else if (btn) btn.setAttribute('aria-checked', on);
  toast(on ? 'Hear only: the word stays hidden until you answer' : 'The word is shown again');
  return true;
}
const head = q => {
  const f = fam(q.o),
    gl = q.t === 'n' && q.g && LANG.genders[q.g],
    g = gl ? ` (${gl}${q.plOnly && q.g !== 'pl' ? ', plural' : ''})` : '';
  if (q.dir === 'r' && q.ear)
    return `<div class="term">${esc(f.en)} · ${tr(TYPN[q.t])}${g}${hearBtn(q)}</div><div class="q qes qear"><button type="button" class="earc" data-say="${esc(q.es)}" data-k="Q" aria-keyshortcuts="Q" aria-label="Listen to the word again">${SPK}<span><b>Listen</b><small>Play it again (Q)</small></span></button><span class="qw">${es1(q.es)}${twTag(q)}${spk(q.es, 1)}</span></div><div class="qsub">What does it mean? <span class="muted">Listen only: the word shows after you answer.</span></div>`;
  if (q.dir === 'r')
    return `<div class="term">${esc(f.en)} · ${tr(TYPN[q.t])}${q.dir === 'r' ? g : ''}${hearBtn(q)}</div><div class="q qes">${es1(q.es)}${twTag(q)}${spk(q.es, 1, 'Q')}</div><div class="qsub">What does it mean?${q.earNo ? ' <span class="muted">(No voice here, so the word is shown.)</span>' : ''}</div>`;
  return `<div class="term">${esc(f.en)} · ${tr(TYPN[q.t])}${hearBtn(q)}</div><div class="q">${esc(q.en)}</div><div class="qsub">How do you say it in ${esc(LANG.name)}?</div>`;
};
const ansName = q =>
  q.dir === 'r'
    ? `${esc(q.en)} <span class="muted">·</span> ${es1(q.es)}${spk(q.es, 0, 'Q')}`
    : `${es1(q.es)}${spk(q.es, 0, 'Q')} <span class="muted">· ${esc(q.en)}</span>`;
const extra = q =>
  (q.yo ? `<span class="yo">${es1(q.yo)}</span>` : '') + (q.nt ? `<span class="nt">${esc(q.nt)}</span>` : '');
const exp2 = q =>
  `<div class="rx"><span class="exs">${q.e ? `<i aria-hidden="true">${q.e}</i>` : ''}${es1(q.x[0])}${spk(q.x[0], 0, 'A')}</span><span class="exe">${esc(q.x[1])}</span>${extra(q)}</div>`;
const theAns = q => `The answer: <b>${ansName(q)}</b>${exp2(q)}`;
