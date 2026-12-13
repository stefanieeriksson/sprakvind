// games/delivery-taxi.js: Delivery's Taxi job: pick up the right people (drawn, described by kind + one thing they wear) and drive them to 1–2 stops in order.
//
// Rules (Dec 2026, the owner's design; docs/delivery.md):
// - An order says where the passengers are (a restaurant, a shop or an address), who they are (1–2 people: a man,
//   woman, boy or girl with one thing: glasses, a beard, a moustache, or a coloured coat, T-shirt, hat, cap, scarf or
//   dress) and where they go (1 stop, or 2 in order: "first … then …").
// - Taps on the map: the first is the pick-up; after that each tap adds a stop (up to 3); tapping the pick-up or a
//   stop again takes it off. A group of 5 people waits at the pick-up: tap the passengers.
// - Right = the right pick-up, exactly the right people, and the right stops in the right order.
// - The language's material: "delivery" → "taxi" in its language file (docs/delivery.md). The English glosses are here.
const DVT_KINDS = ['man', 'woman', 'boy', 'girl'];
const DVT_WEAR = ['glasses', 'beard', 'moustache', 'coat', 'tshirt', 'hat', 'cap', 'scarf', 'dress'];
const DVT_ONLY = { beard: ['man'], moustache: ['man'], dress: ['woman', 'girl'] };
const DVT_COLS = { red: '#e8636b', blue: '#4c7fd1', green: '#7cc46a', yellow: '#ffd34d' };
const DVT_EN = {
  kind: { man: 'a man', woman: 'a woman', boy: 'a boy', girl: 'a girl' },
  wear: {
    glasses: 'with glasses',
    beard: 'with a beard',
    moustache: 'with a moustache',
    coat: 'in a {c} coat',
    tshirt: 'in a {c} T-shirt',
    hat: 'in a {c} hat',
    cap: 'in a {c} cap',
    scarf: 'with a {c} scarf',
    dress: 'in a {c} dress'
  },
  n: [
    { be: 'I’m', go: 'I’m going', me: 'me', who: 'I’m {a}.' },
    { be: 'we’re', go: 'we’re going', me: 'us', who: 'there are two of us: {a} and {b}.' }
  ],
  seq: ['{a}', 'first {a}, then {b}'],
  def: { man: 'the man', woman: 'the woman', boy: 'the boy', girl: 'the girl' },
  rest: 'the {c} restaurant',
  shop: 'the {x}',
  addr: '{s}, number {n}',
  at: 'at {x}',
  to: 'to {x}'
};
const dvtL = () => (dvL() || {}).taxi || null;
// the translation side: DVT_EN, or the language file's "taxi" → "gloss" where the translations aren't English (the
// English pack's are Swedish). people/def/wear are merged key by key; wear may be {s, g} and cols {gender: form}.
const dvtG = () => {
  const g = (dvtL() || {}).gloss || {},
    o = Object.assign({}, DVT_EN, g);
  for (const k of ['kind', 'def', 'wear'])
    o[k] = Object.assign({}, DVT_EN[k], g[k === 'kind' ? 'people' : k]);
  o.cols = g.cols || {};
  return o;
};
// a person on the translation side ("a man in a red coat"); def = with the definite form ("the man …")
function dvtGloss(x, def) {
  const G = dvtG(),
    w = G.wear[x.wear],
    ws = typeof w === 'string' ? w : w.s,
    cf = G.cols[x.col],
    c = !x.col ? '' : !cf ? x.col : typeof cf === 'string' ? cf : cf[w.g] || cf[''] || Object.values(cf)[0];
  return (def ? G.def : G.kind)[x.kind] + ' ' + ws.replace('{c}', c);
}
const dvtOk = (kind, wear) => !DVT_ONLY[wear] || DVT_ONLY[wear].includes(kind);
const dvtColoured = w => !['glasses', 'beard', 'moustache'].includes(w);
// a person: {id, kind, wear, col, skin, hair, top}
function dvtPerson(kind, wear, col) {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  return {
    id: 'p' + Math.random().toString(36).slice(2, 8),
    kind,
    wear,
    col: dvtColoured(wear) ? col || pick(Object.keys(DVT_COLS)) : null,
    skin: pick(['#f5d0b0', '#e0ac85', '#b97a56', '#8d5a3b']),
    hair: pick(['#4a3b35', '#8a5a32', '#d9a35b', '#3d3a3a']),
    top: pick(['#c8ccd4', '#d9c3a5', '#fff8ea', '#b5c4cf'])
  };
}
const dvtSame = (a, b) => a.kind === b.kind && a.wear === b.wear && (a.col || '') === (b.col || '');
// a person as the order says it, in the language and in English
function dvtSay(T, x) {
  const k = T.people[x.kind],
    w = T.wear[x.wear],
    c = x.col ? T.cols[x.col][w.g] || T.cols[x.col].w : '';
  return [k.s + ' ' + w.s.replace('{c}', c), dvtGloss(x)];
}
// a place in an order: where you are (at) or where you go (to); [language, English]
function dvtPlace(L, T, p, form) {
  const G = dvtG();
  let x, e;
  if (p.k === 'r') {
    x = T.rest.replace('{c}', dvForm(L.cu[p.cu][0]));
    e = G.rest.replace('{c}', L.cu[p.cu][1]);
  } else if (p.k === 's') {
    x = dvForm(L.shops[p.shop][0]);
    e = G.shop.replace('{x}', L.shops[p.shop][1]);
  } else {
    const st = dvStreet(L, p.st);
    x = T.addr.replace('{S}', st).replace('{N}', dvNumW(p.n) || String(p.n));
    e = G.addr.replace('{s}', st).replace('{n}', p.n);
  }
  let t = T[form].replace('{x}', x);
  for (const [a, b] of T.fix || []) t = t.split(a).join(b);
  return [t, G[form].replace('{x}', e)];
}
// capital letters at the start and after . ? ! (also after ¿ ¡)
const dvtCaps = t => t.replace(/(^|[.?!]\s+)([¿¡]?)(\p{Ll})/gu, (m, a, b, c) => a + b + c.toUpperCase());
// np people to find (all different), and the group of 5 they wait in: each other person differs from one of them in
// one thing (who, what they wear, or its colour). Also used by the ambulance and the school bus (children only).
function dvtWho(np, kinds = DVT_KINDS) {
  const pick = a => a[Math.floor(Math.random() * a.length)],
    who = [];
  while (who.length < np) {
    const kind = pick(kinds),
      wear = pick(DVT_WEAR.filter(w => dvtOk(kind, w))),
      x = dvtPerson(kind, wear);
    if (!who.some(y => dvtSame(x, y))) who.push(x);
  }
  const group = who.slice();
  for (let tries = 0; group.length < 5 && tries < 200; tries++) {
    const t = pick(who),
      r = Math.random();
    let x;
    if (r < 0.35) x = dvtPerson(pick(kinds.filter(k => k !== t.kind && dvtOk(k, t.wear))), t.wear, t.col);
    else if (r < 0.65 && t.col)
      x = dvtPerson(t.kind, t.wear, pick(Object.keys(DVT_COLS).filter(c => c !== t.col)));
    else x = dvtPerson(t.kind, pick(DVT_WEAR.filter(w => w !== t.wear && dvtOk(t.kind, w))));
    if (!x.kind || group.some(y => dvtSame(x, y))) continue;
    group.push(x);
  }
  group.sort(() => Math.random() - 0.5);
  return { who, group };
}
// the places a passenger or patient can be at: restaurants, shops and houses
const dvtSpots = map => map.places.filter(p => p.k === 'r' || p.k === 's' || p.k === 'h');
function dvtOrder(map, prevH) {
  const L = dvL(),
    T = L.taxi,
    pick = a => a[Math.floor(Math.random() * a.length)],
    spots = dvtSpots(map),
    from = pick(spots.filter(p => p.id !== prevH)),
    ns = Math.random() < 0.6 ? 1 : 2,
    stops = spots
      .filter(p => p.id !== from.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, ns),
    np = Math.random() < 0.6 ? 1 : 2,
    { who, group } = dvtWho(np);
  const n = T.n[np - 1],
    ne = dvtG().n[np - 1],
    ws = who.map(x => dvtSay(T, x)),
    P = dvtPlace(L, T, from, 'at'),
    Ds = stops.map(p => dvtPlace(L, T, p, 'to')),
    D = T.seq[ns - 1].replace('{a}', Ds[0][0]).replace('{b}', (Ds[1] || [])[0]),
    De = dvtG()
      .seq[ns - 1].replace('{a}', Ds[0][1])
      .replace('{b}', (Ds[1] || [])[1]),
    W = n.who.replace('{a}', ws[0][0]).replace('{b}', (ws[1] || [])[0]),
    We = ne.who.replace('{a}', ws[0][1]).replace('{b}', (ws[1] || [])[1]),
    [f, fe] = pick(T.frames),
    fill = (t, x, p, w, d) =>
      t
        .replace('{be}', x.be)
        .replace('{go}', x.go)
        .replace('{me}', x.me)
        .replace(/\{P\}|\{p\}/, p)
        .replace(/\{who\}/, w)
        .replace(/\{D\}|\{d\}/, d);
  const placeWords = [from, ...stops].flatMap(p =>
    p.k === 's' ? [dvForm(L.shops[p.shop][0])] : p.k === 'h' ? [dvNumW(p.n), ...(L.words || [])] : []
  );
  return {
    t: dvtCaps(fill(f, n, P[0], W, D)),
    en: dvtCaps(fill(fe, ne, P[1], We, De)),
    from: from.id,
    stops: stops.map(p => p.id),
    who: who.map(x => x.id),
    whoTxt: ws.map(x => x[0]),
    group,
    parts: np + ns,
    dishes: [],
    whoWords: who
      .flatMap(x => [T.people[x.kind].w, T.wear[x.wear].w, x.col ? T.cols[x.col].w : ''])
      .filter(Boolean),
    placeWords: placeWords.filter(Boolean)
  };
}
// a person drawn standing (44 × 70), kids smaller; flat colours with the Market's brown outline
function dvtDraw(x) {
  const O = 'stroke="#4a3b35" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"',
    kid = x.kind === 'boy' || x.kind === 'girl',
    fem = x.kind === 'woman' || x.kind === 'girl',
    col = DVT_COLS[x.col] || '',
    top = x.wear === 'tshirt' || x.wear === 'coat' ? col : x.top;
  let s = '';
  // legs
  if (x.wear === 'dress')
    s += `<path d="M17 52v13M27 52v13" stroke="${x.skin}" stroke-width="4" stroke-linecap="round"/>`;
  else
    s += `<rect x="14" y="44" width="16" height="22" rx="3" fill="#5b6472" ${O}/><path d="M22 47v19" stroke="#4a3b35" stroke-width="1.2"/>`;
  // long hair behind the head
  if (fem) s += `<path d="M12 14c0-8 20-8 20 0v13h-20z" fill="${x.hair}" ${O}/>`;
  // body: dress, coat or top
  if (x.wear === 'dress') s += `<path d="M15 22h14l5 31H10z" fill="${col}" ${O}/>`;
  else if (x.wear === 'coat')
    s += `<path d="M13 22h18l2 32H11z" fill="${col}" ${O}/><path d="M22 23v30" stroke="#4a3b35" stroke-width="1.2"/><circle cx="24.5" cy="31" r="1" fill="#4a3b35"/><circle cx="24.5" cy="39" r="1" fill="#4a3b35"/>`;
  else s += `<path d="M13 22h18l3 9-4 1v14H14V32l-4-1z" fill="${top}" ${O}/>`;
  // head
  s += `<circle cx="22" cy="14" r="8" fill="${x.skin}" ${O}/>`;
  // hair on top
  if (!fem) s += `<path d="M14 13c0-7 16-7 16 0-4-3-12-3-16 0z" fill="${x.hair}" ${O}/>`;
  else s += `<path d="M14 12c1-6 15-6 16 0-5-2-11-2-16 0z" fill="${x.hair}" ${O}/>`;
  if (x.kind === 'girl')
    s += `<circle cx="12" cy="16" r="3" fill="${x.hair}" ${O}/><circle cx="32" cy="16" r="3" fill="${x.hair}" ${O}/>`;
  // face
  s += `<circle cx="19" cy="14" r="1.1" fill="#3d3a3a"/><circle cx="25" cy="14" r="1.1" fill="#3d3a3a"/>`;
  if (x.wear === 'beard') s += `<path d="M15 15c1 9 13 9 14 0-2 3-12 3-14 0z" fill="${x.hair}" ${O}/>`;
  else if (x.wear === 'moustache')
    s += `<path d="M18 18.5c2-2 6-2 8 0-2 .8-6 .8-8 0z" fill="${x.hair}" stroke="#4a3b35" stroke-width="1"/>`;
  else
    s += `<path d="M19.5 18c1.5 1.2 3.5 1.2 5 0" fill="none" stroke="#4a3b35" stroke-width="1.1" stroke-linecap="round"/>`;
  if (x.wear === 'glasses')
    s += `<circle cx="19" cy="14" r="3" fill="none" stroke="#3d3a3a" stroke-width="1.4"/><circle cx="25" cy="14" r="3" fill="none" stroke="#3d3a3a" stroke-width="1.4"/><path d="M22 14h0" stroke="#3d3a3a" stroke-width="1.4"/>`;
  if (x.wear === 'hat')
    s += `<ellipse cx="22" cy="8" rx="12" ry="2.6" fill="${col}" ${O}/><path d="M16 8V3.5c0-2 12-2 12 0V8z" fill="${col}" ${O}/>`;
  if (x.wear === 'cap')
    s += `<path d="M14 10c0-7 16-7 16 0z" fill="${col}" ${O}/><path d="M28 9.5h7" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`;
  if (x.wear === 'scarf')
    s += `<path d="M15 21.5h14v4H15z" fill="${col}" ${O}/><path d="M25 25l1 9h-4l-1-9z" fill="${col}" ${O}/>`;
  return `<svg viewBox="0 0 44 70" class="dvtsvg" aria-hidden="true"><g${kid ? ' transform="translate(5 14) scale(.8)"' : ''}>${s}</g></svg>`;
}
const dvtPl = (s, id) => s.map.places.find(p => p.id === id);
Object.assign(
  DV_JOBS.find(j => j.id === 'taxi'),
  {
    k: 't',
    from: 'Pick up at',
    what: 'Who',
    avail: () => !!dvtL(),
    order: (map, prevH) => dvtOrder(map, prevH),
    cur: () => ({ from: null, stops: [], who: [] }),
    tap: (s, p) => {
      const c = s.cur;
      if (!['r', 's', 'h'].includes(p.k)) return; // schools and bus stops are the school bus's
      if (c.from === p.id) c.from = null;
      else if (c.stops.includes(p.id)) c.stops = c.stops.filter(x => x !== p.id);
      else if (!c.from) c.from = p.id;
      else if (c.stops.length < 3) c.stops.push(p.id);
    },
    stops: c => ([c.from, ...c.stops].filter(Boolean).length > 1 ? [c.from, ...c.stops] : [null]),
    upd: s => {
      const c = s.cur,
        o = c.o,
        from = c.from && dvtPl(s, c.from),
        name = p => esc(dvPlaceName(p));
      document.querySelectorAll('#stage .dvp[data-p]').forEach(g => {
        g.classList.toggle('sel', g.dataset.p === c.from || c.stops.includes(g.dataset.p));
      });
      // the numbers on the stops (1, 2, 3) and P on the pick-up
      const svg = $('#stage .dvmap');
      let pins = svg.querySelector('#dvpins');
      if (!pins) {
        $('#dvcar').insertAdjacentHTML('beforebegin', '<g id="dvpins"></g>');
        pins = svg.querySelector('#dvpins');
      }
      pins.innerHTML = [c.from, ...c.stops]
        .map((id, i) => {
          const p = id && dvtPl(s, id);
          if (!p) return '';
          return `<g class="dvpin"><circle cx="${p.x + p.w}" cy="${p.y}" r="9"/><text x="${p.x + p.w}" y="${p.y + 3.5}">${i ? i : 'P'}</text></g>`;
        })
        .join('');
      $('#dvslots').innerHTML =
        `<div class="dvslot${from ? ' on' : ''}"><span class="dvsl">Pick up at</span><span class="dvsv">${from ? `<span lang="${LANG.code}">${name(from)}</span>` : '<em>Tap where they are</em>'}</span></div>` +
        `<div class="dvslot${c.who.length ? ' on' : ''}"><span class="dvsl">Who</span><span class="dvsv">${c.who.length ? c.who.map(id => `<span class="dvtmini">${dvtDraw(o.group.find(x => x.id === id))}</span>`).join('') : `<em>${from ? 'Tap the passengers below' : 'Pick up first'}</em>`}</span></div>` +
        `<div class="dvslot${c.stops.length ? ' on' : ''}"><span class="dvsl">Stops</span><span class="dvsv">${c.stops.length ? c.stops.map((id, i) => `<span class="dvstop" lang="${LANG.code}"><b>${i + 1}</b> ${name(dvtPl(s, id))}</span>`).join('') : `<em>${from ? 'Tap the stops in order' : 'Then tap the stops'}</em>`}</span></div>`;
      $('#dvmenu').className = 'dvmenu dvpeople';
      $('#dvmenu').innerHTML = from
        ? o.group
            .map(
              x =>
                `<button type="button" class="dvman" data-man="${x.id}" lang="${LANG.code}" aria-pressed="${c.who.includes(x.id)}" aria-label="${esc(dvtSay(dvtL(), x)[0])}">${dvtDraw(x)}</button>`
            )
            .join('')
        : '';
      $('#dvmenu').onclick = e => {
        const b = e.target.closest('[data-man]');
        if (!b || s.phase !== 'pick') return;
        const id = b.dataset.man;
        c.who = c.who.includes(id) ? c.who.filter(x => x !== id) : [...c.who, id];
        s.job.upd(s);
      };
      $('#dvdrive').disabled = !(from && c.who.length && c.stops.length);
    },
    check: s => {
      const c = s.cur,
        o = c.o,
        okP = c.from === o.from,
        okW = c.who.length === o.who.length && o.who.every(id => c.who.includes(id)),
        okS = c.stops.join() === o.stops.join(),
        name = id => (id ? dvLg(esc(dvPlaceName(dvtPl(s, id)))) : 'none'),
        T = dvtL();
      recW(o.whoWords, okW);
      recW(o.placeWords, okP && okS);
      const said = ids =>
        ids.length
          ? dvLg(
              ids
                .map(id =>
                  esc(
                    dvtSay(
                      T,
                      o.group.find(x => x.id === id)
                    )[0]
                  )
                )
                .join(', ')
            )
          : 'nobody';
      return {
        ok: okP && okW && okS,
        happy: 'Dropped off! The passengers are happy.',
        rows: [
          [okP, 'Pick up at', name(c.from), name(o.from)],
          [okW, 'Who', said(c.who), said(o.who)],
          [okS, 'Stops', c.stops.map(name).join(' → ') || 'none', o.stops.map(name).join(' → ')]
        ],
        good: [o.from, ...o.stops],
        bad: [c.from, ...c.stops].filter(Boolean)
      };
    }
  }
);
