// games/order-review.js: Order review (Test mode, Admin; her design, 22 Dec 2026): every voiced order of the language being played, as a table to filter and mark.
// One row per order: shop, kind, voice, the order and its translation, what it asks for, the DNA words, old or new, the
// mark and her comment. Filters on all of them (and word count, number of things, a number above 1, colour or size, a
// text search). Keys on the highlighted row: ↑ / ↓ the one before / the next, Enter the next, → Approve, ← Deny, Q hear it.
// Approved is final (no undo; the recipes leave approved orders alone); a denied one can still be approved. The marks
// are the shared ones of core/voiced.js (browser key, Export all / Export drops), with her comment in "c"; Claude
// applies the export: denied orders go to languages/<code>/voiced/bad_examples/ (ids x_<id>_<date>), approved get "ok".
const ORV = {
  i: 0,
  f: { shop: '', kind: '', voice: '', src: '', st: 'new', n: '', q: '', cs: '', wc: '', dna: '', s: '' }
};
const ORV_KIND = {
  single: 'Single',
  multi: 'Combo',
  ce: 'Chatty easy',
  de: 'Decoy easy',
  ch: 'Chatty hard',
  dh: 'Decoy hard',
  dna: 'DNA'
};
const orvShops = () => SHOPS.filter(s => goodsShop(s));
const orvAll = () =>
  orvShops().flatMap(s =>
    (MKV[mkvKey(s.id)] || []).map(o => {
      // the Market may have loaded a shop first: say which shop and file each order is from
      if (!o.vs) o.vs = s.id;
      if (!o.vf) o.vf = 'market-' + s.id;
      return o;
    })
  );
const orvVoice = o => String(o.v || '').split('@')[0];
const orvWords = o =>
  String(o.t || '')
    .split(/\s+/)
    .filter(Boolean).length;
const orvSrc = o => (o.src === 'bar1' ? 'new' : 'old');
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
  if (!need.length) return null;
  return Promise.all(
    need.map(s =>
      window.palLoadVoiced(LANG.code, 'market-' + s.id).then(
        d =>
          (MKV[mkvKey(s.id)] = ((d && d.orders) || [])
            .filter(o => o && o.t && !o.drop)
            .map(o => ({ ...o, vt: o.t, vf: 'market-' + s.id, vs: s.id }))),
        () => (MKV[mkvKey(s.id)] = [])
      )
    )
  );
}
function orvList() {
  const f = ORV.f,
    s = f.s.trim().toLowerCase();
  return orvAll().filter(o => {
    const its = o.items || [];
    if (f.shop && o.vs !== f.shop) return false;
    if (f.kind && ordKind(o) !== f.kind) return false;
    if (f.voice && orvVoice(o) !== f.voice) return false;
    if (f.src && orvSrc(o) !== f.src) return false;
    if (f.st && orvSt(o) !== f.st) return false;
    if (f.n === '1' && its.length !== 1) return false;
    if (f.n === '2' && its.length < 2) return false;
    if (f.q === 'y' && !its.some(i => +i.q > 1)) return false;
    if (f.q === 'n' && its.some(i => +i.q > 1)) return false;
    if (f.cs === 'y' && !its.some(i => i.col || i.size)) return false;
    if (f.cs === 'n' && its.some(i => i.col || i.size)) return false;
    const w = orvWords(o);
    if (f.wc === 's' && w > 15) return false;
    if (f.wc === 'm' && (w < 16 || w > 25)) return false;
    if (f.wc === 'l' && w < 26) return false;
    if (f.dna && !(o.dna || []).includes(f.dna)) return false;
    if (s && !(String(o.t) + ' ' + String(o.en || '') + ' ' + String(o.id || '')).toLowerCase().includes(s))
      return false;
    return true;
  });
}
const orvAsks = o =>
  (o.items || [])
    .map(
      it =>
        `${+it.q || 1} × ${[it.col, it.size].filter(Boolean).join(' ')}${it.col || it.size ? ' ' : ''}${it.w}`
    )
    .join(', ');
const orvSel = (k, label, opts) =>
  `<label class="orvf"><span>${label}</span><select data-orvf="${k}">${opts
    .map(([v, t]) => `<option value="${esc(v)}"${ORV.f[k] === v ? ' selected' : ''}>${esc(t)}</option>`)
    .join('')}</select></label>`;
const orvStTxt = o => {
  const m = vrMark(o);
  return !m ? '' : m.s === 'ok' ? 'Approved' : 'Denied';
};
function orvDraw() {
  if (!orvShops().length)
    return void (stageEl.innerHTML = '<p class="pvwait">No shops in this language.</p>');
  const wait = orvLoad();
  if (wait) {
    stageEl.innerHTML = '<p class="pvwait" role="status">Loading the orders…</p>';
    return void wait.then(() => mode === 'orv' && orvDraw());
  }
  const all = orvAll(),
    L = orvList(),
    uniq = a => [...new Set(a)].filter(Boolean).sort((x, y) => x.localeCompare(y));
  ORV.i = Math.max(0, Math.min(ORV.i, L.length - 1));
  const o = L[ORV.i],
    m = o && vrMark(o);
  stageEl.innerHTML = `<div class="orv"><div class="orvh"><h3>Order review</h3><p class="hh">${esc(LANG.name)} · ${all.length} voiced orders, ${all.filter(vrNew).length} not reviewed · showing ${L.length}. Keys: ↑ ↓ move · Enter next · → approve · ← deny · Q hear it.</p></div>
 <div class="orvfs">${orvSel('st', 'Status', [
   ['new', 'Not reviewed'],
   ['ok', 'Approved'],
   ['drop', 'Denied'],
   ['', 'All']
 ])}${orvSel('shop', 'Shop', [['', 'All shops']].concat(orvShops().map(s => [s.id, s.es])))}${orvSel(
   'kind',
   'Kind',
   [['', 'All kinds']].concat(Object.entries(ORV_KIND))
 )}${orvSel('voice', 'Voice', [['', 'All voices']].concat(uniq(all.map(orvVoice)).map(v => [v, v])))}${orvSel(
   'src',
   'Old / new',
   [
     ['', 'Both'],
     ['new', 'New'],
     ['old', 'Old']
   ]
 )}${orvSel('n', 'Things', [
   ['', 'Any'],
   ['1', 'One'],
   ['2', 'Two or more']
 ])}${orvSel('q', 'Number above 1', [
   ['', 'Any'],
   ['y', 'Yes'],
   ['n', 'No']
 ])}${orvSel('cs', 'Colour or size', [
   ['', 'Any'],
   ['y', 'Yes'],
   ['n', 'No']
 ])}${orvSel('wc', 'Words', [
   ['', 'Any'],
   ['s', 'Up to 15'],
   ['m', '16–25'],
   ['l', '26 or more']
 ])}${orvSel('dna', 'DNA word', [['', 'Any']].concat(uniq(all.flatMap(x => x.dna || [])).map(w => [w, w])))}<label class="orvf orvq"><span>Search</span><input type="search" data-orvs value="${esc(ORV.f.s)}" placeholder="Words in the order or translation"></label></div>
 ${
   o
     ? `<div class="orvcur"><p class="orvt" lang="${LANG.code}">${esc(o.t)}</p><p class="orve">${esc(o.en || '')}</p>
  <div class="orvact"><input type="text" id="orvc" value="${esc((m && m.c) || '')}" placeholder="Comment (optional)" aria-label="Comment">${
    m && m.s === 'ok'
      ? '<span class="orvok">Approved</span>'
      : `<button type="button" class="sec" id="orvno">← Deny</button><button type="button" class="pri" id="orvyes">Approve →</button>`
  }<button type="button" class="sec" id="orvsay">Q Hear it</button></div></div>`
     : ''
 }
 <div class="orvtw"><table class="orvtb"><thead><tr><th>Shop</th><th>Kind</th><th>Voice</th><th>Order</th><th>Asks for</th><th>DNA</th><th>Old / new</th><th>Status</th><th>Comment</th></tr></thead><tbody>${L.map(
   (x, i) => {
     const mk = vrMark(x);
     return `<tr data-orvr="${i}"${i === ORV.i ? ' class="on" aria-selected="true"' : ''}><td lang="${LANG.code}">${esc((SHOPS.find(s => s.id === x.vs) || {}).es || x.vs)}</td><td>${esc(ORV_KIND[ordKind(x)] || '')}</td><td>${esc(orvVoice(x))}</td><td><span lang="${LANG.code}">${esc(x.t)}</span><small>${esc(x.en || '')}</small></td><td lang="${LANG.code}">${esc(orvAsks(x))}</td><td lang="${LANG.code}">${esc((x.dna || []).join(', '))}</td><td>${orvSrc(x) === 'new' ? 'New' : 'Old'}</td><td class="orvs-${orvSt(x)}">${orvStTxt(x)}</td><td>${esc((mk && mk.c) || '')}</td></tr>`;
   }
 ).join('')}</tbody></table>${L.length ? '' : '<p class="orvdone">No orders match these filters.</p>'}</div>
 <div class="orvfoot">${vrBar()}</div></div>`;
  vrBarBind(stageEl);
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
  if (say1) say1.onclick = () => o && say(o.t);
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
  if (mode !== 'orv' || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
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
    if (L[ORV.i]) say(L[ORV.i].t);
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
  tip: 'Go through the Market’s voiced orders in a table: filter, approve or deny',
  look: 'preview',
  open: () => orvOpen(),
  view: 'order_review'
});
