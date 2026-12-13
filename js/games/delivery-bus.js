// games/delivery-bus.js: Delivery's School bus job: pick up children at a bus stop and take each to the right school (a sorting puzzle).
//
// Rules (Dec 2026, the owner's design; docs/delivery.md):
// - Each map has three schools (primary school, music school, swimming pool; their signs: a blackboard, a note,
//   waves) and two bus stops, one per street.
// - An order names the bus stop ("la parada de la calle Mayor") and says which child goes where: 2–3 children, each
//   a boy or girl with one thing they wear (as in the Taxi), e.g. "La niña con un vestido rojo va a la piscina."
// - Tap the stop: five children wait there (the others differ from a named child in one thing). Tap a child, then
//   their school on the map; tap a child again to change. Then Drive: the bus goes to the stop and on to the schools.
// - Right = the right stop, and exactly the named children, each at the right school.
// - The language's material: "delivery" → "bus" (schools, the stop, frames) plus the Taxi's people.
const DVB_KIDS = ['boy', 'girl'];
const dvbL = () => (dvL() || {}).bus || null;
// the translation side: English, or the language file's "bus" → "gloss" (the English pack's is Swedish)
const dvbG = () =>
  Object.assign(
    { go: '{k} is going {to}.', stop: 'the bus stop on {s}', school: 'the {x}' },
    (dvbL() || {}).gloss
  );
function dvbOrder(map, prevH) {
  const L = dvL(),
    T = L.taxi,
    B = L.bus,
    pick = a => a[Math.floor(Math.random() * a.length)],
    stop = pick(map.places.filter(p => p.k === 'stop')),
    schools = map.places.filter(p => p.k === 'sch'),
    nk = Math.random() < 0.5 ? 2 : 3,
    { who, group } = dvtWho(nk, DVB_KIDS),
    as = Object.fromEntries(who.map(x => [x.id, pick(schools).id])),
    to = id => {
      const p = schools.find(x => x.id === id);
      let t = L.taxi.to.replace('{x}', dvForm(B.schools[p.type][0]));
      for (const [a, b] of T.fix || []) t = t.split(a).join(b);
      return [t, dvtG().to.replace('{x}', dvbG().school.replace('{x}', B.schools[p.type][1]))];
    },
    // a child as the order says it: the definite form ("la niña con …", "the girl in …")
    kid = x => {
      const w = T.wear[x.wear],
        c = x.col ? T.cols[x.col][w.g] || T.cols[x.col].w : '';
      return [(T.people[x.kind].d || T.people[x.kind].w) + ' ' + w.s.replace('{c}', c), dvtGloss(x, true)];
    },
    lines = who.map(x => {
      const [k, ke] = kid(x),
        [t, te] = to(as[x.id]);
      return [B.go.replace('{k}', k).replace('{to}', t), dvbG().go.replace('{k}', ke).replace('{to}', te)];
    }),
    stTxt = B.stop.replace('{S}', dvStreet(L, stop.st)),
    P = T.at.replace('{x}', stTxt),
    [f, fe] = pick(B.frames);
  return {
    t: dvtCaps(f.replace('{P}', P).replace('{L}', lines.map(x => x[0]).join(' '))),
    en: dvtCaps(
      fe
        .replace('{p}', dvtG().at.replace('{x}', dvbG().stop.replace('{s}', dvStreet(L, stop.st))))
        .replace('{l}', lines.map(x => x[1]).join(' '))
    ),
    from: stop.id,
    as,
    who: who.map(x => x.id),
    group,
    parts: 1 + nk,
    dishes: [],
    whoWords: who
      .flatMap(x => [T.people[x.kind].w, T.wear[x.wear].w, x.col ? T.cols[x.col].w : ''])
      .filter(Boolean),
    schWords: [...new Set(Object.values(as))].map(id =>
      dvForm(B.schools[schools.find(p => p.id === id).type][0])
    ),
    stopWords: [...(B.words || []), ...(L.words || [])]
  };
}
Object.assign(
  DV_JOBS.find(j => j.id === 'bus'),
  {
    k: 'b',
    from: 'Pick up at',
    what: 'Children',
    order: (map, prevH) => dvbOrder(map, prevH),
    cur: () => ({ from: null, as: {}, act: null }),
    tap: (s, p) => {
      const c = s.cur;
      if (p.k === 'stop') c.from = c.from === p.id ? null : p.id;
      else if (p.k === 'sch') {
        if (!c.act) return toast(c.from ? 'Tap a child first, then their school' : 'Find the bus stop first');
        c.as[c.act] = p.id;
        c.act = null;
      } else toast('The school bus only stops at bus stops and schools');
    },
    stops: c => {
      const sch = [...new Set(Object.values(c.as))];
      return c.from && sch.length ? [c.from, ...sch] : [null];
    },
    upd: s => {
      const c = s.cur,
        o = c.o,
        from = c.from && dvPl(s, c.from),
        kids = Object.keys(c.as);
      document.querySelectorAll('#stage .dvp[data-p]').forEach(g => {
        g.classList.toggle('sel', g.dataset.p === c.from || Object.values(c.as).includes(g.dataset.p));
      });
      $('#dvslots').innerHTML =
        `<div class="dvslot${from ? ' on' : ''}"><span class="dvsl">Pick up at</span><span class="dvsv">${from ? `<span lang="${LANG.code}">${esc(dvPlaceName(from))}</span>` : '<em>Tap the bus stop on the map</em>'}</span></div>` +
        `<div class="dvslot${kids.length ? ' on' : ''}"><span class="dvsl">Children</span><span class="dvsv dvbkids">${kids.length ? kids.map(id => `<span class="dvbk"><span class="dvtmini">${dvtDraw(o.group.find(x => x.id === id))}</span><span lang="${LANG.code}">${esc(dvPlaceName(dvPl(s, c.as[id])))}</span></span>`).join('') : `<em>${from ? 'Tap a child below, then their school on the map' : 'Then each child and their school'}</em>`}</span></div>`;
      const m = $('#dvmenu');
      m.className = 'dvmenu dvpeople';
      m.innerHTML = from
        ? o.group
            .map(x => {
              const sch = c.as[x.id] && dvPl(s, c.as[x.id]);
              return `<button type="button" class="dvman${c.act === x.id ? ' act' : ''}" data-man="${x.id}" lang="${LANG.code}" aria-pressed="${!!sch || c.act === x.id}" aria-label="${esc(dvtSay(dvtL(), x)[0])}">${dvtDraw(x)}${sch ? `<svg viewBox="0 0 30 22" class="dvbsign" aria-hidden="true">${dvSchoolSign(sch.type, 15, 11)}</svg>` : ''}</button>`;
            })
            .join('')
        : '';
      m.onclick = e => {
        const b = e.target.closest('[data-man]');
        if (!b || s.phase !== 'pick') return;
        const id = b.dataset.man;
        if (c.as[id]) {
          delete c.as[id]; // tap a placed child again to choose again
          c.act = id;
        } else c.act = c.act === id ? null : id;
        s.job.upd(s);
      };
      $('#dvdrive').disabled = !(from && kids.length);
    },
    check: s => {
      const c = s.cur,
        o = c.o,
        T = dvtL(),
        okP = c.from === o.from,
        okK = Object.keys(c.as).length === o.who.length && o.who.every(id => c.as[id] === o.as[id]),
        name = id => dvPlaceName(dvPl(s, id)),
        kid = (id, sch) =>
          dvtSay(
            T,
            o.group.find(x => x.id === id)
          )[0] +
          ' → ' +
          name(sch);
      recW(o.stopWords, okP);
      recW(o.whoWords, okK);
      recW(o.schWords, okK);
      return {
        ok: okP && okK,
        happy: 'Everyone’s at school on time!',
        rows: [
          ['Pick up at', dvOne(c.from ? name(c.from) : null, name(o.from))],
          [
            'Children',
            [
              ...Object.entries(c.as).map(([id, sch]) =>
                !o.as[id]
                  ? { k: 'extra', a: kid(id, sch) }
                  : o.as[id] === sch
                    ? { k: 'ok', a: kid(id, sch) }
                    : { k: 'bad', a: kid(id, sch), b: kid(id, o.as[id]) }
              ),
              ...o.who.filter(id => !c.as[id]).map(id => ({ k: 'miss', b: kid(id, o.as[id]) }))
            ]
          ]
        ],
        good: [o.from, ...Object.values(o.as)],
        bad: [c.from, ...Object.values(c.as)].filter(Boolean)
      };
    }
  }
);
