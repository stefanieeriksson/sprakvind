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
      s.kind !== 'items'
        ? s.kind === 'book'
          ? '📅 🍽️ ✂️ 🩺'
          : '🎟️ 🌍 🚆 ✈️ ⛴️'
        : its
            .slice(0, 5)
            .map(c => c.e)
            .join('');
    return `<button class="shopc" data-v="${s.id}" aria-pressed="${s.id === cfg.t}" style="--a1:${s.aw[0]};--a2:${s.aw[1]}" aria-label="${esc(s.es)}, ${esc(s.en)}${f ? ', ' + STN[st] : ''}"><span class="saw" aria-hidden="true"></span><span class="ssg"><b lang="${LANG.code}">${esc(s.es)}</b><small>${esc(s.en)}</small></span><span class="sem" aria-hidden="true">${em}</span><span class="smeta">${meta}${pk ? ' · <em>+10% patience</em>' : ''}</span></button>`;
  };
  const shopsA = SHOPS.filter(s => s.cat !== 'service'),
    servA = SHOPS.filter(s => s.cat === 'service');
  return {
    html: `<div class="mh"><div><h3 lang="${LANG.code}">${esc(UIX.market)}</h3><p>Work a shift behind the counter. Customers order in ${esc(LANG.name)}; read (or listen), put the right things on the counter and serve before their patience runs out. Happy customers sometimes leave a tip in chips.</p></div><div class="mstall" aria-hidden="true"><span></span></div></div>
 <h4 id="ma">Where do you work today?</h4><div class="shopwrap" role="group" aria-labelledby="ma" data-k="t">${servA.length ? '<h5>Shops</h5>' : ''}<div class="shopg">${shopsA.map(shop).join('')}</div>${servA.length ? `<h5>Services</h5><div class="shopg">${servA.map(shop).join('')}</div>` : ''}</div>
 ${hideCtl('mkt')}${tkCtl()}<p class="mkinfo" id="sinfo"></p><div class="gofoot mkgo"><div class="mksz"><h4 id="mb">How many customers?</h4><div class="seg mseg" role="group" aria-labelledby="mb" data-k="n">${[
   [4, 'Extra small']
 ]
   .concat(SIZES)
   .map(
     ([v, l]) =>
       `<button data-v="${v}" aria-pressed="${v === cfg.n}" aria-label="${l}: ${v || '7 to 20'} customers"><b>${v || '?'}</b><span>${l === 'Surprise me' ? 'Surprise' : l === 'Extra small' ? 'XS' : l}</span></button>`
   )
   .join('')}</div></div>
 <button class="pri go" id="sgo"></button></div>`,
    upd: cfg => {
      const s = SHOPS.find(x => x.id === cfg.t) || SHOPS[0];
      const tk = $('#stage .tkctl');
      if (tk) tk.hidden = s.kind !== 'ticket';
      $('#sgo').textContent = cfg.n ? `Open ${s.es} · ${cfg.n} customers` : `Open ${s.es}`;
      $('#sinfo').innerHTML =
        (s.kind === 'book'
          ? 'Customers book a table, a haircut or a doctor’s appointment: fill in the day, the time and how many people.'
          : s.kind === 'ticket'
            ? 'Travellers ask for tickets abroad: pick the country (by its flag), how they travel, one-way or return, when and how many.'
            : s.id === 'farmacia'
              ? 'Customers say what’s wrong; you pick what helps from the shelf.'
              : `Customers want 1 to 3 things: numbers${s.sz ? ', sizes' : ''} and colours included.`) +
        (cfg.n ? '' : ' 7 to 20 customers.') +
        (s.kind === 'items' ? ' Shelf labels show until you know a word well.' : '');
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
  return `<div class="hctl tkctl" data-hm="mkt" hidden>${seg('more', 'More options', tkMore(sh))}${seg('hard', 'Harder sentences', tkHard(sh))}<p class="hh">More options: travellers may also ask for extras (a bike, a window seat, first class…) and a meal; fill those in too, and leave them empty when nobody asks. Harder sentences: they chat, give reasons and add words that don’t matter; only the real details count.</p></div>`;
}

// ---------- El Mercado: a shift behind the counter ----------
// A customer orders in Spanish (numbers, colours that agree, and 1-3 things). He puts them on the counter and serves
// before their patience runs out. Every noun, number and colour in the order counts toward its word.
const shopItems = id => {
  if (id === 'mix') return C.filter(c => c.s && SHOPS.some(s => s.f === c.o));
  const sh = SHOPS.find(s => s.id === id);
  if (sh && sh.kind !== 'items') return [];
  if (sh && sh.shelf) return uniq(sh.shelf.map(w => itemOf(w)).filter(c => c && c.e));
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
function mkOrder(shop, k, grumpy, used) {
  const all = shopOrders(shop)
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
    .filter(x => x.lines.length && x.lines.every(l => l.c));
  if (!all.length) return null;
  let n = k < 2 ? 1 : k < 5 ? 1 + (Math.random() < 0.5) : 1 + Math.floor(Math.random() * 3);
  n = Math.min(3, n + (grumpy ? 1 : 0));
  const fresh = all.filter(x => !used.has(x.o.t));
  let cs = fresh.filter(x => x.lines.length === n);
  if (!cs.length) cs = fresh.filter(x => Math.abs(x.lines.length - n) === 1);
  if (!cs.length) cs = fresh.length ? fresh : all;
  const w = x => x.lines.reduce((a, l) => a + box(l.c.id).b + (due(l.c) ? 0 : 2), 0) / x.lines.length;
  cs = mix(cs.slice()).sort((a, b) => w(a) - w(b));
  const pick = cs[Math.floor(Math.random() * Math.min(4, cs.length))];
  used.add(pick.o.t);
  return pick;
}
const shelfLab = c => {
  const v = hideOf('mkt', 'labels');
  return v === 'on' ? true : v === 'off' ? false : wordLv(c) === 'need' || wordLv(c) === 'shaky';
};
const patMul = shop => 1 + (shop === 'mix' ? (perkOn('adv') ? 0.1 : 0) : perkOn(shop) ? 0.1 : 0);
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
    used: new Set()
  };
  inProg = 'mkt';
  look('market');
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
    od = mkOrder(s.shop, s.i, cu.grumpy, s.used);
  if (!od) {
    toast('This shop has no orders in this language file');
    return mktEnd();
  }
  const lines = od.lines,
    txt = od.o.t,
    ten = od.o.en || '',
    items = shopItems(s.shop),
    ordEar = hideOf('mkt', 'order') === 'off' && canSpeak();
  const lim = Math.round(
    (26 +
      14 * lines.length +
      6 * lines.filter(l => l.col).length +
      5 * lines.filter(l => l.size).length +
      3 * lines.filter(l => l.q > 1).length) *
      1000 *
      patMul(s.shop)
  );
  let shelf =
    items.length <= 12
      ? items.slice()
      : mix(items.filter(c => !lines.some(l => l.c === c)))
          .slice(0, 12 - lines.length)
          .concat(lines.map(l => l.c));
  shelf = mix(shelf);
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
    ow: (od.o.words || []).slice()
  });
  const lab = shelfLab;
  st.innerHTML =
    progHTML(s, `${esc(s.sh.es)}${s.sn ? ' · surprise size' : ''}`, 'Customer') +
    `<div class="mkscene" style="--a1:${s.sh.aw[0]};--a2:${s.sh.aw[1]}"><div class="mkaw" aria-hidden="true"></div>` +
    `<div class="mkcust${cu.grumpy ? ' grumpy' : ''}"><div class="mkav" aria-hidden="true"><svg viewBox="0 0 60 70">${cu.html}</svg>${cu.who ? `<small lang="${LANG.code}">${esc(cu.who)}</small>` : ''}</div>` +
    `<div class="mkbub">${ordEar ? `<div class="ordw ear"><p class="mkord" lang="${LANG.code}" id="mkord">${esc(txt)}</p><button type="button" class="earc" data-say="${esc(txt)}" aria-label="Listen to the order again">${SPK}<span><b>Listen to the order</b><small>Play it again (Q)</small></span></button></div>` : `<p class="mkord" lang="${LANG.code}" id="mkord">${esc(txt)}</p>${spk(txt)}${hideOf('mkt', 'order') === 'off' ? '<small class="muted">No voice here, so the order is shown.</small>' : ''}`}<div class="mkpat"><span class="mkpl">${cu.grumpy ? 'Grumpy: wants more today' : 'Patience'}</span><span class="mkbar"><i id="patb"></i></span></div></div></div></div>` +
    `<div class="mkwork"><div class="mkshelf" role="group" aria-label="The shelf: click to put on the counter">${shelf.map(c => `<button class="mki${lab(c) ? '' : ' nolab'}" data-id="${c.id}" aria-label="${lab(c) ? esc(c.es) : 'Unlabelled item'}"><span class="mke" aria-hidden="true">${c.e}</span>${lab(c) ? `<span class="mkl" lang="${LANG.code}">${esc(core(c.es))}</span>` : ''}</button>`).join('')}${Array.from({ length: Math.max(0, 12 - shelf.length) }, () => '<span class="mki empty" aria-hidden="true"></span>').join('')}</div>` +
    `<div class="mktray"><div class="mkth"><b>On the counter</b><button id="clr" class="mkclr">Clear</button></div><ul id="tray" aria-live="polite"></ul></div></div>`;
  actRow();
  fbSlot(
    res(
      'bad',
      'Not quite · they wanted something else',
      `They asked for <b lang="${LANG.code}">${esc(txt)}</b> <span class="muted">(${esc(ten)})</span><br>You served: ${esc(lines.map(lineShort).join(', '))}`
    ),
    B('serve', 'Serve', 1),
    B('nx', 'Next customer', 1)
  );
  st.querySelector('.mkshelf').onclick = e => {
    const b = e.target.closest('.mki[data-id]');
    if (!b || !s.open) return;
    const c = cardBy(b.dataset.id),
      t = s.tray.find(x => x.c === c);
    if (t) {
      if (t.q < 6) t.q++;
    } else {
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
    const dq = e.target.closest('[data-dq]'),
      cb = e.target.closest('[data-col]'),
      zb = e.target.closest('[data-sz]'),
      x = e.target.closest('.tlx');
    if (dq) {
      t.q = Math.max(1, Math.min(6, t.q + +dq.dataset.dq));
    } else if (cb) {
      t.col = t.col === cb.dataset.col ? null : cb.dataset.col;
    } else if (zb) {
      t.size = t.size === zb.dataset.sz ? null : zb.dataset.sz;
    } else if (x) {
      s.tray = s.tray.filter(y => y !== t);
    } else return;
    drawTray();
  };
  $('#clr').onclick = () => {
    if (!s.open) return;
    s.tray = [];
    drawTray();
  };
  $('#serve').onclick = () => mkServe(false);
  drawTray();
  mkBar();
  if (autoSay !== 'none' || ordEar)
    setTimeout(() => {
      if (sv === s && s.open) say(txt);
    }, 300);
}
function drawTray() {
  const s = sv,
    el = $('#tray');
  if (!el) return;
  const lab = shelfLab;
  el.innerHTML = s.tray.length
    ? s.tray
        .map(
          t =>
            `<li class="tl" data-id="${t.c.id}"><span class="tle" aria-hidden="true">${t.c.e}</span><span class="tln" lang="${LANG.code}">${lab(t.c) ? esc(core(t.c.es)) : ''}</span>` +
            `<span class="qty" role="group" aria-label="How many"><button data-dq="-1" aria-label="One fewer"${t.q <= 1 ? ' disabled' : ''}>−</button><b>${t.q}</b><button data-dq="1" aria-label="One more"${t.q >= 6 ? ' disabled' : ''}>+</button></span>` +
            `<span class="sw" role="group" aria-label="Size and colour">${s.sh.sz ? `<span class="szg" role="group" aria-label="Size">${['big', 'small'].map(k => `<button class="szb" data-sz="${k}" aria-pressed="${t.size === k}">${k === 'big' ? 'Big' : 'Small'}</button>`).join('')}</span>` : ''}${t.c.col.map(k => `<button class="swb" data-col="${k}" style="--sw:${(COLS[k] || {}).hex || '#888'}" aria-pressed="${t.col === k}" aria-label="${esc((COLS[k] || {}).en || k)}" title="${esc((COLS[k] || {}).en || k)}"></button>`).join('')}</span>` +
            `<button class="tlx" aria-label="Take it off the counter">×</button></li>`
        )
        .join('')
    : `<li class="tempty">Click things on the shelf to put them here. Click again for more of the same.${shopItems(s.shop).some(c => c.col.length) ? ` Pick ${s.sh.sz ? 'a size and ' : ''}a colour if they asked for one.` : ''}</li>`;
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
        ok: !!t && t.q === l.q && (!l.col || t.col === l.col) && (!l.size || t.size === l.size),
        qok: !!t && t.q === l.q,
        cok: !!t && (!l.col || t.col === l.col)
      };
    });
  const ok = !timeout && per.every(p => p.ok) && s.tray.length === s.lines.length;
  per.forEach(p => {
    record(p.l.c, !timeout && !!p.t);
    if (p.l.q > 1 && LANG.script !== 'kana') {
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
      S.chips += tip;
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
  const served = s.tray.length
    ? s.tray.map(t => lineShort({ c: t.c, q: t.q, col: t.col, size: t.size })).join(', ')
    : 'nothing';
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
        : `They asked for <b lang="${LANG.code}">${esc(lng)}</b> <span class="muted">(${esc(en)})</span><br>You served: <span lang="${LANG.code}">${esc(served)}</span>`
    ),
    B('nx', 'Next customer', 1)
  );
  $('#nx').onclick = () => {
    s.i++;
    mktNext();
  };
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
    S.chips += bonus;
    paint();
    save();
  }
  const d = new Date();
  st.innerHTML =
    `<div class="mkend"><div class="mkendh" style="--a1:${s.sh.aw[0]};--a2:${s.sh.aw[1]}"><span class="mkaw" aria-hidden="true"></span><b lang="${LANG.code}">${esc(s.sh.es)}</b><span>Shift report · ${d.getDate()} ${d.toLocaleString('en', { month: 'short' })}</span></div>
 <div class="mkendb"><div class="big"><b>${s.right} of ${s.n}</b><span>customers happy · ${pct(s)}%</span></div>
 <dl class="rstats mkst"><div><dt>Tips</dt><dd>+${s.tips} chips${bonus ? ' · +1 bonus' : ''}</dd></div><div><dt>Shop</dt><dd lang="${LANG.code}">${esc(s.sh.es)}</dd></div><div><dt>Patience bonus</dt><dd>${patMul(s.shop) > 1 ? '+10%' : '–'}</dd></div></dl>
 ${
   s.missW.length
     ? `<h4>Words to look at again</h4><ul class="mkmiss">${s.missW.map(c => `<li><span aria-hidden="true">${c.e}</span><b lang="${LANG.code}">${esc(c.es)}</b> <span>${esc(enCore(c))}</span></li>`).join('')}</ul><div class="pnow"><span>Practise these now</span>${[
         ['cards', 'the Study Hall'],
         ['run', 'a Run'],
         ['bet', 'The Casino']
       ]
         .map(
           ([m, n]) =>
             `<button type="button" class="pnb g-${m}" data-pn="${m}" title="Practise these ${pl(s.missW.length, 'word')} in ${n}" aria-label="Practise these ${pl(s.missW.length, 'word')} in ${n}"><span class="gi" aria-hidden="true"><svg viewBox="0 0 24 24">${GIC[m]}</svg></span></button>`
         )
         .join('')}</div>`
     : `<p>Every order spot on. <span lang="${LANG.code}">${esc(UIX.nice)}</span></p>`
 }</div></div>` + endBtns(s);
  bindEnd(s);
  st.querySelectorAll('[data-pn]').forEach(b => (b.onclick = () => practiseShift(b.dataset.pn, s.missW)));
}
