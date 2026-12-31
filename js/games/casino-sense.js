// games/casino-sense.js: The Casino's other kinds of question: fill in the blank, synonym, opposite, definition, clue,
// Subtext and What fits? (their own questions: games/casino-subtext.js), mix.
// They come from a word's extended field (`extended` in the files, `more` on a card; docs/adding-word-packs.md, "The extended field"), everything in the language
// itself. The choice is one row on the Casino's start screen (S.hide.bet.kind); a round keeps it in s.wk. The bets, the hot
// table and the chips are the Casino's own (games/casino.js); words are never recorded, and nothing goes on the replay list.

// [id, name]: "orig" is the Casino as it always was
const WKS = [
  ['orig', 'Original'],
  ['gap', 'Fill in the blank'],
  ['syn', 'Synonym'],
  ['opp', 'Opposite'],
  ['def', 'Definition'],
  ['clue', 'Clue'],
  ['st', 'Subtext'],
  ['wf', 'What fits?'],
  ['mix', 'Mix']
];
const WKN = Object.fromEntries(WKS);
const WKIDS = ['gap', 'syn', 'opp', 'def', 'clue', 'st', 'wf'];
const wkSn = k => k === 'st' || k === 'wf'; // Subtext, What fits?
// what the table asks, in the language being learned (W = the word); a language needs a line here to get the row
const WKASK = {
  sv: {
    gap: 'Vilket ord passar?',
    syn: 'Vilket ord betyder ungefär samma som <b>W</b>?',
    opp: 'Vad är motsatsen till <b>W</b>?',
    def: 'Vilket ord är det?',
    clue: 'Vilket ord är ledtråden till?'
  }
};

// ---------- which words have what ----------
// the row: Test mode, and the language has the extended field's kinds or Subtext / What fits? (meta.json)
// Subtext and What fits? are for everyone since 31 Dec 2026 (her call); the others are still Test mode
const wkKinds = () => (S.petTest ? WKS : WKS.filter(([k]) => k === 'orig' || wkSn(k)));
const wkShown = () => snLangHas() || (!!S.petTest && !!WKASK[LANG.code] && C.some(c => c.more));
const wkW = x => (Array.isArray(x) ? x[0] : x); // a list entry: "tung" or ["tung", "om vikt"]
const wkL = (c, k) => ((c.more && c.more[k]) || []).map(wkW);
// the synonyms or opposites to ask for: not the ones that give themselves away (tråkig → långtråkig), unless an
// opposite has nothing else (ärlig → oärlig)
const wkHits = (c, k) => {
  const all = (c.more && c.more[k]) || [],
    stem = c.es.split(' ')[0],
    good = all.filter(x => {
      const w = wkW(x);
      return !(stem.length > 3 && w.includes(stem)) && !(w.length > 3 && c.es.includes(w));
    });
  return good.length || k === 'syn' ? good : all;
};
const wkCan = (c, k) => {
  if (wkSn(k)) return snHas(c, k);
  if (k === 'mix') return WKIDS.some(x => wkCan(c, x));
  const m = c.more;
  if (!m || !WKASK[LANG.code]) return false;
  if (k === 'gap') return Array.isArray(m.gap) && m.gap.length === 5;
  return k === 'def' ? !!m.df : k === 'clue' ? !!m.clue : wkHits(c, k).length > 0;
};
// the words a set can come from (t: the shared pack choice)
const wkCards = (t, k) => {
  return (t && t !== '*' ? openIn(tIds(t)) : openC()).filter(c => wkCan(c, k));
};
// what a round is dealt from: the words, or for Subtext / What fits? one per question
const wkPool = (t, k) => (wkSn(k) ? snPool(wkCards(t, k), k) : wkCards(t, k));
// the kind in force for a pack choice: the one picked, or Original when these packs have none of it
const wkOf = t => {
  const k = hideOf('bet', 'kind');
  return k !== 'orig' && wkKinds().some(x => x[0] === k) && wkShown() && wkCards(t, k).length ? k : 'orig';
};

// ---------- the start screen's row ----------
const wkRow = () =>
  wkShown()
    ? `<h4 id="wkh">What kind of questions?</h4><div class="hseg wkseg" role="group" aria-labelledby="wkh" data-hk="kind">${wkKinds()
        .map(([v, t]) => `<button type="button" data-hv="${v}">${t}</button>`)
        .join('')}</div><p class="wknote" id="wknote"></p>`
    : '';
function wkSync(cfg) {
  const row = $('.wkseg');
  if (!row) return;
  const now = wkOf(cfg.t);
  let none = true;
  row.querySelectorAll('button').forEach(b => {
    const v = b.dataset.hv,
      off = v !== 'orig' && !wkCards(cfg.t, v).length;
    if (v !== 'orig' && !off) none = false;
    b.disabled = off;
    b.setAttribute('aria-pressed', v === now);
  });
  const have = FAM.filter(f =>
      C.some(c => c.o === f.id && wkKinds().some(([k]) => WKIDS.includes(k) && wkCan(c, k)))
    ).map(f => f.en),
    snIn = wkCards(cfg.t, 'mix').some(c => snHas(c, 'st') || snHas(c, 'wf'));
  $('#wknote').textContent =
    none && have.length
      ? `Your packs only have Original questions. The others are in ${have.length > 1 ? have.slice(0, -1).join(', ') + ' and ' : ''}${have[have.length - 1]}.`
      : none || now === 'orig'
        ? ''
        : wkSn(now)
          ? `${pl(wkPool(cfg.t, now).length, 'question')} in your packs. A correct answer counts for its word.`
          : now === 'mix' && snIn
            ? `${pl(wkCards(cfg.t, now).length, 'word')} in your packs. Only correct Subtext and What fits? answers count for word progress.`
            : `${pl(wkCards(cfg.t, now).length, 'word')} in your packs. Only chips count here, not word progress.`;
}

// ---------- a question ----------
// the card of a word as it is written in a sentence: "modigt" → modig, "känner mig" → känna sig
const wkCard = t => {
  const w = String(t).toLowerCase();
  return (
    C.find(c => c.es === w) ||
    C.find(c => c.yo && c.yo.replace(/^\S+ /, '') === w) ||
    C.find(c => c.t === 'a' && [c.es + 't', c.es + 'a'].includes(w)) ||
    null
  );
};
const wkSame = c => wkL(c, 'syn').concat(wkL(c, 'near')); // could stand in for the word
// two words too alike to be right and wrong in the same question
const wkAlike = (a, b) => {
  const A = wkSame(a).concat(a.es),
    B = wkSame(b).concat(b.es);
  return a.en === b.en || EXS.has(a.es + '|' + b.es) || A.some(x => B.includes(x));
};
// three wrong answers: the word's own lists first (opposites, look-alikes, easily confused), then the wrong answers of its
// gap sentence (picked by hand, so they never fit), then words from its pack
function wkWrong(c, k, right) {
  const opp = wkL(c, 'opp'),
    ban = new Set([right, c.es].concat(k === 'opp' ? opp : wkSame(c))),
    own =
      k === 'opp'
        ? mix(wkL(c, 'near').concat(wkL(c, 'close'), wkL(c, 'look')))
        : k === 'clue'
          ? mix(wkL(c, 'look').concat(mix(opp.slice()).slice(0, 1))) // a clue can fit a word that is close in meaning: those stay out
          : mix(wkL(c, 'close').concat(wkL(c, 'look'), opp.slice(0, 1))),
    far = [c].concat(k === 'opp' ? opp.map(wkCard).filter(Boolean) : []),
    rest = mix(
      C.filter(
        x =>
          x.more &&
          x.o === c.o &&
          x.t === c.t &&
          !far.some(f => wkAlike(f, x)) &&
          !opp.includes(x.es) &&
          !wkL(c, 'close').includes(x.es) &&
          !(k === 'opp' && wkSame(x).some(w => opp.includes(w)))
      )
    ).map(x => x.es);
  // (small words are written as they sound in a sentence, "vet", so they would stand out here)
  const gap =
    k === 'opp'
      ? []
      : mix(c.more.gap.slice(2))
          .map(wkCard)
          .filter(x => x && x.t === c.t && !fam(x.o).dna && !wkAlike(c, x));
  return uniq(
    own.concat(
      gap.map(x => x.es),
      rest
    )
  )
    .filter(x => !ban.has(x))
    .slice(0, 3);
}
function wkAsk(s, c) {
  let k = s.wk;
  if (k === 'mix') {
    const ks = WKIDS.filter(x => wkCan(c, x));
    k = mix(ks.length > 1 ? ks.filter(x => x !== s.wkLast) : ks)[0];
    s.wkLast = k;
  }
  if (wkSn(k)) return snAsk(s, c, k);
  const m = c.more,
    q = Object.assign({}, c, { dir: 'p', wk: k, ear: false });
  if (k === 'gap') {
    q.a = m.gap[1];
    q.opts = mix(m.gap.slice(1));
  } else {
    const hit = k === 'syn' || k === 'opp' ? mix(wkHits(c, k).slice())[0] : c.es;
    q.a = wkW(hit);
    q.of = Array.isArray(hit) ? hit[1] : '';
    q.opts = mix(wkWrong(c, k, q.a).concat(q.a));
  }
  curQ = q;
  const aloud = k === 'def' ? m.df : k === 'clue' ? m.clue : k === 'gap' ? '' : c.es;
  if (autoSay !== 'none' && aloud)
    setTimeout(() => {
      if (curQ === q) say(aloud);
    }, 350);
  return q;
}
function wkHead(q) {
  if (q.sn) return snHead(q);
  const k = q.wk,
    m = q.more,
    ask =
      WKASK[LANG.code][k].replace('W', esc(q.es)) + (q.of ? ` <span class="wkof">(${esc(q.of)})</span>` : ''),
    txt = k === 'gap' ? m.gap[0] : k === 'def' ? m.df : k === 'clue' ? m.clue : '',
    big = txt
      ? `<div class="q qes wkq">${k === 'gap' ? `<span lang="${LANG.code}">${esc(txt).replace('___', '<i class="wkgap"><span class="vh">blank</span></i>')}</span>` : es1(txt) + spk(txt, 1, 'Q')}</div><div class="qsub wkask" lang="${LANG.code}">${ask}</div>`
      : `<div class="q qes wkq"><span lang="${LANG.code}">${ask}</span>${spk(q.es, 1, 'Q')}</div>`;
  return `<div class="term">${esc(fam(q.o).en)} · ${WKN[k]}</div>${big}`;
}

// ---------- after the answer ----------
// why the pick was wrong, read from the word's lists; t = the answer picked
function wkWhy(q, t) {
  const k = wkCard(t),
    b = k ? k.es : t,
    T = `<b lang="${LANG.code}">${esc(t)}</b>${k ? ` (${esc(k.en.replace(/ \((.+)\)/, ', $1'))})` : ''}`,
    W = `<b lang="${LANG.code}">${esc(q.es)}</b>`,
    is = l => wkL(q, l).includes(b);
  if (q.wk === 'opp')
    return is('look')
      ? `${T} only looks like ${W}.`
      : is('near')
        ? `${T} is almost the same as ${W}, so it isn’t the opposite.`
        : is('close')
          ? `${T} is close in meaning to ${W}, so it isn’t the opposite.`
          : `${T} isn’t the opposite of ${W}.`;
  return is('opp')
    ? `${T} is the opposite of ${W}.`
    : is('close')
      ? `${T} is close in meaning to ${W}, but not the same.`
      : is('look')
        ? `${T} looks like ${W}, but means something else.`
        : k
          ? `${T} means something else.`
          : `${T} doesn’t fit here.`;
}
function wkBody(q, t) {
  if (q.sn) return snBody(q, t);
  const k = q.wk,
    m = q.more,
    ok = t === q.a,
    full = k === 'gap' ? m.gap[0].replace('___', q.a) : '',
    also = k === 'syn' || k === 'opp' ? wkL(q, k).filter(x => x !== q.a) : [],
    line = full
      ? `<span class="exs">${es1(full)}${spk(full, 0, 'A')}</span>`
      : k === 'def' || k === 'clue'
        ? `<span class="exs">${es1(m.df)}${spk(m.df, 0, 'A')}</span>`
        : also.length
          ? `<span class="exe">Also ${k === 'syn' ? 'the same' : 'opposites'}: <b lang="${LANG.code}">${esc(also.join(', '))}</b></span>`
          : '';
  // the word itself with its meaning: next to "The answer" when that is the word, else on its own line
  const word = `${es1(q.es)}${spk(q.es, 0)} · ${esc(q.en)}`,
    same = !ok && q.a === q.es;
  return (
    (ok
      ? ''
      : `The answer: <b lang="${LANG.code}">${esc(q.a)}</b>${same ? `${spk(q.es, 0)} <span class="muted">· ${esc(q.en)}</span>` : ''}`) +
    `<div class="rx">${same ? '' : `<span class="exe">${word}</span>`}${line}${ok || !t ? '' : `<span class="nt">${wkWhy(q, t)}</span>`}</div>`
  );
}
// a question of this kind is on the table (keys: no "hear only", no replay list)
const wkOn = () => !!(bs && bs.wk && stageEl && stageEl.querySelector('.wkq'));
const wkKeys = () => [
  ['1–3', 'bet'],
  ['D', 'double'],
  stageEl.querySelector('.opts.six')
    ? ['1 2 3 | 4 5 6', 'answer: left column | right column']
    : ['1 2 | 3 4', 'answer: left column | right column'],
  ['↵', 'next'],
  ['Q', 'hear it'],
  ['A', 'hear the answer card']
];
