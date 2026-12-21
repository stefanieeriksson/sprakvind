// ui/welcome-town.js: Welcome designs 5 to 9, the town (her idea, 21 Dec 2026): words in the windows, a map (and 6a–6c built
// on it, 22 Dec 2026), through a window, a postcard (8, the wind, was dropped). Same content as design 4 in the same places; the town is only scenery, no
// building is a button. Styles: css/43-welcome-town.css.

// the same houses every time (a re-draw doesn't move them)
const wtRand = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const WT_HOUSE = ['#9c3b2c', '#d9a441', '#f0d58c', '#8fae8b', '#6f8ca3', '#efe9dc', '#c9704f'];
// 5: a town at dusk, small words glowing in the windows, one after another
function wt5() {
  const r = wtRand(7),
    ws = wlWords(9);
  let back = '',
    x = -20;
  while (x < 860) {
    const w = 50 + r() * 70,
      h = 150 + r() * 120;
    back += `<path d="M${x} 560V${560 - h}l${w / 2} -${24 + r() * 20}l${w / 2} ${24 + r() * 20}V560z"/>`;
    x += w - 4;
  }
  let front = '',
    i = 0;
  x = -30;
  while (x < 870) {
    const word = ws[i % ws.length] || '',
      ww = Math.max(58, word.length * 10.5 + 20),
      w = Math.max(104, ww + 34) + r() * 24,
      h = 128 + r() * 70,
      top = 560 - h,
      roof = 36 + r() * 22,
      c = ['#7d3a3a', '#8c6a34', '#4e5f80', '#5d6e5a', '#6b4b6e'][i % 5];
    front += `<path d="M${x} 560V${top}l${w / 2} -${roof}l${w / 2} ${roof}V560z" fill="${c}"/><path d="M${x - 4} ${top + 2}l${w / 2 + 4} -${roof + 4}l${w / 2 + 4} ${roof + 4}" fill="none" stroke="#2a2340" stroke-width="7" stroke-linejoin="round"/>`;
    const wx = x + (w - ww) / 2,
      wy = top + 22;
    if (word)
      front += `<g class="wt5w" style="--d:${(i * 1.3).toFixed(1)}s"><rect x="${wx - 6}" y="${wy - 6}" width="${ww + 12}" height="42" rx="12" fill="#ffd77a" opacity=".35" filter="url(#wt5g)"/><rect x="${wx}" y="${wy}" width="${ww}" height="30" rx="4" fill="#ffe39a"/><text x="${wx + ww / 2}" y="${wy + 20.5}" text-anchor="middle">${esc(word)}</text></g>`;
    for (let k = 0; k < 2; k++) {
      const sx = x + 16 + k * (w - 52);
      front += `<rect x="${sx}" y="${wy + 52}" width="20" height="26" rx="2" fill="${r() < 0.55 ? '#ffd77a' : '#2e2f52'}"/>`;
    }
    front += `<rect x="${x + w / 2 - 12}" y="${520}" width="24" height="40" rx="3" fill="#2a2340"/>`;
    x += w + 8;
    i++;
  }
  let stars = '';
  for (let k = 0; k < 34; k++)
    stars += `<circle cx="${(r() * 840).toFixed(0)}" cy="${(r() * 250).toFixed(0)}" r="${(0.8 + r() * 1.6).toFixed(1)}"${k % 4 ? '' : ` class="wt5t" style="--d:${(r() * 4).toFixed(1)}s"`}/>`;
  return `<svg viewBox="0 0 840 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
 <defs><linearGradient id="wt5s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2a52"/><stop offset=".45" stop-color="#43407a"/><stop offset=".78" stop-color="#b9707a"/><stop offset="1" stop-color="#f2b37a"/></linearGradient>
 <filter id="wt5g" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="7"/></filter></defs>
 <path d="M0-200h840v800H0z" fill="url(#wt5s)"/><g fill="#fff8e4">${stars}</g><circle cx="790" cy="64" r="22" fill="#f7e7b4"/><circle cx="801" cy="57" r="20" fill="#2a3462" opacity=".55"/>
 <g fill="#2b2f55" opacity=".85">${back}</g>${front}<path d="M0 560h840v40H0z" fill="#232744"/></svg>`;
}

// 6: the town from above, like a hand-drawn map; some of the language's words are the street names
// the map's colours: 6 and 6a by day on old paper, 6b in the evening with lit windows, 6c in soft watercolours
const WT6_PAL = {
  a: {
    bg: '#f1e6cc',
    dot: '#d6c49c',
    river: '#9cc7d4',
    wave: '#c4e0e8',
    tree: '#9bb879',
    treeL: '#6f8a52',
    park: '#b9d08f',
    edge: '#d9c9a3',
    road: '#fffaf0',
    line: '#5b4630',
    label: '#8a6a3d',
    houses: WT_HOUSE,
    sta: '#b5452a',
    boat: '#fffaf0',
    win: ''
  },
  b: {
    bg: '#1f2a44',
    dot: '#2b3a5c',
    river: '#2f5f7a',
    wave: '#4f86a0',
    tree: '#2e4a45',
    treeL: '#22382f',
    park: '#2e4a45',
    edge: '#16203a',
    road: '#3a4a6b',
    line: '#0f1628',
    label: '#f6c453',
    sta: '#c9704f',
    boat: '#e8dcc0',
    win: '#ffd77a',
    houses: ['#7d3a3a', '#8c6a34', '#4e5f80', '#5d6e5a', '#6b4b6e', '#a99a76']
  },
  c: {
    bg: '#fbf6ee',
    dot: '#f0e6d6',
    river: '#bfe0ea',
    wave: '#e2f2f6',
    tree: '#cfe3b8',
    treeL: '#b5cf98',
    park: '#dcebc8',
    edge: '#efe3cf',
    road: '#ffffff',
    line: '#c9b49a',
    label: '#b5839b',
    sta: '#f4b6a6',
    boat: '#ffffff',
    win: '',
    houses: ['#f4b6a6', '#f7d79b', '#bcd9c3', '#b9cfe6', '#e9c6e0', '#fff3d6']
  }
};
function wt6(k) {
  const P = WT6_PAL[k] || WT6_PAL.a;
  const r = wtRand(11),
    ws = wlWords(4);
  const roads = [
    'M-20 150C180 120 320 190 480 160S760 90 870 120',
    'M-20 470C160 430 300 500 470 470S720 400 870 430',
    'M210 -20C190 140 250 300 220 620',
    'M640 -20C660 160 600 330 650 620'
  ];
  let blocks = '';
  const cells = [
    [30, 20],
    [300, 30],
    [500, 25],
    [700, 30],
    [30, 200],
    [700, 200],
    [30, 330],
    [700, 320],
    [40, 510],
    [300, 515],
    [460, 520],
    [720, 505]
  ];
  for (const [cx, cy] of cells)
    for (let k = 0; k < 4; k++) {
      const w = 26 + r() * 22,
        h = 20 + r() * 14,
        x = cx + (k % 2) * 60 + r() * 12,
        y = cy + Math.floor(k / 2) * 46 + r() * 8,
        c = P.houses[Math.floor(r() * P.houses.length)];
      blocks += `<g transform="rotate(${(r() * 10 - 5).toFixed(1)} ${x + w / 2} ${y + h / 2})"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}" stroke="${P.line}" stroke-width="1.6"/><path d="M${x + 3} ${y + h / 2}h${w - 6}" stroke="${P.line}" stroke-width="1.4"/>${P.win && r() < 0.6 ? `<circle cx="${x + w / 2}" cy="${y + h / 2}" r="2.6" fill="${P.win}"/>` : ''}</g>`;
    }
  let trees = '';
  for (let k = 0; k < 40; k++) {
    const x = r() * 840,
      y = r() * 600;
    trees += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(6 + r() * 6).toFixed(1)}"/>`;
  }
  return `<svg viewBox="0 0 840 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <path d="M0 0h840v600H0z" fill="${P.bg}"/><path d="M0 0h840v600H0z" fill="url(#wt6p)" opacity=".5"/>
 <defs><pattern id="wt6p" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1" fill="${P.dot}"/></pattern></defs>
 <path d="M-30 300C120 250 220 360 380 330S620 240 870 300" fill="none" stroke="${P.river}" stroke-width="54" stroke-linecap="round"/>
 <path d="M-30 300C120 250 220 360 380 330S620 240 870 300" fill="none" stroke="${P.wave}" stroke-width="2" stroke-dasharray="10 14"/>
 <g fill="${P.tree}" stroke="${P.treeL}" stroke-width="1.4">${trees}</g>
 <rect x="520" y="360" width="170" height="120" rx="14" fill="${P.park}" stroke="${P.treeL}" stroke-width="2"/>
 <g fill="none" stroke-linecap="round">${roads.map(d => `<path d="${d}" stroke="${P.edge}" stroke-width="22"/>`).join('')}${roads.map(d => `<path d="${d}" stroke="${P.road}" stroke-width="15"/>`).join('')}</g>
 <path d="M-20 560C220 540 520 580 870 548" fill="none" stroke="${P.line}" stroke-width="3"/><path d="M-20 560C220 540 520 580 870 548" fill="none" stroke="${P.line}" stroke-width="9" stroke-dasharray="2 12"/>
 <rect x="380" y="540" width="70" height="26" rx="3" fill="${P.sta}" stroke="${P.line}" stroke-width="2"/>
 <path d="M80 278l22-10 6 14-22 8z" fill="${P.boat}" stroke="${P.line}" stroke-width="1.6"/>
 ${blocks}
 <g class="wt6n" style="fill:${P.label}">${ws.map((w, k) => `<path id="wt6r${k}" d="${roads[k]}" fill="none"/><text dy="-12"><textPath href="#wt6r${k}" startOffset="${[16, 62, 10, 80][k]}%">${esc(w)}</textPath></text>`).join('')}</g>
 <g transform="translate(772 520)"><circle r="30" fill="#fffaf0" stroke="#5b4630" stroke-width="2"/><path d="M0-24l6 24-6 24-6-24z" fill="#b5452a"/><path d="M0 24l6-24h-12z" fill="#5b4630"/></g></svg>`;
}

// 7: looking out of a cosy window at the street, a paper star hanging in it; the question is a note on the glass
function wt7() {
  const r = wtRand(5);
  let houses = '',
    x = 60;
  for (let i = 0; x < 790; i++) {
    const w = 110 + r() * 50,
      h = 150 + r() * 70,
      top = 470 - h,
      c = ['#9c3b2c', '#d9a441', '#6f8ca3', '#efe9dc', '#8fae8b'][i % 5];
    houses += `<path d="M${x} 470V${top}l${w / 2} -40l${w / 2} 40V470z" fill="${c}"/><path d="M${x - 3} ${top + 1}l${w / 2 + 3} -43l${w / 2 + 3} 43" fill="none" stroke="#f4f6f8" stroke-width="8" stroke-linejoin="round"/>`;
    for (let k = 0; k < 3; k++)
      houses += `<rect x="${x + 16 + k * ((w - 52) / 2)}" y="${top + 28}" width="20" height="26" rx="2" fill="${r() < 0.6 ? '#ffe08a' : '#3d4a63'}"/>`;
    x += w + 6;
  }
  let snow = '';
  for (let k = 0; k < 28; k++)
    snow += `<circle class="wt7s" cx="${(90 + r() * 660).toFixed(0)}" cy="${(30 + r() * 60).toFixed(0)}" r="${(1.5 + r() * 2).toFixed(1)}" style="--d:${(-r() * 9).toFixed(1)}s;--t:${(7 + r() * 5).toFixed(1)}s"/>`;
  return `<svg viewBox="0 0 840 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <defs><linearGradient id="wt7s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f9bbd"/><stop offset=".7" stop-color="#d8c0c4"/><stop offset="1" stop-color="#f2d3b3"/></linearGradient>
 <pattern id="wt7w" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M0 0h28v28H0z" fill="#f2e2cc"/><path d="M14 0v28" stroke="#ead5ba" stroke-width="8"/></pattern>
 <clipPath id="wt7c"><rect x="96" y="40" width="648" height="460"/></clipPath></defs>
 <path d="M0 0h840v600H0z" fill="url(#wt7w)"/>
 <g clip-path="url(#wt7c)"><path d="M96 40h648v460H96z" fill="url(#wt7s)"/>${houses}<path d="M96 470h648v30H96z" fill="#eef1f4"/>
  <path d="M300 470v-120" stroke="#2f3b4f" stroke-width="5"/><circle cx="300" cy="346" r="10" fill="#ffe7a3"/><circle cx="300" cy="346" r="26" fill="#ffe7a3" opacity=".3"/>
  <g fill="#fff">${snow}</g></g>
 <g fill="none" stroke="#fbf7ef" stroke-width="20"><rect x="96" y="40" width="648" height="460"/><path d="M420 40v460"/></g>
 <path d="M60 30c40 120 30 360 60 490h-60zM780 30c-40 120-30 360-60 490h60z" fill="#b5452a" opacity=".92"/>
 <path d="M40 500h760v26H40z" fill="#e9dcc6"/><path d="M40 526h760v8H40z" fill="#cdb894"/>
 <g transform="translate(140 452)"><path d="M-22 48l6-34h32l6 34z" fill="#c9704f"/><path d="M0 14c-24-18-26-40-10-44 6 18 8 30 10 44 4-22 14-36 26-38 0 20-12 32-26 38" fill="#6f8f3a"/></g>
 <g transform="translate(690 470)"><rect x="-16" y="0" width="32" height="30" rx="5" fill="#fffaf0" stroke="#cdb894" stroke-width="2"/><path d="M16 8c10 0 10 14 0 14" fill="none" stroke="#cdb894" stroke-width="3"/><path class="wt7k" d="M-4-6c-6-8 6-12 0-20M6-6c-6-8 6-12 0-20" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>
 <g transform="translate(160 160)"><path d="M0-108v70" stroke="#7a4b2a" stroke-width="2"/><path class="wt7a" d="M0-40l12 26 28 4-20 20 5 28-25-13-25 13 5-28-20-20 28-4z" fill="#f5d27a" stroke="#c99a3c" stroke-width="2"/><circle cy="12" r="22" fill="#ffe7a3" opacity=".35"/></g></svg>`;
}

// 9: an old travel poster: flat colours, the sun, the town on its hill by the sea
function wt9() {
  const r = wtRand(13);
  let rays = '';
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2;
    rays += `<path d="M420 470L${(420 + Math.cos(a) * 800).toFixed(0)} ${(470 + Math.sin(a) * 800).toFixed(0)}L${(420 + Math.cos(a + 0.12) * 800).toFixed(0)} ${(470 + Math.sin(a + 0.12) * 800).toFixed(0)}z"/>`;
  }
  let town = '';
  const hill = y => 500 - Math.sin(((y - 120) / 600) * Math.PI) * 60; // the top of the hill at x = y
  for (let x = 130; x < 720;) {
    const w = 40 + r() * 28,
      base = hill(x + w / 2) + 30,
      h = 34 + r() * 34,
      c = ['#b5452a', '#e3a33a', '#f3ead6', '#2f5d62', '#c9704f'][Math.floor(r() * 5)];
    town += `<path d="M${x} ${base}V${base - h}l${w / 2} -24l${w / 2} 24V${base}z" fill="${c}"/><rect x="${x + w / 2 - 6}" y="${base - h + 12}" width="12" height="15" fill="#1d2a52" opacity=".75"/>`;
    x += w + 2;
  }
  return `<svg viewBox="0 0 840 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
 <path d="M0 0h840v600H0z" fill="#f2c879"/><g fill="#f6d58f">${rays}</g><circle cx="420" cy="470" r="110" fill="#f7e3a1"/><circle cx="420" cy="470" r="110" fill="none" stroke="#fbeec4" stroke-width="10"/>
 <path d="M0 540c140-70 300-100 420-100s300 30 420 100v60H0z" fill="#6f8f3a"/>
 ${town}<path d="M404 470v-56l16-30 16 30v56z" fill="#f3ead6"/><path d="M420 384v-18" stroke="#1d2a52" stroke-width="3"/>
 <path d="M0 556h840v44H0z" fill="#2f6b7a"/><g fill="none" stroke="#7fb3bd" stroke-width="4" stroke-linecap="round"><path d="M40 572h70M150 586h90M300 568h60M520 590h110M680 574h80"/></g>
 <g transform="translate(680 552) scale(.75)"><path d="M-40 4h84l-12 16h-60z" fill="#f3ead6"/><path d="M2 0v-74l38 70z" fill="#f3ead6"/><path d="M-2-6v-56l-30 56z" fill="#b5452a"/></g></svg>`;
}

const WT_ART = {
  5: wt5,
  6: wt6,
  '6a': () => wt6('a'),
  '6b': () => wt6('b'),
  '6c': () => wt6('c'),
  7: wt7,
  9: wt9
};
// 6a–6c: the other two ways in as cards (picture, name, one line), like the Café card of design 1; Find out shines
const WT_JOY =
  '<svg viewBox="0 0 40 40" aria-hidden="true" fill="currentColor"><path d="M6 28h28a3 3 0 0 1 3 3v3H3v-3a3 3 0 0 1 3-3z"/><path d="M18.5 28V16h3v12z"/><circle cx="20" cy="11" r="6.5"/><circle cx="30" cy="24.5" r="2.6"/></svg>';
const wtCard = (to, art, b, sm) =>
  `<button type="button" class="wtc wtc-${to}" data-wgo="${to}"><span class="wtci">${art}</span><span class="wtct"><b>${b}</b><small>${sm}</small></span></button>`;
function welTownHTML(v, n, fr, cafe, keys) {
  const main = fr ? ['bet', 'Find out'] : cafe ? ['new', 'Go to the Café'] : ['bet', 'Start playing'],
    x = v.length > 1;
  if (x)
    return `<div class="welc welt welt6 welt6x welt${v}">${welX()}<div class="wtart">${WT_ART[v]()}</div>
 <div class="wtbox"><div class="welhd"><h2 id="welh">${welHead(n, fr)}</h2><p id="weld">${welPitch(fr)}</p>
  <button type="button" class="wtgo wtshine" data-wgo="${main[0]}"><span>${main[1]}</span></button></div>
 <div class="wtcards">${fr && cafe ? wtCard('new', aftSvg('cup'), `I’m brand new to ${n}`, 'Start with an easy shift at the Café') : ''}${wtCard('arcade', WT_JOY, 'Just take me to the Arcade', 'Run, jump and answer')}</div></div>
 ${welFoot(n, keys)}</div>`;
  return `<div class="welc welt welt${v}">${welX()}<div class="wtart">${WT_ART[v]()}</div>
 <div class="wtbox"><div class="welhd"><h2 id="welh">${welHead(n, fr)}</h2><p id="weld">${welPitch(fr)}</p>
  <button type="button" class="wtgo" data-wgo="${main[0]}">${main[1]}</button></div>
 <div class="wtelse">${fr && cafe ? `<button type="button" data-wgo="new">I’m brand new to ${n}</button>` : ''}<button type="button" data-wgo="arcade">Just take me to the Arcade</button></div></div>
 ${welFoot(n, keys)}</div>`;
}
