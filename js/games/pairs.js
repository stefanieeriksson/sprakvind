// games/pairs.js: Pairs ("prs", Test mode): tap a word and what it means. Five words on the left, five meanings or pictures on the right.
//
// Her design (1 Jan 2027; docs/pairs.md):
// - Two ways to play. Casual: 15, 30 or 60 pairs, no clock. Tempo: 1, 2 or 3 minutes, and the score is how many pairs you match
//   in that time (not how fast you clear them).
// - The board: "New pairs fill in" (two pairs gone: two new ones take the four gaps, mixed, so a gap never tells which two
//   belong together) or "Five at a time" (clear the five, then five new ones).
// - Pictures (a switch, on at first): only words with a drawing somewhere in the Market, shown instead of the meaning. Off: every
//   word, with its meaning (her call, 1 Jan 2027).
// - Two words with the same meaning, a near-synonym or the same picture are never on the board together (prClash).
// - A miss: both tiles shake. That word comes back later in the round, until it is matched without a miss.
// - Word progress: only a word's first try in a round. Pairs lifts a word to Getting there at most (PR_TOP), and a word that
//   is Solid stays as it is; a miss lowers a word one step. No chips.
// - How it looks: games/pairs-socks.js (Laundry day). Every match hangs a pair of socks on the line.
// - Japanese can also be played with its letters instead of words: games/pairs-letters.js.
// The words: the Library's picked packs, or Smart mix without a pick. Best scores (Tempo): S.bests.prs, per language.

const PR_TOP = 3; // the highest box a match here can give (Getting there; core/state.js, wordLv)
const PR_MODES = [
  ['casual', 'Casual', 'No clock'],
  ['tempo', 'Tempo', 'As many pairs as you can']
];
const PR_FLOW = [
  ['fill', 'New pairs fill in', 'Two new ones at a time'],
  ['five', 'Five at a time', 'Clear them, then five new']
];
const PR_SIZES = [15, 30, 60];
const PR_TIMES = [60, 120, 180]; // seconds
const prIn = (list, v) => (list.find(x => x[0] === v) || list[0])[0];
// the board of a round: a small pick of letters is always cleared each time
const prFlow = c => (ltOn(c) && ltSmall(ltPool(c)) ? 'five' : c.fl);
const prKey = c => `${ltOn(c) ? 'let-' : ''}${c.tm}-${prFlow(c)}`;
const prBest = c => ((bests().prs || {})[prKey(c)] || 0) + 0;

// ---------- which words ----------
const prPics = () => hideOf('prs', 'pic') !== 'off';
// words that aren't sold, whose emoji belongs to the drawing of something else (pack/drawing; "ja:" only there): no picture
const PR_NOT = new Set(
  (
    'body/spoon nature/ice_pack nature/flower time/flower money/label money/box cosas/picture ' +
    'casa/coffee casa/milk casa/basket casa/soup ja:ropa/dress ja:ropa/trousers ja:ropa/shirt'
  ).split(' ')
);
// the Market's other drawings, by card id: the restaurant's dishes and extras, the fix-it service's rooms, things and tools ("@…")
let prMore = { of: null, art: {} };
function prOther(c) {
  if (prMore.of !== C) {
    const art = {},
      add = (w, k) => {
        const x = w && wcard(w);
        if (x && !art[x.id]) art[x.id] = k;
      };
    for (const s of SHOPS) {
      if (s.resto)
        for (const d of RCOURSE.flatMap(k => s.resto.menu[k] || []).concat(s.resto.mods || []))
          if (restoArt(d.k)) add(d.w, RESTO_ART[d.k] || d.k);
      if (s.fix) for (const [w, v] of Object.entries(s.fix.e || {})) if (FIX_ART[v.slice(1)]) add(w, v);
    }
    prMore = { of: C, art };
  }
  return prMore.art[c.id] || '';
}
// the name of a word's drawing, or ''
function prArt(c) {
  const more = prOther(c),
    k = goodsKey(c, LANG.code),
    at = `${c.o}/${k.replace(/ /g, '_')}`;
  if (c.o === 'cafe' && more === 'fish dish') return more; // the shelf's fish is a goldfish
  return k && (c.s || !(PR_NOT.has(at) || PR_NOT.has(`${LANG.code}:${at}`))) ? k : more;
}
// the drawing a word shows instead of its meaning, or ''
function prPic(c) {
  const k = prPics() && prArt(c);
  if (!k) return '';
  return k[0] === '@'
    ? fixPic(k)
    : `<svg viewBox="0 0 64 64" class="gdsvg" aria-hidden="true">${GOODS_ART[k]}</svg>`;
}
// a meaning in its parts, to compare: "to go, to walk" and "walk" have one in common
const prParts = c =>
  c.en
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .split(/[,;/]/)
    .map(x => x.trim().replace(/^(to|the|a|an|att|en|ett) /, ''))
    .filter(Boolean);
function prClash(a, b) {
  if (a.snd) return a.snd === b.snd; // letters: the same sound
  if (a.id === b.id || a.es === b.es || EXS.has(a.es + '|' + b.es)) return true;
  if ((HU_SAME[sgBase()] || []).some(p => p.includes(a.es) && p.includes(b.es))) return true;
  const ka = prArt(a);
  if (ka && ka === prArt(b)) return true;
  const pa = prParts(a);
  return prParts(b).some(x => pa.includes(x));
}
// words matched at once lately come last, so that the next round has others
let prLately = [];
function prPool() {
  const pk = sntPicked(), // the Library's pick, as in Trains
    cs = orderCards(pk.length ? openIn(pk) : openC()).filter(c => c.en && (!prPics() || prArt(c))),
    late = new Set(prLately);
  return cs.filter(c => !late.has(c.id)).concat(cs.filter(c => late.has(c.id)));
}

// ---------- the start screen ----------
const PR_WHAT = [
  ['words', 'Words'],
  ['letters', 'Letters', 'か = ka']
];
const prSeg = (k, list, on, lab) =>
  `<div class="prseg" role="group" aria-label="${lab}" data-k="${k}">${list
    .map(
      ([v, t, d]) =>
        `<button type="button" data-v="${v}" aria-pressed="${String(on) === String(v)}"><b>${t}</b>${d ? `<span>${d}</span>` : ''}</button>`
    )
    .join('')}</div>`;
SUI.prs = cfg => ({
  html:
    `<h3 class="snttl">Pairs</h3>${prlHero()}<p class="prlede"></p>` +
    (ltHas() ? prSeg('wt', PR_WHAT, cfg.wt, 'Words or letters') : '') +
    `<div class="prfrom">${sntFrom(sntPicked(), true)}</div><div class="ltpick" hidden></div>` +
    `<h4>How do you want to play?</h4>${prSeg('md', PR_MODES, cfg.md, 'How do you want to play?')}` +
    `<h4>The board</h4>${prSeg('fl', PR_FLOW, cfg.fl, 'The board')}` +
    // both rows keep their place, so the page doesn't move with the way to play
    `<div class="prlen"><div data-pm="casual"><h4>How many pairs?</h4>${prSeg(
      'n',
      PR_SIZES.map(n => [n, n]),
      cfg.n,
      'How many pairs?'
    )}</div><div data-pm="tempo"><h4>How many minutes?</h4>${prSeg(
      'tm',
      PR_TIMES.map(t => [t, t / 60]),
      cfg.tm,
      'How many minutes?'
    )}</div></div>` +
    hideCtl('prs') +
    `<p class="prhave" id="prhave" role="status"></p>` +
    `<div class="gofoot prgo"><div class="pinfo"><b id="dsum"></b><span id="sinfo"></span></div><button class="pri go" id="sgo">Start</button></div>`,
  upd: c => {
    const tempo = c.md === 'tempo',
      let_ = ltOn(c),
      best = prBest(c),
      have = (let_ ? ltPool(c) : prPool()).length,
      few = have < (let_ ? 2 : 5);
    $('#stage .prlede').textContent = let_
      ? 'Tap a letter, then tap its sound.'
      : 'Tap a word, then tap its picture or what it means.';
    if (ltHas()) {
      const box = $('#stage .ltpick');
      box.hidden = !let_;
      $('#stage .prfrom').hidden = $('#stage .hctl').hidden = let_;
      if (let_) box.innerHTML = ltPicker(c);
      ltKeep(c);
    }
    // a small pick of letters: the board is always cleared each time; what was picked comes back with more letters
    stageEl.querySelectorAll('[data-k="fl"] button').forEach(b => {
      b.disabled = let_ && ltSmall(ltPool(c));
      b.setAttribute('aria-pressed', b.dataset.v === prFlow(c));
    });
    $('#prhave').textContent = let_
      ? ''
      : few
        ? prPics()
          ? `${pl(have, 'word')} with a picture in your packs. Pick more packs, or turn Pictures off.`
          : `${pl(have, 'word')} in your packs. Pick more packs in the Library.`
        : prPics()
          ? `${have} words with a picture in your packs.`
          : `${have} words in your packs.`;
    $('#prhave').classList.toggle('few', few);
    $('#sgo').disabled = few;
    stageEl.querySelectorAll('[data-pm]').forEach(e => {
      e.style.visibility = (e.dataset.pm === 'tempo') === tempo ? '' : 'hidden';
    });
    $('#dsum').textContent = tempo ? pl(c.tm / 60, 'minute') : pl(let_ ? +c.n : Math.min(c.n, have), 'pair');
    $('#sinfo').textContent = few
      ? let_
        ? 'Pick at least one row of letters'
        : prPics()
          ? 'Too few pictures: pick more packs, or turn Pictures off'
          : 'Too few words: pick more packs'
      : tempo
        ? best
          ? `Your best is ${pl(best, 'pair')}.`
          : 'No best score yet'
        : let_
          ? `${pl(have, 'letter')} picked`
          : 'Missed pairs come back';
  },
  // the Pictures switch changes how many words there are
  bind: () => {
    $('#stage .ltpick').onclick = e => ltTap(cfg, e);
    stageEl.querySelector('[data-hk="pic"]').addEventListener('click', () => prAgain());
  }
});

// the start screen again, after another pick or switch
const prAgain = () => {
  const e = $('#stage .prfrom');
  if (!e) return;
  e.innerHTML = sntFrom(sntPicked(), true);
  if (setCfg && setCfg.m === 'prs') setCfg.upd(setCfg.cfg);
};

// ---------- a round ----------
let pr = null;
const prLive = s => pr === s && inProg === 'prs' && !!stageEl.querySelector('.prb');
function prsGo(cfg) {
  const c = Object.assign({}, cfg, { tm: +cfg.tm, n: +cfg.n }),
    letters = ltOn(c),
    pool = letters ? ltPool(c) : prPool(),
    mates = letters ? ltMates(c) : {};
  if (letters && pool.length < 2) return toast('Pick at least one row of letters');
  if (!letters && pool.length < 5) return toast('Too few words: pick more packs in the Library');
  const tempo = c.md === 'tempo',
    q = letters ? ltQueue(pool, tempo ? 60 : c.n, mates) : mix(pool.slice(0, tempo ? 60 : c.n)),
    places = Array(letters ? Math.min(5, ltSounds(pool)) : 5).fill(null);
  const s = (pr = {
    m: 'prs',
    cfg: c,
    tempo,
    letters,
    flow: prFlow(c),
    mates,
    last: '', // letters: the sound that came last
    pool,
    q, // the words still to come
    n: q.length, // Casual: how many pairs there are
    L: places.slice(), // the words on the left
    R: places.slice(), // … and whose meaning is on the right
    sel: null, // the tile that is picked: {side, i}
    tried: new Set(), // words that have had their first try
    bad: new Set(), // words on the board that were missed: they come back
    miss: [],
    done: 0, // pairs matched without a miss
    got: 0, // pairs in the strip
    hits: 0, // pairs matched, all of them (Tempo's score)
    ans: 0,
    right: 0,
    run: 0,
    streak: 0,
    ms: c.tm * 1000,
    busy: false
  });
  inProg = 'prs';
  look('prs');
  stageEl.style.minHeight = '';
  $('#stage').innerHTML =
    `${prlYard()}<div class="prt"><div><b id="pra"></b> <span id="pral"></span></div><div class="prclock"><b id="prc"></b> <span id="prcl"></span></div></div>${prlStrip()}` +
    `<div class="prb${letters ? ' let' : ''}"><div class="prc" data-side="L" role="group" aria-label="${letters ? 'Letters' : 'Words'}"></div><div class="prc" data-side="R" role="group" aria-label="${letters ? 'Sounds' : 'Meanings'}"></div></div>` +
    `<p class="sr" id="prsay" aria-live="polite"></p>`;
  stageEl.querySelector('.prb').onclick = e => {
    const b = e.target.closest('.prk');
    if (b) prTap(s, b.parentNode.dataset.side, [...b.parentNode.children].indexOf(b));
  };
  prDeal(s);
  prHud(s);
  if (tempo) prClock(s);
}
// the next word that can be on the board now, taken out of the queue (or null)
function prNext(s) {
  const on = s.L.filter(Boolean),
    fits = c => !on.some(x => prClash(x, c)),
    find = () => (s.letters ? prLetNext(s, fits) : s.q.findIndex(fits));
  // letters in Tempo: there is always a whole new order of them waiting
  if (s.letters && s.tempo && s.q.length < 10) s.q.push(...ltQueue(s.pool, 60, s.mates));
  let k = find();
  if (k < 0 && s.tempo) {
    // the words are used up: all of them again
    s.q.push(...mix(s.pool.slice(0, 60)));
    k = find();
  }
  if (k < 0) return null;
  const c = s.q.splice(k, 1)[0];
  if (s.letters) {
    s.last = c.snd;
    if (!c.again) s.tried.delete(c.id); // a letter that comes up again is a new question, except after a miss
  }
  return c;
}
// put new pairs in the gaps
function prDeal(s) {
  const gaps = side => s[side].map((c, i) => (c ? -1 : i)).filter(i => i >= 0),
    l = frShuffle(gaps('L')),
    r = frShuffle(gaps('R'));
  while (l.length) {
    const c = prNext(s);
    if (!c) break;
    s.L[l.pop()] = c;
    s.R[r.pop()] = c;
  }
  prDraw(s);
}
function prDraw(s) {
  for (const side of ['L', 'R']) {
    const box = stageEl.querySelector(`.prc[data-side="${side}"]`);
    s[side].forEach((c, i) => {
      const was = box.children[i],
        id = c ? c.id : '';
      if (was && was.dataset.id === id) return;
      const h = prTile(c, side, i);
      if (was) was.outerHTML = h;
      else box.insertAdjacentHTML('beforeend', h);
    });
  }
}
function prTile(c, side, i) {
  if (!c) return '<span class="prk gap" data-id="" aria-hidden="true"></span>';
  const pic = side === 'R' && !c.snd && prPic(c),
    t = side === 'L' ? c.es : c.en,
    lang = side === 'L' || c.both ? LANG.code : uiSv() ? 'sv' : 'en',
    long = t.length > 26 ? ' xl' : t.length > 14 ? ' l' : '';
  return (
    `<button type="button" class="prk new${pic ? ' pic' : long}" data-id="${esc(c.id)}" data-n="${side === 'L' ? i + 1 : (i + 6) % 10}" aria-pressed="false"` +
    // a picture says what it is to a screen reader
    `${pic ? ` aria-label="${esc(c.en)}"` : ''}>${pic || `<span lang="${lang}">${esc(t)}</span>`}</button>`
  );
}
const prEl = (side, i) => stageEl.querySelector(`.prc[data-side="${side}"]`).children[i];
function prPick(s, side, i) {
  if (s.sel) {
    const was = prEl(s.sel.side, s.sel.i);
    if (was) was.setAttribute('aria-pressed', 'false');
  }
  s.sel = side ? { side, i } : null;
  if (side) prEl(side, i).setAttribute('aria-pressed', 'true');
}
function prTap(s, side, i) {
  const e = prEl(side, i),
    c = s[side][i];
  if (s.busy || !prLive(s) || !c || e.classList.contains('ok')) return;
  // a letter is its sound: that is heard once the pair is matched
  if (side === 'L' && !s.letters && autoSay !== 'none') say(c.es.replace(/\s*…\s*/g, ' '));
  if (!s.sel) return prPick(s, side, i);
  if (s.sel.side === side) return s.sel.i === i ? prPick(s) : prPick(s, side, i); // the same one again lets go of it
  const li = side === 'L' ? i : s.sel.i,
    ri = side === 'L' ? s.sel.i : i;
  prPick(s);
  s.L[li].id === s.R[ri].id ? prHit(s, li, ri) : prMiss(s, li, ri);
  prHud(s);
}
// a word's first try in this round counts for its progress; after that there is only the sound
function prTry(s, c, ok) {
  if (s.tried.has(c.id)) return beep(ok);
  s.tried.add(c.id);
  s.ans++;
  if (ok) {
    s.right++;
  }
  if (s.letters) return ltRecord(c, ok);
  if (ok)
    prLately = prLately
      .filter(x => x !== c.id)
      .concat(c.id)
      .slice(-120);
  record(c, ok, PR_TOP);
}
function prHit(s, li, ri) {
  const c = s.L[li],
    els = [prEl('L', li), prEl('R', ri)];
  s.hits++;
  s.streak = Math.max(s.streak, ++s.run);
  prTry(s, c, true);
  if (s.letters) ltSay(c);
  if (s.bad.delete(c.id))
    // missed before: it comes back, a few pairs later in Tempo, last in Casual
    s.q.splice(s.tempo ? Math.min(4, s.q.length) : s.q.length, 0, Object.assign({}, c, { again: true }));
  else s.done++;
  els.forEach(e => e.classList.add('ok'));
  // Casual: a pair that was missed before only counts when it comes back
  const got = s.tempo ? s.hits : s.done;
  if (got > s.got) prlAdd(s.got++, els);
  $('#prsay').textContent = `${c.es}: ${c.en}`;
  setTimeout(() => {
    if (!prLive(s)) return;
    s.L[li] = s.R[ri] = null;
    prDraw(s); // the gap first: the same word can come back in the same place
    const left = s.L.filter(Boolean).length;
    if (!left || (s.flow === 'fill' && left <= 3)) prDeal(s);
    if (!s.L.some(Boolean)) prOver(s);
  }, 420);
}
function prMiss(s, li, ri) {
  const c = s.L[li];
  s.run = 0;
  prTry(s, c, false);
  s.bad.add(c.id);
  if (!s.miss.some(x => x.id === c.id)) s.miss.push(c);
  s.busy = true; // a short stop, so that guessing at random doesn't pay
  const els = [prEl('L', li), prEl('R', ri)];
  els.forEach(e => e.classList.add('no'));
  prlOdd(s.got);
  setTimeout(() => {
    s.busy = false;
    els.forEach(e => e.classList.remove('no'));
  }, 450);
}
const prTime = ms => huTime(Math.ceil(ms / 1000) * 1000);
function prHud(s) {
  const set = (id, v) => ($(id).textContent = v);
  if (s.tempo) {
    set('#pra', s.hits);
    set('#pral', s.hits === 1 ? 'pair' : 'pairs');
    set('#prc', prTime(s.ms));
    set('#prcl', 'left');
    return;
  }
  set('#pra', `${s.done} of ${s.n}`);
  set('#pral', 'pairs');
  const back = s.miss.length && s.n - s.done ? s.q.filter(c => c.again).length + s.bad.size : 0;
  set('#prc', back || '');
  set('#prcl', back ? 'coming back' : '');
}
// Tempo's clock: stands still while a question box is open or the window is hidden; written once a second (battery)
function prClock(s) {
  let was = performance.now(),
    sec = -1;
  const t = setInterval(() => {
    if (!prLive(s)) return clearInterval(t);
    const now = performance.now(),
      d = Math.min(500, now - was);
    was = now;
    if (document.hidden || document.querySelector('dialog[open]')) return;
    s.ms = Math.max(0, s.ms - d);
    if (!s.ms) {
      clearInterval(t);
      return prOver(s);
    }
    const n = Math.ceil(s.ms / 1000);
    if (n === sec) return;
    sec = n;
    stageEl.querySelectorAll('.prt, .prsc').forEach(e => e.classList.toggle('last', n <= 10));
    prHud(s);
  }, 100);
}
// keys: 1–5 the words, 6–9 and 0 the meanings
function prDigit(k) {
  const s = pr;
  if (!s || !prLive(s)) return false;
  prTap(s, k >= 1 && k <= 5 ? 'L' : 'R', (k + 9) % 5);
  return true;
}

// ---------- the end ----------
function prOver(s) {
  inProg = null;
  look('prs');
  const was = prBest(s.cfg),
    rec = s.tempo && s.hits > was;
  if (rec) {
    const B = bests();
    B.prs = Object.assign({}, B.prs, { [prKey(s.cfg)]: s.hits });
    save();
  }
  const perfect = s.ans > 0 && s.right === s.ans,
    lines = [
      `${s.right} of ${s.ans} correct the first time`,
      s.streak >= 3 ? `${s.streak} correct in a row` : '',
      rec && was
        ? `New best! It was ${was}.`
        : s.tempo && was
          ? `Your best is ${pl(Math.max(was, s.hits), 'pair')}.`
          : ''
    ].filter(Boolean);
  $('#stage').innerHTML =
    `<div class="prend">${prlAll(s.got)}<h3>${s.tempo ? 'Time’s up!' : perfect ? 'Every pair, first time!' : 'All pairs matched!'}</h3>` +
    `<p class="prbig"><b>${s.tempo ? s.hits : `${s.right} of ${s.n}`}</b><span>${s.tempo ? (s.hits === 1 ? 'pair matched' : 'pairs matched') : 'first time'}</span></p>` +
    `<ul class="prlines">${lines
      .slice(s.tempo ? 0 : 1)
      .map(x => `<li>${x}</li>`)
      .join('')}</ul></div>` +
    (s.miss.length
      ? `<h4>To look at again</h4><ul class="prmiss">${s.miss.map(c => `<li${s.letters ? ' class="let"' : ''}>${es1(c.es)}${spk(s.letters ? hira2kata(c.es) : c.es)}<small lang="${uiSv() ? 'sv' : 'en'}">${esc(c.both ? `${c.en} (${c.snd})` : c.en)}</small></li>`).join('')}</ul>`
      : '') +
    endBtns(s);
  bindEnd(s);
}

// ---------- this game in the list of activities (core/games.js) ----------
game('prs', {
  tab: 92,
  test: true, // being tried out: only with Test mode on, switched on in Settings → Games in the header
  name: 'Pairs',
  short: 'Pairs',
  // the header tile (docs/tile-art.md): red striped socks on a line over a yellow meadow (her pick, 1 Jan 2027)
  art: '<rect width="64" height="64" fill="#5b84dc"/><circle cx="54" cy="25" r="6" fill="#fff8ea"/><path d="M0 47q30-8 64-2v19H0z" fill="#f2c744"/><path d="M0 12q32 5 64 0" fill="none" stroke="#1c1830" stroke-width="2"/><g><path d="M9 14h14v20q0 4 4 7c6 6 1 15-7 14-8-1-13-8-13-15z" fill="#e0473a"/><path d="M9 14h14v5H8.600zM8.300 22.500H23v4H8zM7.700 30.500H23v4H7.400zM7.100 38.500h18l3.300 4H7.200zM29.560 45.860C30.310 50.880 26 55.750 20 55q-1-8 9.560-9.140z" fill="#fff3dd"/><path d="M9 14h14v20q0 4 4 7c6 6 1 15-7 14-8-1-13-8-13-15z" fill="none" stroke="#1c1830" stroke-width="2" stroke-linejoin="round"/><rect x="13" y="7" width="6" height="12" rx="1.500" fill="#d9a35b" stroke="#1c1830" stroke-width="1.600"/></g><g transform="translate(27 0)"><path d="M9 14h14v20q0 4 4 7c6 6 1 15-7 14-8-1-13-8-13-15z" fill="#e0473a"/><path d="M9 14h14v5H8.600zM8.300 22.500H23v4H8zM7.700 30.500H23v4H7.400zM7.100 38.500h18l3.300 4H7.200zM29.560 45.860C30.310 50.880 26 55.750 20 55q-1-8 9.560-9.140z" fill="#fff3dd"/><path d="M9 14h14v20q0 4 4 7c6 6 1 15-7 14-8-1-13-8-13-15z" fill="none" stroke="#1c1830" stroke-width="2" stroke-linejoin="round"/><rect x="13" y="7" width="6" height="12" rx="1.500" fill="#d9a35b" stroke="#1c1830" stroke-width="1.600"/></g>',
  icon: '<rect x="3" y="5" width="8" height="14" rx="2"/><rect x="13" y="5" width="8" height="14" rx="2"/>',
  tip: 'Match words with their meanings and pictures',
  look: 'prs',
  go: 'prsGo',
  onPick: () => prAgain(),
  withNew: (s, ids) =>
    !s.letters && playWith(ids, () => prPool().length >= 5) ? () => playWith(ids, () => prsGo(s.cfg)) : null,
  sizes: [PR_SIZES, 15],
  topic: () => '',
  extra: d => ({
    md: prIn(PR_MODES, d.md),
    fl: prIn(PR_FLOW, d.fl),
    wt: prIn(PR_WHAT, d.wt),
    lr: typeof d.lr === 'string' ? d.lr : undefined,
    tm: PR_TIMES.includes(+d.tm) ? +d.tm : 60
  }),
  opts: [
    [
      'pic',
      'on',
      [
        ['on', 'On'],
        ['off', 'Off']
      ],
      'Pictures'
    ]
  ],
  optsNote: 'On: only words with a picture. Off: all words, with what they mean.',
  keys: () =>
    pr && pr.letters
      ? [
          ['1–5', 'the letters'],
          ['6–0', 'the sounds']
        ]
      : [
          ['1–5', 'the words'],
          ['6–0', 'the meanings']
        ],
  leave: 'Leave this round?',
  state: () => pr,
  track: 'pairs',
  view: 'pairs',
  play: 'pairs',
  params: (p, a) => {
    p.sub_game = a.md;
    p.question_count = a.md === 'tempo' ? undefined : a.n;
    p.game_parameters = `board=${prFlow(a)};${ltOn(a) ? 'letters=on' : `pictures=${trkHide('prs', 'pic') || 'on'}`}${a.md === 'tempo' ? `;seconds=${a.tm}` : ''}`;
  }
});
