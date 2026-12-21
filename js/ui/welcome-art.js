// ui/welcome-art.js: Drawings for the welcome screen's designs: the evening street, the card and the cartridge, the wind with words (3 and 4).

// ---------- 1: an evening street ----------
// three houses on a 220 × 262 square, the pavement's edge at y = 250; their lit doors are the way in
const wlBulbs = (x, y, w, h, n) => {
  // n bulbs along the top and the bottom of a sign
  let o = '';
  for (let i = 0; i < n; i++)
    for (const yy of [y, y + h])
      o += `<circle cx="${x + (w * i) / (n - 1)}" cy="${yy}" r="2.7" fill="${(i + (yy === y)) % 2 ? '#fff3c4' : '#f6c453'}"/>`;
  return o;
};
const wlChip = (x, y, r, a = '#e84a9c', b = '#8f1557') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${a}"/><circle cx="${x}" cy="${y}" r="${r * 0.86}" fill="none" stroke="#fff6ea" stroke-width="${r * 0.26}" stroke-dasharray="${r * 0.36} ${r * 0.315}"/><circle cx="${x}" cy="${y}" r="${r * 0.62}" fill="${b}"/><circle cx="${x}" cy="${y}" r="${r * 0.5}" fill="none" stroke="#fff6ea" stroke-width="${r * 0.05}"/>`;
const WL_HEART = 'M0 8C-9 1-6-7 0-3 6-7 9 1 0 8Z',
  WL_SPADE = 'M0-8C8-1 8 5 2 4L4 9H-4L-2 4C-8 5-8-1 0-8Z';
function wlCasino() {
  return `<svg viewBox="0 0 220 262" aria-hidden="true"><ellipse cx="110" cy="256" rx="62" ry="6" fill="#f6c453" opacity=".38"/>
 <path d="M84 56V30M136 56V30" stroke="#3a0f27" stroke-width="5"/>${wlChip(110, 34, 32)}
 <path d="M10 62h200v188H10z" fill="#8a2458"/><path d="M178 62h32v188h-32z" fill="#6f1a46"/><path d="M3 54h214v13H3z" fill="#4e1233"/>
 <path d="M10 122h200v6H10z" fill="#4e1233" opacity=".55"/>
 <rect x="22" y="76" width="176" height="42" rx="9" fill="#2b0a1d"/>${wlBulbs(32, 76, 156, 42, 12)}
 <text x="110" y="107" text-anchor="middle" font-family="'Lilita One',sans-serif" font-size="29" fill="#ffc2e2">Casino</text>
 ${[
   [26, WL_HEART, '#e0473a'],
   [154, WL_SPADE, '#2b0a1d']
 ]
   .map(
     ([x, d, c]) =>
       `<path d="M${x} 214v-44a20 20 0 0 1 40 0v44z" fill="#ffd98a"/><path d="M${x + 20} 150v64M${x} 184h40" stroke="#4e1233" stroke-width="3"/><g transform="translate(${x + 20} 200) scale(1.25)"><path d="${d}" fill="${c}"/></g><path d="M${x - 4} 214h48v6h-48z" fill="#4e1233"/>`
   )
   .join('')}
 <path d="M78 250v-82a32 32 0 0 1 64 0v82z" fill="#4e1233"/><path d="M84 250v-80a26 26 0 0 1 52 0v80z" fill="#f9b83f"/><path d="M84 250v-80a26 26 0 0 1 26-26v106z" fill="#ffd36b"/><path d="M110 146v104" stroke="#4e1233" stroke-width="3"/><circle cx="103" cy="206" r="3.4" fill="#4e1233"/><circle cx="117" cy="206" r="3.4" fill="#4e1233"/></svg>`;
}
function wlArcade() {
  const spr = (a, x, y, k) =>
    `<svg x="${x}" y="${y}" width="${a.w * k}" height="${a.h * k}" viewBox="0 0 ${a.w} ${a.h}" shape-rendering="crispEdges">${a.svg}</svg>`;
  return `<svg viewBox="0 0 220 262" aria-hidden="true"><ellipse cx="110" cy="256" rx="62" ry="6" fill="#29adff" opacity=".42"/>
 ${spr(SPR.crate, 142, 54 - SPR.crate.h * 2.6, 2.6)}${spr(SPR.a, 74, 54 - SPR.a.h * 2.6, 2.6)}
 <path d="M10 62h200v188H10z" fill="#2350a8"/><path d="M178 62h32v188h-32z" fill="#1b3f88"/><path d="M3 54h214v13H3z" fill="#10275c"/>
 <path d="M10 122h200v6H10z" fill="#10275c" opacity=".6"/>
 <path d="M22 76h176v42H22z" fill="#0b1636"/><path d="M22 76h176v42H22z" fill="none" stroke="#29adff" stroke-width="3"/>
 <text x="110" y="106" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="19" fill="#ffec27">Arcade</text>
 <path d="M22 142h50v74H22z" fill="#8fe0ff"/><path d="M30 216v-58l6-8h22l6 8v58z" fill="#1d2b53"/><path d="M35 160h24v18H35z" fill="#00e436"/><path d="M39 170h4v-4h4v-4h8v4h-4v4h-4v4h-8z" fill="#0b3d1c"/><path d="M33 184h28v7H33z" fill="#ff77a8"/><circle cx="40" cy="187.5" r="2.2" fill="#fff1e8"/><path d="M18 216h58v6H18z" fill="#10275c"/>
 <path d="M150 142h50v74h-50z" fill="#8fe0ff"/><path d="M158 216v-58l6-8h22l6 8v58z" fill="#7e2553"/><path d="M163 160h24v18h-24z" fill="#ffec27"/><path d="M168 172h4v-6h4v3h4v-5h4v8z" fill="#ab5236"/><path d="M161 184h28v7h-28z" fill="#29adff"/><circle cx="182" cy="187.5" r="2.2" fill="#fff1e8"/><path d="M146 216h58v6h-58z" fill="#10275c"/>
 <path d="M78 250V142h64v108z" fill="#10275c"/><path d="M84 250V148h52v102z" fill="#c4f1ff"/><path d="M84 250V148h26v102z" fill="#e9fbff"/><path d="M110 148v102" stroke="#10275c" stroke-width="3"/><path d="M99 198h5v14h-5zM116 198h5v14h-5z" fill="#10275c"/></svg>`;
}
function wlCafe() {
  const st = Array.from(
    { length: 9 },
    (_, i) =>
      `<path d="M${14 + i * 21.3} 134h21.3v24a10.65 10.65 0 0 1-21.3 0z" fill="${i % 2 ? '#fff6ea' : '#d9452f'}"/>`
  ).join('');
  return `<svg viewBox="0 0 220 262" aria-hidden="true"><ellipse cx="78" cy="256" rx="54" ry="6" fill="#ffcf73" opacity=".45"/>
 <path d="M160 84V60h20v24z" fill="#7d4a33"/><path d="M168 54q-6-8 0-15t0-15" fill="none" stroke="#cfd6ea" stroke-width="4" stroke-linecap="round" opacity=".55"/>
 <path d="M18 92h184v158H18z" fill="#c98a5c"/><path d="M172 92h30v158h-30z" fill="#b27447"/><path d="M8 82h204v14H8z" fill="#7d4a33"/>
 <text x="110" y="124" text-anchor="middle" font-family="'Lilita One',sans-serif" font-size="25" fill="#fff6ea">Café</text>
 <path d="M44 250v-86h64v86z" fill="#7d4a33"/><path d="M50 250v-80h52v80z" fill="#ffd98a"/><path d="M50 210h52" stroke="#7d4a33" stroke-width="3"/><circle cx="95" cy="222" r="3.3" fill="#7d4a33"/>
 <path d="M122 168h68v52h-68z" fill="#ffe3a3"/><path d="M130 206h16v7a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7z" fill="#fff" stroke="#7d4a33" stroke-width="2"/><path d="M156 212c0-10 24-10 24 0v8h-24z" fill="#b5652f"/><path d="M160 209l5-4M168 207l5-4" stroke="#fff6ea" stroke-width="2"/><path d="M118 220h76v7h-76z" fill="#7d4a33"/><path d="M137 201q-3-4 0-8M143 201q-3-4 0-8" stroke="#b08a63" stroke-width="2" fill="none" stroke-linecap="round"/>
 ${st}<path d="M12 130h196v6H12z" fill="#a83222"/></svg>`;
}
// rooftops, a moon and stars behind the street (a wide strip, cut off at the sides)
const wlSky = () =>
  `<svg class="w1sky" viewBox="0 0 900 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${[
    [40, 40],
    [130, 92],
    [210, 28],
    [318, 70],
    [402, 24],
    [505, 60],
    [590, 22],
    [668, 84],
    [838, 60],
    [870, 120]
  ]
    .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.6 : 2.4}" fill="#fff3d6"/>`)
    .join('')}<circle cx="722" cy="46" r="28" fill="#ffe9b0"/><circle cx="733" cy="39" r="24" fill="#1a2747"/>
 <path d="M0 260V150h60v-26h46v40h64v-60l34-26 34 26v50h70v-34h52v44h58v-70h74v56h60v-30l30-20 30 20v40h66v-52h56v66h60v-34h56v110z" fill="#22325a"/>
 ${[
   [20, 172],
   [76, 142],
   [196, 118],
   [330, 146],
   [440, 118],
   [470, 118],
   [612, 142],
   [706, 128],
   [790, 160],
   [860, 146]
 ]
   .map(([x, y], i) => `<path d="M${x} ${y}h9v12h-9z" fill="${i % 3 ? '#f6c453' : '#4a5f94'}" opacity=".8"/>`)
   .join('')}</svg>`;

// ---------- 2: a playing card and a cartridge ----------
function wlCard() {
  const c = `<text x="22" y="40" text-anchor="middle" font-family="'Lilita One',sans-serif" font-size="32" fill="#c81f7a">7</text><g transform="translate(22 56) scale(1.25)"><path d="${WL_HEART}" fill="#c81f7a"/></g>`;
  return `<svg viewBox="0 0 176 236" aria-hidden="true"><path d="M20 10h148a8 8 0 0 1 8 8v210a8 8 0 0 1-8 8H20z" fill="#5e1f12" opacity=".45"/><rect x="2" y="2" width="164" height="226" rx="16" fill="#fffdf8"/><rect x="38" y="22" width="92" height="186" rx="10" fill="none" stroke="#f2c5dc" stroke-width="2.5"/>${c}<g transform="rotate(180 84 115)">${c}</g>
 ${wlChip(84, 146, 38)}<path d="M50 118c10 14 58 14 68 0" fill="none" stroke="#8f1557" stroke-width="0"/>${wlChip(98, 88, 34, '#f2b134', '#a8680c')}</svg>`;
}
function wlCartridge() {
  const spr = (a, x, y, k) =>
    `<svg x="${x}" y="${y}" width="${a.w * k}" height="${a.h * k}" viewBox="0 0 ${a.w} ${a.h}" shape-rendering="crispEdges">${a.svg}</svg>`;
  return `<svg viewBox="0 0 206 226" aria-hidden="true"><path d="M20 14h176a8 8 0 0 1 8 8v178h-18v24H38v-24H20z" fill="#5e1f12" opacity=".45"/>
 <path d="M2 14A12 12 0 0 1 14 2h168a12 12 0 0 1 12 12v176h-18v26H20v-26H2z" fill="#b9bfd2"/><path d="M182 2a12 12 0 0 1 12 12v176h-18v26h-12V2z" fill="#9aa1b8"/>
 <path d="M14 14h12M14 22h12M14 30h12M168 14h12M168 22h12M168 30h12" stroke="#7f879f" stroke-width="3.5"/><rect x="38" y="10" width="118" height="20" rx="10" fill="#9aa1b8"/>
 <rect x="20" y="42" width="154" height="134" rx="8" fill="#29adff"/><path d="M20 140h154v28a8 8 0 0 1-8 8H28a8 8 0 0 1-8-8z" fill="#ffec27"/><path d="M20 140h154v6H20z" fill="#ab5236"/>
 <path d="M34 62h22v7h8v7H26v-7h8zM126 56h18v7h8v7h-34v-7h8z" fill="#fff1e8"/>
 <text x="97" y="104" text-anchor="middle" font-family="'Press Start 2P',monospace" font-size="17" fill="#1d2b53">Arcade</text>
 ${spr(SPR.j, 58, 140 - SPR.j.h * 2 + 2 - 4, 2)}${spr(SPR.crate, 112, 140 - SPR.crate.h * 2, 2)}
 <path d="M34 190h10v20H34zM54 190h10v20H54zM74 190h10v20H74zM94 190h10v20H94zM114 190h10v20h-10zM134 190h10v20h-10zM154 190h8v20h-8z" fill="#e0b84e"/></svg>`;
}

// ---------- 3: the wind, carrying words of the language ----------
// short words from the Café and the small words, a new handful each time the screen opens
let wlPick = null; // {k: language, w: words}
function wlWords(n) {
  if (!wlPick || wlPick.k !== S.lang) {
    const cs = C.filter(c => c.o === 'cafe' || (c.o === 'dplot' && c.t !== 'h'));
    wlPick = {
      k: S.lang,
      w: mix(
        uniq((cs.length ? cs : C).map(c => core(c.es))).filter(
          w => w.length > 1 && w.length < 8 && !/[ /(]/.test(w)
        )
      )
    };
  }
  return wlPick.w.slice(0, n);
}
const WL_LEAF = 'M-62 8C-50-22 14-34 64-14 38 22-26 34-62 8Z';
// a leaf with a word: x, y, turn, size, its colour, the word's colour
const wlLeaf = ([x, y, r, k, f, t], w) =>
  w
    ? `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><path d="${WL_LEAF}" fill="${f}"/><path d="M-62 8-78 20" stroke="${f}" stroke-width="5" stroke-linecap="round"/><text y="5" text-anchor="middle" font-family="'Lilita One',Manrope,sans-serif" font-size="25" fill="${t}" lang="${LANG.code}">${esc(w)}</text></g>`
    : '';
// 4: the whole screen is the sky; the middle stays free for the question
function wlSkyful() {
  const at = [
      [318, 66, -8, 1, '#6f8f3a', '#fbfff0'],
      [540, 92, 9, 1.04, '#f2b134', '#5a3608'],
      [118, 122, -12, 1.08, '#b5452a', '#fff3e6'],
      [732, 58, -10, 0.96, '#b5452a', '#fff3e6'],
      [74, 336, 10, 0.92, '#f2b134', '#5a3608'],
      [776, 300, -8, 1.06, '#6f8f3a', '#fbfff0']
    ],
    ws = wlWords(at.length);
  return `<svg class="w4sky" viewBox="0 0 840 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0-400h840v1000H0z" fill="#cfe6ee"/>
 <g fill="none" stroke="#fff" stroke-linecap="round" stroke-width="6"><path transform="translate(0 -58)" d="M-20 172c120-50 210 24 330-10s170-74 250-38 56 72 16 66-26-52 48-58 150 26 240-6"/><path d="M-20 300c70 24 120 20 170-4M690 372c60-24 110-8 170-26M40 40c80 20 150 14 220-8" opacity=".75"/></g>
 <path d="M0 450c130-46 270-34 420-14s290 14 420-26v220H0z" fill="#9dbb6a"/><path d="M0 492c150-38 290-22 430-6s280 6 410-24v170H0z" fill="#7f9f4a"/>${at.map((a, i) => wlLeaf(a, ws[i])).join('')}</svg>`;
}
function wlWind() {
  const at = [
      [88, 74, -10, 0.86, '#f2b134', '#5a3608'],
      [222, 142, 8, 1.02, '#b5452a', '#fff3e6'],
      [364, 66, -6, 1.16, '#6f8f3a', '#fbfff0'],
      [505, 148, 10, 1.04, '#f2b134', '#5a3608'],
      [646, 78, -12, 1.1, '#b5452a', '#fff3e6'],
      [800, 134, 6, 0.94, '#6f8f3a', '#fbfff0']
    ],
    ws = wlWords(at.length);
  return `<svg class="w3wind" viewBox="0 0 900 226" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0h900v226H0z" fill="#cfe6ee"/>
 <path d="M0 190c120-34 240-30 360-8s250 22 360-6 130-18 180-10v60H0z" fill="#9dbb6a"/><path d="M0 210c160-30 300-18 460-6s300 4 440-16v38H0z" fill="#7f9f4a"/>
 <g fill="none" stroke="#fff" stroke-linecap="round" stroke-width="5"><path d="M-10 106c130-44 210 34 330-2s150-70 236-44 60 66 22 62-28-44 40-52 180 18 300-14"/><path d="M-10 44c90 22 170 20 250-10s150-10 190 4M560 28c90-18 170 20 360-6M40 164c110-16 170 14 280 0" opacity=".75"/></g>
 ${at.map((a, i) => wlLeaf(a, ws[i])).join('')}</svg>`;
}
