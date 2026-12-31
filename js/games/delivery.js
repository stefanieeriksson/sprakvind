// games/delivery.js: Delivery ("dlv", Test mode): hear an order, tap where to pick it up, what, and the house on a map; the car drives it there.
//
// Rules (Dec 2026, the owner's design; docs/delivery.md has the whole plan and the ideas backlog):
// - Jobs × maps (games/delivery-maps.js), the language's material is in its language file ("delivery"). Jobs built: Food delivery (restaurants, by cuisine:
//   the map shows flags; dishes) and Package courier (shops, by name: the sign shows what they sell; goods).
// - An order (generated from the job's frames in delivery-maps.js) names the place to pick up, 1–2 things (1–3 of
//   each) and an address (street + house number). You tap the place, its things (tap again for one more, × takes one
//   off) and the house, then Drive. A timer runs while you pick, as in the Market; when it runs out the car drives with
//   what you picked.
// - The car drives itself along the roads (shortest way) from where it is to the pick-up, then to the house.
// - Shifts of 4, 7, 12 or 20 orders. Progress per job and map (S.dlv.done['food:pueblo'][size], per language).
//   In the first job the maps open one by one: a perfect shift (every order right) of each size opens the next map.
//   A job is done when every map has all four; that opens the next job, where every map is open from the start.
//   "Unlock all maps" and "Unlock all jobs" (Settings → Delivery, and on the set-up screen; S.dvo, S.dvj, for every
//   language) open everything; while one is on, shifts don't count toward unlocking (as in Trains).
// - Looks (Advanced options on the set-up screen: Illustrated town, Paper map, Satnav; S.hide.dlv.look) only change the
//   drawing. The player picks one before the shift.
const DV_SIZES = [4, 7, 12, 20];
// the jobs, in the order they open; built: their pick-up places (k), slot names, menu and frames
const DV_JOBS = [
  {
    id: 'food',
    en: 'Food delivery',
    k: 'r',
    from: 'Restaurant',
    what: 'Food',
    menu: (L, p) => L.menu[p.cu],
    name: (L, p) => L.cu[p.cu],
    has: L => !!L.frames,
    frames: L => L.frames,
    tapFrom: 'Tap a restaurant on the map',
    tapWhat: 'Tap the dishes below'
  },
  {
    id: 'courier',
    en: 'Package courier',
    k: 's',
    from: 'Shop',
    what: 'Goods',
    menu: (L, p) => L.goods[p.shop],
    name: (L, p) => L.shops[p.shop],
    has: L => !!(L.cframes && L.goods),
    frames: L => L.cframes,
    tapFrom: 'Tap a shop on the map',
    tapWhat: 'Tap the things below'
  },
  { id: 'taxi', en: 'Taxi', has: L => !!L.taxi },
  { id: 'bus', en: 'School bus', has: L => !!(L.bus && L.taxi) },
  { id: 'amb', en: 'Ambulance', has: L => !!(L.amb && L.taxi) }
];
const dvJob = id => dvJobs().find(j => j.id === id) || dvJobs()[0] || DV_JOBS[0];
// the jobs this language can play: built, with their material in the language file
const dvJobs = () => DV_JOBS.filter(j => j.k && dvL() && j.has(dvL()));
// the maps this language can play: every street on them has a name in the language file
const dvMaps = () => {
  const L = dvL(),
    ok = DLV_MAPS.filter(m => L && m.roads.every(r => L.streets && L.streets[r.id]));
  return ok.length ? ok : DLV_MAPS.slice(0, 1);
};
const dvS = () => {
  if (!S.dlv || typeof S.dlv !== 'object') S.dlv = {};
  const d = (S.dlv.done = S.dlv.done || {}); // done['job:map'][size] = 1 after a perfect shift
  for (const k of Object.keys(d))
    if (!k.includes(':')) {
      // the first draft kept Food's progress by map alone
      d['food:' + k] = Object.assign({}, d['food:' + k], d[k]);
      delete d[k];
    }
  // the unlocks were per language at first; now one setting for every language (S.dvo, S.dvj), like the Market's
  for (const [k, g] of [
    ['open', 'dvo'],
    ['openJ', 'dvj']
  ])
    if (k in S.dlv) {
      if (S.dlv[k]) S[g] = true;
      delete S.dlv[k];
    }
  return S.dlv;
};
const dvMap = id => dvMaps().find(m => m.id === id) || dvMaps()[0];
const dvAll = (j, m) => DV_SIZES.every(n => (dvS().done[j + ':' + m] || {})[n]);
const dvJobDone = j => dvMaps().every(m => dvAll(j, m.id));
const dvJobOpen = j => {
  const i = dvJobs().findIndex(x => x.id === j);
  if (i < 0) return false;
  return i === 0 || !!S.dvj || dvJobDone(dvJobs()[i - 1].id);
};
// a map is open in a job: every map in a later job; one by one in the first
const dvOpen = (j, id) => {
  const ms = dvMaps(),
    i = ms.findIndex(m => m.id === id);
  if (i < 0) return false;
  if (!dvJobOpen(j)) return false;
  return i <= 0 || !!S.dvo || dvJobs()[0].id !== j || dvAll(j, ms[i - 1].id);
};
const dvLastOpen = j =>
  dvMaps()
    .filter(m => dvOpen(j, m.id))
    .pop() || dvMaps()[0];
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
// a place on the shift's map, by id
const dvPl = (s, id) => s.map.places.find(p => p.id === id);
// the translation side's own words (English; the English pack's translations are Swedish, so it gives "gloss" in its
// language file: docs/delivery.md). Taxi, school bus and ambulance glosses: their own files.
const dvGloss = () => Object.assign({ num: ['', 'one', 'two', 'three'], and: ' and ' }, (dvL() || {}).gloss);
const dvNumW = n => {
  const c = C.find(x => x.o === 'num' && x.en === String(n));
  return c ? c.es : '';
};

// ---------- the set-up screen ----------
const dvTicks = d =>
  `<ul class="mkticks">${DV_SIZES.map(n => `<li class="${d[n] ? 'ok' : ''}"><span aria-hidden="true">${d[n] ? '✓' : ''}</span>${n}</li>`).join('')}</ul>`;
function dvMini(j, m, cur) {
  const open = dvOpen(j, m.id),
    d = dvS().done[j + ':' + m.id] || {};
  return `<button class="dvmc" data-v="${m.id}" aria-pressed="${m.id === cur}"${open ? '' : ' disabled'} aria-label="${esc(m.en)}${open ? '' : ', locked'}"><span class="dvmp" aria-hidden="true">${dvMapSVG(m, dvLook(), true)}</span><span class="dvmn"><b>${esc(m.en)}</b>${open ? dvTicks(d) : `<small>${dvJobOpen(j) ? 'A perfect shift of 4, 7, 12 and 20 on the map before opens it' : 'Opens with the job'}</small>`}</span></button>`;
}
const dvJobsHTML = j =>
  DV_JOBS.map(x => {
    const built = dvJobs().includes(x), // built, and this language has its material
      open = built && dvJobOpen(x.id);
    return `<button type="button" class="dvjob" data-j="${x.id}" aria-pressed="${x.id === j}"${open ? '' : ' disabled'}>${x.en}${!built ? ' <small>later</small>' : !open ? ' <small>locked</small>' : dvJobDone(x.id) ? ' <small>✓</small>' : ''}</button>`;
  }).join('');
SUI.dlv = cfg => {
  if (S.hide && S.hide.dlv && S.hide.dlv.look && !DVL[S.hide.dlv.look]) delete S.hide.dlv.look; // a dropped look (toy)
  if (!dvJobOpen(cfg.j)) cfg.j = (dvJobs()[0] || DV_JOBS[0]).id;
  if (!dvOpen(cfg.j, cfg.t)) cfg.t = dvLastOpen(cfg.j).id;
  const L = dvL(),
    nxj = dvJobs().find(x => !dvJobOpen(x.id)),
    sum = c => `<span>${esc(dvJob(c.j).en)}</span> · <span>${c.n} orders</span>`;
  return {
    html: `<div class="dvh"><div><h3>Delivery <small class="dvtest">test mode · draft</small></h3><p>${L ? `Drive for a living in ${esc(LANG.name)}. Each order says where to pick it up (a restaurant shows its flag, a shop what it sells), what, and an address: tap them on the map, then drive. Be quick: orders don’t wait for ever.` : `Delivery has no ${esc(LANG.name)} orders yet.`}</p></div></div>
 <h4 id="dvjh">Job</h4><div class="dvjobs" role="group" aria-labelledby="dvjh">${dvJobsHTML(cfg.j)}</div>${nxj ? `<p class="hh">${esc(nxj.en)} opens when every map has a perfect shift of 4, 7, 12 and 20 in ${esc(dvJobs()[dvJobs().indexOf(nxj) - 1].en)}.</p>` : ''}
 <h4 id="dvmh">Map</h4><div class="dvmaps" role="group" aria-labelledby="dvmh" data-k="t">${dvMaps()
   .map(m => dvMini(cfg.j, m, cfg.t))
   .join('')}</div>
 <p class="hh dvalls"><label class="dvall"><input type="checkbox" id="dvopen"${S.dvo ? ' checked' : ''}> Unlock all maps</label><label class="dvall"><input type="checkbox" id="dvopenj"${S.dvj ? ' checked' : ''}> Unlock all jobs</label><span>(while one is on, shifts don’t count toward unlocking)</span></p>
 <h4 id="dvnh">How many orders?</h4><div class="seg" role="group" aria-labelledby="dvnh" data-k="n">${DV_SIZES.map(n => `<button data-v="${n}" aria-pressed="${n === cfg.n}"><b>${n}</b><span>${n === 4 ? 'XS' : n === 7 ? 'Short' : n === 12 ? 'Medium' : 'Long'}</span></button>`).join('')}</div>
 <details class="mkadv"><summary>Advanced options</summary>${hideCtl('dlv')}</details>
 <div class="gofoot"><div class="pinfo"><b id="dsum">${esc(dvMap(cfg.t).en)}</b><span id="sinfo">${sum(cfg)}</span></div><button class="pri go" id="sgo"${L ? '' : ' disabled'}>Start shift</button></div>`,
    upd: c => {
      $('#dsum').textContent = dvMap(c.t).en;
      $('#sinfo').innerHTML = sum(c);
    },
    bind: () => dvSetupBind(cfg)
  };
};
// set-up extras that the shared setup() doesn't know: the job, Open all maps / jobs, the looks redraw
function dvSetupBind(cfg) {
  const st = $('#stage');
  if (!st.querySelector('.dvmaps')) return;
  const keep = () => {
    S.setup.dlv = { t: cfg.t, n: cfg.n, j: cfg.j };
    save();
    setup('dlv');
  };
  st.querySelector('.dvjobs').onclick = e => {
    const b = e.target.closest('[data-j]');
    if (!b || b.disabled) return;
    cfg.j = b.dataset.j;
    keep();
  };
  [
    ['#dvopen', 'dvo'],
    ['#dvopenj', 'dvj']
  ].forEach(([sel, k]) => {
    const x = $(sel);
    if (x)
      x.onchange = () => {
        S[k] = x.checked; // the same two as in Settings → Delivery
        prefSync();
        keep();
      };
  });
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
  if (!dvL()) return toast('Delivery has no orders in this language yet');
  const job = dvJob(cfg.j),
    map = dvMap(cfg.t);
  if (!dvOpen(job.id, map.id)) return toast('That map is still locked');
  dvGraph(map);
  dv = {
    m: 'dlv',
    cfg: Object.assign({}, cfg),
    t: map.id,
    job,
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
    prev = s.cur ? s.cur.o.h || null : null,
    o = s.job.order(s.map, prev);
  s.cur = Object.assign({ o, r: null, h: null, dishes: {}, done: false }, s.job.cur ? s.job.cur() : {});
  s.lim = 45000 + 8000 * (o.parts || o.dishes.length);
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
    `<div class="dvw" data-look="${lk}"><div class="dvmapw" role="group" aria-label="The map">${dvMapSVG(s.map, lk)}</div>` +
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
      e.stopPropagation(); // the place, not the game's Enter (Drive): core/keyboard.js
      dvTap(g.dataset.p);
    }
  });
  $('#dvdrive').onclick = () => (s.phase === 'res' ? dvAfter() : dvDrive(false));
  dvUpd();
  dvBar();
}
function dvTap(id) {
  const s = dv;
  if (!s || s.phase !== 'pick') return;
  const p = s.map.places.find(x => x.id === id);
  if (!p) return;
  s.job.tap(s, p); // each job has its own taps (games/delivery-goods.js, -taxi.js, -bus.js, -amb.js)
  dvUpd();
}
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
  dv.job.upd(dv); // the job draws its slots and panel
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
  if (inProg !== 'dlv') {
    // no shift: stop the timer (dlvGo starts it again)
    clearInterval(dvTimer);
    dvTimer = null;
    return;
  }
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
  // the stops in order: the pick-up, then where it goes (a job can have more: games/delivery-taxi.js)
  const ids = s.job.stops(c),
    stops = ids.map(id => id && s.map.places.find(p => p.id === id));
  if (timeout) toast('Time’s up: off you go with what you picked');
  if (!stops.length || stops.some(x => !x)) return dvCheck(timeout);
  const way = [];
  let at = s.car;
  for (const x of stops) {
    way.push(...dvWay(s.map, at, x.stop).slice(way.length ? 1 : 0));
    at = x.stop;
  }
  const h = stops[stops.length - 1],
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
  dvDone(dv.job.check(dv, timeout), timeout);
}
// the answer, part by part, as the Market shows it (vChips in ui/answers.js): a row per part, each a list of chips
// {k: 'ok' | 'bad' | 'miss' | 'extra', a: what you picked, b: the right one}, in the language being learned
const dvOne = (got, right) =>
  got == null
    ? [{ k: 'miss', b: right }]
    : got === right
      ? [{ k: 'ok', a: right }]
      : [{ k: 'bad', a: got, b: right }];
// a set (people): who is right, who wasn't asked for, who is missing
const dvSet = (got, want, say) => [
  ...got.map(x => (want.includes(x) ? { k: 'ok', a: say(x) } : { k: 'extra', a: say(x) })),
  ...want.filter(x => !got.includes(x)).map(x => ({ k: 'miss', b: say(x) }))
];
// a list in order (stops): place by place
const dvSeq = (got, want, say) =>
  Array.from({ length: Math.max(got.length, want.length) }, (_, i) =>
    i >= want.length
      ? { k: 'extra', a: say(got[i]) }
      : i >= got.length
        ? { k: 'miss', b: say(want[i]) }
        : got[i] === want[i]
          ? { k: 'ok', a: say(got[i]) }
          : { k: 'bad', a: say(got[i]), b: say(want[i]) }
  );
// a job's check gives {ok, happy, rows: [[label, chips]], good: place ids, bad: place ids}; the rest is shared
function dvDone(r, timeout) {
  const s = dv,
    o = s.cur.o;
  s.ans++;
  if (r.ok) s.right++;
  s.log.push({ o, ok: r.ok });
  s.phase = 'res';
  document.querySelectorAll('#stage .dvp[data-p]').forEach(g => {
    const id = g.dataset.p;
    g.classList.remove('sel');
    g.classList.toggle('ok', r.good.includes(id));
    g.classList.toggle('bad', r.bad.includes(id) && !r.good.includes(id));
  });
  $('#dvord').classList.remove('dvhid');
  dvShowRes(
    res(
      r.ok ? 'good' : 'bad',
      r.ok ? r.happy : timeout ? 'Too slow, and not quite correct.' : 'Not quite correct.',
      (r.ok ? '' : r.rows.map(([lab, xs]) => vChips(xs, lab)).join('')) + `<p class="dven">${esc(o.en)}</p>`
    ),
    s.k + 1 >= s.n ? 'End shift' : 'Next order'
  );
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
  const j = s.job.id,
    key = j + ':' + s.t,
    perfect = s.right === s.n,
    before = {
      maps: dvMaps().filter(m => dvOpen(j, m.id)).length,
      jobs: dvJobs().filter(x => dvJobOpen(x.id)).length
    };
  // with Unlock all maps or Unlock all jobs on, nothing counts toward unlocking (like Trains' Open all difficulties)
  const free = !!(S.dvo || S.dvj);
  if (perfect && !free) {
    (dvS().done[key] = dvS().done[key] || {})[s.n] = 1;
    save();
  }
  const nm =
      dvMaps().filter(m => dvOpen(j, m.id)).length > before.maps &&
      dvMaps().find((m, i) => i === before.maps),
    njob = dvJobs().filter(x => dvJobOpen(x.id)).length > before.jobs && dvJobs()[before.jobs],
    promo = (t, x) =>
      `<div class="mkpromo" role="status"><span class="mkpst" aria-hidden="true">★</span><div><b>${t}</b><span>${x}</span></div></div>`;
  look('dlv');
  $('#stage').innerHTML =
    `<div class="dvend"><h3>Shift done</h3><div class="big"><b>${s.right}</b><span>of ${s.n} orders correct${perfect ? ': a perfect shift!' : ''}</span></div>` +
    (njob ? promo('New job!', `You can now play ${esc(njob.en)} on every map.`) : '') +
    (nm ? promo('New map!', `${esc(nm.en)} is open now.`) : '') +
    `<div class="mkprog"><h5><span>${esc(s.job.en)}</span> · <span>${esc(s.map.en)}</span></h5><p>Perfect shifts here:</p>${dvTicks(dvS().done[key] || {})}${free ? `<p class="hh">${S.dvj ? 'Unlock all jobs' : 'Unlock all maps'} is on, so this shift didn’t count toward unlocking.</p>` : ''}</div>` +
    `<ul class="dvlog">${s.log.map(x => `<li class="${x.ok ? 'good' : 'bad'}"><span aria-hidden="true">${x.ok ? '✓' : '✗'}</span> <span lang="${LANG.code}">${esc(x.o.t)}</span></li>`).join('')}</ul>` +
    `</div><div class="btns endb"><button class="pri" id="same">Play again</button><button id="endx">Exit</button></div>`;
  bindEnd(s);
}

// ---------- this game in the list of activities (core/games.js) ----------
game('dlv', {
  tab: 95,
  test: true, // a draft: only with Test mode on
  name: 'Delivery',
  short: 'Delivery',
  // the header tile (20 Dec 2026; docs/tile-art.md): a corner of the town map, the van, the dotted route and the pin
  art: '<rect width="64" height="64" fill="#cfe8b0"/><circle cx="15" cy="17" r="10" fill="#9fd68a" stroke="#4a3b35" stroke-width="1.6"/><circle cx="13" cy="15" r="4.5" fill="#7cc46a" stroke="#4a3b35" stroke-width="1.4"/><rect x="49" y="49" width="12" height="11" rx="1.5" fill="#f9c4d8" stroke="#4a3b35" stroke-width="1.6"/><path d="M49 54.5h12" stroke="#4a3b35" stroke-width="1.2"/><path d="M-4 42H32Q42 42 42 32V-4" fill="none" stroke="#4a3b35" stroke-width="15"/><path d="M-4 42H32Q42 42 42 32V-4" fill="none" stroke="#9aa3ad" stroke-width="12"/><path d="M2 42H32Q42 42 42 32V22" fill="none" stroke="#4c7fd1" stroke-width="3.2" stroke-dasharray=".1 6" stroke-linecap="round"/><rect x="3" y="37.5" width="12" height="9" rx="3" fill="#ffd34d" stroke="#1c1830" stroke-width="1.6"/><rect x="10" y="39" width="3" height="6" rx="1" fill="#bfe6ff"/><path d="M42 23c-5-6-7.5-9-7.5-12.5a7.5 7.5 0 0 1 15 0C49.5 14 47 17 42 23z" fill="#e0473a" stroke="#1c1830" stroke-width="1.6" stroke-linejoin="round"/><circle cx="42" cy="10.5" r="2.7" fill="#fff"/>',
  icon: '<path d="M2.5 15.5V8a1.5 1.5 0 0 1 1.5-1.5h9.5v9H2.5z"/><path d="M13.5 9.5h4l3 3.5v2.5h-7z"/><circle cx="6.5" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
  tip: 'Drive orders around town: pick up, deliver to an address',
  look: 'dlv',
  go: 'dlvGo',
  sizes: [DV_SIZES, 4],
  topic: t => (dvMaps().some(m => m.id === t) ? t : dvMaps()[0].id), // locks are checked with the job (SUI.dlv)
  extra: d => ({ j: dvJobs().some(x => x.id === d.j) ? d.j : (dvJobs()[0] || DV_JOBS[0]).id }),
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
  optsNote: 'The look only changes how the map is drawn.',
  keys: [
    ['Q', 'hear the order'],
    ['↵', 'drive, then next order']
  ],
  leave: 'Leave this shift?',
  state: () => dv,
  track: 'delivery',
  view: 'delivery',
  play: 'delivery',
  params: (p, a) => {
    p.sub_game = a.j || 'food'; // the job, as the Market sends its shop
    p.game_parameters = 'map=' + (a.t || '');
    p.question_count = a.n;
  }
});
