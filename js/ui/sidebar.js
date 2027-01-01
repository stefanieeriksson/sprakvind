// ui/sidebar.js: The overview beside the game: one row per family, "All / In play".

// "All · In play": the overview can show only the packs the current activity can draw words from
let curShift = null,
  miniSig = '';
// the status chips above the list (this visit only): Need / Emerging / Getting there / Solid, OR-ed together
const miniSt = new Set();
// a word's pack and, for the small words, its group ("dptm:often")
function addPack(c, out) {
  if (!c || !c.o) return;
  out.add(c.o);
  if (c.grp) out.add(c.o + ':' + c.grp);
}
function wordGroups(obj, out) {
  const walk = v => {
    if (typeof v === 'string') {
      addPack(wcard(v), out);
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
  const add = c => addPack(c, out),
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
  if (mode === 'trn' || mode === 'prs') {
    const pk = sntPicked(); // Trains and Pairs use the Library pick, or every unlocked pack without one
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
// a DNA pack opens to its groups by the button on its left: closed at first, then as it was left (S.mDna; her
// choice, 20 Dec 2026)
function miniExp(id) {
  const b = () => document.querySelector(`#mini [data-exp="${id}"]`);
  if (id === 'dna')
    S.dnaShut = S.dnaShut ? 0 : 1; // the whole DNA part: open at first, then as it was left
  else S.mDna = Object.assign({}, S.mDna, { [id]: S.mDna && S.mDna[id] ? 0 : 1 });
  save();
  paintMini();
  b().focus();
}
// a folder of the view: closed at first, except the one with the pack picked last; then as it was left (S.mFold)
function miniFold(k) {
  const b = () => document.querySelector(`#mini [data-fold="${k}"]`),
    was = b().getAttribute('aria-expanded') === 'true';
  S.mFold = Object.assign({}, S.mFold, { [k]: was ? 0 : 1 });
  save();
  paintMini();
  b().focus();
}
// the order inside the folders: ↓ ↑ ① ② (core/sets.js)
function miniSort(s) {
  S.mSort = s;
  save();
  paintMini();
  const b = document.querySelector(`#mini [data-sort="${s}"]`);
  if (b) b.focus();
}
// View by: life area, kind of word, level (core/sets.js); the Garden follows
function miniView(v) {
  S.mView = v;
  save();
  paintMini();
  if (mode === 'col' && !inProg) colStart();
  const b = document.querySelector(`#mini [data-view="${v}"]`);
  if (b) b.focus();
}
function syncMini() {
  if (miniKey(inPlay()) !== miniSig) paintMini();
}
// View by on top, then the folders: DNA first, the same in every view (her design, 20 Dec 2026), then the word packs
// in the folders of the view. Items: ['view'], ['dna', n], ['pack', f], ['fold', folder, key, open]. With a filter on (a
// status chip or In play) every word-pack folder is open, so nothing that matches is hidden.
function miniItems(fs, pids) {
  const d = FAM.filter(f => f.dna && fs.some(x => x.id === f.id)),
    rest = fs.filter(f => !f.dna),
    out = fs.length ? [['view']] : [];
  if (d.length) out.push(['dna', d.length], ...(S.dnaShut ? [] : d.map(f => ['pack', f])));
  const v = packView(),
    all = miniSt.size > 0 || !!window.__mini;
  for (const g of packFolders(packSorted(rest), v)) {
    const k = v + ':' + g.key,
      open =
        all || (S.mFold && k in S.mFold ? !!S.mFold[k] : g.fs.some(f => pids.some(x => tPack(x) === f.id)));
    out.push(['fold', g, k, open], ...(open ? g.fs.map(f => ['pack', f]) : []));
  }
  return out;
}
// what this activity uses but isn't open yet: grey, with the progress its words already have; a click says what opens it
const MLOCK =
  '<svg class="mlk" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 9V6.500a4 4 0 0 1 8 0V9" fill="none" stroke="currentColor" stroke-width="2"/><rect x="4" y="9" width="12" height="8.500" rx="2" fill="currentColor"/></svg>';
const lockRow = (id, name, cs, ic) =>
  `<li><button type="button" class="mrow mlocked${ic ? '' : ' mpart'}" data-lock="${id}" aria-label="${esc(name)}: not opened yet">${ic || ''}<span class="mn"><b>${esc(name)}</b><small>${pl(cs.length, 'word')}</small></span><span class="mbar" aria-hidden="true"><i class="lk" style="width:${((100 * cs.filter(c => wordLv(c) !== 'need').length) / (cs.length || 1)).toFixed(1)}%"></i></span>${MLOCK}</button></li>`;
// the groups inside a pack (ps: the ones to show), each with its own level
const partRows = (f, pids, ps) =>
  `<ul class="mparts">${ps
    .map(x => {
      const id = f.id + ':' + x.id,
        cs = C.filter(inT([id])),
        st = status(id),
        cnt = { need: 0, shaky: 0, getting: 0, solid: 0 },
        on = pids.includes(id);
      if (!packOpen(id)) return lockRow(id, x.en, cs);
      cs.forEach(c => cnt[wordLv(c)]++);
      const bar = ['solid', 'getting', 'shaky', 'need']
        .map(l =>
          cnt[l] ? `<i class="${l}" style="width:${((100 * cnt[l]) / cs.length).toFixed(1)}%"></i>` : ''
        )
        .join('');
      return `<li><button class="mrow mpart${on ? ' sel' : ''}" data-f="${id}" aria-pressed="${on}"><span class="mn"><b>${esc(x.en)}</b><small>${cs.length} words${x.why ? ' · ' + esc(x.why) : ''}</small></span><span class="mbar" aria-hidden="true">${bar}</span><span class="mst ${st}">${STN[st]}</span></button></li>`;
    })
    .join('')}</ul>`;
// the overview beside the game: one row per family, a bar of its stages and how many are to review (toReview)
function paintMini() {
  const el = $('#mini');
  if (!el) return;
  if (window.palSync) window.palSync(); // the Colour lab (ui/palette.js, loaded later)

  const pk = pickActive(),
    pids = tIds(pk ? pickCfg.cfg.t : sharedT());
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
    if (mp) mp.hidden = pk || mode === 'col';
    if (mk) {
      mk.hidden = false;
      mk.querySelectorAll('[data-pm]').forEach(b =>
        b.setAttribute('aria-pressed', (b.dataset.pm === 'many') === pickMany('cards'))
      );
    }
  }
  el.classList.add('picking');
  const cr = S.colv === 'creatures',
    K = cr ? 'creatures' : 'garden';
  $('#minih').textContent = 'Library'; // the left panel (her name for it, Dec 2026)
  $('#minih').lang = 'en';
  $('#minis').textContent = pk
    ? pickMany(mode)
      ? 'Pick what to play: click as many packs as you like.'
      : 'Pick what to play: click a pack.'
    : mode === 'col'
      ? 'Click a pack to see only its plants. It is also your pick for the Study Hall, the Casino and the Arcade.'
      : ['mkt', 'pet', 'wit'].includes(mode)
        ? 'The packs this activity uses. Your pick is for the Study Hall, the Casino and the Arcade.'
        : mode === 'thr'
          ? 'Pick packs or groups to play with those. Nothing picked: all of them.'
          : 'Your pick for the Study Hall, the Casino and the Arcade: click a pack.';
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
  const shown = fams.filter(f => !miniSt.size || miniSt.has(status(f.id))),
    inUse = window.__mini,
    locked = inUse && !miniSt.size ? FAM.filter(f => inUse.has(f.id) && !packOpen(f.id)) : [];
  el.innerHTML =
    (typeof unlockRowHTML === 'function' ? unlockRowHTML(true) : '') +
    (shown.length ? '' : '<li class="mnone">No packs match. Pick another status or show all.</li>') +
    miniItems(shown, pids)
      .map(([kind, f, k, open]) => {
        if (kind === 'dna')
          return `<li><button type="button" class="mexp mfold" data-exp="dna" aria-expanded="${!S.dnaShut}">DNA <small>${f}</small></button></li>`;
        if (kind === 'view')
          return `<li class="mvwrow"><span class="mvw" role="group" aria-label="Show the word packs by">${PACK_VIEWS.map(([v, n]) => `<button type="button" data-view="${v}" aria-pressed="${v === packView()}">${n}</button>`).join('')}</span><span class="msrt" role="group" aria-label="Sort the word packs">${PACK_SORTS.map(([s, t, n]) => `<button type="button" data-sort="${s}" aria-pressed="${s === packSort()}" aria-label="${n}" title="${n}">${t}</button>`).join('')}</span></li>`;
        if (kind === 'fold')
          return miniSt.size || window.__mini
            ? `<li class="mhd mfh">${esc(f.name)} <small>${f.fs.length}</small></li>`
            : `<li><button type="button" class="mexp mfold" data-fold="${k}" aria-expanded="${open}">${esc(f.name)} <small>${f.fs.length}</small></button></li>`;
        // the bar and the level are the whole pack's, groups that aren't open yet included (her rule, 17 Dec 2026)
        const cs = openIn([f.id]),
          all = C.filter(inT([f.id])),
          n = all.length,
          cnt = { need: 0, shaky: 0, getting: 0, solid: 0 };
        all.forEach(c => cnt[wordLv(c)]++);
        const du = cs.filter(toReview).length,
          st = status(f.id);
        const sel = pids.includes(f.id),
          some = !sel && pids.some(x => tPack(x) === f.id),
          ps = f.parts.filter(x => packOpen(f.id + ':' + x.id) || (inUse && inUse.has(f.id + ':' + x.id))),
          own = ps.filter(x => packOpen(f.id + ':' + x.id)),
          op = ps.length && !!(S.mDna && S.mDna[f.id]),
          tog = ps.length
            ? `<button type="button" class="mtog" data-exp="${f.id}" aria-expanded="${!!op}" aria-label="${op ? 'Hide' : 'Show'} the groups of ${esc(f.en)}" title="${op ? 'Hide' : 'Show'} the groups"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5"/></svg></button>`
            : '';
        return (
          `<li${f.dna ? ' class="mhas"' : ''}>${tog}<button class="mrow${sel ? ' sel' : some ? ' some' : ''}" data-f="${f.id}" aria-pressed="${sel}" aria-label="${esc(f.en)}: ${STN[st]}, ${cnt.solid} of ${n} ${STAGE[K].solid.toLowerCase()}, ${du ? `${du} to review. ` : ''}${pk ? 'Pick it for this set' : 'Pick it for the Study Hall, the Casino and the Arcade'}"><span class="mic" style="--h:${f.hue}">${rico(f.ic)}</span><span class="mn"><b>${esc(f.en)}${lvB(f.lv)}</b><small>${cs.length < n ? `${cs.length} of ${n} words open` : `${n} words`}${f.parts.length ? ` · ${own.filter(x => status(f.id + ':' + x.id) === 'solid').length} of ${f.parts.length} groups solid` : ''}${du ? ` · ${du} to review` : ''}</small></span>` +
          `<span class="mbar" aria-hidden="true">${['solid', 'getting', 'shaky', 'need'].map(l => (cnt[l] ? `<i class="${l}" style="width:${((100 * cnt[l]) / n).toFixed(1)}%"></i>` : '')).join('')}</span><span class="mst ${st}">${STN[st]}</span></button>${op ? partRows(f, pids, ps) : ''}</li>`
        );
      })
      .join('') +
    (locked.length
      ? '<li class="mhd">Not opened yet</li>' +
        locked
          .map(f =>
            lockRow(
              f.id,
              f.en,
              C.filter(c => c.o === f.id),
              `<span class="mic" style="--h:${f.hue}">${rico(f.ic)}</span>`
            )
          )
          .join('')
      : '');
}
document.addEventListener('click', e => {
  const b = e.target.closest('#minileg [data-ms]');
  if (!b) return;
  const l = b.dataset.ms;
  if (l === 'all') miniSt.clear();
  else if (miniSt.has(l)) miniSt.delete(l);
  else miniSt.add(l);
  paintMini();
  if (mode === 'col' && !inProg) colStart(); // the chips steer the garden too
});
