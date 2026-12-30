// games/trains-tricky.js: Trains' "How tricky?" levels (extra word carriages: stray words, wrong forms) and how they unlock.
//
// Levels (Dec 2026, the owner's design):
// - Easy: exactly the words of the sentence. Medium: in 6 of 10 trains 1 to ceil(n/2) extra words that don't belong
//   (short words: prepositions, articles, question words …; n = words in the answer), none in the rest.
//   Hard: the same count, but the extras are forms of the sentence's words that weren't said / don't fit (the other
//   article, another verb person, the plural, Swedish definite forms, an adjective ending …).
//   Expert: always 3–7 extras, both kinds.
// - Question mode needs one right answer: stray words never come from a word class the answer already uses (no extra
//   preposition when it has one), except question words, which never fit a statement. Wrong forms are never picked for
//   two neighbouring words (so "los perros" can't quietly become "el perro"). Only the original order counts, as before.
// - Hard and Expert, Translate mode: the stray words are mixed with the language's DNA words (not ja; 18 Dec 2026).
// - Japanese (words carry their particles) and anything without forms fall back to words from other sentences.
// Unlocks: Easy is open. One perfect game of each size (4, 7, 12, 20; Endless never counts) at your top level opens the
// next; either mode, any length. "Open all difficulties" (Settings, S.tdo) opens every level and nothing counts while
// it's on. "Unlock per word pack" (S.tpp): with packs picked in the Library you play at the lowest level of those
// packs and a perfect game ticks the picked packs that are at that level; with no pick the overall levels apply.
// Progress is per language: S.trp = {at, d: {level: {size: 1}}, pk: {pack id: {at, d}}, w: the same for Word mode, which has
// its own levels (games/trains-words.js)} (ticks kept per level, so sync can merge it key by key).
const TRLV = [
  ['e', 'Easy', 'Only the words you need'],
  ['m', 'Medium', 'Extra words that don’t belong'],
  ['h', 'Hard', 'Extra words in the wrong form'],
  ['x', 'Expert', '3–7 extra words of both kinds']
];
const TR_SIZES = [4, 7, 12, 20];
const trLv = d =>
  Math.max(
    0,
    TRLV.findIndex(l => l[0] === d)
  );
// ---------- unlocks ----------
// w: Word mode's own levels (S.trp.w); without it those of Translate and Question
const trP = w => {
  if (!S.trp || typeof S.trp !== 'object') S.trp = {};
  if (w && (!S.trp.w || typeof S.trp.w !== 'object')) S.trp.w = {};
  const p = w ? S.trp.w : S.trp;
  p.at = +p.at || 0;
  p.d = p.d && typeof p.d === 'object' ? p.d : {};
  p.pk = p.pk && typeof p.pk === 'object' ? p.pk : {};
  return p;
};
// the progress tracks that count now: each picked pack (per-pack on) or the overall one
function trTracks(pk, w) {
  const p = trP(w);
  if (!(S.tpp && pk.length)) return [p];
  return [...new Set(pk.map(tPack))].map(id => {
    const t = (p.pk[id] = p.pk[id] && typeof p.pk[id] === 'object' ? p.pk[id] : {});
    t.at = +t.at || 0;
    t.d = t.d && typeof t.d === 'object' ? t.d : {};
    return t;
  });
}
const trTop = (pk, w) => Math.min(...trTracks(pk, w).map(t => Math.min(t.at, TRLV.length - 1)));
const trOpen = (pk, w) => (S.tdo ? TRLV.length - 1 : trTop(pk, w));
// after a game: tick its size for every track at the level played; all four ticks open the next level.
// Returns {up: the level just opened or null, tick: the size just ticked off (new) or 0}.
function trAfter(s) {
  const no = { up: null, tick: 0 };
  if (S.tdo || s.endless || s.right !== s.n || !TR_SIZES.includes(s.n)) return no;
  const lv = trLv(s.cfg.d),
    before = trTop(s.pk, s.wm);
  if (lv >= TRLV.length - 1) return no;
  let tick = 0;
  for (const t of trTracks(s.pk, s.wm)) {
    if (t.at !== lv) continue;
    const d = (t.d[lv] = t.d[lv] || {});
    if (!d[s.n]) tick = s.n;
    d[s.n] = 1;
    if (TR_SIZES.every(n => d[n])) t.at = lv + 1;
  }
  save();
  const now = trTop(s.pk, s.wm);
  return { up: now > before ? now : null, tick };
}
// where the ticks stand: the top level, whether a size is ticked (for every lowest track), the packs at that level
function trTicks(pk, w) {
  const top = trTop(pk, w),
    tr = trTracks(pk, w),
    low = tr.filter(t => Math.min(t.at, TRLV.length - 1) === top);
  return {
    top,
    has: n => low.every(t => (t.d[top] || {})[n]),
    names: S.tpp && pk.length ? pk.filter((id, i) => tr[i].at === top) : []
  };
}
// the end screen's line about levels (always shown: unlocks are rare, so it says what this game did for them)
function trEndMsg(s, r) {
  const lv = trLv(s.cfg.d),
    { top, has } = trTicks(s.pk, s.wm),
    left = TR_SIZES.filter(n => !has(n)).length;
  if (S.tdo) return 'Open all difficulties is on, so this game didn’t count toward unlocking.';
  if (r.up !== null) return `${TRLV[r.up][1]} is open. Pick it under How tricky? next time.`;
  if (top >= TRLV.length - 1) return 'Every level is open. Expert is the top of the line.';
  if (s.endless) return 'Survival doesn’t count toward unlocking: play 4, 7, 12 or 20 trains.';
  if (lv < top) return `Unlocks count at your top level, ${TRLV[top][1]}. This game was ${TRLV[lv][1]}.`;
  if (r.tick) return `${r.tick} ticked off. ${left} more to open ${TRLV[top + 1][1]}.`;
  if (s.right === s.n) return `You already have ${s.n}. ${left} more to open ${TRLV[top + 1][1]}.`;
  return `A perfect game ticks off its size. ${left} more to open ${TRLV[top + 1][1]}.`;
}
// the ticks as chips (the Market's .mkticks); the one just ticked pops
const trTickList = (pk, tick, w) => {
  const { top, has } = trTicks(pk, w);
  if (top >= TRLV.length - 1) return '';
  return `<ul class="mkticks">${TR_SIZES.map(n => `<li class="${has(n) ? 'ok' : ''}${n === tick ? ' new' : ''}"><span aria-hidden="true">${has(n) ? '✓' : ''}</span>${n}</li>`).join('')}</ul>`;
};
// the start screen's "next level" box: the ticks toward it (the lowest pack's, with per-pack unlocks)
function trNextHTML(pk, w) {
  if (S.tdo)
    return `<p class="hh trnote">Open all difficulties is on (Settings): every level is open, and perfect games don’t count toward unlocking.</p>`;
  const { top, has, names } = trTicks(pk, w);
  if (top >= TRLV.length - 1) return '';
  return (
    `<div class="trprog" role="group" aria-label="Your next level"><h5>Next level: ${TRLV[top + 1][1]}</h5>` +
    `<p>One perfect game (every train correct the first time) of each size at <b>${TRLV[top][1]}</b>${names.length ? ` with ${esc(packNames(names))}` : ''}:</p>` +
    `<ul class="mkticks">${TR_SIZES.map(n => `<li class="${has(n) ? 'ok' : ''}"><span aria-hidden="true">${has(n) ? '✓' : ''}</span>${n}</li>`).join('')}</ul></div>`
  );
}
// ---------- the extra words ----------
// stray words per language, by class: q question words, p prepositions, a articles, c conjunctions, r pronouns
const TR_STRAY = {
  es: {
    q: 'qué dónde cuándo cómo quién cuál cuánto',
    p: 'a de en con sin por para desde hasta sobre',
    a: 'el la los las un una unos unas del al',
    c: 'y o pero que porque si',
    r: 'yo tú él ella me te se lo le nos'
  },
  de: {
    q: 'wo wann warum wer was woher wohin welche',
    p: 'in an auf mit von zu bei nach aus für ohne über',
    a: 'der die das den dem ein eine einen einem',
    c: 'und oder aber dass weil wenn',
    r: 'ich du er sie es wir ihr mich dich uns'
  },
  sv: {
    q: 'vad vem varför hur vilken vilket vart',
    p: 'i på till från med utan om under över av hos',
    a: 'en ett den det de',
    c: 'och eller men att som',
    r: 'jag du han hon vi ni mig dig oss'
  },
  fr: {
    q: 'où quand pourquoi qui quoi comment quel quelle',
    p: 'à de en dans sur avec sans pour par chez',
    a: 'le la les un une des du au',
    c: 'et ou mais que car si',
    r: 'je tu il elle nous vous ils me te se'
  },
  en: {
    q: 'what where when why who how which',
    p: 'in on at to from with without for of by',
    a: 'the a an some this that',
    c: 'and or but because if',
    r: 'I you he she we they me him her us'
  }
};
// small closed sets whose members are wrong for each other (articles, possessives, the commonest irregular verbs)
const TR_SETS = {
  es: 'el la los las|un una unos unas|mi mis|tu tus|su sus|este esta estos estas|ese esa esos esas|es son eres soy|está están estoy estás|tengo tiene tienes tienen|quiero quiere quieres|voy va vas van|gusta gustan|hago hace haces',
  de: 'der die das den dem|ein eine einen einem einer|kein keine keinen keinem|mein meine meinen meinem|dein deine deinen deinem|unser unsere unseren|ist sind bin bist|hat haben habe hast|kann können kannst|will wollen willst|muss müssen musst|mag mögen magst',
  sv: 'en ett|den det de|min mitt mina|din ditt dina|vår vårt våra|är vara|har ha|liten litet lilla små|gammal gammalt gamla|ny nytt nya|blå blått blåa',
  fr: 'le la les|un une des|mon ma mes|ton ta tes|son sa ses|ce cette ces|est sont suis es|ai a as ont|vais va vas vont',
  en: 'a an|is are am|was were|has have|this these|that those|do does'
};
// irregular verbs whose regular endings would make the wrong words (their own forms are in TR_SETS)
const TR_IRREG = {
  es: 'ser estar ir tener hacer poder decir ver dar saber conocer venir poner salir querer oír haber empezar pensar volver dormir cerrar entender encontrar jugar llover',
  de: 'sein haben werden wissen mögen können müssen wollen dürfen sollen',
  sv: 'vara ha',
  fr: 'être avoir aller faire pouvoir vouloir savoir venir voir prendre dire',
  en: 'be have do go'
};
const TR_ART = /^(el|la|los|las|un|una|der|die|das|le|les|l’|l'|en|ett|a|an|the|to|att)\s+/i;
// one word's paradigm (all its forms), from its type and how it ends
function trParadigm(L, t, w) {
  if (!w || /\s/.test(w)) return null;
  const e = (s, n) => s.slice(0, s.length - n);
  if (t === 'a') {
    if (L === 'es') {
      if (/mente$/.test(w)) return null;
      if (/o$/.test(w)) return ['o', 'a', 'os', 'as'].map(x => e(w, 1) + x).concat(e(w, 1) + 'amente');
      if (/e$/.test(w)) return [w, w + 's', w + 'mente'];
      if (/[lnrz]$/.test(w)) return [w, w + 'es'];
      return null;
    }
    if (L === 'de')
      return /e$/.test(w) ? [w, w + 'n', w + 'r', w + 's'] : [w, w + 'e', w + 'en', w + 'er', w + 'es'];
    if (L === 'sv')
      return /[aeiouyåäö]$/.test(w) ? null : /t$/.test(w) ? [w, w + 'a'] : [w, w + 't', w + 'a'];
    if (L === 'fr') return /e$/.test(w) ? [w, w + 's'] : [w, w + 'e', w + 's', w + 'es'];
    if (L === 'en') return /y$/.test(w) ? [w, e(w, 1) + 'ily'] : [w, w + 'ly'];
  }
  if (t === 'v') {
    if ((TR_IRREG[L] || '').split(' ').includes(w)) return null;
    if (L === 'es') {
      const m = w.match(/^(.+)(ar|er|ir)$/);
      if (!m) return null;
      const E = {
        ar: ['o', 'as', 'a', 'amos', 'an'],
        er: ['o', 'es', 'e', 'emos', 'en'],
        ir: ['o', 'es', 'e', 'imos', 'en']
      };
      return [w].concat(E[m[2]].map(x => m[1] + x));
    }
    if (L === 'de') {
      const m = w.match(/^(.+?)(e?n)$/);
      if (!m) return null;
      const st = m[1],
        x = /[td]$/.test(st) ? 'e' : '';
      return [w, st + 'e', st + x + 'st', st + x + 't'];
    }
    if (L === 'sv') return /a$/.test(w) ? [w, w + 'r', e(w, 1) + 'er'] : null;
    if (L === 'fr') {
      const m = w.match(/^(.+)er$/);
      return m ? [w, m[1] + 'e', m[1] + 'es', m[1] + 'ons', m[1] + 'ez', m[1] + 'ent'] : null;
    }
    if (L === 'en') return [w, w + (/(s|sh|ch|x|o)$/.test(w) ? 'es' : 's')];
  }
  return null;
}
let TRF = null; // {lang, m: Map(lower form → Set of its other forms)}
function trFormIndex() {
  const L = LANG.code;
  if (TRF && TRF.lang === L && TRF.n === C.length) return TRF.m;
  const m = new Map(),
    low = s => s.toLocaleLowerCase(L),
    add = g => {
      const f = [...new Set(g.filter(Boolean))];
      if (f.length < 2) return;
      for (const a of f) {
        const k = low(a),
          s = m.get(k) || new Set();
        f.forEach(b => low(b) !== k && s.add(b));
        m.set(k, s);
      }
    };
  // every word the language's files use: a made-up form (Swedish "kommar") is only kept if it is a real word there
  const seen = new Set();
  for (const c of C)
    for (const t of [c.x && c.x[0], c.q && c.q[0], c.es, c.pl, c.def].join(' ').split(/\s+/))
      seen.add(low(t.replace(/[.,;:!?¿¡"“”«»()]/g, '')));
  (TR_SETS[L] || '').split('|').forEach(g => add(g.split(' ')));
  for (const c of C) {
    const w = String(c.es || '').replace(TR_ART, '');
    if (c.t === 'n') add([w, c.pl && c.pl.replace(TR_ART, ''), c.def]);
    else add((trParadigm(L, c.t, w) || []).filter((f, i) => !i || seen.has(low(f))));
  }
  TRF = { lang: L, n: C.length, m };
  return m;
}
const trMix = a => mix(a.slice());
// how many extras a train gets at this level (n = words in the answer)
function trCount(d, n) {
  if (d === 'x') return 3 + Math.floor(Math.random() * 5);
  if (d === 'm' || d === 'h')
    return Math.random() < 0.4 ? 0 : 1 + Math.floor(Math.random() * Math.ceil(n / 2));
  return 0;
}
// the extra words for one train: toks are the tiles, qm Question mode, c the card (for words from other sentences)
function trExtras(toks, d, qm, c) {
  const k = trCount(d, toks.length);
  if (!k) return [];
  const L = LANG.code,
    low = s => s.toLocaleLowerCase(L),
    bare = s => low(s).replace(/[.,;:!?¿¡"“”«»]/g, ''),
    has = new Set(toks.map(bare)),
    out = [],
    take = w => {
      if (out.length < k && w && !has.has(bare(w)) && !out.some(o => bare(o) === bare(w))) out.push(w);
    };
  // wrong forms: never for two neighbouring words
  const forms = () => {
    const ix = trFormIndex(),
      used = new Set(),
      fs = [];
    for (const i of trMix(toks.map((t, j) => j))) {
      if (used.has(i - 1) || used.has(i + 1)) continue;
      const alts = [...(ix.get(bare(toks[i])) || [])].filter(a => !has.has(bare(a)));
      if (!alts.length) continue;
      used.add(i);
      fs.push(alts[Math.floor(Math.random() * alts.length)]);
    }
    return fs;
  };
  // stray words: in Question mode none of a class the answer already uses (question words are always fine)
  const strays = () => {
    const st = TR_STRAY[L];
    if (!st) return [];
    const cls = Object.entries(st).filter(
      ([g, ws]) => !qm || g === 'q' || !ws.split(' ').some(w => has.has(low(w)))
    );
    return trMix(cls.flatMap(([, ws]) => ws.split(' ')));
  };
  const clean = t => t.replace(/[.!?。！？…¿¡]+/g, '').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
  // words from other sentences of the open packs (Japanese, or when the rest run out)
  const others = () =>
    trMix(
      openC()
        .filter(o => o.id !== c.id && o.x && o.x[0])
        .slice(0, 400)
    )
      .slice(0, 30)
      .flatMap(o => sntToks(o.x[0]).map(clean));
  // words of the slot's other phrases (games/trains-slots.js): up to half of the extras
  if (c && c.sl) for (const w of tslWords(c).map(clean)) if (out.length < Math.ceil(k / 2)) take(w);
  // Hard and Expert in Translate mode: the stray words mixed with the language's DNA words (her choice, 18 Dec 2026);
  // Question mode keeps the lists alone (a DNA word could make a second right answer), Japanese neither
  const dnaW = () => {
    const ids = new Set(FAM.filter(f => f.dna).map(f => f.id));
    return trMix(C.filter(o => ids.has(o.o) && /^[\p{L}'’-]+$/u.test(o.es || '')).map(o => o.es)).slice(
      0,
      20
    );
  };
  const mixed = () => (qm || LANG.script === 'kana' ? strays() : trMix(strays().concat(dnaW())));
  if (d === 'm') strays().forEach(take);
  else if (d === 'h') forms().forEach(take);
  else {
    // Expert: both kinds, taking turns
    const f = forms(),
      s = mixed();
    for (let i = 0; i < Math.max(f.length, s.length); i++) {
      take(f[i]);
      take(s[i]);
    }
  }
  if (d === 'h' && out.length < k) mixed().forEach(take);
  if (out.length < k) others().forEach(take);
  return out;
}
