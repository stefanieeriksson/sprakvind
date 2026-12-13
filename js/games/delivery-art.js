// games/delivery-art.js: Delivery's map drawn in four looks (town, paper, satnav, toy); only the drawing changes, not the game.
//
// dvMapSVG(map, look) gives the whole map as SVG (480 × 360), with every place in a <g class="dvp" data-p="…"> the game
// listens to, a hidden ring (.dvsel) that the game's classes show (sel, ok, bad), an empty route layer under the buildings (#dvroute) and
// the car (#dvcar, drawn facing right around 0,0). Text on the map: street names and house numbers only.
const DV_LOOKS = [
  ['town', 'Illustrated town'],
  ['paper', 'Paper map'],
  ['nav', 'Satnav'],
  ['toy', 'Toy town']
];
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
        st += `<rect x="${x + (i * w) / 6}" y="${y}" width="${w / 6}" height="${aw}" fill="${i % 2 ? '#fff' : '#e8636b'}"/>`;
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff8ea" ${DVO}/>${st}<rect x="${x}" y="${y}" width="${w}" height="${aw}" fill="none" ${DVO}/><g>${dvFlag(p.cu, x + w / 2 - 13, y + aw + 5, 26, 17, '#4a3b35')}</g><rect x="${x + w / 2 - 5}" y="${y + h - 9}" width="10" height="9" fill="#b5773f" stroke="#4a3b35" stroke-width="1.2"/>`;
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
      return `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="#efe2c4" stroke="#8a7a5c" stroke-width="1.2"/><circle cx="${cx}" cy="${cy}" r="14" fill="#fffdf6" stroke="#8a5a32" stroke-width="1.4"/><clipPath id="dvc-${p.id}"><circle cx="${cx}" cy="${cy}" r="11"/></clipPath><g clip-path="url(#dvc-${p.id})">${dvFlag(p.cu, cx - 15, cy - 10, 30, 20)}</g>`;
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
      return `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="2" fill="#2c374b" stroke="#4a5a75" stroke-width="1"/><path d="M${cx} ${cy + 8}c-7-8-13-12-13-19a13 13 0 0 1 26 0c0 7-6 11-13 19z" fill="#ff9f45"/><clipPath id="dvc-${p.id}"><circle cx="${cx}" cy="${cy - 11}" r="9"/></clipPath><g clip-path="url(#dvc-${p.id})">${dvFlag(p.cu, cx - 13, cy - 20, 26, 18)}</g>`;
    },
    base: p =>
      `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="2" fill="#2c374b" stroke="#3fd0ff" stroke-width="1.2"/><path d="M${p.x + p.w / 2 - 8} ${p.y + p.h / 2 + 2}l8-7 8 7v7h-16z" fill="#3fd0ff"/>`,
    station: p =>
      `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="2" fill="#2c374b" stroke="#4a5a75" stroke-width="1"/><path d="M${p.x + 8} ${p.y + p.h - 10}h${p.w - 16}M${p.x + 8} ${p.y + p.h - 18}h${p.w - 16}" stroke="#6b7a94" stroke-width="1.4"/>`,
    car: '<path d="M-9 -8 12 0-9 8-4 0z" fill="#3fd0ff" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>'
  },
  toy: {
    ground: '#8fd16f',
    road: [['#4b4f58', 22]],
    dash: ['#ffd34d', 2.5, '10 8'],
    park: 'fill="#6fbf5a"',
    water: 'fill="#5fb4e8"',
    beach: 'fill="#ffe08a"',
    route: ['#fff', 4, '2 7'],
    sel: '#fff',
    lab: (t, x, y, a) => {
      const w = t.length * 5.4 + 12;
      return `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="${-w / 2}" y="-7" width="${w}" height="14" rx="7" fill="#fff"/><text class="dvlab" y="3.5">${esc(t)}</text></g>`;
    },
    tree: (x, y) =>
      `<ellipse cx="${x + 3}" cy="${y + 11}" rx="8" ry="3" fill="#5aa469"/><rect x="${x - 1.5}" y="${y + 2}" width="3" height="9" fill="#8a5a32"/><circle cx="${x}" cy="${y}" r="8" fill="#3f9a4f"/><circle cx="${x - 2.5}" cy="${y - 2.5}" r="2.5" fill="#7cc46a"/>`,
    house: p => {
      const k = dvHash(p.id) % 5,
        top = ['#e8636b', '#4c7fd1', '#ffd34d', '#9b7fd1', '#ff9f45'][k],
        side = ['#b84a50', '#3a62a3', '#d9ad2f', '#7a62a8', '#cc7a33'][k],
        { x, y, w, h } = p;
      return `<rect x="${x + 4}" y="${y + 4}" width="${w}" height="${h}" rx="4" fill="${side}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${top}"/><rect x="${x}" y="${y}" width="${w}" height="${h * 0.4}" rx="4" fill="${side}"/><circle cx="${x + w / 2}" cy="${y + h * 0.66}" r="7.5" fill="#fff"/><text class="dvno" x="${x + w / 2}" y="${y + h * 0.66 + 3.5}">${p.n}</text>`;
    },
    rest: p => {
      const { x, y, w, h } = p;
      return `<rect x="${x + 4}" y="${y + 4}" width="${w}" height="${h}" rx="5" fill="#cfd3dc"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#fff8ea"/><rect x="${x}" y="${y}" width="${w}" height="9" rx="4" fill="#e8636b"/><rect x="${x + w / 2 - 14}" y="${y + 14}" width="28" height="19" rx="3" fill="#fff"/>${dvFlag(p.cu, x + w / 2 - 12, y + 15.5, 24, 16)}`;
    },
    base: p =>
      `<rect x="${p.x + 4}" y="${p.y + 4}" width="${p.w}" height="${p.h}" rx="5" fill="#7b8494"/><rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="5" fill="#c8ccd4"/><rect x="${p.x + 8}" y="${p.y + 10}" width="${p.w - 16}" height="${p.h - 14}" rx="3" fill="#5b6472"/>`,
    station: p =>
      `<rect x="${p.x + 4}" y="${p.y + 4}" width="${p.w}" height="${p.h}" rx="5" fill="#b84a50"/><rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="5" fill="#e8636b"/><circle cx="${p.x + p.w / 2}" cy="${p.y + p.h / 2}" r="10" fill="#fff"/><path d="M${p.x + p.w / 2} ${p.y + p.h / 2 - 6}v6h4" stroke="#3d3a3a" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    car: '<rect x="-12" y="-8" width="24" height="16" rx="6" fill="#e8636b"/><rect x="0" y="-6" width="8" height="12" rx="3" fill="#cfeaf7"/><circle cx="-7" cy="-9" r="3" fill="#3d3a3a"/><circle cx="7" cy="-9" r="3" fill="#3d3a3a"/><circle cx="-7" cy="9" r="3" fill="#3d3a3a"/><circle cx="7" cy="9" r="3" fill="#3d3a3a"/>'
  }
};
function dvMapSVG(map, look, mini) {
  const L = DVL[look] || DVL.town,
    lang = dvL(),
    uid = (mini ? 'm' : 'g') + map.id; // clip-path ids must be unique on the page
  let s = `<rect width="480" height="360" fill="${L.ground}"/>`;
  for (const d of map.deco) {
    if (d.k === 'park') s += `<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="10" ${L.park}/>`;
    else if (d.k === 'pond')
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
      body = (p.k === 'h' ? L.house(p) : p.k === 'r' ? L.rest(p) : L.base(p)).replace(
        /dvc-/g,
        'dvc-' + uid + '-'
      ),
      pad = 5,
      tr = p.a ? ` transform="rotate(${p.a} ${cx} ${cy})"` : '',
      tap = p.k !== 'base' && !mini;
    s +=
      `<g class="dvp dv-${p.k}"${tap ? ` data-p="${p.id}" role="button" tabindex="0" aria-label="${esc(dvPlaceName(p))}"` : ''}${tr}>` +
      `<rect class="dvsel" x="${p.x - pad}" y="${p.y - pad - (p.k === 'h' && look === 'town' ? 2 : 0)}" width="${p.w + 2 * pad + (look === 'toy' ? 4 : 0)}" height="${p.h + 2 * pad + (p.k === 'h' && look === 'town' ? 2 : 0) + (look === 'toy' ? 4 : 0)}" rx="7" fill="none" stroke="${L.sel}" stroke-width="3"/>` +
      body +
      (tap
        ? `<rect class="dvhit" x="${p.x - pad}" y="${p.y - pad}" width="${p.w + 2 * pad}" height="${p.h + 2 * pad}" fill="transparent"/>`
        : '') +
      `</g>`;
  }
  if (lang) for (const r of map.roads) s += L.lab(lang.street(lang.streets[r.id]), ...r.lab);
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
  if (p.k === 'r') return 'restaurante ' + L.cu[p.cu][0];
  if (p.k === 'h') return L.street(L.streets[p.st]) + ', ' + p.n;
  return '';
}
