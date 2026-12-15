// games/market-fix.js: The Market's fix-it service: a customer says what's broken and where; pick WHERE, WHAT and the tools.
//
// A service shop with "fix" in the language file (docs/shops-schema.md): rooms (WHERE, the Home pack's rooms),
// things (WHAT: the pool of fixable things; each shift shows the same 5 rooms and 7 things, fixSet), when (WHEN, an option: Advanced
// options → "Ask when"; the customer also asks for a day and you pick it). Each order has "room" and "thing" (words)
// and its tools in "items" (alt = other tools that also do the job). The shelf shows all 16 tools (4 × 4), always in
// the same places (SHELF_ORDER.fix in games/market.js). Right needs the tools AND where AND what (AND when).
const fixOn = sh => !!(sh && sh.fix);
const fixAskWhen = () => hideOf('mkt', 'when') === 'on';
// the options row (Advanced options), shown only for the fix-it service
function fixCtl() {
  const sh = SHOPS.find(fixOn);
  if (!sh) return '';
  return `<div class="hctl fxctl" data-hm="mkt" hidden><span class="hl" id="h-mkt-when">Ask when</span><span class="hseg" role="group" aria-labelledby="h-mkt-when" data-hk="when">${[
    ['off', 'Off'],
    ['on', 'On']
  ]
    .map(
      ([v, t]) =>
        `<button type="button" data-hv="${v}" aria-pressed="${fixAskWhen() === (v === 'on')}">${t}</button>`
    )
    .join(
      ''
    )}</span><p class="hh">On: customers also say which day to come; pick it (the days are short forms, in order).</p></div>`;
}
// the shift's rooms and things (Dec 2026, like a goods shop's fixed shelf): 5 rooms (WHERE) and 7 things (WHAT),
// taken from jobs in random order while they still fit, so every one has jobs (with 10 rooms and 76 jobs that is
// about 25 jobs a shift, rarely under 15); each in its list's own order
const FIX_ROOMS = 5,
  FIX_THINGS = 7;
function fixSet(sh) {
  const rp = (sh.fix.rooms || []).filter(w => wcard(w)),
    tp = (sh.fix.things || []).filter(w => wcard(w)),
    R = [],
    T = [];
  for (const o of mix(sh.orders.slice())) {
    if (!rp.includes(o.room) || !tp.includes(o.thing)) continue;
    const r = R.includes(o.room) || R.length < FIX_ROOMS,
      t = T.includes(o.thing) || T.length < FIX_THINGS;
    if (r && t) {
      if (!R.includes(o.room)) R.push(o.room);
      if (!T.includes(o.thing)) T.push(o.thing);
    }
  }
  return { rooms: rp.filter(w => R.includes(w)), things: tp.filter(w => T.includes(w)) };
}
// a new job: the WHAT choices (the shift's things) and (with Ask when) the day they ask for
function fixStart(s, o) {
  const fx = s.sh.fix,
    set =
      s.fxset && s.fxset.things.includes(o.thing) && s.fxset.rooms.includes(o.room) ? s.fxset : fixSet(s.sh),
    things = set.things,
    wh = fixAskWhen() && (fx.when || []).length ? fx.when[Math.floor(Math.random() * fx.when.length)] : null;
  return { o, things, rooms: set.rooms, wh, room: null, thing: null, when: null };
}
const fixLab = w => esc(core((wcard(w) || {}).es || w));
// the job card: WHERE, WHAT (and WHEN) above the counter, as pictures (fix.e in the language file); the word under a
// picture follows the shelf-label setting (Advanced options → Labels), so with labels off you must know the word
function fixPanel(s) {
  const f = s.fx,
    fe = s.sh.fix.e || {},
    tile = (v, pic, lab, name) =>
      `<button type="button" class="fxb${lab ? '' : ' nolab'}" data-v="${esc(v)}" aria-pressed="false" aria-label="${lab ? name : 'Unlabelled picture'}"><span class="fxe" aria-hidden="true">${pic}</span>${lab ? `<span class="fxn" lang="${LANG.code}">${name}</span>` : ''}</button>`,
    word = w => tile(w, fixPic(fe[w]), shelfLab(wcard(w) || {}), fixLab(w)),
    row = (k, lab, html) =>
      `<div class="fxr" role="group" aria-label="${lab}"><span class="fxl">${lab}</span><span class="fxo" data-fx="${k}">${html}</span></div>`;
  return (
    `<div class="mkfix">` +
    row('room', 'Where', (f.rooms || s.sh.fix.rooms || []).map(word).join('')) +
    row('thing', 'What', f.things.map(word).join('')) +
    (f.wh
      ? row(
          'when',
          'When',
          s.sh.fix.when
            .map(
              x =>
                `<button type="button" class="fxb fxday${(x.a || x.k).length > 3 ? ' fxwd' : ''}" data-v="${esc(x.k)}" aria-pressed="false" aria-label="${esc(x.k)}"><span class="fxe" lang="${LANG.code}" aria-hidden="true">${esc(x.a || x.k)}</span></button>`
            )
            .join('')
        )
      : '') +
    `</div>`
  );
}
function fixBind(s) {
  const el = $('#stage .mkfix');
  if (!el) return;
  el.onclick = e => {
    const b = e.target.closest('.fxb');
    if (!b || !s.open) return;
    const k = b.closest('[data-fx]').dataset.fx;
    s.fx[k] = s.fx[k] === b.dataset.v ? null : b.dataset.v;
    b.parentNode
      .querySelectorAll('.fxb')
      .forEach(x => x.setAttribute('aria-pressed', x.dataset.v === s.fx[k]));
    mkServeUp();
  };
}
// serving: where, what (and when) must match too; the room and the thing count toward their words. The tools are
// picked on the shelf by tapping (no counts, Dec 2026); about 3 in 10 jobs need two tools, the job's text says so.
function fixCheck(s, timeout) {
  const f = s.fx,
    o = f.o,
    okR = f.room === o.room,
    okT = f.thing === o.thing,
    okW = !f.wh || f.when === f.wh.k;
  const rc = wcard(o.room),
    tc = wcard(o.thing);
  if (rc) record(rc, !timeout && okR);
  if (tc) record(tc, !timeout && okT);
  const ch = (want, got, lab) =>
    got === want
      ? { k: 'ok', a: lab(got) }
      : got
        ? { k: 'bad', a: lab(got), b: lab(want) }
        : { k: 'miss', b: lab(want) };
  const nm = w => core(w);
  return {
    ok: okR && okT && okW,
    chips: [ch(o.room, f.room, nm), ch(o.thing, f.thing, nm)].concat(f.wh ? [ch(f.wh.k, f.when, x => x)] : [])
  };
}

// ---------- the fix-it service in the list of shop types (games/market-types.js) ----------
shopType('fix', {
  is: fixOn,
  sort: 2,
  intro: () =>
    `Customers say what’s broken and where: pick the room, the thing and the tools that fix it${fixAskWhen() ? ', and when to come' : ''}.`,
  options: ['when'],
  params: () => ['when=' + (trkHide('mkt', 'when') || 'off')],
  // (the tools are drawn: fix.e gives a picture to words with no emoji, like the drill)
  items: sh => uniq(sh.shelf.map(w => itemOf(w)).filter(c => c && (c.e || (sh.fix.e || {})[c.es]))),
  setUp: s => (s.fxset = fixSet(s.sh)), // the shift's 5 rooms (WHERE) and 7 things (WHAT)
  begin: (s, od) => {
    s.fx = fixStart(s, od.o);
    return s.fx.wh; // the day they ask for, said after the order
  },
  tiles: 16,
  sorted: true,
  listOrder: true,
  small: true,
  picks: true,
  pic: (s, c) => ((s.sh.fix.e || {})[c.es] ? fixPic(s.sh.fix.e[c.es]) : goodsPic(c)),
  panel: fixPanel,
  bind: fixBind,
  picked: s => !!(s.fx && (s.fx.room || s.fx.thing || s.fx.when)),
  check: fixCheck
});
