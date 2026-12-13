// games/delivery-art.js: Delivery's map drawn in three looks (town, paper, satnav); only the drawing changes, not the game.
//
// dvMapSVG(map, look) gives the whole map as SVG (480 × 360), with every place in a <g class="dvp" data-p="…"> the game
// listens to, a hidden ring (.dvsel) that the game's classes show (sel, ok, bad), an empty route layer under the buildings (#dvroute) and
// the car (#dvcar, drawn facing right around 0,0). Text on the map: street names and house numbers only.
const DV_LOOKS = [
  ['town', 'Illustrated town'],
  ['paper', 'Paper map'],
  ['nav', 'Satnav']
]; // a fourth, Toy town, was tried in the first draft and dropped (13 Dec 2026, her choice)
const DVO = 'stroke="#4a3b35" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const dvHash = s => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const dvPts = p => p.map(([x, y]) => x + ',' + y).join(' ');
const dvStar = (cx, cy, r) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5,
      rr = i % 2 ? r * 0.42 : r;
    return (cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1);
  }).join(' ');
// a country's flag in the box x, y, w, h
function dvFlag(cu, x, y, w, h, line) {
  const R = '#d64037',
    o = line
      ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${line}" stroke-width="1"/>`
      : '';
  const v3 = (a, b, c) =>
    `<rect x="${x}" y="${y}" width="${w / 3}" height="${h}" fill="${a}"/><rect x="${x + w / 3}" y="${y}" width="${w / 3}" height="${h}" fill="${b}"/><rect x="${x + (2 * w) / 3}" y="${y}" width="${w / 3}" height="${h}" fill="${c}"/>`;
  let f = '';
  if (cu === 'it') f = v3('#3a9a52', '#fff', R);
  else if (cu === 'mx')
    f =
      v3('#2f8a4a', '#fff', R) +
      `<circle cx="${x + w / 2}" cy="${y + h / 2}" r="${h * 0.17}" fill="#8a5a32"/>`;
  else if (cu === 'cn')
    f = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${R}"/><polygon points="${dvStar(x + w * 0.22, y + h * 0.3, h * 0.24)}" fill="#ffd34d"/>`;
  else if (cu === 'es')
    f = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${R}"/><rect x="${x}" y="${y + h / 4}" width="${w}" height="${h / 2}" fill="#ffcf4d"/>`;
  else if (cu === 'us') {
    f = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/>`;
    for (let i = 0; i < 7; i += 2)
      f += `<rect x="${x}" y="${y + (i * h) / 7}" width="${w}" height="${h / 7}" fill="${R}"/>`;
    f += `<rect x="${x}" y="${y}" width="${w * 0.44}" height="${h * 0.57}" fill="#3c4f9a"/>`;
  }
  return f + o;
}
// a shop's awning colour (restaurants: red)
const DV_SHOPCOL = {
  fruta: '#7cc46a',
  ropa: '#9b7fd1',
  toys: '#4c7fd1',
  ciudad: '#ff9f45',
  farmacia: '#5aa469'
};
const dvAw = p => (p.k === 's' ? DV_SHOPCOL[p.shop] || '#9aa3ad' : '#e8636b');
// what a building shows on its sign, in the box x, y, w, h: a restaurant its flag, a shop one of its Market drawings
// (SHOP_ICONS in games/market-art-shops.js), the chemist's a green cross
function dvBadge(p, x, y, w, h, line) {
  if (p.k !== 's') return dvFlag(p.cu, x, y, w, h, line);
  const z = Math.min(w, h) * (line ? 1.3 : 1.05),
    cx = x + w / 2,
    cy = y + h / 2,
    bg = line
      ? `<rect x="${cx - z / 2}" y="${cy - z / 2}" width="${z}" height="${z}" rx="4" fill="#fff" stroke="${line}" stroke-width="1"/>`
      : '';
  if (p.shop === 'farmacia')
    return (
      bg +
      `<path d="M${cx - z * 0.12} ${cy - z * 0.36}h${z * 0.24}v${z * 0.24}h${z * 0.24}v${z * 0.24}h${-z * 0.24}v${z * 0.24}h${-z * 0.24}v${-z * 0.24}h${-z * 0.24}v${-z * 0.24}h${z * 0.24}z" fill="#3a9a52"/>`
    );
  const k = ((typeof SHOP_ICONS !== 'undefined' && SHOP_ICONS[p.shop]) || [])[0];
  return (
    bg +
    (k && GOODS_ART[k]
      ? `<svg x="${cx - z / 2}" y="${cy - z / 2}" width="${z}" height="${z}" viewBox="0 0 64 64">${GOODS_ART[k]}</svg>`
      : '')
  );
}
// the hospital: a wide white building with a red cross (every look, in its own colours)
function dvHosp(p, look) {
  const { x, y, w, h } = p,
    cx = x + w / 2,
    cy = y + h / 2 + 2,
    c = (z, col) =>
      `<path d="M${cx - z / 3} ${cy - z}h${(2 * z) / 3}v${(2 * z) / 3}h${(2 * z) / 3}v${(2 * z) / 3}h${(-2 * z) / 3}v${(2 * z) / 3}h${(-2 * z) / 3}v${(-2 * z) / 3}h${(-2 * z) / 3}v${(-2 * z) / 3}h${(2 * z) / 3}z" fill="${col}"/>`;
  if (look === 'paper')
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f6efe0" stroke="#8a7a5c" stroke-width="1.2"/><circle cx="${cx}" cy="${cy}" r="13" fill="#fffdf6" stroke="#b23a32" stroke-width="1.4"/>${c(9, '#d64037')}`;
  if (look === 'nav')
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#2c374b" stroke="#ff6b6b" stroke-width="1.2"/>${c(10, '#ff6b6b')}`;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#fff" ${DVO}/><rect x="${x}" y="${y}" width="${w}" height="9" rx="3" fill="#cfeaf7" ${DVO}/><rect x="${cx - 13}" y="${cy - 11}" width="26" height="24" rx="4" fill="#fff" stroke="#4a3b35" stroke-width="1.2"/>${c(9, '#d64037')}<rect x="${x + 5}" y="${y + h - 13}" width="8" height="8" fill="#cfeaf7" stroke="#4a3b35" stroke-width="1"/><rect x="${x + w - 13}" y="${y + h - 13}" width="8" height="8" fill="#cfeaf7" stroke="#4a3b35" stroke-width="1"/>`;
}
// a school's sign: colegio a blackboard, musica a note, piscina waves (drawn in a box around cx, cy)
function dvSchoolSign(type, cx, cy) {
  if (type === 'colegio')
    return `<rect x="${cx - 11}" y="${cy - 8}" width="22" height="15" rx="1.5" fill="#2f6b4f" stroke="#8a5a32" stroke-width="2"/><path d="M${cx - 7} ${cy - 3}h8M${cx - 7} ${cy + 1}h12" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>`;
  if (type === 'musica')
    return `<path d="M${cx - 2} ${cy + 5}V${cy - 9}l9 -2v12" fill="none" stroke="#3d3a3a" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="${cx - 5}" cy="${cy + 6}" rx="3.6" ry="2.7" fill="#3d3a3a"/><ellipse cx="${cx + 4}" cy="${cy + 4}" rx="3.6" ry="2.7" fill="#3d3a3a"/>`;
  return `<rect x="${cx - 11}" y="${cy - 8}" width="22" height="15" rx="3" fill="#5fb4e8"/><path d="M${cx - 9} ${cy - 2}q2.5-2.5 5 0t5 0 5 0M${cx - 9} ${cy + 3}q2.5-2.5 5 0t5 0 5 0" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`;
}
// a school: a long low building with a sign; the roof colour tells the kinds apart a little too
function dvSchool(p, look) {
  const { x, y, w, h } = p,
    cx = x + w / 2,
    cy = y + h / 2 + 3,
    roof = { colegio: '#d9a35b', musica: '#9b7fd1', piscina: '#4c7fd1' }[p.type];
  if (look === 'paper')
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#efe2c4" stroke="#8a7a5c" stroke-width="1.2"/><circle cx="${cx}" cy="${cy - 2}" r="13" fill="#fffdf6" stroke="#8a5a32" stroke-width="1.4"/>${dvSchoolSign(p.type, cx, cy - 2)}`;
  if (look === 'nav')
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#2c374b" stroke="#ffd34d" stroke-width="1.2"/><circle cx="${cx}" cy="${cy - 2}" r="12" fill="#fff8ea"/>${dvSchoolSign(p.type, cx, cy - 2)}`;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#fff8ea" ${DVO}/><rect x="${x}" y="${y}" width="${w}" height="8" rx="3" fill="${roof}" ${DVO}/><rect x="${cx - 14}" y="${cy - 11}" width="28" height="21" rx="4" fill="#fff" stroke="#4a3b35" stroke-width="1.2"/>${dvSchoolSign(p.type, cx, cy - 1)}`;
}
// a bus stop: a post with a small yellow sign showing a bus
function dvStopArt(p, look) {
  const { x, y, w } = p,
    cx = x + w / 2,
    line = look === 'nav' ? '#fff' : '#4a3b35';
  return `<path d="M${cx} ${y + 6}v10" stroke="${line}" stroke-width="2"/><rect x="${x}" y="${y - 2}" width="${w}" height="12" rx="3" fill="#ffd34d" stroke="${line}" stroke-width="1.4"/><rect x="${x + 3}" y="${y + 1}" width="${w - 6}" height="5" rx="1.5" fill="${line}"/><circle cx="${x + 5}" cy="${y + 7}" r="1.4" fill="${line}"/><circle cx="${x + w - 5}" cy="${y + 7}" r="1.4" fill="${line}"/>`;
}
// the look's colours and pieces
const DVL = {
  town: {
    ground: '#cfe8b0',
    road: [
      ['#4a3b35', 24],
      ['#9aa3ad', 20]
    ],
    dash: ['#fff', 2, '7 8'],
    park: `fill="#9fd68a" ${DVO}`,
    water: `fill="#7fc8ef" ${DVO}`,
    beach: 'fill="#f6e3a8"',
    route: ['#4c7fd1', 5, '1 9'],
    sel: '#4c7fd1',
    lab: (t, x, y, a) => {
      const w = t.length * 5.4 + 12;
      return `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="${-w / 2}" y="-7" width="${w}" height="14" rx="4" fill="#fff8ea" stroke="#4a3b35" stroke-width="1.2"/><text class="dvlab" y="3.5">${esc(t)}</text></g>`;
    },
    tree: (x, y) =>
      `<rect x="${x - 2}" y="${y + 4}" width="4" height="8" fill="#8a5a32" ${DVO} stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="9" fill="#7cc46a" ${DVO} stroke-width="1.6"/>`,
    house: p => {
      const k = dvHash(p.id),
        wall = ['#fff8ea', '#ffd34d', '#f9c4d8', '#cfeaf7', '#ffe2bf'][k % 5],
        roof = ['#e8636b', '#d9a35b', '#9b7fd1', '#4c7fd1'][k % 4],
        { x, y, w, h } = p,
        ry = y + h * 0.42;
      return `<rect x="${x}" y="${ry}" width="${w}" height="${y + h - ry}" fill="${wall}" ${DVO}/><polygon points="${x - 3},${ry} ${x + w / 2},${y - 1} ${x + w + 3},${ry}" fill="${roof}" ${DVO}/><rect x="${x + w / 2 - 8}" y="${ry + 3}" width="16" height="11" rx="2" fill="#fff" stroke="#4a3b35" stroke-width="1"/><text class="dvno" x="${x + w / 2}" y="${ry + 11.5}">${p.n}</text>`;
    },
    rest: p => {
      const { x, y, w, h } = p,
        aw = 10;
      let st = '';
      for (let i = 0; i < 6; i++)
        st += `<rect x="${x + (i * w) / 6}" y="${y}" width="${w / 6}" height="${aw}" fill="${i % 2 ? '#fff' : dvAw(p)}"/>`;
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff8ea" ${DVO}/>${st}<rect x="${x}" y="${y}" width="${w}" height="${aw}" fill="none" ${DVO}/><g>${dvBadge(p, x + w / 2 - 13, y + aw + 5, 26, 17, '#4a3b35')}</g><rect x="${x + w / 2 - 5}" y="${y + h - 9}" width="10" height="9" fill="#b5773f" stroke="#4a3b35" stroke-width="1.2"/>`;
    },
    base: p => {
      const { x, y, w, h } = p;
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#c8ccd4" ${DVO}/><rect x="${x + 7}" y="${y + 10}" width="${w - 14}" height="${h - 10}" fill="#9aa3ad" ${DVO} stroke-width="1.4"/><path d="M${x + 7} ${y + 17}h${w - 14}M${x + 7} ${y + 24}h${w - 14}M${x + 7} ${y + 31}h${w - 14}" stroke="#5b6472" stroke-width="1.2"/>`;
    },
    station: p =>
      `<rect x="${p.x}" y="${p.y + 12}" width="${p.w}" height="${p.h - 12}" fill="#fff8ea" ${DVO}/><polygon points="${p.x - 4},${p.y + 14} ${p.x + p.w / 2},${p.y} ${p.x + p.w + 4},${p.y + 14}" fill="#d64037" ${DVO}/><circle cx="${p.x + p.w / 2}" cy="${p.y + 26}" r="7" fill="#fff" ${DVO} stroke-width="1.4"/><path d="M${p.x + p.w / 2} ${p.y + 22}v4h3" stroke="#4a3b35" stroke-width="1.4" fill="none"/>`,
    car: `<rect x="-12" y="-7" width="24" height="14" rx="4" fill="#ff9f45" ${DVO}/><rect x="2" y="-5" width="7" height="10" rx="2" fill="#cfeaf7" stroke="#4a3b35" stroke-width="1.2"/>`
  },
  paper: {
    ground: '#f3ead6',
    road: [
      ['#b9a98a', 22],
      ['#fffdf6', 18.5]
    ],
    park: 'fill="#d9e6bf" stroke="#9aaa78" stroke-width="1"',
    water: 'fill="#bfd9e6" stroke="#8fb7cc" stroke-width="1"',
    beach: 'fill="#efe0b6"',
    route: ['#d64037', 3, '6 4'],
    sel: '#d64037',
    lab: (t, x, y, a) =>
      `<text class="dvlab" transform="translate(${x} ${y}) rotate(${a})" y="3.5">${esc(t)}</text>`,
    tree: (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="#bccf98" stroke="#8a9a6a" stroke-width="1"/>`,
    house: p =>
      `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="#e8dcc0" stroke="#8a7a5c" stroke-width="1.2"/><text class="dvno" x="${p.x + p.w / 2}" y="${p.y + p.h / 2 + 4}">${p.n}</text>`,
    rest: p => {
      const cx = p.x + p.w / 2,
        cy = p.y + p.h / 2;
      return `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="#efe2c4" stroke="#8a7a5c" stroke-width="1.2"/><circle cx="${cx}" cy="${cy}" r="14" fill="#fffdf6" stroke="#8a5a32" stroke-width="1.4"/><clipPath id="dvc-${p.id}"><circle cx="${cx}" cy="${cy}" r="11"/></clipPath><g clip-path="url(#dvc-${p.id})">${dvBadge(p, cx - 15, cy - 10, 30, 20)}</g>`;
    },
    base: p =>
      `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="#e3d3b2" stroke="#8a7a5c" stroke-width="1.2"/><path d="M${p.x + 6} ${p.y + p.h - 6}l${p.w - 12} ${-(p.h - 12)}M${p.x + 6} ${p.y + 6}l${p.w - 12} ${p.h - 12}" stroke="#8a7a5c" stroke-width="1"/>`,
    station: p =>
      `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="#e3d3b2" stroke="#8a7a5c" stroke-width="1.2"/><path d="M${p.x + 8} ${p.y + p.h - 10}h${p.w - 16}M${p.x + 8} ${p.y + p.h - 16}h${p.w - 16}" stroke="#8a7a5c" stroke-width="1" stroke-dasharray="3 3"/>`,
    car: '<path d="M-10 -6h14l7 6-7 6h-14z" fill="#5b4a32" stroke="#fffdf6" stroke-width="1.4"/>',
    frame:
      '<rect x="3" y="3" width="474" height="354" fill="none" stroke="#8a7a5c" stroke-width="1.5"/><rect x="7" y="7" width="466" height="346" fill="none" stroke="#8a7a5c" stroke-width=".7"/>'
  },
  nav: {
    ground: '#1f2738',
    road: [
      ['#10151f', 22],
      ['#3b475c', 18]
    ],
    park: 'fill="#22392f"',
    water: 'fill="#173550"',
    beach: 'fill="#383a33"',
    route: ['#3fd0ff', 6, ''],
    sel: '#3fd0ff',
    lab: (t, x, y, a) =>
      `<text class="dvlab" transform="translate(${x} ${y}) rotate(${a})" y="3.5">${esc(t)}</text>`,
    tree: (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="#2f5a45"/>`,
    house: p =>
      `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="2" fill="#2c374b" stroke="#4a5a75" stroke-width="1"/><text class="dvno" x="${p.x + p.w / 2}" y="${p.y + p.h / 2 + 4}">${p.n}</text>`,
    rest: p => {
      const cx = p.x + p.w / 2,
        cy = p.y + p.h / 2 + 4;
      return `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="2" fill="#2c374b" stroke="#4a5a75" stroke-width="1"/><path d="M${cx} ${cy + 8}c-7-8-13-12-13-19a13 13 0 0 1 26 0c0 7-6 11-13 19z" fill="${p.k === 's' ? '#5aa469' : '#ff9f45'}"/><clipPath id="dvc-${p.id}"><circle cx="${cx}" cy="${cy - 11}" r="9"/></clipPath><g clip-path="url(#dvc-${p.id})">${dvBadge(p, cx - 13, cy - 20, 26, 18)}</g>`;
    },
    base: p =>
      `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="2" fill="#2c374b" stroke="#3fd0ff" stroke-width="1.2"/><path d="M${p.x + p.w / 2 - 8} ${p.y + p.h / 2 + 2}l8-7 8 7v7h-16z" fill="#3fd0ff"/>`,
    station: p =>
      `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="2" fill="#2c374b" stroke="#4a5a75" stroke-width="1"/><path d="M${p.x + 8} ${p.y + p.h - 10}h${p.w - 16}M${p.x + 8} ${p.y + p.h - 18}h${p.w - 16}" stroke="#6b7a94" stroke-width="1.4"/>`,
    car: '<path d="M-9 -8 12 0-9 8-4 0z" fill="#3fd0ff" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>'
  }
};
function dvMapSVG(map, look, mini) {
  const L = DVL[look] || DVL.town,
    lang = dvL(),
    uid = (mini ? 'm' : 'g') + map.id; // clip-path ids must be unique on the page
  let s = `<rect width="480" height="360" fill="${L.ground}"/>`;
  for (const d of map.deco) {
    if (d.k === 'park') s += `<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="10" ${L.park}/>`;
    else if (d.k === 'field') {
      // a field: a flat colour with rows
      const [f, l] =
        look === 'nav'
          ? ['#2a3a2c', '#35503a']
          : look === 'paper'
            ? ['#ece0b4', '#c9b98a']
            : ['#f2d675', '#d9b54a'];
      s += `<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="4" fill="${f}"/>`;
      for (let yy = d.y + 6; yy < d.y + d.h - 2; yy += 7)
        s += `<path d="M${d.x + 4} ${yy}h${d.w - 8}" stroke="${l}" stroke-width="1.6"/>`;
    } else if (d.k === 'square') {
      // the town square: paving and a fountain
      const [f, w] =
        look === 'nav'
          ? ['#2a3346', '#173550']
          : look === 'paper'
            ? ['#efe5cf', '#bfd9e6']
            : ['#ede3cc', '#7fc8ef'];
      s += `<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="6" fill="${f}"/><circle cx="${d.x + d.w / 2}" cy="${d.y + d.h / 2}" r="16" fill="${w}" stroke="${look === 'town' ? '#4a3b35' : f}" stroke-width="2"/><circle cx="${d.x + d.w / 2}" cy="${d.y + d.h / 2}" r="4" fill="#fff"/>`;
    } else if (d.k === 'pond')
      s += `<ellipse cx="${d.x + d.w / 2}" cy="${d.y + d.h / 2}" rx="${d.w / 2}" ry="${d.h / 2}" ${L.water}/>`;
    else if (d.k === 'river' || d.k === 'sea') s += `<path d="${d.d}" ${L.water}/>`;
    else if (d.k === 'beach') s += `<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" ${L.beach}/>`;
  }
  // roads: each layer for every road first, so crossings join up
  for (const [col, w] of L.road)
    for (const r of map.roads)
      s += `<polyline points="${dvPts(r.p)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  if (L.dash)
    for (const r of map.roads)
      s += `<polyline points="${dvPts(r.p)}" fill="none" stroke="${L.dash[0]}" stroke-width="${L.dash[1]}" stroke-dasharray="${L.dash[2]}" stroke-linejoin="round"/>`;
  if (!mini) s += '<g id="dvroute"></g>'; // the route: on the roads, under the buildings and street names
  for (const d of map.deco) {
    if (d.k === 'tree') s += L.tree(d.x, d.y);
    else if (d.k === 'station') s += `<g class="dvdeco">${L.station(d)}</g>`;
  }
  for (const p of map.places) {
    const cx = p.x + p.w / 2,
      cy = p.y + p.h / 2,
      body = (
        p.k === 'h'
          ? L.house(p)
          : p.k === 'r' || p.k === 's'
            ? L.rest(p)
            : p.k === 'hosp'
              ? dvHosp(p, look)
              : p.k === 'sch'
                ? dvSchool(p, look)
                : p.k === 'stop'
                  ? dvStopArt(p, look)
                  : L.base(p)
      ).replace(/dvc-/g, 'dvc-' + uid + '-'),
      pad = 5,
      tr = p.a ? ` transform="rotate(${p.a} ${cx} ${cy})"` : '',
      tap = p.k !== 'base' && p.k !== 'hosp' && !mini;
    s +=
      `<g class="dvp dv-${p.k}"${tap ? ` data-p="${p.id}" role="button" tabindex="0" aria-label="${esc(dvPlaceName(p))}"` : ''}${tr}>` +
      `<rect class="dvsel" x="${p.x - pad}" y="${p.y - pad - (p.k === 'h' && look === 'town' ? 2 : 0)}" width="${p.w + 2 * pad}" height="${p.h + 2 * pad + (p.k === 'h' && look === 'town' ? 2 : 0)}" rx="7" fill="none" stroke="${L.sel}" stroke-width="3"/>` +
      body +
      (tap
        ? `<rect class="dvhit" x="${p.x - 8}" y="${p.y - 8}" width="${p.w + 16}" height="${p.h + 16}" fill="transparent"/>`
        : '') +
      `</g>`;
  }
  if (lang) for (const r of map.roads) s += L.lab(dvStreet(lang, r.id), ...r.lab);
  if (!mini) s += `<g id="dvcar">${L.car}</g>`;
  if (L.frame) s += L.frame;
  return mini
    ? `<svg class="dvmap mini" viewBox="0 0 480 360" aria-hidden="true">${s}</svg>`
    : `<svg class="dvmap" data-look="${look}" viewBox="0 0 480 360" role="group" aria-label="The map: tap a restaurant, then a house">${s}</svg>`;
}
// a place's name for screen readers (and the answer list)
function dvPlaceName(p) {
  const L = dvL();
  if (!L) return p.id;
  if (p.k === 'r') return L.restName.replace('{c}', dvForm(L.cu[p.cu][0]));
  if (p.k === 's') return dvForm(L.shops[p.shop][0]);
  if (p.k === 'sch') return L.bus ? dvForm(L.bus.schools[p.type][0]) : p.type;
  if (p.k === 'stop') return L.bus ? L.bus.stop.replace('{S}', dvStreet(L, p.st)) : p.st;
  if (p.k === 'h') return dvStreet(L, p.st) + ', ' + p.n;
  return '';
}
