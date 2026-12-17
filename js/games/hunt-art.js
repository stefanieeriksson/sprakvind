// games/hunt-art.js: Word Hunt's start pages with a picture (games/three.js): the four ways to play are places in it.
//
// Fantasy, Haunted house and the first Alien are the Verbs themes' pictures (VB_THEMES in games/verbs-art.js); both labs and the
// second Alien are drawn here, with the same helpers. HP_WORLDS: {page: {line, world(): the picture, 1200 x 620, spots(): where the
// four are in it, [x, y, w, h], in the order of HU_MODES}}. HP_ROOMS: the picture behind a game, per theme.

const hpBubbles = (n, seed, w, h, col) =>
  vaMany(
    n,
    seed,
    (r, i) =>
      `<circle class="va-up" style="animation-delay:-${(r() * 4).toFixed(1)}s" cx="${((r() - 0.5) * w).toFixed(0)}" cy="${(-r() * h).toFixed(0)}" r="${(2.5 + (i % 3) * 2).toFixed(1)}" fill="${col}"/>`
  );
const hpTube = (x, col, lit) =>
  `<g transform="translate(${x} 0)">${lit ? '<ellipse cy="-76" rx="34" ry="84" fill="#ffe45c" opacity=".28" class="va-gl"/>' : ''}<path d="M-13-146V-20a13 13 0 0 0 26 0v-126z" fill="#cfe3ff" opacity=".28"/><path d="M-13-96V-20a13 13 0 0 0 26 0v-76z" fill="${col}"/><g transform="translate(0 -22)">${hpBubbles(3, 5 + Math.abs(x), 12, 60, 'rgba(255,255,255,.6)')}</g><path d="M-17-150h34v8h-34z" fill="#e6f0ff"/><path d="M-7-134V-30" stroke="#fff" stroke-width="3.500" stroke-linecap="round" opacity=".6"/></g>`;
const hpJar = (x, col, what) =>
  `<g transform="translate(${x} 190)"><path d="M-27 0v-62q0-8 8-8h38q8 0 8 8V0z" fill="${col}" opacity=".55"/>${what}<path d="M-27 0v-62q0-8 8-8h38q8 0 8 8V0z" fill="none" stroke="#dbe6ff" stroke-width="3"/><path d="M-22-82h44v13h-44z" fill="#6b5a86"/><path d="M-19-58v40" stroke="#fff" stroke-width="3.500" stroke-linecap="round" opacity=".6"/></g>`;
const hpLab = () =>
  `<defs><linearGradient id="hp-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#191338"/><stop offset="1" stop-color="#3a2a68"/></linearGradient><radialGradient id="hp-glow"><stop offset="0" stop-color="#b79cff" stop-opacity=".4"/><stop offset="1" stop-color="#b79cff" stop-opacity="0"/></radialGradient></defs><path fill="url(#hp-wall)" d="M0 0h1200v620H0z"/><g stroke="#4a3a80" stroke-width="2" opacity=".45">${Array.from({ length: 11 }, (_, i) => `<path d="M0 ${i * 48 + 20}h1200"/>`).join('')}${Array.from({ length: 11 }, (_, r) => Array.from({ length: 13 }, (_, i) => `<path d="M${i * 96 + (r % 2 ? 48 : 0)} ${r * 48 + 20}v48"/>`).join('')).join('')}</g>` +
  `<ellipse cx="690" cy="400" rx="460" ry="240" fill="url(#hp-glow)"/>` +
  // the blackboard
  `<g transform="translate(520 36)"><path d="M0 0h300v164H0z" fill="#8a5a36"/><path d="M11 11h278v142H11z" fill="#232238"/><g fill="none" stroke="#e8ecff" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round" opacity=".9"><path d="M38 84 54 42l16 42M44 70h20M90 64h22M101 53v22M132 42v42M132 42q26-2 24 11t-24 10q28 0 26 11t-26 10M180 58h24M180 70h24M228 50q6-12 18-8t6 18q-8 8-12 16M240 88v1"/><circle cx="60" cy="122" r="11"/><circle cx="100" cy="112" r="8"/><circle cx="134" cy="130" r="13"/><path d="M71 119l21-5M107 116l15 8M147 127l22-13M160 106l22 8-9 18-20-2"/><path d="M214 128q10-14 20 0t20 0 20 0"/></g><path d="M104 158h42v7h-42z" fill="#f4ead2"/></g>` +
  // the shelf: a brain, eyes, something with legs, a rat in goggles
  `<path d="M850 190h330v14H850z" fill="#8a5a36"/><path d="M850 204h330v6H850z" fill="#5a3a22"/>` +
  hpJar(
    892,
    '#ff9ac4',
    '<path d="M-19-22q-4-12 6-16 2-10 13-8 12-3 14 8 9 4 5 15-4 9-14 7-8 6-14 0-8 1-10-6z" fill="#ff9ac4"/><path d="M0-45v30M-12-34q8 0 8 8M12-35q-8 1-7 9" stroke="#c4487e" stroke-width="3" fill="none" stroke-linecap="round"/>'
  ) +
  hpJar(
    962,
    '#8fd0ff',
    [
      [-10, -14],
      [10, -16],
      [-2, -36],
      [13, -42]
    ]
      .map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="10" fill="#fff"/><g class="va-look"><circle cx="${x + 1}" cy="${y}" r="5" fill="#4a78d0"/><circle cx="${x + 1}" cy="${y}" r="2.500" fill="#17142b"/></g>`
      )
      .join('')
  ) +
  hpJar(
    1032,
    '#ffd98a',
    '<path d="M0-40q-12 0-12 12t-6 18M0-40q12 0 12 12t6 18M-6-30q-2 12-2 22M6-30q2 12 2 22" stroke="#8a4aa8" stroke-width="5" fill="none" stroke-linecap="round"/><circle cy="-42" r="12" fill="#a865c8"/><circle cx="-4" cy="-43" r="2.500" fill="#17142b"/><circle cx="5" cy="-43" r="2.500" fill="#17142b"/>'
  ) +
  `<g transform="translate(1124 190)"><path d="M28-6q26 4 24-16t10-18" stroke="#e8a0a8" stroke-width="5" fill="none" stroke-linecap="round" /><path d="M-34 0q-2-44 32-44 34 0 34 44z" fill="#b9b4cc"/><path d="M-24-28q-4-30 16-32 20-2 22 22 0 18-18 18-18 0-20-8z" fill="#cfcbe0"/><circle cx="-18" cy="-58" r="10" fill="#e8a0a8"/><circle cx="10" cy="-60" r="10" fill="#e8a0a8"/><path d="M-27-40h44" stroke="#5a3a22" stroke-width="5"/><circle cx="-14" cy="-40" r="9" fill="#8ff0ff" stroke="#d9a441" stroke-width="4"/><circle cx="7" cy="-40" r="9" fill="#8ff0ff" stroke="#d9a441" stroke-width="4"/><circle cx="-13" cy="-40" r="3" fill="#17142b"/><circle cx="8" cy="-40" r="3" fill="#17142b"/><circle cx="-5" cy="-26" r="4" fill="#e0708a"/></g>` +
  // glass pipes between the machines
  `<g fill="none" stroke-linecap="round"><path d="M150 262V232q0-22 22-22h220q22 0 22 22v22M446 250q4-30 34-30h176q32 0 32 30v30M726 262q0-30 34-30h150q34 0 34 34v54" stroke="#cfe3ff" stroke-width="15" opacity=".3"/><path d="M150 262V232q0-22 22-22h220q22 0 22 22v22" stroke="#ff7ab0" stroke-width="5" stroke-dasharray="2 16" class="va-run"/><path d="M446 250q4-30 34-30h176q32 0 32 30v30" stroke="#ffc35c" stroke-width="5" stroke-dasharray="2 16" class="va-run"/><path d="M726 262q0-30 34-30h150q34 0 34 34v54" stroke="#c79cff" stroke-width="5" stroke-dasharray="2 16" class="va-run"/></g>` +
  // the bench
  `<path d="M0 508h1200v112H0z" fill="#4a2f4e"/><path d="M0 500h1200v20H0z" fill="#8a5a7a"/><path d="M0 500h1200v6H0z" fill="#b07a9c"/>` +
  // 1 a heart that won't stop
  `<g transform="translate(150 500)"><path d="M-76 0l8-30H68L76 0z" fill="#6f7794"/><path d="M-68-30H68v-8H-68z" fill="#9aa3c4"/><circle cx="-38" cy="-14" r="7" fill="#ff7a9a" class="va-tw"/><circle cx="-14" cy="-14" r="7" fill="#ffd65c"/><path d="M14-20h38v11H14z" fill="#17142b"/><path d="M17-14h8l4-5 5 9 4-4h11" stroke="#8ff0ff" stroke-width="2" fill="none"/><path d="M-58-38v-108q0-92 58-92t58 92v108z" fill="#ffb0cf" opacity=".28"/><g transform="translate(0 -122)"><g class="va-beat"><path d="M0 44q-46-32-42-62 4-24 26-20 12 2 16 14 6-14 20-14 22 0 22 24 0 28-42 58z" fill="#e2355f"/><path d="M4-26q-2-22 12-30M-12-34q-6-14-16-16" stroke="#b02048" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M-28-14q0-12 10-12" stroke="#ff9ab4" stroke-width="6" fill="none" stroke-linecap="round"/></g></g><path d="M-50-138h-20M50-138h20" stroke="#9aa3c4" stroke-width="7"/><path d="M-50-138l10 8-4 8 12 4M50-138l-10 8 4 8-12 4" stroke="#8ff0ff" stroke-width="4" fill="none" stroke-linejoin="round" class="va-tw"/><path d="M-58-38v-108q0-92 58-92t58 92v108z" fill="none" stroke="#e6f0ff" stroke-width="4"/><path d="M-42-64v-80q0-40 18-60" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".6"/></g>` +
  // 2 an hourglass in a hurry
  `<g transform="translate(430 500)"><path d="M-74-16h148V0H-74zM-74-250h148v16H-74z" fill="#b98a3a"/><path d="M-74-250h148v5H-74zM-74-16h148v5H-74z" fill="#e6c576"/><path d="M-62-234V-16M62-234V-16" stroke="#8a6428" stroke-width="9"/><path d="M-46-234h92q0 72-38 100-5 5-5 9t5 9q38 28 38 100h-92q0-72 38-100 5-5 5-9t-5-9q-38-28-38-100z" fill="#cfe3ff" opacity=".3"/><path d="M-37-190h74q-10 36-34 54h-6q-24-18-34-54z" fill="#ffb03a"/><path d="M-42-16q4-44 42-44t42 44z" fill="#ffb03a"/><path d="M0-138v84" stroke="#ffb03a" stroke-width="5" stroke-dasharray="5 4" class="va-run"/><path d="M-46-234h92q0 72-38 100-5 5-5 9t5 9q38 28 38 100h-92q0-72 38-100 5-5 5-9t-5-9q-38-28-38-100z" fill="none" stroke="#e6f0ff" stroke-width="4"/><path d="M-33-220q2 34 18 56" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/><g stroke="#ffe45c" stroke-width="6" stroke-linecap="round"><path d="M-104-170h-22M-100-130h-32M-104-90h-22"/></g></g>` +
  // 3 a flask without a care in the world
  `<g transform="translate(706 500)"><path d="M-62 0l22-66h80L62 0M-58-66H58" stroke="#6f7794" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-16 0v-12h32V0z" fill="#9aa3c4"/><g transform="translate(0 -12)"><g class="va-fl"><path d="M0-44q17 22 0 44-17-22 0-44z" fill="#4f9dff"/><path d="M0-26q8 14 0 26-8-12 0-26z" fill="#d9efff"/></g></g><path d="M-17-234v62q-52 14-52 56 0 50 69 50t69-50q0-42-52-56v-62z" fill="#cfe3ff" opacity=".3"/><path d="M-66-128q-3 6-3 12 0 50 69 50t69-50q0-6-3-12-34 12-66 0t-66 0z" fill="#9a6cf0"/><g transform="translate(0 -78)">${hpBubbles(6, 29, 84, 34, 'rgba(255,255,255,.55)')}</g><path d="M-28-106q7 7 14 0M14-106q7 7 14 0M-12-92q12 11 24 0" stroke="#2a1458" stroke-width="4.500" fill="none" stroke-linecap="round"/><path d="M-17-234v62q-52 14-52 56 0 50 69 50t69-50q0-42-52-56v-62z" fill="none" stroke="#e6f0ff" stroke-width="4"/><path d="M-24-242h48v10h-48z" fill="#e6f0ff"/></g>` +
  // 4 three of a kind
  `<g transform="translate(968 500)">${hpTube(-84, '#ff7ab0')}${hpTube(-42, '#ffe45c', 1)}${hpTube(0, '#ffe45c', 1)}${hpTube(42, '#ffe45c', 1)}${hpTube(84, '#5aa8ff')}<path d="M-112-116h224v13h-224zM-112-14h224V0h-224z" fill="#b97b4c"/><path d="M-112-116h224v4h-224z" fill="#dba06c"/><path d="M-112-116h13V0h-13zM99-116h13V0H99z" fill="#8a5535"/></g>` +
  // coffee, do not drink
  `<g transform="translate(1140 500)"><path d="M-26 0v-48h48V0z" fill="#f4ead2"/><path d="M22-38q22 0 18 16t-18 10" stroke="#f4ead2" stroke-width="7" fill="none"/><path d="M-13-28a11 10 0 0 1 22 0q0 6-4 8v5H-9v-5q-4-2-4-8z" fill="#17142b"/><circle cx="-6" cy="-27" r="2.500" fill="#f4ead2"/><circle cx="3" cy="-27" r="2.500" fill="#f4ead2"/><path d="M-12-58q-7-10 2-18M6-58q-7-10 2-18" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6" class="va-tw"/></g>`;

// ---------- the second versions, less cute (her wish, 17 Dec 2026): light and shadow instead of faces ----------
const hpGlow = (id, col, o = 0.8) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${o}"/><stop offset=".45" stop-color="${col}" stop-opacity="${o * 0.3}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
const hpGrad = (id, a, b, c = a, v) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}"><stop offset="0" stop-color="${a}"/><stop offset=".42" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
// an arc of electricity: a wide glow with a thin core
const hpArc = (d, i = 0, w = 1) =>
  `<g class="va-arc" style="animation-delay:-${i * 0.9}s" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${d}" stroke="#7fb8ff" stroke-width="${13 * w}" opacity=".22"/><path d="${d}" stroke="#bfe4ff" stroke-width="${5 * w}" opacity=".6"/><path d="${d}" stroke="#fff" stroke-width="${2 * w}"/></g>`;
const hpCoil = x =>
  `<g transform="translate(${x} 0)"><circle cy="186" r="130" fill="url(#hc-blue)"/><path d="M-46 500l12-64h68l12 64z" fill="url(#hc-iron)"/>${[0, 1, 2, 3, 4].map(i => `<ellipse cy="${430 - i * 9}" rx="${58 - i * 7}" ry="9" fill="none" stroke="#b5703c" stroke-width="5"/>`).join('')}<path d="M-19 200h38v206h-38z" fill="url(#hc-cop)"/><g stroke="#4a2412" stroke-width="2" opacity=".8">${Array.from({ length: 25 }, (_, i) => `<path d="M-19 ${206 + i * 8}h38"/>`).join('')}</g><path d="M-9 176h18v26H-9z" fill="#3a4058"/><ellipse cy="182" rx="60" ry="20" fill="url(#hc-tor)"/><path d="M-50 174q50-18 100 0" stroke="#e9f3ff" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/></g>`;
const hpErl = (x, lit) =>
  `<g transform="translate(${x} 0)">${lit ? '<circle cy="-34" r="72" fill="url(#hc-mag)" class="va-gl"/>' : ''}<path d="M-9-92v34L-36-6q-2 6 5 6h62q7 0 5-6L9-58v-34z" fill="#9fb6d8" opacity=".22"/><path d="M-21-36-36-6q-2 6 5 6h62q7 0 5-6L21-36z" fill="${lit ? '#f04fb0' : '#3a3560'}"/>${lit ? '<path d="M-17-34h34l4 8h-42z" fill="#ffb5e2"/>' : ''}<path d="M-13-94h26v5h-26z" fill="#c8d8ee"/><path d="M-9-92v34L-36-6q-2 6 5 6h62q7 0 5-6L9-58v-34" fill="none" stroke="#c8d8ee" stroke-width="2.500" opacity=".8"/><path d="M-5-84v28L-24-18" stroke="#fff" stroke-width="3" opacity=".55" fill="none" stroke-linecap="round"/></g>`;
const hpGauge = (x, y, r, a) =>
  `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#171a28"/><circle r="${r}" fill="none" stroke="url(#hc-brass)" stroke-width="${r * 0.18}"/><circle r="${r * 0.8}" fill="#e9dfc2"/><path d="M${(r * 0.62 * Math.cos(-0.5)).toFixed(1)} ${(r * 0.62 * Math.sin(-0.5)).toFixed(1)}A${r * 0.62} ${r * 0.62} 0 0 1 ${(r * 0.62 * Math.cos(0.75)).toFixed(1)} ${(r * 0.62 * Math.sin(0.75)).toFixed(1)}" fill="none" stroke="#c0282c" stroke-width="${r * 0.16}"/>${Array.from({ length: 10 }, (_, i) => `<path d="M0 ${-r * 0.74}v${r * 0.16}" stroke="#2a2420" stroke-width="${r * 0.045}" transform="rotate(${-130 + i * 29})"/>`).join('')}<g transform="rotate(${a})"><path class="va-needle" d="M${-r * 0.05} ${r * 0.18}L0 ${-r * 0.66}L${r * 0.05} ${r * 0.18}z" fill="#1a1614"/></g><circle r="${r * 0.1}" fill="#1a1614"/><path d="M${-r * 0.5} ${-r * 0.42}A${r * 0.66} ${r * 0.66} 0 0 1 ${r * 0.2} ${-r * 0.62}" stroke="#fff" stroke-width="${r * 0.08}" fill="none" opacity=".6" stroke-linecap="round"/></g>`;
// a cellar at night, with a storm outside
const hpCellar = () =>
  `<defs>${hpGlow('hc-blue', '#6aa8ff', 0.55)}${hpGlow('hc-mag', '#ff4fb8', 0.75)}${hpGlow('hc-acid', '#c8f04a', 0.6)}${hpGlow('hc-cya', '#4fd8ff', 0.8)}${hpGrad('hc-iron', '#20243a', '#5a6284', '#171a2a')}${hpGrad('hc-cop', '#5a2c14', '#d98a4c', '#4a2210')}${hpGrad('hc-brass', '#7a5420', '#f0cf7c', '#6a4418')}${hpGrad('hc-tor', '#e4eefc', '#8494b8', '#262c44', 1)}${hpGrad('hc-sky', '#1c2450', '#4a5a9c', '#8a94c8', 1)}${hpGrad('hc-tank', '#5a7a1c', '#d9f46a', '#4a6a18')}<radialGradient id="hc-wal" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#39406a"/><stop offset=".55" stop-color="#1c2040"/><stop offset="1" stop-color="#090a18"/></radialGradient><radialGradient id="hc-vig" cx="50%" cy="45%" r="72%"><stop offset=".55" stop-color="#05060f" stop-opacity="0"/><stop offset="1" stop-color="#05060f" stop-opacity=".85"/></radialGradient></defs><path fill="url(#hc-wal)" d="M0 0h1200v620H0z"/>` +
  `<g stroke="#0c0e1e" stroke-width="4" fill="none" opacity=".75">${Array.from({ length: 9 }, (_, r) => `<path d="M0 ${r * 58 + 16}h1200"/>` + Array.from({ length: 11 }, (_, i) => `<path d="M${i * 118 + (r % 2 ? 60 : 0) + ((i * 37 + r * 23) % 26)} ${r * 58 + 16}v58"/>`).join('')).join('')}</g><g fill="#fff" opacity=".035">${vaMany(26, 91, r => `<rect x="${(r() * 1100).toFixed(0)}" y="${(Math.floor(r() * 8) * 58 + 20).toFixed(0)}" width="${(60 + r() * 60).toFixed(0)}" height="50" rx="6"/>`)}</g>` +
  // the window and the storm
  `<g transform="translate(605 250)"><path d="M-92 150V-60q0-120 92-120t92 120v210z" fill="#0b0d1c"/><path d="M-76 136V-58q0-104 76-104T76-58v194z" fill="url(#hc-sky)"/><g fill="#2a3468"><path d="M-76-60q20-34 56-22 24-34 60-12 22-6 36 12v60q-30 22-60 4-30 22-58 2-24 10-34-4z"/></g>${hpArc('M14-78-10-22l20 6-26 58 14 4-24 66', 2, 0.9)}<path d="M-76 136V96l30-22 24 14 30-26 34 24 34-14v64z" fill="#0b0d1c"/><path d="M-38-140v276M0-160v296M38-140v276M-76-30H76M-76 50H76" stroke="#0b0d1c" stroke-width="7"/></g>` +
  // chains, the switch on the wall
  `<g stroke="#2c3252" stroke-width="6" fill="none" stroke-dasharray="11 5"><path d="M402 0v120M828 0v96M1162 0v150"/></g><g transform="translate(1010 128)"><path d="M-62-74H62V74H-62z" fill="url(#hc-iron)"/><path d="M-62-74H62V74H-62z" fill="none" stroke="#0c0e1e" stroke-width="4"/><path d="M-34-46h18v16h-18zM16-46h18v16H16zM-34 34h18v16h-18zM16 34h18v16H16z" fill="url(#hc-brass)"/><path d="M-25 42-40-22M25 42 10-22" stroke="#d98a4c" stroke-width="9" stroke-linecap="round"/><path d="M-46-26h62" stroke="#1a1c2c" stroke-width="13" stroke-linecap="round"/><circle cx="44" cy="-4" r="7" fill="#ff4a3c" class="va-tw"/><path d="M0 74v60q0 30 30 30h70" stroke="#0c0e1e" stroke-width="7" fill="none"/></g>` +
  hpCoil(470) +
  hpCoil(740) +
  hpArc('M526 178l26-22 18 30 22-38 20 34 24-26 18 24 34-6') +
  hpArc('M522 190l34 20 14-18 30 30 18-26 32 22 30-28', 1, 0.8) +
  hpArc('M476 162l-22-44 18-12-30-52', 2, 0.7) +
  hpArc('M736 162l24-40-14-16 34-46', 3, 0.7) +
  // the bench
  `<path d="M0 500h1200v120H0z" fill="#12141f"/><path d="M0 494h1200v16H0z" fill="#4d5678"/><path d="M0 494h1200v4H0z" fill="#8f9cc4"/><g fill="#1c2034">${[0, 1, 2, 3].map(i => `<path d="M${14 + i * 298} 524h278v82H${14 + i * 298}z"/>`).join('')}</g>` +
  // 1 a boiler under pressure
  `<g transform="translate(150 0)"><path d="M-84 494V352q0-54 84-54t84 54v142z" fill="url(#hc-iron)"/><path d="M-84 372H84M-84 470H84" stroke="#0f1120" stroke-width="6"/><g fill="#7c86ac">${[-72, -44, -16, 12, 40, 68].map(x => `<circle cx="${x}" cy="362" r="3.500"/><circle cx="${x}" cy="480" r="3.500"/>`).join('')}</g><path d="M-58 300v-60q0-22-22-22h-80M46 300v-84" stroke="url(#hc-cop)" stroke-width="17" fill="none"/><path d="M46 300v-84" stroke="#b5703c" stroke-width="17"/><path d="M28 210h36v12H28z" fill="url(#hc-brass)"/><g fill="#cfd8f0" class="va-smoke" opacity=".35"><ellipse cx="54" cy="190" rx="20" ry="15"/><ellipse cx="76" cy="166" rx="28" ry="19"/><ellipse cx="60" cy="142" rx="22" ry="15"/></g>${hpGauge(0, 420, 46, 78)}${hpGauge(-58, 332, 17, -40)}${hpGauge(58, 332, 17, 20)}<circle cy="420" r="90" fill="url(#hc-mag)" opacity=".18"/></g>` +
  // 2 something drips, slowly
  `<g transform="translate(338 0)"><circle cy="392" r="110" fill="url(#hc-cya)" class="va-gl"/><path d="M-62 494h84v-9h-84zM-52 490V270" stroke="#59638a" stroke-width="7" fill="#59638a"/><path d="M-52 438h46" stroke="#59638a" stroke-width="6"/><path d="M-15 318v32q-38 12-38 48 0 40 46 40t46-40q0-36-38-48v-24q0-22 22-12l32 28" fill="#9fc6e8" fill-opacity=".2" stroke="#cfe6fb" stroke-width="3"/><path d="M-51 392q22-8 44 0t45-1q1 4 1 7 0 38-46 38t-46-38q0-3 2-6z" fill="#39c8f2"/><path d="M-51 392q22-8 44 0t45-1" stroke="#d4f6ff" stroke-width="4" fill="none"/><path d="M-38 380q4-12 16-18" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/><path d="M34 350 78 388" stroke="#cfe6fb" stroke-width="9" opacity=".45" stroke-linecap="round"/><circle cx="80" cy="402" r="4.500" fill="#7fe6ff" class="va-drop"/><path d="M56 444h46v44q0 6-6 6H62q-6 0-6-6z" fill="#9fc6e8" fill-opacity=".2" stroke="#cfe6fb" stroke-width="3"/><path d="M58 468h42v19q0 5-5 5H63q-5 0-5-5z" fill="#39c8f2"/><path d="M-14 494v-14h16v14z" fill="#2a3050"/><g transform="translate(-6 480)"><path d="M0 0q9-14 0-30-9 16 0 30z" fill="#5a9cff" class="va-fl"/></g></g>` +
  // 3 the thing in the tank
  `<g transform="translate(868 0)"><ellipse cy="360" rx="150" ry="180" fill="url(#hc-acid)" class="va-gl"/><path d="M-58 236H58v226H-58z" fill="url(#hc-tank)"/><path d="M-58 236H58v226H-58z" fill="#16200a" opacity=".28"/><g class="va-bob"><g stroke="#10180a" fill="none" stroke-linecap="round"><path d="M-14 348q-26 24-20 52t-12 38M-6 350q-12 30-2 56t-10 42M4 350q4 34-4 58t10 40M12 348q20 22 12 50t16 36" stroke-width="8"/><path d="M-18 344q-30 8-28 40M17 344q28 10 24 42" stroke-width="5"/></g><path d="M0 252q12 16 18 40 18 8 22 26-14-2-20 2 2 18-4 30-16 10-32 0-6-12-4-30-6-4-20-2 4-18 22-26 6-24 18-40z" fill="#10180a"/><ellipse cx="-7" cy="338" rx="5" ry="3.500" fill="#e6ff8a" transform="rotate(20 -7 338)"/><ellipse cx="8" cy="338" rx="5" ry="3.500" fill="#e6ff8a" transform="rotate(-20 8 338)"/><path d="M-6 276q6-8 12 0M-9 290q9-9 18 0M-10 304q10-9 20 0" stroke="#3a4a16" stroke-width="2.500" fill="none"/></g><g transform="translate(0 452)">${hpBubbles(9, 47, 96, 150, 'rgba(240,255,180,.55)')}</g><path d="M-44 244v210" stroke="#fff" stroke-width="7" opacity=".35" stroke-linecap="round"/><path d="M46 250v200" stroke="#fff" stroke-width="3" opacity=".3" stroke-linecap="round"/><path d="M-70 218H70v24H-70zM-74 460H74v34H-74z" fill="url(#hc-iron)"/><path d="M-44 206h88v14h-88z" fill="#2a3050"/><path d="M0 206v-34q0-20-22-20h-50" stroke="#3a4166" stroke-width="10" fill="none"/><circle cx="-50" cy="477" r="5" fill="#ff4a3c" class="va-tw"/><circle cx="-32" cy="477" r="5" fill="#c8f04a"/></g>` +
  // 4 three of the same
  `<g transform="translate(1062 0)"><path d="M-118 486h236v9h-236z" fill="#59638a"/><path d="M-92 380q-10-60 40-74M0 380v-82M92 380q10-60-40-74" stroke="#20243a" stroke-width="5" fill="none"/><g transform="translate(0 486)">${hpErl(-78, 1)}${hpErl(0, 1)}${hpErl(78, 1)}</g></g>` +
  `<path fill="url(#hc-vig)" d="M0 0h1200v500H0z"/>`;

// a planet nobody should have landed on
const hpStalk = (x, y, s, f) =>
  `<g transform="translate(${x} ${y}) scale(${s * (f || 1)} ${s})"><path d="M-7 0q-16-70 4-130 10-34 34-44" stroke="#1a0f34" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M-9-40q-30-6-44-28M0-84q-26-6-36-26" stroke="#1a0f34" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M18-196q34-34 78-16-26 8-34 26 22 2 36 18-46 22-76-2-16-12-4-26z" fill="#5a1648"/><path d="M28-188q24-16 62-18-26 10-34 24 22 4 34 14-36 8-58-6z" fill="#ff5a8c"/><g fill="#ffe9d8"><path d="M44-197l4 10 5-12zM58-204l3 11 6-12zM72-207l2 10 6-10zM46-172l5-9 4 11zM60-168l5-9 4 10zM74-167l4-8 4 8z"/></g><circle cx="44" cy="-182" r="40" fill="url(#hs-red)"/><circle cx="-54" cy="-70" r="8" fill="#5a1648"/><circle cx="-37" cy="-112" r="8" fill="#5a1648"/></g>`;
const hpLith = (x, h, w) =>
  `<g transform="translate(${x} 506)"><path d="M${-w} 0 ${-w * 0.8} ${-h + 14} -4 ${-h} ${w * 0.8} ${-h + 10} ${w} 0z" fill="url(#hs-lith)"/><path d="M${w * 0.25} ${-h + 5} ${w * 0.8} ${-h + 10} ${w} 0H${w * 0.36}z" fill="#0c0820" opacity=".6"/><circle cx="-5" cy="${-h * 0.56}" r="52" fill="url(#hs-cya)" class="va-gl"/><g transform="translate(-5 ${-h * 0.56})" fill="none" stroke="#b8fbff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M0-17 15 10h-30zM0 18v12M-8 24H8"/><circle cy="1" r="3"/></g></g>`;
const hpWorld = () =>
  `<defs>${hpGlow('hs-red', '#ff3c78', 0.5)}${hpGlow('hs-cya', '#4fe8ff', 0.6)}${hpGlow('hs-fire', '#ffa04a', 0.8)}${hpGrad('hs-hull', '#aab4cc', '#5c6684', '#1c2038', 1)}${hpGrad('hs-lith', '#4a3f74', '#2c2450', '#130e2c')}<linearGradient id="hs-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#080a22"/><stop offset=".34" stop-color="#241a56"/><stop offset=".56" stop-color="#6a2a78"/><stop offset=".72" stop-color="#d4608a"/><stop offset=".78" stop-color="#f3a8a0"/></linearGradient><radialGradient id="hs-pla" cx="30%" cy="28%" r="85%"><stop offset="0" stop-color="#f4c9b8"/><stop offset=".45" stop-color="#a85a8c"/><stop offset="1" stop-color="#1c1446"/></radialGradient><radialGradient id="hs-moo" cx="30%" cy="30%" r="80%"><stop offset="0" stop-color="#dff0ff"/><stop offset=".6" stop-color="#7a8fc4"/><stop offset="1" stop-color="#1c1f4e"/></radialGradient><linearGradient id="hs-gro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1a4c"/><stop offset="1" stop-color="#0c0820"/></linearGradient><linearGradient id="hs-lak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e88aa8"/><stop offset=".4" stop-color="#4a5cc0"/><stop offset="1" stop-color="#1a1c5c"/></linearGradient></defs><path fill="url(#hs-sky)" d="M0 0h1200v620H0z"/>${vaStars(120, 83, 1200, 270)}` +
  `<g transform="translate(884 158)"><g transform="rotate(-17)"><path d="M-232 0a232 40 0 0 1 464 0" fill="none" stroke="#c79ab8" stroke-width="13" opacity=".55"/></g><circle r="126" fill="url(#hs-pla)"/><g fill="none" stroke="#5a2a68" opacity=".35" stroke-width="10"><path d="M-112-42q110 34 228-14M-124 6q120 38 250-8M-110 58q100 30 214-10"/></g><g transform="rotate(-17)"><path d="M-232 0a232 40 0 0 0 464 0" fill="none" stroke="#f0c4c8" stroke-width="13" opacity=".8"/><path d="M-200 0a200 31 0 0 0 400 0" fill="none" stroke="#f0c4c8" stroke-width="4" opacity=".6"/></g></g><circle cx="560" cy="92" r="30" fill="url(#hs-moo)"/><circle cx="640" cy="178" r="13" fill="url(#hs-moo)"/>` +
  // ridges, one behind the other, with mist between them
  `<path d="M0 430 60 356l34 30 52-96 40 70 46-34 60 86 70-58 52 46 60-110 44 84 60-40 70 70 64-96 52 64 60-30 54 62 70-92 60 74 52-34 80 70v120H0z" fill="#8a3a78" opacity=".75"/><path d="M0 462l80-60 54 34 70-84 50 60 84-30 70 58 90-76 62 70 80-30 70 44 90-90 70 78 76-30 84 50 70-58 100 60v110H0z" fill="#4c2262"/><path d="M0 470h1200v34H0z" fill="#f3a8c0" opacity=".13"/><path d="M0 496q130-34 280-12t300-6 300 8 320-10v144H0z" fill="url(#hs-gro)"/>` +
  // 1 the ship that came down, its light still counting
  `<g transform="translate(160 486)"><ellipse cx="10" cy="10" rx="150" ry="18" fill="#080518" opacity=".7"/><circle cx="-60" cy="-20" r="80" fill="url(#hs-fire)" class="va-gl"/><g transform="rotate(-21)"><path d="M-128 6q20-44 98-52 14-44 62-40 40 4 44 42 50 10 58 44-60 34-138 32-84-2-124-26z" fill="url(#hs-hull)"/><path d="M-26-44q12-34 56-32 34 4 42 32-48-12-98 0z" fill="#16304a"/><path d="M-14-52q10-18 34-18" stroke="#9fe8ff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/><path d="M-128 6q60 22 130 22t132-28q-60 34-138 32-84-2-124-26z" fill="#0f1228" opacity=".7"/><g fill="#0f1228"><circle cx="-76" cy="-12" r="8"/><circle cx="-40" cy="-18" r="8"/><circle cx="96" cy="-16" r="8"/></g><path d="M-98-22l20 14-14 8 26 12M40-20l-10 18 18 6-6 22" stroke="#0f1228" stroke-width="5" fill="none"/><path d="M74-46l34-58M66-50l54-30" stroke="#5c6684" stroke-width="6" stroke-linecap="round"/><circle cx="108" cy="-104" r="7" fill="#ff3c3c" class="va-tw"/></g><g fill="#140c2c" class="va-smoke" opacity=".6"><ellipse cx="-86" cy="-62" rx="26" ry="18"/><ellipse cx="-104" cy="-96" rx="34" ry="22"/><ellipse cx="-92" cy="-134" rx="28" ry="19"/></g><path d="M-160 22q60-34 120-14l70 6 120-4v64h-310z" fill="#160e30"/></g>` +
  // 2 a still lake with things that glow
  `<g transform="translate(436 534)"><ellipse rx="128" ry="27" fill="url(#hs-lak)"/><ellipse rx="128" ry="27" fill="none" stroke="#100a28" stroke-width="5"/><path d="M-84-6h70M-30 8h94M24-10h44" stroke="#ffd4dc" stroke-width="3" opacity=".6" stroke-linecap="round"/>${[
    [-96, 4, 1],
    [-64, -10, 0.8],
    [98, 0, 1.15],
    [70, -14, 0.75]
  ]
    .map(
      ([x, y, s]) =>
        `<g transform="translate(${x} ${y}) scale(${s})"><circle cy="-64" r="42" fill="url(#hs-cya)" class="va-gl"/><path d="M0 6q-8-34 0-62" stroke="#1a0f34" stroke-width="5" fill="none"/><path d="M-19-56q0-25 19-25t19 25q-19 9-38 0z" fill="#2a86b0"/><path d="M-15-58q2-17 15-18" stroke="#b8fbff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-11-52v12M0-50v16M11-52v12" stroke="#7fe8ff" stroke-width="2.500" stroke-linecap="round"/></g>`
    )
    .join('')}</g>` +
  // 3 what eats here
  hpStalk(640, 512, 1.02) +
  hpStalk(768, 520, 0.86, -1) +
  hpStalk(704, 528, 0.6) +
  `<g transform="translate(700 524)" stroke="#d9cfc4" stroke-width="6" fill="none" stroke-linecap="round" opacity=".85"><path d="M-34 10q-6-26 12-34M-16 12q-4-24 12-32M2 12q-2-20 12-28M-44 12h66"/></g>` +
  // 4 three stones with the same sign
  `<ellipse cx="1004" cy="512" rx="170" ry="16" fill="#080518" opacity=".6"/>${hpLith(916, 168, 30)}${hpLith(1004, 206, 34)}${hpLith(1092, 176, 30)}` +
  `<path d="M0 566q160-26 330-8t330-4 300 6 240-12v72H0z" fill="#080518"/><g stroke="#2a1a4c" stroke-width="4" fill="none" stroke-linecap="round">${vaMany(30, 17, r => `<path d="M${(r() * 1200).toFixed(0)} ${(576 + r() * 26).toFixed(0)}q${(r() * 10 - 5).toFixed(0)}-16 ${(r() * 16 - 8).toFixed(0)}-24"/>`)}</g>`;

// the four places of a Verbs picture from left to right: Tempo, Casual, Survival, Match 3 (the order of HU_MODES)
const hpBorrow = (id, order, line) => ({
  line,
  world: () => VB_THEMES[id].world(),
  spots: () => order.map(i => VB_THEMES[id].spots[i])
});
const HP_WORLDS = {
  fantasy: hpBorrow('fantasy', [0, 1, 2, 3], 'A quest for words. Dragons included.'),
  haunted: hpBorrow('haunted', [3, 0, 1, 2], 'Some words are very hard to kill.'),
  alien: hpBorrow('alien', [0, 1, 2, 3], 'Learn their words. Blend in.'),
  alien2: {
    line: 'You crashed. Learn the language before dark.',
    world: () => vaSvg(1200, 620, hpWorld(), 'vbart'),
    spots: () => [
      [40, 340, 240, 264],
      [306, 420, 260, 184],
      [586, 280, 240, 324],
      [874, 270, 260, 334]
    ]
  },
  lab: {
    line: 'Mix words. See what happens.',
    world: () => vaSvg(1200, 620, hpLab(), 'vbart'),
    spots: () => [
      [50, 250, 200, 352],
      [330, 240, 200, 362],
      [606, 250, 200, 352],
      [848, 330, 240, 272]
    ]
  },
  lab2: {
    line: 'Do not touch anything that hums.',
    world: () => vaSvg(1200, 620, hpCellar(), 'vbart'),
    spots: () => [
      [50, 270, 200, 336],
      [262, 290, 180, 316],
      [768, 190, 200, 416],
      [972, 360, 190, 246]
    ]
  }
};
// the picture behind a game, 1400 x 820, kept faint by css/34-three.css
const HP_ROOMS = {
  fantasy: () => VB_THEMES.fantasy.room(),
  haunted: () => VB_THEMES.haunted.room(),
  alien: () => vaSvg(1400, 820, `<g transform="scale(1.325)">${hpWorld()}</g>`, 'vbart'),
  lab: () => vaSvg(1400, 820, `<g transform="scale(1.325)">${hpCellar()}</g>`, 'vbart')
};
