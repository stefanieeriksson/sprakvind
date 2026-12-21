// games/market-adapt.js: Adaptive Market (Test mode, Settings → Testing; her design, 22 Dec 2026): the mix of customers follows how you do.
// Five kinds: Single, Multi, Chatty/Decoy easy, Chatty/Decoy hard, DNA (as in the Customers band, games/market-harder.js).
// A ladder of mixes, written for 7 customers and scaled to the shift's size; the first is the start and the easiest it ever gets.
// After a shift: up one step with at least 6 of 7 right (a shift of 4: all 4) and every customer of the hardest kind in
// that shift right; down one step with 4 of 7 or fewer right. Running out of patience doesn't count either way.
// Per language (S.mk.ad); goods shops and the mixed market; a kind the shop has no orders of goes to the next easier
// one. Promotions count as without it. A kind picked in the Customers band wins over it.
const MAD_KINDS = ['single', 'multi', 'cde', 'cdh', 'dna'];
const MAD_LADDER = [
  [5, 1, 1, 0, 0],
  [4, 1, 2, 0, 0],
  [3, 1, 3, 0, 0],
  [3, 1, 2, 1, 0],
  [3, 0, 2, 2, 0],
  [2, 0, 2, 3, 0],
  [1, 0, 2, 3, 1],
  [1, 0, 1, 4, 1],
  [1, 0, 0, 4, 2]
];
const madOn = () => !!(S.petTest && S.mad);
const madSt = () => {
  const m = S.mk || (S.mk = {});
  if (!m.ad || typeof m.ad !== 'object') m.ad = { lv: 0 };
  m.ad.lv = Math.max(0, Math.min(MAD_LADDER.length - 1, m.ad.lv | 0));
  return m.ad;
};
// a step of the ladder for n customers: its share of 7, rounded by the largest remainders
function madCounts(lv, n) {
  const row = MAD_LADDER[lv],
    raw = row.map(x => (x * n) / 7),
    out = raw.map(Math.floor);
  let left = n - out.reduce((a, b) => a + b, 0);
  raw
    .map((x, i) => [x - Math.floor(x), i])
    .sort((a, b) => b[0] - a[0] || a[1] - b[1])
    .forEach(([, i]) => {
      if (left > 0) {
        out[i]++;
        left--;
      }
    });
  return out;
}
// which of the band's kinds a mix kind can be, among those the shop has
const madSubs = (k, c) =>
  (k === 'cde' ? ['ce', 'de'] : k === 'cdh' ? ['ch', 'dh'] : [k]).filter(x => (c[x] || 0) > 0);
// the shift's customers, in a random order: [{k: mix kind, sub: band kind}]
function madPlan(sh, cfg, n) {
  const c = kdCounts(sh, cfg),
    plan = [];
  madCounts(madSt().lv, n).forEach((m, i) => {
    let j = i;
    while (j > 0 && !madSubs(MAD_KINDS[j], c).length) j--;
    const subs = madSubs(MAD_KINDS[j], c);
    for (let q = 0; q < m; q++)
      plan.push({ k: MAD_KINDS[j], sub: subs[Math.floor(Math.random() * subs.length)] || 'single' });
  });
  // a real shuffle (mix() barely moves short lists, so the easy customers kept coming first)
  for (let i = plan.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [plan[i], plan[j]] = [plan[j], plan[i]];
  }
  return plan;
}
// at the start of a shift (mktGo)
function madStart(s, sh, cfg) {
  s.plan = s.mres = null;
  if (!madOn() || s.kd !== 'any' || !kdShop(sh)) return;
  s.plan = madPlan(sh, cfg, s.n);
  s.mres = [];
  if (!s.shelf) return; // a shop without a fixed shelf: each customer's shelf holds their order
  // The fixed shelf stays (her rule: every item keeps its place for the whole shift). The written kinds (chatty, decoy,
  // DNA) are picked now and the shelf is set up once around their items, topped up from the shop's own pick and sorted
  // as usual; Single and Multi are then made from that shelf. An order that wouldn't fit in 12 becomes a Single.
  const need = new Set();
  s.plan.forEach((p, i) => {
    if (p.sub === 'single' || p.sub === 'multi') return;
    const od = mkOrder(s.shop, i, false, s.used, null, null, 'kind:' + p.sub),
      cs = od ? od.lines.map(l => l.c) : [];
    if (!od || new Set([...need, ...cs]).size > 12) return void (p.sub = 'single');
    cs.forEach(c => need.add(c));
    p.od = od;
  });
  if (!need.size) return;
  const shelf = [...need];
  for (const c of s.shelf) if (shelf.length < 12 && !need.has(c)) shelf.push(c);
  s.shelf = shelfSort(s.shop, shelf);
}
// after serving (mkServe)
function madServed(s, ok, timeout) {
  if (s.plan && s.plan[s.i]) s.mres.push({ k: s.plan[s.i].k, ok: !!ok, to: !!timeout });
}
const madNum = (a, f) => MAD_KINDS.map(k => a.filter(x => x.k === k && f(x)).length);
// at the end of a shift (mktEnd): one step up or down, and what the test view shows
function madAfter(s) {
  if (!s || !s.plan || !s.mres) return;
  const st = madSt(),
    from = st.lv,
    an = s.mres.filter(x => !x.to),
    right = an.filter(x => x.ok).length,
    p = an.length ? right / an.length : 0,
    top = an.length ? Math.max(...an.map(x => MAD_KINDS.indexOf(x.k))) : -1,
    topOk = top >= 0 && an.filter(x => MAD_KINDS.indexOf(x.k) === top).every(x => x.ok);
  if (an.length && p >= 6 / 7 - 1e-9 && topOk) st.lv = Math.min(MAD_LADDER.length - 1, st.lv + 1);
  else if (an.length && p <= 4 / 7 + 1e-9) st.lv = Math.max(0, st.lv - 1);
  st.last = {
    n: madNum(s.mres, () => true),
    ok: madNum(s.mres, x => x.ok),
    to: madNum(s.mres, x => x.to),
    from,
    lv: st.lv
  };
  save();
}
const madTable = rows =>
  `<table><thead><tr><td></td><th>Single</th><th>Multi</th><th>C/D easy</th><th>C/D hard</th><th>DNA</th></tr></thead><tbody>${rows
    .map(([lab, a]) => `<tr><th scope="row">${lab}</th>${a.map(x => `<td>${x}</td>`).join('')}</tr>`)
    .join('')}</tbody></table>`;
// on the shift report: what this shift had, what was right, and the next shift's mix (same size)
function madEnd(s) {
  const l = s && s.plan && madSt().last;
  if (!l) return '';
  const st = madSt(),
    mv = l.lv > l.from ? 'up a step' : l.lv < l.from ? 'down a step' : 'same step';
  return `<div class="madv mkmadv"><b>Adaptive</b> <span class="hh">step ${l.from + 1} → ${l.lv + 1} of ${MAD_LADDER.length} (${mv})</span>${madTable(
    [
      ['This shift', l.n],
      ['Right', l.n.map((x, i) => (x ? l.ok[i] : '–'))],
      ['Next', madCounts(st.lv, s.sn ? 7 : s.n)]
    ]
  )}</div>`;
}
// the test view on the Market's start screen: next / just played / right, by kind
function madView(cfg) {
  if (!madOn()) return '';
  const st = madSt(),
    l = st.last;
  return `<div class="madv"><b>Adaptive</b> <span class="hh">step ${st.lv + 1} of ${MAD_LADDER.length}</span>${madTable(
    [['Next', madCounts(st.lv, cfg.n || 7)]].concat(
      l
        ? [
            ['Just played', l.n],
            ['Right', l.n.map((x, i) => (x ? l.ok[i] : '–'))]
          ]
        : []
    )
  )}</div>`;
}
