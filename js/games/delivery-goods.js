// games/delivery-goods.js: Delivery's Food delivery and Package courier jobs: pick up at a restaurant or shop, choose the things, deliver to a house.
//
// Rules (Dec 2026, the owner's design; docs/delivery.md):
// - An order names the place to pick up (a restaurant by its cuisine: the map shows flags; a shop by name: its sign
//   shows what it sells), 1–2 things (1–3 of each) and an address (street + house number).
// - Tap the place, its things (tap again for one more, × takes one off) and the house, then Drive.
// - Right = the right place, exactly the right things and numbers, and the right house.
// - The language's material: "delivery" → menu / frames (Food), shops / goods / cframes (Courier) in its language file.
function dvgOrder(map, prevH, job) {
  const L = dvL(),
    r = dvPick(map.places.filter(p => p.k === job.k)),
    h = dvPick(map.places.filter(p => p.k === 'h' && p.id !== prevH)),
    nd = Math.random() < 0.6 ? 1 : 2,
    dishes = job
      .menu(L, r)
      .slice()
      .sort(() => Math.random() - 0.5)
      .slice(0, nd)
      .map(d => {
        const x = Math.random();
        return { d, q: d.p ? (x < 0.7 ? 1 : x < 0.92 ? 2 : 3) : 1 };
      }),
    join = (xs, and) => (xs.length > 1 ? xs.slice(0, -1).join(', ') + and + xs[xs.length - 1] : xs[0]),
    I = join(
      dishes.map(({ d, q }) => (q === 1 ? d.s : L.num[q] + ' ' + d.p)),
      L.and
    ),
    G = dvGloss(),
    Ie = join(
      dishes.map(({ d, q }) => (q === 1 ? d.es : G.num[q] + ' ' + d.ep)),
      G.and
    ),
    N = dvNumW(h.n) || String(h.n),
    st = dvStreet(L, h.st),
    [nm, nme] = job.name(L, r),
    many = dishes.reduce((t, x) => t + x.q, 0) > 1,
    [f, fe] = dvPick(job.frames(L).filter(x => many || x[2] !== 'many')),
    t = dvFill(f, nm).replace('{I}', I).replace('{S}', st).replace('{N}', N),
    en = fe.replace('{i}', Ie).replace('{c}', nme).replace('{s}', st).replace('{n}', h.n);
  return {
    t: t.charAt(0).toUpperCase() + t.slice(1),
    en,
    r: r.id,
    h: h.id,
    dishes: dishes.map(({ d, q }) => ({ w: d.w, q })),
    // words that count: the things (right when the things are right), the place's name when it is a word (la
    // farmacia), then the numbers and the street (right when the address is right)
    what: [...dishes.map(({ d }) => d.w), ...(job.k === 's' ? [dvForm(nm)] : [])],
    where: [...dishes.filter(x => x.q > 1).map(x => dvNumW(x.q)), dvNumW(h.n), ...L.words].filter(Boolean)
  };
}

// a dish's picture: the shop drawing (goodsPic), else the restaurant's drawing of it (found by the word's emoji)
const DV_DISH_ART = {
  '🍝': 'pasta',
  '🌮': 'taco',
  '🌯': 'burrito',
  '🥤': 'fizzy',
  '🍮': 'flan',
  '🍚': 'rice',
  '🍗': 'drumstick',
  '🍤': 'prawns',
  '🥘': 'paella',
  '🥧': 'pie',
  '🍟': 'chips',
  '🧇': 'waffle'
};
// the two jobs share their taps, panel and check (DV_JOBS in games/delivery.js holds their names and material)
const DVG_HOOKS = {
  order(map, prevH) {
    return dvgOrder(map, prevH, this);
  },
  cur: () => ({ r: null, h: null, dishes: {} }),
  tap: (s, p) => {
    if (p.k === 'r' || p.k === 's') {
      if (p.k !== s.job.k)
        return toast(
          s.job.k === 'r'
            ? 'That’s a shop: food comes from the restaurants'
            : 'That’s a restaurant: parcels come from the shops'
        );
      if (s.cur.r !== p.id) s.cur.dishes = {};
      s.cur.r = p.id;
    } else if (p.k === 'h') s.cur.h = p.id;
  },
  stops: c => (c.r && c.h ? [c.r, c.h] : [null]),
  upd: s => {
    const c = s.cur,
      L = dvL(),
      r = c.r && dvPl(s, c.r),
      h = c.h && dvPl(s, c.h),
      n = Object.values(c.dishes).reduce((a, b) => a + b, 0);
    document
      .querySelectorAll('#stage .dvp[data-p]')
      .forEach(g => g.classList.toggle('sel', g.dataset.p === c.r || g.dataset.p === c.h));
    $('#dvslots').innerHTML =
      `<div class="dvslot${r ? ' on' : ''}"><span class="dvsl">${s.job.from}</span><span class="dvsv">${r ? `<svg viewBox="0 0 30 20" class="dvflag" lang="${LANG.code}" aria-label="${esc(dvPlaceName(r))}">${dvBadge(r, 0, 0, 30, 20, '#4a3b35')}</svg>` : `<em>${s.job.tapFrom}</em>`}</span></div>` +
      `<div class="dvslot${n ? ' on' : ''}"><span class="dvsl">${s.job.what}</span><span class="dvsv">${
        n
          ? Object.entries(c.dishes)
              .map(
                ([w, q]) =>
                  `<span class="dvdc"><span class="dvpic">${dvDishPic(w)}</span><b>${q}</b><button type="button" class="dvx" data-x="${esc(w)}" aria-label="One less">×</button></span>`
              )
              .join('')
          : `<em>${r ? s.job.tapWhat : 'Pick the ' + s.job.from.toLowerCase() + ' first'}</em>`
      }</span></div>` +
      `<div class="dvslot${h ? ' on' : ''}"><span class="dvsl">Deliver to</span><span class="dvsv">${h ? `<span class="dvaddr" lang="${LANG.code}">${esc(dvStreet(L, h.st))}, <b>${h.n}</b></span>` : '<em>Tap the house on the map</em>'}</span></div>`;
    $('#dvmenu').innerHTML = r
      ? s.job
          .menu(L, r)
          .map(
            d =>
              `<button type="button" class="dvdish" data-w="${esc(d.w)}" lang="${LANG.code}" aria-label="${esc(d.w)}"${c.dishes[d.w] ? ' aria-pressed="true"' : ''}><span class="dvpic">${dvDishPic(d.w)}</span>${c.dishes[d.w] ? `<b class="dvq">${c.dishes[d.w]}</b>` : ''}</button>`
          )
          .join('')
      : '';
    $('#dvmenu').onclick = e => {
      const b = e.target.closest('[data-w]');
      if (!b || s.phase !== 'pick') return;
      c.dishes[b.dataset.w] = Math.min(6, (c.dishes[b.dataset.w] || 0) + 1);
      dvUpd();
    };
    $('#dvslots').onclick = e => {
      const b = e.target.closest('[data-x]');
      if (!b || s.phase !== 'pick') return;
      if (!--c.dishes[b.dataset.x]) delete c.dishes[b.dataset.x];
      dvUpd();
    };
    $('#dvdrive').disabled = !(r && n && h);
  },
  check: s => {
    const c = s.cur,
      o = c.o,
      name = id => dvPlaceName(dvPl(s, id)),
      want = Object.fromEntries(o.dishes.map(d => [d.w, d.q])),
      okR = c.r === o.r,
      okD =
        okR &&
        Object.keys(want).length === Object.keys(c.dishes).length &&
        Object.keys(want).every(w => c.dishes[w] === want[w]),
      okH = c.h === o.h,
      thing = (w, q) => q + ' × ' + w;
    recW(o.what, okD);
    recW(o.where, okH);
    return {
      ok: okR && okD && okH,
      happy: 'Delivered! The customer is happy.',
      rows: [
        [s.job.from, dvOne(c.r ? name(c.r) : null, name(o.r))],
        [
          s.job.what,
          [
            ...Object.entries(c.dishes).map(([w, q]) =>
              !want[w]
                ? { k: 'extra', a: thing(w, q) }
                : want[w] === q
                  ? { k: 'ok', a: thing(w, q) }
                  : { k: 'bad', a: thing(w, q), b: thing(w, want[w]) }
            ),
            ...Object.entries(want)
              .filter(([w]) => !c.dishes[w])
              .map(([w, q]) => ({ k: 'miss', b: thing(w, q) }))
          ]
        ],
        ['Address', dvOne(c.h ? name(c.h) : null, name(o.h))]
      ],
      good: [o.r, o.h],
      bad: [c.r, c.h].filter(Boolean)
    };
  }
};
for (const id of ['food', 'courier'])
  Object.assign(
    DV_JOBS.find(j => j.id === id),
    DVG_HOOKS
  );
