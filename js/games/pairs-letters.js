// games/pairs-letters.js: Letters, the other way to play Pairs (games/pairs.js), for Japanese only: a letter and its sound in romaji.
//
// Her design (1 Jan 2027; docs/pairs.md):
// - What you can pick, freely combined and remembered (S.setup.prs: wt words / letters, lr the rows): six steps and two extra
//   sets, each split into rows; a button picks a whole step. A new player starts with the row a i u e o.
// - The rows are also the chart: a letter fills in as you learn it, and a tap on a row picks it.
// - Few letters: they come back in a new order until the round is full, never the same one twice in a row. With five sounds or
//   fewer the board is cleared each time, and it has as many places as there are sounds.
// - Two letters with the same sound are never on the board together (じ ぢ, お を, か カ).
// - Look-alikes picked: letters that look alike are often on the board together (prLetNext).
// - Word progress never changes. Each letter has its own small record: S.kn[id], 0 to LT_FULL; one up when it is matched
//   without a miss, one down for a miss. Hiragana with katakana has records of its own ("か=カ").
// The sounds come from toRomaji (core/japanese.js), always from the katakana: on their own は and へ would be read as the
// particles (wa, e).

const LT_FULL = 4; // matched this many times: the letter is full in the chart
const LT_BASE =
  'あいうえお かきくけこ さしすせそ たちつてと なにぬねの はひふへほ まみむめも やゆよ らりるれろ わをん';
const LT_MARKS = 'がぎぐげご ざじずぜぞ だぢづでど ばびぶべぼ ぱぴぷぺぽ';
const LT_COMB =
  'きゃきゅきょ しゃしゅしょ ちゃちゅちょ にゃにゅにょ ひゃひゅひょ みゃみゅみょ りゃりゅりょ ぎゃぎゅぎょ じゃじゅじょ びゃびゅびょ ぴゃぴゅぴょ';
const ltSplit = s => s.split(' ').map(r => r.match(/.[ゃゅょャュョァィゥェォ]?/g));
const LT_STEPS = [
  ['h', 'Base letters', ltSplit(LT_BASE)],
  ['m', 'With marks', ltSplit(LT_MARKS)],
  ['c', 'Combined', ltSplit(LT_COMB)],
  ['k', 'Katakana', ltSplit(hira2kata(LT_BASE))],
  ['n', 'Katakana with marks and combined', ltSplit(hira2kata(LT_MARKS + ' ' + LT_COMB))],
  [
    'f',
    'Katakana for foreign words',
    ltSplit('ファフィフェフォ ティディトゥドゥデュ シェジェチェ ウィウェウォ ヴァヴィヴヴェヴォ')
  ],
  ['l', 'Look-alikes', ltSplit('シツ ソン ぬめ われね さち')],
  ['b', 'Hiragana with katakana', ltSplit(LT_BASE)]
];
const LT_SOUND = t => toRomaji(hira2kata(t)).replace(/\s/g, '');
// a letter as Pairs wants its words: id, es (the left tile), en (the right one), snd (its sound)
const ltItem = (t, step) => {
  const both = step === 'b';
  return {
    id: both ? `${t}=${hira2kata(t)}` : t,
    es: t,
    en: both ? hira2kata(t) : LT_SOUND(t),
    snd: LT_SOUND(t),
    both
  };
};
// every row by its name: the step and the row's number ("h0": a i u e o)
const LT_ROWS = new Map(
  LT_STEPS.flatMap(([k, , rows]) => rows.map((r, i) => [k + i, { step: k, items: r.map(t => ltItem(t, k)) }]))
);
const ltHas = () => LANG.script === 'kana';
const ltOn = c => ltHas() && c.wt === 'letters';
// the rows of a saved pick; never picked anything yet: the first row
const ltRows = v => (typeof v === 'string' ? v.split('+').filter(k => LT_ROWS.has(k)) : ['h0']);
// the letters of a pick, each of them once (シ is in Katakana and in Look-alikes)
const ltPool = c => [
  ...new Map(ltRows(c.lr).flatMap(k => LT_ROWS.get(k).items.map(x => [x.id, x]))).values()
];
const ltSounds = pool => new Set(pool.map(x => x.snd)).size;
const ltSmall = pool => ltSounds(pool) <= 5;
// the letters that look like this one, among the picked look-alikes
const ltMates = c => {
  const out = {};
  for (const k of ltRows(c.lr)) {
    const r = LT_ROWS.get(k);
    if (r.step === 'l') r.items.forEach(x => (out[x.id] = r.items.filter(y => y !== x).map(y => y.id)));
  }
  return out;
};

// ---------- the start screen ----------
let ltOpen = new Set(); // the steps that are open
const ltLv = id => Math.min(LT_FULL, Math.max(0, (S.kn || {})[id] || 0));
const ltFill = id => `style="--f:${(100 * ltLv(id)) / LT_FULL}%"`;
function ltStep([k, name, rows], on) {
  const all = rows.map((r, i) => k + i),
    picked = all.filter(x => on.has(x)),
    items = all.flatMap(x => LT_ROWS.get(x).items),
    n = picked.reduce((t, x) => t + LT_ROWS.get(x).items.length, 0),
    open = ltOpen.has(k),
    full = picked.length === all.length,
    of = n ? `${n} of ${items.length} picked` : `${items.length} ${k === 'b' ? 'pairs' : 'letters'}`;
  return (
    `<section class="ltst${n ? ' on' : ''}"><div class="lthd"><button type="button" class="ltop" data-lto="${k}" aria-expanded="${open}"><i aria-hidden="true"></i><span><b>${name}</b><small>${of}</small></span></button>` +
    `<button type="button" class="ltall" data-lta="${k}" aria-pressed="${full}" aria-label="${full ? 'Take out' : 'Pick'} all: ${name}">${full ? 'None' : 'All'}</button></div>` +
    // closed: the chart in small, a dot per letter
    (open
      ? `<div class="ltrows">${all
          .map(
            x =>
              `<button type="button" class="ltr" data-ltr="${x}" aria-pressed="${on.has(x)}" aria-label="${LT_ROWS.get(
                x
              )
                .items.map(y => y.snd)
                .join(' ')}"><i aria-hidden="true"></i><span class="ltcs">${LT_ROWS.get(x)
                .items.map(
                  y =>
                    `<span class="ltc${ltLv(y.id) === LT_FULL ? ' full' : ''}" ${ltFill(y.id)}><b lang="ja">${y.es}${y.both ? y.en : ''}</b><small>${y.snd}</small></span>`
                )
                .join('')}</span></button>`
          )
          .join('')}</div>`
      : `<div class="ltdots" aria-hidden="true">${items.map(y => `<i ${ltFill(y.id)}></i>`).join('')}</div>`) +
    '</section>'
  );
}
function ltPicker(c) {
  const on = new Set(ltRows(c.lr)),
    n = ltPool(c).length,
    half = (a, b) =>
      LT_STEPS.slice(a, b)
        .map(s => ltStep(s, on))
        .join('');
  return (
    `<div class="lttop"><h4>Which letters?</h4><b class="ltn" role="status">${pl(n, 'letter')} picked</b></div>` +
    `<div class="ltgrid">${half(0, 6)}</div><h4>Extra sets</h4><div class="ltgrid">${half(6, 8)}</div>` +
    `<p class="ltkey"><span class="ltc" style="--f:50%"></span> fills in as you learn it</p>`
  );
}
// a tap on a step, a row or "All"
function ltTap(c, e) {
  const b = e.target.closest('[data-lto],[data-lta],[data-ltr]');
  if (!b) return;
  const d = b.dataset,
    on = new Set(ltRows(c.lr));
  if (d.lto) ltOpen.has(d.lto) ? ltOpen.delete(d.lto) : ltOpen.add(d.lto);
  else if (d.ltr) on.has(d.ltr) ? on.delete(d.ltr) : on.add(d.ltr);
  else {
    const all = LT_STEPS.find(s => s[0] === d.lta)[2].map((_, i) => d.lta + i),
      full = all.every(x => on.has(x));
    all.forEach(x => (full ? on.delete(x) : on.add(x)));
  }
  c.lr = [...LT_ROWS.keys()].filter(x => on.has(x)).join('+');
  setCfg.upd(c);
  const [k, v] = Object.entries(d).find(([x]) => x.startsWith('lt'));
  const again = stageEl.querySelector(`[data-${k}="${v}"]`);
  if (again) again.focus({ preventScroll: true });
}
// remembered at once, not only when a round starts
function ltKeep(c) {
  S.setup.prs = Object.assign({}, S.setup.prs, { wt: c.wt, lr: c.lr });
  save();
}

// ---------- a round ----------
// one turn of all the letters in a new order. Look-alikes go in fives: the ones that look alike, then others, so that each
// five has a group of them as long as there are groups
function ltTurn(pool, mates) {
  const seen = new Set(),
    groups = frShuffle(pool.filter(x => mates[x.id])).flatMap(x => {
      if (seen.has(x.id)) return [];
      const g = [x].concat(pool.filter(y => mates[x.id].includes(y.id)));
      g.forEach(y => seen.add(y.id));
      return [frShuffle(g)];
    }),
    rest = frShuffle(pool.filter(x => !mates[x.id]));
  return groups.flatMap(g => g.concat(rest.splice(0, 5 - g.length))).concat(rest);
}
// the letters of a round: turn after turn until there are n, and never the same letter (or sound) twice in a row
function ltQueue(pool, n, mates = {}) {
  const q = [];
  while (q.length < n) {
    const last = q.length ? q[q.length - 1].snd : '';
    let next = ltTurn(pool, mates);
    for (let k = 0; k < 40 && next[0].snd === last; k++) next = ltTurn(pool, mates);
    q.push(...next);
  }
  return q.slice(0, n);
}
// which place in the queue comes next: not the letter that came last, if there is another; with look-alikes, most of the
// time one that looks like a letter on the board
function prLetNext(s, fits) {
  const ok = x => fits(x) && x.snd !== s.last,
    on = s.L.filter(Boolean).flatMap(x => s.mates[x.id] || []);
  if (on.length && Math.random() < 0.85) {
    const k = s.q.findIndex(x => on.includes(x.id) && ok(x));
    if (k >= 0) return k;
  }
  const k = s.q.findIndex(ok);
  return k >= 0 ? k : s.q.findIndex(fits);
}
const ltSay = c => autoSay !== 'none' && say(hira2kata(c.es)); // the katakana, or は would be read "wa"
function ltRecord(c, ok) {
  S.kn = S.kn || {};
  S.kn[c.id] = Math.min(LT_FULL, Math.max(0, ltLv(c.id) + (ok ? 1 : -1)));
  beep(ok);
  save();
}
