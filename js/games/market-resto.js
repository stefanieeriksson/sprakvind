// games/market-resto.js: The Market's restaurant: a meal per customer (main, side, dessert, drink) with changes to it.
//
// A service shop with "resto" in the language file (docs/shops-schema.md): the menu per course (main, side, dessert,
// drink: the word, how it is ordered "o" and its translation "g"; a main lists the changes it allows), the changes
// ("mods": an ingredient with a picture "e", or a sauce with a colour dot "dot"; how to say without / extra / on the
// side, and the translations) and the sentence frame ("say"). The shift's menu is 4 dishes of each course on a 4 × 4
// shelf (Columns: one course per column). Orders are made here: 60% a full meal, the rest 1–3 courses; a main has
// 0–2 changes (on the side: sauces only). Right needs the dishes AND the changes (the note card: WITHOUT, EXTRA,
// ON THE SIDE). Every dish and change counts toward its word.
const restoOn = sh => !!(sh && sh.resto);
const RCOURSE = ['main', 'side', 'dessert', 'drink'];
const restoMod = (sh, k) => (sh.resto.mods || []).find(m => m.k === k);
// a dish's or a change's drawing by its key (RESTO_ART in games/market-art-shops.js), or ''
const restoArt = k => {
  const a = GOODS_ART[RESTO_ART[k] || k];
  return a ? `<svg viewBox="0 0 64 64" class="gdsvg" aria-hidden="true">${a}</svg>` : '';
};
// a menu card's picture: its dish's drawing, or its emoji
const restoPic = c => {
  const sh = SHOPS.find(restoOn),
    d = sh && RCOURSE.flatMap(k => sh.resto.menu[k] || []).find(d => (wcard(d.w) || {}).id === c.id);
  return (d && restoArt(d.k)) || c.e;
};
// the menu's words (for the shop card and promotions)
const restoCards = sh =>
  RCOURSE.flatMap(k => sh.resto.menu[k] || [])
    .map(d => wcard(d.w))
    .filter(Boolean);
// the shift's menu: 4 of each course, in course order
function restoShelf(sh) {
  const out = [];
  for (const k of RCOURSE)
    mix((sh.resto.menu[k] || []).filter(d => wcard(d.w)))
      .slice(0, 4)
      .forEach(d => out.push({ k, d, c: wcard(d.w) }));
  return out;
}
// a customer's order: { o: {t, en, mods}, lines }
function restoOrder(s) {
  const R = s.sh.resto,
    by = k => s.rshelf.filter(x => x.k === k),
    full = Math.random() < 0.6,
    courses = full
      ? RCOURSE.slice()
      : mix(RCOURSE.slice())
          .slice(0, 1 + Math.floor(Math.random() * 3))
          .sort((a, b) => RCOURSE.indexOf(a) - RCOURSE.indexOf(b)),
    pick = courses.map(k => mix(by(k))[0]).filter(Boolean),
    main = pick.find(x => x.k === 'main'),
    mods = { no: [], ex: [], sd: [] };
  if (main) {
    const r = Math.random(),
      n = r < 0.35 ? 0 : r < 0.8 ? 1 : 2;
    mix((main.d.mods || []).filter(k => restoMod(s.sh, k)))
      .slice(0, n)
      .forEach(k => {
        const types = restoMod(s.sh, k).sd ? ['no', 'ex', 'sd'] : ['no', 'ex'];
        mods[types[Math.floor(Math.random() * types.length)]].push(k);
      });
  }
  const say = (x, g) => {
    let p = g ? x.d.g : x.d.o;
    if (x === main && !R.say.after) {
      const ms = [];
      for (const t of ['no', 'ex', 'sd'])
        mods[t].forEach(k => ms.push(restoMod(s.sh, k)[(g ? 'g' : '') + t]));
      if (ms.length) p += ' ' + ms.join(g ? R.say.gand : R.say.and);
    }
    return p;
  };
  const list = (ps, and, sep) =>
    ps.length === 1 ? ps[0] : ps.slice(0, -1).join(sep || ', ') + and + ps[ps.length - 1];
  // ja (say.after): the changes come as their own sentence after the order ("ケバブは たまねぎ ぬきで おねがいします。")
  const tail = g => {
    const a = R.say.after;
    if (!a || !main) return '';
    const ms = [];
    for (const t of ['no', 'ex', 'sd']) mods[t].forEach(k => ms.push(restoMod(s.sh, k)[(g ? 'g' : '') + t]));
    if (!ms.length) return '';
    return (
      ' ' +
      (g ? a[2] : a[0]).replace('{m}', g ? main.d.gn || main.d.g : main.d.o) +
      ms.join(g ? R.say.gmand || R.say.gand : R.say.mand || R.say.and) +
      (g ? a[3] : a[1])
    );
  };
  const op = R.say.open[Math.floor(Math.random() * R.say.open.length)];
  return {
    o: {
      t:
        op[0] +
        list(
          pick.map(x => say(x, false)),
          R.say.and,
          R.say.sep
        ) +
        op[1] +
        tail(false),
      en:
        op[2] +
        list(
          pick.map(x => say(x, true)),
          R.say.gand
        ) +
        op[3] +
        tail(true),
      mods
    },
    lines: pick.map(x => ({ c: x.c, q: 1, col: null, size: null, alts: [] }))
  };
}
const restoN = o => o.mods.no.length + o.mods.ex.length + o.mods.sd.length;
// the note card's choices: for WITHOUT and EXTRA the changes this order needs plus others from the menu's mains (8),
// for ON THE SIDE the sauces; always in the language file's order
function restoStart(s, od) {
  const R = s.sh.resto,
    need = od.o.mods.no.concat(od.o.mods.ex),
    pool = [...new Set(s.rshelf.filter(x => x.k === 'main').flatMap(x => x.d.mods || []))].filter(k =>
      restoMod(s.sh, k)
    ),
    more = mix(pool.filter(k => !need.includes(k))).slice(0, Math.max(0, 8 - need.length)),
    keep = new Set(need.concat(more));
  return {
    o: od.o,
    nx: R.mods.filter(m => keep.has(m.k)).map(m => m.k),
    sd: R.mods.filter(m => m.sd).map(m => m.k),
    no: new Set(),
    ex: new Set(),
    sdp: new Set()
  };
}
function restoPanel(s) {
  const r = s.rs,
    tile = k => {
      const m = restoMod(s.sh, k),
        c = wcard(m.w),
        lab = shelfLab(c || {}),
        name = esc(core((c || {}).es || m.w));
      return `<button type="button" class="fxb${lab ? '' : ' nolab'}" data-v="${esc(k)}" aria-pressed="false" aria-label="${lab ? name : 'Unlabelled picture'}"><span class="fxe" aria-hidden="true">${m.dot ? `<i class="rdot" style="--d:${m.dot}"></i>` : restoArt(m.k) || m.e}</span>${lab ? `<span class="fxn" lang="${LANG.code}">${name}</span>` : ''}</button>`;
    },
    row = (k, lab, keys) =>
      `<div class="fxr" role="group" aria-label="${lab}"><span class="fxl">${lab}</span><span class="fxo" data-rs="${k}">${keys.map(tile).join('')}</span></div>`;
  return `<div class="mkfix rsnote">${row('no', 'Without', r.nx)}${row('ex', 'Extra', r.nx)}${row('sdp', 'On the side', r.sd)}</div>`;
}
function restoBind(s) {
  const el = $('#stage .rsnote');
  if (!el) return;
  el.onclick = e => {
    const b = e.target.closest('.fxb');
    if (!b || !s.open) return;
    const k = b.closest('[data-rs]').dataset.rs,
      v = b.dataset.v,
      set = s.rs[k];
    if (set.has(v)) set.delete(v);
    else {
      set.add(v);
      // a change is one thing: without and extra of the same thing can't both be on
      if (k === 'no') s.rs.ex.delete(v);
      if (k === 'ex') s.rs.no.delete(v);
    }
    el.querySelectorAll('[data-rs]').forEach(g =>
      g
        .querySelectorAll('.fxb')
        .forEach(x => x.setAttribute('aria-pressed', s.rs[g.dataset.rs].has(x.dataset.v)))
    );
    mkServeUp();
  };
}
// serving: the changes must match too; each asked-for change counts toward its word
function restoCheck(s, timeout) {
  const r = s.rs,
    m = r.o.mods,
    same = (set, arr) => set.size === arr.length && arr.every(k => set.has(k)),
    ok = same(r.no, m.no) && same(r.ex, m.ex) && same(r.sdp, m.sd);
  const asked = [];
  for (const [t, set] of [
    ['no', r.no],
    ['ex', r.ex],
    ['sd', r.sdp]
  ])
    m[t].forEach(k => {
      const mm = restoMod(s.sh, k),
        c = wcard(mm.w);
      if (c) record(c, !timeout && set.has(k));
      asked.push(mm[t]);
    });
  const chips = [];
  for (const [t, set] of [
    ['no', r.no],
    ['ex', r.ex],
    ['sd', r.sdp]
  ]) {
    m[t].forEach(k =>
      chips.push(set.has(k) ? { k: 'ok', a: restoMod(s.sh, k)[t] } : { k: 'miss', b: restoMod(s.sh, k)[t] })
    );
    set.forEach(k => m[t].includes(k) || chips.push({ k: 'extra', a: restoMod(s.sh, k)[t] }));
  }
  return { ok, chips };
}

// ---------- the restaurant in the list of shop types (games/market-types.js) ----------
shopType('resto', {
  is: restoOn,
  sort: 1,
  intro: () =>
    'Customers order a meal (a main, a side, a dessert, a drink) and sometimes change it: put the dishes on the counter and mark without, extra or on the side.',
  options: ['order'],
  items: restoCards,
  // the shift's menu: 4 dishes per course
  setUp: s => {
    s.rshelf = restoShelf(s.sh);
    s.shelf = s.rshelf.map(x => x.c);
  },
  order: restoOrder,
  begin: (s, od) => {
    s.rs = restoStart(s, od);
    return { secs: 8 * restoN(od.o) };
  },
  small: true,
  pic: (s, c) => restoPic(c),
  panel: restoPanel,
  bind: restoBind,
  picked: s => !!s.rs && s.rs.no.size + s.rs.ex.size + s.rs.sdp.size > 0,
  check: restoCheck
});
