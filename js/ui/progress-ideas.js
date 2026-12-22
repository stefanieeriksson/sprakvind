// ui/progress-ideas.js: Progress panel designs 4–7 (her pick, 22 Dec 2026), concepts to look at: each keeps the streak, the flowers and the
// pet of design 3 and swaps "Closest to Solid" and "Next up" for one idea: 4 what you can handle now, 5 your town,
// 6 your Market level, 7 this week against last week. Styles: css/41-progress.css (.pidea).

// real situations and the word packs behind them (only the packs this language has count)
const PRG_SIT = [
  { id: 'cafe', n: 'Ordering at a café', s: 'Café', p: ['cafe'], ic: 'cup' },
  { id: 'food', n: 'Shopping for food', s: 'Shop', p: ['fruta', 'cafe'], ic: 'bag' },
  { id: 'town', n: 'Finding your way in town', s: 'Town', p: ['ciudad', 'prep'], ic: 'sign' },
  { id: 'trip', n: 'Buying a ticket and travelling', s: 'Station', p: ['travel', 'vtravel'], ic: 'rail' },
  { id: 'doc', n: 'At the doctor’s', s: 'Doctor', p: ['body', 'vhealth', 'care'], ic: 'cross' },
  { id: 'home', n: 'Finding a home', s: 'Home', p: ['housing', 'casa', 'home'], ic: 'key' },
  { id: 'bank', n: 'Money and the bank', s: 'Bank', p: ['money', 'bank', 'vmoney'], ic: 'coin' },
  { id: 'work', n: 'At work', s: 'Work', p: ['work'], ic: 'case' }
];
const PRG_LV = { need: 0, shaky: 1, getting: 2, solid: 3 };
// each situation with its level 0–3 (the average of its packs' levels, rounded down)
function prgSits() {
  return PRG_SIT.map(x => {
    const ps = x.p.filter(id => FAM.some(f => f.id === id));
    if (!ps.length) return null;
    const lv = Math.floor(ps.reduce((a, id) => a + PRG_LV[status(id)], 0) / ps.length);
    return Object.assign({}, x, { lv });
  }).filter(Boolean);
}
const PRG_SITW = ['Not yet', 'Getting started', 'Almost', 'You can handle this'];

// 4: what you can handle now
function prgIdea4() {
  const ss = prgSits(),
    ok = ss.filter(x => x.lv === 3).length;
  return `<section class="ps pidea psits"><h3>What you can handle in ${LANG.name}</h3><p class="pnote">${ok ? `${pl(ok, 'situation')} you can handle` : 'Each situation fills up as you learn its words.'}</p>
 <ul>${ss.map(x => `<li class="lv${x.lv}"><span class="pdots" aria-hidden="true">${[1, 2, 3].map(k => `<i class="${x.lv >= k ? 'on' : ''}"></i>`).join('')}</span><b>${esc(x.n)}</b><small>${PRG_SITW[x.lv]}</small></li>`).join('')}</ul></section>`;
}

// 5: your town: a building for each situation lights up as you learn its words
const PRG_IC = {
  cup: '<path d="M-6-3h10v5a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4z"/><path d="M4-1h2a2 2 0 0 1 0 4H4" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  bag: '<path d="M-6-2h12l-1.4 9h-9.2z"/><path d="M-3-2v-2a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  sign: '<path d="M-1-8h2v15h-2z"/><path d="M-7-6h11l3 3-3 3H-7z"/>',
  rail: '<rect x="-6" y="-7" width="12" height="11" rx="3"/><path d="M-4 6l-2 3M4 6l2 3" stroke="currentColor" stroke-width="1.6"/>',
  cross: '<path d="M-2-7h4v5h5v4h-5v5h-4v-5h-5v-4h5z"/>',
  key: '<circle cx="-3" cy="0" r="4"/><path d="M0-1h8v2H6v3H4v-3H0z"/>',
  coin: '<circle r="6.5"/><path d="M-2-3h4M-2 0h4M-2 3h4" stroke="#fff" stroke-width="1.4"/>',
  case: '<rect x="-7" y="-4" width="14" height="10" rx="2"/><path d="M-3-4v-2h6v2" fill="none" stroke="currentColor" stroke-width="1.6"/>'
};
function prgIdea5() {
  const ss = prgSits(),
    w = 96,
    W = ss.length * w;
  const cols = ['#c9704f', '#d9a441', '#6f8ca3', '#8fae8b', '#9c3b2c', '#b9a47c', '#7a6a9c', '#4e7f86'];
  const b = ss
    .map((x, i) => {
      const X = i * w + 8,
        h = 70 + ((i * 37) % 30),
        top = 130 - h,
        lit = x.lv,
        body = lit ? cols[i % cols.length] : '#c9cdd3',
        win = k => (lit >= 3 || (lit === 2 && k % 2 === 0) ? '#ffd77a' : lit ? '#3b3f5c' : '#b4b9c1');
      let wins = '';
      for (let k = 0; k < 4; k++)
        wins += `<rect x="${X + 14 + (k % 2) * 40}" y="${top + 34 + Math.floor(k / 2) * 22}" width="24" height="14" rx="2" fill="${win(k)}"/>`;
      return `<g class="ptown${lit}"><path d="M${X} 130V${top}l${(w - 16) / 2} -22l${(w - 16) / 2} 22V130z" fill="${body}"/>${wins}
  <g transform="translate(${X + (w - 16) / 2} ${top + 12})" fill="${lit ? '#fff' : '#e6e8eb'}" color="${lit ? '#fff' : '#e6e8eb'}"><circle r="11" fill="${lit ? 'rgba(0,0,0,.18)' : 'rgba(0,0,0,.06)'}"/>${PRG_IC[x.ic]}</g>
  ${lit >= 3 ? `<path d="M${X + (w - 16) / 2} ${top - 22}v-22" stroke="#5b4630" stroke-width="2"/><path d="M${X + (w - 16) / 2 + 1} ${top - 44}h16l-4 5 4 5h-16z" fill="#f6c453"/>` : ''}
  <text x="${X + (w - 16) / 2}" y="150" text-anchor="middle">${esc(x.s)}</text></g>`;
    })
    .join('');
  const lit = ss.filter(x => x.lv).length;
  return `<section class="ps pidea ptown"><h3>Your town</h3><p class="pnote">${lit ? `${lit} of ${ss.length} places lit up. A place lights up as you learn the words you need there.` : 'A place lights up as you learn the words you need there.'}</p>
 <svg viewBox="0 -50 ${W} 210" role="img" aria-label="${esc(ss.map(x => `${x.s}: ${PRG_SITW[x.lv]}`).join(', '))}"><path d="M-20 130h${W + 40}v30h-${W + 40}z" fill="#e8dcc6"/>${b}</svg></section>`;
}

// 6: your Market level: the adaptive step in words, the mix of the next shift, and the next shop
const PRG_MKW = [
  [0, 1, 'Simple orders, one or two things'],
  [2, 3, 'Chatty customers and decoys are starting to come'],
  [4, 5, 'Tricky customers: small talk and changes of mind'],
  [6, 8, 'The small words decide what they want']
];
function prgIdea6() {
  if (!gameIn('mkt') || !SHOPS.length) return '';
  const st = madSt(),
    lv = madTop(),
    w = PRG_MKW.find(x => lv >= x[0] && lv <= x[1]) || PRG_MKW[0],
    mix7 = madCounts(lv, 7),
    names = ['Single', 'Multi', 'C/D easy', 'C/D hard', 'DNA'],
    nx = prgNext();
  return `<section class="ps pidea pmk"><h3>Your Market level</h3><p class="pnm">${esc(w[2])}</p>
 <div class="pmix" role="img" aria-label="${esc(names.map((n, i) => `${n} ${mix7[i]}`).join(', '))}">${mix7.map((n, i) => (n ? `<i class="k${i}" style="flex:${n}"><span>${names[i]}</span></i>` : '')).join('')}</div>
 <p class="pnote">Step ${lv + 1} of ${MAD_LADDER.length}. ${st.last ? (st.last.lv > st.last.from ? 'Up a step after your last shift.' : st.last.lv < st.last.from ? 'A step back after your last shift.' : 'Same step as your last shift.') : 'It moves with how your shifts go.'}</p>
 ${nx && !nx.d.startsWith('Pick') ? `<div class="pmknx"><b>Next shop: ${esc(nx.t)}</b><span>${esc(nx.d)}</span></div>` : ''}</section>`;
}

// 7: this week against last week: answers a day (S.dy counts them from 22 Dec 2026; days before only show as played)
function prgIdea7() {
  const now = (new Date().getDay() + 6) % 7,
    day = off => (S.dy || {})[dayStr(dayOff(off))] || 0,
    tw = Array.from({ length: 7 }, (_, i) => (i <= now ? day(i - now) : null)),
    lw = Array.from({ length: 7 }, (_, i) => day(i - now - 7)),
    sum = a => a.reduce((x, y) => x + (y || 0), 0),
    t = sum(tw),
    l = sum(lw.slice(0, now + 1)),
    mx = Math.max(1, ...tw.map(x => x || 0), ...lw),
    mon = dayOff(-now);
  mon.setHours(0, 0, 0, 0);
  const fl = C.filter(c => box(c.id).b >= 4 && (box(c.id).t || 0) >= mon.getTime()).length,
    names = prgWeek().map(d => d.n);
  const diff = l ? Math.round(((t - l) / l) * 100) : 0;
  return `<section class="ps pidea pwkcmp"><h3>This week and last week</h3>
 <div class="pcmp"><p><b>${t}</b><span>answers this week</span></p><p class="was"><b>${l}</b><span>by this day last week</span></p>${fl ? `<p><b>${fl}</b><span>${fl === 1 ? 'new flower' : 'new flowers'} this week</span></p>` : ''}</div>
 <ol class="pbars">${names.map((n, i) => `<li${i === now ? ' class="now"' : ''}><span class="bb"><i class="lw" style="height:${Math.round((lw[i] / mx) * 100)}%"></i>${tw[i] == null ? '' : `<i class="tw" style="height:${Math.max(tw[i] ? 6 : 0, Math.round((tw[i] / mx) * 100))}%"></i>`}</span><small>${esc(n)}</small></li>`).join('')}</ol>
 <p class="pnote">${!l ? 'Next week you can compare with this one.' : diff > 0 ? `${diff}% more than last week so far.` : diff < 0 ? 'A bit less than last week so far: one round evens it out.' : 'The same as last week so far.'}</p></section>`;
}
const PRG_IDEA = { 4: prgIdea4, 5: prgIdea5, 6: prgIdea6, 7: prgIdea7 };
