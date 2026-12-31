// games/signs.js: Signs ("sgn", Test mode): small words without a word of English. You hear (and read) the language, and
// answer by tapping a picture. Her idea, 15 Dec 2026; the design and what's next: docs/signs.md.
//
// Three kinds of round (cfg.v), one toggle on the start screen:
// - words:     a small word hangs over the road; tap the sign that means it (30 signs in 5 families, cfg.t)
// - questions: a whole question; tap the KIND of answer it wants (the 8 question words), then you hear the answer
// - door:      someone calls out who gets in to the party; tap the guests, open the door
// The pictures: games/signs-art.js. The content: languages/<code>/signs.json, fetched when the screen opens. It is its
// own activity: no chips, no bets, and the words' progress isn't touched. It keeps only how fast and how well the last
// round of each kind went, on this device (SG_KEY).

// the languages that have a signs.json (add the code here when one is added)
const SG_LANGS = ['es', 'de', 'sv'];
// a language file a player loaded ("es-small") uses the signs of its language
const sgBase = () => String(LANG.code || '').split('-')[0];
const sgHas = () => SG_LANGS.includes(sgBase());

const SG_KINDS = [
  ['words', 'Words', 'One small word, four signs.'],
  ['questions', 'Questions', 'What kind of answer do they want?'],
  ['door', 'The door', 'Listen for who gets in.']
];
// the families of signs: [id, name, sign ids]
const SG_FAMS = [
  ['ask', 'Question words', ['who', 'what', 'when', 'where', 'how', 'why', 'which', 'much']],
  ['amount', 'How much', ['all', 'almost', 'some', 'none']],
  ['people', 'Who', ['everyone', 'someone', 'other', 'noone']],
  ['time', 'When', ['always', 'sometimes', 'never', 'now', 'before', 'after']],
  ['yesno', 'Yes, no & with', ['yes', 'no', 'with', 'without', 'here', 'there', 'also', 'neither']]
];
const SG_ALL = SG_FAMS.flatMap(f => f[2]);
const sgFam = id => SG_FAMS.find(f => f[2].includes(id));
// the signs that are easiest to mix up: always among the four
const SG_NEAR = {
  who: ['what', 'which'],
  what: ['which', 'who'],
  when: ['where', 'how'],
  where: ['when', 'what'],
  how: ['much', 'why'],
  why: ['how', 'when'],
  which: ['what', 'who'],
  much: ['how', 'what'],
  always: ['sometimes', 'never'],
  sometimes: ['always', 'never'],
  never: ['sometimes', 'always'],
  now: ['before', 'after'],
  before: ['after', 'now'],
  after: ['before', 'now'],
  yes: ['no', 'also'],
  no: ['yes', 'neither'],
  with: ['without', 'also'],
  without: ['with', 'no'],
  here: ['there', 'now'],
  there: ['here', 'yes'],
  also: ['neither', 'yes'],
  neither: ['also', 'no']
};
// what a sign's colour means, her two ways (16 Dec 2026), switched on the start screen and during a round:
// - aspect:   what the word is about; a question word has the colour of its answers (cuándo, siempre, ahora…)
// - function: what the word does to the sentence: yes, partly, no, a question, pointing
const SG_WAYS = {
  aspect: [
    ['#c43d74', ['who', 'everyone', 'someone', 'other', 'noone']], // people
    ['#185fa5', ['when', 'always', 'sometimes', 'never', 'now', 'before', 'after']], // time
    ['#0f7a5e', ['where', 'here', 'there']], // places
    ['#c4501f', ['much', 'all', 'almost', 'some', 'none']], // amounts
    ['#6a4fc0', ['what', 'how', 'why', 'which']], // the other questions
    ['#8a5a14', ['yes', 'no', 'also', 'neither', 'with', 'without']] // yes, no and company
  ],
  function: [
    ['#2f7d32', ['yes', 'all', 'everyone', 'always', 'with', 'also']], // yes
    ['#a87400', ['almost', 'some', 'sometimes', 'someone']], // partly
    ['#c62f2e', ['no', 'none', 'noone', 'never', 'without', 'neither']], // no
    ['#185fa5', ['who', 'what', 'when', 'where', 'how', 'why', 'which', 'much']], // a question
    ['#6b7080', ['now', 'before', 'after', 'here', 'there', 'other']] // pointing
  ]
};
const sgWay = () => (sgPast().way === 'function' ? 'function' : 'aspect');
const sgCol = id => SG_WAYS[sgWay()].find(x => x[1].includes(id))[0];
const sgWays = () =>
  `<span class="sgways" role="group" aria-label="Sign colours">${[
    ['aspect', 'By aspect'],
    ['function', 'By function']
  ]
    .map(([w, n]) => `<button type="button" data-sgway="${w}" aria-pressed="${w === sgWay()}">${n}</button>`)
    .join('')}</span>`;

// ---------- the content ----------
const SGD_ALL = {}; // signs.json per language, once fetched
const sgD = () => SGD_ALL[sgBase()] || null;
async function sgLoad() {
  const c = sgBase();
  if (!SGD_ALL[c]) SGD_ALL[c] = await window.palLoadSigns(c);
  return SGD_ALL[c];
}
// the last round of each kind, per language: {es: {words: {avg, right, n}}}, and the colours chosen (way)
const SG_KEY = 'sprakvind-signs';
const sgPast = () => {
  try {
    return JSON.parse(localStorage.getItem(SG_KEY) || '{}') || {};
  } catch (e) {
    return {};
  }
};
const sgLast = v => (sgPast()[sgBase()] || {})[v] || null;
function sgKeep(v, x) {
  const p = sgPast(),
    c = sgBase();
  p[c] = Object.assign({}, p[c], { [v]: x });
  try {
    localStorage.setItem(SG_KEY, JSON.stringify(p));
  } catch (e) {}
}
const sgEar = () => hideOf('sgn', 'word') === 'off' && canSpeak();
const sgSecs = ms =>
  (ms / 1000).toLocaleString(LOC(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
// *small words* in a door sentence are marked; sgPlain is the same without the marks
const sgPlain = t => t.replace(/\*/g, '');
const sgMark = t => esc(t).replace(/\*([^*]+)\*/g, '<mark>$1</mark>');
const sgLangAttr = () => ` lang="${sgBase()}"`;

// ---------- the road: your progress, with a little car ----------
const SG_CAR = `<svg viewBox="0 0 64 34" aria-hidden="true"><path d="M4 26V18c0-3 2-5 5-5h5l7-8c1-2 3-2 5-2h14c3 0 5 1 7 3l7 7 4 1c3 1 4 3 4 6v6z" fill="#ffc83d" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/><path d="M19 13l5-6h8v6zM36 7h6l6 6H36z" fill="#23252b"/><circle cx="17" cy="26" r="6" fill="#23252b" stroke="#fff" stroke-width="2.500"/><circle cx="48" cy="26" r="6" fill="#23252b" stroke="#fff" stroke-width="2.500"/></svg>`;
const sgRoad = s =>
  `<div class="sgroad" role="progressbar" aria-label="Progress through the round" aria-valuemin="0" aria-valuemax="${s.n}" aria-valuenow="${s.i}"><span class="sglane"></span><span class="sgcar" id="sgcar" style="--k:${s.i / s.n}">${SG_CAR}</span><span class="sgflag" aria-hidden="true"></span></div>`;
function sgDrive(s) {
  const c = $('#sgcar');
  if (!c) return;
  c.style.setProperty('--k', (s.i + 1) / s.n);
  c.parentNode.setAttribute('aria-valuenow', s.i + 1);
}
const sgTop = s =>
  `<div class="sgtop"><span><span class="sglab">${esc(s.lab)} · </span><b>${s.i + 1}</b> of ${s.n}</span>${s.v === 'door' ? '' : sgWays()}<span class="sgrun" id="sgrun"${s.run > 1 ? '' : ' hidden'}>${s.run} in a row</span></div>`;

// ---------- the start screen ----------
// a round's small picture on the toggle
const SG_PIC = {
  words: () => ['where', 'never', 'some'],
  questions: () => ['who', 'when', 'why']
};
const sgSign = id => `<span class="sgs1" data-sign="${id}" style="--c:${sgCol(id)}">${sgArt(id)}</span>`;
const sgPicOf = v =>
  v === 'door'
    ? `<span class="sgkp">${['dog', 'wit', 'rob'].map(sgGuest).join('')}</span>`
    : `<span class="sgkp">${SG_PIC[v]().map(sgSign).join('')}</span>`;
const sgIds = cfg =>
  cfg.v === 'questions'
    ? SG_FAMS[0][2]
    : cfg.t
      ? (SG_FAMS.find(f => f[0] === cfg.t) || SG_FAMS[0])[2]
      : SG_ALL;
// the wall: every sign of the round with its word; tap one to hear it
function sgWall(cfg) {
  const d = sgD();
  if (!d) return '<p class="sgwait">Putting up the signs…</p>';
  if (cfg.v === 'door')
    return Object.keys(SG_GUEST)
      .map(
        g =>
          `<button type="button" class="sgw sgwg" data-say="${esc(d.guests[g].w)}">${sgGuest(g)}<b${sgLangAttr()}>${esc(d.guests[g].w)}</b></button>`
      )
      .join('');
  return sgIds(cfg)
    .map(
      id =>
        `<button type="button" class="sgw" data-say="${esc(d.words[id].w)}" title="${esc(d.words[id].en)}">${sgSign(id)}<b${sgLangAttr()}>${esc(d.words[id].w)}</b></button>`
    )
    .join('');
}
SUI.sgn = cfg => {
  const note = {
    words: 'Tap a sign to hear it.',
    questions: 'Eight signs, one for each kind of answer. Tap one to hear its word.',
    door: 'Tap the ones who get in. Anyone who isn’t mentioned waits outside.'
  };
  return {
    html: `<div class="sgh"><h3>Signs <small class="dvtest">test mode</small></h3><p>The small words, in pictures. You hear it and tap what it means. No English until you’ve answered.</p></div>
 <h4 id="sgkh">What kind of round?</h4><div class="sgkinds" role="group" aria-labelledby="sgkh" data-k="v">${SG_KINDS.map(([v, n, t]) => `<button type="button" class="sgk" data-v="${v}" aria-pressed="${v === cfg.v}">${sgPicOf(v)}<b>${n}</b><span>${t}</span></button>`).join('')}</div>
 <div id="sgfams"><h4 id="sgfh">Which signs?</h4><div class="sgfs" role="group" aria-labelledby="sgfh" data-k="t"><button type="button" data-v="" aria-pressed="${!cfg.t}">All ${SG_ALL.length}</button>${SG_FAMS.map(([id, n]) => `<button type="button" data-v="${id}" aria-pressed="${id === cfg.t}">${esc(n)}</button>`).join('')}</div></div>
 <h4 id="sgnh">How many?</h4><div class="sgfs" role="group" aria-labelledby="sgnh" data-k="n">${[7, 12, 20].map(n => `<button type="button" data-v="${n}" aria-pressed="${n === cfg.n}">${n}</button>`).join('')}</div>
 ${hideCtl('sgn')}<div class="sgwh"><h4 id="sgwh"></h4>${sgWays()}</div><div class="sgwallw"><div class="sgwall" id="sgwall"></div><p class="sgnote" id="sgnote"></p></div><div class="gofoot sggo"><span class="gico sggico" aria-hidden="true">${SG_CAR}</span><div class="pinfo"><b id="dsum"></b><span id="sinfo"></span></div><button class="pri go" id="sgo">Start</button></div>`,
    upd: c => {
      const w = $('#sgwall');
      if (!w) return;
      $('#sgfams').hidden = c.v !== 'words';
      stageEl.querySelector('.sgways').hidden = c.v === 'door';
      w.className = 'sgwall ' + c.v;
      w.innerHTML = sgWall(c);
      $('#sgnote').textContent = note[c.v];
      $('#sgwh').textContent = c.v === 'door' ? 'The guests' : 'The signs';
      const l = sgLast(c.v),
        sec = { words: [5, 9], questions: [8, 13], door: [10, 17] }[c.v];
      $('#dsum').textContent =
        `${c.n} ${c.v === 'door' ? 'times at the door' : c.v}, about ${minsRange(c.n, ...sec)} minutes`;
      $('#sinfo').textContent = l
        ? `Last time: ${l.right} of ${l.n} correct${l.avg ? `, ${sgSecs(l.avg)} s each` : ''}`
        : 'No chips and no bets here, just the words.';
    },
    bind: () => {
      const c = setCfg.cfg;
      $('#sgwall').onclick = e => {
        const b = e.target.closest('.sgw');
        if (!b) return;
        b.classList.remove('pop');
        void b.offsetWidth;
        b.classList.add('pop');
      };
      if (!sgD())
        sgLoad().then(
          () =>
            mode === 'sgn' &&
            !inProg &&
            setCfg &&
            setCfg.cfg === c &&
            $('#sgwall') &&
            ($('#sgwall').innerHTML = sgWall(c)),
          () =>
            $('#sgwall') &&
            ($('#sgwall').innerHTML =
              '<p class="sgwait">The signs could not be loaded. Try again in a moment.</p>')
        );
    }
  };
};

// ---------- a round ----------
let sg = null;
// n things from a list, none twice until all have been used, and never the same twice in a row
function sgDeal(list, n, same = (a, b) => a === b) {
  const out = [];
  while (out.length < n) {
    const b = frShuffle(list);
    if (out.length && b.length > 1 && same(b[0], out[out.length - 1])) b.push(b.shift());
    out.push(...b);
  }
  return out.slice(0, n);
}
function sgnGo(cfg) {
  if (!sgD()) {
    sgLoad().then(
      () => mode === 'sgn' && !inProg && sgnGo(cfg),
      () => toast('The signs could not be loaded. Try again.', true)
    );
    return;
  }
  const d = sgD(),
    v = cfg.v,
    fam = v === 'words' && cfg.t ? SG_FAMS.find(f => f[0] === cfg.t) : null;
  sg = {
    m: 'sgn',
    cfg: Object.assign({}, cfg),
    v,
    n: cfg.n,
    i: 0,
    ans: 0,
    right: 0,
    run: 0,
    best: 0,
    ms: [],
    miss: [],
    lv: 1,
    up: 0,
    used: [],
    lab: SG_KINDS.find(k => k[0] === v)[1] + (fam ? ': ' + fam[1] : ''),
    q:
      v === 'words'
        ? sgDeal(sgIds(cfg), cfg.n)
        : v === 'questions'
          ? sgDeal(d.questions, cfg.n, (a, b) => a.s === b.s)
          : []
  };
  inProg = 'sgn';
  look('sgn');
  stageEl.style.minHeight = '';
  sgNext();
}
function sgNext() {
  const s = sg;
  if (s.i >= s.n) return sgEnd();
  s.done = false;
  s.t0 = performance.now();
  if (s.v === 'door') return sgDoor();
  const d = sgD(),
    q = s.q[s.i],
    id = s.v === 'words' ? q : q.s,
    fam = sgFam(id)[2],
    near = (SG_NEAR[id] || []).slice(0, 2),
    rest = frShuffle(fam.filter(x => x !== id && !near.includes(x))),
    opts = frShuffle([id, ...near, ...rest].slice(0, 4));
  s.cur = { id, q, text: s.v === 'words' ? d.words[id].w : q.q };
  $('#stage').innerHTML =
    `<div class="sg ${s.v}">${sgTop(s)}<div class="sggan"><span class="sgleg"></span><span class="sgleg r"></span>${sgBoard(s.cur.text, s.v === 'words')}</div>` +
    `<div class="sgs" role="group" aria-label="Which sign is it?">${opts.map((o, i) => `<button type="button" class="sgp" data-id="${o}" data-sign="${o}" data-n="${i + 1}" style="--c:${sgCol(o)};--d:${i}" aria-label="Sign ${i + 1}: ${esc(SG_ALT[o])}"><span class="sgplate">${sgArt(o)}</span><span class="sgpole"></span></button>`).join('')}</div>` +
    `<div class="sgres" id="sgres" role="status"></div>${sgRoad(s)}</div>`;
  stageEl.querySelector('.sgs').onclick = e => {
    const b = e.target.closest('.sgp');
    if (b) sgPick(b);
  };
  sgSay(s.cur.text);
}
// what the picture shows, for screen readers (never the answer itself)
const SG_ALT = {
  who: 'a person',
  what: 'a box',
  when: 'a clock',
  where: 'a map with a pin',
  how: 'a list, one, two, three',
  why: 'dominoes falling',
  which: 'three cups, one ticked',
  much: 'piles of coins',
  all: 'a whole pie',
  almost: 'a pie with one piece gone',
  some: 'one piece of pie',
  none: 'an empty plate',
  everyone: 'three people',
  someone: 'a person with a question mark',
  other: 'an arrow from one person to another',
  noone: 'a person who is missing',
  always: 'seven days, all filled in',
  sometimes: 'seven days, two filled in',
  never: 'seven days, none filled in',
  now: 'an arrow pointing at the middle of a line',
  before: 'a dot to the left of the middle',
  after: 'a dot to the right of the middle',
  yes: 'a big tick',
  no: 'a no-entry sign',
  with: 'a cup and a biscuit',
  without: 'a cup, the biscuit is missing',
  here: 'an arrow pointing at a person',
  there: 'a person, and a pin far away',
  also: 'two people with a tick each',
  neither: 'two people with a cross each'
};
// the big road sign with the word or the sentence; with listen only it shows a speaker until you've answered
const sgBoard = (t, big) =>
  sgEar()
    ? `<button type="button" class="sgboard ear" id="sgboard" data-say="${esc(t)}" aria-label="Listen again">${SPK}<span>Listen</span></button>`
    : `<div class="sgboard${big ? ' big' : ''}" id="sgboard"><span${sgLangAttr()}>${esc(t)}</span>${spk(t, 1, 'Q')}</div>`;
function sgSay(t) {
  const s = sg,
    i = s.i;
  if (autoSay === 'none' && !sgEar()) return;
  setTimeout(() => {
    if (sg === s && s.i === i && inProg === 'sgn' && !s.done) say(t);
  }, 350);
}
// the board after the answer: the text (also after listen only), with the small word marked
function sgShow(html, t) {
  const b = $('#sgboard');
  if (!b) return;
  b.outerHTML = `<div class="sgboard told${sg.v === 'words' ? ' big' : ''}" id="sgboard"><span${sgLangAttr()}>${html}</span>${spk(t, 1, 'Q')}</div>`;
}
function sgScore(ok, ms, missed) {
  const s = sg;
  s.done = true;
  s.ans++;
  if (ok) {
    s.right++;
    s.run++;
    s.best = Math.max(s.best, s.run);
    s.ms.push(ms);
  } else {
    s.run = 0;
    s.miss.push(missed);
  }
  beep(ok);
  const r = $('#sgrun');
  if (r) {
    r.hidden = s.run < 2;
    r.textContent = s.run + ' in a row';
  }
  sgDrive(s);
}
const sgNextBtn = () => {
  const s = sg,
    b = $('#nx');
  b.onclick = () => {
    if (sg !== s || !s.done) return;
    s.i++;
    sgNext();
  };
  b.focus({ preventScroll: true });
};
const sgLastOne = () => (sg.i + 1 >= sg.n ? 'See how it went' : 'Next');
function sgPick(b) {
  const s = sg;
  if (s.done) return;
  const d = sgD(),
    { id, q, text } = s.cur,
    ok = b.dataset.id === id,
    ms = performance.now() - s.t0;
  stageEl.querySelectorAll('.sgp').forEach(x => {
    x.disabled = true;
    x.classList.add(x.dataset.id === id ? 'ok' : x === b ? 'bad' : 'off');
  });
  sgScore(ok, ms, { id });
  const w = d.words[id],
    title = ok ? (ms < 2500 ? 'Correct, and fast' : 'Correct') : 'Not that one';
  // words: the word in a sentence. Questions: the answer they got. The sign they picked by mistake says what it means.
  const wrong = ok
    ? ''
    : `<p class="sgwhy">${sgSign(b.dataset.id)}<span>That one is <b${sgLangAttr()}>${esc(d.words[b.dataset.id].w)}</b> (${esc(d.words[b.dataset.id].en)}).</span></p>`;
  if (s.v === 'words') {
    sgShow(esc(text), text);
    $('#sgres').innerHTML = sgCard(
      ok,
      title,
      `<p class="sgl1"><b${sgLangAttr()}>${esc(w.w)}</b> · ${esc(w.en)}</p>${wrong}<p class="sgl2"><span${sgLangAttr()}>${esc(w.x[0])}</span>${spk(w.x[0], 0, 'A')}<small>${esc(w.x[1])}</small></p>`
    );
  } else {
    sgShow(esc(text).replace(esc(q.k), `<mark>${esc(q.k)}</mark>`), text);
    $('#sgres').innerHTML = sgCard(
      ok,
      title,
      `<p class="sgl1"><span class="sgdash" aria-hidden="true">–</span><b${sgLangAttr()}>${esc(q.a)}</b>${spk(q.a, 0, 'A')}</p><p class="sgl2"><small>${esc(q.en)} – ${esc(q.aen)}</small></p>${wrong}`
    );
    // the answer is said too, a moment later: a tiny conversation
    if (ok && autoSay !== 'none') {
      const i = s.i;
      setTimeout(() => sg === s && s.i === i && inProg === 'sgn' && say(q.a), 450);
    }
  }
  sgNextBtn();
}
const sgCard = (ok, title, body) =>
  `<div class="res sgcard ${ok ? 'good' : 'bad'}"><div class="sgct"><div class="rh"><span class="ri" aria-hidden="true">${ok ? '✓' : '✗'}</span><span>${title}</span></div>${body}</div><button class="pri" id="nx">${sgLastOne()}</button></div>`;

// ---------- the door ----------
// a sentence from the language's door list, filled in with guests. It starts easy (3 guests, one clear thing) and gets
// trickier after two right in a row (4 guests, then 5 and a change of mind); a miss takes it down one.
const SG_CROWD = [0, 3, 4, 5];
function sgDoorPick(s) {
  const d = sgD(),
    need = r => (/\{[cC]\d?\}/.test(r.t) ? 3 : /\{[bB]\d?\}/.test(r.t) ? 2 : /\{[aA]\d?\}/.test(r.t) ? 1 : 0),
    of = d.door.filter(r => r.lv === s.lv),
    fresh = of.filter(r => !s.used.includes(r)),
    r = frShuffle(fresh.length ? fresh : of)[0],
    g = frShuffle(Object.keys(SG_GUEST)).slice(0, SG_CROWD[s.lv]),
    who = frShuffle(g).slice(0, need(r)),
    by = { a: who[0], b: who[1], c: who[2] },
    up = t => t.charAt(0).toLocaleUpperCase(sgBase()) + t.slice(1),
    form = (x, f) => (f === '3' ? x.dat || x.w : f === '4' ? x.acc || x.w : x.w),
    put = (t, en) =>
      t.replace(/\{([abcABC])([34])?\}/g, (m, k, f) => {
        const x = d.guests[by[k.toLowerCase()]],
          w = en ? x.en : form(x, f);
        return k === k.toUpperCase() ? up(w) : w;
      }),
    in0 = r.in.replace('*', ''),
    named = [...in0.replace('-', '')].map(k => by[k]);
  if (!fresh.length) s.used = s.used.filter(x => x.lv !== s.lv);
  s.used.push(r);
  return {
    r,
    g,
    t: put(r.t),
    en: put(r.en, true),
    in: r.in.startsWith('*') ? g.filter(x => !named.includes(x)) : named
  };
}
function sgDoor() {
  const s = sg,
    d = sgD(),
    c = (s.cur = sgDoorPick(s));
  c.text = sgPlain(c.t);
  c.got = new Set();
  $('#stage').innerHTML =
    `<div class="sg door">${sgTop(s)}<div class="sgparty"><div class="sgcall">${sgBoard(c.text, false)}</div>` +
    `<div class="sgdoor" id="sgdoor" aria-hidden="true"><span class="sglamp"></span><span class="sgframe"><span class="sgglow"></span><span class="sgleaf"></span></span></div>` +
    `<div class="sgq" role="group" aria-label="The guests: tap the ones who get in">${c.g.map((g, i) => `<button type="button" class="sgguest" data-g="${g}" data-n="${i + 1}" aria-pressed="false" style="--d:${i}">${sgGuest(g)}<span class="sgname"${sgLangAttr()}>${esc(d.guests[g].w)}</span><span class="sgin" aria-hidden="true">✓</span></button>`).join('')}</div></div>` +
    `<div class="sgres" id="sgres" role="status"><div class="sgopen"><p id="sgcount"></p><button class="pri" id="sgopen"></button></div></div>${sgRoad(s)}</div>`;
  stageEl.querySelector('.sgq').onclick = e => {
    const b = e.target.closest('.sgguest');
    if (b) sgTap(b);
  };
  $('#sgopen').onclick = sgOpen;
  sgCount();
  sgSay(c.text);
}
function sgTap(b) {
  const c = sg.cur,
    g = b.dataset.g;
  if (sg.done) return;
  if (c.got.has(g)) c.got.delete(g);
  else c.got.add(g);
  b.setAttribute('aria-pressed', c.got.has(g));
  sgCount();
}
function sgCount() {
  const n = sg.cur.got.size;
  $('#sgcount').textContent = n
    ? `${n} of ${sg.cur.g.length} get in`
    : 'Tap the ones who get in. Nobody? Keep it shut.';
  $('#sgopen').textContent = n ? 'Open the door' : 'Keep it shut';
}
function sgOpen() {
  const s = sg,
    c = s.cur;
  if (s.done) return;
  const d = sgD(),
    ms = performance.now() - s.t0,
    bad = c.g.filter(g => c.got.has(g) !== c.in.includes(g)),
    ok = !bad.length,
    door = $('#sgdoor'),
    to = door.getBoundingClientRect();
  if (ok) {
    if (++s.up >= 2 && s.lv < 3) {
      s.lv++;
      s.up = 0;
    }
  } else {
    s.up = 0;
    s.lv = Math.max(1, s.lv - 1);
  }
  sgScore(ok, ms, { t: c.t, en: c.en, g: c.in });
  if (c.in.length) door.classList.add('open');
  // the ones on the list walk in, whatever you picked; the others stay, and the ones you got wrong say so
  let k = 0;
  stageEl.querySelectorAll('.sgguest').forEach(b => {
    const g = b.dataset.g,
      r = b.getBoundingClientRect(),
      goes = c.in.includes(g);
    b.disabled = true;
    b.classList.add(goes ? 'goes' : 'stays');
    if (bad.includes(g)) {
      b.classList.add('wrong');
      b.insertAdjacentHTML('beforeend', `<span class="sgtag">${goes ? 'gets in' : 'stays out'}</span>`);
    }
    if (goes) {
      b.style.setProperty('--x', Math.round(to.left + to.width / 2 - r.left - r.width / 2) + 'px');
      b.style.setProperty('--y', Math.round(to.bottom - r.bottom + 14) + 'px');
      b.style.setProperty('--w', (bad.length ? 900 : 250) + k++ * 170 + 'ms');
    }
  });
  sgShow(sgMark(c.t), c.text);
  const list = xs => xs.map(g => `<b${sgLangAttr()}>${esc(d.guests[g].w)}</b>`).join(', ');
  $('#sgres').innerHTML = sgCard(
    ok,
    ok ? (c.in.length ? 'Correct, in they go' : 'Correct, nobody gets in') : 'Not quite',
    `<p class="sgl2"><small>${esc(sgPlain(c.en))}</small></p>${ok ? '' : `<p class="sgwhy"><span>${c.in.length ? 'In: ' + list(c.in) : 'Nobody gets in'}.</span></p>`}`
  );
  sgNextBtn();
}

// ---------- the end ----------
function sgEnd() {
  const s = sg,
    d = sgD(),
    avg = s.ms.length ? s.ms.reduce((a, b) => a + b, 0) / s.ms.length : 0,
    was = sgLast(s.v),
    all = s.right === s.n;
  inProg = null;
  look('sgn');
  // faster or slower than last time: only said when it's good news, and only when at least half was right both times
  const faster =
    was && was.avg && avg && s.right * 2 >= s.n && was.right * 2 >= was.n && was.avg - avg >= 200
      ? was.avg - avg
      : 0;
  sgKeep(s.v, { avg: Math.round(avg), right: s.right, n: s.n });
  const stat = (a, b) => `<div><b>${a}</b><span>${b}</span></div>`,
    ids = uniq(s.miss.filter(x => x.id).map(x => x.id)),
    doors = s.miss.filter(x => x.t);
  $('#stage').innerHTML =
    `<div class="sg sgend"><div class="sgboard big fin"><span>${all ? 'All right!' : 'You’re there'}</span></div>` +
    `<div class="sgstats">${stat(`${s.right} of ${s.n}`, 'correct')}${stat(s.best, 'most in a row')}${avg ? stat(sgSecs(avg) + ' s', 'for a correct answer') : ''}</div>` +
    (faster ? `<p class="sgfast">${sgSecs(faster)} s faster than last time.</p>` : '') +
    (ids.length
      ? `<h4>Signs to look at again</h4><div class="sgwall">${ids.map(id => `<button type="button" class="sgw" data-say="${esc(d.words[id].w)}">${sgSign(id)}<b${sgLangAttr()}>${esc(d.words[id].w)}</b><small>${esc(d.words[id].en)}</small></button>`).join('')}</div>`
      : '') +
    (doors.length
      ? `<h4>Trouble at the door</h4><ul class="sgdoors">${doors.map(x => `<li><span${sgLangAttr()}>${sgMark(x.t)}</span>${spk(sgPlain(x.t), 0)}<small>${esc(sgPlain(x.en))}</small></li>`).join('')}</ul>`
      : '') +
    `</div><div class="btns endb"><button class="pri" id="same">Play again</button><button id="endx">Exit</button></div>`;
  bindEnd(s);
}
// keys: 1–5 = the signs or the guests, left to right
function sgKey(k) {
  const b = stageEl.querySelector(`.sgs [data-n="${k}"], .sgq [data-n="${k}"]`);
  if (b && !b.disabled) b.click();
  return !!b;
}

// the switch repaints the signs that are up; the question stays
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-sgway]');
  if (!b) return;
  try {
    localStorage.setItem(SG_KEY, JSON.stringify(Object.assign(sgPast(), { way: b.dataset.sgway })));
  } catch (err) {}
  stageEl
    .querySelectorAll('[data-sgway]')
    .forEach(x => x.setAttribute('aria-pressed', x.dataset.sgway === sgWay()));
  stageEl.querySelectorAll('[data-sign]').forEach(x => x.style.setProperty('--c', sgCol(x.dataset.sign)));
});

// ---------- this game in the list of activities (core/games.js) ----------
game('sgn', {
  tab: 92,
  test: true, // only with Test mode on
  tag: 'WIP',
  show: () => sgHas(),
  name: 'Signs',
  short: 'Signs',
  icon: '<rect x="4.500" y="3" width="15" height="11" rx="2"/><path d="M12 14v7.500M9 21.500h6"/><path d="m8.500 8.700 2.400 2.400 4.600-4.900"/>',
  tip: 'The small words in pictures: hear it, tap the sign',
  look: 'sgn',
  go: 'sgnGo',
  sizes: [[7, 12, 20], 12],
  topic: t => (SG_FAMS.some(f => f[0] === t) ? t : ''),
  extra: d => ({ v: SG_KINDS.some(k => k[0] === d.v) ? d.v : 'words' }),
  opts: [OPT_WORD],
  optsNote: 'Listen only: you hear it, and it shows after you answer.',
  keys: [
    ['1–5', 'tap that one'],
    ['Q', 'hear it again'],
    ['A', 'hear the answer card'],
    ['↵', 'next']
  ],
  leave: 'Leave this round?',
  state: () => sg,
  track: 'signs',
  view: 'signs',
  play: 'signs',
  params: (p, a) => {
    p.sub_game = a.v;
    p.question_count = a.n;
    p.game_parameters = 'signs=' + (a.t || 'all') + ',show_word=' + (trkHide('sgn', 'word') || 'on');
  }
});
