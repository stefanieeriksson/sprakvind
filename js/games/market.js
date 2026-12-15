// games/market.js: El Mercado: a shift behind the counter. Shops with shelves; orders come from the language file.
// Also tips and the end-of-shift report (with "Practise these now").

// El Mercado: pick a shop to work in, then how many customers
SUI.mkt = cfg => {
  const shop = s => {
    const its = shopItems(s.id),
      f = s.f ? fam(s.f) : null,
      st = f ? status(f.id) : '',
      pk = s.id === 'mix' ? perkOn('adv') : f && perkOn(f.id);
    const meta = f
      ? `<i class="sdot ${st}" aria-hidden="true"></i>${STN[st]} · ${pl(its.length, 'item')}`
      : s.id === 'mix'
        ? 'Everything from all the shops'
        : s.kind === 'book'
          ? 'A booking card: day, time, people'
          : s.kind === 'ticket'
            ? 'Tickets abroad: country, transport, when, how many'
            : `${pl(its.length, 'item')}${s.sz ? ' · sizes and colours' : ''}`;
    const em =
      shopIcons(s) ||
      (s.kind !== 'items'
        ? s.kind === 'book'
          ? '📅 🍽️ ✂️ 🩺'
          : '🎟️ 🌍 🚆 ✈️ ⛴️'
        : its
            .slice(0, 5)
            .map(c => c.e)
            .join(''));
    return `<button class="shopc" data-v="${s.id}" aria-pressed="${s.id === cfg.t}" style="--a1:${s.aw[0]};--a2:${s.aw[1]}" aria-label="${esc(s.es)}, ${esc(s.en)}${f ? ', ' + STN[st] : ''}"><span class="saw" aria-hidden="true"></span><span class="ssg"><b lang="${LANG.code}">${esc(s.es)}</b><small>${esc(s.en)}</small></span><span class="sem" aria-hidden="true">${em}</span><span class="smeta">${meta}${pk ? ' · <em>+10% patience</em>' : ''}</span></button>`;
  };
  // promotions (games/market-progress.js): only the shops you work at, in the order you earn them (all with
  // "Open all markets"); the wait for a promotion may have run out since the last shift
  const promo = mkPromote(),
    pIx = s => (MK_PATH.includes(s.id) ? MK_PATH.indexOf(s.id) : 99),
    mine = SHOPS.filter(s => mkOpen(s.id)).sort((a, b) => (S.mopen ? 0 : pIx(a) - pIx(b))),
    shopsA = mine.filter(s => s.cat !== 'service'),
    // services: the restaurant first, then the fix-it service, then the rest (her order, Dec 2026)
    sIx = s => (['resto', 'fix'].includes(s.id) ? ['resto', 'fix'].indexOf(s.id) : 9),
    servA = phoneServOff() ? [] : mine.filter(s => s.cat === 'service').sort((a, b) => sIx(a) - sIx(b));
  if (!mkOpen(cfg.t)) cfg.t = mkCur();
  const locked = h =>
    h.replace(
      '<button class="shopc" data-v=',
      '<button class="shopc locked" disabled aria-disabled="true" data-x='
    );
  // phones: a saved service isn't offered, so start in the first shop instead
  if (phoneServOff() && (SHOPS.find(x => x.id === cfg.t) || {}).cat === 'service' && shopsA.length)
    cfg.t = shopsA[0].id;
  return {
    html: `<div class="mh"><div><h3 lang="${LANG.code}">${esc(UIX.market)}</h3><p>Work a shift behind the counter. Customers order in ${esc(LANG.name)}; read (or listen), put the right things on the counter and serve before their patience runs out. Happy customers sometimes leave a tip in chips.</p></div><div class="mstall" aria-hidden="true"><span></span></div></div>
 ${promo ? mkBadge(promo) : ''}<h4 id="ma">Where do you work today?</h4><div class="shopwrap" role="group" aria-labelledby="ma" data-k="t">${servA.length ? '<h5>Shops</h5>' : ''}<div class="shopg">${shopsA.map(shop).join('')}</div>${servA.length ? `<h5>Services</h5><div class="shopg">${servA.map(shop).join('')}</div>` : ''}</div>${S.mopen ? '' : mkNextHTML(x => locked(shop(x)))}
 <div class="hctl tgctl" hidden><span class="hl" id="h-mkt-tg">On sale</span><span class="hseg" role="group" aria-labelledby="h-mkt-tg" data-k="tg" id="tgseg"></span></div>${lvCtl(cfg)}<details class="mkadv"><summary>Advanced options</summary>${hideCtl('mkt')}<div class="hctl pkctl" data-hm="mkt"><span class="hl" id="h-mkt-pk">Which items</span><span class="hseg" role="group" aria-labelledby="h-mkt-pk" data-k="pk">${[
   ['rand', 'Random'],
   ['weak', 'Need most practice']
 ]
   .map(
     ([v, t]) =>
       `<button type="button" data-v="${v}" aria-pressed="${(cfg.pk || 'rand') === v}">${t}</button>`
   )
   .join(
     ''
   )}</span><p class="hh">The shop puts out 12 things for the whole shift, always in the same places.</p></div><div class="hctl soctl" data-hm="mkt"><span class="hl" id="h-mkt-so">Shelf order</span><span class="hseg" role="group" aria-labelledby="h-mkt-so" data-k="so">${[
   ['col', 'Columns'],
   ['row', 'Rows']
 ]
   .map(
     ([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${(cfg.so || 'col') === v}">${t}</button>`
   )
   .join(
     ''
   )}</span><p class="hh">Columns: the sorted things fill the shelf top to bottom, one column at a time. Rows: left to right.</p></div>${tkCtl()}${fixCtl()}</details><p class="mkinfo" id="sinfo" hidden></p><div class="gofoot mkgo"><div class="mksz"><h4 id="mb">How many customers?</h4><div class="seg mseg" role="group" aria-labelledby="mb" data-k="n">${[
   [4, 'Extra small']
 ]
   .concat(SIZES)
   .map(
     ([v, l]) =>
       `<button data-v="${v}" aria-pressed="${v === cfg.n}" aria-label="${l}: ${v || '7 to 20'} customers"><b>${v || '?'}</b><span>${l === 'Surprise me' ? 'Surprise' : l === 'Extra small' ? 'XS' : l}</span></button>`
   )
   .join('')}</div></div>
 <button class="pri go" id="sgo"></button></div>`,
    bind: () => mkBindNext($('#stage')),
    upd: cfg => {
      const s = SHOPS.find(x => x.id === cfg.t) || SHOPS[0];
      const tk = $('#stage .tkctl');
      if (tk) tk.hidden = s.kind !== 'ticket';
      const pk = $('#stage .pkctl');
      if (pk) pk.hidden = !goodsShop(s);
      // a two-pack shop (toys & sports): its halves, or both
      const tgc = $('#stage .tgctl');
      if (tgc) {
        tgc.hidden = !s.groups;
        if (s.groups)
          $('#tgseg').innerHTML = s.groups
            .map(id => [id, (fam(id) || {}).en || id])
            .concat([['both', 'Both']])
            .map(
              ([v, t]) =>
                `<button type="button" data-v="${v}" aria-pressed="${(s.groups.includes(cfg.tg) ? cfg.tg : 'both') === v}">${esc(t)}</button>`
            )
            .join('');
      }
      // customer levels (games/market-harder.js): the ticket office only offers the levels it has content for
      const lvc = $('#stage .lvctl');
      if (lvc) {
        lvc.hidden = !lvShop(s);
        const tip = `No such tickets in ${LANG.name} yet.`;
        [
          ['ch', 'chatty'],
          ['dc', 'decoy']
        ].forEach(([k, lv]) => {
          const ok = s.kind !== 'ticket' || tkLvHas(s, lv);
          lvc.querySelectorAll(`[data-k="${k}"] button`).forEach(b => {
            b.disabled = !ok;
            b.title = ok ? '' : tip;
            if (!ok) b.setAttribute('aria-pressed', String(b.dataset.v === 'off'));
          });
        });
      }
      const fxc = $('#stage .fxctl');
      if (fxc) fxc.hidden = !s.fix;
      const so = $('#stage .soctl');
      if (so) so.hidden = !(goodsShop(s) || s.id === 'mix' || s.resto);
      $('#sgo').textContent = cfg.n ? `Open ${s.es} · ${cfg.n} customers` : `Open ${s.es}`;
      $('#sinfo').innerHTML =
        (s.kind === 'book'
          ? 'Customers book a table, a haircut or a doctor’s appointment: fill in the day, the time and how many people.'
          : s.kind === 'ticket'
            ? 'Travellers ask for tickets abroad: pick the country (by its flag), how they travel, one-way or return, when and how many.'
            : s.id === 'farmacia'
              ? 'Customers say what’s wrong; you pick what helps from the shelf.'
              : s.resto
                ? 'Customers order a meal (a main, a side, a dessert, a drink) and sometimes change it: pick the dishes and mark without, extra or on the side.'
                : s.fix
                  ? `Customers say what’s broken and where: pick the room, the thing and the tools that fix it${hideOf('mkt', 'when') === 'on' ? ', and when to come' : ''}.`
                  : `Customers want 1 to 3 things: numbers${s.sz ? ', sizes' : ''} and colours included.`) +
        (cfg.n ? '' : ' 7 to 20 customers.') +
        (s.kind === 'items' && hideOf('mkt', 'labels') === 'auto'
          ? ' Shelf labels show until you know a word well.'
          : '');
    }
  };
};

// the ticket office's two options, shown when the ticket office is picked; greyed out for languages without that content
function tkCtl() {
  const sh = SHOPS.find(s => s.kind === 'ticket');
  if (!sh) return '';
  const tip = `Not ready for ${LANG.name} yet: only Spanish and German have these orders so far.`;
  const seg = (k, lab, has) =>
    `<span class="hl" id="h-mkt-${k}">${lab}</span><span class="hseg" role="group" aria-labelledby="h-mkt-${k}" data-hk="${k}"${has ? '' : ` title="${esc(tip)}"`}>${[
      ['off', 'Off'],
      ['on', 'On']
    ]
      .map(
        ([v, t]) =>
          `<button type="button" data-hv="${v}" aria-pressed="${has ? hideOf('mkt', k) === v : v === 'off'}"${has ? '' : ` disabled title="${esc(tip)}"`}>${t}</button>`
      )
      .join('')}</span>`;
  return `<div class="hctl tkctl" data-hm="mkt" hidden>${seg('more', 'More options', tkMore(sh))}<p class="hh">More options: travellers may also ask for extras (a bike, a window seat, first class…) and a meal; fill those in too, and leave them empty when nobody asks.</p></div>`;
}

// ---------- El Mercado: a shift behind the counter ----------
// A customer orders in Spanish (numbers, colours that agree, and 1-3 things). He puts them on the counter and serves
// before their patience runs out. Every noun, number and colour in the order counts toward its word.
// A shop with "groups" (two packs: the toys & sports shop) sells both, or one half (tg: a pack id; words marked
// "both" show in either half).
const shopItems = (id, tg) => {
  if (id === 'mix')
    return C.filter(c => c.s && SHOPS.some(s => s.f === c.o || (s.groups || []).includes(c.o)));
  const sh = SHOPS.find(s => s.id === id);
  if (sh && sh.kind !== 'items') return [];
  if (sh && sh.resto) return restoCards(sh); // the restaurant's menu (games/market-resto.js)
  // (the fix-it service's tools are drawn: fix.e gives a picture to words with no emoji, like the drill)
  if (sh && sh.shelf)
    return uniq(sh.shelf.map(w => itemOf(w)).filter(c => c && (c.e || (sh.fix && (sh.fix.e || {})[c.es]))));
  if (sh && sh.groups) {
    const half = sh.groups.includes(tg) ? tg : null;
    return C.filter(c => c.s && sh.groups.includes(c.o) && (!half || c.o === half || c.both));
  }
  return C.filter(c => c.s && c.o === id);
};
// sizes (furniture): the language file names its words for big and small under "sizes"
const sizeCard = k => {
  const w = SIZEW[k];
  return (
    (w && C.find(c => c.es === w)) ||
    C.find(c => c.t === 'a' && c.en === (k === 'big' ? 'big' : 'small')) ||
    null
  );
};
const szName = k => {
  const c = sizeCard(k);
  return c ? core(String(c.es).replace(/\/as?$/, '')) : k;
};
const EN_N = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'];
const enCore = c => c.en.replace(/ \(.*\)$/, '');
const colName = k => {
  const o = COLS[k];
  return o ? core(String(o.w).replace(/\/a$/, '')) : k;
};
const lineShort = l =>
  `${l.q} × ${core(l.c.es)}${l.size ? ' (' + szName(l.size) + ')' : ''}${l.col ? ' (' + colName(l.col) + ')' : ''}`;
// orders are written in the language file (so the grammar is right in every language); the game picks one that fits:
// 1 thing for the first customers, up to 3 later, one more for a grumpy one, and words you're weaker on first
const shopOrders = id =>
  id === 'mix'
    ? SHOPS.filter(s => s.f).flatMap(s => s.orders || [])
    : (SHOPS.find(s => s.id === id) || {}).orders || [];
const itemOf = w => C.find(c => c.t === 'n' && c.es === w);
// goods shops: a shop with a shelf grid that isn't a service and isn't the mixed market
// phones show the goods shops and the mixed market; the services (pharmacy, booking desk, tickets) need test mode there
const phoneServOff = () => typeof PHONE !== 'undefined' && PHONE.matches && !S.petTest;
const goodsShop = sh => !!sh && sh.kind === 'items' && sh.cat !== 'service' && sh.id !== 'mix';

/* SHELF_ORDER: where things sit on a goods shop's shelf, so players find them in the same spot every time.
   Keyed by the item's emoji (language-independent; the variation selector U+FE0F is ignored). Within a shop:
   - cafe:    drinks → food (bread, eggs, savoury dishes) → sweets
   - fruta:   fruits, then vegetables; each by colour: red → orange → yellow → green → purple/brown
   - ropa:    tops (incl. dresses and swimwear) → bottoms → socks and shoes → accessories
   - ani:     pets → farm animals (the pet & farm shop)
   - toys:    toys (games, then things that move) → the ones in both halves → sports (balls, rackets, gear, the trophy)
   - wild:    big animals → woods and small animals → creepy-crawlies → birds → sea animals (the exotic shop)
   - casa:    kitchen → bathroom → cleaning → sewing → the rest
   - ciudad:  by type: reading (books, papers, maps) → writing and cutting → carrying and filing
   - muebles: by room: living room → bedroom
   - oficina: writing → paper → tools → tech
   - fix:     not here: the fix-it service's shelf keeps its shelf list's order (tools first; shelfSort)
   Emoji not listed sort last, by emoji, so the order is always the same. New shop items: add their emoji here.
   The mixed market keeps changing its shelf per customer, sorted by source shop (MIX_ORDER), then by that shop's order. */
const SHELF_ORDER = {
  cafe: '☕ 🍵 🫖 🥛 🧃 💧 🍞 🥖 🥯 🥐 🥪 🧈 🥚 🍳 🥓 🧀 🥗 🍲 🍜 🍝 🍚 🍛 🍙 🍣 🍱 🥩 🍗 🍕 🍔 🌭 🍟 🧂 🥞 🍥 🧁 🍰 🍪 🍩 🍫 🍦 🍨',
  fruta:
    '🍎 🍓 🍒 🍉 🍊 🍑 🥭 🍌 🍋 🍍 🍐 🍈 🥝 🥑 🫒 🍇 🫐 🥥 🌰 🍅 🌶 🥕 🍠 🌽 🥬 🥒 🫑 🥦 🫛 🍆 🧅 🧄 🥔 🫚 🍄 🫘',
  ropa: '👕 👚 👔 🧶 👗 🧥 🩱 👙 🩲 👖 🩳 🧦 👟 👞 👠 🩰 👢 👡 🩴 🧢 🎩 👒 🧣 🧤 🎀 👜 ⌚ 💍 👓 🕶 ☂',
  ani: '🐕 🐈 🐇 🐹 🐁 🐭 🐢 🐦 🦜 🐟 🐠 🐎 🐄 🐂 🐖 🐑 🐐 🐔 🐓 🐤 🦃 🦆 🦙',
  wild: '🦁 🐅 🐯 🐘 🦏 🦛 🦒 🦓 🐫 🦘 🐨 🐼 🐻 🐺 🦊 🦌 🐒 🦔 🐿 🦦 🦇 🐍 🐊 🦖 🦄 🐸 🐌 🐞 🐝 🦋 🕷 🦉 🦢 🦚 🦩 🐧 🦭 🐬 🐋 🦈 🐙 🦀',
  toys: '🧸 🪀 🪁 🎲 🧩 🃏 ♟ 🎯 🪆 🪄 🪅 🥁 🎮 🚀 🚁 🛴 🛷 🛼 🥏 🏀 🏐 🏉 🏓 🏸 🥊 🎿 ⛸ 🏒 🤿 🏹 🏆',
  casa: '🍽 🥃 ☕ 🥛 🍴 🥢 🔪 🥄 🍳 🍲 🫙 🧼 🪥 🧺 🧹 🪣 🧵 🪡 🧷 ⏰ 🔦 💡 📺 ☎ 🌸 📦 🔑',
  ciudad: '📕 📓 📰 🗺 📅 🔖 ✏ 🖊 🖌 🧽 📏 ✂ 📌 🏷 📄 📁 ✉ 🎒 💻 🖼',
  muebles: '🛋 💺 🪑 📚 🖼 🕰 🏺 🪴 🕯 💡 🛏 🪞',
  oficina: '✏ 🖊 🖍 📄 🗒 📓 ✉ 📁 📏 ✂ 🗜 📎 🧮 🔋 💻 ⌨ 🖨'
};
const MIX_ORDER = ['cafe', 'fruta', 'ropa', 'ani', 'wild', 'toys', 'casa', 'ciudad', 'muebles', 'oficina'];
const emo = e => String(e || '').replace(/️/g, '');
const SHELF_RANK = Object.fromEntries(
  Object.entries(SHELF_ORDER).map(([k, v]) => [
    k,
    Object.fromEntries(v.split(' ').map((e, i) => [emo(e), i]))
  ])
);
const shelfRank = (shop, c) => {
  const r = (SHELF_RANK[shop] || {})[emo(c.e)];
  return r === undefined ? 999 : r;
};
const byEmo = (a, b) => (emo(a.e) < emo(b.e) ? -1 : emo(a.e) > emo(b.e) ? 1 : 0);
function shelfSort(shop, cs) {
  // the fix-it service: the order of its shelf list (tools first, then the rest; the tools have no emoji to sort by)
  const fsh = SHOPS.find(x => x.id === shop);
  if (fsh && fsh.fix && Array.isArray(fsh.shelf))
    return cs.slice().sort((a, b) => fsh.shelf.indexOf(a.es) - fsh.shelf.indexOf(b.es));
  if (shop === 'mix') {
    const src = c => {
      const i = MIX_ORDER.indexOf(c.o);
      return i < 0 ? 99 : i;
    };
    return cs.slice().sort((a, b) => src(a) - src(b) || shelfRank(a.o, a) - shelfRank(b.o, b) || byEmo(a, b));
  }
  return cs.slice().sort((a, b) => shelfRank(shop, a) - shelfRank(shop, b) || byEmo(a, b));
}
// the cards an order needs (null if an item is missing in this language)
const ordCards = o => {
  const cs = (o.items || []).map(it => itemOf(it.w));
  return cs.length && cs.every(Boolean) ? cs : null;
};
const weakness = c => box(c.id).b + (due(c) ? 0 : 2); // lower = needs more practice (the same measure as mkOrder)
/* Goods shops: one set of 12 shelf items for the whole shift (all of them if the shop has ≤ 12).
   'rand': many candidate sets (random ones, and ones built from random orders); keep one of the best few by how
   many orders fit, so shifts vary. 'weak': the 12 weakest items, then a few swaps if fewer than 6 orders fit.
   Orders whose items are all on the shelf are the only ones asked (see mkOrder). */
function pickShelf(shop, pk, tg) {
  const items = shopItems(shop, tg);
  if (items.length <= 12) return shelfSort(shop, items);
  const inShop = new Set(items);
  const ords = shopOrders(shop)
    .map(ordCards)
    .filter(Boolean)
    .map(cs => [...new Set(cs)])
    .filter(cs => cs.every(c => inShop.has(c))); // only orders for this half (toys or sports)
  const fits = set => ords.reduce((n, cs) => n + (cs.every(c => set.has(c)) ? 1 : 0), 0);
  const topUp = set => {
    for (const c of mix(items.slice())) {
      if (set.size >= 12) break;
      set.add(c);
    }
    return set;
  };
  let best;
  if (pk === 'weak') {
    const order = mix(items.slice()).sort((a, b) => weakness(a) - weakness(b));
    let set = new Set(order.slice(0, 12));
    for (let k = 0; k < 4 && fits(set) < 6; k++) {
      // swap one of the less weak picks for an item that lets the most orders fit
      const cur = fits(set),
        outs = [...set].sort((a, b) => weakness(b) - weakness(a)).slice(0, 4);
      let swap = null,
        top = cur;
      for (const o of outs)
        for (const c of items) {
          if (set.has(c)) continue;
          const t = new Set(set);
          t.delete(o);
          t.add(c);
          const f = fits(t);
          if (f > top) {
            top = f;
            swap = t;
          }
        }
      if (!swap) break;
      set = swap;
    }
    best = set;
  } else {
    const cands = [];
    for (let k = 0; k < 40; k++) cands.push(new Set(mix(items.slice()).slice(0, 12)));
    for (let k = 0; k < 40; k++) {
      const set = new Set();
      for (const cs of mix(ords.slice()))
        if (set.size + cs.filter(c => !set.has(c)).length <= 12) cs.forEach(c => set.add(c));
      cands.push(topUp(set));
    }
    const ranked = cands.map(set => ({ set, f: fits(set) })).sort((a, b) => b.f - a.f);
    best = ranked[Math.floor(Math.random() * Math.min(5, ranked.length))].set;
  }
  // always at least one order that fits
  if (!fits(best) && ords.length) {
    const cs = ords[Math.floor(Math.random() * ords.length)];
    const keep = [...best].filter(c => !cs.includes(c)).slice(0, 12 - cs.length);
    best = new Set(cs.concat(keep));
  }
  return shelfSort(shop, [...best]);
}
function mkOrder(shop, k, grumpy, used, shelf, things, lv) {
  let all = shopOrders(shop)
    .map(o => ({
      o,
      lines: (o.items || []).map(it => ({
        c: itemOf(it.w),
        q: +it.q || 1,
        col: it.col && COLS[it.col] ? it.col : null,
        size: it.size === 'big' || it.size === 'small' ? it.size : null,
        alts: (it.alt || []).map(w => itemOf(w)).filter(Boolean)
      }))
    }))
    .filter(x => x.lines.length && x.lines.every(l => l.c))
    .filter(x => !shelf || x.lines.every(l => shelf.has(l.c)))
    .filter(x => !things || (things.things.includes(x.o.thing) && things.rooms.includes(x.o.room))); // fix-it: the shift's rooms and things
  let n = k < 2 ? 1 : k < 5 ? 1 + (Math.random() < 0.5) : 1 + Math.floor(Math.random() * 3);
  n = Math.min(3, n + (grumpy ? 1 : 0));
  // goods shops (not services): most orders are generated from the shelf (games/market-orders.js), so every item
  // can be asked for; the hand-written ones still come up, and fill in for languages without a generator
  const sh = SHOPS.find(x => x.id === shop) || {};
  // customer levels (games/market-harder.js): a Chatty / Decoy customer says a hand-written order of that level half
  // the time (always without a generator); otherwise, and for Basic customers, a Basic order
  let gen = sh.cat !== 'service' && genLang();
  if (lvShop(sh)) {
    const own = lv && lv !== 'basic' ? all.filter(x => ordLv(x.o) === lv) : [];
    if (own.length && (!gen || Math.random() < 0.5)) {
      all = own;
      gen = false;
    } else {
      const base = all.filter(x => ordLv(x.o) === 'basic');
      if (base.length || gen) all = base;
    }
  }
  if (gen && (!all.length || Math.random() < GEN_SHARE)) {
    const pool = shelf ? [...shelf] : shopItems(shop);
    for (let i = 0; i < 6; i++) {
      const g = genOrder(pool, n);
      if (g && g.o.t !== used.last) {
        used.add(g.o.t);
        used.last = g.o.t;
        return g;
      }
    }
  }
  if (!all.length) return null;
  const fresh = all.filter(x => !used.has(x.o.t));
  let cs = fresh.filter(x => x.lines.length === n);
  if (!cs.length) cs = fresh.filter(x => Math.abs(x.lines.length - n) === 1);
  if (!cs.length) cs = fresh.length ? fresh : all;
  if (cs.length > 1 && used.last) {
    const nl = cs.filter(x => x.o.t !== used.last); // not the same order twice in a row
    if (nl.length) cs = nl;
  }
  const w = x => x.lines.reduce((a, l) => a + box(l.c.id).b + (due(l.c) ? 0 : 2), 0) / x.lines.length;
  cs = mix(cs.slice()).sort((a, b) => w(a) - w(b));
  const pick = cs[Math.floor(Math.random() * Math.min(4, cs.length))];
  used.add(pick.o.t);
  used.last = pick.o.t;
  return sh.cat === 'service' ? pick : mkVary(pick); // another colour or number (games/market-vary.js)
}
const shelfLab = c => {
  const v = hideOf('mkt', 'labels');
  return v === 'on' ? true : v === 'off' ? false : wordLv(c) === 'need' || wordLv(c) === 'shaky';
};
const patMul = shop => 1 + (shop === 'mix' ? (perkOn('adv') ? 0.1 : 0) : perkOn(shop) ? 0.1 : 0);
// during a shift the shop's own colour (its awning colour) is the colour of the main buttons and the progress bar;
// the text on them is white or near-black, whichever reads at 4.5:1 (the colour is darkened a little if neither does)
function shopCol(sh) {
  const hex = /^#[0-9a-f]{6}$/i.test((sh.aw || [])[0] || '') ? sh.aw[0] : '#660e67';
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lum = h =>
    rgb(h)
      .map(v => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  const cr = (a, b) => {
    const x = lum(a),
      y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  const dark = '#1f1410';
  let c = hex;
  for (let k = 0; k < 12; k++) {
    if (cr(c, '#ffffff') >= 4.5) return { c, t: '#ffffff' };
    if (k === 0 && cr(c, dark) >= 4.5) return { c, t: dark };
    c =
      '#' +
      rgb(c)
        .map(v =>
          Math.round(v * 0.9)
            .toString(16)
            .padStart(2, '0')
        )
        .join('');
  }
  return { c, t: '#ffffff' };
}
// two ways to serve: the goods shops count things on the counter; the services (pharmacy, fix-it, restaurant) have no
// counter and no amounts: tap a thing to pick it, tap again to put it back, and the lit tiles are the answer
const mkPick = s => s.sh.cat === 'service';
let sv = null, // the running Market shift: {sh (shop), q (customers), i, …}
  mkTimer = null;
function mktGo(cfg) {
  let n = cfg.n,
    sn = false;
  if (!n) {
    n = 7 + Math.floor(Math.random() * 14);
    sn = true;
  }
  const sh = SHOPS.find(x => x.id === cfg.t) || SHOPS[0];
  sv = {
    m: 'mkt',
    cfg,
    shop: sh.id,
    sh,
    n,
    i: 0,
    ans: 0,
    right: 0,
    tips: 0,
    sn,
    missW: [],
    open: false,
    key: 'm',
    t: sh.id,
    used: new Set(),
    shelf: goodsShop(sh) ? pickShelf(sh.id, cfg.pk, cfg.tg) : null // the fixed 12 for this shift (goods shops)
  };
  // the restaurant: the shift's menu, 4 dishes per course (games/market-resto.js)
  if (restoOn(sh)) {
    sv.rshelf = restoShelf(sh);
    sv.shelf = sv.rshelf.map(x => x.c);
  }
  // the fix-it service: the shift's 5 rooms (WHERE) and 7 things (WHAT), fixed like a goods shelf (games/market-fix.js)
  if (fixOn(sh)) sv.fxset = fixSet(sh);
  inProg = 'mkt';
  look('market');
  const sc = shopCol(sh);
  stageEl.dataset.shop = sh.id;
  stageEl.style.setProperty('--shopc', sc.c);
  stageEl.style.setProperty('--shopt', sc.t);
  if (sn) toast('Surprise: ' + pl(n, 'customer'));
  if (!mkTimer) mkTimer = setInterval(mkTick, 200);
  mktNext();
}
function mktStop() {
  if (sv) sv.open = false;
}
function mktResume() {
  if (sv) sv.last = null;
}
// customers: people in the garden version; in the creature version, your creatures come to shop (a sleepy one is grumpy)
function customer() {
  if (S.colv === 'creatures') {
    const caught = C.filter(c => S.b[c.id]);
    if (caught.length) {
      const c = caught[Math.floor(Math.random() * caught.length)],
        g = wilt(c);
      return { html: critArt(c, wordLv(c), false, g), who: c.es, grumpy: g };
    }
  }
  return { html: personArt((Math.random() * 1e9) | 0), who: '', grumpy: false };
}
function mktNext() {
  const st = $('#stage'),
    s = sv;
  if (s.i >= s.n) return mktEnd();
  look('market');
  if (s.sh.kind !== 'items') return formNext(customer());
  const cu = customer(),
    lv = lvShop(s.sh) ? lvPick(s.cfg) : 'basic',
    od = restoOn(s.sh)
      ? restoOrder(s)
      : mkOrder(s.shop, s.i, cu.grumpy, s.used, s.shelf ? new Set(s.shelf) : null, s.fxset, lv);
  if (!od) {
    toast('This shop has no orders in this language file');
    return mktEnd();
  }
  const fx = fixOn(s.sh) ? fixStart(s, od.o) : null; // the fix-it service: where, what (when): games/market-fix.js
  const rs = restoOn(s.sh) ? restoStart(s, od) : null; // the restaurant: without / extra / on the side
  const lines = od.lines;
  let txt = od.o.t + (fx && fx.wh ? ' ' + fx.wh.t : ''),
    ten = (od.o.en || '') + (fx && fx.wh ? ' ' + fx.wh.en : ''),
    items = shopItems(s.shop),
    ordEar = hideOf('mkt', 'order') === 'off' && canSpeak();
  let lim = Math.round(
    (26 +
      14 * lines.length +
      6 * lines.filter(l => l.col).length +
      5 * lines.filter(l => l.size).length +
      3 * lines.filter(l => l.q > 1).length +
      (rs ? 8 * restoN(od.o) : 0)) *
      1000 *
      patMul(s.shop)
  );
  let shelf = s.shelf
    ? s.shelf.slice()
    : items.length <= (fx ? 16 : 12)
      ? items.slice()
      : mix(items.filter(c => !lines.some(l => l.c === c)))
          .slice(0, 12 - lines.length)
          .concat(lines.map(l => l.c));
  shelf = s.shelf ? shelf : s.shop === 'mix' || fx ? shelfSort(s.shop, shelf) : mix(shelf);
  // a Chatty / Decoy customer with a Basic order says one more thing (games/market-harder.js), before or after it
  const hx = ordLv(od.o) === 'basic' ? lvExtra(lv, lines, shelf) : null;
  if (hx) {
    txt = hx.after ? txt + ' ' + hx.t : hx.t + ' ' + txt;
    ten = ten ? (hx.after ? ten + ' ' + hx.en : hx.en + ' ' + ten) : ten;
    lim += 5000 * patMul(s.shop);
  }
  Object.assign(s, {
    lines,
    txt,
    ten,
    lim,
    left: lim,
    last: null,
    open: true,
    tray: [],
    cu,
    fo: null,
    fx,
    rs,
    ow: (od.o.words || []).slice(),
    od // the order said (its level: games/market-harder.js)
  });
  const lab = shelfLab;
  st.innerHTML =
    progHTML(s, `${esc(s.sh.es)}${s.sn ? ' · surprise size' : ''}`, 'Customer') +
    `<div class="mkscene" style="--a1:${s.sh.aw[0]};--a2:${s.sh.aw[1]}"><div class="mkaw" aria-hidden="true"></div>` +
    `<div class="mkcust${cu.grumpy ? ' grumpy' : ''}"><div class="mkav" aria-hidden="true"><svg viewBox="0 0 60 70">${cu.html}</svg>${cu.who ? `<small lang="${LANG.code}">${esc(cu.who)}</small>` : ''}</div>` +
    `<div class="mkbub"><div class="mkbq">${ordEar ? `<div class="ordw ear"><p class="mkord" lang="${LANG.code}" id="mkord">${esc(txt)}</p><button type="button" class="earc" data-say="${esc(txt)}" aria-label="Listen to the order again">${SPK}<span><b>Listen to the order</b><small>Play it again (Q)</small></span></button></div>` : `<p class="mkord" lang="${LANG.code}" id="mkord">${esc(txt)}</p>${spk(txt)}${hideOf('mkt', 'order') === 'off' ? '<small class="muted">No voice here, so the order is shown.</small>' : ''}`}<div class="mkpat"><span class="mkpl">${cu.grumpy ? 'Grumpy: wants more today' : 'Patience'}</span><span class="mkbar"><i id="patb"></i></span></div></div><div class="mknx"><span class="pri mknxg" aria-hidden="true">Next customer</span></div></div></div></div>` +
    `<div class="mkwork${fx ? ' fxw' : rs ? '' : mkPick(s) ? ' solo' : ''}">${fx ? '<span class="fxl fxhow" aria-hidden="true">How</span>' : ''}<div class="mkshelf${fx || rs ? ' fx' : ''}" role="group" aria-label="${mkPick(s) ? 'The shelf: tap to pick' : 'The shelf: click to put on the counter'}">${shelf.map(c => `<button class="mki${lab(c) ? '' : ' nolab'}" data-id="${c.id}" aria-pressed="false" aria-label="${lab(c) ? esc(c.es) : 'Unlabelled item'}"><span class="mke" aria-hidden="true">${fx && (s.sh.fix.e || {})[c.es] ? fixPic(s.sh.fix.e[c.es]) : rs ? restoPic(c) : goodsPic(c)}</span>${lab(c) ? `<span class="mkl" lang="${LANG.code}">${esc(core(c.es))}</span>` : ''}</button>`).join('')}${Array.from({ length: mkPick(s) ? 0 : Math.max(0, 12 - shelf.length) }, () => '<span class="mki empty" aria-hidden="true"></span>').join('')}</div>` +
    `<div class="mktray"${mkPick(s) && !fx && !rs ? ' hidden' : ''}>${fx ? fixPanel(s) : ''}${rs ? restoPanel(s) : ''}${mkPick(s) ? '<ul id="tray" hidden></ul>' : '<div class="mkth"><b>On the counter</b><button id="clr" class="mkclr">Clear</button></div><ul id="tray" aria-live="polite"></ul>'}</div></div>`;
  actRow();
  fbSlot(
    res(
      'bad',
      'Not quite · they wanted something else',
      `They asked for <b lang="${LANG.code}">${esc(txt)}</b> <span class="muted">(${esc(ten)})</span><br>You served: ${esc(lines.map(lineShort).join(', '))}`
    ),
    B('serve', 'Serve', 1),
    B('nx', nxLabel(s), 1)
  );
  mkNxUp('serve');
  mkArrange(s);
  st.querySelector('.mkshelf').onclick = e => {
    const b = e.target.closest('.mki[data-id]');
    if (!b || !s.open) return;
    const c = cardBy(b.dataset.id),
      t = s.tray.find(x => x.c === c);
    if (t) {
      // a service: put it back. The counter: one more; after 6 (the most anyone orders) it starts again at none
      if (mkPick(s) || t.q >= 6) s.tray = s.tray.filter(x => x !== t);
      else t.q++;
    } else if (mkPick(s)) s.tray.push({ c, q: 1, col: null, size: null });
    else {
      if (s.tray.length >= 4) return toast('The counter is full: clear something first');
      s.tray.push({ c, q: 1, col: null, size: null });
    }
    drawTray();
  };
  $('#tray').onclick = e => {
    if (!s.open) return;
    const li = e.target.closest('li[data-id]');
    if (!li) return;
    const t = s.tray.find(x => x.c.id === li.dataset.id);
    if (!t) return;
    const cb = e.target.closest('[data-col]'),
      zb = e.target.closest('[data-sz]'),
      x = e.target.closest('.tlx');
    if (cb) {
      t.col = t.col === cb.dataset.col ? null : cb.dataset.col;
    } else if (zb) {
      t.size = t.size === zb.dataset.sz ? null : zb.dataset.sz;
    } else if (x) {
      s.tray = s.tray.filter(y => y !== t);
    } else return;
    drawTray();
  };
  if ($('#clr'))
    $('#clr').onclick = () => {
      if (!s.open) return;
      s.tray = [];
      drawTray();
    };
  $('#serve').onclick = () => mkServe(false);
  if (fx) fixBind(s);
  if (rs) restoBind(s);
  // tapping the customer moves things on: it serves, and after the answer it brings the next customer (the
  // buttons stay too); tapping the speech bubble says the order again
  const av = st.querySelector('.mkcust .mkav'),
    bq = st.querySelector('.mkbq');
  if (av)
    av.onclick = () => {
      if (sv !== s) return;
      if (s.open) return mkCan(s) && mkServe(false);
      const nx = $('#nx');
      if (nx) nx.click();
    };
  if (bq) bq.onclick = e => !e.target.closest('button') && say(txt);
  drawTray();
  mkBar();
  if (autoSay !== 'none' || ordEar)
    setTimeout(() => {
      if (sv === s && s.open) say(txt);
    }, 300);
}
// Serve stays greyed out until something is picked (Dec 2026, every shop and service): an item on the counter, a tile
// (fix-it, restaurant) or a field of a form. Running out of patience still serves.
const mkCan = s =>
  !!s &&
  (s.fo
    ? Object.values(s.form || {}).some(v => v !== undefined && !(Array.isArray(v) && !v.length))
    : s.tray.length > 0 ||
      !!(s.fx && (s.fx.room || s.fx.thing || s.fx.when)) ||
      !!(s.rs && s.rs.no.size + s.rs.ex.size + s.rs.sdp.size > 0));
function mkServeUp() {
  const b = $('#serve');
  if (b && sv) b.disabled = !sv.open || !mkCan(sv);
}
// the counter, piece by piece: each order line right, wrong (what it should have been) or missing; things on the
// counter that weren't asked for. The services name things without a count.
function mkChips(s, per) {
  const nm = l => (mkPick(s) ? core(l.c.es) : lineShort(l)),
    used = new Set(per.map(p => p.t).filter(Boolean));
  return per
    .map(p =>
      p.ok ? { k: 'ok', a: nm(p.t) } : p.t ? { k: 'bad', a: nm(p.t), b: nm(p.l) } : { k: 'miss', b: nm(p.l) }
    )
    .concat(s.tray.filter(t => !used.has(t)).map(t => ({ k: 'extra', a: nm(t) })));
}
function drawTray() {
  const s = sv,
    el = $('#tray');
  if (!el) return;
  const lab = shelfLab;
  // what is picked, or on the counter, is lit on the shelf
  document.querySelectorAll('#stage .mkshelf .mki[data-id]').forEach(x =>
    x.setAttribute(
      'aria-pressed',
      s.tray.some(t => t.c.id === x.dataset.id)
    )
  );
  if (mkPick(s)) return mkServeUp();
  el.innerHTML = s.tray.length
    ? s.tray
        .map(
          t =>
            `<li class="tl" data-id="${t.c.id}"><span class="tle" aria-hidden="true">${goodsPic(t.c)}</span><span class="tln" lang="${LANG.code}">${lab(t.c) ? esc(core(t.c.es)) : ''}</span>` +
            `<span class="qty" aria-label="How many: ${t.q}"><b>${t.q}</b></span>` +
            `<span class="sw" role="group" aria-label="Size and colour">${s.sh.sz ? `<span class="szg" role="group" aria-label="Size">${['big', 'small'].map(k => `<button class="szb" data-sz="${k}" aria-pressed="${t.size === k}">${k === 'big' ? 'Big' : 'Small'}</button>`).join('')}</span>` : ''}${t.c.col.map(k => `<button class="swb" data-col="${k}" style="--sw:${(COLS[k] || {}).hex || '#888'}" aria-pressed="${t.col === k}" aria-label="${esc((COLS[k] || {}).en || k)}" title="${esc((COLS[k] || {}).en || k)}"></button>`).join('')}</span>` +
            `<button class="tlx" aria-label="Take it off the counter">×</button></li>`
        )
        .join('')
    : '';
  mkServeUp();
}
// the answer, where you gave it. The counter, row by row: right; the right thing with a wrong number, size or colour
// (struck out → what it should have been); not asked for (whatever its number or colour); missing, last.
// A service has no counter: its tiles are marked instead (mkMark).
function mkShow(s, per) {
  if (mkPick(s)) {
    const got = s.tray.map(t => t.c.id),
      right = per.filter(p => p.t).map(p => p.t.c.id);
    $('#stage')
      .querySelectorAll('.mkshelf .mki[data-id]')
      .forEach(x =>
        mkMark(
          x,
          got.includes(x.dataset.id),
          right.includes(x.dataset.id) || per.some(p => !p.t && p.l.c.id === x.dataset.id)
        )
      );
    return;
  }
  const el = $('#tray');
  if (!el) return;
  const dot = k =>
      k
        ? `<i class="trc" role="img" style="--sw:${(COLS[k] || {}).hex || '#888'}" aria-label="${esc((COLS[k] || {}).en || k)}" title="${esc((COLS[k] || {}).en || k)}"></i>`
        : '<i class="trc none" role="img" aria-label="no colour"></i>',
    fix = (a, b) =>
      `<span class="trx"><s>${a}</s><span class="vto" aria-label="should be">→</span><b>${b}</b></span>`,
    num = q => `<b class="trq">${q}</b>`,
    row = (k, c, bits, note) =>
      `<li class="tl tr-${k}"><span class="tle" aria-hidden="true">${goodsPic(c)}</span><span class="tln"><span lang="${LANG.code}">${esc(core(c.es))}</span>${note ? `<small>${note}</small>` : ''}</span><span class="trd">${bits}</span><span class="trs" role="img" aria-label="${{ ok: 'Right', part: 'Partly right', bad: 'Wrong', miss: 'Missing' }[k]}">${{ ok: '✓', part: '!', bad: '✗', miss: '+' }[k]}</span></li>`;
  el.innerHTML =
    s.tray
      .map(t => {
        const p = per.find(x => x.t === t);
        if (!p) return row('bad', t.c, num(t.q) + (t.col ? dot(t.col) : ''), 'Not asked for');
        const l = p.l,
          bits =
            (t.q === l.q ? num(t.q) : fix(t.q, l.q)) +
            (l.size
              ? t.size === l.size
                ? `<b>${esc(szName(l.size))}</b>`
                : fix(t.size ? esc(szName(t.size)) : '?', esc(szName(l.size)))
              : '') +
            (l.col ? (t.col === l.col ? dot(l.col) : fix(dot(t.col), dot(l.col))) : '');
        return row(p.ok ? 'ok' : 'part', t.c, bits, '');
      })
      .join('') +
    per
      .filter(p => !p.t)
      .map(p =>
        row(
          'miss',
          p.l.c,
          num(p.l.q) + (p.l.size ? `<b>${esc(szName(p.l.size))}</b>` : '') + (p.l.col ? dot(p.l.col) : ''),
          'Missing'
        )
      )
      .join('');
  const clr = $('#clr');
  if (clr) clr.hidden = true;
}
// a tile after serving: picked and right, picked and wrong, or missing (wanted, not picked)
function mkMark(x, got, want) {
  if (!got && !want) return;
  const k = got && want ? 'ok' : got ? 'bad' : 'miss';
  x.dataset.r = k;
  x.insertAdjacentHTML(
    'beforeend',
    `<span class="mkbd" role="img" aria-label="${{ ok: 'Right', bad: 'Wrong', miss: 'Missing' }[k]}">${{ ok: '✓', bad: '✗', miss: '+' }[k]}</span>`
  );
}
function mkBar() {
  const s = sv,
    b = $('#patb');
  if (!b || !s) return;
  const k = Math.max(0, s.left / s.lim);
  b.style.width = (100 * k).toFixed(1) + '%';
  b.parentNode.className = 'mkbar' + (k < 0.25 ? ' low' : k < 0.5 ? ' mid' : '');
}
function mkTick() {
  const s = sv;
  if (inProg !== 'mkt') {
    // no shift: stop the timer (mktGo starts it again)
    clearInterval(mkTimer);
    mkTimer = null;
    return;
  }
  if (!s || !s.open) return;
  if (mode !== 'mkt' || parked || document.hidden) {
    s.last = null;
    return;
  }
  const now = performance.now();
  if (s.last != null) s.left -= now - s.last;
  s.last = now;
  mkBar();
  if (s.left <= 0) mkServe(true);
}
function mkServe(timeout) {
  const s = sv;
  if (!s || !s.open) return;
  if (s.fo) return formServe(timeout);
  s.open = false;
  const used = new Set(),
    per = s.lines.map(l => {
      const t = s.tray.find(x => !used.has(x) && (x.c === l.c || l.alts.includes(x.c)));
      if (t) used.add(t);
      return {
        l,
        t,
        ok:
          !!t && (mkPick(s) || t.q === l.q) && (!l.col || t.col === l.col) && (!l.size || t.size === l.size),
        qok: !!t && (mkPick(s) || t.q === l.q),
        cok: !!t && (!l.col || t.col === l.col)
      };
    });
  const fxr = s.fx ? fixCheck(s, timeout) : s.rs ? restoCheck(s, timeout) : null;
  const ok = !timeout && per.every(p => p.ok) && s.tray.length === s.lines.length && (!fxr || fxr.ok);
  per.forEach(p => {
    record(p.l.c, !timeout && !!p.t);
    if (p.l.q > 1 && !mkPick(s) && LANG.script !== 'kana') {
      const nc = C.find(c => c.o === 'num' && c.en === String(p.l.q));
      if (nc) record(nc, !timeout && p.qok);
    }
    if (p.l.col) {
      const cc = C.find(c => c.o === 'col' && c.es === (COLS[p.l.col] || {}).w);
      if (cc) record(cc, !timeout && p.t && p.t.col === p.l.col);
    }
    if (p.l.size) {
      const zc = sizeCard(p.l.size);
      if (zc) record(zc, !timeout && !!p.t && p.t.size === p.l.size);
    }
  });
  const seen = new Set(per.map(p => p.l.c));
  recW(
    (s.ow || []).filter(w => {
      const c = wcard(w);
      return c && !seen.has(c);
    }),
    ok
  );
  if (!ok)
    per.forEach(p => {
      if (!p.ok && !s.missW.includes(p.l.c)) s.missW.push(p.l.c);
    });
  scored(s, ok);
  let tip = 0;
  let nice = '';
  if (ok) {
    tip = tipRoll(
      (perkOn('col') && s.lines.some(l => l.col) ? 1 : 0) +
        (perkOn('num') && s.lines.some(l => l.q > 1) ? 1 : 0)
    );
    if (tip) {
      earn(tip);
      s.tips += tip;
      paint();
      save();
    } else {
      let k;
      do k = Math.floor(Math.random() * NICE.length);
      while (k === lastNice && NICE.length > 1);
      lastNice = k;
      nice = NICE[k];
    }
  }
  const lng = s.txt,
    en = s.ten;
  const chips = mkChips(s, per).concat(fxr ? fxr.chips : []);
  mkShow(s, per);
  const av = $('#stage .mkcust');
  if (av) av.classList.add(ok ? 'happy' : 'cross');
  fill(
    res(
      ok ? 'good' : 'bad',
      ok
        ? tip
          ? `${esc(UIX.thanks)} · tip +${tip} ${tip === 1 ? 'chip' : 'chips'}`
          : esc(UIX.thanks)
        : timeout
          ? 'Too slow · the customer left'
          : 'Not quite · they wanted something else',
      ok
        ? `${nice ? esc(nice) + '<br>' : ''}They asked for <b lang="${LANG.code}">${esc(lng)}</b> <span class="muted">(${esc(en)})</span>`
        : `They asked for <b lang="${LANG.code}">${esc(lng)}</b> <span class="muted">(${esc(en)})</span>${vChips(chips, 'You served') || '<div class="vchips"><span class="vlab">You served</span><span class="vc none">nothing</span></div>'}`
    ),
    B('nx', nxLabel(s), 1)
  );
  mkNxUp();
  mkCover();
  $('#nx').onclick = () => {
    s.i++;
    mktNext();
  };
}
// tablets and phones: the answer covers the shelf (the counter stays in view, so you see what you served); a service's
// answer is on the shelf itself, so there only phones cover it;
// on phones "Next customer" goes just above it (not inside), so there is little to scroll
function mkCover() {
  const st = $('#stage'),
    fb = st && st.querySelector('.fb'),
    sh = st && st.querySelector('.mkshelf');
  if (!fb || !sh || !matchMedia('(max-width: 1000px), (pointer: coarse)').matches) return;
  if (mkPick(sv) && !PHONE.matches) return;
  fb.classList.add('mkcover');
  sh.appendChild(fb);
  const act = st.querySelector('.act'),
    work = st.querySelector('.mkwork');
  if (PHONE.matches && act && work) work.before(act);
}
// laptops and tablets: "Serve" (while serving) and then "Next customer" / "End shift" sit in the same spot, in the
// customer's speech bubble at the right end of the patience bar. A hidden placeholder (the widest label) keeps the
// room from the start, so nothing jumps; phones keep the buttons in the row under the shelf.
function mkNxUp(id = 'nx') {
  const b = $('#' + id),
    slot = $('#stage .mknx');
  if (!b || !slot || (typeof PHONE !== 'undefined' && PHONE.matches)) return;
  slot.querySelectorAll('button').forEach(x => x !== b && x.remove());
  slot.appendChild(b);
  slot.classList.add('on');
  const act = $('#stage .act');
  if (act) act.hidden = true; // nothing left in it: no gap between the counter and the answer
}
// the last customer's button ends the shift
const nxLabel = s => (s && s.i + 1 >= s.n ? 'End shift' : 'Next customer');
// shelf order (start screen, "Shelf order"): Columns fills the sorted things down column 1, then column 2 …;
// Rows keeps them left to right. The DOM is put in the visual order, so Tab follows what you see.
function mkArrange(s) {
  const g = $('#stage .mkshelf');
  if (!g) return;
  const kids = [...g.children];
  kids.forEach((k, i) => (k.dataset.k = k.dataset.k || i));
  const byK = kids.slice().sort((a, b) => a.dataset.k - b.dataset.k);
  if ((s.cfg && s.cfg.so) === 'row') return byK.forEach(k => g.appendChild(k));
  const cols = getComputedStyle(g).gridTemplateColumns.split(' ').filter(Boolean).length || 4,
    rows = Math.ceil(byK.length / cols);
  byK
    .map((k, i) => [k, (i % rows) * cols + Math.floor(i / rows)])
    .sort((a, b) => a[1] - b[1])
    .forEach(([k]) => g.appendChild(k));
}
// tips: most happy customers just say thanks; about 1 in 3 leaves a chip or two. A family bonus makes a tip more likely.
function tipRoll(bonus) {
  const none = Math.max(0.35, 0.65 - 0.12 * bonus),
    r = Math.random();
  return r < none ? 0 : r < none + ((1 - none) * 25) / 35 ? 1 : 2;
}
let lastNice = -1;
const NICE = [
  'A big smile and a wave.',
  'Happy customer: no tip this time.',
  'They say it’s perfect.',
  'They’ll be back tomorrow.',
  'Spot on. They head off happy.',
  'A thumbs-up on the way out.'
];
function mktEnd() {
  const s = sv;
  inProg = null;
  sv.open = false;
  stageEl.style.minHeight = '';
  look('market');
  const st = $('#stage');
  const bonus = perkOn('opron') ? 1 : 0;
  if (bonus) {
    earn(bonus);
    paint();
    save();
  }
  const d = new Date(),
    promo = mkAfterShift(s);
  st.innerHTML =
    (promo ? mkBadge(promo) : '') +
    `<div class="mkend"><div class="mkendh" style="--a1:${s.sh.aw[0]};--a2:${s.sh.aw[1]}"><span class="mkaw" aria-hidden="true"></span><b lang="${LANG.code}">${esc(s.sh.es)}</b><span>Shift report · ${d.getDate()} ${d.toLocaleString('en', { month: 'short' })}</span></div>
 <div class="mkendb"><div class="big"><b>${s.right} of ${s.n}</b><span>customers happy · ${pct(s)}%</span></div>${S.mopen ? '<p class="hh">Open all markets is on, so this shift didn’t count toward promotion.</p>' : ''}
 <dl class="rstats mkst"><div><dt>Tips</dt><dd>+${s.tips} chips${bonus ? ' · +1 bonus' : ''}</dd></div><div><dt>Shop</dt><dd lang="${LANG.code}">${esc(s.sh.es)}</dd></div><div><dt>Patience bonus</dt><dd>${patMul(s.shop) > 1 ? '+10%' : '–'}</dd></div></dl>
 ${
   s.missW.length
     ? `<h4>Words to look at again</h4><ul class="mkmiss">${s.missW.map(c => `<li><span aria-hidden="true">${c.e}</span><b lang="${LANG.code}">${esc(c.es)}</b> <span>${esc(enCore(c))}</span></li>`).join('')}</ul><div class="pnow"><span>Practise these now</span>${[
         ['cards', 'the Study Hall'],
         ['run', 'the Arcade'],
         ['bet', 'the Casino']
       ]
         .map(
           ([m, n]) =>
             `<button type="button" class="pnb g-${m}" data-pn="${m}" title="Practise these ${pl(s.missW.length, 'word')} in ${n}" aria-label="Practise these ${pl(s.missW.length, 'word')} in ${n}"><span class="gi" aria-hidden="true">${gameSVG(m)}</span></button>`
         )
         .join('')}</div>`
     : `<p>Every order spot on. <span lang="${LANG.code}">${esc(UIX.nice)}</span></p>`
 }</div></div>` +
    endBtns(s);
  bindEnd(s);
  st.querySelectorAll('[data-pn]').forEach(b => (b.onclick = () => practiseShift(b.dataset.pn, s.missW)));
}

// ---------- this game in the list of activities (core/games.js) ----------
game('mkt', {
  tab: 40,
  name: () => UIX.market,
  short: () => UIX.marketShort,
  art: (() => {
    let o = '<rect width="64" height="64" fill="#fff3dd"/>';
    for (let i = 0; i < 6; i++) {
      const c = i % 2 ? '#fff3dd' : '#d9452f';
      o += `<rect x="${4 + i * 9.4}" y="6" width="9.4" height="12" fill="${c}"/><circle cx="${8.7 + i * 9.4}" cy="18" r="4.7" fill="${c}"/>`;
    }
    return (
      o +
      '<g fill="none" stroke="#8a3a17" stroke-linecap="round" stroke-linejoin="round"><path d="M18 33h28l-3 18H21z" stroke-width="3"/><path d="M24 33l4-7M40 33l-4-7" stroke-width="3"/><path d="M27 38v8M32 38v8M37 38v8" stroke-width="2.4"/></g>'
    );
  })(),
  icon: '<path d="M4 9.5h16l-1.3 9.2a1.5 1.5 0 0 1-1.5 1.3H6.8a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M8.5 9.5 11 4M15.5 9.5 13 4M9 13.5v3M12 13.5v3M15 13.5v3"/>',
  tip: ln => `Work a shift: serve customers who order in ${ln}`,
  look: 'market',
  go: 'mktGo',
  sizes: [[4, 7, 12, 20, 0], 12],
  topic: t => (SHOPS.some(s => s.id === t) ? t : 'cafe'),
  // goods shops: which 12 items (random / need most practice), and the shelf order (down the columns / along the rows)
  extra: d => ({
    pk: d.pk === 'weak' ? 'weak' : 'rand',
    so: d.so === 'row' ? 'row' : 'col',
    tg: typeof d.tg === 'string' ? d.tg : 'both', // a two-pack shop: one half, or both
    // customer levels (games/market-harder.js), per language; the old shared "Harder sentences" switch seeds both
    ch: d.ch === 'on' || (d.ch === undefined && ((S.hide || {}).mkt || {}).hard === 'on') ? 'on' : 'off',
    dc: d.dc === 'on' || (d.dc === undefined && ((S.hide || {}).mkt || {}).hard === 'on') ? 'on' : 'off'
  }),
  opts: [
    [
      'labels',
      'off',
      [
        ['auto', 'Auto'],
        ['on', 'On'],
        ['off', 'Off']
      ],
      'Labels under the pictures'
    ], // off for new players (Dec 2026)
    [
      'order',
      'on',
      [
        ['on', 'On'],
        ['off', 'Off (listen only)']
      ],
      'Order text'
    ]
  ],
  optsNote:
    'Auto: labels show until you know a word well. Listen only: the order is read aloud when the customer arrives and shows after you serve.',
  hide: { more: 'off', when: 'off' }, // the ticket office's own options (games/market-services.js); when: the fix-it service (games/market-fix.js)
  keys: [
    ['Q', 'hear the order'],
    ['↵', 'serve, then next customer']
  ],
  leave: 'Leave the shop?',
  leaveNote: 'The customers so far still count toward your words.',
  state: () => sv,
  track: 'market',
  view: 'market',
  play: 'market',
  params: (p, a) => {
    const sh = SHOPS.find(x => x.id === a.t) || {},
      gp = [
        'shop=' + (a.t || ''),
        'labels=' + (trkHide('mkt', 'labels') || 'auto'),
        'order_text=' + (trkHide('mkt', 'order') || 'on')
      ];
    if (sh.fix) gp.push('when=' + (trkHide('mkt', 'when') || 'off'));
    if (sh.kind === 'ticket') gp.push('more=' + (trkHide('mkt', 'more') || 'off'));
    if (lvShop(sh))
      gp.push('chatty=' + (a.ch === 'on' ? 'on' : 'off'), 'decoy=' + (a.dc === 'on' ? 'on' : 'off'));
    p.sub_game = a.t;
    p.question_count = a.n || 'surprise';
    p.game_parameters = gp.join(';');
  }
});
