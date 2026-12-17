// games/hunt-art.js: Word Hunt's start pages with a picture (games/three.js): the four ways to play are places in it.
//
// Four of the pictures are the Verbs themes' (VB_THEMES in games/verbs-art.js); the lab is drawn here, with the same helpers.
// HP_WORLDS: {page: {line, world(): the picture, 1200 x 620, spots(): where the four are in it, [x, y, w, h], in the order of
// HU_MODES (Survival, Tempo, Casual, Match 3)}}. Only the start page: no theme in the games themselves (her rule, 17 Dec 2026).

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

// which of a Verbs picture's four places belongs to Survival, Tempo, Casual and Match 3
const hpBorrow = (id, order, line) => ({
  line,
  world: () => VB_THEMES[id].world(),
  spots: () => order.map(i => VB_THEMES[id].spots[i])
});
const HP_WORLDS = {
  time: hpBorrow('time', [2, 0, 1, 3], 'The right word, in the right century.'),
  fantasy: hpBorrow('fantasy', [3, 2, 0, 1], 'A quest for words. Dragons included.'),
  haunted: hpBorrow('haunted', [2, 3, 0, 1], 'Some words are very hard to kill.'),
  alien: hpBorrow('alien', [3, 1, 0, 2], 'Learn their words. Blend in.'),
  lab: {
    line: 'Mix words. See what happens.',
    world: () => vaSvg(1200, 620, hpLab(), 'vbart'),
    spots: () => [
      [50, 250, 200, 352],
      [330, 240, 200, 362],
      [606, 250, 200, 352],
      [848, 330, 240, 272]
    ]
  }
};
