// games/verbs-heist.js: Heist, a theme of Verbs that plays Mix only (games/verbs.js; her pick to try out, 1 Jan 2027).
//
// The start page is the city before dawn, cut open: a jeweller's, a museum and a bank, with 4, 7 and 12 vaults in the ground under
// them (the sizes of a set), and the crew in its tunnel. In a round every verb is a vault: the safe place is its door, every
// correct sentence is a bolt and turns the wheel a notch, and when the whole verb stands there the door swings open.
// Colours and boxes: css/45-verbs-heist.css. vaSvg, vaMany and vaRnd are in games/verbs-art.js.

// ---------- the start page ----------
// a vault door seen from the front, radius 21; its colours come from the building it belongs to (--d1…, css)
const hsDoor = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><circle r="23" fill="#0d0922"/><circle r="21" fill="var(--d1)"/><circle r="16.500" fill="var(--d2)"/><path d="M0-16.500A16.500 16.500 0 0 1 16.500 0H12A12 12 0 0 0 0-12z" fill="#fff" opacity=".28"/><g fill="var(--d3)">${Array.from({ length: 8 }, (_, i) => `<circle cy="-18.800" r="1.500" transform="rotate(${i * 45 + 22})"/>`).join('')}</g><g stroke="var(--d3)" stroke-width="2.600" stroke-linecap="round"><path d="M0-10V10M-8.700-5 8.700 5M-8.700 5 8.700-5"/></g><circle r="6.800" fill="none" stroke="var(--d3)" stroke-width="2.200"/><circle r="2.800" fill="var(--d2)"/></g>`;
// a room in the ground with its doors
const hsRoom = (x, y, w, h, doors) =>
  `<path d="M${x - 7} ${y - 7}h${w + 14}v${h + 14}h${-w - 14}z" fill="#0d0922"/><path d="M${x} ${y}h${w}v${h}H${x}z" fill="var(--wall)"/><g stroke="#0d0922" stroke-width="1.500" opacity=".28">${Array.from({ length: Math.floor(h / 13) }, (_, i) => `<path d="M${x} ${y + 13 * (i + 1)}h${w}"/>`).join('')}</g><path d="M${x} ${y}h${w}v9H${x}z" fill="#0d0922" opacity=".35"/><path d="M${x} ${y + h - 6}h${w}v6H${x}z" fill="#0d0922" opacity=".5"/>${doors.map(([a, b]) => hsDoor(a, b)).join('')}`;
// windows that are lit or dark
const hsWins = (x, y, cols, rows, dx, dy, w, h, seed, lit = 0.45) => {
  const r = vaRnd(seed);
  return Array.from({ length: cols * rows }, (_, i) => {
    const on = r() < lit;
    return `<path d="M${x + (i % cols) * dx} ${y + Math.floor(i / cols) * dy}h${w}v${h}h${-w}z" fill="${on ? 'var(--lit)' : '#140c2c'}"/>`;
  }).join('');
};
// somebody of the crew, 62 high, walking to the right: a coat, a hat of their own and what they carry
const hsHats = {
  fedora:
    '<path d="M-10-50q10 3 20 0 1 3-2 4-8 2-16 0-3-1-2-4z"/><path d="M-6.500-50q0-8 3-8.500l3.500 1.200 3.500-1.200q3 .500 3 8.500z"/>',
  cap: '<path d="M-7-50q0-7.500 7-7.500t7 6l5 2q0 1.500-2 1.500h-17z"/>',
  bun: '<path d="M-6.500-47q-1-10 6.500-10t6.500 7q-5-3-9 0-1 2-1 6z"/><circle cx="-5" cy="-57.500" r="4"/>',
  beanie: '<path d="M-6.800-49q0-9 6.800-9t6.800 9z"/>'
};
const hsWho = (x, y, s, hat, bag, step = 0) =>
  `<g transform="translate(${x} ${y}) scale(${s})" fill="#0a0719"><path d="M${step ? '-2-20-9-1h6L2-18zM2-20 8-1h-6L-2-18' : '-4-20-5-1h5L1-18zM1-20 5-1h-5L-2-18'}z"/><path d="M${step ? '-9-2h8v2.500h-9zM2-2h9v2.500H2z' : '-5-2h8v2.500h-8zM0-2h9v2.500H0z'}"/><path d="M-5-42q5-3 9 0 4 10 5 26-9 3-16 0 0-16 2-26z"/><circle cy="-48.500" r="5.800"/>${hsHats[hat]}${bag}</g>`;
const HS_TORCH = '<path d="M3-36 15-30l-1.500 2.500L2-31z"/><path d="M14-32l6 2-1.500 4.500-6-2z"/>',
  HS_SACK =
    '<path d="M-2-38l-11 1 1 3 11 1z"/><path d="M-12-36q-12 4-11 16 1 8 10 7 9-1 8-12-1-8-7-11z" fill="#3a1c3c"/><path d="M-17-26q6 3 11 0" stroke="#ffc04d" stroke-width="2" fill="none"/>',
  HS_CASE =
    '<path d="M3-36 9-22l-2.500 1L0-33z"/><path d="M1-21h15v11H1zM5-24h7v3h-1.500v-1.500h-4v1.500H5z" fill="#3a1c3c"/>',
  HS_DRILL =
    '<path d="M2-37 14-32v4L2-32z"/><path d="M11-37h13l3 3-3 3H11z" fill="#3a1c3c"/><path d="M26-35.500 39-34l-13 1.500z" fill="#b9b2dd"/>';
// a saloon car from the sixties, 150 long
const hsCar = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M74-16l120-12v40z" fill="url(#hs-beam)"/><path d="M-76-8q-2-14 6-16l24-3q14-17 24-18h30q12 1 24 17 30 1 40 8 4 3 3 12z" fill="#0a0719"/><path d="M-38-27q10-13 17-14h14v14zM-3-41h14q9 1 17 14H-3z" fill="#4d2a6b"/><path d="M-70-18h143" stroke="#4d2a6b" stroke-width="2"/><circle cx="71" cy="-16" r="3.500" fill="#ffe2a0"/><path d="M-76-18h4v6h-4z" fill="#ff5a6e"/><g><circle cx="-43" cy="-6" r="11" fill="#0a0719"/><circle cx="-43" cy="-6" r="5" fill="#8f86b8"/><circle cx="44" cy="-6" r="11" fill="#0a0719"/><circle cx="44" cy="-6" r="5" fill="#8f86b8"/></g></g>`;
const hsLamp = x =>
  `<circle cx="${x}" cy="270" r="34" fill="url(#hs-glow)"/><path d="M${x - 1.5} 332v-58h3v58zM${x - 5} 332l2-8h6l2 8z" fill="#0a0719"/><path d="M${x - 6} 276l2-13h8l2 13z" fill="#ffe2a0"/><path d="M${x - 7} 263q7-8 14 0z" fill="#0a0719"/>`;
const hsSky = () =>
  `<path d="M0 0h1200v340H0z" fill="#1c1240"/>` +
  [
    [690, '#2a1650'],
    [560, '#43195f'],
    [440, '#6a2168'],
    [330, '#9c2f6a'],
    [236, '#d1495f'],
    [162, '#f07a4c'],
    [104, '#ffb94f']
  ]
    .map(([r, c]) => `<circle cx="586" cy="330" r="${r}" fill="${c}"/>`)
    .join('') +
  vaMany(46, 91, r => {
    const x = r() * 1200,
      y = r() * 150;
    return Math.hypot(x - 586, y - 330) > 440
      ? `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(0.8 + r() * 1.3).toFixed(1)}" fill="#ffe2c4" opacity="${(0.4 + r() * 0.5).toFixed(2)}"/>`
      : '';
  });
// the city behind, two rows of roofs
const hsCity = (seed, col, lo, hi, wd) => {
  const r = vaRnd(seed);
  let x = -10,
    o = '';
  while (x < 1210) {
    const w = wd + r() * wd,
      h = lo + r() * (hi - lo),
      k = r();
    o += `<path d="M${x.toFixed(0)} 334v${-h.toFixed(0)}${k < 0.25 ? `l${(w / 2).toFixed(0)}-16 ${(w / 2).toFixed(0)} 16` : `h${w.toFixed(0)}`}v${h.toFixed(0)}z"/>`;
    if (k > 0.8) o += `<path d="M${(x + w * 0.3).toFixed(0)} ${(334 - h).toFixed(0)}v-20h3v20z"/>`;
    if (k > 0.4 && k < 0.62)
      o += `<path d="M${(x + w * 0.3).toFixed(0)} ${(334 - h - 7).toFixed(0)}h18v-14h-18zm2 0v8h2v-8zm12 0v8h2v-8zM${(x + w * 0.3 - 2).toFixed(0)} ${(334 - h - 21).toFixed(0)}l11-7 11 7z"/>`;
    x += w + 2;
  }
  return `<g fill="${col}">${o}</g>`;
};
// 4: the jeweller on the corner
const hsJeweller = () =>
  `<g class="hs-b hs-b4"><path d="M150 332V212h180v120z" fill="#3a2568"/><path d="M288 332V212h42v120z" fill="#2c1b54"/><path d="M142 212l18-40h160l18 40z" fill="#1d1240"/><path d="M142 212h196v7H142z" fill="#5a3f92"/><g fill="#1d1240"><path d="M178 186h22v-10l-11-9-11 9zM229 186h22v-10l-11-9-11 9zM280 186h22v-10l-11-9-11 9z"/></g><g fill="var(--lit)"><path d="M183 200v-20l6-5 6 5v20zM234 200v-20l6-5 6 5v20zM285 200v-20l6-5 6 5v20z"/></g>` +
  hsWins(166, 228, 5, 1, 32, 20, 18, 22, 4, 0.5) +
  // the shop: an awning, two windows with what it sells, the door
  `<path d="M158 332v-54h66v54zM256 332v-54h66v54z" fill="#140c2c"/><path d="M162 328v-46h58v46zM260 328v-46h58v46z" fill="var(--lit)"/><path d="M228 332v-54h24v54z" fill="#140c2c"/><path d="M231 332v-48h18v48z" fill="var(--lit)" opacity=".7"/><g fill="none" stroke="#140c2c" stroke-width="2.500"><path d="M176 300q15 22 30 0M274 300q15 22 30 0"/></g><g fill="#140c2c"><path d="M191 309l5 6-5 7-5-7zM289 309l5 6-5 7-5-7z"/><circle cx="181" cy="307" r="2"/><circle cx="201" cy="307" r="2"/><circle cx="279" cy="307" r="2"/><circle cx="299" cy="307" r="2"/><path d="M162 324h58v5h-58zM260 324h58v5h-58z"/></g><g>${Array.from({ length: 9 }, (_, i) => `<path d="M${150 + i * 20} 262h20l${i < 4 ? -2 : 2} 18q-10 8-20 0z" fill="${i % 2 ? '#fbe9ef' : '#ff8fb4'}"/>`).join('')}</g><path d="M146 258h188v6H146z" fill="#1d1240"/>` +
  // the sign: a ring with a stone
  `<path d="M330 238h26v3h-26z" fill="#0a0719"/><g transform="translate(350 256)"><circle r="10" cy="6" fill="none" stroke="var(--lit)" stroke-width="3.500"/><path d="M-7-7l3.500-4h7L7-7 0 1z" fill="#fbe9ef"/></g></g>`;
// 7: the museum
const hsMuseum = () =>
  `<g class="hs-b hs-b7"><path d="M526 176q0-48 60-48t60 48z" fill="#4a3182"/><path d="M586 128q60 0 60 48h-22q0-38-38-48z" fill="#35225f"/><path d="M580 130v-16h12v16z" fill="#4a3182"/><path d="M585 114V90h2v24z" fill="#0a0719"/><path d="M587 91l17 5-17 6z" fill="#ff8fb4"/><path d="M518 176h136v16H518z" fill="#35225f"/><path d="M452 232 586 186l134 46z" fill="#4a3182"/><path d="M476 228l110-37 110 37z" fill="#35225f"/><g transform="translate(586 214)" fill="#8f78c8"><circle r="9"/><path d="M-14 9q-16-1-34 5h34zM14 9q16-1 34 5H14z"/></g><path d="M446 232h280v12H446z" fill="#5a3f92"/><path d="M460 244h252v66H460z" fill="#241646"/><path d="M566 310v-44q0-14 20-14t20 14v44z" fill="var(--lit)"/><path d="M585 252h2v58h-2z" fill="#241646"/>${[488, 532, 640, 684].map(x => `<path d="M${x - 9} 300v-36q9-9 18 0v36z" fill="var(--lit)" opacity=".8"/>`).join('')}${[466, 506, 546, 612, 652, 692].map(x => `<path d="M${x} 250h14v56h-14z" fill="#8f78c8"/><path d="M${x + 9} 250h5v56h-5z" fill="#6a53a4"/><path d="M${x - 3} 244h20v6h-20zM${x - 3} 306h20v5h-20z" fill="#a994de"/>`).join('')}<path d="M452 311h268v7H452z" fill="#6a53a4"/><path d="M442 318h288v7H442z" fill="#5a3f92"/><path d="M432 325h308v8H432z" fill="#4a3182"/>` +
  // banners
  `<path d="M522 250h20v44l-10-8-10 8zM628 250h20v44l-10-8-10 8z" fill="#ff8fb4"/><path d="M532 260l5 8-5 8-5-8zM638 260l5 8-5 8-5-8z" fill="#35225f"/></g>`;
// 12: the bank
const hsBank = () =>
  `<g class="hs-b hs-b12"><path d="M992 44V18h4v26z" fill="#0a0719"/><path d="M950 82V58q44-26 88 0v24z" fill="#4a3182"/><path d="M920 332V82h148v250z" fill="#4a3182"/><path d="M1030 332V82h38v250z" fill="#35225f"/><path d="M880 332V142h228v190z" fill="#40296f"/><path d="M1060 332V142h48v190z" fill="#2e1c56"/><path d="M844 332V216h300v116z" fill="#35225f"/><path d="M1092 332V216h52v116z" fill="#261749"/><g fill="#8f78c8"><path d="M914 78h160v6H914zM874 138h240v6H874zM838 211h312v7H838z"/></g><g fill="#5f4598">${[932, 956, 980, 1004, 1028, 1052].map(x => `<path d="M${x - 1} 92h3v118h-3z"/>`).join('')}</g>` +
  hsWins(938, 94, 5, 3, 24, 15, 12, 9, 7, 0.5) +
  hsWins(890, 152, 9, 3, 24, 19, 13, 11, 12, 0.42) +
  hsWins(854, 228, 3, 4, 24, 23, 14, 13, 5, 0.5) +
  hsWins(1078, 228, 3, 4, 24, 23, 14, 13, 8, 0.4) +
  // the crest on the roof: a coin with a key
  `<g transform="translate(994 62)"><circle r="21" fill="#0a0719"/><circle r="18" fill="var(--lit)"/><circle r="14.500" fill="none" stroke="#35225f" stroke-width="1.500"/><g fill="none" stroke="#35225f" stroke-width="3.500"><circle cy="-5" r="4"/><path d="M0-1V10M0 5h5M0 9.500h4"/></g></g>` +
  // the door, between two pillars
  `<path d="M934 332V238h120v94z" fill="#1d1240"/><path d="M958 332v-58q0-26 36-26t36 26v58z" fill="var(--lit)"/><g stroke="#1d1240" stroke-width="2.500" fill="none"><path d="M994 248v84M958 282h72M976 252v80M1012 252v80"/></g><path d="M938 332v-90h13v90zM1037 332v-90h13v90z" fill="#a994de"/><path d="M947 332v-90h4v90zM1046 332v-90h4v90z" fill="#6a53a4"/><path d="M930 236h128v7H930zM924 326h140v8H924z" fill="#8f78c8"/></g>`;
const hsWorld = () =>
  `<defs><linearGradient id="hs-beam" x1="0" x2="1"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".85"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></linearGradient><radialGradient id="hs-glow"><stop offset="0" stop-color="#ffdc94" stop-opacity=".75"/><stop offset="1" stop-color="#ffdc94" stop-opacity="0"/></radialGradient></defs>` +
  hsSky() +
  hsCity(33, '#7a2a66', 34, 92, 34) +
  hsCity(18, '#4a1f5c', 16, 62, 30) +
  hsJeweller() +
  hsMuseum() +
  hsBank() +
  // the street
  `<path d="M0 332h1200v18H0z" fill="#0a0719"/><path d="M0 332h1200v3H0z" fill="#5a3f92"/>${hsLamp(60)}${hsLamp(396)}${hsLamp(776)}${hsLamp(1176)}${hsCar(800, 335, 0.62)}` +
  // the ground: layers, stones, a shell that has been there for a while, and the pipes of the city
  `<path d="M0 350h1200v270H0z" fill="#1a1138"/><path d="M0 372q150-14 300 4t320-6 300 8 280-8v250H0z" fill="#211547"/><path d="M0 530q180-22 360 0t340-4 260 8 240-10v96H0z" fill="#1a1138"/><path d="M0 590q200-16 420 2t400-4 380 2v30H0z" fill="#130c2b"/><g fill="#2e1f5c">${vaMany(
    64,
    52,
    r => {
      const x = (r() * 1200).toFixed(0),
        y = (364 + r() * 236).toFixed(0),
        a = (3 + r() * 8).toFixed(1);
      return `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${(a * 0.6).toFixed(1)}"/>`;
    }
  )}</g><g fill="none" stroke="#3b2a70" stroke-width="7"><path d="M0 386h86q16 0 16 16v0M368 350v28q0 14 14 14h10q14 0 14 14v6M1200 388h-16"/></g><g transform="translate(784 566)" fill="none" stroke="#4a3882" stroke-width="5" stroke-linecap="round"><path d="M0 0q7-7 12 2t-9 15-23-8 6-27 34-2 9 42-22 38"/></g>` +
  // the tunnel: dug by hand from the left, all the way to the last vault
  `<path d="M-10 415q30 9 62-2t60 4 46-4v92H-10zM322 416q26 8 54-3t62 5v87H322zM732 418q30-10 58 1t58-4v90H732z" fill="#0d0922"/><path d="M-10 423q30 8 62-2t60 4 46-4v78H-10zM322 424q26 8 54-3t62 5v73H322zM732 426q30-10 58 1t58-4v76H732z" fill="#8a4569"/><path d="M-10 462q40-8 80 0t88-2v39H-10zM322 462q50-8 116-2v39H322zM732 462q50-8 116-2v39H732z" fill="#a95a66"/>${[56, 378, 790].map(x => `<ellipse cx="${x}" cy="440" rx="60" ry="42" fill="url(#hs-glow)"/>`).join('')}<g fill="#0d0922">${[14, 112, 340, 418, 752, 830].map(x => `<path d="M${x} 420h7v80h-7z"/>`).join('')}<path d="M4 417h126v7H4zM330 417h102v7H330zM742 418h102v7H742z"/></g><g>${[56, 378, 790].map(x => `<path d="M${x - 1} 422h2v8h-2z" fill="#0d0922"/><circle cx="${x}" cy="433" r="4.500" fill="#ffe2a0"/>`).join('')}</g><path d="M-10 498h168v7H-10zM322 498h116v7H322zM732 498h116v7H732z" fill="#0d0922"/>` +
  hsWho(36, 498, 1.05, 'cap', HS_SACK, 1) +
  hsWho(84, 498, 1.1, 'bun', HS_TORCH) +
  hsWho(360, 498, 1.1, 'fedora', HS_TORCH, 1) +
  hsWho(398, 498, 1.03, 'beanie', HS_CASE) +
  hsWho(780, 498, 1.1, 'bun', HS_DRILL, 1) +
  // the vaults
  `<g class="hs-b hs-b4">${hsRoom(
    150,
    400,
    180,
    105,
    [178, 219, 261, 302].map((x, i) => [x, i % 2 ? 478 : 428])
  )}</g>` +
  `<g class="hs-b hs-b7">${hsRoom(430, 386, 312, 119, [
    [480, 418],
    [551, 418],
    [621, 418],
    [692, 418],
    [516, 474],
    [586, 474],
    [656, 474]
  ])}</g>` +
  `<g class="hs-b hs-b12">${hsRoom(
    840,
    386,
    316,
    119,
    Array.from({ length: 12 }, (_, i) => [868 + (i % 6) * 52, i < 6 ? 418 : 474])
  )}</g>`;

// ---------- a round ----------
// the room behind it: a wall of deposit boxes and the lasers that guard them
const hsVaultRoom = () =>
  `<path fill="#2a1c55" d="M0 0h1400v820H0z"/>${Array.from({ length: 98 }, (_, i) => {
    const x = (i % 14) * 100 + 4,
      y = Math.floor(i / 14) * 104 + 4,
      k = (i * 37) % 11;
    return `<path d="M${x} ${y}h92v96h-92z" fill="${k < 3 ? '#4a3588' : k < 7 ? '#40307a' : '#382a6c'}"/><path d="M${x} ${y}h92v4h-92z" fill="#7a66b8"/><path d="M${x + 30} ${y + 18}h32v12h-32z" fill="#1c1240"/><circle cx="${x + 46}" cy="${y + 60}" r="9" fill="#1c1240"/><path d="M${x + 44} ${y + 54}h4v14h-4z" fill="#7a66b8"/>`;
  }).join(
    ''
  )}<path d="M0 744h1400v76H0z" fill="#150d30"/><g stroke="#ff4a5e" stroke-width="5" opacity=".9"><path d="M-10 130 1410 420M-10 560 1410 250M-10 700 1410 600M420-10 180 830M1210-10 1330 830"/></g>`;
// the wheel on the vault's door, and the dial round it
const hsWheel = n =>
  `<svg viewBox="-60 -60 120 120"><circle r="57" fill="#120c29"/><g class="hsmarks">${Array.from({ length: n }, (_, i) => `<path d="M0-54v9" transform="rotate(${((i + 0.5) * 360) / n})"/>`).join('')}</g><g class="hswheel"><g stroke="#6f66a0" stroke-width="11" stroke-linecap="round">${[0, 60, 120].map(a => `<path d="M0-38V38" transform="rotate(${a})"/>`).join('')}</g><g stroke="#d9d5ee" stroke-width="7" stroke-linecap="round">${[0, 60, 120].map(a => `<path d="M0-38V38" transform="rotate(${a})"/>`).join('')}</g><circle r="27" fill="none" stroke="#6f66a0" stroke-width="10"/><circle r="27" fill="none" stroke="#d9d5ee" stroke-width="6"/><circle cy="-38" r="6.500" fill="#ffc04d"/><circle r="11" fill="#8f86b8"/><circle r="7" fill="#d9d5ee"/></g></svg>`;
function hsTurn(s, el, i) {
  const w = el.querySelector('.hswheel');
  if (w) w.style.transform = `rotate(${(i * 360) / s.n}deg)`;
  el.querySelectorAll('.hsmarks path').forEach((m, k) => m.classList.toggle('on', k < i));
}
// what is in the vault, and the verb: a diamond at the jeweller's, a vase in the museum, gold in the bank
const HS_PLINTH =
  '<path d="M122 440h156l10 29H112z" fill="#fbe9ef"/><path d="M200 440h78l10 29h-88z" fill="#d9c3dc"/><path d="M114 428h172v14H114z" fill="#fff"/>';
const HS_LOOT = {
  4:
    HS_PLINTH +
    '<ellipse cx="200" cy="426" rx="72" ry="15" fill="#b3274f"/><g><path d="M132 318h136l34 42-102 74-102-74z" fill="#bfe6fb"/><path d="M132 318h136l34 42H98z" fill="#eefaff"/><path d="M168 318l-16 42 48 74-102-74zM232 318l16 42-48 74z" fill="#8cc8ee"/><path d="M232 318h36l34 42h-54zM248 360h54l-102 74z" fill="#5f9fd6"/><path d="M168 318l32 42 32-42z" fill="#d3f0ff"/><path d="M132 318l-34 42h54l16-42z" fill="#fff"/><path d="M152 360h96l-48 74z" fill="#a9dcf7"/></g><g fill="#fff"><path d="M110 292l5 15 15 5-15 5-5 15-5-15-15-5 15-5zM306 314l4 11 11 4-11 4-4 11-4-11-11-4 11-4z"/></g>',
  7:
    HS_PLINTH +
    '<path d="M168 268h64v10l-8 6v22q40 16 40 52 0 42-38 58v12h-52v-12q-38-16-38-58 0-36 40-52v-22l-8-6z" fill="#c2492c"/><path d="M224 284v22q40 16 40 52 0 42-38 58v12h-22V284z" fill="#9c3520"/><path d="M178 288q-46-6-46 36 0 16 10 26M222 288q46-6 46 36 0 16-10 26" fill="none" stroke="#2b1530" stroke-width="9"/><g fill="#2b1530"><path d="M166 264h68v9h-68zM170 424h60v8h-60zM141 336q4-12 12-19h94q8 7 12 19zM137 372h126q-2 9-5 15H142q-4-7-5-15z"/></g><g fill="none" stroke="#f3c998" stroke-width="3"><path d="M146 329h108"/><path d="M142 380h7v-5h6v5h7v-5h6v5h7v-5h6v5h7v-5h6v5h7v-5h6v5h7v-5h6v5h7v-5h6v5h7v-5h6v5h7"/></g><path d="M172 364l8-18 8 10 12-14 12 14 8-10 8 18z" fill="#2b1530"/>'
};
const hsLoot = s => {
  const bar = ([x, y]) =>
      `<g transform="translate(${x} ${y})"><path d="M8 0h48l10 24H-2z" fill="#ffd166"/><path d="M8 0h48l2 5H6z" fill="#fff0bf"/><path d="M-2 24h68v5H-2z" fill="#b8741a"/></g>`,
    gold = [0, 1, 2, 3]
      .flatMap(k => Array.from({ length: 4 - k }, (_, i) => [57 + 36 * k + 72 * i, 440 - 29 * k]))
      .map(bar)
      .join('');
  return `<div class="hsloot" aria-hidden="true"><svg viewBox="0 0 400 560" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="hs-in" cy="62%"><stop offset="0" stop-color="#fff3c9"/><stop offset=".4" stop-color="#ffc04d"/><stop offset="1" stop-color="#b3541e"/></radialGradient></defs><path d="M0 0h400v560H0z" fill="url(#hs-in)"/>${vaRays(200, 350, 620, 16, 'rgba(255,255,255,.2)', 0, 348)}<g>${(s.q && HS_LOOT[s.q.n]) || gold}</g><path d="M0 469h400v91H0z" fill="#8a3d17"/></svg><p><b${vbLa()}>${esc(s.v.of || s.v.name)}</b><span>${s.right === s.n ? 'Opened without a mistake' : 'Open'}</span></p></div>`;
};
async function hsOpen(s) {
  const safe = stageEl.querySelector('.vbsafe'),
    wheel = stageEl.querySelector('.hswheel');
  if (!safe || !safe.animate || vbCalm.matches) return;
  safe.parentNode.classList.add('whole');
  safe.insertAdjacentHTML('beforebegin', hsLoot(s));
  const loot = stageEl.querySelector('.hsloot'),
    from = s.n * (360 / s.n);
  if (wheel)
    await wheel.animate([{ transform: `rotate(${from}deg)` }, { transform: `rotate(${from + 540}deg)` }], {
      duration: 620,
      easing: 'cubic-bezier(0.5, 0, 0.2, 1)',
      fill: 'forwards'
    }).finished;
  if (!vbLive(s)) return;
  loot.classList.add('on');
  const left = vbSide() === 'left';
  safe.style.transformOrigin = left ? '0 50%' : '100% 50%';
  await safe.animate(
    [
      { transform: 'perspective(1500px) rotateY(0)' },
      { transform: `perspective(1500px) rotateY(${left ? -84 : 84}deg)` }
    ],
    { duration: 720, easing: 'cubic-bezier(0.6, 0, 0.3, 1)', fill: 'forwards' }
  ).finished;
  await vbWait(900);
}

VB_THEMES.heist = {
  name: 'Heist',
  mix: true,
  cols: ['#ff9ec0', '#f2effb', '#ffc04d', '#1b1338'],
  title: 'Heist',
  line: 'Every verb is a vault to crack.',
  places: ['The corner jeweller', 'The city museum', 'The central bank'],
  unit: 'Vault',
  safe: 'Bolts',
  go: 'Break in',
  done: n => (n === 1 ? 'One vault opened' : `${n} vaults opened`),
  world: () => vaSvg(1200, 620, hsWorld(), 'vbart'),
  spots: [
    [130, 150, 220, 436],
    [422, 90, 328, 496],
    [830, 20, 336, 566]
  ],
  room: () => vaSvg(1400, 820, hsVaultRoom(), 'vbart'),
  fx: (s, el) => {
    el.innerHTML = hsWheel(s.n);
    hsTurn(s, el, s.i);
  },
  step: hsTurn,
  open: hsOpen,
  fin: () => `<svg class="hsfin" viewBox="-26 -26 52 52" aria-hidden="true">${hsDoor(0, 0)}</svg>`
};
