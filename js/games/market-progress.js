// games/market-progress.js: Market promotions: start at the Café and earn the next shop, one at a time.
//
// Rules (Dec 2026, the owner's design):
// - The path is MK_PATH (shops the language doesn't have are skipped). You work at every shop up to S.mk.p.at.
// - To be promoted from your newest shop: one perfect shift (every customer happy) of each size there:
//   XS (4), 7, 12, 20 and Surprise (any length). Not in a row; perfect shifts are remembered per shop.
// - At most one promotion per 48 hours (counted from the last promotion; the first has no wait).
// - "Harder promotion" (Settings, S.mhard): also every word pack the newest shop uses (the packs the left panel
//   shows for it, shopGroups) must be Solid. Losing Solid later never takes a promotion away.
// - A promotion also unlocks the new shop's word packs (promoPacks in core/progression.js).
// - "Open all markets" (Settings, S.mopen) lets you play any shop; while it is on, shifts don't count toward
//   promotion (her choice, 13 Dec 2026: the progress isn't shown then). Switch it off and you carry on where you were.
// - Phones stop at the Mixed market until the services work there (phoneServOff).
// - Progress is per language (S.mk is in PERL).
const MK_PATH = [
  'cafe',
  'ani',
  'fruta',
  'casa',
  'ciudad',
  'oficina',
  'ropa',
  'muebles',
  'wild', // Dec 2026: the exotic animal shop (saves past it are moved on a step: core/moves.js)
  'toys', // Dec 2026: toys & sports (the same)
  'mix',
  'reservas',
  'billetes',
  'farmacia',
  'fix', // Dec 2026: the fix-it service (games/market-fix.js)
  'resto' // Dec 2026: the restaurant (games/market-resto.js)
];
const MK_SIZES = [4, 7, 12, 20, 0]; // 0 = Surprise
const MK_WAIT = 2 * DAY;
const mkP = () => {
  if (!S.mk || typeof S.mk !== 'object') S.mk = {};
  if (!S.mk.p || typeof S.mk.p !== 'object') S.mk.p = { at: 0, t: 0, done: {} };
  S.mk.p.done = S.mk.p.done || {};
  return S.mk.p;
};
const mkPath = () => MK_PATH.filter(id => SHOPS.some(s => s.id === id));
const mkShop = id => SHOPS.find(s => s.id === id);
const mkCur = () => mkPath()[Math.min(mkP().at, mkPath().length - 1)];
// the shops you work at now (all of them with "Open all markets")
const mkHave = () => mkPath().slice(0, mkP().at + 1);
const mkOpen = id => !!S.mopen || !MK_PATH.includes(id) || mkHave().includes(id);
// the next shop on the path, or null (the end, or a service on a phone)
function mkNext() {
  const id = mkPath()[mkP().at + 1];
  if (!id) return null;
  if (phoneServOff() && (mkShop(id) || {}).cat === 'service') return null;
  return id;
}
// where you are toward the next promotion
function mkNeed() {
  const p = mkP(),
    cur = mkCur(),
    d = p.done[cur] || {},
    sizes = MK_SIZES.map(n => ({ n, ok: !!d[n] })),
    shifts = sizes.every(x => x.ok),
    wait = p.t ? Math.max(0, p.t + MK_WAIT - Date.now()) : 0,
    packs = S.mhard
      ? [...shopGroups(mkShop(cur), new Set())].filter(o => !fam(tPack(o)).dna && status(o) !== 'solid')
      : [];
  return { cur, next: mkNext(), sizes, shifts, wait, packs, ready: shifts && !wait && !packs.length };
}
let mkPromoPk = []; // word packs the last promotion unlocked, for its badge
// promote if everything is met (after a shift, and when the Market opens: the wait may have run out meanwhile)
function mkPromote() {
  const nx = mkNext();
  if (!nx || !mkNeed().ready) return null;
  const p = mkP();
  p.at++;
  p.t = Date.now();
  mkPromoPk = promoPacks(nx); // the new shop's word packs come with the promotion (core/progression.js)
  save();
  track('market_promotion', { game: 'market', sub_game: nx });
  return nx;
}
// after a shift: remember a perfect one (by size, in any shop), then try a promotion
function mkAfterShift(s) {
  if (!s || !s.n || S.mopen) return null; // Open all markets: nothing counts
  if (s.right === s.n) {
    const p = mkP();
    (p.done[s.shop] = p.done[s.shop] || {})[s.sn ? 0 : s.n] = 1;
    save();
  }
  const nx = mkPromote();
  if (nx) madPromoted(nx, s); // Adaptive: 2 steps down for the new shop's words, unless… (games/market-adapt.js)
  return nx;
}
const mkSizeName = n => (n === 0 ? '?' : n === 4 ? 'XS' : String(n));
const mkWaitTxt = ms => {
  const h = Math.ceil(ms / 36e5);
  return h > 24 ? `${Math.floor(h / 24)} d ${h % 24} h` : `${h} h`;
};
// the start screen's "next promotion" part: status (ticks, then packs or the wait) and the locked next shop
function mkNextHTML(card) {
  const st = mkNeed();
  if (!st.next) return '';
  const nx = mkShop(st.next),
    cur = mkShop(st.cur),
    ticks = st.sizes
      .map(
        x =>
          `<li class="${x.ok ? 'ok' : ''}"><span aria-hidden="true">${x.ok ? '✓' : ''}</span>${mkSizeName(x.n)}</li>`
      )
      .join('');
  let more = '';
  if (st.shifts && st.packs.length)
    more =
      `<p class="mkpk">Harder promotion: get these word packs to Solid first: <b>${st.packs.map(o => esc((FAM.find(f => f.id === o) || {}).en || o)).join(', ')}</b></p>` +
      `<div class="pnow">${[
        ['cards', 'the Study Hall'],
        ['run', 'the Arcade'],
        ['bet', 'the Casino']
      ]
        .map(
          ([m, n]) =>
            `<button type="button" class="pnb g-${m}" data-pk="${m}" title="Practise these packs in ${n}" aria-label="Practise these packs in ${n}"><span class="gi" aria-hidden="true">${gameSVG(m)}</span></button>`
        )
        .join('')}</div>`;
  else if (st.shifts && st.wait)
    more = `<p class="mkpk">All done. Your promotion can come in <b>${mkWaitTxt(st.wait)}</b>.</p>`;
  return (
    `<div class="mkprog" role="group" aria-label="Your next promotion"><h5>Next promotion</h5>` +
    `<p>One perfect shift (every customer happy) of each size at <b lang="${LANG.code}">${esc(cur.es)}</b>:</p>` +
    `<ul class="mkticks">${ticks}</ul>${more}</div>` +
    `<div class="shopg mknextg">${card(nx, true)}</div>`
  );
}
// the start screen's practise buttons for the packs still to get Solid
function mkBindNext(root) {
  root.querySelectorAll('[data-pk]').forEach(
    b =>
      (b.onclick = () => {
        const gs = new Set(mkNeed().packs);
        practiseShift(
          b.dataset.pk,
          C.filter(c => gs.has(c.o) && wordLv(c) !== 'solid')
        );
      })
  );
}
// the promotion badge on a shift's end card (or at the top of the start screen when the wait ran out meanwhile)
const mkBadge = id =>
  `<div class="mkpromo" role="status"><span class="mkpst" aria-hidden="true">★</span><div><b>Employee of the month!</b><span>You’ve been promoted: you now also work at <b lang="${LANG.code}">${esc((mkShop(id) || {}).es || id)}</b>.${mkPromoPk.length ? ` New word ${mkPromoPk.length === 1 ? 'pack' : 'packs'}: ${esc(packNames(mkPromoPk))}.` : ''}</span></div></div>`;
