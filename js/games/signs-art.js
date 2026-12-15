// games/signs-art.js: Signs' drawings (Test mode): 30 road signs and the 7 guests at the door, all in two tones: one solid
// colour and white (her design, 15 Dec 2026). 96×96, white lines 4 wide. A filled white shape is there, an outline is
// the thing itself, a dashed outline is missing. The colour comes from outside: `currentColor` is the sign's own.

const SGL = 'fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
const SGO =
  'fill="currentColor" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
const SGW = 'fill="#fff"';
const SGD = 'fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 6.5"';
// a person from the waist up, standing on y, s = size; how: SGW there, SGO outline, SGD missing
const sgPer = (x, y, s, how) =>
  `<g transform="translate(${x} ${y}) scale(${s})" ${how}><path d="M-17 0c0-15 6-22 17-22s17 7 17 22z"/><circle cx="0" cy="-34" r="10"/></g>`;
// a pie on its plate: from = how many of its 8 pieces are left
const sgPie = n => {
  const at = k => {
    const a = (k * Math.PI) / 4 - Math.PI / 2;
    return [(48 + 29 * Math.cos(a)).toFixed(1), (48 + 29 * Math.sin(a)).toFixed(1)];
  };
  let o = `<circle cx="48" cy="48" r="40" ${SGL}/>`;
  if (n >= 8) o += `<circle cx="48" cy="48" r="29" ${SGW}/>`;
  else if (n)
    o += `<path d="M48 48L${at(0).join(' ')}A29 29 0 ${n > 4 ? 1 : 0} 1 ${at(n).join(' ')}z" ${SGW}/>`;
  for (let k = 0; k < 8 && n > 1; k++)
    if (k <= n) o += `<path d="M48 48L${at(k).join(' ')}" stroke="currentColor" stroke-width="3"/>`;
  return o;
};
// a week: seven days, the ones in `on` are filled
const sgWeek = on =>
  [0, 1, 2, 3, 4, 5, 6]
    .map(i => {
      const x = i < 4 ? 15 + i * 22 : 26 + (i - 4) * 22,
        y = i < 4 ? 35 : 62;
      return on.includes(i)
        ? `<circle cx="${x}" cy="${y}" r="9.5" ${SGW}/>`
        : `<circle cx="${x}" cy="${y}" r="8" fill="none" stroke="#fff" stroke-width="3"/>`;
    })
    .join('');
// a line of time with a post in the middle (the moment we talk about)
const sgLine = `<path d="M8 66h80" ${SGL}/><path d="M48 52v28" ${SGL}/>`;
const sgCup = `<path d="M12 40h38v22a14 14 0 0 1-14 14H26a14 14 0 0 1-14-14z" ${SGW}/><path d="M50 46h5a8 8 0 0 1 0 16h-6" ${SGL}/><path d="M23 30c-4-5 4-8 0-14M38 30c-4-5 4-8 0-14" ${SGL}/>`;
const sgTick = (x, y, s) => `<path d="M${x - 8 * s} ${y}l${6 * s} ${7 * s} ${11 * s}-${14 * s}" ${SGL}/>`;
const sgCross = (x, y, s) =>
  `<path d="M${x - 7 * s} ${y - 7 * s}l${14 * s} ${14 * s}M${x + 7 * s} ${y - 7 * s}l-${14 * s} ${14 * s}" ${SGL}/>`;

const SG_ART = {
  // question words: what kind of answer they want
  who: `<g ${SGO}><path d="M16 86c0-20 13-29 32-29s32 9 32 29z"/><circle cx="48" cy="33" r="20"/></g>`,
  what: `<g ${SGO}><path d="M48 12l34 17v38L48 84 14 67V29z"/><path d="M14 29l34 17 34-17M48 46v38M31 20.500l34 17v12" fill="none"/></g>`,
  when: `<circle cx="48" cy="48" r="37" ${SGO}/><path d="M48 26v22l15 9M48 15v3M48 78v3M15 48h3M78 48h3" ${SGL}/>`,
  where: `<g ${SGO}><path d="M8 40l26-9 28 9 26-9v46l-26 9-28-9-26 9z"/><path d="M34 31v46M62 60v26" fill="none"/><path d="M60 62C47 46 43 38 43 29a17 17 0 0 1 34 0c0 9-4 17-17 33z"/></g><circle cx="60" cy="28" r="5.500" ${SGW}/>`,
  how: `<rect x="17" y="8" width="62" height="80" rx="6" ${SGO}/><path d="M48 28h18M48 48h18M48 68h18" ${SGL}/><g fill="none" stroke="#fff" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"><path d="M30 25l4-3v12"/><path d="M28.500 44c1-4 9-4 9 1 0 4-6 5-9 9h9"/><path d="M28.500 62h8l-4 4.500c7 0 6 8 0 8-2 0-4-1-4.500-2"/></g>`,
  why: `<g ${SGO}><rect x="76" y="34" width="13" height="48" rx="2"/><rect x="57" y="34" width="13" height="48" rx="2"/><rect x="38" y="34" width="13" height="48" rx="2" transform="rotate(14 51 82)"/><rect x="16" y="34" width="13" height="48" rx="2" transform="rotate(34 29 82)"/></g><path d="M6 44c1-14 8-22 20-27M17 13l10 3-4 10" ${SGL}/>`,
  which: `<g ${SGO}><path d="M6 50h24l-4 32H10z"/><path d="M66 50h24l-4 32H70z"/></g><path d="M29 20h38l-5 62H34z" ${SGW}/><path d="M39 49l7 8 12-15" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  much: `<g fill="currentColor" stroke="#fff" stroke-width="3.500">${[
    [20, 1],
    [48, 3],
    [76, 6]
  ]
    .map(([x, n]) =>
      Array.from({ length: n }, (_, i) => `<ellipse cx="${x}" cy="${79 - i * 11}" rx="13.500" ry="6"/>`).join(
        ''
      )
    )
    .join('')}</g>`,
  // how much: one pie
  all: sgPie(8),
  almost: sgPie(7),
  some: sgPie(1),
  none:
    sgPie(0) +
    `<g ${SGW}><circle cx="38" cy="56" r="2.600"/><circle cx="58" cy="60" r="3.200"/><circle cx="54" cy="40" r="2.200"/></g>`,
  // who: people
  everyone:
    sgPer(20, 84, 0.95, SGW) +
    sgPer(76, 84, 0.95, SGW) +
    `<g stroke="currentColor" stroke-width="5" paint-order="stroke">${sgPer(48, 88, 1.2, SGW)}</g>`,
  someone:
    sgPer(48, 88, 1.7, SGW) +
    `<path d="M41 62c0-9 14-9 14 0 0 6-7 6-7 12" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="48" cy="82" r="3" fill="currentColor"/>`,
  other:
    sgPer(25, 88, 1.15, 'fill="none" stroke="#fff" stroke-width="3"') +
    sgPer(70, 88, 1.15, SGW) +
    `<path d="M25 28c6-16 32-20 43-5M70 12l-1 12-12-2" ${SGL}/>`,
  noone: sgPer(
    48,
    88,
    1.7,
    'fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-dasharray="0.5 4.600"'
  ),
  // when: a week, and a line of time
  always: sgWeek([0, 1, 2, 3, 4, 5, 6]),
  sometimes: sgWeek([1, 4]),
  never: sgWeek([]),
  now: `<path d="M8 66h80" ${SGL}/><circle cx="48" cy="66" r="12" ${SGW}/><path d="M48 12v28M36 30l12 13 12-13" ${SGL}/>`,
  before: sgLine + `<circle cx="22" cy="66" r="10" ${SGW}/><path d="M46 28H16M27 16L14 28l13 12" ${SGL}/>`,
  after: sgLine + `<circle cx="74" cy="66" r="10" ${SGW}/><path d="M50 28h30M69 16l13 12-13 12" ${SGL}/>`,
  // yes, no and company
  yes: `<path d="M16 50l22 24 42-52" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`,
  no: `<circle cx="48" cy="48" r="38" ${SGW}/><rect x="20" y="39" width="56" height="18" rx="4" fill="currentColor"/>`,
  with:
    sgCup +
    `<circle cx="76" cy="66" r="13" ${SGW}/><g fill="currentColor"><circle cx="71" cy="63" r="2.200"/><circle cx="79" cy="61" r="2.200"/><circle cx="76" cy="70" r="2.200"/></g><path d="M8 84h80" ${SGL}/>`,
  without: sgCup + `<circle cx="77" cy="66" r="12" ${SGD}/><path d="M8 84h80" ${SGL}/>`,
  here:
    sgPer(48, 88, 1.25, SGW) +
    `<path d="M48 4v18M39 15l9 9 9-9" ${SGL}/><path d="M16 74c-5 3-8 6-8 9M80 74c5 3 8 6 8 9" ${SGL}/>`,
  there:
    sgPer(17, 88, 0.85, SGW) +
    `<path d="M34 58c8-12 16-18 26-21" ${SGD}/><path d="M76 52C66 40 62 34 62 27a14 14 0 0 1 28 0c0 7-4 13-14 25z" ${SGW}/><circle cx="76" cy="26" r="5" fill="currentColor"/><path d="M63 63c-5 2-6 5 0 8 7 2 18 2 25 0 5-3 5-6 0-8" ${SGL}/>`,
  also:
    sgPer(27, 88, 1.05, 'fill="none" stroke="#fff" stroke-width="3"') +
    sgPer(69, 88, 1.05, SGW) +
    sgTick(26, 22, 0.9) +
    sgTick(68, 22, 0.9),
  neither:
    sgPer(27, 88, 1.05, 'fill="none" stroke="#fff" stroke-width="3"') +
    sgPer(69, 88, 1.05, SGW) +
    sgCross(27, 22, 0.9) +
    sgCross(69, 22, 0.9)
};
const sgArt = id => `<svg class="sgart" viewBox="0 0 96 96" aria-hidden="true">${SG_ART[id] || ''}</svg>`;

// ---------- the guests at the door: 100×130, standing on y = 126 ----------
const SGE = (x, y) => `<circle cx="${x}" cy="${y}" r="4" ${SGW}/>`;
const SG_GUEST = {
  dog: {
    c: '#b8651b',
    s: `<g ${SGO}><path d="M76 112c14-4 18-16 12-28" fill="none"/><path d="M24 126c-2-34 8-50 26-50s28 16 26 50z"/><path d="M22 30C8 30 6 54 12 64c10 2 14-8 14-20z"/><path d="M78 30c14 0 16 24 10 34-10 2-14-8-14-20z"/><path d="M50 18c19 0 28 13 28 30S66 82 50 82 22 65 22 48s9-30 28-30z"/></g>${SGE(40, 46)}${SGE(60, 46)}<ellipse cx="50" cy="59" rx="7" ry="5" ${SGW}/><path d="M50 64v5M42 70c3 4 13 4 16 0M42 126v-14M58 126v-14" ${SGL}/>`
  },
  cat: {
    c: '#7a4fc0',
    s: `<g ${SGO}><path d="M74 118c20 0 22-22 12-30" fill="none"/><path d="M26 126c-2-32 8-48 24-48s26 16 24 48z"/><path d="M22 14l16 13c7-3 17-3 24 0l16-13v36c0 19-12 32-28 32S22 69 22 50z"/></g>${SGE(40, 50)}${SGE(60, 50)}<path d="M46 60h8l-4 4z" ${SGW} stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M50 66c-2 5-8 5-10 2M50 66c2 5 8 5 10 2M4 54l12 3M4 66l12-2M96 54l-12 3M96 66l-12-2M42 126v-12M58 126v-12" ${SGL}/>`
  },
  peng: {
    c: '#2b6cb8',
    s: `<g ${SGO}><path d="M24 62c-12 10-16 26-12 38l16-10z"/><path d="M76 62c12 10 16 26 12 38l-16-10z"/><path d="M50 12c18 0 28 14 28 34 0 12 4 22 4 38 0 24-12 38-32 38S18 108 18 84c0-16 4-26 4-38 0-20 10-34 28-34z"/></g><path d="M50 62c14 0 20 12 20 26s-8 24-20 24-20-10-20-24 6-26 20-26z" ${SGW}/>${SGE(40, 38)}${SGE(60, 38)}<path d="M43 47h14l-7 10z" ${SGW} stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M34 126h10M56 126h10" ${SGL}/>`
  },
  pir: {
    c: '#b5383a',
    s: `<g ${SGO}><path d="M20 126c0-28 8-42 30-42s30 14 30 42z"/><circle cx="50" cy="58" r="26"/><path d="M8 42C14 18 30 6 50 6s36 12 42 36c-26-9-58-9-84 0z"/></g><circle cx="50" cy="22" r="7" ${SGW}/><path d="M38 34l24-7M62 34l-24-7" ${SGL}/>${SGE(61, 56)}<path d="M30 48l34 2" ${SGL}/><ellipse cx="39" cy="56" rx="8" ry="7" ${SGW}/><path d="M40 72c6 5 14 5 20 0M30 104h40M28 116h44" ${SGL}/>`
  },
  gran: {
    c: '#b8437d',
    s: `<g ${SGO}><circle cx="50" cy="15" r="11"/><path d="M16 126c2-30 12-44 34-44s32 14 34 44z"/><path d="M50 24c20 0 29 14 29 31S67 86 50 86 21 72 21 55s9-31 29-31z"/></g><path d="M23 46c10-2 20-6 27-14 7 8 17 12 27 14" ${SGL}/><g fill="none" stroke="#fff" stroke-width="3.500"><circle cx="39" cy="57" r="8.500"/><circle cx="61" cy="57" r="8.500"/><path d="M47.500 57h5"/></g><path d="M42 73c5 4 11 4 16 0M50 94v4M50 106v4M50 118v4" ${SGL}/>`
  },
  rob: {
    c: '#16776a',
    s: `<g ${SGO}><path d="M50 22V10" fill="none"/><path d="M12 92v22M88 92v22" fill="none"/><rect x="22" y="78" width="56" height="48" rx="6"/><rect x="20" y="22" width="60" height="48" rx="9"/><path d="M42 70h16v8H42z"/></g><circle cx="50" cy="8" r="5.500" ${SGW}/><rect x="33" y="36" width="11" height="11" rx="2" ${SGW}/><rect x="56" y="36" width="11" height="11" rx="2" ${SGW}/><path d="M36 58h28M22 90H12M78 90h10" ${SGL}/><circle cx="40" cy="96" r="4" ${SGW}/><circle cx="54" cy="96" r="4" ${SGW}/><path d="M36 111h28" ${SGL}/>`
  },
  wit: {
    c: '#4d7c1f',
    s: `<g ${SGO}><path d="M18 126c2-28 12-42 32-42s30 14 32 42z"/><path d="M26 48c0 22 8 38 24 38s24-16 24-38z"/><path d="M8 48c12-4 20-6 24-8L46 8c2-5 10-3 18 4l-8 2 12 26c4 2 12 4 24 8-24 7-60 7-84 0z"/></g><path d="M33 39c12 4 22 4 34 0" ${SGL}/>${SGE(41, 61)}${SGE(59, 61)}<path d="M50 62l5 9h-6M41 77c6 3 12 3 18 0" ${SGL}/><path d="M50 96v1M50 107v1M50 118v1" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`
  }
};
const sgGuest = id =>
  `<svg class="sgg" viewBox="0 0 100 130" aria-hidden="true" style="color:${SG_GUEST[id].c}">${SG_GUEST[id].s}</svg>`;
