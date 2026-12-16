// ui/sidebar.js: The overview beside the game: one row per family, "All / In play".

// "All · In play": the overview can show only the packs the current activity can draw words from
let curShift = null,
  miniSig = '';
// the status chips above the list (this visit only): Need / Shaky / Getting there / Solid, OR-ed together
const miniSt = new Set();
function wordGroups(obj, out) {
  const walk = v => {
    if (typeof v === 'string') {
      const c = wcard(v);
      if (c) out.add(c.o);
    } else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(obj);
  return out;
}
// the packs a shop scores: the same words market.js / market-services.js record() after each customer
function shopGroups(sh, out) {
  if (!sh) return out;
  if (sh.id === 'mix') {
    SHOPS.filter(x => x.f).forEach(x => shopGroups(x, out));
    return out;
  }
  const add = c => {
      if (c && c.o) out.add(c.o);
    },
    num = q => {
      if (+q >= 2 && LANG.script !== 'kana') add(C.find(c => c.o === 'num' && c.en === String(+q)));
    };
  (sh.groups || []).forEach(g => out.add(g));
  if (sh.resto) restoCards(sh).forEach(add); // the restaurant's menu
  if (sh.kind === 'items' || !sh.kind) {
    for (const o of shopOrders(sh.id)) {
      const its = o.items || [],
        cs = its.map(it => itemOf(it.w));
      if (!its.length || !cs.every(Boolean)) continue;
      its.forEach((it, i) => {
        add(cs[i]);
        if ((+it.q || 1) > 1) num(it.q);
        if (it.col && COLS[it.col]) add(C.find(c => c.o === 'col' && c.es === COLS[it.col].w));
        if (it.size === 'big' || it.size === 'small') add(sizeCard(it.size));
      });
      (o.words || []).forEach(w => add(wcard(w)));
    }
    return out;
  }
  const xm = tkOn(sh, 'more'),
    os = (sh.orders || [])
      .filter(o => o && o.t && o.f && !formBad(sh.kind, o.f, sh))
      .concat(xm ? (sh.more || []).filter(o => o && o.t && o.f && !formBad(sh.kind, o.f, sh, 1)) : []);
  for (const o of os) {
    (o.words || []).forEach(w => add(wcard(w)));
    ['h', 'ppl', 'n'].forEach(k => {
      if (k in o.f) num(o.f[k]);
    });
    if (o.f.dest != null) {
      const cw = ((sh.countries || []).find(c => c.v === String(o.f.dest)) || {}).w;
      if (cw) add(wcard(cw));
    }
  }
  return out;
}
// the choice that decides the words: the set-up screen while it is open, else the round being played (or just ended), else the last one started
const liveCfg = m =>
  setCfg && setCfg.m === m && !inProg && stageEl && stageEl.querySelector('.setup') ? setCfg.cfg : null;
// All · In play: Market, Pet and Witness open on "In play" (the packs they use; her call, 13 Dec 2026), the others on
// "All". A choice made on one screen is kept for that screen (S.miniPlayM by activity).
const MINI_PLAY = ['mkt', 'pet', 'wit'];
const miniPlayOf = () =>
  (S.miniPlayM && S.miniPlayM[mode]) || (MINI_PLAY.includes(mode) ? 'play' : S.miniPlay || 'all');
function inPlay() {
  if (mode === 'col') return 'off';
  if (mode === 'trn') {
    const pk = sntPicked(); // Trains uses the Library pick, or every unlocked pack without one
    return pk.length ? new Set(pk.map(tPack)) : null;
  }
  const out = new Set();
  if (['cards', 'bet', 'run'].includes(mode)) {
    if (curShift && curShift.m === mode) return curShift.g;
    const t = pickCfg && pickCfg.m === mode ? pickCfg.cfg.t : setupOf(mode).t;
    if (!t || t === '*') return null;
    tIds(t).forEach(x => out.add(tPack(x)));
    return out;
  }
  const lc = liveCfg(mode);
  if (mode === 'mkt') {
    const id = lc ? lc.t : sv && sv.sh ? sv.sh.id : setupOf('mkt').t,
      sh = SHOPS.find(x => x.id === id);
    return shopGroups(sh, out);
  }
  if (mode === 'wit') {
    const lv = lc ? lc.t : wv && wv.lv ? wv.lv : setupOf('wit').t,
      cs = (PACK.witness || {}).cases || [],
      at = cs.filter(c => wlvl(c) === lv);
    wordGroups(
      (at.length ? at : cs).map(c => c.wa),
      out
    );
    return out;
  }
  if (mode === 'pet') {
    const P = PACK.pet;
    if (!P) return out;
    const L = lc ? +lc.t || 1 : pv && pv.lv ? pv.lv : petLvFit(setupOf('pet').t, petState()),
      ks = petPool(L);
    ks.forEach(k => {
      const v = P.verbs[k];
      if (v) wordGroups([v.w], out);
    });
    wordGroups(
      P.lines.filter(l => ks.includes(l.n)).map(l => l.w),
      out
    );
    (P.did || []).forEach(d => {
      wordGroups(d.w, out);
      const v = P.verbs[d.n];
      if (v) wordGroups([v.w], out);
    });
    return out;
  }
  return null;
}
const miniKey = ip =>
  mode +
  '|' +
  (mode === 'mkt' ? hideOf('mkt', 'more') : '') +
  '|' +
  miniPlayOf() +
  '|' +
  (ip === 'off' ? 'off' : ip ? [...ip].sort().join(',') : 'all') +
  '|' +
  (pickActive() ? 'pick:' + pickCfg.cfg.t + (pickMany(mode) ? '+m' : '') : '');
// the DNA packs opened or closed by hand (this visit); without that, a pack is open when some of its groups are picked
const miniOpen = {};
function miniExp(id) {
  const b = () => document.querySelector(`#mini [data-exp="${id}"]`);
  if (id === 'dna') {
    S.dnaShut = S.dnaShut ? 0 : 1; // the whole DNA part: open at first, then as it was left
    save();
  } else miniOpen[id] = b().getAttribute('aria-expanded') !== 'true';
  paintMini();
  b().focus();
}
function syncMini() {
  if (miniKey(inPlay()) !== miniSig) paintMini();
}
// the DNA packs first, under their own heading, in the order of the language file: [pack] or [null, heading]
function dnaFirst(fs) {
  const d = FAM.filter(f => f.dna && fs.some(x => x.id === f.id)),
    rest = fs.filter(f => !f.dna),
    row = f => [f];
  if (!d.length) return rest.map(row);
  return [[null, 'DNA']].concat(
    S.dnaShut ? [] : d.map(row),
    rest.length ? [[null, 'Word packs']] : [],
    rest.map(row)
  );
}
// the groups inside a pack, each with its own level
const partRows = (f, gp, pids) =>
  `<ul class="mparts">${f.parts
    .map(x => {
      const id = f.id + ':' + x.id,
        cs = C.filter(inT([id])),
        st = status(id),
        cnt = { need: 0, shaky: 0, getting: 0, solid: 0 },
        on = gp && pids.includes(id);
      cs.forEach(c => cnt[wordLv(c)]++);
      const bar = ['solid', 'getting', 'shaky', 'need']
        .map(l =>
          cnt[l] ? `<i class="${l}" style="width:${((100 * cnt[l]) / cs.length).toFixed(1)}%"></i>` : ''
        )
        .join('');
      return `<li><button class="mrow mpart${on ? ' sel' : ''}" data-f="${id}"${gp ? ` aria-pressed="${on}"` : ''}><span class="mn"><b>${esc(x.en)}</b><small>${cs.length} words${x.why ? ' · ' + esc(x.why) : ''}</small></span><span class="mbar" aria-hidden="true">${bar}</span><span class="mst ${st}">${STN[st]}</span></button></li>`;
    })
    .join('')}</ul>`;
// the overview beside the game: one row per family, a bar of its stages and how many are to review (toReview)
function paintMini() {
  const el = $('#mini');
  if (!el) return;
  if (window.palSync) window.palSync(); // the Colour lab (ui/palette.js, loaded later)

  const pk = pickActive(),
    gp = panelPicks(),
    pids = pk ? tIds(pickCfg.cfg.t) : gp ? tIds(sharedT()) : [];
  {
    const ip = inPlay(),
      on = miniPlayOf() === 'play';
    miniSig = miniKey(ip);
    document.querySelectorAll('.mplay button').forEach(b => {
      b.setAttribute('aria-pressed', (b.dataset.mp === 'play') === on);
      b.disabled = ip === 'off';
      b.title =
        ip === 'off'
          ? 'Shows every pack here'
          : b.dataset.mp === 'play'
            ? 'Only the packs this activity uses'
            : 'Every word pack';
    });
    document.querySelector('.mplay').classList.toggle('dis', ip === 'off');
    window.__mini = !pk && on && ip && ip !== 'off' ? ip : null;
  }
  // on a Study Hall / Casino / Run set-up screen the list picks what to play: "One · Many" replaces "All · In play"
  {
    const mp = document.querySelector('.mplay'),
      mk = document.querySelector('.mpick');
    if (mp) mp.hidden = pk;
    if (mk) {
      mk.hidden = !gp;
      mk.querySelectorAll('[data-pm]').forEach(b =>
        b.setAttribute('aria-pressed', (b.dataset.pm === 'many') === pickMany('cards'))
      );
    }
  }
  el.classList.toggle('picking', gp);
  const cr = S.colv === 'creatures',
    K = cr ? 'creatures' : 'garden';
  $('#minih').textContent = 'Library'; // the left panel (her name for it, Dec 2026)
  $('#minih').lang = 'en';
  $('#minis').textContent = pk
    ? pickMany(mode)
      ? 'Pick what to play: click as many packs as you like.'
      : 'Pick what to play: click a pack.'
    : gp
      ? ['mkt', 'pet', 'wit'].includes(mode)
        ? 'The packs this activity uses. Your pick is for the Study Hall, the Casino and the Arcade.'
        : mode === 'thr'
          ? 'Pick DNA packs or groups to play with those. Nothing picked: all of them.'
          : 'Your pick for the Study Hall, the Casino and the Arcade: click a pack.'
      : cr
        ? 'Every word is a creature: egg, hatchling, youngster, fully grown.'
        : 'Every word is a plant: seed, sprout, young plant, in flower.';
  const fams = rank().filter(f => !window.__mini || window.__mini.has(f.id)),
    scnt = { need: 0, shaky: 0, getting: 0, solid: 0 };
  fams.forEach(f => scnt[status(f.id)]++);
  $('#minileg').innerHTML =
    ['need', 'shaky', 'getting', 'solid']
      .map(
        l =>
          `<button type="button" class="mchip ${l}" data-ms="${l}" aria-pressed="${miniSt.has(l)}" title="Show only packs that are ${STN[l]}">${STN[l]} <b>${scnt[l]}</b></button>`
      )
      .join('') +
    (miniSt.size ? '<button type="button" class="mchip mall" data-ms="all">Show all</button>' : '');
  $('#minileg').classList.toggle('on', miniSt.size > 0);
  const shown = fams.filter(f => !miniSt.size || miniSt.has(status(f.id)));
  el.innerHTML =
    (typeof unlockRowHTML === 'function' ? unlockRowHTML(true) : '') +
    (shown.length ? '' : '<li class="mnone">No packs match. Pick another status or show all.</li>') +
    dnaFirst(shown)
      .map(([f, hd]) => {
        if (hd === 'DNA')
          return `<li><button type="button" class="mexp mdna" data-exp="dna" aria-expanded="${!S.dnaShut}">DNA</button></li>`;
        if (hd) return `<li class="mhd">${hd}</li>`;
        const cs = C.filter(c => c.o === f.id),
          n = cs.length,
          cnt = { need: 0, shaky: 0, getting: 0, solid: 0 };
        cs.forEach(c => cnt[wordLv(c)]++);
        const du = cs.filter(toReview).length,
          st = status(f.id);
        const sel = gp && pids.includes(f.id),
          some = gp && !sel && pids.some(x => tPack(x) === f.id),
          ps = f.parts,
          op = ps.length && (f.id in miniOpen ? miniOpen[f.id] : some);
        return (
          `<li><button class="mrow${sel ? ' sel' : some ? ' some' : ''}" data-f="${f.id}"${gp ? ` aria-pressed="${sel}"` : ''} aria-label="${esc(f.en)}: ${STN[st]}, ${cnt.solid} of ${n} ${STAGE[K].solid.toLowerCase()}, ${du ? `${du} to review. ` : ''}${pk ? 'Pick it for this set' : gp ? 'Pick it for the Study Hall, the Casino and the Arcade' : `Open in the ${cr ? 'creature collection' : 'garden'}`}"><span class="mic" style="--h:${f.hue}">${rico(f.ic)}</span><span class="mn"><b>${esc(f.en)}${lvB(f.lv)}</b><small>${n} words${ps.length ? ` · ${ps.filter(x => status(f.id + ':' + x.id) === 'solid').length} of ${ps.length} groups solid` : ''}${du ? ` · ${du} to review` : ''}</small></span>` +
          `<span class="mbar" aria-hidden="true">${['solid', 'getting', 'shaky', 'need'].map(l => (cnt[l] ? `<i class="${l}" style="width:${((100 * cnt[l]) / n).toFixed(1)}%"></i>` : '')).join('')}</span><span class="mst ${st}">${STN[st]}</span></button>${ps.length ? `<button type="button" class="mexp" data-exp="${f.id}" aria-expanded="${!!op}">${op ? 'Hide the groups' : `Show the ${ps.length} groups`}</button>${op ? partRows(f, gp, pids) : ''}` : ''}</li>`
        );
      })
      .join('');
}
document.addEventListener('click', e => {
  const b = e.target.closest('#minileg [data-ms]');
  if (!b) return;
  const l = b.dataset.ms;
  if (l === 'all') miniSt.clear();
  else if (miniSt.has(l)) miniSt.delete(l);
  else miniSt.add(l);
  paintMini();
});
