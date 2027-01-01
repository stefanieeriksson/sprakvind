// games/casino-subtext.js: Subtext and What fits?, two of the Casino's kinds of question (for everyone since 31 Dec 2026; docs/sense.md).
// The questions: languages/<code>/sense/<pack>.json; languages/meta.json says which packs have them (tools/check.js), so
// the kind row (games/casino-sense.js) knows before anything is fetched. The files are fetched when the Casino's start
// screen opens (palLoadSense in boot.js), the language's slot lists too when a question uses them. Her rules (20 Dec
// 2026): six answers; a right answer counts for the question's word (`i`) and only that word, a wrong one does nothing;
// a question comes back in a round only when the packs have run out; no replay list. Never Japanese.

const SN = {}; // per language: {by: {card id: {st: [questions], wf: [questions]}}, slots}, once fetched
const SNLOAD = {}; // per language: the fetch in progress
// the packs of the active language that have questions, from meta.json: {pack: [subtext, fits]}
const snMeta = () => (LANG.code === 'ja' ? {} : ((window.PAL_META || {})[LANG.code] || {}).sense || {});
const snLangHas = () => Object.keys(snMeta()).length > 0;
const snOf = c => {
  const L = SN[LANG.code];
  return (L && L.by[c.id]) || null;
};
const snHas = (c, k) => {
  const o = snOf(c);
  return !!(o && o[k].length);
};

// ---------- filling the plugs ----------
// a plug's words: [{w, g, en}] (its own list, or words from a pack: docs/sense.md, "Plugs")
function snWords(p) {
  if (Array.isArray(p.list))
    return p.list.filter(x => x && x.w && x.en).map(x => ({ w: x.w, g: x.g || '', en: x.en }));
  if (!p.from) return [];
  return C.filter(c => c.o === p.from)
    .map((c, i) => ({ c, i }))
    .filter(
      ({ c, i }) =>
        (!Array.isArray(p.words) || p.words.includes(i)) &&
        !(Array.isArray(p.not) && p.not.includes(i)) &&
        (!p.tag || (c.vb && Array.isArray(c.vb.t) && c.vb.t.includes(p.tag)))
    )
    .map(({ c }) => ({ w: c.es, g: c.g || '', en: c.en }));
}
// the words a plug may take for a gender key ('' = a line without genders: English, where a pack word needs a / an)
const snFit = (ws, g, fromPack) =>
  ws.filter(x => (g ? x.g === g : !fromPack || LANG.code !== 'en' || /^an? /i.test(x.w)));
// a word for every plug, all different, of one gender the line is written for; null when there aren't enough
function snPick(d) {
  const ps = Object.keys(d.plugs || {});
  if (!ps.length) return { g: '', w: {} };
  const gs = typeof d.say === 'string' ? [''] : frShuffle(Object.keys(d.say || {}));
  for (const g of gs)
    for (let t = 0; t < 6; t++) {
      const used = new Set(),
        w = {};
      for (const p of ps) {
        const can = snFit(snWords(d.plugs[p]), g, !d.plugs[p].list).filter(x => !used.has(x.w));
        if (!can.length) break;
        w[p] = can[Math.floor(Math.random() * can.length)];
        used.add(w[p].w);
      }
      if (Object.keys(w).length === ps.length) return { g, w };
    }
  return null;
}
// a word without its leading article ("en kanelbulle" → "kanelbulle", "l’orange" → "orange")
function snBare(t, arts) {
  for (const a of arts) {
    if (/[’']$/.test(a) && t.toLowerCase().startsWith(a)) return t.slice(a.length);
    if (t.toLowerCase().startsWith(a + ' ')) return t.slice(a.length + 1);
  }
  return t;
}
const snArts = () => (LANG.articles.sg || []).concat(LANG.articles.pl || []);
const snBaseArts = () => (LANG.base === 'sv' ? ['en', 'ett'] : ['a', 'an', 'the']);
// a capital letter where a filled-in phrase starts a sentence
const snCap = (s, at, v) =>
  /^\s*$|[.!?…]\s*["“”«»]?\s*$/.test(s.slice(0, at)) ? v.charAt(0).toUpperCase() + v.slice(1) : v;
// one question, ready to ask: the plugs and slots filled the same way in every field
function snFill(d) {
  const pk = snPick(d),
    slots = (SN[LANG.code] && SN[LANG.code].slots) || {},
    pair = {}; // one phrase per slot kind for the whole question
  if (!pk) return null;
  const fill = (s, side) =>
    String(s || '')
      .replace(/\{@(\w+)\}/g, (m, k, at, all) => {
        if (!pair[k]) {
          const l = slots[k] || [];
          pair[k] = l.length ? l[Math.floor(Math.random() * l.length)] : [k, k];
        }
        return snCap(all, at, pair[k][side]);
      })
      .replace(/\{([A-Z])(\+?)\}/g, (m, p, plus, at, all) => {
        const w = pk.w[p];
        if (!w) return m;
        const v = side
          ? (x => (plus ? x : snBare(x, snBaseArts())))(w.en.replace(/\s*\([^)]*\)/g, '').trim())
          : plus
            ? w.w
            : snBare(w.w, snArts());
        return snCap(all, at, v);
      });
  const say = typeof d.say === 'string' ? d.say : d.say[pk.g];
  return {
    say: fill(say, 0),
    en: fill(d.en, 1),
    ask: fill(d.ask, 1),
    why: fill(d.why, 1),
    answers: (d.answers || []).map(a => ({ t: fill(a.t, 1), r: a.r })),
    options: d.options
  };
}

// ---------- fetching ----------
// fine to ask a question: the right shape, and its plugs can be filled
function snOk(d, k) {
  if (!d || !d.id || typeof d.i !== 'number' || !d.say) return false;
  if (k === 'st')
    return (
      Array.isArray(d.answers) &&
      d.answers.length === 6 &&
      d.answers.filter(a => a.r === 'right').length === 1 &&
      !!d.ask &&
      !!snPick(d)
    );
  return (
    Array.isArray(d.options) &&
    d.options.length === 6 &&
    d.options.every(o => Array.isArray(o) && o.length === d.gaps) &&
    (typeof d.say === 'string' ? [d.say] : Object.values(d.say)).every(
      s => (String(s).match(/___/g) || []).length === d.gaps
    ) &&
    !!snPick(d)
  );
}
// every pack's questions of the active language, put on their words' cards
function snLoad() {
  const k = LANG.code,
    packs = Object.keys(snMeta());
  if (SN[k] || !packs.length) return Promise.resolve();
  if (!SNLOAD[k])
    SNLOAD[k] = Promise.all(
      packs.map(p =>
        window.palLoadSense(k, p).then(
          d => [p, d],
          () => {
            keptMiss(() => (delete SN[k], delete SNLOAD[k]));
            return [p, null];
          }
        )
      )
    ).then(async got => {
      let slots = {};
      if (got.some(([, d]) => d && JSON.stringify(d).includes('{@')))
        slots = await window.palLoadSlots(k).then(
          d => (d && d.kinds) || {},
          () => ({})
        );
      if (LANG.code !== k) {
        delete SNLOAD[k];
        return;
      }
      const L = { by: {}, slots };
      SN[k] = L;
      for (const [p, d] of got) {
        if (!d) continue;
        const own = C.filter(c => c.o === p); // a question's "i" is its word's place in the pack
        for (const [f, kind] of [
          ['subtext', 'st'],
          ['fits', 'wf']
        ])
          for (const q of d[f] || []) {
            const c = own[q.i];
            if (!c || !snOk(q, kind)) continue;
            const o = L.by[c.id] || (L.by[c.id] = { st: [], wf: [] });
            o[kind].push(q);
          }
      }
    });
  return SNLOAD[k];
}
// a round's pool: one card per question, the question on it (so none comes twice before the packs run out)
const snPool = (cards, k) =>
  cards.flatMap(c => ((snOf(c) || {})[k] || []).map(q => Object.assign({}, c, { snq: q })));

// ---------- a question ----------
function snAsk(s, c, k) {
  const list = snOf(c)[k],
    seen = s.snSeen || (s.snSeen = {});
  let d = c.snq;
  if (!d) {
    // Mix: one of the word's questions that has come up least this round
    const low = Math.min(...list.map(q => seen[q.id] || 0)),
      pool = list.filter(q => (seen[q.id] || 0) === low);
    d = pool[Math.floor(Math.random() * pool.length)];
  }
  seen[d.id] = (seen[d.id] || 0) + 1;
  const f = snFill(d),
    q = Object.assign({}, c, { wk: k, ear: false, sn: f, dir: k === 'wf' ? 'p' : 'r' });
  if (k === 'st') {
    q.a = f.answers.find(a => a.r === 'right').t;
    q.opts = frShuffle(f.answers.map(a => a.t));
  } else {
    const o = f.options.map(x => x.join(' – '));
    q.a = o[0];
    q.opts = frShuffle(o);
  }
  curQ = q;
  if (k === 'st' && autoSay !== 'none')
    setTimeout(() => {
      if (curQ === q) say(f.say);
    }, 350);
  return q;
}
const SNGAP = '<i class="wkgap"><span class="vh">blank</span></i>';
// the sentence with the right option in its gaps
function snFull(q) {
  const parts = q.sn.options[0].slice();
  return q.sn.say.replace(/___/g, () => parts.shift() || '___');
}
function snHead(q) {
  const f = q.sn,
    long = f.say.length > 60 ? ' long' : '',
    big =
      q.wk === 'st'
        ? `<div class="q qes wkq snq${long}">${es1(f.say)}${spk(f.say, 1, 'Q')}</div><div class="qsub snask">${esc(f.ask)}</div>`
        : `<div class="q qes wkq snq${long}"><span lang="${LANG.code}">${esc(f.say).replace(/___/g, SNGAP)}</span></div><div class="qsub snask">What fits?</div>`;
  return `<div class="term">${esc(fam(q.o).en)} · <span>${WKN[q.wk]}</span></div>${big}`;
}
function snBody(q, t) {
  const f = q.sn,
    full = q.wk === 'wf' ? snFull(q) : f.say,
    L = q.wk === 'wf' ? ` lang="${LANG.code}"` : '';
  return (
    (t === q.a ? '' : `The answer: <b${L}>${esc(q.a)}</b>`) +
    `<div class="rx"><span class="exs">${es1(full)}${spk(full, 0, 'A')}</span><span class="exe">${esc(f.en)}</span><span class="nt">${esc(f.why)}</span></div>`
  );
}
