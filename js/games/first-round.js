// games/first-round.js: The first round: 7 questions, at the Casino's table or in the Arcade, that find out how much a new player can follow.
// Plan and rules: docs/first-round.md. The questions: languages/<code>/first-round.json (docs/first-round-recipe.md),
// fetched when a round starts; "firstRound": true in language.json says a language has them.
// It plays on the Casino's table or the Arcade's track (betGo and runGo hand over here when the set has `first`), so leaving,
// focus mode, keys, chips and analytics (sub_game first_round) are that game's. Words are never recorded. In the Arcade there
// are no lives, power-ups or high scores: all 7 questions are always played (21 Dec 2026). Then: games/after-round.js.

const FR_N = 7;
// the chance of a right answer per kind of player, lowest first: the opener right, the opener's trap, then steps 1 to 5.
// A first guess, to be tuned when people have played.
const FR_CATS = [
  {
    id: 'noob',
    n: 'Starting Out',
    d: 'You catch a word here and there. The Café is full of words you half know already.',
    right: 0.17,
    trap: 0.33,
    step: [0.5, 0.25, 0.2, 0.17, 0.17],
    mkt: 'Basic',
    cas: 'Simple word cards'
  },
  {
    id: 'fishing',
    n: 'Fishing',
    d: 'You catch the words you know. Sometimes you also take the thing they just said no to.',
    right: 0.3,
    trap: 0.5,
    step: [0.95, 0.85, 0.55, 0.33, 0.2],
    mkt: 'Basic, then Chatty once the pack sits',
    cas: 'Words, plus sentences with a clear no'
  },
  {
    id: 'following',
    n: 'Following',
    d: 'You follow what people want, and what they don’t.',
    right: 0.75,
    trap: 0.18,
    step: [0.98, 0.95, 0.9, 0.65, 0.35],
    mkt: 'Chatty and Decoy',
    cas: 'Words, plus sentences with a clear no or a hidden no'
  },
  {
    id: 'home',
    n: 'Wizard',
    d: 'You even catch what people mean but don’t say.',
    right: 0.95,
    trap: 0.04,
    step: [0.99, 0.98, 0.97, 0.93, 0.88],
    mkt: 'Chatty and Decoy',
    cas: 'Mostly the fun, twisty ones'
  }
];
const FR_STEPS = ['Opener', 'First word', 'Everyday word', 'Clear no', 'Hidden no', 'Meant, not said'];
const FR_READ = {
  right: 'Correct',
  trap: 'Knew part of it',
  refused: 'Took a refused thing',
  added: 'Fishing: added a refused thing',
  part: 'Got half of it',
  literal: 'Took it literally',
  lost: 'Guessed'
};
// the chance that a player of category c gives this answer (a: {step, r})
function frChance(c, a) {
  let p;
  if (a.step) p = a.r === 'right' ? c.step[a.step - 1] : 1 - c.step[a.step - 1];
  else p = a.r === 'right' ? c.right : a.r === 'trap' ? c.trap : 1 - c.right - c.trap;
  return Math.max(0.005, p);
}
// the category all the answers fit best; when two are nearly the same, the higher one
function frCat(log) {
  const sc = FR_CATS.map(c => log.reduce((t, a) => t + Math.log(frChance(c, a)), 0)),
    best = Math.max(...sc);
  return FR_CATS[sc.reduce((k, v, i) => (best - v <= 0.3 ? i : k), 0)];
}
// the step of the next question: after the opener by its answer, then one up or one down
const frStep = a =>
  a.step ? Math.min(5, Math.max(1, a.step + (a.r === 'right' ? 1 : -1))) : { right: 5, trap: 3 }[a.r] || 1;

// ---------- which questions this device has seen (its own key, not in S: no migration, nothing to sync) ----------
const FR_KEY = 'sprakvind-first-round';
let frSeenAll = null; // {language: {question id: when}}
function frSeen() {
  if (!frSeenAll) {
    try {
      frSeenAll = JSON.parse(localStorage.getItem(FR_KEY) || '{}') || {};
    } catch (e) {
      frSeenAll = {};
    }
  }
  return (frSeenAll[S.lang] = frSeenAll[S.lang] || {});
}
// a random question of this step that hasn't been seen; when there are none left, the one seen longest ago
function frPick(qs, step) {
  const seen = frSeen(),
    of = qs.filter(q => q.step === step),
    fresh = of.filter(q => !seen[q.id]),
    q = fresh.length
      ? fresh[Math.floor(Math.random() * fresh.length)]
      : of.reduce((a, b) => (seen[b.id] < seen[a.id] ? b : a));
  seen[q.id] = Date.now();
  try {
    localStorage.setItem(FR_KEY, JSON.stringify(frSeenAll));
  } catch (e) {}
  return q;
}
// an even shuffle: the files list the right answer first, and mix() leaves it near the front too often
function frShuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- starting ----------
// a language that has the questions (the welcome screen shows the round only then)
const frHas = () => !!(PACK && PACK.firstRound);
const FRQ = {}; // the questions per language, once fetched
// m: where it is played, 'bet' (Casino) or 'run' (Arcade)
async function frOpen(m) {
  const k = S.lang;
  try {
    if (!FRQ[k]) FRQ[k] = (await window.palLoadFirst(k)).questions;
  } catch (e) {
    return toast('The first round could not be loaded. Try again.', true);
  }
  if (S.lang !== k) return;
  closeWelcome();
  switchTo(m, () => GO[m](frSet(m)));
  toGame();
}
const frSet = m => ({ m, first: 1, n: FR_N, i: 0, ans: 0, right: 0, q: [], log: [] });
// a first-round question is on the table
const frOn = () => !!(stageEl && stageEl.querySelector('.frq'));
const frKeys = () =>
  (mode === 'bet' ? [['0–3', 'bet']] : []).concat([
    stageEl.querySelector('.opts.six')
      ? ['1 2 3 | 4 5 6', 'answer: left column | right column']
      : ['1 2 | 3 4', 'answer: left column | right column'],
    ['↵', 'next'],
    ['Q', 'hear it again']
  ]);
function frParams(p, a) {
  p.sub_game = 'first_round';
  p.question_count = a.n;
}
function frGo(s) {
  RL = null;
  s.bstart = S.chips;
  s.streak = 0;
  s.hot = false;
  inProg = s.m;
  stageEl.style.minHeight = '';
  frNext();
}

// ---------- a question ----------
// the next question of a round: {d: from the file, q: as the answer tiles and the voice want it}
function frDeal(s) {
  const last = s.log[s.log.length - 1],
    d = frPick(FRQ[S.lang], last ? frStep(last) : 0),
    q = {
      dir: 'r',
      es: d.say,
      x: [d.say, d.en],
      a: d.answers.find(a => a.r === 'right').t,
      opts: frShuffle(d.answers.map(a => a.t))
    };
  curQ = q;
  if (autoSay !== 'none')
    setTimeout(() => {
      if (curQ === q) say(q.es);
    }, 350);
  return { d, q };
}
const frHead = d =>
  `<div class="q qes frq${d.say.length > 60 ? ' long' : ''}">${es1(d.say)}${spk(d.say, 1, 'Q')}</div><div class="qsub frask">${esc(d.ask)}</div>`;
const frBody = (d, q, ok) =>
  (ok ? '' : `The answer: <b>${esc(q.a)}</b>`) +
  `<div class="rx"><span class="exs">${es1(d.say)}${spk(d.say, 0, 'Q')}</span><span class="exe">${esc(d.en)}</span>${ok ? '' : `<span class="nt">${esc(d.why)}</span>`}</div>`;
const frLog = (s, d, t, ms) =>
  s.log.push({ step: d.step, r: d.answers.find(a => a.t === t).r, t, ms, key: d.key || [] });
function frNext() {
  const s = bs,
    st = $('#stage');
  if (s.i >= s.n) return frEnd();
  if (needPick()) {
    openPick(() => frNext());
    return;
  }
  const { d, q } = frDeal(s);
  look('table');
  hotLook(s);
  const lim = () => (forCharity() ? Infinity : S.chips),
    note = !forCharity() && S.chips < 1 ? houseSpot(s) : '';
  st.innerHTML = casHead(s, 'First round') + frHead(d) + betRow(note, lim);
  let bet = null, // null = not picked yet, 0 = no bet
    t0 = 0;
  options(
    q,
    (ok, t) => {
      const ms = performance.now() - t0,
        pay = casPay(ok, bet, 1),
        win = pay.win || 0;
      frLog(s, d, t, ms);
      scored(s, ok);
      s.streak = ok ? s.streak + 1 : 0;
      if (s.streak >= 3 && !s.hot) toast('Hot table! ' + s.streak + ' in a row');
      else if (!ok && s.hot) toast('The table cools down');
      s.hot = s.streak >= 3; // the glow only: no double or nothing here
      hotLook(s);
      betPot(ok, bet, win);
      fill(res(ok ? 'good' : 'bad', payTitle(ok, pay, bet), frBody(d, q, ok)), B('nx', 'Next', 1));
      $('#nx').onclick = () => {
        s.i++;
        frNext();
      };
      paint();
      save();
      pickSoon(ok);
    },
    null,
    true
  );
  actRow();
  fbSlot(res('bad', 'Not quite · the house takes 3', frBody(d, q, false)), '', B('x', 'Next', 1));
  const chips = st.querySelector('.bchips');
  chips.onclick = e => {
    const b = e.target.closest('.bchip'),
      v = b ? +b.dataset.b : 0;
    if (!b || b.disabled || bet !== null || v > lim()) return;
    bet = v;
    chips.dataset.bet = v;
    b.classList.add('on');
    b.setAttribute('aria-pressed', 'true');
    chips.querySelectorAll('.bchip').forEach(x => (x.disabled = true));
    if (!forCharity()) $('#balv').textContent = S.chips - v;
    chipsTo($('#pst'), v, b.querySelector('.disc').getBoundingClientRect(), 'c' + (v - 1));
    st.querySelectorAll('.slot.hid').forEach(x => x.classList.remove('hid'));
    t0 = performance.now();
  };
}

// ---------- the same round in the Arcade (games/run.js: runGo) ----------
function frRunGo(s) {
  RL = null;
  run = {
    s,
    lives: 3,
    score: 0,
    combo: 0,
    shield: false,
    dbl: 0,
    over: false,
    hist: [],
    tl: [],
    gtl: [],
    ghost: false
  };
  inProg = 'run';
  look('run-arc');
  frRunNext();
}
function frRunNext() {
  const s = run.s,
    st = $('#stage');
  if (s.i >= s.n) return frEnd();
  const { d, q } = frDeal(s),
    t0 = performance.now();
  look('run-arc');
  st.innerHTML = progHTML(s, 'First round') + panelHTML() + frHead(d);
  scEnter();
  options(q, (ok, t) => {
    frLog(s, d, t, performance.now() - t0);
    run.combo = ok ? run.combo + 1 : 0;
    const gain = ok ? 10 * Math.min(run.combo, 5) : 0;
    run.score += gain;
    run.hist[s.i] = ok ? 1 : 0;
    scored(s, ok);
    beep(ok);
    runPanel();
    fbHold(); // the result and Next show once the runner has landed
    const rel = () => setTimeout(fbRelease, PHONE.matches ? 450 : 0);
    ok ? scRight(gain, false, rel) : scWrong(true, false, rel);
    const px = $('#rtrack .pxt');
    if (px) px.outerHTML = pxTrack();
    fill(
      res(ok ? 'good' : 'bad', ok ? `Correct · +${gain} pts` : 'Not quite', frBody(d, q, ok)),
      B('nx', 'Next', 1)
    );
    $('#nx').onclick = () => {
      s.i++;
      frRunNext();
    };
  });
  actRow();
  fbSlot(res('bad', 'Not quite', frBody(d, q, false)), '', B('x', 'Next', 1));
}

// ---------- the end: the level is saved, then the screen after it (games/after-round.js) ----------
function frEnd() {
  const s = frNow(),
    c = frCat(s.log);
  inProg = null;
  if (s.m === 'run') earn(Math.floor(run.score / 50)); // like any run: a chip for every 50 points
  s.hot = false;
  delete stageEl.dataset.hot;
  S.fr = Object.assign({}, S.fr, { c: c.id, t: Date.now(), via: s.m });
  if (typeof madFromFirst === 'function') madFromFirst(c.id); // the Market's Adaptive start (games/market-adapt.js)
  frLastKeep(s);
  save();
  paint();
  if (typeof roundOver === 'function') roundOver('game_completed'); // its end screen has none of the usual buttons
  afterShow(s, c);
}
// the latest round's answers, on this device only, so its last screen can be opened again (Settings → Testing, Test mode)
const FR_LAST = 'sprakvind-first-round-last';
function frLast() {
  try {
    return (JSON.parse(localStorage.getItem(FR_LAST) || '{}') || {})[S.lang] || null;
  } catch (e) {
    return null;
  }
}
function frLastKeep(s) {
  try {
    const all = JSON.parse(localStorage.getItem(FR_LAST) || '{}') || {};
    all[S.lang] = { m: s.m, log: s.log };
    localStorage.setItem(FR_LAST, JSON.stringify(all));
  } catch (e) {}
}
const frNow = () => (mode === 'run' ? run.s : bs);
// Test mode: how the level was worked out, folded under the screen after the round
function frWhy(s, c) {
  const keys = uniq(s.log.filter(a => a.r !== 'right').flatMap(a => a.key));
  return `<details class="frwhy"><summary>How it was worked out (Test mode)</summary>
 <table class="frt"><thead><tr><th>#</th><th>Step</th><th>Picked</th><th>Reading</th><th>Time</th></tr></thead><tbody>${s.log
   .map(
     (a, i) =>
       `<tr class="${a.r === 'right' ? 'ok' : 'no'}"><td>${i + 1}</td><td>${FR_STEPS[a.step]}</td><td>${esc(a.t)}</td><td>${FR_READ[a.r]}</td><td>${(a.ms / 1000).toLocaleString(LOC(), { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s</td></tr>`
   )
   .join('')}</tbody></table>
 <h4>What the game would set</h4><dl class="srw"><div><dt>Market</dt><dd>${c.mkt}</dd></div><div><dt>Casino and Arcade</dt><dd>${c.cas}</dd></div></dl>
 <h4>Small words to train</h4>${keys.length ? `<ul>${keys.map(k => `<li>${es1(k)}</li>`).join('')}</ul>` : '<p>None: every answer was correct.</p>'}
 <button type="button" id="fragain">Play as a new player</button></details>`;
}
