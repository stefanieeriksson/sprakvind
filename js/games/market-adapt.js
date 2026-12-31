// games/market-adapt.js: The Market's Order type (her design, 22 Dec 2026): Adaptive (the default) or order types picked by hand.
// Goods shops and the mixed market; the ticket office keeps its own Chatty / Decoy switches (games/market-harder.js).
//
// Five kinds of customer: Single, Multi, C/D easy (chatty and decoy orders), C/D hard (hard chatty and decoy), DNA.
// Adaptive: a ladder of 9 steps, written out for 4, 7, 12 and 20 customers (her numbers for DNA: from step 6 in every size;
// at step 5 one in 12 and two in 20; in 20 one more each step; four at step 9 in 12). Other sizes ("?") use the nearest
// of 7, 12 and 20, scaled. Down a step after any shift with 4 of 7 or fewer (running out of patience counts neither
// way). Up (her rules, 22 Dec 2026), by the first round's level:
//   Starting Out and Fishing: never by itself; the shift report asks "Want more of the difficult orders?" (Yes = one
//     step up; No = not again that day). XS never asks; a shift of 5–9 asks after 2 perfect ones in a row (every
//     customer served right, so running out of patience spoils it; XS shifts neither count nor break the run); a
//     shift of 10 or more asks with at most 1 customer not served right.
//   Following: up by itself with at least 6 of 7 right and every customer of the hardest kind right; never after XS.
//   Wizard: the same, and after XS with all 4 right.
// The step is per shop (her call, 22 Dec 2026; S.mk.ad.s): a shop that has none yet uses S.mk.ad.lv (the first
// round's start, or the one step everyone had before). The first round sets the start: Starting Out 1, Fishing 2,
// Following 5, Wizard 7.
// By hand: Single, Combos, Chatty (C/D easy) and Complex (C/D hard and DNA), picked together; the customers are split
// about equally between them (a weight per type, 1 at first). After 2 shifts in a row that point the same way the shift
// report proposes harder (first the next order type, then more of the hardest one) or easier (the other way round); a
// "no" stops the asking for that day.
// Labels under the pictures: Auto = per word for Starting Out (as before), off for everyone else; the report proposes
// turning them off after 2 good shifts with them on, and on after a weak shift without them (also in Adaptive).
// A kind the shop has no orders of becomes the next easier one that it has. The fixed shelf stays: the written orders
// are picked at the start and the shelf is set up around them. Every shift counts toward promotion. A promotion gives
// the new shop the step of the shop it was earned in minus 2 (the mixed market: the highest step minus 2), unless the
// player is a Wizard or already knows the new shop's main pack (madPromoted).
// Per language: the steps, the proposals' counts and "no" days in S.mk.ad; the types picked in the setup (cfg.ot, cfg.ow).
const MAD_KINDS = ['single', 'multi', 'cde', 'cdh', 'dna'];
const MAD_STEPS = 9;
const MAD_TABLE = {
  // XS: gentler than the bigger sizes (her table, 22 Dec 2026)
  4: [
    [3, 0, 1, 0, 0],
    [3, 1, 0, 0, 0],
    [3, 1, 0, 0, 0],
    [2, 1, 1, 0, 0],
    [1, 2, 1, 0, 0],
    [2, 1, 1, 0, 0],
    [1, 0, 1, 1, 1],
    [1, 1, 0, 1, 1],
    [1, 0, 0, 2, 1]
  ],
  7: [
    [5, 1, 1, 0, 0],
    [4, 1, 2, 0, 0],
    [3, 1, 3, 0, 0],
    [3, 1, 2, 1, 0],
    [3, 0, 2, 2, 0],
    [2, 0, 2, 2, 1],
    [1, 0, 2, 2, 2],
    [1, 0, 1, 3, 2],
    [1, 0, 0, 3, 3]
  ],
  12: [
    [8, 2, 2, 0, 0],
    [7, 2, 3, 0, 0],
    [5, 2, 5, 0, 0],
    [5, 2, 3, 2, 0],
    [4, 1, 3, 3, 1],
    [3, 1, 3, 3, 2],
    [2, 0, 3, 4, 3],
    [2, 0, 2, 5, 3],
    [2, 0, 1, 5, 4]
  ],
  20: [
    [14, 3, 3, 0, 0],
    [11, 3, 6, 0, 0],
    [9, 3, 8, 0, 0],
    [8, 3, 6, 3, 0],
    [7, 2, 5, 4, 2],
    [5, 1, 5, 6, 3],
    [3, 0, 5, 8, 4],
    [3, 0, 4, 8, 5],
    [3, 0, 2, 9, 6]
  ]
};
const MAD_FROM_FR = { noob: 0, fishing: 1, following: 4, home: 6 }; // the first round's level → the start step
// the order types picked by hand: [id, name, the kinds of customer they stand for]
const OT = [
  ['single', 'Single', ['single']],
  ['combo', 'Combos', ['multi']],
  ['chatty', 'Chatty', ['ce', 'de']],
  ['complex', 'Complex', ['ch', 'dh', 'dna']]
];
const otOf = cfg => (cfg && cfg.ot && cfg.ot !== 'adaptive' ? cfg.ot : 'adaptive');
const otList = cfg =>
  otOf(cfg) === 'adaptive' ? [] : OT.map(o => o[0]).filter(id => otOf(cfg).split('+').includes(id));
const otW = (cfg, id) => Math.max(1, Math.min(4, ((cfg && cfg.ow) || {})[id] | 0 || 1));
const madSt = () => {
  const m = S.mk || (S.mk = {});
  if (!m.ad || typeof m.ad !== 'object') m.ad = { lv: 0 };
  m.ad.lv = Math.max(0, Math.min(MAD_STEPS - 1, m.ad.lv | 0));
  return m.ad;
};
// the step per shop; a shop without one uses ad.lv
const madClamp = v => Math.max(0, Math.min(MAD_STEPS - 1, v | 0));
const madLv = id => {
  const st = madSt();
  return id && st.s && id in st.s ? madClamp(st.s[id]) : st.lv;
};
const madSet = (id, v) => {
  const st = madSt();
  if (id) (st.s || (st.s = {}))[id] = madClamp(v);
  else st.lv = madClamp(v);
};
const madTop = () => Math.max(madSt().lv, ...Object.values(madSt().s || {}).map(madClamp));
// the first round sets where Adaptive starts (games/first-round.js)
function madFromFirst(c) {
  if (!(c in MAD_FROM_FR)) return;
  const st = madSt();
  st.lv = MAD_FROM_FR[c];
  delete st.s;
  delete st.pk;
  delete st.last;
}
// a step for n customers: its own row for 4, 7, 12 and 20; otherwise the nearest of 7, 12, 20 scaled (largest remainders)
function madCounts(lv, n) {
  if (MAD_TABLE[n]) return MAD_TABLE[n][lv].slice();
  const base = n <= 9 ? 7 : n <= 16 ? 12 : 20,
    raw = MAD_TABLE[base][lv].map(x => (x * n) / base),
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
// the kinds of customer in the order the fallback walks down: a missing kind becomes the next easier one the shop has
const MAD_SUBS = [['single'], ['multi'], ['ce', 'de'], ['ch', 'dh'], ['dna']];
const madKindOf = sub => (sub === 'ce' || sub === 'de' ? 'cde' : sub === 'ch' || sub === 'dh' ? 'cdh' : sub);
function madSub(c, j) {
  for (; j >= 0; j--) {
    const subs = MAD_SUBS[j].filter(x => (c[x] || 0) > 0);
    if (subs.length) return subs[Math.floor(Math.random() * subs.length)];
  }
  return 'single';
}
const madShuffle = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
// Adaptive: the step's mix
function madPlan(sh, cfg, n) {
  const c = kdCounts(sh, cfg),
    plan = [];
  madCounts(madLv(sh.id), n).forEach((m, i) => {
    for (let q = 0; q < m; q++) {
      const sub = madSub(c, i);
      plan.push({ k: madKindOf(sub), sub });
    }
  });
  return madShuffle(plan);
}
// by hand: the types picked, about equally (by weight); each customer one of the type's kinds the shop has
function otPlan(sh, cfg, n) {
  const c = kdCounts(sh, cfg),
    ts = otList(cfg),
    bag = madShuffle(ts.flatMap(id => Array(otW(cfg, id)).fill(id))),
    plan = [];
  for (let i = 0; i < n; i++) {
    const t = OT.find(o => o[0] === bag[i % bag.length]),
      own = t[2].filter(x => (c[x] || 0) > 0),
      sub = own.length
        ? own[Math.floor(Math.random() * own.length)]
        : madSub(c, MAD_SUBS.findIndex(g => g.includes(t[2][0])) - 1);
    plan.push({ k: madKindOf(sub), sub });
  }
  return madShuffle(plan);
}
// at the start of a shift (mktGo): the plan, and the fixed shelf set up around the written orders
function madStart(s, sh, cfg) {
  s.plan = s.mres = null;
  if (!kdShop(sh)) return;
  s.ad = otOf(cfg) === 'adaptive';
  s.plan = s.ad ? madPlan(sh, cfg, s.n) : otPlan(sh, cfg, s.n);
  s.mres = [];
  if (!s.shelf) return; // a shop without a fixed shelf: each customer's shelf holds their order
  // the written kinds (chatty, decoy, DNA) are picked now, the shelf is set up around them, topped up from the shop's
  // own pick and sorted as usual; an order that wouldn't fit in 12 becomes a Single
  const need = new Set();
  s.plan.forEach((p, i) => {
    if (p.sub === 'single' || p.sub === 'multi') return;
    const od = mkOrder(s.shop, i, false, s.used, null, null, 'kind:' + p.sub),
      cs = od ? od.lines.map(l => l.c) : [];
    if (!od || new Set([...need, ...cs]).size > 12)
      return void Object.assign(p, { k: 'single', sub: 'single' });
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
// labels under the pictures: what Auto means now (games/market.js shelfLab)
const madNoob = () => !S.fr || !S.fr.c || S.fr.c === 'noob';
const madLabels = () => {
  const v = hideOf('mkt', 'labels');
  return v === 'on' ? 'on' : v === 'off' ? 'off' : madNoob() ? 'word' : 'off';
};
// at the end of a shift (mktEnd): Adaptive's step, the proposals, and what the report shows
function madAfter(s) {
  if (!s || !s.plan || !s.mres) return;
  const st = madSt(),
    id = s.shop,
    from = madLv(id),
    an = s.mres.filter(x => !x.to),
    right = an.filter(x => x.ok).length,
    p = an.length ? right / an.length : 0,
    top = an.length ? Math.max(...an.map(x => MAD_KINDS.indexOf(x.k))) : -1,
    good =
      an.length > 0 &&
      p >= 6 / 7 - 1e-9 &&
      top >= 0 &&
      an.filter(x => MAD_KINDS.indexOf(x.k) === top).every(x => x.ok),
    weak = an.length > 0 && p <= 4 / 7 + 1e-9,
    day = today(),
    n = s.mres.length,
    miss = n - right, // not served right, running out of patience included
    cls = (S.fr && S.fr.c) || 'noob';
  s.offers = [];
  if (s.ad) {
    let lv = from;
    if (cls === 'noob' || cls === 'fishing') {
      // Starting Out and Fishing: a question instead of a step (her rules, 22 Dec 2026)
      const pk = st.pk || (st.pk = {});
      let ask = false;
      if (n >= 10) {
        ask = miss <= 1;
        if (!ask) pk[id] = 0;
      } else if (n > 4) {
        pk[id] = n > 0 && miss === 0 ? (pk[id] | 0) + 1 : 0;
        ask = pk[id] >= 2;
      }
      if (weak) lv = from - 1;
      else if (ask && from < MAD_STEPS - 1 && st.no !== day) {
        pk[id] = 0;
        s.offers.push({
          q: 'Want more of the difficult orders?',
          ok: () => {
            madSet(id, madLv(id) + 1);
            save();
          }
        });
      }
    } else if (good && !(n <= 4 && cls === 'following')) lv = from + 1;
    else if (weak) lv = from - 1;
    madSet(id, lv);
  }
  // by hand: 2 shifts in a row the same way → propose harder / easier (not again that day after a "no")
  if (!s.ad) {
    st.up = good ? (st.up | 0) + 1 : 0;
    st.dn = weak ? (st.dn | 0) + 1 : 0;
    if (st.no !== day) {
      const h = otHarder(s.cfg),
        e = otEasier(s.cfg);
      // the question doesn't name the order types (players needn't know them; her call): the game picks the change
      if (st.up >= 2 && h)
        s.offers.push({ q: 'You’re doing well. Want it a bit more challenging?', ok: h.ok });
      else if (st.dn >= 2 && e) s.offers.push({ q: 'Want it a bit easier?', ok: e.ok });
      if (s.offers.length) st.up = st.dn = 0;
    }
  }
  // labels: off after 2 good shifts with them on; on after a weak shift without them (in Adaptive too)
  const lab = madLabels();
  st.lup = good && lab !== 'off' ? (st.lup | 0) + 1 : 0;
  if (st.lno !== day) {
    if (st.lup >= 2) {
      s.offers.push({ q: 'You know these words well. Hide the labels under the pictures?', lab: 'off' });
      st.lup = 0;
    } else if (weak && lab === 'off')
      s.offers.push({ q: 'New words here? Show labels under the pictures?', lab: 'on' });
  }
  st.last = {
    n: madNum(s.mres, () => true),
    ok: madNum(s.mres, x => x.ok),
    to: madNum(s.mres, x => x.to),
    from,
    lv: madLv(id),
    ad: !!s.ad
  };
  save();
}
// a promotion (her rules, 22 Dec 2026; games/market-progress.js): in Adaptive the new shop starts 2 steps below the
// shop it was earned in (the mixed market: below the highest step), for its new words; no drop for a Wizard (first
// round) or for players whose main word pack there (not Colours or Numbers) is already Getting there or Solid. Order
// types picked by hand: no change.
function madPromoted(shopId, s) {
  if (!s || otOf(s.cfg) !== 'adaptive') return;
  const sh = mkShop(shopId);
  if (!sh) return;
  const pk = [...(sh.groups || []), ...shopGroups(sh, new Set())]
      .map(tPack)
      .find(id => id && id !== 'col' && id !== 'num' && !(fam(id) || {}).dna),
    keep = (S.fr && S.fr.c === 'home') || (pk && (status(pk) === 'getting' || status(pk) === 'solid')),
    base = shopId === 'mix' ? madTop() : madLv(s.shop),
    st = madSt();
  madSet(shopId, keep ? base : base - 2);
  if (st.last && !keep) st.last.promo = base - madLv(shopId);
  save();
}
// by hand: one step harder: first the next order type after the hardest picked, then more of the hardest one
function otHarder(cfg) {
  const ts = otList(cfg),
    ids = OT.map(o => o[0]),
    hi = Math.max(...ts.map(t => ids.indexOf(t))),
    nx = ids[hi + 1];
  if (nx) return { say: `Add ${OT[hi + 1][1]} customers`, ok: () => otSet(ts.concat(nx), cfg.ow || {}) };
  const w = otW(cfg, ids[hi]);
  if (w >= 4) return null;
  return {
    say: `More ${OT[hi][1]} customers`,
    ok: () => otSet(ts, Object.assign({}, cfg.ow, { [ids[hi]]: w + 1 }))
  };
}
// one step easier: first fewer of the hardest one, then drop it (one type always stays), then the type below it
function otEasier(cfg) {
  const ts = otList(cfg),
    ids = OT.map(o => o[0]),
    hi = Math.max(...ts.map(t => ids.indexOf(t))),
    w = otW(cfg, ids[hi]);
  if (w > 1)
    return {
      say: `Fewer ${OT[hi][1]} customers`,
      ok: () => otSet(ts, Object.assign({}, cfg.ow, { [ids[hi]]: w - 1 }))
    };
  if (ts.length > 1)
    return {
      say: `Leave out ${OT[hi][1]} customers`,
      ok: () =>
        otSet(
          ts.filter(t => t !== ids[hi]),
          cfg.ow || {}
        )
    };
  if (hi > 0) return { say: `${OT[hi - 1][1]} customers instead`, ok: () => otSet([ids[hi - 1]], {}) };
  return null;
}
function otSet(ts, ow) {
  const su = S.setup.mkt || (S.setup.mkt = {});
  su.ot = ts.length ? ts.join('+') : 'adaptive';
  su.ow = ow;
  save();
}
// the proposals on the shift report: Yes does it, No stops this kind of question for today
function madOffers(s) {
  if (!s || !s.offers || !s.offers.length) return '';
  return s.offers
    .map(
      (o, i) =>
        `<div class="mkoffer" data-of="${i}"><p>${esc(o.q)}</p><span><button type="button" class="pri" data-ofy>Yes</button><button type="button" class="sec" data-ofn>No</button></span></div>`
    )
    .join('');
}
function madOffersBind(el, s) {
  if (!el || !s || !s.offers) return;
  el.querySelectorAll('.mkoffer').forEach(d => {
    const o = s.offers[+d.dataset.of],
      st = madSt();
    d.onclick = e => {
      const y = e.target.closest('[data-ofy]'),
        n = e.target.closest('[data-ofn]');
      if (!y && !n) return;
      if (y) {
        if (o.ok) o.ok();
        if (o.lab) {
          const h = S.hide || (S.hide = {});
          h.mkt = Object.assign({}, h.mkt, { labels: o.lab === 'off' ? 'off' : madNoob() ? 'auto' : 'on' });
          save();
        }
        d.innerHTML = '<p>Done. It’s set for your next shift.</p>';
      } else {
        if (o.lab) st.lno = today();
        else st.no = today();
        save();
        d.innerHTML = '<p>OK, we won’t ask again today.</p>';
      }
    };
  });
}
// the test view (Test mode): the Market's start screen and the shift report
const madTable = rows =>
  `<table><thead><tr><td></td><th>Single</th><th>Multi</th><th>C/D easy</th><th>C/D hard</th><th>DNA</th></tr></thead><tbody>${rows
    .map(([lab, a]) => `<tr><th scope="row">${lab}</th>${a.map(x => `<td>${x}</td>`).join('')}</tr>`)
    .join('')}</tbody></table>`;
function madEnd(s) {
  const l = S.petTest && s && s.plan && madSt().last;
  if (!l) return '';
  const mv = l.lv > l.from ? 'up a step' : l.lv < l.from ? 'down a step' : 'same step';
  return `<div class="madv mkmadv"><b>${l.ad ? 'Adaptive' : 'Order types'}</b> <span class="hh">${l.ad ? `step ${l.from + 1} → ${l.lv + 1} of ${MAD_STEPS} (${mv})${l.promo ? `, then ${l.promo} down for the new shop` : ''}` : 'picked by hand'}</span>${madTable(
    [
      ['This shift', l.n],
      ['Correct', l.n.map((x, i) => (x ? l.ok[i] : '–'))]
    ].concat(l.ad ? [['Next', madCounts(madLv(s.shop), s.sn ? 7 : s.n)]] : [])
  )}</div>`;
}
function madView(cfg, id) {
  if (!S.petTest) return '';
  const st = madSt(),
    lv = madLv(id),
    l = st.last,
    ad = otOf(cfg) === 'adaptive';
  return `<div class="madv"><b>Adaptive</b> <span class="hh">step ${lv + 1} of ${MAD_STEPS}${ad ? '' : ' (not in use: order types picked by hand)'}</span>${madTable(
    [['Next', madCounts(lv, cfg.n || 7)]].concat(
      l
        ? [
            ['Just played', l.n],
            ['Correct', l.n.map((x, i) => (x ? l.ok[i] : '–'))]
          ]
        : []
    )
  )}</div>`;
}
