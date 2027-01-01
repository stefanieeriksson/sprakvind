// games/order-review.js: Order review (Test mode, Admin; her design, 22 Dec 2026): every Market order of the language being played, as a table to filter and mark.
// All of them (her call, 22 Dec 2026): the shops' voiced orders, the generic DNA orders (voiced/market-dna.json), the
// hand-written orders in the language file (goods shops, pharmacy, bookings, tickets, fix-it jobs; keyed by shop and
// text, as they have no ids) and the frames the generator fills (games/market-orders.js; the restaurant's openings).
// One row per order: shop, kind, voice, the order and its translation, what it asks for, the DNA words, its batch, the
// mark and her comment. Filters on all of them (and word count, number of things, a number above 1, colour or size, a
// text search). Two tabs (her design, 22 Dec 2026): Review (the rows) and Overview (a grid of how many orders each shop has
// of each kind, with the same filters but Shop and Kind; a number opens those orders in Review). Keys on the highlighted row: ↑ / ↓ the one before / the next, Enter the next, → Approve, ← Deny, Q hear it.
// Approved is final (no undo; the recipes leave approved orders alone); a denied one can still be approved. The marks
// are the shared ones of core/voiced.js (browser key, Export all / Export drops), with her comment in "c"; Claude
// applies the export: denied orders go to languages/<code>/voiced/bad_examples/ (ids x_<id>_<date>; a hand-written one
// to bad_examples/hand-<shop>.json), approved get "ok"; a denied frame is taken out of the code.
const ORV = {
  i: 0,
  tab: 'rev',
  // each tab keeps its own filters (the Overview starts with every status)
  fs: {
    rev: { shop: '', kind: '', voice: '', src: '', st: 'new', n: '', q: '', cs: '', wc: '', dna: '', s: '' },
    ov: { shop: '', kind: '', voice: '', src: '', st: '', n: '', q: '', cs: '', wc: '', dna: '', s: '' }
  },
  get f() {
    return this.fs[this.tab];
  }
};
const ORV_KIND = {
  single: 'Single',
  multi: 'Combo',
  ce: 'Chatty easy',
  de: 'Decoy easy',
  ch: 'Chatty hard',
  dh: 'Decoy hard',
  dna: 'DNA',
  fix: 'Fix-it job',
  form: 'Booking or ticket',
  frame: 'Generator frame'
};
const orvShops = () => SHOPS.filter(s => goodsShop(s));
// a short fixed code from a text (the hand-written orders and the frames have no ids)
const orvHash = t => {
  let h = 5381;
  for (const ch of String(t)) h = ((h * 33) ^ ch.codePointAt(0)) >>> 0;
  return h.toString(36);
};
const ORV_GAP = /\{[xy]:[^}]+\}|\{[xX]\}/g;
// the hand-written orders and the frames, made once per language (the same objects each time, for the marks)
const ORV_X = {};
function orvExtra() {
  const code = LANG.code;
  if (ORV_X[code]) return ORV_X[code];
  const hand = SHOPS.flatMap(s =>
      (s.orders || [])
        .filter(o => o && o.t)
        .map(o => ({
          ...o,
          vs: s.id,
          vf: 'language.json · ' + s.id,
          id: 'h-' + s.id + '-' + orvHash(o.t),
          src: 'hand'
        }))
    ),
    frame = (t, en, vs, f) => ({ t, en, vs, vf: f, id: 'f-' + vs + '-' + orvHash(t), src: 'frame' }),
    gen = genLang()
      ? GEN_FRAMES[code].map(([t, en]) =>
          frame(t.replace(ORV_GAP, '…'), en.replace(ORV_GAP, '…'), 'all', 'market-orders.js')
        )
      : [],
    resto = SHOPS.filter(s => s.resto && s.resto.say && s.resto.say.open).flatMap(s =>
      s.resto.say.open.map(op =>
        frame(op[0] + '…' + op[1], op[2] + '…' + op[3], s.id, 'language.json · ' + s.id + ' (resto.say.open)')
      )
    );
  return (ORV_X[code] = hand.concat(gen, resto));
}
const orvAll = () =>
  orvShops()
    .flatMap(s =>
      (MKV[mkvKey(s.id)] || []).map(o => {
        // the Market may have loaded a shop first: say which shop and file each order is from
        if (!o.vs) o.vs = s.id;
        if (!o.vf) o.vf = 'market-' + s.id;
        return o;
      })
    )
    .concat(
      (MKD[LANG.code] || []).map(o => {
        o.vs = 'all';
        o.src = o.src || 'gdna';
        return o;
      }),
      orvExtra()
    );
const orvKind = o =>
  o.src === 'frame' ? 'frame' : o.room ? 'fix' : o.f && !(o.items || []).length ? 'form' : ordKind(o);
const orvShopName = v => (v === 'all' ? 'Every goods shop' : (SHOPS.find(x => x.id === v) || {}).es || v);
const orvVoice = o => String(o.v || '').split('@')[0];
const orvWords = o =>
  String(o.t || '')
    .split(/\s+/)
    .filter(Boolean).length;
// the batch an order came in (her call, 22 Dec 2026: numbered, with the date; a new batch becomes 4)
const ORV_BATCH = {
  1: 'Batch 1 · 18 Dec',
  2: 'Batch 2 · 21–22 Dec',
  3: 'Batch 3 · 22 Dec',
  dna: 'Generic DNA · 22 Dec',
  hand: 'Hand-written · before 18 Dec',
  frame: 'Generator frames'
};
const orvBatch = o => ({ bar1: '3', dec22: '2', gdna: 'dna', hand: 'hand', frame: 'frame' })[o.src] || '1';
const orvSt = o => {
  const m = vrMark(o);
  return !m ? 'new' : m.s === 'ok' ? 'ok' : 'drop';
};
function orvOpen() {
  inProg = null;
  look('preview');
  ORV.i = 0;
  orvDraw();
}
// load every goods shop's file of this language once (MKV, shared with the Market)
function orvLoad() {
  const need = orvShops().filter(s => !MKV[mkvKey(s.id)]);
  if (!need.length && !mkdNeed()) return null;
  return Promise.all(
    [mkdLoad()].concat(
      need.map(s =>
        window.palLoadVoiced(LANG.code, 'market-' + s.id).then(
          d =>
            (MKV[mkvKey(s.id)] = ((d && d.orders) || [])
              .filter(o => o && o.t && !o.drop)
              .map(o => ({ ...o, vt: o.t, vf: 'market-' + s.id, vs: s.id }))),
          () => (MKV[mkvKey(s.id)] = [])
        )
      )
    )
  );
}
// the filters: their label, the value(s) an order has, and how a value is shown; options are only the values that exist
const ORV_ST = { new: 'Not reviewed', ok: 'Approved', drop: 'Denied' };
const orvWc = o => {
  const w = orvWords(o);
  return w <= 15 ? 's' : w <= 25 ? 'm' : 'l';
};
const ORV_F = [
  ['st', 'Status', o => orvSt(o), v => ORV_ST[v]],
  ['shop', 'Shop', o => o.vs, orvShopName],
  ['kind', 'Kind', o => orvKind(o), v => ORV_KIND[v] || v],
  ['voice', 'Voice', o => orvVoice(o), v => v],
  ['batch', 'Batch', o => orvBatch(o), v => ORV_BATCH[v] || 'Batch ' + v],
  ['n', 'Things', o => ((o.items || []).length > 1 ? '2' : '1'), v => (v === '1' ? 'One' : 'Two or more')],
  [
    'q',
    'Number above 1',
    o => ((o.items || []).some(i => +i.q > 1) ? 'y' : 'n'),
    v => (v === 'y' ? 'Yes' : 'No')
  ],
  [
    'cs',
    'Colour or size',
    o => ((o.items || []).some(i => i.col || i.size) ? 'y' : 'n'),
    v => (v === 'y' ? 'Yes' : 'No')
  ],
  ['wc', 'Words', o => orvWc(o), v => ({ s: 'Up to 15', m: '16–25', l: '26 or more' })[v]],
  ['dna', 'DNA word', o => o.dna || [], v => v]
];
const orvVals = (o, fn) => [].concat(fn(o)).filter(x => x != null && x !== '');
// the orders that pass every filter (but the one named in skip: for counting that filter's options)
// in the Overview the grid itself is the shop and the kind, so those two filters don't apply there
const orvSkip = skip => [].concat(skip || [], ORV.tab === 'ov' ? ['shop', 'kind'] : []);
const ORV_TABS = [
  ['rev', 'Review'],
  ['ov', 'Overview']
];
const ORV_COLS = ['single', 'multi', 'ce', 'ch', 'de', 'dh', 'dna', 'fix', 'form', 'frame'];
function orvList(skip) {
  const sk = orvSkip(skip),
    f = ORV.f,
    s = f.s.trim().toLowerCase();
  return orvAll().filter(o => {
    for (const [k, , fn] of ORV_F)
      if (!sk.includes(k) && f[k] && !orvVals(o, fn).includes(f[k])) return false;
    if (s && !(String(o.t) + ' ' + String(o.en || '') + ' ' + String(o.id || '')).toLowerCase().includes(s))
      return false;
    return true;
  });
}
function orvAsks(o) {
  if (o.src === 'frame') return 'Filled from the shelf';
  if (o.ask)
    return Object.entries(o.ask)
      .map(([k, n]) => (+n ? `${n} × ${k}` : `${k}: mentioned, not wanted`))
      .join(', ');
  const items = (o.items || [])
    .map(
      it =>
        `${+it.q || 1} × ${[it.col, it.size].filter(Boolean).join(' ')}${it.col || it.size ? ' ' : ''}${it.w}${
          it.alt && it.alt.length ? ' (or ' + it.alt.join(', ') + ')' : ''
        }`
    )
    .join(', ');
  if (o.room) return `${o.room} · ${o.thing} → ${items}`;
  if (o.f && !items)
    return Object.entries(o.f)
      .map(([k, v]) => `${k}: ${v}`)
      .join(', ');
  return items;
}
// hear it: a gap is read as a pause
const orvSay = o => o && say(String(o.t).replace(ORV_GAP, '…'));
function orvSel([k, label, fn, name]) {
  const n = {};
  for (const o of orvList(k)) for (const v of orvVals(o, fn)) n[v] = (n[v] || 0) + 1;
  const ord = v => (k === 'wc' ? 'sml'.indexOf(v) : k === 'st' ? 'new ok drop'.indexOf(v) : 0),
    vals = Object.keys(n).sort((a, b) => ord(a) - ord(b) || String(name(a)).localeCompare(String(name(b))));
  if (ORV.f[k] && !vals.includes(ORV.f[k])) vals.push(ORV.f[k]);
  return `<label class="orvf"><span>${label}</span><select data-orvf="${k}"><option value="">All</option>${vals
    .map(
      v =>
        `<option value="${esc(v)}"${ORV.f[k] === v ? ' selected' : ''}>${esc(name(v))} (${n[v] || 0})</option>`
    )
    .join('')}</select></label>`;
}
const orvStTxt = o => {
  const m = vrMark(o);
  return !m ? '' : m.s === 'ok' ? 'Approved' : 'Denied';
};
// the Overview: one row per shop (generic DNA and the generator's frames under "Every goods shop"), one column per kind,
// shaded by count (0: a dashed gap), totals on the right and at the bottom; rows and columns are all that exist unfiltered
function orvOv(all, L) {
  const cols = ORV_COLS.filter(k => all.some(o => orvKind(o) === k)),
    rows = ['all'].concat(SHOPS.map(s => s.id)).filter(id => all.some(o => o.vs === id)),
    n = {},
    rt = {},
    ct = {};
  for (const o of L) {
    const r = o.vs,
      k = orvKind(o);
    n[r + '|' + k] = (n[r + '|' + k] || 0) + 1;
    rt[r] = (rt[r] || 0) + 1;
    ct[k] = (ct[k] || 0) + 1;
  }
  const max = Math.max(1, ...Object.values(n)),
    cell = (r, k) => {
      const v = n[r + '|' + k] || 0;
      // a dashed gap only where this shop has such orders at all (no fix-it jobs in the café)
      if (!v)
        return all.some(o => o.vs === r && orvKind(o) === k)
          ? '<td><span class="orv0" aria-label="none with these filters"></span></td>'
          : '<td></td>';
      const a = 0.1 + 0.8 * Math.sqrt(v / max);
      return `<td><button type="button" class="orvc${a > 0.55 ? ' dk' : ''}" data-orvg="${esc(r)}|${k}" style="--a:${a.toFixed(2)}" title="${esc(orvShopName(r))} · ${esc(ORV_KIND[k])}: ${v}">${v}</button></td>`;
    };
  return `<div class="orvgw"><table class="orvg"><thead><tr><th>Shop</th>${cols
    .map(k => `<th>${esc(ORV_KIND[k])}</th>`)
    .join('')}<th class="orvtot">Total</th></tr></thead><tbody>${rows
    .map(
      r =>
        `<tr><th lang="${LANG.code}">${esc(orvShopName(r))}</th>${cols.map(k => cell(r, k)).join('')}<td class="orvtot">${rt[r] || 0}</td></tr>`
    )
    .join('')}</tbody><tfoot><tr><th>Total</th>${cols
    .map(k => `<td class="orvtot">${ct[k] || 0}</td>`)
    .join('')}<td class="orvtot">${L.length}</td></tr></tfoot></table></div>`;
}
function orvDraw() {
  if (!orvShops().length)
    return void (stageEl.innerHTML = '<p class="pvwait">No shops in this language.</p>');
  const wait = orvLoad();
  if (wait) {
    stageEl.innerHTML = '<p class="pvwait" role="status">Loading the orders…</p>';
    return void wait.then(() => mode === 'orv' && orvDraw());
  }
  const all = orvAll(),
    L = orvList();
  ORV.i = Math.max(0, Math.min(ORV.i, L.length - 1));
  const o = L[ORV.i],
    m = o && vrMark(o);
  const ov = ORV.tab === 'ov',
    rev = ov
      ? ''
      : `${
          o
            ? `<div class="orvcur"><p class="orvt" lang="${LANG.code}">${esc(o.t)}</p><p class="orve">${esc(o.en || '')}</p>
  <div class="orvact"><input type="text" id="orvc" value="${esc((m && m.c) || '')}" placeholder="Comment (optional)" aria-label="Comment">${
    m && m.s === 'ok'
      ? '<span class="orvok">Approved</span>'
      : `<button type="button" class="sec" id="orvno">← Deny</button><button type="button" class="pri" id="orvyes">Approve →</button>`
  }<button type="button" class="sec" id="orvsay">Q Hear it</button></div></div>`
            : ''
        }
 <div class="orvtw"><table class="orvtb"><thead><tr><th>Shop</th><th>Kind</th><th>Voice</th><th>Order</th><th>Asks for</th><th>DNA</th><th>Batch</th><th>Status</th><th>Comment</th></tr></thead><tbody>${L.map(
   (x, i) => {
     const mk = vrMark(x);
     return `<tr data-orvr="${i}"${i === ORV.i ? ' class="on" aria-selected="true"' : ''}><td lang="${LANG.code}">${esc(orvShopName(x.vs))}</td><td>${esc(ORV_KIND[orvKind(x)] || '')}</td><td>${esc(orvVoice(x))}</td><td><span lang="${LANG.code}">${esc(x.t)}</span><small>${esc(x.en || '')}</small></td><td lang="${LANG.code}">${esc(orvAsks(x))}</td><td lang="${LANG.code}">${esc((x.dna || []).join(', '))}</td><td>${esc(ORV_BATCH[orvBatch(x)])}</td><td class="orvs-${orvSt(x)}">${orvStTxt(x)}</td><td>${esc((mk && mk.c) || '')}</td></tr>`;
   }
 ).join('')}</tbody></table>${L.length ? '' : '<p class="orvdone">No orders match these filters.</p>'}</div>
 <div class="orvfoot">${vrBar()}</div>`;
  stageEl.innerHTML = `<div class="orv" lang="en"><div class="orvh"><h3>Order review</h3><div class="orvtabs" role="tablist">${ORV_TABS.map(
    ([v, t]) =>
      `<button type="button" role="tab" data-orvtab="${v}" aria-selected="${ORV.tab === v}">${t}</button>`
  ).join(
    ''
  )}</div><p class="hh">${esc(LANG.name)} · ${all.length} orders, ${all.filter(vrNew).length} not reviewed · ${
    ov
      ? `counting ${L.length} with these filters. Click a number to see those orders in Review.`
      : `showing ${L.length}. Keys: ↑ ↓ move · Enter next · → approve · ← deny · Q hear it.`
  }</p></div>
 <div class="orvfs">${ORV_F.filter(([k]) => !ov || !['shop', 'kind'].includes(k))
   .map(orvSel)
   .join(
     ''
   )}<label class="orvf orvq"><span>Search</span><input type="search" data-orvs value="${esc(ORV.f.s)}" placeholder="Words in the order or translation"></label></div>
 ${ov ? orvOv(all, L) : rev}</div>`;
  vrBarBind(stageEl);
  stageEl.querySelectorAll('[data-orvtab]').forEach(
    b =>
      (b.onclick = () => {
        ORV.tab = b.dataset.orvtab;
        orvDraw();
      })
  );
  stageEl.querySelectorAll('[data-orvg]').forEach(
    b =>
      (b.onclick = () => {
        const [shop, kind] = b.dataset.orvg.split('|');
        ORV.fs.rev = Object.assign({}, ORV.fs.ov, { shop, kind });
        ORV.tab = 'rev';
        ORV.i = 0;
        orvDraw();
      })
  );
  stageEl.querySelectorAll('[data-orvf]').forEach(
    el =>
      (el.onchange = () => {
        ORV.f[el.dataset.orvf] = el.value;
        ORV.i = 0;
        orvDraw();
      })
  );
  const q = stageEl.querySelector('[data-orvs]');
  if (q)
    q.oninput = () => {
      ORV.f.s = q.value;
      ORV.i = 0;
      clearTimeout(orvDraw.t);
      orvDraw.t = setTimeout(() => {
        orvDraw();
        const n = stageEl.querySelector('[data-orvs]');
        if (n) {
          n.focus();
          n.setSelectionRange(n.value.length, n.value.length);
        }
      }, 300);
    };
  stageEl
    .querySelectorAll('[data-orvr]')
    .forEach(r => (r.onclick = () => ((ORV.i = +r.dataset.orvr), orvDraw())));
  const yes = $('#orvyes'),
    no = $('#orvno'),
    say1 = $('#orvsay'),
    c = $('#orvc');
  if (yes) yes.onclick = () => orvMarkIt('ok');
  if (no) no.onclick = () => orvMarkIt('drop');
  if (say1) say1.onclick = () => orvSay(o);
  if (c)
    c.onchange = () => {
      const mk = o && vrMark(o);
      if (mk && !mk.file) orvSave(o, Object.assign({}, mk, { c: c.value.trim() }));
    };
  const on = stageEl.querySelector('tr.on');
  if (on) on.scrollIntoView({ block: 'nearest' });
}
// keep a mark in the shared review key (core/voiced.js), in the same shape as its own Approve / Drop
function orvSave(o, m) {
  const all = vrAll();
  all[vrCode(o)] = Object.assign({ at: new Date().toISOString().slice(0, 10), f: o.vf, v: o.v, t: o.t }, m);
  vrKeep(all);
}
function orvMarkIt(s) {
  const L = orvList(),
    o = L[ORV.i];
  if (!o) return;
  const m = vrMark(o);
  if (m && m.s === 'ok') return; // approved is final
  const c = (($('#orvc') || {}).value || '').trim();
  orvSave(o, s === 'ok' ? { s: 'ok', c } : { s: 'drop', why: c || 'Denied', c });
  // in a list that no longer holds it, the same place now shows the next one
  if (orvList().includes(o)) ORV.i++;
  orvDraw();
}
// the keys (only on this screen; never while typing in a filter or the comment)
document.addEventListener('keydown', e => {
  if (mode !== 'orv' || ORV.tab !== 'rev' || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
  const t = e.target;
  if (t && t.closest && t.closest('input,textarea,select,[contenteditable]')) {
    if (e.key === 'Enter' && t.id === 'orvc') t.blur(); // the comment is kept on change
    return;
  }
  if (document.querySelector('dialog[open]')) return;
  const L = orvList(),
    k = e.key;
  let done = true;
  if (k === 'ArrowDown' || k === 'Enter') ORV.i = Math.min(L.length - 1, ORV.i + 1);
  else if (k === 'ArrowUp') ORV.i = Math.max(0, ORV.i - 1);
  else if (k === 'ArrowRight') return void (e.preventDefault(), orvMarkIt('ok'));
  else if (k === 'ArrowLeft') return void (e.preventDefault(), orvMarkIt('drop'));
  else if (k === 'q' || k === 'Q') {
    e.preventDefault();
    orvSay(L[ORV.i]);
    return;
  } else done = false;
  if (done) {
    e.preventDefault();
    orvDraw();
  }
});

// ---------- this activity in the list (core/games.js) ----------
game('orv', {
  tab: 101,
  test: true,
  tag: 'Admin',
  name: 'Order review',
  short: 'Orders',
  // the header tile: a clipboard of orders with a tick and a cross
  art: '<rect width="64" height="64" fill="#2f5d62"/><rect x="15" y="12" width="34" height="42" rx="4" fill="#fff8ea"/><rect x="25" y="8" width="14" height="8" rx="2" fill="#c99a5b"/><path d="M21 26h14M21 35h14M21 44h10" stroke="#c7b8a0" stroke-width="2.4" stroke-linecap="round"/><path d="M38 25l3 3 5-6" stroke="#6f8f3a" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M39 33l6 6M45 33l-6 6" stroke="#e0473a" stroke-width="3" stroke-linecap="round"/>',
  icon: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 9h6M9 13h6M9 17h3"/>',
  tip: 'Go through all the Market’s orders in a table: filter, approve or deny',
  look: 'preview',
  open: () => orvOpen(),
  view: 'order_review'
});
