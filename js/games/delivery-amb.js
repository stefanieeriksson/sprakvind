// games/delivery-amb.js: Delivery's Ambulance job: a call says where, who (one person in a group of 5) and what hurts (tap it on a body); then drive to the hospital.
//
// Rules (Dec 2026, the owner's design; docs/delivery.md):
// - A call names the place (a restaurant, a shop or an address), the patient (a man, woman, boy or girl with one
//   thing they wear, as in the Taxi: games/delivery-taxi.js) and what hurts (head, neck, shoulder, arm, hand, tummy,
//   leg, knee, foot). Light in tone: someone fell, something hurts; nothing is shown.
// - Tap the place on the map, the patient in the group waiting there, and the body part on the drawn body; then
//   Drive: the ambulance goes to the place and on to the hospital (each map has one).
// - The language's material: "delivery" → "amb" (body parts, frames) plus the Taxi's people and places.
const DVA_PARTS_EN = {
  head: 'head',
  neck: 'neck',
  shoulder: 'shoulder',
  arm: 'arm',
  hand: 'hand',
  belly: 'tummy',
  leg: 'leg',
  knee: 'knee',
  foot: 'foot'
};
const dvaL = () => (dvL() || {}).amb || null;
// the translation side: English, or the language file's "amb" → "gloss" (parts, his/her, he/she: [male, female])
const dvaG = () => {
  const g = (dvaL() || {}).gloss || {};
  return {
    parts: Object.assign({}, DVA_PARTS_EN, g.parts),
    his: g.his || ['his', 'her'],
    he: g.he || ['he', 'she']
  };
};
function dvaOrder(map, prevH) {
  const L = dvL(),
    T = L.taxi,
    A = L.amb,
    pick = a => a[Math.floor(Math.random() * a.length)],
    place = pick(dvtSpots(map).filter(p => p.id !== prevH)),
    { who, group } = dvtWho(1),
    x = who[0],
    part = pick(Object.keys(A.parts)),
    he = x.kind === 'man' || x.kind === 'boy',
    P = dvtPlace(L, T, place, 'at'),
    P2 = dvtPlace(L, T, place, 'to'), // {T}: coming to the place ("venga al restaurante")
    W = dvtSay(T, x),
    [f, fe] = pick(A.frames),
    t = f.replace('{P}', P[0]).replace('{T}', P2[0]).replace('{W}', W[0]).replace('{B}', A.parts[part]),
    en = fe
      .replace('{p}', P[1])
      .replace('{t}', P2[1])
      .replace('{w}', W[1])
      .replace('{b}', dvaG().parts[part])
      .replace(/\{his\}/g, dvaG().his[he ? 0 : 1])
      .replace(/\{he\}/g, dvaG().he[he ? 0 : 1]);
  return {
    t: dvtCaps(t),
    en: dvtCaps(en),
    from: place.id,
    who: [x.id],
    group,
    part,
    parts: 3,
    dishes: [],
    whoWords: [T.people[x.kind].w, T.wear[x.wear].w, x.col ? T.cols[x.col].w : ''].filter(Boolean),
    partW: A.parts[part],
    placeWords: (place.k === 's'
      ? [dvForm(L.shops[place.shop][0])]
      : place.k === 'h'
        ? [dvNumW(place.n), ...(L.words || [])]
        : []
    ).filter(Boolean)
  };
}
// the body to tap (front view); a part is a <g data-part>
function dvaBody(sel) {
  const O = 'stroke="#4a3b35" stroke-width="1.8" stroke-linejoin="round"',
    g = (k, inner) => `<g class="dvbp${sel === k ? ' sel' : ''}" data-part="${k}">${inner}</g>`;
  return (
    `<svg viewBox="0 0 120 172" class="dvbody" role="group" aria-label="Tap where it hurts">` +
    `<rect x="45" y="44" width="30" height="22" rx="6" fill="#e8dcc8" ${O}/>` +
    g(
      'arm',
      `<rect x="21" y="52" width="12" height="46" rx="6" ${O}/><rect x="87" y="52" width="12" height="46" rx="6" ${O}/>`
    ) +
    g(
      'leg',
      `<rect x="46" y="88" width="13" height="66" rx="6" ${O}/><rect x="61" y="88" width="13" height="66" rx="6" ${O}/>`
    ) +
    g('belly', `<rect x="45" y="62" width="30" height="30" rx="7" ${O}/>`) +
    g('shoulder', `<circle cx="38" cy="50" r="9" ${O}/><circle cx="82" cy="50" r="9" ${O}/>`) +
    g('neck', `<rect x="53" y="32" width="14" height="12" rx="4" ${O}/>`) +
    g(
      'head',
      `<circle cx="60" cy="19" r="15" ${O}/><circle cx="55" cy="18" r="1.4" fill="#3d3a3a" stroke="none"/><circle cx="65" cy="18" r="1.4" fill="#3d3a3a" stroke="none"/>`
    ) +
    g('hand', `<circle cx="27" cy="105" r="7.5" ${O}/><circle cx="93" cy="105" r="7.5" ${O}/>`) +
    g('knee', `<circle cx="52.5" cy="122" r="7.5" ${O}/><circle cx="67.5" cy="122" r="7.5" ${O}/>`) +
    g(
      'foot',
      `<ellipse cx="50" cy="161" rx="10" ry="6" ${O}/><ellipse cx="70" cy="161" rx="10" ry="6" ${O}/>`
    ) +
    `</svg>`
  );
}
Object.assign(
  DV_JOBS.find(j => j.id === 'amb'),
  {
    k: 'a',
    from: 'Where',
    what: 'Who',
    order: (map, prevH) => dvaOrder(map, prevH),
    cur: () => ({ from: null, who: [], part: null }),
    tap: (s, p) => {
      if (!['r', 's', 'h'].includes(p.k)) return; // schools and bus stops are the school bus's
      s.cur.from = s.cur.from === p.id ? null : p.id;
    },
    stops: c => (c.from ? [c.from, 'hosp'] : [null]),
    upd: s => {
      const c = s.cur,
        o = c.o,
        from = c.from && dvtPl(s, c.from),
        A = dvaL(),
        man = c.who[0] && o.group.find(x => x.id === c.who[0]);
      document
        .querySelectorAll('#stage .dvp[data-p]')
        .forEach(g => g.classList.toggle('sel', g.dataset.p === c.from));
      $('#dvslots').innerHTML =
        `<div class="dvslot${from ? ' on' : ''}"><span class="dvsl">Where</span><span class="dvsv">${from ? `<span lang="${LANG.code}">${esc(dvPlaceName(from))}</span>` : '<em>Tap the place on the map</em>'}</span></div>` +
        `<div class="dvslot${man ? ' on' : ''}"><span class="dvsl">Who</span><span class="dvsv">${man ? `<span class="dvtmini">${dvtDraw(man)}</span>` : `<em>${from ? 'Tap the patient below' : 'Find the place first'}</em>`}</span></div>` +
        `<div class="dvslot${c.part ? ' on' : ''}"><span class="dvsl">What hurts</span><span class="dvsv">${c.part ? `<span lang="${LANG.code}">${esc(A.parts[c.part])}</span>` : `<em>${from ? 'Tap it on the body' : 'Then tap it on the body'}</em>`}</span></div>`;
      const m = $('#dvmenu');
      m.className = 'dvmenu dvamb';
      m.innerHTML = from
        ? `<div class="dvpeople">${o.group.map(x => `<button type="button" class="dvman" data-man="${x.id}" lang="${LANG.code}" aria-pressed="${c.who.includes(x.id)}" aria-label="${esc(dvtSay(dvtL(), x)[0])}">${dvtDraw(x)}</button>`).join('')}</div>${dvaBody(c.part)}`
        : '';
      m.onclick = e => {
        if (s.phase !== 'pick') return;
        const b = e.target.closest('[data-man]'),
          bp = e.target.closest('[data-part]');
        if (b) c.who = c.who[0] === b.dataset.man ? [] : [b.dataset.man];
        else if (bp) c.part = c.part === bp.dataset.part ? null : bp.dataset.part;
        else return;
        s.job.upd(s);
      };
      $('#dvdrive').disabled = !(from && man && c.part);
    },
    check: s => {
      const c = s.cur,
        o = c.o,
        A = dvaL(),
        T = dvtL(),
        okP = c.from === o.from,
        okW = c.who.length === 1 && c.who[0] === o.who[0],
        okB = c.part === o.part,
        name = id => (id ? dvLg(esc(dvPlaceName(dvtPl(s, id)))) : 'none'),
        said = ids =>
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
      recW(o.placeWords, okP);
      recW(o.whoWords, okW);
      recW([o.partW], okB);
      return {
        ok: okP && okW && okB,
        happy: 'At the hospital in time! The patient is in good hands.',
        rows: [
          [okP, 'Where', name(c.from), name(o.from)],
          [okW, 'Who', said(c.who), said(o.who)],
          [okB, 'What hurts', c.part ? dvLg(esc(A.parts[c.part])) : 'nothing', dvLg(esc(A.parts[o.part]))]
        ],
        good: [o.from],
        bad: c.from ? [c.from] : []
      };
    }
  }
);
