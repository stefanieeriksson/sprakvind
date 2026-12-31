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
// The second try (all modes, and where a word is built in the Casino and the Study Hall; her rules, 31 Dec 2026): what was
// correct turns green and stays, everything else goes back to the crates, and there is one slot for every piece that is
// missing. Correct means the longest run in the correct order (bldAlign); of
// two that swapped places the one you put first stays. When an extra piece was the only mistake, the correct one before it goes
// back too (the one after it, if the extra came first), so there is always a slot to fill. After a second miss the answer shows, in one row (fixHTML). Only a first
// try counts for the score, chips, levels and word progress; in Survival a life goes after the second miss.
// Every language has it since 31 Dec 2026 (French, Japanese and English came last); splitting a word needs rules per language
// (games/trains-syllables.js). English is cut into word chunks, Japanese into kana. A language without rules doesn't show it.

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
      .replace(/\/a(?=\s|$)/g, '')
      .replace(LANG.code === 'fr' ? /\/\p{L}+/gu : /(?!)/, ''), // "grand/e", "beau/belle", "le/la collègue": the first one
    m = c.t === 'n' && t.match(ARTRE),
    art = m ? m[1] : '',
    ws = (m ? m[2] : t).split(' '),
    n = ws.join('').length;
  const word = TRW_SIGNS.includes(LANG.code) ? /^\p{L}+(?:[-’']\p{L}+)*[’']?$/u : /^\p{L}+$/u;
  return ws.every(w => word.test(w)) && n > 1 && n <= TRW_MAX ? { art, ws } : null;
}
const trwText = c => {
  const p = trwParts(c);
  return (p.art ? [p.art] : []).concat(p.ws).join(' ');
};
const trwFlat = t => t.toLocaleLowerCase(LANG.code).replace(/\s+/g, '');
// in letters: a hyphen or an apostrophe stays with the letter before it
const trwLetters = t => t.match(/.[-’']?/gu) || [];
function trwPool() {
  const pk = sntPicked();
  return orderCards((pk.length ? openIn(pk) : openC()).filter(trwParts));
}
const trwRnd = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));
// the carriages of a word at a level, and the crates that don't belong
// (more: another number of extra ones than the level's, [least, most])
function trwTiles(c, d, more) {
  const { art, ws } = trwParts(c),
    split = TRW_SYL[LANG.code],
    // a name keeps its capital ("Francia")
    syl = ws.flatMap(w => {
      let at = 0;
      return split(w).map(s => w.slice(at, (at += s.length)));
    }),
    one = syl.length === 1;
  let body = syl;
  if (one) body = trwLetters(syl.join(''));
  else if (d === 'h' || d === 'x') {
    // some syllables whole, some in letters: at least one of each
    const whole = mix(syl.map((s, i) => i)),
      k = 1 + Math.floor(Math.random() * (syl.length - 1)),
      keep = new Set(whole.slice(0, k));
    body = syl.flatMap((s, i) => (keep.has(i) ? [s] : trwLetters(s)));
  }
  const toks = (art ? [art] : []).concat(body);
  return { toks, extra: trwExtra(c, toks, d, one, art, more) };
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
  'eä',
  'eéèê',
  'aàâ',
  'uùû',
  'cç',
  'iîy',
  'かが',
  'きぎ',
  'くぐ',
  'けげ',
  'こご',
  'さざ',
  'しじち',
  'すずつ',
  'せぜ',
  'そぞ',
  'ただ',
  'てで',
  'とど',
  'はばぱほ',
  'ひびぴ',
  'ふぶぷ',
  'へべぺ',
  'ほぼぽ',
  'つっ',
  'やゃ',
  'ゆゅ',
  'よょ',
  'ぬめ',
  'ねれわ',
  'るろ',
  'あお',
  'いり',
  'きさ',
  'カガ',
  'キギ',
  'クグ',
  'ケゲ',
  'コゴ',
  'シジツ',
  'スズ',
  'セゼ',
  'ソゾン',
  'タダ',
  'テデ',
  'トド',
  'ハバパ',
  'ヒビピ',
  'フブプ',
  'ヘベペ',
  'ホボポ',
  'ツッ',
  'ヤャ',
  'ユュ',
  'ヨョ',
  'ウワ',
  'アマ'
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
function trwExtra(c, toks, d, one, art, more) {
  const k = one && d === 'e' && !more ? 0 : trwRnd(more || TRW_MORE[d]);
  if (!k) return [];
  const has = new Set(toks.map(t => t.toLowerCase())),
    out = [],
    take = t => {
      if (t && out.length < k && !has.has(t) && !out.includes(t)) out.push(t);
    };
  const hard = d === 'h' || d === 'x';
  // "le/la collègue": la isn't wrong there
  if (hard && !/^\p{L}+\/\p{L}+ /u.test(c.es)) trwArts(art).forEach(take);
  const arts = out.length;
  const text = trwFlat(trwText(c)),
    kana = LANG.script === 'kana',
    // Japanese: the wrong ones are written with the same kana as the word
    kat = t => /[ァ-ヺ]/.test(t),
    same = t => !kana || kat(t) === kat(text),
    short = kana || LANG.code === 'en' ? 0 : 1, // here a piece can be one letter
    like = mix(TRW_LIKE.filter(g => [...g].some(l => text.includes(l))).flatMap(g => [...g])),
    abc = trwAbc(),
    letters = uniq(like.concat(abc)).filter(
      l => !has.has(l) && same(l) && (abc.includes(l) || (LANG.letters || []).includes(l))
    ),
    // syllables of other words: first the ones that start as one of this word's do
    first = new Set(toks.filter(t => t !== art).map(t => t[0].toLowerCase())),
    all = uniq(
      mix(C.filter(x => x.id !== c.id && x.t !== 'x' && trwParts(x)))
        .slice(0, 60)
        .flatMap(x => trwParts(x).ws.flatMap(TRW_SYL[LANG.code]))
        .filter(s => s.length > short && s.length < 5 && same(s))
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
  new Set(
    [c]
      .concat(C.filter(x => x.en === c.en && trwParts(x)))
      .flatMap(x =>
        [trwText(x), x.es.replace(/^\p{L}+\/(?=\p{L}+ )/u, '')].filter((t, i) => !i || t !== x.es)
      )
      .map(trwFlat)
  );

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

// ---------- what was correct ----------
// lines your pieces up with the correct ones: [{ok: yours that are correct, at: where the first one stands} or, for a stretch
// between those, {bad: yours that don't fit there, miss: the correct ones that are missing}] (all numbers in got / toks).
// A word can be cut in other ways (t + a for "ta"): with word = true such a group counts as the same.
function bldAlign(toks, got, word) {
  const low = t => t.toLocaleLowerCase(LANG.code),
    a = got.map(low),
    b = toks.map(low),
    n = a.length,
    m = b.length,
    most = word ? 9 : 1,
    // the best from piece i of yours and piece j of the correct ones on: v = how many correct ones are covered
    B = Array.from({ length: n + 1 }, () => Array(m + 1).fill({ v: 0 }));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--) {
      // as good either way: hold on to yours, so the one you put first stays
      let best =
          B[i][j + 1].v >= B[i + 1][j].v
            ? { v: B[i][j + 1].v, i: 0, j: 1 }
            : { v: B[i + 1][j].v, i: 1, j: 0 },
        hit = false;
      for (let x = 1; x <= most && i + x <= n; x++)
        for (let y = 1; y <= most && j + y <= m; y++) {
          if (a.slice(i, i + x).join('') !== b.slice(j, j + y).join('')) continue;
          const v = B[i + x][j + y].v + y;
          if (v > best.v || (v === best.v && !hit)) {
            best = { v, i: x, j: y };
            hit = true;
          }
        }
      B[i][j] = best;
    }
  const out = [],
    open = () => {
      const last = out[out.length - 1];
      if (last && last.bad) return last;
      out.push({ bad: [], miss: [] });
      return out[out.length - 1];
    };
  for (let i = 0, j = 0; i < n || j < m;) {
    const s = i < n && j < m ? B[i][j] : i < n ? { i: 1, j: 0 } : { i: 0, j: 1 };
    if (s.i && s.j) out.push({ ok: Array.from({ length: s.i }, (_, x) => i + x), at: j });
    else if (s.i) open().bad.push(i);
    else open().miss.push(j);
    i += s.i;
    j += s.j;
  }
  return out;
}
const SNT_MARK = '<i class="snm" aria-hidden="true">✓</i>';
// The answer when it was wrong, in one row that reads as the correct answer (her pick, 31 Dec 2026): green = you had it, dashed
// grey = it was missing. What you put there stands small above it: red and struck out = it isn't in the answer, amber = it is, but
// somewhere else. text(t, at) = how a piece is written (a sentence's first word has its capital)
function fixHTML(toks, got, word, text = t => t) {
  const row = bldAlign(toks, got, word),
    low = t => t.toLocaleLowerCase(LANG.code),
    miss = row.flatMap(x => (x.miss || []).map(j => low(toks[j]))),
    kinds = new Set(),
    note = i => {
      const at = miss.indexOf(low(got[i])),
        k = at < 0 ? 'bad' : 'move';
      if (at >= 0) miss.splice(at, 1);
      kinds.add(k);
      return `<small class="fx-${k}" lang="${LANG.code}">${k === 'bad' ? `<s>${esc(got[i])}</s>` : esc(got[i])}</small>`;
    },
    col = (notes, tile) => `<span class="fxc"><span class="fxn">${notes}</span>${tile}</span>`,
    tile = (k, t) => {
      kinds.add(k);
      return `<span class="stile fx-${k}" lang="${LANG.code}">${k === 'ok' ? SNT_MARK : '<i class="snm" aria-hidden="true">+</i>'}${esc(t)}</span>`;
    },
    html = row
      .map(x => {
        if (x.ok)
          return x.ok
            .map((i, n) => col('', tile('ok', text(got[i], x.ok.length === 1 || !n ? x.at : -1))))
            .join('');
        const ns = x.bad.map(note);
        if (!x.miss.length) return col(ns.join(''), ''); // nothing was missing there: it only had to go
        return x.miss
          .map((j, n) =>
            col(
              (n < x.miss.length - 1 ? ns.slice(n, n + 1) : ns.slice(n)).join(''),
              tile('miss', text(toks[j], j))
            )
          )
          .join('');
      })
      .join('');
  return { html, key: fixKey(kinds) };
}
const FIX_SIGN = {
  ok: ['✓', 'Correct'],
  miss: ['+', 'Missing'],
  move: ['↔', 'Wrong place'],
  bad: ['✗', 'Doesn’t belong']
};
// what the colours mean, only the ones there are
const fixKey = kinds =>
  `<p class="fxkey">${Object.keys(FIX_SIGN)
    .filter(k => kinds.has(k))
    .map(
      k => `<span class="fx-${k}"><i aria-hidden="true">${FIX_SIGN[k][0]}</i> <b>${FIX_SIGN[k][1]}</b></span>`
    )
    .join('')}</p>`;

// ---------- building, and the second try ----------
// segs: {k} a green piece that stays, or {ks} what you fill: the first try is one open stretch, the second has a slot for each
// missing piece. on: where the next piece goes
const bldNew = () => ({ segs: [{ ks: [] }], on: 0, tried: false });
const bldList = m =>
  m.segs.length === 1 && m.segs[0].ks ? m.segs[0].ks : m.segs.flatMap(x => x.ks || [x.k]);
function bldAdd(m, k) {
  const free = i => m.segs[i] && m.segs[i].ks && !(m.tried && m.segs[i].ks.length);
  if (!free(m.on)) m.on = [...m.segs.keys()].find(free) ?? -1;
  if (m.on < 0) return; // every slot is full
  m.segs[m.on].ks.push(k);
  if (!m.tried) return;
  // on to the next slot that is still empty; a click on a slot goes back to it
  const next = [...m.segs.keys()].filter(free);
  m.on = next.find(i => i > m.on) ?? next[0] ?? -1;
}
function bldOff(m, k) {
  const i = m.segs.findIndex(x => x.ks && x.ks.includes(k));
  if (i < 0) return;
  m.segs[i].ks = m.segs[i].ks.filter(x => x !== k);
  m.on = i;
}
function bldWipe(m) {
  m.segs.forEach(x => x.ks && (x.ks = []));
  m.on = m.segs.findIndex(x => x.ks);
}
const bldFull = m => m.segs.every(x => !x.ks || x.ks.length);
// after a miss: the correct pieces stay, the others go back, and every missing piece gets a slot. A piece you had put together
// from smaller ones (t + a for "ta") stays as the whole one, so that what fills the slots is always among the crates
function bldRetry(m, toks, all, word) {
  const at = bldList(m).slice(),
    low = t => t.toLocaleLowerCase(LANG.code),
    row = bldAlign(
      toks,
      at.map(k => all[k]),
      word
    );
  m.was = at.map(k => all[k]).join('\u0001');
  const segs = [],
    used = new Set();
  let extra = -1; // where the first piece that doesn't belong stood
  row.forEach((x, n) => {
    if (!x.ok) {
      if (extra < 0) extra = segs.length;
      return x.miss.forEach(() => segs.push({ ks: [] }));
    }
    const next = row[n + 1],
      to = next
        ? next.ok
          ? next.at
          : next.miss.length
            ? next.miss[0]
            : row[n + 2]
              ? row[n + 2].at
              : toks.length
        : toks.length;
    if (to - x.at === x.ok.length)
      x.ok.forEach((i, y) => {
        const same = low(all[at[i]]) === low(toks[x.at + y]);
        if (same) used.add(at[i]);
        segs.push(same ? { k: at[i] } : { k: -1, t: toks[x.at + y] });
      });
    else for (let j = x.at; j < to; j++) segs.push({ k: -1, t: toks[j] });
  });
  segs.forEach(x => {
    if (x.k !== -1) return;
    x.k = all.findIndex((t, k) => low(t) === low(x.t) && !used.has(k));
    used.add(x.k);
  });
  if (!segs.some(x => x.ks)) segs[extra < 0 ? segs.length - 1 : Math.max(0, extra - 1)] = { ks: [] };
  m.segs = segs;
  m.on = segs.findIndex(x => x.ks);
  m.tried = true;
}
// what stands there now. text(k, j) = piece k as the j-th
const bldHTML = (m, text) => {
  let j = -1;
  return m.segs
    .map((x, i) => {
      if (!x.ks)
        return `<span class="stile fx-ok" lang="${LANG.code}">${SNT_MARK}${esc(text(x.k, ++j))}</span>`;
      const own = x.ks
        .map(
          k =>
            `<button type="button" class="stile" data-pk="${k}" lang="${LANG.code}">${esc(text(k, ++j))}</button>`
        )
        .join('');
      if (!m.tried || x.ks.length) return own;
      j++;
      return `<button type="button" class="stile gap${m.on === i ? ' on' : ''}" data-gap="${i}" aria-label="${m.on === i ? 'The gap you fill now' : 'A gap: click to fill it'}"></button>`;
    })
    .join('');
};
const bldSay = m =>
  `<b>Not quite. One more try.</b> <span>${
    !m.segs.some(x => !x.ks) ? 'None of it is correct yet.' : 'Green is correct and stays. Fill the gaps.'
  }</span>`;

// ---------- a word to build outside Trains: the Casino's 4 chip, the Study Hall's Write it ----------
// can it be built (a language with syllables, a word that can be cut up)
const bldCan = c => trwHas() && !!trwParts(c);
const BLD_MORE = { e: [2, 5] }; // Easy has a few more wrong pieces here than in Trains (her choice, 31 Dec 2026)
const BLD_HTML =
  '<div class="bldw" aria-label="Your word" aria-live="polite"></div><div class="bldl" role="group" aria-label="Pieces to pick"></div><p class="bldn" aria-live="polite"></p>';
// in el (which holds BLD_HTML), with the crates of a Trains level; change(ready, n) after every pick: can it be checked, how
// many are placed. check(): null = a first miss, the second try has begun; or {ok, second, fix: the row that shows what was wrong}
function bldOpen(el, c, d, change) {
  const t = trwTiles(c, d, BLD_MORE[d]),
    all = mix(t.toks.concat(t.extra)),
    m = bldNew(),
    top = el.querySelector('.bldw'),
    low = el.querySelector('.bldl'),
    text = k => all[k],
    now = () => bldList(m).map(text).join('\u0001');
  let done = false;
  const draw = () => {
    const at = bldList(m);
    top.innerHTML = bldHTML(m, text) || '<span>Your word</span>';
    low.innerHTML = all
      .map(
        (x, k) =>
          `<button type="button" class="stile" lang="${LANG.code}" data-on="${k}"${at.includes(k) ? ' disabled' : ''}>${esc(x)}</button>`
      )
      .join('');
    change(at.length > 0 && bldFull(m) && now() !== m.was, at.length);
  };
  top.onclick = low.onclick = e => {
    const b = e.target.closest('button');
    if (!b || b.disabled || done || b.closest('.hid')) return;
    if (b.dataset.on) bldAdd(m, +b.dataset.on);
    else if (b.dataset.gap) m.on = +b.dataset.gap;
    else bldOff(m, +b.dataset.pk);
    draw();
  };
  draw();
  return {
    tried: () => m.tried,
    check: () => {
      const got = bldList(m).map(text),
        ok = trwOk(c).has(trwFlat(got.join('')));
      if (!ok && !m.tried) {
        bldRetry(m, t.toks, all, true);
        beep(false);
        el.querySelector('.bldn').innerHTML = bldSay(m);
        draw();
        return null;
      }
      done = true;
      const x = fixHTML(ok ? got : t.toks, got, true);
      top.innerHTML = x.html;
      top.classList.add(ok ? 'ok' : 'bad');
      low.innerHTML = ok ? '' : x.key;
      el.querySelector('.bldn').innerHTML = '';
      return { ok, second: m.tried, fix: ok ? '' : `<div class="bldw fixed">${x.html}</div>${x.key}` };
    }
  };
}

// ---------- right or wrong, and the retry (every mode) ----------
// what is being built (s.cur); picked = the crates in the train, in order
const sntCur = o => ({
  ...o,
  m: bldNew(),
  get tried() {
    return this.m.tried;
  },
  get picked() {
    return bldList(this.m);
  },
  set picked(ks) {
    this.m.segs = [{ ks }];
    this.m.on = 0;
  }
});
const sntText = cu => cu.picked.map(k => cu.all[k].toLocaleLowerCase(LANG.code));
const sntRight = cu => cu.ok.has(sntText(cu).join(cu.w ? '' : '\u0001'));
// can the train be checked: no gap left open, and not the same train that was just wrong
function sntReady(cu) {
  const n = cu.picked.length;
  if (cu.done || !n || !bldFull(cu.m)) return false;
  if (cu.all.length === cu.toks.length && n !== cu.toks.length) return false;
  return cu.picked.map(k => cu.all[k]).join('\u0001') !== cu.m.was;
}
// the first miss: what was correct stays, the rest goes back, and you go again
function sntRetry(s) {
  const cu = s.cur;
  bldRetry(cu.m, cu.toks, cu.all, cu.w);
  s.miss.push(cu.c);
  beep(false);
  sntDraw();
  const box = $('#sntans');
  box.classList.remove('bump');
  void box.offsetWidth;
  box.classList.add('bump');
  $('#sntres').innerHTML = `<p class="sntry" role="status">${bldSay(cu.m)}</p>`;
}
