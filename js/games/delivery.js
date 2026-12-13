// games/delivery.js: Delivery ("dlv", Test mode, first draft): hear an order, tap the restaurant, the food and the house on a map; the car drives it there.
//
// Rules (Dec 2026, the owner's design; docs/delivery.md has the whole plan and the ideas backlog):
// - Jobs × maps. The draft has one job, Food delivery, on two maps (games/delivery-maps.js), Spanish only.
// - An order (generated, from the language's frames in delivery-maps.js) names a restaurant by its cuisine (the map
//   shows flags), 1–2 dishes (1–3 of each) and an address (street + house number). You tap the restaurant, its dishes
//   (tap again for one more, × takes one off) and the house, then Drive. A timer runs while you pick, as in the Market;
//   when it runs out the car drives with what you picked.
// - The car drives itself along the roads (shortest way) from where it is to the restaurant, then to the house.
// - Shifts of 4, 7, 12 or 20 orders. A perfect shift (every order right) of each size on a map opens the next map.
//   "Open all maps" on the set-up screen opens them all; progress still counts. Progress is per language (S.dlv).
// - Looks (Show: Illustrated town, Paper map, Satnav, Toy town; S.hide.dlv.look) only change the drawing.
const DV_SIZES = [4, 7, 12, 20];
const DV_JOBS = [
  ['food', 'Food delivery', true],
  ['courier', 'Package courier'],
  ['taxi', 'Taxi'],
  ['bus', 'School bus'],
  ['amb', 'Ambulance']
];
const dvS = () => {
  if (!S.dlv || typeof S.dlv !== 'object') S.dlv = {};
  S.dlv.done = S.dlv.done || {}; // done[map id][size] = 1 after a perfect shift
  return S.dlv;
};
const dvMap = id => DLV_MAPS.find(m => m.id === id) || DLV_MAPS[0];
const dvAll = m => DV_SIZES.every(n => (dvS().done[m] || {})[n]);
const dvOpen = id => {
  const i = DLV_MAPS.findIndex(m => m.id === id);
  return i <= 0 || !!dvS().open || dvAll(DLV_MAPS[i - 1].id);
};
const dvLook = () => (DVL[hideOf('dlv', 'look')] ? hideOf('dlv', 'look') : 'town');

// ---------- the roads: a graph of points, and the shortest way between two places ----------
const dvK = (x, y) => x.toFixed(1) + ',' + y.toFixed(1);
function dvGraph(map) {
  if (map.g) return map.g;
  const extra = {}; // road id → [[segment, t, x, y]]
  for (const p of map.places) {
    const r = map.roads.find(o => o.id === p.st),
      cx = p.x + p.w / 2,
      cy = p.y + p.h / 2;
    let best = null;
    for (let i = 0; i < r.p.length - 1; i++) {
      const [ax, ay] = r.p[i],
        [bx, by] = r.p[i + 1],
        dx = bx - ax,
        dy = by - ay,
        t = Math.max(0.02, Math.min(0.98, ((cx - ax) * dx + (cy - ay) * dy) / (dx * dx + dy * dy))),
        x = ax + t * dx,
        y = ay + t * dy,
        d = (x - cx) ** 2 + (y - cy) ** 2;
      if (!best || d < best.d) best = { i, t, x, y, d };
    }
    p.stop = dvK(best.x, best.y);
    p.sx = best.x;
    p.sy = best.y;
    (extra[r.id] = extra[r.id] || []).push([best.i, best.t, best.x, best.y]);
  }
  const adj = {},
    pos = {},
    link = (a, b) => {
      const d = Math.hypot(pos[a][0] - pos[b][0], pos[a][1] - pos[b][1]);
      (adj[a] = adj[a] || []).push([b, d]);
      (adj[b] = adj[b] || []).push([a, d]);
    };
  for (const r of map.roads) {
    const pts = [];
    r.p.forEach(([x, y], i) => {
      pts.push([x, y]);
      (extra[r.id] || [])
        .filter(e => e[0] === i)
        .sort((a, b) => a[1] - b[1])
        .forEach(e => pts.push([e[2], e[3]]));
    });
    pts.forEach(([x, y]) => (pos[dvK(x, y)] = [x, y]));
    for (let i = 0; i < pts.length - 1; i++) {
      const a = dvK(...pts[i]),
        b = dvK(...pts[i + 1]);
      if (a !== b) link(a, b);
    }
  }
  return (map.g = { adj, pos });
}
// the shortest way from one point (key) to another: a list of [x, y]
function dvWay(map, a, b) {
  const { adj, pos } = dvGraph(map),
    dist = { [a]: 0 },
    prev = {},
    todo = new Set(Object.keys(pos));
  while (todo.size) {
    let u = null;
    for (const k of todo) if (dist[k] != null && (u === null || dist[k] < dist[u])) u = k;
    if (u === null || u === b) break;
    todo.delete(u);
    for (const [v, d] of adj[u] || [])
      if (dist[v] == null || dist[u] + d < dist[v]) {
        dist[v] = dist[u] + d;
        prev[v] = u;
      }
  }
  const out = [];
  for (let k = b; k; k = prev[k]) {
    out.unshift(pos[k]);
    if (k === a) break;
  }
  return out;
}

// ---------- orders ----------
const dvPick = a => a[Math.floor(Math.random() * a.length)];
function dvOrder(map, prevH) {
  const L = dvL(),
    rs = map.places.filter(p => p.k === 'r'),
    hs = map.places.filter(p => p.k === 'h' && p.id !== prevH),
    r = dvPick(rs),
    h = dvPick(hs),
    menu = L.menu[r.cu],
    nd = Math.random() < 0.6 ? 1 : 2,
    dishes = menu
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
    Ie = join(
      dishes.map(({ d, q }) => (q === 1 ? d.es : ['', '', 'two', 'three'][q] + ' ' + d.ep)),
      ' and '
    ),
    numW = C.find(c => c.o === 'num' && c.en === String(h.n)),
    N = numW ? numW.es : String(h.n),
    st = L.street(L.streets[h.st]),
    [f, fe] = dvPick(L.frames),
    t = f.replace('{I}', I).replace('{C}', L.cu[r.cu][0]).replace('{S}', st).replace('{N}', N),
    en = fe.replace('{i}', Ie).replace('{c}', L.cu[r.cu][1]).replace('{s}', st).replace('{n}', h.n);
  return {
    t: t.charAt(0).toUpperCase() + t.slice(1),
    en,
    r: r.id,
    h: h.id,
    dishes: dishes.map(({ d, q }) => ({ w: d.w, q })),
    words: [
      ...dishes.map(({ d }) => d.w),
      ...dishes.filter(x => x.q > 1).map(x => C.find(c => c.o === 'num' && c.en === String(x.q))?.es),
      numW && numW.es,
      ...L.words
    ].filter(Boolean)
  };
}

// ---------- the set-up screen ----------
function dvMini(m, open, cur) {
  const d = dvS().done[m.id] || {};
  return `<button class="dvmc" data-v="${m.id}" aria-pressed="${m.id === cur}"${open ? '' : ' disabled'} aria-label="${esc(m.en)}${open ? '' : ', locked'}"><span class="dvmp" aria-hidden="true">${dvMapSVG(m, dvLook(), true)}</span><span class="dvmn"><b>${esc(m.en)}</b>${open ? `<ul class="mkticks">${DV_SIZES.map(n => `<li class="${d[n] ? 'ok' : ''}"><span aria-hidden="true">${d[n] ? '✓' : ''}</span>${n}</li>`).join('')}</ul>` : '<small>A perfect shift of 4, 7, 12 and 20 on the map before opens it</small>'}</span></button>`;
}
SUI.dlv = cfg => {
  const L = dvL(),
    sel = () =>
      document.querySelectorAll('.dvmc').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === cfg.t));
  return {
    html: `<div class="dvh"><div><h3>Delivery <small class="dvtest">test mode · first draft</small></h3><p>${L ? `Drive for a living in ${esc(LANG.name)}. Each order names a restaurant (look for its flag), the food and an address: tap them on the map, then drive. Be quick: orders don’t wait for ever.` : `Delivery has ${esc(LANG.name)} orders soon. For now it is in Spanish only.`}</p></div></div>
 <h4>Job</h4><div class="dvjobs">${DV_JOBS.map(([id, n, on]) => `<span class="dvjob${on ? ' on' : ''}">${n}${on ? '' : ' <small>later</small>'}</span>`).join('')}</div>
 <h4 id="dvmh">Map</h4><div class="dvmaps" role="group" aria-labelledby="dvmh" data-k="t">${DLV_MAPS.map(m => dvMini(m, dvOpen(m.id), cfg.t)).join('')}</div>
 <p class="hh"><label class="dvall"><input type="checkbox" id="dvopen"${dvS().open ? ' checked' : ''}> Open all maps (progress still counts)</label></p>
 <h4 id="dvnh">How many orders?</h4><div class="seg" role="group" aria-labelledby="dvnh" data-k="n">${DV_SIZES.map(n => `<button data-v="${n}" aria-pressed="${n === cfg.n}"><b>${n}</b><span>${n === 4 ? 'XS' : n === 7 ? 'Short' : n === 12 ? 'Medium' : 'Long'}</span></button>`).join('')}</div>
 ${hideCtl('dlv')}
 <div class="gofoot"><div class="pinfo"><b id="dsum">${esc(dvMap(cfg.t).en)}</b><span id="sinfo">Food delivery · ${cfg.n} orders</span></div><button class="pri go" id="sgo"${L ? '' : ' disabled'}>Start shift</button></div>`,
    upd: c => {
      sel();
      $('#dsum').textContent = dvMap(c.t).en;
      $('#sinfo').textContent = 'Food delivery · ' + c.n + ' orders';
    },
    bind: dvSetupBind
  };
};
// set-up extras that the shared setup() doesn't know: the map cards' pressed state, Open all maps, the looks redraw
function dvSetupBind() {
  const st = $('#stage');
  if (!st.querySelector('.dvmaps')) return;
  const op = $('#dvopen');
  if (op)
    op.onchange = () => {
      dvS().open = op.checked;
      save();
      setup('dlv');
    };
  const lk = st.querySelector('[data-hk="look"]');
  // a new look redraws the small maps
  if (lk)
    lk.addEventListener('click', () =>
      setTimeout(
        () =>
          st.querySelectorAll('.dvmc').forEach(b => {
            b.querySelector('.dvmp').innerHTML = dvMapSVG(dvMap(b.dataset.v), dvLook(), true);
          }),
        0
      )
    );
}

// ---------- a shift ----------
let dv = null,
  dvTimer = null;
function dlvGo(cfg) {
  if (!dvL()) return toast('Delivery is in Spanish only for now');
  const map = dvMap(cfg.t);
  if (!dvOpen(map.id)) return toast('That map is still locked');
  dvGraph(map);
  dv = {
    m: 'dlv',
    cfg: Object.assign({}, cfg),
    t: map.id,
    map,
    n: cfg.n,
    k: 0,
    right: 0,
    ans: 0,
    car: map.places.find(p => p.k === 'base').stop,
    log: [],
    open: true
  };
  inProg = 'dlv';
  look('dlv');
  if (!dvTimer) dvTimer = setInterval(dvTick, 200);
  dvNext();
}
function dvNext() {
  const s = dv,
    prev = s.cur ? s.cur.o.h : null,
    o = dvOrder(s.map, prev);
  s.cur = { o, r: null, h: null, dishes: {}, done: false };
  s.lim = 45000 + 8000 * o.dishes.length;
  s.left = s.lim;
  s.last = null;
  s.phase = 'pick';
  dvDraw();
  if (canSpeak()) say(o.t);
}
const dvEar = () => hideOf('dlv', 'order') === 'off' && canSpeak();
function dvDraw() {
  const s = dv,
    o = s.cur.o,
    lk = dvLook();
  $('#stage').innerHTML =
    `<div class="dvw" data-look="${lk}"><div class="dvmapw">${dvMapSVG(s.map, lk)}<div class="dvlooks" role="group" aria-label="Look">${DV_LOOKS.map(([k, n]) => `<button type="button" data-lk="${k}" aria-pressed="${k === lk}">${n}</button>`).join('')}</div></div>` +
    `<div class="dvcard"><div class="dvtop"><span class="dvk">Order ${s.k + 1} of ${s.n}</span><span class="mkbar dvbar"><i id="dvpat"></i></span></div>` +
    `<div class="dvbub">${dvEar() ? `<button type="button" class="earc" data-say="${esc(o.t)}" aria-label="Listen to the order again">${SPK}<span><b>Listen to the order</b><small>Play it again</small></span></button><p class="dvord dvhid" lang="${LANG.code}" id="dvord">${esc(o.t)}</p>` : `<p class="dvord" lang="${LANG.code}" id="dvord">${esc(o.t)}</p>${spk(o.t)}`}</div>` +
    `<div class="dvslots" id="dvslots"></div><div class="dvmenu" id="dvmenu"></div>` +
    `<div class="dvres" id="dvres" hidden></div>` +
    `<div class="dvgo"><button class="pri" id="dvdrive" disabled>Drive</button></div></div></div>`;
  dvCar(...dvGraph(s.map).pos[s.car], 0);
  $('#stage .dvmap').addEventListener('click', e => {
    const g = e.target.closest('.dvp[data-p]');
    if (g) dvTap(g.dataset.p);
  });
  $('#stage .dvmap').addEventListener('keydown', e => {
    const g = e.target.closest('.dvp[data-p]');
    if (g && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      dvTap(g.dataset.p);
    }
  });
  $('#stage .dvlooks').onclick = e => {
    const b = e.target.closest('[data-lk]');
    if (!b || s.phase === 'drive') return;
    S.hide = S.hide || {};
    S.hide.dlv = Object.assign({}, S.hide.dlv, { look: b.dataset.lk });
    save();
    const keep = {
      phase: s.phase,
      res: $('#dvres').innerHTML,
      hidden: $('#dvres').hidden,
      btn: $('#dvdrive').textContent
    };
    dvDraw();
    if (keep.phase === 'res') dvShowRes(keep.res, keep.btn);
  };
  $('#dvdrive').onclick = () => (s.phase === 'res' ? dvAfter() : dvDrive(false));
  dvUpd();
  dvBar();
}
function dvTap(id) {
  const s = dv;
  if (!s || s.phase !== 'pick') return;
  const p = s.map.places.find(x => x.id === id);
  if (!p) return;
  if (p.k === 'r') {
    if (s.cur.r !== id) s.cur.dishes = {};
    s.cur.r = id;
  } else if (p.k === 'h') s.cur.h = id;
  dvUpd();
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
const dvDishPic = w => {
  const c = C.find(x => x.es === w);
  if (!c) return '';
  const g = goodsPic(c),
    k0 = DV_DISH_ART[String(c.e || '').replace(/\uFE0F/g, '')],
    k = (typeof RESTO_ART !== 'undefined' && RESTO_ART[k0]) || k0;
  return g.startsWith('<svg') || !GOODS_ART[k]
    ? g
    : `<svg viewBox="0 0 64 64" class="gdsvg" aria-hidden="true">${GOODS_ART[k]}</svg>`;
};
function dvUpd() {
  const s = dv,
    c = s.cur,
    L = dvL(),
    r = c.r && s.map.places.find(p => p.id === c.r),
    h = c.h && s.map.places.find(p => p.id === c.h),
    n = Object.values(c.dishes).reduce((a, b) => a + b, 0);
  document
    .querySelectorAll('#stage .dvp[data-p]')
    .forEach(g => g.classList.toggle('sel', g.dataset.p === c.r || g.dataset.p === c.h));
  $('#dvslots').innerHTML =
    `<div class="dvslot${r ? ' on' : ''}"><span class="dvsl">Restaurant</span><span class="dvsv">${r ? `<svg viewBox="0 0 30 20" class="dvflag" aria-label="${esc(dvPlaceName(r))}">${dvFlag(r.cu, 0, 0, 30, 20, '#4a3b35')}</svg>` : '<em>Tap a restaurant on the map</em>'}</span></div>` +
    `<div class="dvslot${n ? ' on' : ''}"><span class="dvsl">Food</span><span class="dvsv">${
      n
        ? Object.entries(c.dishes)
            .map(
              ([w, q]) =>
                `<span class="dvdc"><span class="dvpic">${dvDishPic(w)}</span><b>${q}</b><button type="button" class="dvx" data-x="${esc(w)}" aria-label="One ${esc(w)} less">×</button></span>`
            )
            .join('')
        : `<em>${r ? 'Tap the dishes below' : 'Pick the restaurant first'}</em>`
    }</span></div>` +
    `<div class="dvslot${h ? ' on' : ''}"><span class="dvsl">Deliver to</span><span class="dvsv">${h ? `<span class="dvaddr" lang="${LANG.code}">${esc(L.street(L.streets[h.st]))}, <b>${h.n}</b></span>` : '<em>Tap the house on the map</em>'}</span></div>`;
  $('#dvmenu').innerHTML = r
    ? L.menu[r.cu]
        .map(
          d =>
            `<button type="button" class="dvdish" data-w="${esc(d.w)}" aria-label="${esc(d.w)}"${c.dishes[d.w] ? ' aria-pressed="true"' : ''}><span class="dvpic">${dvDishPic(d.w)}</span>${c.dishes[d.w] ? `<b class="dvq">${c.dishes[d.w]}</b>` : ''}</button>`
        )
        .join('')
    : '';
  $('#dvmenu').onclick = e => {
    const b = e.target.closest('[data-w]');
    if (!b || s.phase !== 'pick') return;
    const w = b.dataset.w;
    c.dishes[w] = Math.min(6, (c.dishes[w] || 0) + 1);
    dvUpd();
  };
  $('#dvslots').onclick = e => {
    const b = e.target.closest('[data-x]');
    if (!b || s.phase !== 'pick') return;
    const w = b.dataset.x;
    if (!--c.dishes[w]) delete c.dishes[w];
    dvUpd();
  };
  $('#dvdrive').disabled = !(r && n && h);
}
function dvBar() {
  const s = dv,
    b = $('#dvpat');
  if (!b || !s) return;
  const k = Math.max(0, s.left / s.lim);
  b.style.width = (100 * k).toFixed(1) + '%';
  b.parentNode.className = 'mkbar dvbar' + (k < 0.25 ? ' low' : k < 0.5 ? ' mid' : '');
}
function dvTick() {
  const s = dv;
  if (!s || !s.open || inProg !== 'dlv' || s.phase !== 'pick') return;
  if (mode !== 'dlv' || parked || document.hidden) {
    s.last = null;
    return;
  }
  const now = performance.now();
  if (s.last != null) s.left -= now - s.last;
  s.last = now;
  dvBar();
  if (s.left <= 0) dvDrive(true);
}
// the car: drawn at x, y facing a (degrees)
function dvCar(x, y, a) {
  const g = $('#dvcar');
  if (g) g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})`);
}
function dvDrive(timeout) {
  const s = dv,
    c = s.cur;
  if (s.phase !== 'pick') return;
  s.phase = 'drive';
  $('#dvdrive').disabled = true;
  document.querySelectorAll('#stage .dvlooks button').forEach(b => (b.disabled = true));
  const r = c.r && s.map.places.find(p => p.id === c.r),
    h = c.h && s.map.places.find(p => p.id === c.h);
  if (timeout) toast('Time’s up: off you go with what you picked');
  if (!r || !h) return dvCheck(timeout);
  const way = [...dvWay(s.map, s.car, r.stop), ...dvWay(s.map, r.stop, h.stop).slice(1)],
    L = DVL[dvLook()];
  $('#dvroute').innerHTML =
    `<polyline points="${dvPts(way)}" fill="none" stroke="${L.route[0]}" stroke-width="${L.route[1]}" stroke-linecap="round" stroke-linejoin="round"${L.route[2] ? ` stroke-dasharray="${L.route[2]}"` : ''}/>`;
  const segs = [];
  let tot = 0;
  for (let i = 0; i < way.length - 1; i++) {
    const [ax, ay] = way[i],
      [bx, by] = way[i + 1],
      d = Math.hypot(bx - ax, by - ay);
    if (d > 0.01) {
      segs.push({ ax, ay, bx, by, d, t0: tot, a: (Math.atan2(by - ay, bx - ax) * 180) / Math.PI });
      tot += d;
    }
  }
  const dur = Math.max(1200, Math.min(4000, tot * 4.5)),
    t0 = performance.now(),
    step = now => {
      if (dv !== s || inProg !== 'dlv') return;
      const k = Math.min(1, (now - t0) / dur),
        at = k * tot,
        sg = segs.find(g => at <= g.t0 + g.d) || segs[segs.length - 1];
      if (sg) {
        const f = Math.min(1, (at - sg.t0) / sg.d);
        dvCar(sg.ax + (sg.bx - sg.ax) * f, sg.ay + (sg.by - sg.ay) * f, sg.a);
      }
      if (k < 1) requestAnimationFrame(step);
      else {
        s.car = h.stop;
        dvCheck(timeout);
      }
    };
  if (!segs.length) return dvCheck(timeout);
  requestAnimationFrame(step);
}
function dvCheck(timeout) {
  const s = dv,
    c = s.cur,
    o = c.o,
    L = dvL(),
    pl = id => s.map.places.find(p => p.id === id),
    okR = c.r === o.r,
    want = Object.fromEntries(o.dishes.map(d => [d.w, d.q])),
    okD =
      okR &&
      Object.keys(want).length === Object.keys(c.dishes).length &&
      Object.keys(want).every(w => c.dishes[w] === want[w]),
    okH = c.h === o.h,
    ok = okR && okD && okH;
  s.ans++;
  if (ok) s.right++;
  s.log.push({ o, ok });
  recW(
    o.words.filter(w => o.dishes.some(d => d.w === w)),
    okD
  );
  recW(
    o.words.filter(w => !o.dishes.some(d => d.w === w)),
    okH
  );
  s.phase = 'res';
  document.querySelectorAll('#stage .dvp[data-p]').forEach(g => {
    const id = g.dataset.p;
    g.classList.remove('sel');
    g.classList.toggle('ok', id === o.r || id === o.h);
    g.classList.toggle('bad', (id === c.r && !okR) || (id === c.h && !okH));
  });
  const dishTxt = d =>
    Object.entries(d)
      .map(([w, q]) => `${q} × ${esc(w)}`)
      .join(', ') || 'nothing';
  const line = (good, lab, got, right) =>
    `<li class="${good ? 'good' : 'bad'}"><span class="dvrm" aria-hidden="true">${good ? '✓' : '✗'}</span><span><b>${lab}</b> ${good ? right : `${got} → <ins>${right}</ins>`}</span></li>`;
  const html =
    `<p class="dvrt ${ok ? 'good' : 'bad'}">${ok ? 'Delivered! The customer is happy.' : timeout ? 'Too slow, and not quite right.' : 'Not quite right.'}</p><ul class="dvrl">` +
    line(okR, 'Restaurant', c.r ? esc(dvPlaceName(pl(c.r))) : 'none', esc(dvPlaceName(pl(o.r)))) +
    line(okD, 'Food', dishTxt(c.dishes), dishTxt(want)) +
    line(okH, 'Address', c.h ? esc(dvPlaceName(pl(c.h))) : 'none', esc(dvPlaceName(pl(o.h)))) +
    `</ul><p class="dven">${esc(o.en)}</p>`;
  $('#dvord').classList.remove('dvhid');
  dvShowRes(html, s.k + 1 >= s.n ? 'End shift' : 'Next order');
}
function dvShowRes(html, btn) {
  const r = $('#dvres');
  r.innerHTML = html;
  r.hidden = false;
  $('#dvmenu').innerHTML = '';
  $('#dvdrive').textContent = btn;
  $('#dvdrive').disabled = false;
  $('#dvdrive').focus();
}
function dvAfter() {
  const s = dv;
  s.k++;
  if (s.k >= s.n) return dvEnd();
  dvNext();
}
function dvEnd() {
  const s = dv;
  if (inProg !== 'dlv') return;
  inProg = null;
  s.open = false;
  const perfect = s.right === s.n,
    i = DLV_MAPS.findIndex(m => m.id === s.t),
    nx = DLV_MAPS[i + 1],
    wasOpen = nx && dvOpen(nx.id);
  if (perfect) {
    (dvS().done[s.t] = dvS().done[s.t] || {})[s.n] = 1;
    save();
  }
  const opened = nx && !wasOpen && dvOpen(nx.id);
  look('dlv');
  $('#stage').innerHTML =
    `<div class="dvend"><h3>Shift done</h3><div class="big"><b>${s.right}</b><span>of ${s.n} orders right${perfect ? ': a perfect shift!' : ''}</span></div>` +
    (opened
      ? `<div class="mkpromo" role="status"><span class="mkpst" aria-hidden="true">★</span><div><b>New map!</b><span>You can now deliver in ${esc(nx.en)}.</span></div></div>`
      : '') +
    `<div class="mkprog"><h5>${esc(s.map.en)}</h5><p>Perfect shifts here:</p><ul class="mkticks">${DV_SIZES.map(n => `<li class="${(dvS().done[s.t] || {})[n] ? 'ok' : ''}"><span aria-hidden="true">${(dvS().done[s.t] || {})[n] ? '✓' : ''}</span>${n}</li>`).join('')}</ul></div>` +
    `<ul class="dvlog">${s.log.map(x => `<li class="${x.ok ? 'good' : 'bad'}"><span aria-hidden="true">${x.ok ? '✓' : '✗'}</span> <span lang="${LANG.code}">${esc(x.o.t)}</span></li>`).join('')}</ul>` +
    `</div><div class="btns endb"><button class="pri" id="same">Play again</button><button id="endx">Exit</button></div>`;
  bindEnd(s);
}

// ---------- this game in the list of activities (core/games.js) ----------
game('dlv', {
  tab: 95,
  test: true, // first draft: only with Test mode on
  name: 'Delivery',
  short: 'Delivery',
  icon: '<path d="M2.5 15.5V8a1.5 1.5 0 0 1 1.5-1.5h9.5v9H2.5z"/><path d="M13.5 9.5h4l3 3.5v2.5h-7z"/><circle cx="6.5" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
  tip: 'Drive orders around town: restaurant, food, address',
  look: 'dlv',
  go: 'dlvGo',
  sizes: [DV_SIZES, 4],
  topic: t => {
    const ok = DLV_MAPS.filter(m => dvOpen(m.id));
    return ok.some(m => m.id === t) ? t : ok[ok.length - 1].id;
  },
  opts: [
    [
      'order',
      'on',
      [
        ['on', 'Show'],
        ['off', 'Listen only']
      ],
      'The order'
    ],
    ['look', 'town', DV_LOOKS, 'Look']
  ],
  optsNote: 'The look only changes how the map is drawn (you can switch it during a shift too).',
  leave: 'Leave this shift?',
  state: () => dv,
  track: 'delivery',
  view: 'delivery',
  play: 'delivery',
  params: (p, a) => {
    p.game_parameters = 'map=' + (a.t || '') + ';job=food';
    p.question_count = a.n;
  }
});
