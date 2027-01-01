// games/verbs-heist2.js: Heist 2, the second go at Heist (games/verbs-heist.js, whose start page and looks it shares; 1 Jan 2027).
//
// What is new: every vault hides something else (HS2_LOOT), behind one steel shutter for each person. A correct sentence is a key:
// it opens its person's shutter, from left to right as they stand in the list. With the last one the door swings open and you go in to
// see what it is; a click goes on. A mistake sets off the lasers once. The end screen shows the whole haul.
// Styles: css/47-verbs-heist2.css.

// ---------- what can be in a vault: a picture of 450 x 100 that stands on y = 90, and what it is ----------
const hs2Post = x =>
    `<path d="M${x - 9} 90h18l-3-5h-12zM${x - 2} 42h4v44h-4z" fill="#c9963a"/><circle cx="${x}" cy="39" r="5" fill="#ffd166"/>`,
  hs2Rope = (a, b) =>
    `<path d="M${a} 46Q${(a + b) / 2} 74 ${b} 46" fill="none" stroke="#c23a5c" stroke-width="5"/>${hs2Post(a)}${hs2Post(b)}`,
  hs2Bar = (x, y, a = '#ffd166', b = '#fff0bf', c = '#b8741a') =>
    `<path d="M${x + 7} ${y}h42l9 18H${x - 2}z" fill="${a}"/><path d="M${x + 7} ${y}h42l2 4H${x + 5}z" fill="${b}"/><path d="M${x - 2} ${y + 18}h60v4H${x - 2}z" fill="${c}"/>`,
  hs2Cash = (x, y) =>
    `<path d="M${x} ${y}h52v11H${x}z" fill="#a9c98b"/><path d="M${x} ${y + 3.5}h52M${x} ${y + 7}h52" stroke="#7fa564" stroke-width="1"/><path d="M${x + 19} ${y}h14v11h-14z" fill="#fbe9ef"/>`,
  hs2Bone = (x, y, r, l) =>
    `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0h${l}" stroke="#f1e6cf" stroke-width="5"/><g fill="#f1e6cf"><circle cy="-3" r="3.500"/><circle cy="3" r="3.500"/><circle cx="${l}" cy="-3" r="3.500"/><circle cx="${l}" cy="3" r="3.500"/></g></g>`,
  hs2Glass = (x, y, w, h) =>
    `<path d="M${x} ${y}h${w}v${h}H${x}z" fill="#bfe6fb" opacity=".16"/><path d="M${x} ${y}h${w}v${h}H${x}z" fill="none" stroke="#d9efff" stroke-width="2" opacity=".8"/><path d="M${x + 8} ${y + h - 12}l${w * 0.16} ${-h * 0.6}" stroke="#fff" stroke-width="4" opacity=".5" stroke-linecap="round"/>`;
const HS2_LOOT = [
  [
    'A necklace insured for more than the building',
    `<path d="M104 90l16-26q105-16 210 0l16 26z" fill="#b3274f"/><path d="M120 64q105-16 210 0l-5 8q-100-14-200 0z" fill="#d8476f"/>${Array.from(
      { length: 15 },
      (_, i) => {
        const t = (i - 7) / 7;
        return `<circle cx="${(225 + t * 84).toFixed(1)}" cy="${(60 - t * t * 42).toFixed(1)}" r="${(6.5 - Math.abs(t) * 2.2).toFixed(1)}" fill="${i % 2 ? '#fff' : '#bfe6fb'}"/>`;
      }
    ).join(
      ''
    )}<path d="M207 62h36l11 10-29 20-29-20z" fill="#8cc8ee"/><path d="M207 62h36l11 10h-58z" fill="#eefaff"/><path d="M213 72h24l-12 20z" fill="#bfe6fb"/><path d="M76 30l3 9 9 3-9 3-3 9-3-9-9-3 9-3zM372 22l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#fff"/>`
  ],
  [
    'Nine gold bars and one made of chocolate',
    `${[72, 134, 196, 258, 320].map(x => hs2Bar(x, 68)).join('')}${[103, 165, 289].map(x => hs2Bar(x, 46)).join('')}${hs2Bar(227, 46, '#6b3a22', '#9a5a38', '#43210f')}${hs2Bar(196, 24)}<path d="M271 44q-4 7 3 9-2 7 6 7 0 6 8 5l-5-21z" fill="#3a2560"/><path d="M240 50v13M256 50v13M235 57h34" stroke="#43210f" stroke-width="1.500"/>`
  ],
  [
    'A famous painting, upside down since 1974',
    `${hs2Rope(44, 118)}${hs2Rope(332, 406)}<path d="M138 2h174v88H138z" fill="#8a5a1c"/><path d="M142 6h166v80H142z" fill="#ffc04d"/><path d="M152 15h146v62H152z" fill="#7cc0ea"/><path d="M152 15h146v22q-40 12-74 2t-72 6z" fill="#5f8f4a"/><path d="M152 15h146v10q-60 10-146 2z" fill="#3f6b3d"/><path d="M176 36h34v16h-34z" fill="#fbe9ef"/><path d="M172 52h42l-21 13z" fill="#c2492c"/><path d="M188 36h9v9h-9z" fill="#5a3a22"/><path d="M262 30h5v16h-5z" fill="#5a3a22"/><circle cx="264" cy="52" r="11" fill="#7ba24c"/><circle cx="282" cy="68" r="6" fill="#ffe2a0"/>`
  ],
  [
    'An ancient vase, glued together on a Friday',
    `${hs2Rope(70, 158)}${hs2Rope(292, 380)}<path d="M204 4h42v7l-6 4v12q34 9 34 30 0 20-26 28v5h-46v-5q-26-8-26-28 0-21 34-30V15l-6-4z" fill="#c2492c"/><path d="M236 11l10-7v7l-6 4v12q34 9 34 30 0 20-26 28v5h-23z" fill="#9c3520"/><path d="M212 18q-34-3-32 20 0 6 5 10M238 18q34-3 32 20 0 6-5 10" fill="none" stroke="#2b1530" stroke-width="6"/><path d="M178 50h94v5h-94zM177 64h96q-2 7-6 11h-84q-4-4-6-11z" fill="#2b1530"/><path d="M183 69h84" stroke="#f3c998" stroke-width="2.500" stroke-dasharray="6 5"/><path d="M206 27l9 12-7 9 12 12-5 12 8 18M244 30l-10 14 9 12-6 12 12 10" fill="none" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/><path d="M172 90l5-9 9 4 3 5zM270 90l3-7 8 7z" fill="#c2492c"/>`
  ],
  [
    'A crown that has never fitted anyone',
    `<path d="M126 90q-10-18 8-22 90-12 182 0 18 4 8 22z" fill="#6a3d9a"/><path d="M134 68q90-12 182 0-90 14-182 0z" fill="#8a5ac0"/><path d="M170 66l-12-46 32 22 18-34 17 32 17-32 18 34 32-22-12 46q-55 12-110 0z" fill="#ffc04d"/><path d="M225 40l17-32 18 34 32-22-12 46q-27 6-55 6z" fill="#e09a2c"/><path d="M171 58q54 11 108 0l1 9q-55 12-110 0z" fill="#fff0bf"/><g fill="#ffe2a0"><circle cx="158" cy="18" r="5"/><circle cx="208" cy="6" r="5"/><circle cx="242" cy="6" r="5"/><circle cx="292" cy="18" r="5"/></g><circle cx="225" cy="54" r="7" fill="#d8305c"/><circle cx="196" cy="53" r="4.500" fill="#4f9fe0"/><circle cx="254" cy="53" r="4.500" fill="#4f9fe0"/><path d="M280 64q22 2 30 12" stroke="#fff" stroke-width="1.500" fill="none"/><path d="M306 74l26 4-3 14-26-4z" fill="#fff"/><path d="M311 79l15 2.500M310 84l11 1.700" stroke="#2b1530" stroke-width="2"/>`
  ],
  [
    'A very old violin and a very old parking ticket',
    `<path d="M74 28q0-14 16-14h250q36 0 36 26v4H74z" fill="#1b1030"/><path d="M84 30q0-8 10-8h242q28 0 28 18v4H84z" fill="#b3274f"/><path d="M70 44h310v32q0 14-16 14H86q-16 0-16-14z" fill="#2b1a48"/><path d="M78 44h294v10H78z" fill="#8f1f40"/><path d="M116 60h40v8h-40z" fill="#8f1f40"/><g><path d="M232 34h104v9H232z" fill="#2b1530"/><path d="M336 31h16q8 0 8 7.500t-8 7.500h-16z" fill="#7a3a14"/><path d="M340 26v5M350 26v5M340 46v5M350 46v5" stroke="#2b1530" stroke-width="3.500"/><path d="M112 38C112 18 128 13 146 14 162 15 164 25 174 25 184 25 186 17 202 17 222 17 236 24 236 38 236 52 222 59 202 59 186 59 184 51 174 51 164 51 162 61 146 62 128 63 112 58 112 38z" fill="#c9662a"/><path d="M112 38h124C236 52 222 59 202 59 186 59 184 51 174 51 164 51 162 61 146 62 128 63 112 58 112 38z" fill="#a84e1c"/><path d="M128 34h34v9h-34z" fill="#2b1530"/><path d="M182 27v23" stroke="#ffe2a0" stroke-width="3.500"/><path d="M160 36h180M160 40.500h180" stroke="#fff0d0" stroke-width="1"/><path d="M170 26q6-3 4 3t4 3M170 51q6 3 4-3t4-3" stroke="#2b1530" stroke-width="2.500" fill="none"/></g><g transform="rotate(-9 290 66)"><path d="M268 54h48v28h-48z" fill="#ffe96b"/><path d="M273 60h24M273 66h36M273 72h30" stroke="#2b1530" stroke-width="2.500"/></g>`
  ],
  [
    'A cheese from 1931. Nobody knows why',
    `<path d="M118 84h214v6H118z" fill="#7a4a22"/><path d="M146 44q0-16 78-16t78 16v40H146z" fill="#e8b23a"/><path d="M146 44q0-16 78-16t78 16-78 16-78-16z" fill="#ffd97a"/><path d="M224 44l78 2v38h-44z" fill="#fff0bf"/><path d="M224 44l34 15v25l-34-24z" fill="#ffe79a"/><g fill="#d99a2c"><circle cx="274" cy="62" r="6"/><circle cx="290" cy="74" r="4"/><circle cx="268" cy="77" r="3.500"/><circle cx="244" cy="66" r="3.500"/></g><path d="M158 60h46v16h-46z" fill="#c23a5c"/><text x="181" y="72.500" text-anchor="middle" font-family="Manrope,sans-serif" font-weight="800" font-size="13" fill="#fff">1931</text><path d="M134 84V38q0-32 90-32t90 32v46z" fill="#bfe6fb" opacity=".15"/><path d="M134 84V38q0-32 90-32t90 32v46" fill="none" stroke="#d9efff" stroke-width="2.500" opacity=".85"/><circle cx="224" cy="4" r="5" fill="#d9efff"/><path d="M148 70V42q0-12 14-18" stroke="#fff" stroke-width="4" fill="none" opacity=".55" stroke-linecap="round"/><g fill="none" stroke="#b9d86a" stroke-width="3.500" stroke-linecap="round" opacity=".85"><path d="M92 78q-9-10 0-20t0-20M352 74q-9-10 0-20t0-20M374 82q-7-8 0-16t0-16"/></g>`
  ],
  [
    'Two million in cash and somebody’s lunch',
    `${[52, 106, 160, 214].map(x => [79, 68, 57].map(y => hs2Cash(x, y)).join('')).join('')}${[79, 133, 187].map(x => [46, 35].map(y => hs2Cash(x, y)).join('')).join('')}${hs2Cash(106, 24)}${hs2Cash(160, 24)}<path d="M290 88h104l8 2H282z" fill="#fff"/><path d="M302 88l44-44 44 44z" fill="#f3dcae"/><path d="M302 88l44-44 5 5-39 39z" fill="#b97b4c"/><path d="M314 88l32-32 9 9-10 8 8 4-8 11z" fill="#7ba24c"/><path d="M325 88l25-24 8 8-16 16z" fill="#e0564a"/><path d="M334 88l22-20 20 20z" fill="#f3dcae"/><path d="M346 44l44 44h-9l-40-39z" fill="#b97b4c"/>`
  ],
  [
    'A piece of the moon, or of the car park',
    `${hs2Rope(52, 128)}${hs2Rope(322, 398)}<path d="M152 78h146l8 12H144z" fill="#fbe9ef"/><path d="M225 78h73l8 12h-81z" fill="#d9c3dc"/><path d="M182 78q-8-16 6-28 4-16 24-16 12-10 28 0 20 2 22 20 12 12 2 24z" fill="#a7a3b8"/><path d="M240 34q20 2 22 20 12 12 2 24h-36q18-20 12-44z" fill="#7f7a96"/><g fill="#87829c"><circle cx="208" cy="54" r="6"/><circle cx="222" cy="68" r="4.500"/><circle cx="198" cy="68" r="3.500"/></g><path d="M214 36l12-2 10 42-12 1z" fill="#fff" opacity=".92"/>${hs2Glass(160, 14, 130, 64)}`
  ],
  [
    'One dinosaur, and two bones left over',
    `<g fill="none" stroke="#f1e6cf" stroke-linecap="round" stroke-linejoin="round"><path d="M22 70q40 6 76-16 40-24 88-20 40 4 66-8 24-12 50-12" stroke-width="6"/><path d="M34 65v9M50 64v10M66 60v11M82 54v11M98 48v11" stroke-width="3.500"/><path d="M136 38q-10 20 4 32M152 35q-9 22 5 36M168 34q-8 24 6 38M184 34q-6 24 6 36M200 35q-4 20 6 32M216 34q-2 16 6 26" stroke-width="4"/><path d="M122 42l-10 22 12 8-6 16h12M138 44l6 24-8 6 2 14h12" stroke-width="6"/><path d="M226 34l8 20-6 10M236 32l10 18-5 10" stroke-width="4.500"/><path d="M262 20v-7M276 15V8M290 13V6" stroke-width="3.500"/></g><path d="M298 6q18-8 42 2l34 8q6 2 4 7l-34 2-6 8-26-3q-18-6-14-24z" fill="#f1e6cf"/><path d="M312 34q30 8 58-2l4 5q-30 14-60 6z" fill="#f1e6cf"/><path d="M340 26l3 6 4-6 3 6 4-6 3 6 4-7 3 6 4-7" fill="#f1e6cf" stroke="#2a1c55" stroke-width="1"/><circle cx="322" cy="14" r="5.500" fill="#2a1c55"/><circle cx="356" cy="17" r="2.500" fill="#2a1c55"/>${hs2Bone(316, 82, -6, 44)}${hs2Bone(376, 70, 24, 34)}<path d="M302 88v-34M298 88h8" stroke="#8f86b8" stroke-width="2.500"/><path d="M60 88V66M186 88V72" stroke="#8f86b8" stroke-width="2.500"/>`
  ],
  [
    'A gold telephone. It’s for you',
    `<path d="M160 90q0-34 34-44h62q34 10 34 44z" fill="#ffc04d"/><path d="M225 46h31q34 10 34 44h-65z" fill="#e09a2c"/><path d="M154 86h142v5H154z" fill="#8a5a1c"/><path d="M196 46v-14h8v8h42v-8h8v14z" fill="#b8741a"/><path d="M148 30q0-20 30-20h94q30 0 30 20v6q0 4-5 4h-25q-5 0-5-5 0-8-8-8h-68q-8 0-8 8 0 5-5 5h-25q-5 0-5-4z" fill="#ffd97a"/><path d="M225 10h47q30 0 30 20v6q0 4-5 4h-25q-5 0-5-5 0-8-8-8h-34z" fill="#e8ab3c"/><circle cx="225" cy="68" r="19" fill="#fff0bf"/><circle cx="225" cy="68" r="7" fill="#b8741a"/>${Array.from({ length: 9 }, (_, i) => `<circle cx="${(225 + 13 * Math.cos((i * 34 * Math.PI) / 180)).toFixed(1)}" cy="${(68 + 13 * Math.sin((i * 34 * Math.PI) / 180)).toFixed(1)}" r="2.600" fill="#8a5a1c"/>`).join('')}<g fill="none" stroke="#ffe2a0" stroke-width="4" stroke-linecap="round"><path d="M126 18q-10 12 0 26M108 10q-16 20 0 42M324 18q10 12 0 26M342 10q16 20 0 42"/></g><path d="M290 84q30 8 40-4t22 0 20 2" fill="none" stroke="#e8ab3c" stroke-width="3.500"/>`
  ],
  [
    'Five good wines and a bottle of vinegar',
    `<path d="M70 84h310v6H70z" fill="#7a4a22"/>${[92, 142, 192, 242, 292, 342]
      .map((x, i) => {
        const v = i === 3;
        return `<path d="M${x - 5} 8h10v20q11 6 11 18v38h-32V46q0-12 11-18z" fill="${v ? '#d9c56a' : ['#4a1030', '#2f4a2c', '#4a1030', '', '#2f4a2c', '#4a1030'][i]}"/><path d="M${x + 5} 28q11 6 11 18v38h-9V46q0-10-7-16z" fill="#000" opacity=".22"/><path d="M${x - 6} 4h12v11h-12z" fill="${v ? '#fff' : '#c23a5c'}"/><path d="M${x - 13} 50h26v22h-26z" fill="${v ? '#fff' : '#f6e6c0'}"/>${v ? `<path d="M${x - 9} 56h18M${x - 9} 61h18M${x - 9} 66h10" stroke="#4f9fe0" stroke-width="2"/>` : `<circle cx="${x}" cy="58" r="4" fill="#c9963a"/><path d="M${x - 8} 67h16" stroke="#8a5a1c" stroke-width="2"/>`}<path d="M${x - 11} 46v32" stroke="#fff" stroke-width="2.500" opacity=".3"/>`;
      })
      .join('')}`
  ]
];
// which one a vault of this set hides
const hs2Which = (s, k) => {
  if (!s.loot) s.loot = frShuffle(HS2_LOOT.map((_, i) => i));
  return s.loot[(k == null ? (s.q ? s.q.k : 0) : k) % HS2_LOOT.length];
};
// inside a vault: a wall, a lamp from above, and the thing itself
const hs2Inside = (i, more = '') =>
  `<svg viewBox="0 0 450 100" aria-hidden="true"><defs><radialGradient id="hs2-l${i}" cy="40%" r="62%"><stop offset="0" stop-color="#8b5aa8"/><stop offset=".6" stop-color="#4c2f7c"/><stop offset="1" stop-color="#2a1c55"/></radialGradient></defs><path d="M0 0h450v100H0z" fill="url(#hs2-l${i})"/><path d="M0 90h450v10H0z" fill="#1b1036"/>${HS2_LOOT[i][1]}${more}</svg>`;

// ---------- a round ----------
// the shutters: one for a person, each with its keyhole
const hs2Shutters = n => {
  const w = 450 / n;
  return Array.from({ length: n }, (_, i) => {
    const x = i * w,
      m = x + w / 2;
    return `<g class="hs2sh" data-i="${i}"><path d="M${x} 0h${w}v100H${x}z" fill="#7d73a8"/><path d="M${x} 0h3v100h-3z" fill="#aaa1cf"/><path d="M${x + w - 2.5} 0h2.500v100h-2.500z" fill="#3a3062"/><g fill="#5f568a"><path d="M${x + 7} 9h${w - 15}v4H${x + 7}zM${x + 7} 18h${w - 15}v4H${x + 7}zM${x + 7} 78h${w - 15}v4H${x + 7}zM${x + 7} 87h${w - 15}v4H${x + 7}z"/></g><circle cx="${m}" cy="49" r="15" fill="#3a3062"/><circle cx="${m}" cy="49" r="12.500" fill="#ffc04d"/><path d="M${m} 41a5 5 0 0 1 2.500 9.300l2 8.700h-9l2-8.700A5 5 0 0 1 ${m} 41z" fill="#2a1c55"/></g>`;
  }).join('');
};
const hs2Set = (s, el) =>
  el.querySelectorAll('.hs2sh').forEach(x => x.classList.toggle('up', !s.deck.includes(Number(x.dataset.i))));
// the set's vaults on top, instead of the bar: the opened ones are gold
function hs2Doors() {
  const p = stageEl.querySelector('.prog');
  if (!p || !vb || !vb.q) return;
  let x = p.querySelector('.hs2set');
  if (!x) {
    x = document.createElement('div');
    x.className = 'hs2set';
    x.setAttribute('aria-hidden', 'true');
    x.innerHTML = vb.q.verbs.map(() => `<svg viewBox="-24 -24 48 48">${hsDoor(0, 0)}</svg>`).join('');
    p.append(x);
  }
  [...x.children].forEach((d, i) => {
    d.classList.toggle('on', i < vb.q.k);
    d.classList.toggle('now', i === vb.q.k);
  });
}
async function hs2Open(s) {
  const box = stageEl.querySelector('.vb'),
    safe = stageEl.querySelector('.vbsafe');
  if (!box || !safe) return;
  const i = hs2Which(s),
    left = vbSide() === 'left',
    calm = vbCalm.matches || !safe.animate;
  box.classList.add('whole');
  safe.insertAdjacentHTML('beforebegin', '<div class="hsloot hs2in on" aria-hidden="true"></div>');
  if (!calm) {
    await vbWait(320); // the last shutter goes up first
    if (!vbLive(s)) return;
    safe.style.transformOrigin = left ? '0 50%' : '100% 50%';
    await safe.animate(
      [
        { transform: 'perspective(1500px) rotateY(0)' },
        { transform: `perspective(1500px) rotateY(${left ? -84 : 84}deg)` }
      ],
      { duration: 560, easing: 'cubic-bezier(0.6, 0, 0.3, 1)', fill: 'forwards' }
    ).finished;
    if (!vbLive(s)) return;
  }
  // and in: a round opening that grows out of the door, until the vault is all there is
  const all = document.createElement('div'),
    a = box.getBoundingClientRect(),
    b = safe.offsetLeft + safe.offsetWidth / 2;
  all.className = 'hs2all';
  all.innerHTML = `<p class="hs2v"><b${vbLa()}>${esc(s.v.of || s.v.name)}</b></p>${hs2Inside(i)}<p class="hs2c">${esc(HS2_LOOT[i][0])}</p><button type="button" class="pri">Go on</button>`;
  box.append(all);
  if (!calm)
    await all.animate(
      [
        { clipPath: `circle(0 at ${b + 40}px 50%)` },
        { clipPath: `circle(${Math.ceil(a.width * 1.15)}px at ${b + 40}px 50%)` }
      ],
      { duration: 620, easing: 'cubic-bezier(0.5, 0, 0.5, 1)' }
    ).finished;
  safe.style.visibility = 'hidden'; // the open door would stick out over it
  // it goes on by itself; a click or Enter is quicker
  const go = all.querySelector('button');
  go.focus({ preventScroll: true });
  await Promise.race([vbWait(4200), new Promise(r => (all.onclick = r))]);
}

VB_THEMES.heist2 = Object.assign({}, VB_THEMES.heist, {
  name: 'Heist 2',
  look: 'heist', // the colours and boxes of Heist; what is its own hangs on data-vb2
  line: 'Every vault hides something else.',
  safe: 'Locks open',
  go: 'Break in',
  done: n => (n === 1 ? 'One vault emptied' : `${n} vaults emptied`),
  // the lasers lie over the room, so that they can light up
  room: () =>
    vaSvg(1400, 820, hsVaultRoom().replace(/<g stroke="#ff4a5e".*?<\/g>/, ''), 'vbart') +
    `<svg class="hs2las" viewBox="0 0 1400 820" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M-10 130 1410 420M-10 560 1410 250M-10 700 1410 600M420-10 180 830M1210-10 1330 830M820-10 640 830"/></svg>`,
  dress: hs2Doors,
  fx: (s, el) => {
    el.innerHTML = hs2Inside(hs2Which(s), hs2Shutters(s.n));
    hs2Set(s, el);
    hs2Doors();
  },
  step: hs2Set,
  open: hs2Open,
  fin: (s, k) =>
    `<div class="hs2fin">${hs2Inside(hs2Which(s, k))}<p>${esc(HS2_LOOT[hs2Which(s, k)][0])}</p></div>`
});
