// ui/welcome-town.js: Welcome designs 6 and 9, the town (her idea, 21 Dec 2026): a map (and 6a–6c built on it, 22 Dec 2026)
// and a postcard; 5 (words in the windows), 7 (through a window) and 8 (the wind) were dropped, her call. Same content as
// the old design 4, in the same places; the town is only scenery, no building is a button. Styles: css/43-welcome-town.css.

// the same houses every time (a re-draw doesn't move them)
const wtRand = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const WT_HOUSE = ['#9c3b2c', '#d9a441', '#f0d58c', '#8fae8b', '#6f8ca3', '#efe9dc', '#c9704f'];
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
  6: wt6,
  '6a': () => wt6('a'),
  '6b': () => wt6('b'),
  '6c': () => wt6('c'),
  '6d': () => wt6('b'), // 6b's evening map, a light paper sign as in 6c
  '6e': () => wt6('a'), // 6a with other colours on the two cards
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
