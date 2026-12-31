// core/starts.js: "Starts with": keep a game to words that start with certain letters (Word Hunt and the Casino).
//
// Her idea (30 Dec 2026): practise the letters you mix up. Several letters can be on; none = Any (the start). The article
// doesn't count ("el café" is a C) and accents don't either ("árbol" is an A). A choice is kept in a game's set-up as
// text: 'C+P', or '' for Any. Not in Japanese.

// the letters on offer: hers for Spanish; another language gets its nine commonest
const SW_SET = { es: 'ACDELMPST' };
let SWL = null; // {of: the words they were counted from, ls: letters}
const swHas = () => LANG.script !== 'kana';
const swFirst = es => {
  const m = core(String(es).replace(/^[^\p{L}]+/u, '')).match(/\p{L}/u);
  if (!m) return '';
  const ch = m[0].toLocaleUpperCase(LANG.code);
  return 'ÑÅÄÖ'.includes(ch) && ['es', 'sv'].includes(LANG.code)
    ? ch
    : ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
};
function swLetters() {
  if (SW_SET[LANG.code]) return [...SW_SET[LANG.code]];
  if (!SWL || SWL.of !== C) {
    const n = {};
    C.forEach(c => {
      const l = swFirst(c.es);
      if (l) n[l] = (n[l] || 0) + 1;
    });
    SWL = {
      of: C,
      ls: Object.keys(n)
        .sort((a, b) => n[b] - n[a])
        .slice(0, 9)
        .sort()
    };
  }
  return SWL.ls;
}
// a saved list ('C+P') as the choices that exist now
const manyOf = (v, ok) =>
  String(v || '')
    .split('+')
    .filter(x => ok.includes(x));
const swOf = v => (swHas() ? manyOf(v, swLetters()) : []);
// the test for a word (null: any word is fine)
const swTest = v => {
  const ls = swOf(v);
  return ls.length ? es => ls.includes(swFirst(es)) : null;
};
// "C", "C or P", "C, E or P"
const swName = v => {
  const ls = swOf(v);
  return ls.length > 1 ? ls.slice(0, -1).join(', ') + ' or ' + ls[ls.length - 1] : ls[0] || '';
};
// a row of buttons where several can be on: [value, text]; k = its key in the set-up; the first is Any
const manyRow = (k, list, v, lab) => {
  const on = manyOf(
    v,
    list.map(x => x[0])
  );
  return `<div class="manyr" role="group" aria-labelledby="${lab}" data-many="${k}"><button type="button" data-mv="" aria-pressed="${!on.length}">Any</button>${list
    .map(([x, t]) => `<button type="button" data-mv="${x}" aria-pressed="${on.includes(x)}">${t}</button>`)
    .join('')}</div>`;
};
const swRow = (v, lab) =>
  manyRow(
    'sw',
    swLetters().map(l => [l, l]),
    v,
    lab
  );
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-many] button');
  if (!b || b.disabled || !setCfg || inProg) return;
  const row = b.parentNode,
    all = [...row.querySelectorAll('button')],
    cfg = setCfg.cfg,
    v = b.dataset.mv;
  if (!v) all.forEach(x => x.setAttribute('aria-pressed', x === b));
  else {
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    const some = all.some(x => x.dataset.mv && x.getAttribute('aria-pressed') === 'true');
    all[0].setAttribute('aria-pressed', !some);
  }
  cfg[row.dataset.many] = all
    .filter(x => x.dataset.mv && x.getAttribute('aria-pressed') === 'true')
    .map(x => x.dataset.mv)
    .join('+');
  if (setCfg.upd) setCfg.upd(cfg);
});
// wrong answers for a word asked in English: they start with its own letter too, or the letter would give it away. Its own
// kind of word and its own pack first
function swWrong(q) {
  const l = swFirst(q.es),
    ok = x =>
      x.id !== q.id && x.es !== q.es && x.en !== q.en && !EXS.has(q.es + '|' + x.es) && swFirst(x.es) === l,
    score = x => (x.t === q.t ? 0 : 2) + (x.o === q.o ? 0 : 1);
  return uniq(
    mix(C.filter(ok))
      .sort((a, b) => score(a) - score(b))
      .map(x => x.es)
  ).slice(0, 10);
}
