// games/market-services.js: El Mercado services: the booking desk and the ticket office (a form instead of a shelf).

// ---------- the service desks: a booking card or a ticket form instead of a shelf ----------
// The language file writes the orders and what they ask for ("f"); the form's choices are in English, so filling it in
// shows you understood. Only what the customer says is checked.
const FDAYS = [
  ['today', 'Today'],
  ['tomorrow', 'Tomorrow'],
  ['after', 'Day after tomorrow'],
  ['mon', 'Monday'],
  ['tue', 'Tuesday'],
  ['wed', 'Wednesday'],
  ['thu', 'Thursday'],
  ['fri', 'Friday'],
  ['sat', 'Saturday'],
  ['sun', 'Sunday']
];
const nums = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => [a + i, String(a + i)]);
const VENUES = {
  rest: ['Restaurant', 'Table booking', '🍽️'],
  hair: ['Hairdresser', 'Appointment', '✂️'],
  doc: ['Doctor’s surgery', 'Appointment', '🩺']
};
// the ticket office's two options (Spanish and German so far): "More options" adds extras (pick any) and one meal per
// order; "Harder sentences" uses each order's "hard" text (chit-chat, reasons, words that don't matter). See docs/shops-schema.md.
const TXTRA = [
  ['pet', '🐾 Pet'],
  ['quiet', '🤫 Quiet section'],
  ['sleeper', '🛏️ Sleeper cabin'],
  ['first', '⭐ First class'],
  ['direct', '➡️ Direct (non-stop)'],
  ['express', '⚡ Express'],
  ['luggage', '🧳 Extra luggage'],
  ['bike', '🚲 Bike'],
  ['skis', '🎿 Skis'],
  ['lounge', '🛋️ Lounge'],
  ['tour', '🗺️ Sightseeing package'],
  ['insure', '🛡️ Insurance'],
  ['window', '🪟 Window seat'],
  ['aisle', '💺 Aisle seat'],
  ['flex', '🔄 Flexible ticket'],
  ['car', '🚗 Car on the ferry'],
  ['wheel', '♿ Wheelchair assistance'],
  ['priority', '🎫 Priority boarding']
];
const TMEAL = [
  ['veg', 'Vegetarian'],
  ['vegan', 'Vegan'],
  ['child', 'Child meal'],
  ['none', 'No meal'],
  ['snack', 'Snack'],
  ['lowsalt', 'Low salt'],
  ['lowsugar', 'Low sugar'],
  ['nodairy', 'No dairy'],
  ['noegg', 'No egg']
];
const tkMore = sh => !!(sh && sh.kind === 'ticket' && (sh.more || []).length);
const tkOn = (sh, k) => hideOf('mkt', k) === 'on' && k === 'more' && tkMore(sh);
const sameSet = (a, b) => {
  a = (a || []).map(String);
  b = (b || []).map(String);
  return a.length === b.length && a.every(x => b.includes(x));
};
function formFields(sh, o, xm) {
  const v = o && o.f && o.f.venue;
  if (sh.kind === 'book')
    return [
      ['day', 'Day', FDAYS],
      ['h', 'Time: hour', nums(1, 12)],
      [
        'm',
        'Time: minutes',
        [
          [0, ':00'],
          [15, ':15 (quarter past)'],
          [30, ':30 (half past)'],
          [45, ':45 (quarter to the next hour)']
        ]
      ],
      [
        'ampm',
        'Morning or later',
        [
          ['am', 'a.m. (morning)'],
          ['pm', 'p.m. (afternoon or evening)']
        ]
      ]
    ].concat(!v || v === 'rest' ? [['ppl', 'People', nums(1, 8)]] : []);
  return [
    [
      'dest',
      'Country',
      sh.countries.map(c => [
        c.v,
        CNAMES[c.v] || c.v,
        flagSvg(c.v) + '<span>' + esc(CNAMES[c.v] || c.v) + '</span>'
      ])
    ],
    [
      'mode',
      'Transport',
      [
        ['train', '🚆 Train'],
        ['bus', '🚌 Bus'],
        ['plane', '✈️ Plane'],
        ['ferry', '⛴️ Boat']
      ]
    ],
    [
      'trip',
      'Ticket',
      [
        ['one', 'One-way'],
        ['ret', 'Return']
      ]
    ],
    ['day', 'Day', FDAYS],
    [
      'tod',
      'Time of day',
      [
        ['morning', 'Morning'],
        ['afternoon', 'Afternoon'],
        ['evening', 'Evening or night']
      ]
    ],
    ['n', 'Tickets (people)', nums(1, 6)]
  ].concat(
    xm
      ? [
          ['x', 'Extras (pick any)', TXTRA, 1],
          ['meal', 'Meal (one per order)', TMEAL]
        ]
      : []
  );
}
// what a language file may put in an order's "f" (checked when a file is loaded)
function formBad(kind, f, sh, xm) {
  if (!f || typeof f !== 'object') return 'needs "f" (what the customer asks for)';
  const fake = {
    kind,
    countries: Array.isArray(sh && sh.countries)
      ? sh.countries.filter(c => c && c.v && FLAGS[c.v]).map(c => ({ v: String(c.v), w: String(c.w || '') }))
      : []
  };
  if (kind === 'book') {
    if (!VENUES[f.venue]) return 'f.venue should be rest, hair or doc';
    for (const k of ['day', 'h', 'm']) if (f[k] === undefined) return `f.${k} is missing`;
  }
  if (kind === 'ticket') {
    for (const k of ['dest', 'mode']) if (f[k] === undefined) return `f.${k} is missing`;
  }
  const fl = formFields(fake, { f: { venue: f.venue } }, xm);
  for (const k in f) {
    if (k === 'venue') continue;
    const d = fl.find(x => x[0] === k);
    if (!d)
      return `f.${k} is not used here${(k === 'x' || k === 'meal') && kind === 'ticket' ? ' (extras and meals go in "more" orders)' : ''}`;
    if (d[3]) {
      if (!Array.isArray(f[k]) || f[k].length > 3 || new Set(f[k]).size !== f[k].length)
        return `f.${k} should be a list of 0 to 3 different extras`;
      const bad = f[k].find(x => !d[2].some(([v]) => v === x));
      if (bad) return `f.${k}: ${bad} is not one of the choices`;
      continue;
    }
    if (!d[2].some(([v]) => String(v) === String(f[k]))) return `f.${k} = ${f[k]} is not one of the choices`;
  }
  return '';
}
const fLab = (fl, k, v) => {
  if (Array.isArray(v)) return v.length ? v.map(x => fLab(fl, k, x)).join(', ') : 'none';
  const d = fl.find(x => x[0] === k);
  const o = d && d[2].find(([x]) => String(x) === String(v));
  return o ? o[1].replace(/ \(.*\)$/, '') : 'nothing';
};
function formNext(cu) {
  const st = $('#stage'),
    s = sv,
    sh = s.sh,
    xm = tkOn(sh, 'more'),
    lv = lvPick(s.cfg); // customer levels: a Chatty / Decoy traveller says an order's hard version of that level
  const all = sh.orders
    .filter(o => o && o.t && o.f && !formBad(sh.kind, o.f, sh))
    .concat(xm ? sh.more.filter(o => o && o.t && o.f && !formBad(sh.kind, o.f, sh, 1)) : []);
  if (!all.length) {
    toast('This desk has no orders in this language file');
    return mktEnd();
  }
  const hasLv = o => lv !== 'basic' && o.hard && o.hard.t && hardLv(o.hard) === lv,
    lvAll = all.filter(hasLv),
    from = lvAll.length ? lvAll : all,
    fresh = from.filter(o => !s.used.has(o.t)),
    pool = fresh.length ? fresh : from,
    o = pool[Math.floor(Math.random() * pool.length)];
  s.used.add(o.t);
  const hd = hasLv(o) ? o.hard : null,
    keys = Object.keys(o.f)
      .filter(k => k !== 'venue' && k !== 'x' && k !== 'meal')
      .concat(xm ? ['x', 'meal'] : []),
    fl = formFields(sh, o, xm),
    txt = hd ? hd.t : o.t,
    ten = (hd ? hd.en : o.en) || '',
    ordEar = hideOf('mkt', 'order') === 'off' && canSpeak();
  const lim = Math.round(
    (30 + 7 * keys.length + 4 * (o.f.x || []).length + (hd ? 14 : 0)) * 1000 * patMul(s.shop)
  );
  Object.assign(s, {
    fo: o,
    fl,
    fkeys: keys,
    lines: [],
    txt,
    ten,
    lim,
    left: lim,
    last: null,
    open: true,
    form: {},
    cu,
    ow: (o.words || []).slice()
  });
  const vn = sh.kind === 'book' ? VENUES[o.f.venue] || VENUES.rest : null,
    vt = vn && sh.venues[o.f.venue];
  const head =
    sh.kind === 'book'
      ? `<span class="bkic" aria-hidden="true">${vn[2]}</span><span><b>${vn[1]} · ${vn[0]}</b>${vt ? `<small lang="${LANG.code}">${esc(vt)}</small>` : ''}</span>`
      : `<span class="bkic" aria-hidden="true">🎟️</span><span><b>Ticket</b><small lang="${LANG.code}">${esc(sh.es)}</small></span>`;
  st.innerHTML =
    progHTML(
      s,
      `${esc(sh.es)}${xm ? ' · more options' : ''}${hd ? ' · harder' : ''}${s.sn ? ' · surprise size' : ''}`,
      'Customer'
    ) +
    `<div class="mkscene" style="--a1:${sh.aw[0]};--a2:${sh.aw[1]}"><div class="mkaw" aria-hidden="true"></div>` +
    `<div class="mkcust${cu.grumpy ? ' grumpy' : ''}"><div class="mkav" aria-hidden="true"><svg viewBox="0 0 60 70">${cu.html}</svg>${cu.who ? `<small lang="${LANG.code}">${esc(cu.who)}</small>` : ''}</div>` +
    `<div class="mkbub">${ordEar ? `<div class="ordw ear"><p class="mkord" lang="${LANG.code}" id="mkord">${esc(txt)}</p><button type="button" class="earc" data-say="${esc(txt)}" aria-label="Listen to the customer again">${SPK}<span><b>Listen to the customer</b><small>Play it again (Q)</small></span></button></div>` : `<p class="mkord" lang="${LANG.code}" id="mkord">${esc(txt)}</p>${spk(txt)}${hideOf('mkt', 'order') === 'off' ? '<small class="muted">No voice here, so the order is shown.</small>' : ''}`}<div class="mkpat"><span class="mkpl">${cu.grumpy ? 'Grumpy: in a hurry today' : 'Patience'}</span><span class="mkbar"><i id="patb"></i></span></div></div></div></div>` +
    `<div class="bkwork"><div class="bkcard bk-${sh.kind}"><div class="bkh">${head}<em>Fill in only what they ask for</em></div>` +
    fl
      .map(
        ([k, l, opts, multi]) =>
          `<div class="bkrow${k === 'x' || k === 'meal' ? ' bkx' : ''}"><span class="bkl" id="bk-${k}">${l}</span><div class="bkopts${opts.length > 8 && /^\d+$/.test(opts[0][1]) ? ' num' : ''}${multi ? ' multi' : ''}" role="group" aria-labelledby="bk-${k}" data-f="${k}"${multi ? ' data-multi="1"' : ''}>${opts.map(([v, t, h]) => `<button type="button" data-v="${v}" aria-pressed="false"${h ? ` class="flg" aria-label="${esc(t)}"` : ''}>${h || esc(t)}</button>`).join('')}</div></div>`
      )
      .join('') +
    `<div class="bkfoot"><button type="button" id="bkclr" class="mkclr">Clear the form</button></div></div></div>`;
  actRow();
  fbSlot(
    res(
      'bad',
      'Not quite · a detail was wrong',
      `They asked for <b lang="${LANG.code}">${esc(txt)}</b> <span class="muted">(${esc(ten)})</span><br>Day: Thursday, not Friday · Time: 9:30, not 8:00 · People: 3, not 4`
    ),
    B('serve', sh.kind === 'book' ? 'Confirm the booking' : 'Print the tickets', 1),
    B('nx', nxLabel(sv), 1)
  );
  st.querySelector('.bkcard').onclick = e => {
    if (!s.open) return;
    if (e.target.closest('#bkclr')) {
      s.form = {};
      st.querySelectorAll('.bkopts button').forEach(b => b.setAttribute('aria-pressed', 'false'));
      mkServeUp();
      return;
    }
    const b = e.target.closest('.bkopts button[data-v]');
    if (!b) return;
    const g = b.closest('.bkopts'),
      k = g.dataset.f,
      v = b.dataset.v;
    if (g.dataset.multi) {
      const a = (s.form[k] || []).slice(),
        i = a.indexOf(v);
      if (i >= 0) a.splice(i, 1);
      else a.push(v);
      s.form[k] = a;
      g.querySelectorAll('button[data-v]').forEach(x =>
        x.setAttribute('aria-pressed', a.includes(x.dataset.v))
      );
      mkServeUp();
      return;
    }
    if (String(s.form[k]) === v) delete s.form[k];
    else s.form[k] = v;
    g.querySelectorAll('button[data-v]').forEach(x =>
      x.setAttribute('aria-pressed', String(s.form[k]) === x.dataset.v)
    );
    mkServeUp();
  };
  $('#serve').onclick = () => mkServe(false);
  mkServeUp();
  mkBar();
  if (autoSay !== 'none' || ordEar)
    setTimeout(() => {
      if (sv === s && s.open) say(txt);
    }, 300);
}
function formServe(timeout) {
  const s = sv;
  s.open = false;
  const o = s.fo,
    fl = s.fl;
  // extras: the exact set the customer asked for (none if they asked for none); meal: the one they named, or none at all
  const per = s.fkeys.map(k =>
    k === 'x'
      ? { k, want: o.f.x || [], got: s.form.x || [], ok: sameSet(o.f.x, s.form.x) }
      : k === 'meal'
        ? { k, want: o.f.meal, got: s.form.meal, ok: String(o.f.meal || '') === String(s.form.meal || '') }
        : {
            k,
            want: o.f[k],
            got: s.form[k],
            ok: s.form[k] !== undefined && String(s.form[k]) === String(o.f[k])
          }
  );
  const ok = !timeout && per.every(p => p.ok);
  if (LANG.script !== 'kana')
    for (const p of per)
      if (['h', 'ppl', 'n'].includes(p.k) && +p.want >= 2) {
        const nc = C.find(c => c.o === 'num' && c.en === String(p.want));
        if (nc) record(nc, !timeout && p.ok);
      }
  const dp = per.find(p => p.k === 'dest');
  if (dp) {
    const cw = (s.sh.countries.find(c => c.v === String(dp.want)) || {}).w,
      cc = cw && wcard(cw);
    if (cc) {
      record(cc, !timeout && dp.ok);
      s.ow = s.ow.filter(w => w !== cw);
      if (!ok && !s.missW.includes(cc)) s.missW.push(cc);
    }
  }
  recW(s.ow, ok);
  if (!ok)
    for (const w of uniq(s.ow)) {
      const c = wcard(w);
      if (c && !s.missW.includes(c)) s.missW.push(c);
    }
  scored(s, ok);
  let tip = 0,
    nice = '';
  if (ok) {
    tip = tipRoll(0);
    if (tip) {
      earn(tip);
      s.tips += tip;
      paint();
      save();
    } else {
      let k;
      do k = Math.floor(Math.random() * NICE.length);
      while (k === lastNice && NICE.length > 1);
      lastNice = k;
      nice = NICE[k];
    }
  }
  const st = $('#stage');
  st.querySelectorAll('.bkopts').forEach(g => {
    const k = g.dataset.f;
    if (!s.fkeys.includes(k)) return;
    g.querySelectorAll('button[data-v]').forEach(b => {
      if (k === 'x' ? (o.f.x || []).includes(b.dataset.v) : String(o.f[k]) === b.dataset.v)
        b.classList.add('want');
    });
  });
  const lab = (k, v) => (v === undefined ? 'nothing' : fLab(fl, k, v)),
    name = k => (fl.find(x => x[0] === k) || [k, k])[1].replace(/^Time: /, '').replace(/ \(.*\)$/, '');
  const wrong = per.filter(p => !p.ok),
    empty = v => v === undefined || (Array.isArray(v) && !v.length),
    chips = per
      .filter(p => !(empty(p.want) && empty(p.got)))
      .map(p => {
        const n = name(p.k) + ': ';
        return p.ok
          ? { k: 'ok', a: n + lab(p.k, p.got), tl: false }
          : empty(p.got)
            ? { k: 'miss', b: n + lab(p.k, p.want), tl: false }
            : empty(p.want)
              ? { k: 'extra', a: n + lab(p.k, p.got), tl: false }
              : { k: 'bad', a: n + lab(p.k, p.got), b: lab(p.k, p.want), tl: false };
      });
  const av = $('#stage .mkcust');
  if (av) av.classList.add(ok ? 'happy' : 'cross');
  fill(
    res(
      ok ? 'good' : 'bad',
      ok
        ? tip
          ? `${esc(UIX.thanks)} · tip +${tip} ${tip === 1 ? 'chip' : 'chips'}`
          : esc(UIX.thanks)
        : timeout
          ? 'Too slow · the customer left'
          : `Not quite · ${wrong.length === 1 ? 'one detail was' : wrong.length + ' details were'} wrong`,
      `${ok && nice ? esc(nice) + '<br>' : ''}They asked for <b lang="${LANG.code}">${esc(s.txt)}</b> <span class="muted">(${esc(s.ten)})</span>${!ok ? vChips(chips, 'You filled in') : ''}`
    ),
    B('nx', nxLabel(s), 1)
  );
  $('#nx').onclick = () => {
    s.i++;
    mktNext();
  };
}

// ---------- the two desks in the list of shop types (games/market-types.js): a form instead of a shelf ----------
const DESK = {
  items: () => [],
  next: formNext,
  serve: formServe,
  picked: s => Object.values(s.form || {}).some(v => v !== undefined && !(Array.isArray(v) && !v.length))
};
shopType('book', {
  ...DESK,
  is: sh => sh.kind === 'book',
  meta: () => 'A booking card: day, time, people',
  emoji: '📅 🍽️ ✂️ 🩺',
  intro: () =>
    'Customers book a table, a haircut or a doctor’s appointment: fill in the day, the time and how many people.'
});
shopType('ticket', {
  ...DESK,
  is: sh => sh.kind === 'ticket',
  meta: () => 'Tickets abroad: country, transport, when, how many',
  emoji: '🎟️ 🌍 🚆 ✈️ ⛴️',
  intro: () =>
    'Travellers ask for tickets abroad: pick the country (by its flag), how they travel, one-way or return, when and how many.',
  options: ['levels', 'ticket'],
  hasLevel: (sh, lv) => tkLvHas(sh, lv),
  levels: true,
  params: () => ['more=' + (trkHide('mkt', 'more') || 'off')]
});
