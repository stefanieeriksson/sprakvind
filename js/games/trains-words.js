// games/trains-words.js: Trains' Word mode: spell a word out of its letters and syllables, and the one retry every Trains mode has.
//
// Her design (30 Dec 2026): you get a word in English and build it in the language, so you have to produce it yourself.
// - The words: the Library's picked packs, or every open pack. Due and weakest first. How long a train? isn't used.
// - Easy: syllables and 1–3 extra ones. Medium: the same with 3–5. Hard: syllables and letters mixed, 3–6 extras.
//   Expert: the same with 6–12. A word of one syllable is always letters (one crate would be the whole answer), on Easy without extra ones.
// - The article is a carriage of its own; the other one ("la" for "el") is among the extras from Hard up.
//   An adjective is asked in its first form ("frío/a" → "frío").
// - What you get (S.hide.trn.ask): the English, only the sound, or both. The speaker stays away until you have answered
//   when it is English only, as it would give the word away.
// - It has its own How tricky? levels (S.trp.w, games/trains-tricky.js).
// - Word progress as in the other modes: half a step for right the first time, with packs picked; nothing is ever lost.
// The retry (all modes): after a first miss the carriages stay and one that is in the right place turns green, if there is
// one. It stays put; a carriage you take out leaves a gap, and the next crate fills the first gap (a click on a gap closes
// it). After a second miss the answer shows. Only a first try counts for the score, chips, levels and word progress; in
// Survival a life goes after the second miss.
// Spanish, German and Swedish: splitting words into syllables needs rules per language (games/trains-syllables.js).

const trwHas = () => !!TRW_SYL[LANG.code];
const TRW_LV = {
  e: 'Syllables, with 1–3 extra',
  m: 'Syllables, with 3–5 extra',
  h: 'Syllables and letters, with 3–6 extra',
  x: 'Syllables and letters, with 6–12 extra'
};
const TRW_MORE = { e: [1, 3], m: [3, 5], h: [3, 6], x: [6, 12] };
const TRW_MAX = 18; // letters at most: a longer one doesn't fit the screen in letters

// ---------- a word as a train ----------
// {art: its article or '', words: the rest}, or null for one that can't be spelled out ("o … o")
function trwParts(c) {
  const t = String(c.es)
      .replace(/o\/a(?=\s|$)/g, 'o')
      .replace(/\/a(?=\s|$)/g, ''),
    m = c.t === 'n' && t.match(ARTRE),
    art = m ? m[1] : '',
    ws = (m ? m[2] : t).split(' '),
    n = ws.join('').length;
  return ws.every(w => /^\p{L}+$/u.test(w)) && n > 1 && n <= TRW_MAX ? { art, ws } : null;
}
const trwText = c => {
  const p = trwParts(c);
  return (p.art ? [p.art] : []).concat(p.ws).join(' ');
};
const trwFlat = t => t.toLocaleLowerCase(LANG.code).replace(/\s+/g, '');
function trwPool() {
  const pk = sntPicked();
  return orderCards((pk.length ? openIn(pk) : openC()).filter(trwParts));
}
const trwRnd = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));
// the carriages of a word at a level, and the crates that don't belong
function trwTiles(c, d) {
  const { art, ws } = trwParts(c),
    split = TRW_SYL[LANG.code],
    // a name keeps its capital ("Francia")
    syl = ws.flatMap(w => {
      let at = 0;
      return split(w).map(s => w.slice(at, (at += s.length)));
    }),
    one = syl.length === 1;
  let body = syl;
  if (one) body = [...syl.join('')];
  else if (d === 'h' || d === 'x') {
    // some syllables whole, some in letters: at least one of each
    const whole = mix(syl.map((s, i) => i)),
      k = 1 + Math.floor(Math.random() * (syl.length - 1)),
      keep = new Set(whole.slice(0, k));
    body = syl.flatMap((s, i) => (keep.has(i) ? [s] : [...s]));
  }
  const toks = (art ? [art] : []).concat(body);
  return { toks, extra: trwExtra(c, toks, d, one, art) };
}
// letters that are easy to mix up: the wrong ones are worth thinking about
const TRW_LIKE = [
  'aá',
  'eé',
  'ií',
  'oó',
  'uú',
  'bv',
  'csz',
  'ckq',
  'gj',
  'yl',
  'nñ',
  'mn',
  'rl',
  'dt',
  'ei',
  'ou',
  'ao',
  'aä',
  'aå',
  'oö',
  'uü',
  'sß',
  'eä'
];
// the other articles ("la" for "el"; "der" and "das" for "die")
const trwArts = art => (!art ? [] : (ARTSG.includes(art) ? ARTSG : ARTPL).filter(a => a !== art));
// every letter the language's words use, the common ones more likely to come first
const trwAbc = () =>
  uniq(
    mix(C.slice())
      .slice(0, 60)
      .flatMap(x => [...x.es.toLowerCase()].filter(l => /\p{L}/u.test(l)))
  );
// a word with a capital (a German noun): some of the wrong pieces get one too, so it doesn't point at the first piece
const trwCaps = (toks, more) =>
  toks.some(t => /^\p{Lu}/u.test(t))
    ? more.map((t, i) => (i % 2 || t[0] === 'ß' ? t : t[0].toUpperCase() + t.slice(1)))
    : more;
function trwExtra(c, toks, d, one, art) {
  const k = one && d === 'e' ? 0 : trwRnd(TRW_MORE[d]);
  if (!k) return [];
  const has = new Set(toks.map(t => t.toLowerCase())),
    out = [],
    take = t => {
      if (t && out.length < k && !has.has(t) && !out.includes(t)) out.push(t);
    };
  const hard = d === 'h' || d === 'x';
  if (hard) trwArts(art).forEach(take);
  const arts = out.length;
  const text = trwFlat(trwText(c)),
    like = mix(TRW_LIKE.filter(g => [...g].some(l => text.includes(l))).flatMap(g => [...g])),
    abc = trwAbc(),
    letters = uniq(like.concat(abc)).filter(
      l => !has.has(l) && (abc.includes(l) || (LANG.letters || []).includes(l))
    ),
    // syllables of other words: first the ones that start as one of this word's do
    first = new Set(toks.filter(t => t !== art).map(t => t[0].toLowerCase())),
    all = uniq(
      mix(C.filter(x => x.id !== c.id && x.t !== 'x' && trwParts(x)))
        .slice(0, 60)
        .flatMap(x => trwParts(x).ws.flatMap(TRW_SYL[LANG.code]))
        .filter(s => s.length > 1 && s.length < 5)
    ),
    syls = all.filter(s => first.has(s[0])).concat(all.filter(s => !first.has(s[0])));
  if (!hard) (one ? letters : syls).forEach(take);
  else
    for (let i = 0; out.length < k && i < 60; i++) {
      take(syls[i]);
      take(letters[i]);
    }
  return out.slice(0, arts).concat(trwCaps(toks, out.slice(arts)));
}
// what counts as right: this word, or another word with exactly the same meaning
const trwOk = c =>
  new Set([c].concat(C.filter(x => x.en === c.en && trwParts(x))).map(x => trwFlat(trwText(x))));

// ---------- a game ----------
// what you get: 'en' the English, 'ear' the sound, 'both' (without a voice always the English)
const trwAsk = () => (canSpeak() ? hideOf('trn', 'ask') : 'en');
const trwHead = c => {
  const how = trwAsk(),
    n = trwParts(c).ws.length;
  return `<div class="sntq">${how === 'en' ? '' : spk(c.es, true, 'Q')}<p class="sntt">${how === 'ear' ? '<em>Listen, then build the word.</em>' : esc(c.en)}${n > 1 ? ` <small class="trwn">${pl(n, 'word')}</small>` : ''}</p></div>`;
};
// Q: the word again, but never before the answer when only the English is given
function trwKeyQ() {
  const cu = sb.cur;
  if (trwAsk() === 'en' && !cu.done) toast('You’ll hear the word after you answer', true);
  else say(cu.c.es);
  return true;
}
const trwAnswer = c => `${es1(c.es)}${spk(c.es, 0, 'Q')} <span class="muted">· ${esc(c.en)}</span>${exp2(c)}`;

// ---------- a word to build outside Trains: the Casino's 4 chip, the Study Hall's Write it ----------
// can it be built (a language with syllables, a word that can be cut up)
const bldCan = c => trwHas() && !!trwParts(c);
const BLD_HTML =
  '<div class="bldw" aria-label="Your word" aria-live="polite"></div><div class="bldl" role="group" aria-label="Pieces to pick"></div>';
// in el (which holds BLD_HTML), with the crates of a Trains level; change(n) after every pick, n = how many are placed.
// check() locks it: {ok, note}; back() takes the last one off
function bldOpen(el, c, d, change) {
  const t = trwTiles(c, d),
    all = mix(t.toks.concat(t.extra)),
    L = LANG.code,
    top = el.querySelector('.bldw'),
    low = el.querySelector('.bldl'),
    tile = (k, a) => `<button type="button" class="stile" lang="${L}" ${a}>${esc(all[k])}</button>`;
  let at = [],
    done = false;
  const draw = () => {
    top.innerHTML = at.length
      ? at.map((k, j) => tile(k, `data-off="${j}"`)).join('')
      : '<span>Your word</span>';
    low.innerHTML = all.map((x, k) => tile(k, `data-on="${k}"${at.includes(k) ? ' disabled' : ''}`)).join('');
    change(at.length);
  };
  top.onclick = low.onclick = e => {
    const b = e.target.closest('button');
    if (!b || b.disabled || done || b.closest('.hid')) return;
    if (b.dataset.on) at.push(+b.dataset.on);
    else at.splice(+b.dataset.off, 1);
    draw();
  };
  draw();
  return {
    back: () => (at.pop(), draw()),
    check: () => {
      const got = at.map(k => all[k]).join(''),
        ok = trwOk(c).has(trwFlat(got));
      done = true;
      el.querySelectorAll('.stile').forEach(x => (x.disabled = true));
      top.classList.add(ok ? 'ok' : 'bad');
      return { ok, note: ok ? '' : `You built <b>${es1(got)}</b>` };
    }
  };
}

// ---------- right or wrong, and the retry (every mode) ----------
const sntText = cu => cu.picked.map(k => (k === null ? '\u0002' : cu.all[k].toLocaleLowerCase(LANG.code)));
const sntRight = cu => cu.ok.has(sntText(cu).join(cu.w ? '' : '\u0001'));
// the carriages that stand where they should: by letter in Word mode (its pieces can be cut in several ways)
function sntPlaced(cu) {
  const low = t => t.toLocaleLowerCase(LANG.code),
    got = sntText(cu);
  if (!cu.w) return got.map((t, j) => j).filter(j => j < cu.toks.length && got[j] === low(cu.toks[j]));
  const goal = trwFlat(trwText(cu.c));
  let at = 0;
  return got
    .map((t, j) => {
      const here = goal.slice(at, at + t.length) === t;
      at += t.length;
      return here ? j : -1;
    })
    .filter(j => j >= 0);
}
// which of your carriages are right at the end: the longest run of them in the right order, so that one missing word
// doesn't turn everything after it red
function sntGood(cu) {
  const low = t => t.toLocaleLowerCase(LANG.code),
    a = sntText(cu),
    b = cu.toks.map(low),
    n = a.length,
    m = b.length,
    L = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = new Set();
  for (let i = 0, j = 0; i < n && j < m;)
    if (a[i] === b[j]) (out.add(i), i++, j++);
    else if (L[i + 1][j] >= L[i][j + 1]) i++;
    else j++;
  return out;
}
const SNT_MARK = ok => `<i class="snm" aria-hidden="true">${ok ? '✓' : '✗'}</i>`;
// can the train be checked: nothing left open, and not the same train that was just wrong
function sntReady(cu) {
  if (cu.done || !cu.picked.length || cu.picked.includes(null)) return false;
  if (cu.all.length === cu.toks.length && cu.picked.length !== cu.toks.length) return false;
  return sntText(cu).join('\u0001') !== cu.was;
}
function sntAdd(cu, k) {
  const gap = cu.picked.indexOf(null);
  if (gap >= 0) cu.picked[gap] = k;
  else cu.picked.push(k);
}
function sntTake(cu, j) {
  if (cu.picked[j] === cu.hint) return;
  if (!cu.tried || cu.picked[j] === null) cu.picked.splice(j, 1);
  else cu.picked[j] = null;
  while (cu.picked.length && cu.picked[cu.picked.length - 1] === null) cu.picked.pop();
}
// Clear: everything but the green one, which keeps its place
function sntWipe(cu) {
  const j = cu.hint == null ? -1 : cu.picked.indexOf(cu.hint);
  cu.picked = j < 0 ? [] : Array(j).fill(null).concat(cu.hint);
}
// the first miss: one carriage that is right lights up, and you go again
function sntRetry(s) {
  const cu = s.cur,
    at = sntPlaced(cu);
  cu.tried = true;
  cu.was = sntText(cu).join('\u0001');
  cu.hint = at.length ? cu.picked[at[Math.floor(Math.random() * at.length)]] : null;
  s.miss.push(cu.c);
  beep(false);
  sntDraw();
  const box = $('#sntans');
  box.classList.remove('bump');
  void box.offsetWidth;
  box.classList.add('bump');
  $('#sntres').innerHTML =
    `<p class="sntry" role="status"><b>Not quite. One more try.</b> <span>${cu.hint === null ? 'None of the carriages is in the correct place yet.' : 'The green carriage with ✓ is in the correct place.'}</span></p>`;
}
