// core/economy.js: The chip economy: Casino payouts, the daily cap and playing for a made-up charity, the chips panel.

// ---------- chip economy: the Casino pays smaller wins, at most CAP chips a day; past that, he plays for a made-up charity ----------
const CAP = 50,
  WINS = [0, 1, 1, 2];
const CHAR = [
  {
    id: 'wander',
    n: 'Wanderlust Medics',
    m: 'Travelling doctors and nurses who pack a clinic in a backpack.',
    u: ['check-up', 'check-ups', 10],
    c: '#2f6fb5',
    i: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><path d="M12 7.2v5.6M9.2 10h5.6"/>'
  },
  {
    id: 'rainbow',
    n: 'Rainbow Peace',
    m: 'Peace talks, picnics and a greener, kinder planet.',
    u: ['peace picnic', 'peace picnics', 12],
    c: '#e07b2a',
    i: '<path d="M3.5 17.5a8.5 8.5 0 0 1 17 0"/><path d="M7 17.5a5 5 0 0 1 10 0"/><path d="M10.3 17.5a1.7 1.7 0 0 1 3.4 0"/>'
  },
  {
    id: 'saplings',
    n: 'Million Saplings Project',
    m: 'Planting trees, one tiny sapling at a time.',
    u: ['sapling planted', 'saplings planted', 5],
    c: '#5a9a2f',
    i: '<path d="M12 20.5V11"/><path d="M12 13c0-3.6-2.6-6-6.2-6 0 3.6 2.6 6 6.2 6z"/><path d="M12 11c0-3.2 2.3-5.4 5.6-5.4 0 3.2-2.3 5.4-5.6 5.4z"/><path d="M7.5 20.5h9"/>'
  },
  {
    id: 'ocean',
    n: 'Blue Ocean Cleanup',
    m: 'Fishing plastic out of the sea, bottle by bottle.',
    u: ['bottle fished out', 'bottles fished out', 2],
    c: '#1f8fb3',
    i: '<path d="M10.2 3.5h3.6M10.7 3.5v3l-1.5 2v6.3h5.6V8.5l-1.5-2v-3"/><path d="M3 19.5c1.5-1 3-1 4.5 0s3 1 4.5 0 3-1 4.5 0 3 1 4.5 0"/>'
  },
  {
    id: 'books',
    n: 'Books Across the Planet',
    m: 'A first book on every child’s shelf, everywhere.',
    u: ['book', 'books', 15],
    c: '#8a4fc0',
    i: '<path d="M3.5 6c2.8-1 5.7-.9 8.5.9 2.8-1.8 5.7-1.9 8.5-.9v12.5c-2.8-1-5.7-.9-8.5.9-2.8-1.8-5.7-1.9-8.5-.9z"/><path d="M12 6.9v12.5"/>'
  },
  {
    id: 'anger',
    n: 'Eradicate Anger',
    m: 'Kindness, deep breaths and calmer ways to settle a fight.',
    u: ['calm conversation', 'calm conversations', 8],
    c: '#c2477a',
    i: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14.3c1 1 2.2 1.5 3.5 1.5s2.5-.5 3.5-1.5"/><path d="M8.3 10.2h1.7M14 10.2h1.7"/>'
  }
];
const NOREAL = 'Made-up charities, pretend chips: no real money moves.';
const HEART =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15.4 3.5 9.2A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8.5 2.2c0 6.2-8.5 11.3-8.5 11.3z"/></svg>';
const isoDay = d =>
  d.getFullYear() +
  '-' +
  String(d.getMonth() + 1).padStart(2, '0') +
  '-' +
  String(d.getDate()).padStart(2, '0');
// today's Casino state; a new local day starts fresh (cap, charity pick, pot)
function cas() {
  const t = isoDay(new Date());
  if (!S.chr || typeof S.chr !== 'object') S.chr = {};
  let c = S.cas;
  if (!c || typeof c !== 'object' || c.day !== t) c = S.cas = { day: t, won: 0, ch: null, pot: 0, pend: 0 };
  return c;
}
const charOf = id => CHAR.find(x => x.id === id);
const chIcon = (ch, cls) =>
  `<span class="${cls || 'ci'}" style="background:${ch.c}" aria-hidden="true"><svg viewBox="0 0 24 24">${ch.i}</svg></span>`;
const equiv = (ch, n) => {
  const k = Math.floor(n / ch.u[2]);
  return '≈ ' + k + ' ' + (k === 1 ? ch.u[0] : ch.u[1]);
};
const capTxt = () => {
  const c = cas(),
    ch = charOf(c.ch);
  return ch ? `Playing for ${ch.n} today` : `Today’s winnings ${c.won} / ${CAP}`;
};
function chrNote() {
  const c = cas();
  if (c.ch) S.chr[c.day] = { c: c.ch, n: c.pot };
}
const forCharity = () => !!cas().ch;
const balVal = () => {
  const c = cas();
  return c.ch ? c.pot : S.chips;
};
const needPick = () => {
  const c = cas();
  return c.won >= CAP && !c.ch;
};
function balHTML() {
  const c = cas(),
    ch = charOf(c.ch);
  return ch
    ? `${chIcon(ch, 'chic')}<span><span><b id="balv">${c.pot}</b> for ${esc(ch.n)}</span><small class="capm">Your own chips: ${S.chips} · locked till midnight</small></span>`
    : `<span class="mini" aria-hidden="true"></span><span><span><b id="balv">${S.chips}</b> chips</span><small class="capm">Today’s winnings ${c.won} / ${CAP}</small></span>`;
}
// a right answer pays WINS[bet]×mult; a wrong one costs bet×mult. Past the cap, wins go to the day's pending pot.
// more: extra chips on a win (a typed answer: 1)
function casPay(ok, bet, mult, more = 0) {
  const c = cas(),
    stake = bet * mult,
    win = WINS[bet] * mult + (bet ? more : 0);
  if (ok) {
    if (c.ch) {
      c.pot += win;
      chrNote();
      return { win, w: 0, cg: win, pend: 0 };
    }
    const room = Math.max(0, CAP - c.won),
      w = Math.min(win, room),
      r = win - w;
    earn(w);
    c.won += w;
    c.pend += r;
    return { win, w, cg: 0, pend: r };
  }
  if (c.ch) {
    const l = Math.min(stake, c.pot);
    c.pot -= l;
    chrNote();
    return { lost: l, cg: -l, fromPot: 1 };
  }
  spend(stake);
  return { lost: stake, cg: 0 };
}
function chStat() {
  const c = cas(),
    ch = charOf(c.ch),
    extra = ch ? `<em class="chg">(${HEART}${c.pot})</em>` : '';
  const open = 'Open your chips and charity stats',
    tip = ch ? `${pl(S.chips, 'chip')}, plus ${c.pot} for ${ch.n} today` : open,
    full = ch ? tip + '. ' + open : `${pl(S.chips, 'chip')}. ${open}`;
  return `<div class="stat ch" role="listitem"><button type="button" class="chbtn" id="chbtn" data-tip="${esc(tip)}" aria-label="${esc(full)}"><span class="si ch" aria-hidden="true"><i class="mini"></i></span><span aria-hidden="true"><b>${S.chips}${extra}</b><small>Chips</small></span></button></div>`;
}
let pickThen = null;
function openPick(then) {
  pickThen = then || null;
  const d = $('#chpick'),
    c = cas();
  $('#cpin').innerHTML =
    `<h3 id="cph">The house says: that’s enough for today</h3><p>You’ve won the daily maximum of <b>${CAP} chips</b> at the Casino. For the rest of today you play for a charity. Pick one:</p>
 <ul class="chrules"><li>Your winnings go to the charity, not to your own chips.</li><li>Losses come out of today’s charity pot (never below 0), never out of your own chips.</li><li>Your pick is locked until midnight.</li></ul>
 ${c.pend ? `<p class="chpend">${pl(c.pend, 'chip')} from your last answer go${c.pend === 1 ? 'es' : ''} straight to your pick.</p>` : ''}
 <div class="chcards" role="group" aria-label="Pick a charity">${CHAR.map(ch => `<button type="button" class="chcard" data-ch="${ch.id}">${chIcon(ch)}<span><b>${esc(ch.n)}</b><small>${esc(ch.m)}</small><em>1 ${esc(ch.u[0])} per ${ch.u[2]} chips</em></span></button>`).join('')}</div>
 <p class="chnr">${NOREAL}</p>`;
  if (d.showModal) {
    if (!d.open) d.showModal();
  } else d.setAttribute('open', '');
  const f = d.querySelector('.chcard');
  if (f) f.focus();
}
function pickCharity(id) {
  const c = cas(),
    ch = charOf(id);
  if (!ch || c.ch) return;
  c.ch = id;
  c.pot += c.pend;
  c.pend = 0;
  chrNote();
  const d = $('#chpick');
  if (d.close) d.close();
  else d.removeAttribute('open');
  toast('Playing for ' + ch.n + ' until midnight');
  const b = $('#bal');
  if (b) b.innerHTML = balHTML();
  paint();
  save();
  const t = pickThen;
  pickThen = null;
  if (t) t();
}
function chStats() {
  cas();
  const days = Object.entries(S.chr || {})
    .filter(([d, v]) => v && charOf(v.c))
    .sort((a, b) => (a[0] < b[0] ? -1 : 1));
  const tot = {};
  let all = 0,
    best = null;
  for (const [d, v] of days) {
    tot[v.c] = (tot[v.c] || 0) + v.n;
    all += v.n;
    if (!best || v.n > best[1].n) best = [d, v];
  }
  return { days, tot, all, best };
}
const fmtDay = d => {
  const [y, m, dd] = d.split('-').map(Number);
  return new Date(y, m - 1, dd).toLocaleDateString(LOC(), { day: 'numeric', month: 'short' });
};
function openChips() {
  const d = $('#chdlg'),
    c = cas(),
    ch = charOf(c.ch),
    st = chStats(),
    mx = Math.max(1, ...CHAR.map(x => st.tot[x.id] || 0));
  const W = 600,
    H = 130,
    n = 30,
    bw = W / n,
    vals = [];
  for (let i = n - 1; i >= 0; i--) {
    const dt = new Date();
    dt.setDate(dt.getDate() - i);
    const k = isoDay(dt);
    vals.push({ k, v: (S.chr || {})[k] });
  }
  const vm = Math.max(1, ...vals.map(x => (x.v ? x.v.n : 0)));
  const bars = vals
    .map((x, i) => {
      const chh = x.v && charOf(x.v.c),
        h = chh ? Math.max(3, ((H - 26) * x.v.n) / vm) : 0,
        X = (i * bw + 2).toFixed(1),
        BW = (bw - 4).toFixed(1);
      return chh
        ? `<rect x="${X}" y="${(H - 18 - h).toFixed(1)}" width="${BW}" height="${h.toFixed(1)}" rx="2.5" fill="${chh.c}"><title>${fmtDay(x.k)}: ${x.v.n} for ${esc(chh.n)}</title></rect>`
        : `<rect x="${X}" y="${H - 20}" width="${BW}" height="2" rx="1" fill="currentColor" opacity=".15"><title>${fmtDay(x.k)}: nothing for charity</title></rect>`;
    })
    .join('');
  $('#cdin').innerHTML = `<h3 id="cdh">Your chips</h3>
 <div class="cdtop"><div class="cdbig"><i class="mini" aria-hidden="true"></i><b>${S.chips}</b><span>${S.chips === 1 ? 'chip' : 'chips'} of your own</span></div>
 <div class="cdtoday">${
   ch
     ? `${chIcon(ch)}<span><small>Today you’re playing for</small><b>${esc(ch.n)}</b><em>${pl(c.pot, 'chip')} so far · ${equiv(ch, c.pot)}</em></span>`
     : `<span><small>Today at the Casino</small><b>${c.won} / ${CAP} chips won</b><em>At ${CAP} you pick a charity to play for until midnight.</em></span><span class="cdcap" aria-hidden="true"><i style="width:${Math.min(100, (c.won / CAP) * 100)}%"></i></span>`
 }</div></div>
 <h4>For charity, all time</h4>
 ${
   st.all || st.days.length
     ? `<ul class="chrows">${CHAR.map(x => {
         const v = st.tot[x.id] || 0;
         return `<li class="chrow">${chIcon(x)}<span class="cn"><b>${esc(x.n)}</b><small>${v ? equiv(x, v) : esc(x.m)}</small></span><span class="cb" aria-hidden="true"><i style="width:${((v / mx) * 100).toFixed(1)}%;background:${x.c}"></i></span><span class="cv">${v}</span></li>`;
       }).join('')}</ul>
 <dl class="cdstats"><div><dt>Total given</dt><dd>${pl(st.all, 'chip')}</dd></div><div><dt>Days played for charity</dt><dd>${st.days.length}</dd></div><div><dt>Best charity day</dt><dd>${st.best ? `${st.best[1].n} for ${esc(charOf(st.best[1].c).n)}, ${fmtDay(st.best[0])}` : '–'}</dd></div></dl>`
     : `<p class="muted">Nothing yet. Win ${CAP} chips at the Casino in one day and you’ll pick a charity to play for until midnight.</p>`
 }
 <h4>Last 30 days</h4><svg class="cd30" viewBox="0 0 ${W} ${H}" role="img" aria-label="Chips given to charity per day, last 30 days">${bars}<text x="2" y="${H - 3}" font-size="11" fill="currentColor" opacity=".6">${fmtDay(vals[0].k)}</text><text x="${W - 2}" y="${H - 3}" font-size="11" text-anchor="end" fill="currentColor" opacity=".6">today</text></svg>
 <p class="chnr">${NOREAL}</p>`;
  if (d.showModal) {
    if (!d.open) d.showModal();
  } else d.setAttribute('open', '');
  $('#cdx').focus();
}
