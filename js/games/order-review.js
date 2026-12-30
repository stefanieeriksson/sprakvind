// games/order-review.js: Order review (Test mode, Admin; her design, 22 Dec 2026): go through a shop's voiced orders one by one and mark them.
// Replaces the Market's "Voiced only". Each order shows its kind, voice, text, translation, what it asks for (and, for
// DNA, the small words and why); Approve or Drop (with a reason) and Undo work as everywhere (core/voiced.js), so the
// marks and Export all / Export drops are the same. Shows the goods shops of the language being played; Unmarked or All.
const ORV = { shop: '', all: false, i: 0 };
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
const orvList = () =>
  (MKV[mkvKey(ORV.shop)] || []).filter(o => !vrDropped(o) || ORV.all).filter(o => ORV.all || vrNew(o));
function orvOpen() {
  inProg = null;
  look('preview');
  if (!orvShops().some(s => s.id === ORV.shop)) ORV.shop = (orvShops()[0] || {}).id || '';
  ORV.i = 0;
  orvDraw();
}
function orvDraw() {
  if (!ORV.shop) return void (stageEl.innerHTML = '<p class="pvwait">No shops in this language.</p>');
  if (!MKV[mkvKey(ORV.shop)]) {
    stageEl.innerHTML = '<p class="pvwait" role="status">Loading the orders…</p>';
    return void window
      .palLoadVoiced(LANG.code, 'market-' + ORV.shop)
      .then(
        d =>
          (MKV[mkvKey(ORV.shop)] = ((d && d.orders) || [])
            .filter(o => o && o.t)
            .map(o => ({ ...o, vt: o.t, vf: 'market-' + ORV.shop }))),
        () => (MKV[mkvKey(ORV.shop)] = [])
      )
      .then(() => mode === 'orv' && orvDraw());
  }
  const L = orvList(),
    all = MKV[mkvKey(ORV.shop)] || [];
  ORV.i = Math.max(0, Math.min(ORV.i, L.length - 1));
  const o = L[ORV.i],
    sh = SHOPS.find(s => s.id === ORV.shop),
    items = o
      ? (o.items || [])
          .map(it => {
            const c = itemOf(it.w);
            return `<li>${c ? `<span class="orvpic" aria-hidden="true">${goodsPic(c)}</span>` : ''}<b>${+it.q || 1} × <span lang="${LANG.code}">${esc(it.w)}</span></b>${it.col ? ` <small>${esc(it.col)}</small>` : ''}${it.size ? ` <small>${esc(it.size)}</small>` : ''}</li>`;
          })
          .join('')
      : '';
  stageEl.innerHTML = `<div class="orv"><div class="orvh"><h3>Order review</h3><p class="hh">${LANG.name} · the voiced orders, one by one. ${all.length} in this shop, ${all.filter(vrNew).length} not marked yet.</p></div>
 <div class="orvbar"><span class="hseg" role="group" aria-label="Shop">${orvShops()
   .map(
     s =>
       `<button type="button" data-orvs="${s.id}" aria-pressed="${s.id === ORV.shop}" lang="${LANG.code}">${esc(s.es)}</button>`
   )
   .join(
     ''
   )}</span><span class="hseg" role="group" aria-label="Which"><button type="button" data-orva="0" aria-pressed="${!ORV.all}">Unmarked</button><button type="button" data-orva="1" aria-pressed="${ORV.all}">All</button></span></div>
 ${
   o
     ? `<article class="orvc"><p class="orvk"><b>${esc(ORV_KIND[ordKind(o)] || '')}</b> · ${esc(String(o.v || '').split('@')[0])} · <span class="mono">${esc(o.id || '')}</span> <span class="orvn">${ORV.i + 1} of ${L.length}</span></p>
  <p class="orvt" lang="${LANG.code}">${esc(o.t)}</p><p class="orve">${esc(o.en || '')}</p>
  <ul class="orvi">${items}</ul>${o.dna ? `<p class="orvd"><b>Small words:</b> <span lang="${LANG.code}">${esc(o.dna.join(', '))}</span>${o.why ? ` · ${esc(o.why)}` : ''}</p>` : ''}
  <div class="orvm">${vrTag(o, o.vf)}</div>
  <div class="orvnav"><button type="button" class="sec" id="orvp"${ORV.i ? '' : ' disabled'}>Previous</button><button type="button" class="pri" id="orvx"${ORV.i < L.length - 1 ? '' : ' disabled'}>Next</button></div></article>`
     : `<p class="orvdone">${all.length ? 'Every order in this shop is marked.' : 'This shop has no voiced orders yet.'}</p>`
 }
 <div class="orvfoot">${vrBar()}</div></div>`;
  if (o)
    vrBind(stageEl, [o], () => {
      // after a mark: the next one (in Unmarked the list shrinks, so the same place shows the next)
      if (ORV.all) ORV.i++;
      orvDraw();
    });
  vrBarBind(stageEl);
  stageEl
    .querySelectorAll('[data-orvs]')
    .forEach(b => (b.onclick = () => ((ORV.shop = b.dataset.orvs), (ORV.i = 0), orvDraw())));
  stageEl
    .querySelectorAll('[data-orva]')
    .forEach(b => (b.onclick = () => ((ORV.all = b.dataset.orva === '1'), (ORV.i = 0), orvDraw())));
  const p = $('#orvp'),
    x = $('#orvx');
  if (p) p.onclick = () => (ORV.i--, orvDraw());
  if (x) x.onclick = () => (ORV.i++, orvDraw());
}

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
  tip: 'Go through the Market’s voiced orders one by one and mark them',
  look: 'preview',
  open: () => orvOpen(),
  view: 'order_review'
});
