// games/verbs-art.js: the themes of Verbs (games/verbs.js), to try out: drawn start pages (the verbs are places in them) and rooms for a round.
//
// VB_THEMES: {id: {name, font, cols: [who, verb, ?, background], title, line, world(), spots, shut, room()}}. places: what
// the four verbs' places are called; safe, go: the theme's words for the safe place and Start. world() is a picture of 1200 x 620 for the start page; spots: where the four verbs are in it, [x, y, w, h] in its units; shut: places that are drawn as not
// open yet (only the look: nothing unlocks). room() is a picture of 1400 x 820 behind a round, cut to fit. Colours of the boxes: css/38-verbs-themes.css.

// the same scattered places every time (no Math.random, so a picture doesn't change when it is drawn again)
const vaRnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const vaMany = (n, seed, f) => {
  const r = vaRnd(seed);
  return Array.from({ length: n }, (_, i) => f(r, i)).join('');
};
const vaStars = (n, seed, w, h, col = '#fff') =>
  vaMany(n, seed, (r, i) => {
    const x = r() * w,
      y = r() * h,
      s = 0.7 + r() * 1.9;
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${s.toFixed(1)}" fill="${col}" opacity="${(0.35 + r() * 0.65).toFixed(2)}"${i % 7 === 0 ? ` class="va-tw" style="animation-delay:-${(r() * 4).toFixed(1)}s"` : ''}/>`;
  });
const vaSvg = (w, h, body, cls) =>
  `<svg class="${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`;

// ---------- time travel: the agency ----------
const vaClock = (x, y, r, h, m, rim = '#d9a441', face = '#f6ead0') =>
  `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${rim}"/><circle r="${r * 0.84}" fill="${face}"/>${Array.from({ length: 12 }, (_, i) => `<path d="M0 ${-r * 0.74}V${-r * (i % 3 ? 0.66 : 0.56)}" stroke="#2a2140" stroke-width="${r * (i % 3 ? 0.035 : 0.07)}" transform="rotate(${i * 30})"/>`).join('')}<path d="M0 ${r * 0.1}V${-r * 0.42}" stroke="#2a2140" stroke-width="${r * 0.09}" stroke-linecap="round" transform="rotate(${h})"/><path d="M0 ${r * 0.12}V${-r * 0.62}" stroke="#2a2140" stroke-width="${r * 0.06}" stroke-linecap="round" transform="rotate(${m})"/><circle r="${r * 0.08}" fill="#b3413a"/></g>`;
const vaRays = (x, y, r, n, col, a0 = 180, a1 = 360) =>
  Array.from({ length: n }, (_, i) => {
    const s = (a1 - a0) / (2 * n - 1),
      a = ((a0 + 2 * i * s) * Math.PI) / 180,
      b = ((a0 + (2 * i + 1) * s) * Math.PI) / 180;
    return `<path d="M${x} ${y}L${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}L${(x + r * Math.cos(b)).toFixed(1)} ${(y + r * Math.sin(b)).toFixed(1)}z" fill="${col}"/>`;
  }).join('');
// the posters, 170 x 220 each
const VA_POSTERS = [
  // New York, 1925
  `<path fill="#f2b45a" d="M0 0h170v220H0z"/>${vaRays(85, 150, 240, 9, '#f7cf86')}<circle cx="85" cy="128" r="30" fill="#fff3d0"/><g fill="#a34b3a"><path d="M0 130h22v-18h16v32h14V92h18v60h10V108h24v46h14V96h16v40h18v-20h18v104H0z"/></g><g fill="#3a2140"><path d="M0 168h26v-22h20v34h12v40H0zM112 220v-70h20v-16h18v30h20v56z"/><path d="M62 220V108l4-6V84l5-7V62l5-8V36l4-20 4 20v18l5 8v15l5 7v18l4 6v112z"/></g><g fill="#f7cf86">${[112, 128, 144, 160, 176, 192].map(y => `<path d="M70 ${y}h5v8h-5zM85 ${y}h5v8h-5z"/>`).join('')}<path d="M8 176h5v7H8zM20 190h5v7h-5zM34 184h5v7h-5zM120 164h5v7h-5zM134 178h5v7h-5zM152 184h5v7h-5zM122 196h5v7h-5z"/></g><g transform="translate(126 46)"><ellipse rx="33" ry="12" fill="#f6ead0"/><path d="M-33 0a33 12 0 0 1 66 0z" fill="#fff"/><path d="M26-9l13-6v30l-13-6z" fill="#a34b3a"/><rect x="-11" y="11" width="18" height="6" rx="2" fill="#3a2140"/></g>`,
  // Egypt
  `<path fill="#274b7a" d="M0 0h170v220H0z"/><path fill="#e88a4a" d="M0 92h170v60H0z"/><path fill="#f4b763" d="M0 116h170v40H0z"/><circle cx="118" cy="104" r="27" fill="#fbe3a0"/>${vaStars(16, 5, 170, 74, '#fbe3a0')}<path d="M-10 168 62 62l72 106z" fill="#d99a45"/><path d="M62 62l72 106H88z" fill="#a8662c"/><path d="M70 172l52-74 52 74z" fill="#c98a3a"/><path d="M122 98l52 74h-32z" fill="#8f5426"/><path d="M0 160q50-14 92 0t78-4v64H0z" fill="#f0c67e"/><path d="M0 182q44-12 90 2t80-6v42H0z" fill="#d9a058"/><g transform="translate(30 168)"><path d="M0 0q-3-24 4-46" stroke="#5a3a22" stroke-width="5" fill="none"/><path d="M4-46q-20-10-28 6 12-6 28-6zm0 0q-12-20-26-12 14 2 26 12zm0 0q16-18 28-6-14 0-28 6zm0 0q22-4 24 12-10-10-24-12z" fill="#2f6b4a"/></g><g fill="#5a3a22" transform="translate(110 190)"><path d="M0 0v-13q0-9 8-9 2-8 8-8t8 8q9 0 9 8l8-12q1-5 6-4l5 3-1 4-7-1-4 14q-2 7-9 7V0h-3v-11H11V0z"/></g>`,
  // the Vikings
  `<path fill="#1f3557" d="M0 0h170v220H0z"/><circle cx="124" cy="46" r="24" fill="#f6ead0"/><circle cx="133" cy="40" r="21" fill="#1f3557"/>${vaStars(22, 11, 170, 110, '#f6ead0')}<path d="M0 118l26-30 18 16 26-38 34 44 20-20 46 34v50H0z" fill="#34557f"/><path d="M60 80l10-14 13 17-8 5-7-5z" fill="#f6ead0"/><g><path d="M84 52v92" stroke="#5a3a22" stroke-width="5"/><path d="M46 62q38 12 76 0 8 30 0 60-38 12-76 0-8-30 0-60z" fill="#f6ead0"/><path d="M58 65q7 3 13 3 5 30 0 58-7-1-13-3 6-30 0-58zm26 4q7 0 13-1 5 30 0 58-7 1-13 1 5-30 0-58zm27-4q6-1 11-3 8 30 0 60-5 2-11 3 6-30 0-60z" fill="#b3413a"/><path d="M14 138q-6-20 4-30 8-4 10 4-6 0-6 8 0 10 8 18 54 18 108 0 8-8 8-18 0-8-6-8 2-8 10-4 10 10 4 30-10 36-30 36H44q-22 0-30-36z" fill="#7a4a2a"/>${[44, 64, 84, 104, 124].map((x, i) => `<circle cx="${x}" cy="152" r="9" fill="${i % 2 ? '#f2b45a' : '#b3413a'}"/><circle cx="${x}" cy="152" r="3" fill="#f6ead0"/>`).join('')}</g><path d="M0 172q14-10 28 0t28 0 28 0 28 0 28 0 30 0v48H0z" fill="#4f7fa8"/><path d="M0 190q14-10 28 0t28 0 28 0 28 0 28 0 30 0v30H0z" fill="#2c5680"/>`,
  // the year 3000
  `<path fill="#3a2468" d="M0 0h170v220H0z"/><path fill="#6b3a8a" d="M0 90h170v130H0z"/><path fill="#c8568e" d="M0 140h170v80H0z"/>${vaStars(26, 23, 170, 120)}<g transform="translate(36 44) rotate(-18)"><circle r="20" fill="#f2b45a"/><path d="M-20 0a20 20 0 0 0 40 0z" fill="#e08a4a"/><ellipse rx="34" ry="8" fill="none" stroke="#f6ead0" stroke-width="3"/></g><g fill="#24164a"><path d="M18 220V126q0-14 12-14t12 14v94zM58 220V92l10-30 10 30v128zM92 220v-92q16-18 32 0v92zM134 220V108q10-10 20 0v112z"/><path d="M50 108h36l-6 10H56zM86 142h46l-8 12H94zM126 122h36l-6 10h-24z"/><path d="M68 62V40M108 122v-18" stroke="#24164a" stroke-width="3"/></g><g fill="#8ff0ff"><path d="M24 132h4v6h-4zM32 144h4v6h-4zM24 158h4v6h-4zM65 98h6v6h-6zM65 128h6v6h-6zM65 146h6v6h-6zM100 162h4v6h-4zM110 174h4v6h-4zM100 186h4v6h-4zM141 140h5v6h-5zM141 158h5v6h-5z"/></g><g transform="translate(116 78)"><path d="M-24 4q4-10 16-10 4-8 14-8t13 8q9 1 10 10z" fill="#f6ead0"/><path d="M-5-6q4-6 10-6t9 6z" fill="#8ff0ff"/><path d="M-28 10h-16M-28 4h-10" stroke="#8ff0ff" stroke-width="2"/></g><path d="M0 200h170v20H0z" fill="#24164a"/>`
];
const vaPoster = (x, art, tilt) =>
  `<g transform="translate(${x} 178) rotate(${tilt} 85 0)"><path d="M6 8h170v278H6z" fill="#000" opacity=".35"/><path d="M0 0h170v278H0z" fill="#f6ead0"/><svg x="8" y="8" width="154" height="199" viewBox="0 0 170 220" preserveAspectRatio="xMidYMid slice">${art}</svg><circle cx="85" cy="5" r="6" fill="#b3413a"/><circle cx="83" cy="3" r="2" fill="#f6b9a8"/></g>`;
const vaRolled = x =>
  `<g transform="translate(${x} 178)"><path d="M6 8h170v278H6z" fill="#000" opacity=".3"/><path d="M0 0h170v278H0z" fill="#8d6a48"/><path d="M0 0h170v278H0z" fill="none" stroke="#6d4f34" stroke-width="3"/><path d="M85 0v278M0 139h170" stroke="#c9a06a" stroke-width="5"/><path d="M85 139q-34-34-34-12t34 12q34-34 34-12t-34 12z" fill="#c9a06a"/><circle cx="85" cy="5" r="6" fill="#b3413a"/></g>`;
const vaAgency = () =>
  `<defs><linearGradient id="va-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2450"/><stop offset="1" stop-color="#2b2350"/></linearGradient><radialGradient id="va-lamp"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".55"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></radialGradient></defs><path fill="url(#va-wall)" d="M0 0h1200v620H0z"/><g opacity=".5">${Array.from({ length: 13 }, (_, i) => `<path d="M${i * 100 - 50} 520V${i % 2 ? 60 : 0}" stroke="#39417e" stroke-width="2"/>`).join('')}</g><g fill="none" stroke="#d9a441" stroke-width="3" opacity=".75"><path d="M0 150h1200" opacity=".5"/></g>` +
  `<g transform="translate(760 78)"><circle r="150" fill="url(#va-lamp)"/></g>${vaClock(700, 78, 46, 130, 280)}${vaClock(830, 78, 46, 20, 60)}${vaClock(960, 78, 46, 250, 180)}${vaClock(1090, 78, 46, 310, 95)}` +
  `<ellipse cx="330" cy="330" rx="330" ry="230" fill="url(#va-lamp)" opacity=".6"/>${vaPoster(40, VA_POSTERS[0], -1.2)}${vaPoster(232, VA_POSTERS[1], 0.8)}${vaPoster(424, VA_POSTERS[2], -0.6)}${vaPoster(616, VA_POSTERS[3], 1.2)}${vaRolled(808)}${vaRolled(1000)}` +
  // the counter, with a bell, a suitcase and a globe
  `<path d="M0 536h1200v84H0z" fill="#5b3524"/><path d="M0 524h1200v22H0z" fill="#8a5535"/><path d="M0 524h1200v6H0z" fill="#b97b4c"/><g fill="none" stroke="#d9a441" stroke-width="3" opacity=".8">${Array.from({ length: 6 }, (_, i) => `<path d="M${24 + i * 200} 562h152v42H${24 + i * 200}z"/>`).join('')}</g>` +
  `<g transform="translate(1094 526)"><path d="M-34 0h68l-8-10h-52z" fill="#3a2140"/><path d="M0-10v-12" stroke="#d9a441" stroke-width="6"/><circle cy="-50" r="30" fill="#4f86b8"/><path d="M-22-68q10-8 18 0t-4 16-18-4zM2-60q14-6 20 6t-8 18-14-10zM-16-36q8-2 12 6t-6 6z" fill="#7fb069"/><path d="M-34-50a34 34 0 0 0 68 0" fill="none" stroke="#d9a441" stroke-width="5" transform="rotate(-24 0 -50)"/></g>` +
  `<g transform="translate(70 526)"><path d="M-36 0v-40q0-8 8-8h72q8 0 8 8V0z" fill="#b3413a"/><path d="M-6-48v-8q0-6 6-6h16q6 0 6 6v8" fill="none" stroke="#5a2420" stroke-width="5"/><path d="M-22-48V0M38-48V0" stroke="#f2b45a" stroke-width="6"/><circle cx="8" cy="-24" r="11" fill="#f6ead0"/><path d="M8-32v8l5 4" stroke="#2a2140" stroke-width="2.500" fill="none"/></g>` +
  `<g transform="translate(590 526)"><path d="M-26 0h52v-5h-52z" fill="#3a2140"/><path d="M-21-5a21 20 0 0 1 42 0z" fill="#f2c45a"/><path d="M-14-12a14 10 0 0 1 10-8" stroke="#fff3d0" stroke-width="3" fill="none" stroke-linecap="round"/><circle cy="-28" r="4" fill="#d9a441"/></g>`;
const vaGear = (x, y, r, n, col, hole, cls) =>
  `<g transform="translate(${x} ${y})"><g class="${cls}"><path d="${Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 360,
      p = (d, R) =>
        `${(R * Math.cos((d * Math.PI) / 180)).toFixed(1)} ${(R * Math.sin((d * Math.PI) / 180)).toFixed(1)}`,
      s = 360 / n;
    return `${i ? 'L' : 'M'}${p(a, r)}L${p(a + s * 0.12, r * 1.14)}L${p(a + s * 0.42, r * 1.14)}L${p(a + s * 0.54, r)}`;
  }).join(
    ''
  )}z" fill="${col}"/><circle r="${r * 0.72}" fill="none" stroke="${hole}" stroke-width="${r * 0.08}"/>${[0, 60, 120].map(a => `<path d="M${-r * 0.7} 0H${r * 0.7}" stroke="${hole}" stroke-width="${r * 0.1}" transform="rotate(${a})"/>`).join('')}<circle r="${r * 0.22}" fill="${hole}"/></g></g>`;
const vaMachine = () =>
  `<defs><radialGradient id="va-tun" cx="32%" cy="56%" r="80%"><stop offset="0" stop-color="#3d5aa8"/><stop offset=".35" stop-color="#25306e"/><stop offset="1" stop-color="#0f1330"/></radialGradient></defs><path fill="url(#va-tun)" d="M0 0h1400v820H0z"/>${vaStars(90, 77, 1400, 820, '#ffe9b8')}` +
  `<g fill="none" stroke="#7f9be0" opacity=".3">${[80, 150, 240, 350, 480, 640].map((r, i) => `<ellipse cx="450" cy="460" rx="${r * 1.25}" ry="${r}" stroke-width="${2 + i}" stroke-dasharray="${18 + i * 14} ${10 + i * 6}" transform="rotate(${i * 17} 450 460)"/>`).join('')}</g>` +
  `<g transform="translate(450 470)"><circle r="262" fill="#d9a441"/><circle r="242" fill="#8a5f22"/><circle r="232" fill="#f3e3bd"/><circle r="150" fill="none" stroke="#c9a05a" stroke-width="3"/>${['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].map((t, i) => `<text y="-178" text-anchor="middle" transform="rotate(${i * 30})" font-family="Georgia,serif" font-weight="700" font-size="42" fill="#2a2140">${t}</text>`).join('')}<g class="va-min"><path d="M-7 30 0-214 7 30z" fill="#2a2140"/></g><g class="va-hour"><path d="M-10 26 0-140 10 26z" fill="#2a2140"/></g><circle r="17" fill="#b3413a"/></g>` +
  vaGear(96, 706, 122, 14, '#a9772c', '#6b4716', 'va-spin') +
  vaGear(270, 806, 78, 10, '#d9a441', '#8a5f22', 'va-back') +
  vaGear(826, 786, 104, 12, '#a9772c', '#6b4716', 'va-back') +
  vaGear(1370, 60, 130, 14, '#8a5f22', '#573a12', 'va-spin') +
  vaGear(30, 40, 92, 12, '#8a5f22', '#573a12', 'va-back') +
  `<g fill="none" stroke="#a9772c" stroke-width="20" stroke-linecap="round"><path d="M880 840V700q0-40 40-40h480"/><path d="M1180 -20v60q0 30 30 30" /></g><g fill="#d9a441"><path d="M868 730h24v18h-24zM940 648h18v24h-18z"/></g>`;

// ---------- fantasy: the map, and the inn ----------
const vaPine = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0h6v10h-6z" fill="#6b4a2a"/><path d="M0-40 15-14H8L18 2h-36L-8-14h-7z" fill="#5f7a44"/><path d="M0-40 15-14H8L18 2H2z" fill="#48613a"/></g>`;
const vaHill = (x, y, s, snow) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-60 0-14-72-4-60 8-84 60 0z" fill="#b79a6c"/><path d="M8-84 60 0H14l6-30-14-14z" fill="#8f7248"/>${snow ? '<path d="M8-84-6-58l8-4 4 10 8-8 8 8z" fill="#fbf3dc"/>' : ''}<path d="M-60 0-14-72-4-60 8-84 60 0z" fill="none" stroke="#5c4424" stroke-width="3" stroke-linejoin="round"/></g>`;
const vaHouse = (x, y, s, roof) =>
  `<g transform="translate(${x} ${y}) scale(${s})" stroke="#4a3320" stroke-width="2.500" stroke-linejoin="round"><path d="M-18 0v-22h36V0z" fill="#f3e2b8"/><path d="M-24-20 0-44l24 24z" fill="${roof}"/><path d="M-5 0v-13H6V0z" fill="#6b4a2a"/><path d="M10-36v-12h7v18" fill="#b79a6c"/></g>`;
const vaFog = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})" fill="#f2e4c2"><path d="M-90 20q-26-2-24-24t28-20q6-34 42-30 22-28 56-10 36-10 40 24 32 2 28 32-4 26-34 26-22 18-50 6-28 14-50 0-24 8-36-4z"/><path d="M-70 8q14-14 30-2m10-26q16-14 30 0m6 26q18-12 34 2" fill="none" stroke="#c4a873" stroke-width="4" stroke-linecap="round"/></g>`;
const VA_INK = '#4a3320';
const vaMap = () =>
  `<defs><radialGradient id="va-par"><stop offset="0" stop-color="#f1dfb2"/><stop offset=".75" stop-color="#e6cd96"/><stop offset="1" stop-color="#c9a766"/></radialGradient><radialGradient id="va-cnd"><stop offset="0" stop-color="#ffca6a" stop-opacity=".6"/><stop offset="1" stop-color="#ffca6a" stop-opacity="0"/></radialGradient></defs><path fill="#2c1c14" d="M0 0h1200v620H0z"/>${[0, 124, 248, 372, 496].map((y, i) => `<path d="M0 ${y}h1200v122H0z" fill="${i % 2 ? '#35221a' : '#3a261c'}"/><path d="M${80 + i * 210} ${y + 30}q160 ${i % 2 ? 22 : -14} 330 4M${(i * 370) % 900} ${y + 84}q200-16 400 6" stroke="#24160f" stroke-width="3" fill="none"/>`).join('')}` +
  `<path d="M38 40q60-14 130-6t140-4 170 4 180-8 170 8 160-6 170 10q10 60 2 120t8 130-6 130 4 152q-70 14-150 6t-170 6-170-6-180 8-170-6-150 6-130-4q-12-70-2-140t-6-130 6-140-6-130z" fill="#000" opacity=".4" transform="translate(8 12)"/><path d="M38 40q60-14 130-6t140-4 170 4 180-8 170 8 160-6 170 10q10 60 2 120t8 130-6 130 4 152q-70 14-150 6t-170 6-170-6-180 8-170-6-150 6-130-4q-12-70-2-140t-6-130 6-140-6-130z" fill="url(#va-par)"/>` +
  // the sea, with something in it
  `<path d="M1160 250q-60 10-76 60t-70 70-60 80-96 60-40 76q110 8 190 0t152 4q2-60-2-150t6-130-4-70z" fill="#8fb0b0"/><path d="M1160 250q-60 10-76 60t-70 70-60 80-96 60-40 76" fill="none" stroke="${VA_INK}" stroke-width="3"/><g fill="none" stroke="#5f8587" stroke-width="3" stroke-linecap="round"><path d="M1080 380q10-8 20 0t20 0M980 520q10-8 20 0t20 0M900 566q10-8 20 0t20 0M1110 560q10-8 20 0t20 0"/></g><g fill="#6c8f5a" stroke="${VA_INK}" stroke-width="3" stroke-linejoin="round"><path d="M1030 474q0-26 22-26t22 26zM1078 474q0-18 16-18t16 18z"/><path d="M1014 474q-2-42-22-44-18 0-20 14 8 6 18 2 8 4 8 28z"/><circle cx="986" cy="438" r="2" fill="${VA_INK}"/></g>` +
  // land
  vaHill(520, 196, 1, 1) +
  vaHill(600, 214, 0.8) +
  vaHill(690, 190, 1.05, 1) +
  vaHill(440, 222, 0.6) +
  [
    [330, 250],
    [356, 266],
    [382, 248],
    [350, 290],
    [308, 280],
    [402, 280]
  ]
    .map(([x, y]) => vaPine(x, y, 0.95))
    .join('') +
  [
    [560, 500],
    [588, 520],
    [530, 524],
    [612, 494],
    [500, 506]
  ]
    .map(([x, y]) => vaPine(x, y, 0.8))
    .join('') +
  `<path d="M618 214q-10 60 30 96t20 90 60 70 130 40" fill="none" stroke="#8fb0b0" stroke-width="11" stroke-linecap="round"/><path d="M190 452q80 40 150-20t120-66 110 50 120-20 60-110 140-50" fill="none" stroke="#a3402c" stroke-width="6" stroke-dasharray="4 15" stroke-linecap="round"/>` +
  // 1 the village, 2 the ruin, 3 the wizard's tower, 4 the dragon's mountain
  vaHouse(150, 428, 1.15, '#a3402c') +
  vaHouse(206, 416, 1, '#b5752f') +
  vaHouse(244, 440, 1.1, '#a3402c') +
  vaHouse(182, 460, 1.2, '#7c5a35') +
  `<g transform="translate(454 384)" fill="#b9ab8c" stroke="${VA_INK}" stroke-width="3" stroke-linejoin="round"><path d="M-62 0v-54l8 6 6-10 8 8 8-10 6 10V0z"/><path d="M26 0v-72l8-6 8 10 8-12 10 8V0z"/><path d="M-26 0v-30q22-34 52 0V0H10v-16q-10-16-22 0V0z"/><path d="M-52-22h12M-48-34h10M34-28h16M36-46h12" stroke-width="2"/><path d="M-60 0q4-20 14-20M50 0q0-16 12-26" stroke="#5f7a44" stroke-width="5" fill="none"/></g>` +
  `<g transform="translate(716 420)" stroke="${VA_INK}" stroke-width="3" stroke-linejoin="round"><path d="M-40 4q40-20 84 0z" fill="#8fa05e"/><path d="M-20 0l5-92h32l5 92z" fill="#cfc2a3"/><path d="M-26-92h54l-27-58z" fill="#4a5fa0"/><path d="M20-60h24v22H22z" fill="#cfc2a3"/><path d="M18-60h30L33-82z" fill="#4a5fa0"/><path d="M-6-70a7 7 0 0 1 14 0v10H-6zM-4 0v-18a6 6 0 0 1 12 0V0z" fill="#f6c24a"/><path d="M1-150v-10" /><path d="M1-174l4 8 8 1-6 6 2 8-8-4-8 4 2-8-6-6 8-1z" fill="#f6c24a"/></g>` +
  `<g transform="translate(936 262)" stroke-linejoin="round"><path d="M-110 20-50-76l16 16L2-118 44-58l14-12 54 90z" fill="#8a6a55" stroke="${VA_INK}" stroke-width="3"/><path d="M2-118 44-58l14-12 54 90H30l8-44-20-30z" fill="#6b4d40"/><path d="M-26 20q-2-44 28-44t28 44z" fill="#24160f"/><g fill="#b03a2c" stroke="${VA_INK}" stroke-width="3"><path d="M34 14q-24 14-50-2-10-14 2-24-14-6-12-22l12 6 6-8 12 8q12 6 8 20 8 8 24 6z"/><path d="M-4-22q22-40 60-36-16 8-12 20-14-4-16 8-12-2-14 10z" fill="#d05a3c"/></g><circle cx="-12" cy="-26" r="2.500" fill="#f6c24a"/><g class="va-fl"><path d="M-32-20q-26-2-44 12 14 0 18-2-4 6-12 12 26 0 38-16z" fill="#f6a93a"/><path d="M-34-17q-16 0-26 8 12 0 26-4z" fill="#fff0b0"/></g></g>` +
  vaFog(1074, 168, 0.72) +
  vaFog(846, 486, 0.8) +
  // the rose of the winds
  `<g transform="translate(386 532)" stroke="${VA_INK}" stroke-width="2.500" stroke-linejoin="round"><circle r="30" fill="none"/><path d="M0-44 8-8 0 0-8-8zM0 44 8 8 0 0-8 8zM-44 0l36-8 8 8-8 8zM44 0 8-8 0 0l8 8z" fill="#f1dfb2"/><path d="M0-44V0l-8-8zM0 44V0l8 8zM-44 0H0l-8 8zM44 0H0l8-8z" fill="#a3402c"/></g>` +
  // on the table: a die and a candle
  `<g transform="translate(1136 566)"><path d="M0-50 42-25v46L0 46l-42-25v-46z" fill="#5a2a86"/><path d="M0-50 24 14h-48z" fill="#8a52c0"/><path d="M0-50 42-25 24 14zM0-50-42-25l18 39z" fill="#7440a8"/><path d="M-24 14h48L0 46z" fill="#6a389c"/><path d="M42-25 42 21 24 14zM-42-25v46l18-7z" fill="#4c2274"/><text y="6" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="24" fill="#f6e6c0">20</text></g><circle cx="34" cy="560" r="190" fill="url(#va-cnd)" class="va-gl"/><g transform="translate(34 592)"><ellipse cy="10" rx="36" ry="10" fill="#b98a3a"/><path d="M-15 8v-46h30V8z" fill="#f4ead2"/><path d="M-15-38q4 14 8 0 4 22 8 2 4 10 14-2" fill="#fffaf0"/><path d="M0-38v-8" stroke="#2c1c14" stroke-width="3"/><g class="va-fl" style="transform-origin:0 -46px"><path d="M0-82q16 20 0 36-16-16 0-36z" fill="#f6a93a"/><path d="M0-68q8 12 0 21-8-9 0-21z" fill="#fff0b0"/></g></g>`;
const vaTorch = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><circle r="210" cy="-40" fill="url(#va-tor)" class="va-gl"/><path d="M-9 70 -14 0h28L9 70z" fill="#5a3a22"/><path d="M-20-6h40v14h-40z" fill="#4a4a52"/><path d="M-6 40h12v30h30v10H-6z" fill="#3a3a42"/><g class="va-fl" style="transform-origin:0 -6px"><path d="M0-84q34 40 20 66-8 14-20 14t-20-14Q-30-36-8-56q2 12 8 14 8-20 0-42z" fill="#e8622c"/><path d="M0-58q18 26 10 42-4 8-10 8t-10-8q-6-14 4-22 0 8 6 8 4-14 0-28z" fill="#f9b53c"/><path d="M0-32q9 12 4 20-2 4-4 4t-5-4q-3-8 5-20z" fill="#fff2b4"/></g></g>`;
const vaInn = () =>
  `<defs><radialGradient id="va-tor"><stop offset="0" stop-color="#ffb04a" stop-opacity=".5"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient><linearGradient id="va-sto" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2622"/><stop offset="1" stop-color="#453a31"/></linearGradient></defs><path fill="url(#va-sto)" d="M0 0h1400v820H0z"/><g stroke="#1c1814" stroke-width="5" fill="#4b4036">${vaMany(
    98,
    31,
    (r, i) => {
      const row = Math.floor(i / 14),
        x = (i % 14) * 106 - (row % 2 ? 53 : 0),
        g = r();
      return `<rect x="${x}" y="${row * 92}" width="104" height="90" rx="12" fill="${g < 0.3 ? '#50453a' : g < 0.7 ? '#463b32' : '#3d342c'}"/>`;
    }
  )}</g>` +
  // a window on the mountains
  `<g transform="translate(430 250)"><path d="M-120 190V20q0-130 120-130T120 20v170z" fill="#1c1814"/><path d="M-100 178V22q0-112 100-112T100 22v156z" fill="#3a5a94"/><circle cx="40" cy="-26" r="26" fill="#f6ead0"/><path d="M-100 120l50-72 30 34 44-66 76 100v62h-200z" fill="#16233f"/><path d="M24 16l-14 22 12-4 6 8 10-6z" fill="#dfe6f4"/><path d="M0-92v270M-100 60h200" stroke="#1c1814" stroke-width="12"/></g>` +
  vaTorch(190, 250) +
  vaTorch(680, 250) +
  vaTorch(1330, 260, 0.9) +
  // shield and swords
  `<g transform="translate(190 470)"><g stroke="#c9cdd6" stroke-width="12" stroke-linecap="round"><path d="M-90-90 70 80M90-90-70 80"/></g><g stroke="#b98a3a" stroke-width="12" stroke-linecap="round"><path d="M40 78l40-38M-40 78l-40-38M76 86l14 14M-76 86l-14 14"/></g><path d="M-56-66q56 18 112 0 10 110-56 150-66-40-56-150z" fill="#b98a3a"/><path d="M-44-52q44 12 88 0 6 90-44 122-50-32-44-122z" fill="#7a2c24"/><path d="M0-46v116M-44-4h88" stroke="#e6c576" stroke-width="10"/></g>` +
  // the floor, a chest and a small dragon asleep on its gold
  `<path d="M0 700h1400v120H0z" fill="#33231a"/>${[0, 1, 2].map(i => `<path d="M0 ${700 + i * 42}h1400" stroke="#1f140e" stroke-width="5"/>`).join('')}<g transform="translate(470 706)"><path d="M-190 24q30-46 90-44 40-40 110-30 60-14 100 22 60 4 74 52z" fill="#e0a52e"/><g fill="#f6cf5e">${vaMany(34, 9, r => `<ellipse cx="${(-160 + r() * 320).toFixed(0)}" cy="${(-18 + r() * 34).toFixed(0)}" rx="11" ry="6"/>`)}</g><g class="va-br"><path d="M-110-18q-12-60 50-76 70-24 120 10 46 30 34 66-16 22-60 20H-70q-30 0-40-20z" fill="#5b8a6a"/><path d="M-20-86q10-60 66-62-14 16-4 32-16-2-14 18-16-2-14 18z" fill="#3f6a52"/><path d="M-60-24q60 16 130 0-10 18-60 18t-70-18z" fill="#d9cf9a"/><path d="M-96 2q-60 8-74-16-8-22 14-30 26-10 54 8 22 14 6 38z" fill="#5b8a6a"/><path d="M-132-44l-4-18 14 14zM-110-42l4-18 8 18z" fill="#e8dcae"/><path d="M-140-20q8 6 16 0M-114-18q8 6 16 0" stroke="#24160f" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M92 0q60 14 92-18-4-10 10-16 6 14 4 24-30 40-106 26z" fill="#5b8a6a"/></g><g class="va-zz" fill="#f6ead0" font-family="Georgia,serif" font-weight="700"><text x="-190" y="-60" font-size="30">z</text><text x="-212" y="-92" font-size="40">z</text></g></g><g transform="translate(760 760)"><path d="M-80 30v-60h160v60z" fill="#7c4a2a"/><path d="M-80-30q0-50 80-50t80 50z" fill="#95592f"/><path d="M-80-30h160M-50-72V30M50-72V30" stroke="#b98a3a" stroke-width="9"/><path d="M-13-40h26v26h-26z" fill="#e6c576"/></g>` +
  `<path d="M0 0h1400v34H0z" fill="#33231a"/><path d="M0 34h1400v8H0z" fill="#1f140e"/>`;

// ---------- the haunted house ----------
const vaBat = (x, y, s, d = 0) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path class="va-bob" style="animation-delay:-${d}s" d="M0 4q-6-10-12-6l-2-8-5 7q-18-12-38 2 14-2 18 8 10-6 16 4 10-6 23 12 13-18 23-12 6-10 16-4 4-10 18-8-20-14-38-2l-5-7-2 8q-6-4-12 6z" fill="#0d0b1e"/></g>`;
const vaGhost = (x, y, s, mood = 'o', cls = 'va-bob') =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><path d="M-34 44V-6q0-38 34-38T34-6v50q-8 10-15 0-8-10-19 0-8 10-17 0-8-10-17 0z" fill="#eef2ff"/><path d="M20-32q14 10 14 26v50q-8 10-15 0 6-30 1-76z" fill="#c9d2f0"/><ellipse cx="-11" cy="-10" rx="5" ry="7" fill="#17142b"/><ellipse cx="12" cy="-10" rx="5" ry="7" fill="#17142b"/>${mood === 'o' ? '<ellipse cx="1" cy="10" rx="6" ry="8" fill="#17142b"/>' : '<path d="M-9 8q10 10 20 0" stroke="#17142b" stroke-width="4" fill="none" stroke-linecap="round"/>'}<path d="M-34 8q-16 0-16-14M34 8q16 0 16-14" stroke="#eef2ff" stroke-width="11" stroke-linecap="round" fill="none"/></g></g>`;
const vaCandle = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 0v-26H5V0z" fill="#f4ead2"/><g class="va-fl" style="transform-origin:0 -28px"><path d="M0-48q9 12 0 20-9-8 0-20z" fill="#f9b53c"/><path d="M0-40q4 7 0 11-4-4 0-11z" fill="#fff6cc"/></g></g>`;
// the windows, 150 x 150: who lives there
const VA_ROOMS = [
  // a ghost who is bored
  `<path d="M0 0h150v150H0z" fill="#f2b84b"/><path d="M0 0h150v150H0z" fill="#d88a2c" opacity=".35"/><path d="M12 24h40v50H12z" fill="#7a4a22"/><path d="M18 30h28v38H18z" fill="#3a2a4e"/><circle cx="32" cy="46" r="8" fill="#e8c9a0"/><path d="M22 68q10-16 20 0z" fill="#8a3a3a"/><path d="M0 128h150v22H0z" fill="#7a4a22"/>${vaGhost(92, 88, 1.05, 'o')}`,
  // a cat that has seen everything
  `<path d="M0 0h150v150H0z" fill="#e79a3c"/><path d="M0 0h150v150H0z" fill="#8a3a4a" opacity=".3"/><path d="M0 120h150v30H0z" fill="#5a2c3a"/><path d="M100 24h36v96h-36z" fill="#5a2c3a"/><path d="M104 30h28v10h-28zM104 46h28v10h-28zM104 62h28v10h-28zM104 78h28v10h-28z" fill="#c9664a"/><path d="M26 122q-8-44 14-58l-6-22 18 12q8-4 18 0l18-12-5 24q22 18 12 56z" fill="#17142b"/><path d="M92 118q22 4 20-24-2-12 8-12" stroke="#17142b" stroke-width="9" fill="none" stroke-linecap="round" class="va-tail"/><g class="va-blink"><ellipse cx="52" cy="70" rx="6" ry="7" fill="#ffe45c"/><ellipse cx="74" cy="70" rx="6" ry="7" fill="#ffe45c"/><path d="M52 64v12M74 64v12" stroke="#17142b" stroke-width="3"/></g>`,
  // a skeleton with a cup of tea
  `<path d="M0 0h150v150H0z" fill="#f5c463"/><path d="M0 0h150v150H0z" fill="#c9762c" opacity=".3"/><path d="M20 150V70q0-34 55-34t55 34v80z" fill="#7a2c3e"/><g fill="#f4f0e2"><path d="M50 66q0-28 26-28t26 28q0 12-8 16v10H58V82q-8-4-8-16z"/><path d="M70 92h12v40H70z"/><path d="M52 104h48v7H52zM56 118h40v7H56z"/></g><circle cx="66" cy="66" r="7" fill="#17142b"/><circle cx="87" cy="66" r="7" fill="#17142b"/><path d="M76 74l-4 7h8zM64 86v6M71 86v6M78 86v6M85 86v6" stroke="#17142b" stroke-width="2.500" fill="#17142b"/><path d="M98 108l22 12" stroke="#f4f0e2" stroke-width="7" stroke-linecap="round"/><path d="M108 104h28q0 22-14 22t-14-22z" fill="#eaf0ff"/><path d="M136 108q10 0 8 8t-12 4" stroke="#eaf0ff" stroke-width="4" fill="none"/><path d="M116 98q-4-8 2-14M126 98q-4-8 2-14" stroke="#fff" stroke-width="3" fill="none" opacity=".7" class="va-tw"/>`,
  // a party of candles and one spider
  `<path d="M0 0h150v150H0z" fill="#eda544"/><path d="M0 0h150v150H0z" fill="#5a2c5a" opacity=".3"/><path d="M0 0q26 30 60 34M0 0q34 10 60 34M0 0q10 30 10 60M30 12q-10 8-20 22M46 24Q26 34 10 48" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/><path d="M104 0v34" stroke="#17142b" stroke-width="2"/><g class="va-bob"><circle cx="104" cy="44" r="12" fill="#17142b"/><path d="M94 38l-12-8M92 44H78M94 50l-12 8M114 38l12-8M116 44h14M114 50l12 8" stroke="#17142b" stroke-width="3" stroke-linecap="round"/><circle cx="100" cy="44" r="2.500" fill="#ffe45c"/><circle cx="108" cy="44" r="2.500" fill="#ffe45c"/></g><path d="M74 140V98M38 98q0 20 36 20t36-20" stroke="#3a2a1e" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M50 140h48v10H50z" fill="#3a2a1e"/>${vaCandle(38, 96, 1.15)}${vaCandle(74, 96, 1.3)}${vaCandle(110, 96, 1.15)}`
];
const vaWindow = (x, y, art) =>
  `<g transform="translate(${x} ${y})"><path d="M-12-6h144v140H-12z" fill="#0d0b1e"/><svg x="0" y="4" width="120" height="120" viewBox="0 0 150 150">${art}</svg><path d="M0 4h120v120H0zM60 4v36M0 40h120" fill="none" stroke="#2a2246" stroke-width="6"/><path d="M-18 128h156v12H-18z" fill="#4a3f70"/><path d="M-10-14h140l-10-12H0z" fill="#4a3f70"/></g>`;
const vaBoards = (x, y) =>
  `<g transform="translate(${x} ${y})"><path d="M-12-6h144v140H-12z" fill="#0d0b1e"/><path d="M0 4h120v120H0z" fill="#15112c"/><g fill="#6b5a52" stroke="#2a2246" stroke-width="3"><path d="M-10 20l138 12v22L-10 42zM-8 74l138-16v22L-8 96zM-6 98l134 8v20L-6 118z"/></g><g fill="#2a2246"><circle cx="2" cy="32" r="3"/><circle cx="118" cy="42" r="3"/><circle cx="4" cy="84" r="3"/><circle cx="118" cy="70" r="3"/></g><path d="M-18 128h156v12H-18z" fill="#3a3158"/><path d="M-10-14h140l-10-12H0z" fill="#3a3158"/></g>`;
const vaGrave = (x, y, s, t) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 0v-56q0-34 34-34t34 34V0z" fill="#5d6088"/><path d="M22-78q12 8 12 22V0H20z" fill="#474a70"/><text y="-44" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="15" fill="#23213e">R.I.P.</text><text y="-26" text-anchor="middle" font-family="Georgia,serif" font-size="12" fill="#23213e">${t}</text></g>`;
const vaManor = () =>
  `<defs><linearGradient id="va-nig" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12122e"/><stop offset=".6" stop-color="#2a2a5e"/><stop offset="1" stop-color="#4c4a86"/></linearGradient><radialGradient id="va-moo"><stop offset=".3" stop-color="#fff3c4" stop-opacity=".55"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient></defs><path fill="url(#va-nig)" d="M0 0h1200v620H0z"/>${vaStars(70, 41, 1200, 380)}<circle cx="1068" cy="120" r="190" fill="url(#va-moo)"/><circle cx="1068" cy="120" r="78" fill="#fdf0c0"/><g fill="#e6d596"><circle cx="1044" cy="98" r="13"/><circle cx="1092" cy="142" r="18"/><circle cx="1090" cy="88" r="7"/><circle cx="1040" cy="144" r="8"/></g><path d="M0 470q160-90 320-40t330-30 330 10 220-40v250H0z" fill="#1c1a40"/>` +
  // the tree
  `<g fill="none" stroke="#0d0b1e" stroke-linecap="round"><path d="M96 620q18-120-4-210" stroke-width="30"/><path d="M94 440q-40-40-80-44M92 420q14-70 70-92M96 470q50-30 92-24" stroke-width="13"/><path d="M40 404q-10-26-32-34M128 356q-6-26 6-46M150 336q22-4 36-22M156 450q22-16 40-14" stroke-width="7"/></g><g transform="translate(168 432)"><path d="M-16 0q-4-36 16-36T16 0q-16 10-32 0z" fill="#5a4a6e"/><circle cx="-7" cy="-22" r="7" fill="#ffe45c"/><circle cx="7" cy="-22" r="7" fill="#ffe45c"/><circle cx="-7" cy="-22" r="3" fill="#17142b"/><circle cx="7" cy="-22" r="3" fill="#17142b"/><path d="M0-18l-3 6h6z" fill="#f2b84b"/></g>` +
  // the house
  `<path d="M432 580V262h664v318z" fill="#332b5a"/><path d="M432 262h664v22H432z" fill="#241e46"/><path d="M396 268l94-96h548l94 96z" fill="#1a1636"/><g fill="#26204a">${Array.from({ length: 11 }, (_, i) => `<path d="M${452 + i * 58} 250q12-18 26 0z"/><path d="M${482 + i * 50} 222q11-16 24 0z"/>`).join('')}</g><path d="M324 580V150h142v430z" fill="#3b3268"/><path d="M324 150h142v16H324z" fill="#241e46"/><path d="M304 156l92-134 90 134z" fill="#1a1636"/><path d="M396 24v-22M382 8h28" stroke="#1a1636" stroke-width="5"/><path d="M930 178v-70h50v70z" fill="#2c2550"/><path d="M922 108h66v-14h-66z" fill="#1a1636"/><g class="va-smoke" fill="#8a88c0" opacity=".5"><circle cx="956" cy="76" r="12"/><circle cx="968" cy="52" r="16"/></g><g stroke="#2a2350" stroke-width="3">${[350, 404, 458, 512, 560].map(y => `<path d="M432 ${y}h664" opacity=".7"/>`).join('')}</g>` +
  vaBoards(336, 218) +
  vaWindow(486, 308, VA_ROOMS[0]) +
  vaWindow(696, 308, VA_ROOMS[1]) +
  vaWindow(916, 308, VA_ROOMS[2]) +
  vaWindow(336, 408, VA_ROOMS[3]) +
  `<path d="M716 580v-62q0-34 40-34t40 34v62z" fill="#0d0b1e"/><path d="M724 580v-60q0-28 32-28t32 28v60z" fill="#6a3040"/><circle cx="778" cy="544" r="4" fill="#f2b84b"/><path d="M676 580h160v14H676z" fill="#4a3f70"/>` +
  vaBat(640, 110, 1, 1) +
  vaBat(820, 66, 0.7, 2) +
  vaBat(560, 60, 0.6, 0.5) +
  vaGhost(1148, 470, 0.9, 'u') +
  vaGrave(236, 588, 1.1, 'Bored') +
  vaGrave(570, 592, 1.1, 'to death') +
  vaGrave(1010, 588, 1.1, 'Told you') +
  `<g fill="#0d0b1e">${Array.from({ length: 26 }, (_, i) => `<path d="M${i * 48} 620v-46l5-10 5 10v46z"/>`).join('')}<path d="M0 584h1200v6H0z"/></g><g class="va-mist" fill="#b9bce8" opacity=".2"><ellipse cx="260" cy="600" rx="330" ry="34"/><ellipse cx="820" cy="606" rx="420" ry="30"/><ellipse cx="1120" cy="590" rx="200" ry="26"/></g>`;
const vaPortrait = (x, y, s, who) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-74-96H74V96H-74z" fill="#8a6428"/><path d="M-64-86H64V86H-64z" fill="#c99a48"/><path d="M-52-74H52V74H-52z" fill="#2a2440"/>${who}</g>`;
const vaParlour = () =>
  `<defs><radialGradient id="va-gl2"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".5"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient></defs><path fill="#262349" d="M0 0h1400v820H0z"/><g fill="#2f2b59">${Array.from(
    { length: 60 },
    (_, i) => {
      const x = (i % 12) * 124 + (Math.floor(i / 12) % 2 ? 62 : 0),
        y = Math.floor(i / 12) * 124 + 40;
      return `<path transform="translate(${x} ${y})" d="M0-50q16 18 0 34-16-16 0-34zM0-10q30-6 34 24-30 4-34-18-4 22-34 18 4-30 34-24zM0 12q12 16 0 34-12-18 0-34z"/>`;
    }
  ).join('')}</g>` +
  // the window with the moon
  `<g transform="translate(420 300)"><path d="M-112-190H112V196H-112z" fill="#151230"/><path d="M-96-174H96V180H-96z" fill="#33407e"/><circle cx="30" cy="-96" r="42" fill="#fdf0c0"/><circle cx="18" cy="-106" r="7" fill="#e6d596"/><circle cx="42" cy="-82" r="9" fill="#e6d596"/>${vaBat(-40, -40, 0.8, 1)}<path d="M-96 180V90q30-40 60-16 20-50 60-14 40-30 72 20v100z" fill="#1c1a40"/><path d="M0-174v354M-96 0H96" stroke="#151230" stroke-width="12"/><path d="M-150-204q70 60 34 210-6 120-40 210h-40v-420zM150-204q-70 60-34 210 6 120 40 210h40v-420z" fill="#5c2440"/><path d="M-196-212h392v22h-392z" fill="#8a6428"/></g>` +
  vaPortrait(
    120,
    240,
    1.05,
    `<path d="M-40 74q4-50 40-50t40 50z" fill="#6a2c3c"/><ellipse cy="-8" rx="27" ry="33" fill="#d9c2a8"/><path d="M-30-20q0-34 30-34t30 34q-12-18-30-16t-30 16z" fill="#e9e4da"/><g class="va-look"><circle cx="-10" cy="-8" r="4" fill="#17142b"/><circle cx="11" cy="-8" r="4" fill="#17142b"/></g><path d="M-12 12q12-6 24 0" stroke="#17142b" stroke-width="3" fill="none"/>`
  ) +
  vaPortrait(
    726,
    220,
    0.95,
    `<path d="M-36 74q0-40 36-40t36 40z" fill="#2f4a6a"/><path d="M-24-34-30-58l18 12h24l18-12-6 24q12 20-2 40-22 18-44 0-14-20-2-40z" fill="#4a4a58"/><g class="va-look"><circle cx="-10" cy="-18" r="4" fill="#ffe45c"/><circle cx="11" cy="-18" r="4" fill="#ffe45c"/></g><path d="M0-6l-4 5h8zM-30-4l18 3M30-4l-18 3" stroke="#17142b" stroke-width="2"/>`
  ) +
  // the panelling, the mantelpiece with candles, an armchair
  `<path d="M0 560h1400v260H0z" fill="#1b1838"/><path d="M0 552h1400v16H0z" fill="#4a3a52"/><g fill="none" stroke="#2c2852" stroke-width="5">${Array.from({ length: 10 }, (_, i) => `<path d="M${20 + i * 142} 592h104v150H${20 + i * 142}z"/>`).join('')}</g><path d="M0 760h1400v60H0z" fill="#120f28"/><circle cx="170" cy="470" r="230" fill="url(#va-gl2)" class="va-gl"/><g transform="translate(170 560)"><path d="M0 0v-64M-56-64q0 34 56 34t56-34" stroke="#b98a3a" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M-34-4h68v12h-68z" fill="#b98a3a"/>${vaCandle(-56, -66, 1.9)}${vaCandle(0, -66, 2.2)}${vaCandle(56, -66, 1.9)}</g>` +
  `<g transform="translate(690 690)"><path d="M-110 90V-40q0-70 110-70t110 70V90z" fill="#5c2440"/><path d="M-140 94v-76q0-30 30-30t30 30v36H80V18q0-30 30-30t30 30v76z" fill="#7a3052"/><path d="M-40 52q-8-44 18-56l-6-20 16 10q10-4 20 0l16-10-4 22q22 14 14 54z" fill="#17142b"/><g class="va-blink"><circle cx="-8" cy="4" r="4.500" fill="#ffe45c"/><circle cx="14" cy="4" r="4.500" fill="#ffe45c"/></g></g>` +
  vaGhost(560, 470, 1.7, 'u') +
  `<g stroke="#b9bce8" stroke-width="2.500" fill="none" opacity=".6"><path d="M1400 0q-120 40-160 130M1400 0q-60 80-60 190M1400 0q-150 10-250 60M1300 40q10 40 50 60M1240 74q30 50 102 78M1190 50q40 10 50 24"/></g>`;

// ---------- undercover alien ----------
// our man, in disguise: a hat and a false moustache
const vaAlien = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 46q2-32 30-32t30 32z" fill="#c9a06a"/><path d="M-10 18 0 34l10-16z" fill="#f4ead2"/><path d="M-3 22h6l2 18-5 6-5-6z" fill="#b3413a"/><path d="M0-52q34 0 34 32 0 24-34 42-34-18-34-42 0-32 34-32z" fill="#8fdc6a"/><path d="M0-52q34 0 34 32 0 24-34 42 24-38 0-74z" fill="#6fbf52"/><ellipse cx="-14" cy="-16" rx="11" ry="14" fill="#17182e" transform="rotate(18 -14 -16)"/><ellipse cx="14" cy="-16" rx="11" ry="14" fill="#17182e" transform="rotate(-18 14 -16)"/><circle cx="-17" cy="-21" r="3.500" fill="#fff"/><circle cx="11" cy="-21" r="3.500" fill="#fff"/><path d="M0 2q-6-6-13-2-8 4-13-1 2 11 13 10 9 0 13-4 4 4 13 4 11 1 13-10-5 5-13 1-7-4-13 2z" fill="#3a2418"/><path d="M-40-44h80v8h-80z" fill="#3a3142"/><path d="M-26-44v-20q0-10 26-10t26 10v20z" fill="#4a4056"/><path d="M-26-52h52v8h-52z" fill="#b3413a"/></g>`;
const vaUfo = (x, y, s, beam) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="va-bob">${beam ? '<path d="M-34 30-84 190H84L34 30z" fill="#c9f6ff" opacity=".22"/>' : ''}${vaAlien(0, -34, 0.95)}<path d="M-58-8q0-84 58-84t58 84z" fill="#bfe6ff" opacity=".28"/><path d="M-40-40q4-30 26-38" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/><ellipse cy="10" rx="120" ry="30" fill="#8d94b8"/><path d="M-120 10a120 30 0 0 1 240 0q-40-16-120-16T-120 10z" fill="#c3c9e4"/><ellipse cy="26" rx="58" ry="14" fill="#5f668c"/>${[-86, -50, 0, 50, 86].map((a, i) => `<circle cx="${a}" cy="${i % 4 ? 16 : 10}" r="7" fill="${['#ffd65c', '#ff7a9a', '#8ff0ff', '#ff7a9a', '#ffd65c'][i]}" class="va-tw" style="animation-delay:-${i * 0.5}s"/>`).join('')}</g></g>`;
const VA_PLANETS = [
  // a small world with one house on it
  `<circle r="92" fill="#5a8fd6"/><path d="M-88-28q40-40 70-10t60-16 38 22q16 30-10 40t-50-6-50 12-60-16z" fill="#8fc46a"/><path d="M-50 50q30-20 60 0t60 0q-30 44-64 42t-56-42z" fill="#8fc46a"/><path d="M40-83a92 92 0 0 1 0 166q40-80 0-166z" fill="#1c2a5a" opacity=".35"/><g transform="translate(-26 -92) rotate(-14)"><path d="M-16 6v-22h32V6z" fill="#f6ead0"/><path d="M-22-14 0-34l22 20z" fill="#b3413a"/><path d="M-5 6V-8H5V6z" fill="#5a3a22"/><path d="M22 4v-20M22-16q-12-2-10-14t12-10 10 12-12 12" stroke="#5a3a22" stroke-width="4" fill="#5fa04e"/></g>`,
  // an old, dried-up one with a flag ("before")
  `<circle r="80" fill="#b9a48c"/><g fill="#9a8368"><circle cx="-32" cy="-20" r="18"/><circle cx="20" cy="26" r="24"/><circle cx="30" cy="-38" r="11"/><circle cx="-28" cy="38" r="9"/></g><g fill="#7f6a52"><path d="M-50-20a18 18 0 0 1 36 0 20 20 0 0 0-36 0zM-4 26a24 24 0 0 1 48 0 26 26 0 0 0-48 0z"/></g><path d="M36-71a80 80 0 0 1 0 142q34-70 0-142z" fill="#2a2030" opacity=".35"/><g transform="translate(-8 -78) rotate(-6)"><path d="M0 6v-52" stroke="#dfe4f6" stroke-width="4"/><path d="M0-46h34l-8 11 8 11H0z" fill="#ff7a9a"/></g><g transform="translate(34 -70) rotate(26)"><path d="M-12 0h24l-3-9H-9z" fill="#6f7794"/><circle cx="-7" r="5" fill="#3a4060"/><circle cx="7" r="5" fill="#3a4060"/><path d="M0-9v-12" stroke="#6f7794" stroke-width="3"/><circle cy="-23" r="4" fill="#8ff0ff"/></g>`,
  // a doughnut, because why not
  `<path fill-rule="evenodd" d="M0-92a92 92 0 1 1 0 184A92 92 0 0 1 0-92zm0 64a28 28 0 1 0 0 56 28 28 0 0 0 0-56z" fill="#d9a05a"/><path fill-rule="evenodd" d="M0-82q40-4 60 20 26 24 20 58 2 40-30 56-24 26-54 16-40 4-58-24-26-24-18-56 0-42 30-54 18-20 50-16zm0 50a32 32 0 1 0 0 64 32 32 0 0 0 0-64z" fill="#ef6fa8"/><g stroke-width="7" stroke-linecap="round">${[
    ['#fff', -50, -40, 30],
    ['#ffd65c', -10, -62, 80],
    ['#8ff0ff', 44, -42, -40],
    ['#fff', 62, 8, 10],
    ['#ffd65c', 36, 50, 60],
    ['#8ff0ff', -14, 60, -20],
    ['#fff', -54, 34, 70],
    ['#ffd65c', -62, -6, -30],
    ['#fff', 18, -56, -70],
    ['#8ff0ff', -36, -58, 10]
  ]
    .map(([c, x, y, a]) => `<path d="M-6 0H6" stroke="${c}" transform="translate(${x} ${y}) rotate(${a})"/>`)
    .join('')}</g><path d="M42-82a92 92 0 0 1 0 164q30-80 0-164z" fill="#3a1040" opacity=".3"/>`,
  // the one with rings, and a satellite
  `<path d="M-146 26a146 34 0 0 1 60-44l10 14q-40 12-38 26z" fill="#e9c98a"/><circle r="84" fill="#8a5ad0"/><path d="M-80-26q80 24 160 0 4 12 4 22-84 24-168 0 0-12 4-22zM-76 36q76 24 152 0-6 14-14 22-62 18-124 0-8-8-14-22z" fill="#a97ce4"/><path d="M38-75a84 84 0 0 1 0 150q34-74 0-150z" fill="#1c1040" opacity=".35"/><path d="M-146 22q4 26 146 26T146 22q0-22-60-40 26 14 20 24-12 18-106 18T-106 6q-4-8 12-18-52 16-52 34z" fill="#f2d79c"/>`
];
const vaSpace = (id, a, b) =>
  `<defs><radialGradient id="${id}" cx="60%" cy="40%" r="80%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient><radialGradient id="${id}n"><stop offset="0" stop-color="#c04fd0" stop-opacity=".45"/><stop offset="1" stop-color="#c04fd0" stop-opacity="0"/></radialGradient><radialGradient id="${id}b"><stop offset="0" stop-color="#3f8fe0" stop-opacity=".4"/><stop offset="1" stop-color="#3f8fe0" stop-opacity="0"/></radialGradient></defs>`;
const vaGalaxy = () =>
  `${vaSpace('va-spa', '#232a66', '#0a0c24')}<path fill="url(#va-spa)" d="M0 0h1200v620H0z"/><ellipse cx="860" cy="150" rx="420" ry="210" fill="url(#va-span)"/><ellipse cx="260" cy="500" rx="460" ry="220" fill="url(#va-spab)"/>${vaStars(170, 61, 1200, 620)}<path d="M170 430q130 90 250-20t190-170 160 90 120 60 120-150 190-40" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="3 14" stroke-linecap="round" opacity=".7"/>` +
  [
    [176, 388, 1],
    [452, 262, 1],
    [724, 408, 1],
    [962, 236, 1]
  ]
    .map(([x, y, s], i) => `<g transform="translate(${x} ${y}) scale(${s})">${VA_PLANETS[i]}</g>`)
    .join('') +
  `<g opacity=".45"><g transform="translate(1120 452)"><circle r="46" fill="#4a5080"/><path d="M20-41a46 46 0 0 1 0 82q18-40 0-82z" fill="#2a2f58"/><circle cx="-14" cy="-10" r="9" fill="#3c4270"/><circle cx="4" cy="18" r="6" fill="#3c4270"/></g><g transform="translate(930 500)"><circle r="34" fill="#4a5080"/><path d="M15-30a34 34 0 0 1 0 60q14-30 0-60z" fill="#2a2f58"/><ellipse rx="56" ry="11" fill="none" stroke="#5c639a" stroke-width="5" transform="rotate(-16)"/></g></g>` +
  vaUfo(690, 128, 0.95, 1) +
  `<g transform="translate(560 540) rotate(-24)" opacity=".9"><path d="M0 0h80" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/><circle r="5" fill="#fff"/></g>`;
const vaBridge = () =>
  `${vaSpace('va-spc', '#232a66', '#090b20')}<path fill="url(#va-spc)" d="M0 0h1400v820H0z"/><ellipse cx="300" cy="260" rx="520" ry="260" fill="url(#va-spcn)"/><ellipse cx="900" cy="560" rx="520" ry="260" fill="url(#va-spcb)"/>${vaStars(200, 19, 1400, 820)}` +
  // Earth, where he is going
  `<g transform="translate(470 430)"><circle r="214" fill="#8fd0ff" opacity=".18"/><circle r="194" fill="#3f86d6"/><path d="M-176-60q40-70 110-90 40 10 30 50 40 10 20 50-40 10-50 50-50 20-70-10-30 0-40-50zM20-30q50-40 110-20 50 30 40 90-30 60-80 70-20-40-40-50-50-20-30-90zM-90 80q50-20 80 20 10 50-30 70-60-20-50-90z" fill="#78b866"/><path d="M-150-90q60-20 120-4M30 90q60-24 120 0M-170 30q60-16 100 4" stroke="#fff" stroke-width="13" fill="none" stroke-linecap="round" opacity=".75"/><path d="M80-177a194 194 0 0 1 0 354q84-170 0-354z" fill="#0c1440" opacity=".45"/></g><g transform="translate(180 190)"><circle r="46" fill="#d9dcea"/><circle cx="-12" cy="-10" r="10" fill="#b4b9d0"/><circle cx="14" cy="14" r="13" fill="#b4b9d0"/></g>` +
  vaUfo(760, 250, 0.72) +
  // the frame of the window and the desk
  `<g fill="none" stroke="#3a4168" stroke-width="34"><path d="M-10 0h1420M300-10 190 830M890-10 1000 830"/></g><g fill="none" stroke="#59618f" stroke-width="5"><path d="M0 18h1400M318 0 208 820M872 0l110 820"/></g><path d="M0 690q700-70 1400 0v130H0z" fill="#2a3058"/><path d="M0 690q700-70 1400 0v14q-700-70-1400 0z" fill="#59618f"/>${vaMany(
    46,
    3,
    (r, i) => {
      const x = 30 + i * 30,
        y = 700 - 34 * Math.sin((x / 1400) * Math.PI) + 40 + (i % 2) * 34;
      return `<rect x="${x}" y="${y.toFixed(0)}" width="18" height="16" rx="5" fill="${['#ff7a9a', '#ffd65c', '#8ff0ff', '#8fdc6a', '#c9cde6'][Math.floor(r() * 5)]}" opacity=".9"${i % 5 === 0 ? ' class="va-tw"' : ''}/>`;
    }
  )}` +
  // how to be a human: a hat stand
  `<g transform="translate(90 700)"><path d="M0 0v-210M-34 0h68M0-190l-38-20M0-190l38-20M0-150l34-16" stroke="#8a6040" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M-76-212h70v8h-70z" fill="#4a4056"/><path d="M-62-212v-18q0-9 21-9t21 9v18z" fill="#5a4f6a"/><path d="M12-216q30-26 56 0v8H12z" fill="#b3413a"/><path d="M40-160q24 0 20 40 4 50-8 84-14-30-12-70z" fill="#c9a06a"/></g>`;

const VB_THEMES = {
  original: { name: 'Original' },
  time: {
    name: 'Time travel',
    font: 'Limelight',
    cols: ['#e0a33e', '#fbf3df', '#62a8ee', '#141b3c'],
    title: 'The Time Travel Agency',
    line: 'Any century, badly organised. Where to?',
    places: ['New York, 1925', 'Ancient Egypt', 'With the Vikings', 'The year 3000'],
    safe: 'Passport',
    go: 'Travel',
    world: () => vaSvg(1200, 620, vaAgency(), 'vbart'),
    spots: [
      [40, 178, 170, 278],
      [232, 178, 170, 278],
      [424, 178, 170, 278],
      [616, 178, 170, 278]
    ],
    shut: [
      [808, 178, 170, 278],
      [1000, 178, 170, 278]
    ],
    room: () => vaSvg(1400, 820, vaMachine(), 'vbart')
  },
  fantasy: {
    name: 'Fantasy',
    font: 'Metamorphous',
    cols: ['#b5482f', '#f0dcae', '#7ba3e8', '#241a15'],
    title: 'The Realm of Verbs',
    line: 'Choose your quest, brave traveller.',
    places: ['The Sleepy Village', 'The Fallen Keep', 'The Wizard’s Tower', 'The Dragon’s Den'],
    safe: 'Spellbook',
    go: 'Set off',
    world: () => vaSvg(1200, 620, vaMap(), 'vbart'),
    spots: [
      [96, 360, 200, 190],
      [366, 296, 190, 180],
      [620, 250, 190, 260],
      [830, 138, 220, 230]
    ],
    shut: [
      [1000, 110, 150, 120],
      [770, 420, 150, 120]
    ],
    room: () => vaSvg(1400, 820, vaInn(), 'vbart')
  },
  haunted: {
    name: 'Haunted house',
    font: 'Griffy',
    cols: ['#e0862e', '#f2ecdf', '#a68cf2', '#17142f'],
    title: 'Verb Manor',
    line: 'Dead for 200 years, bored for 199. Do come in.',
    places: ['The bored ghost', 'The cat who saw it all', 'Tea with a skeleton', 'The candle room'],
    safe: 'Secret room',
    go: 'Knock',
    world: () => vaSvg(1200, 620, vaManor(), 'vbart'),
    spots: [
      [474, 282, 144, 200],
      [684, 282, 144, 200],
      [904, 282, 144, 200],
      [324, 382, 144, 200]
    ],
    shut: [[324, 192, 144, 170]],
    room: () => vaSvg(1400, 820, vaParlour(), 'vbart')
  },
  alien: {
    name: 'Undercover alien',
    font: 'Audiowide',
    cols: ['#8fdc6a', '#f2f7ff', '#b94fd0', '#0f1232'],
    title: 'Undercover',
    line: 'Mission: pass for a human. So far, nobody suspects a thing.',
    places: ['Planet Home', 'Planet Before', 'Planet Doughnut', 'Planet Show-off'],
    safe: 'Human manual',
    go: 'Beam down',
    world: () => vaSvg(1200, 620, vaGalaxy(), 'vbart'),
    spots: [
      [76, 270, 200, 260],
      [362, 160, 180, 240],
      [624, 310, 200, 240],
      [820, 140, 286, 230]
    ],
    shut: [
      [1060, 396, 120, 130],
      [860, 440, 140, 120]
    ],
    room: () => vaSvg(1400, 820, vaBridge(), 'vbart')
  }
};
