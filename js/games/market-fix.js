// games/market-fix.js: The Market's fix-it service: a customer says what's broken and where; pick WHERE, WHAT and the tools.
//
// A service shop with "fix" in the language file (docs/shops-schema.md): rooms (WHERE, the Home pack's rooms),
// things (WHAT: the pool of fixable things; each customer shows theirs plus 7 others), when (WHEN, an option: Advanced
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
    )}</span><p class="hh">On: customers also say when to come (today, tomorrow morning, Monday …); pick that too.</p></div>`;
}
// a new job: the WHAT choices and (with Ask when) the day they ask for
function fixStart(s, o) {
  const fx = s.sh.fix,
    pool = (fx.things || []).filter(w => wcard(w)),
    others = mix(pool.filter(w => w !== o.thing)).slice(0, 7),
    things = pool.filter(w => w === o.thing || others.includes(w)), // in the list's own order: same places each time
    wh = fixAskWhen() && (fx.when || []).length ? fx.when[Math.floor(Math.random() * fx.when.length)] : null;
  return { o, things, wh, room: null, thing: null, when: null };
}
const fixLab = w => esc(core((wcard(w) || {}).es || w));
// the job card: WHERE, WHAT (and WHEN) above the counter
function fixPanel(s) {
  const f = s.fx,
    row = (k, lab, vals, txt) =>
      `<div class="fxr" role="group" aria-label="${lab}"><span class="fxl">${lab}</span><span class="fxo" data-fx="${k}">${vals.map(v => `<button type="button" class="fxb" data-v="${esc(v)}" aria-pressed="false" lang="${LANG.code}">${txt(v)}</button>`).join('')}</span></div>`;
  return (
    `<div class="mkfix">` +
    row('room', 'Where', s.sh.fix.rooms || [], fixLab) +
    row('thing', 'What', f.things, fixLab) +
    (f.wh
      ? row(
          'when',
          'When',
          s.sh.fix.when.map(x => x.k),
          esc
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
  };
}
// serving: where, what (and when) must match too; the room and the thing count toward their words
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
  const job = [fixLab(o.room), fixLab(o.thing)].concat(f.wh ? [esc(f.wh.k)] : []).join(' · '),
    got = [f.room ? fixLab(f.room) : '–', f.thing ? fixLab(f.thing) : '–']
      .concat(f.wh ? [f.when ? esc(f.when) : '–'] : [])
      .join(' · ');
  return {
    ok: okR && okT && okW,
    html: `The job: <b lang="${LANG.code}">${job}</b>${okR && okT && okW ? '' : ` · you picked <span lang="${LANG.code}">${got}</span>`}`
  };
}
