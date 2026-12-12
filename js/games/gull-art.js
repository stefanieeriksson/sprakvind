// games/gull-art.js: the HP gull, drawn in SVG. Copied from the syv repo (js/art/art.js, A.gull) in Dec 2026; the two
// copies evolve separately. gullSVG({adult, eq: {head, face, neck, hold}, mood, mini}) → '<svg class="gullsvg">'.
// Moods: smug (default), happy, proud, tired, shock, talk, think. Gear: head hardhat/cap/headset/beanie/studcap,
// face glasses/shades, neck stetho/lanyard/tie/scarf/whistle, hold rakmacka/wrench/notebook.
function gullSVG(o) {
  o = o || {};
  var adult = o.adult,
    eq = o.eq || {},
    m = o.mood || 'smug',
    mini = o.mini;
  var C = adult
    ? {
        b: '#ffffff',
        w: '#a9b8c4',
        tip: '#1b1b1b',
        beak: '#ffc400',
        eye: '#f2e48e',
        ring: '#e2231a',
        leg: '#f0a0a0'
      }
    : {
        b: '#d9c3a5',
        w: '#a3876a',
        tip: '#4a3a2c',
        beak: '#3b3028',
        eye: '#2a211a',
        ring: 'none',
        leg: '#c9a38a'
      };
  var vb = mini ? '120 30 100 100' : '0 0 220 200';
  var g = mini ? '' : '<ellipse cx="108" cy="190" rx="58" ry="6" fill="#000" opacity=".14"/>';
  g +=
    '<path d="M100 156 L98 184 M118 156 L120 184" stroke="' +
    C.leg +
    '" stroke-width="5" stroke-linecap="round"/><path d="M90 185 h16 M112 185 h16" stroke="' +
    C.leg +
    '" stroke-width="5" stroke-linecap="round"/>';
  g += '<path d="M48 118 L18 112 L24 126 L46 128Z" fill="' + C.b + '"/>';
  g +=
    '<path d="M166 102 C178 128 156 162 112 162 C80 162 56 146 44 122 C76 112 120 92 166 102Z" fill="' +
    C.b +
    '"/>';
  g += '<path d="M146 76 C140 92 140 104 150 114 L172 108 C180 96 182 86 180 76Z" fill="' + C.b + '"/>';
  g += '<circle cx="162" cy="70" r="22" fill="' + C.b + '"/>';
  if (!adult)
    g +=
      '<g fill="#8a6b4d" opacity=".55"><circle cx="80" cy="140" r="2.6"/><circle cx="96" cy="150" r="2.2"/><circle cx="120" cy="150" r="2.6"/><circle cx="140" cy="140" r="2.2"/><circle cx="152" cy="62" r="2"/><circle cx="148" cy="76" r="2"/><circle cx="160" cy="52" r="1.8"/><circle cx="66" cy="132" r="2.2"/></g>';
  var wing = m === 'happy' || m === 'proud' ? ' transform="rotate(-10 148 100)"' : '';
  g +=
    '<g' +
    wing +
    '><path d="M148 100 C124 92 84 96 52 104 L14 103 C30 112 62 126 102 132 C130 132 146 120 148 100Z" fill="' +
    C.w +
    '"/><path d="M66 106 C90 104 118 108 140 104" fill="none" stroke="' +
    (adult ? '#8d9ca8' : '#7d6650') +
    '" stroke-width="2"/><path d="M52 104 L14 103 C24 110 38 117 54 121Z" fill="' +
    C.tip +
    '"/><circle cx="26" cy="107" r="2.2" fill="#fff"/><circle cx="38" cy="111" r="2.2" fill="#fff"/></g>';
  if (m === 'shock' || m === 'talk')
    g +=
      '<path d="M181 66 L208 70 Q213 73 206 75 L184 72Z" fill="' +
      C.beak +
      '"/><path d="M183 76 L202 84 Q204 88 198 88 L182 80Z" fill="' +
      C.beak +
      '"/><path d="M184 72 L202 80" stroke="#7a1010" stroke-width="3"/>';
  else
    g +=
      '<path d="M181 66 L208 70 Q213 74 208 78 L198 82 Q192 80 183 78Z" fill="' +
      C.beak +
      '"/>' +
      (adult ? '<circle cx="201" cy="79" r="2.4" fill="#e2231a"/>' : '');
  if (m === 'happy' || m === 'proud')
    g +=
      '<path d="M161 66 Q168 58 175 66" fill="none" stroke="#222" stroke-width="3.2" stroke-linecap="round"/>';
  else {
    var er = m === 'shock' ? 7 : 5.5;
    g +=
      '<g class="geye"><circle cx="168" cy="64" r="' +
      er +
      '" fill="' +
      C.eye +
      '" stroke="' +
      C.ring +
      '" stroke-width="1.6"/><circle cx="169.5" cy="64" r="' +
      (m === 'shock' ? 1.8 : 2.4) +
      '" fill="#111"/></g>';
    if (m === 'tired') g += '<path d="M158 57 Q166 54 176 58 L176 66 Q166 63 158 67Z" fill="' + C.b + '"/>';
    else if (m === 'smug')
      g += '<path d="M158 57 Q166 54 176 58 L176 62 Q166 60 158 63Z" fill="' + C.b + '"/>';
  }
  g +=
    m === 'shock'
      ? '<path d="M156 50 L176 52" stroke="#2a2a2a" stroke-width="2.6" stroke-linecap="round"/>'
      : m === 'think'
        ? '<path d="M157 54 L177 58" stroke="#2a2a2a" stroke-width="2.6" stroke-linecap="round"/>'
        : '<path d="M157 56 L177 59" stroke="#2a2a2a" stroke-width="2.6" stroke-linecap="round"/>';
  if (m === 'happy' || m === 'proud') g += '<circle cx="160" cy="76" r="4" fill="#ff8fa3" opacity=".6"/>';
  var H = {
    hardhat:
      '<path d="M141 56 Q162 20 186 52Z" fill="#ffc400" stroke="#9c7600" stroke-width="2"/><rect x="136" y="50" width="56" height="7" rx="3" fill="#e5ae00"/>',
    cap: '<path d="M142 54 Q162 24 184 50 L186 56 L140 56Z" fill="#1d2b5a"/><path d="M178 53 Q194 52 200 58 L180 59Z" fill="#111a3a"/><circle cx="162" cy="43" r="4" fill="#ffc400"/>',
    headset:
      '<path d="M146 72 Q146 34 180 46" fill="none" stroke="#222" stroke-width="5"/><rect x="138" y="64" width="14" height="22" rx="6" fill="#ff4fa3"/>',
    beanie:
      '<path d="M141 56 Q162 18 186 54Z" fill="#14b37d"/><rect x="138" y="50" width="52" height="9" rx="4" fill="#06613f"/><circle cx="162" cy="27" r="6" fill="#ffc400"/>'
  };
  H.studcap =
    '<path d="M140 55 Q162 30 186 52 L188 58 L138 58Z" fill="#fff" stroke="#bbb" stroke-width="1.5"/><rect x="136" y="54" width="54" height="7" rx="3" fill="#111"/><path d="M140 57 Q130 56 128 50" fill="none" stroke="#111" stroke-width="2.6"/><circle cx="163" cy="44" r="3.4" fill="#1d4fb8"/><circle cx="163" cy="44" r="1.6" fill="#ffc400"/>';
  var F = {
    glasses:
      '<circle cx="168" cy="64" r="8.5" fill="none" stroke="#222" stroke-width="2.5"/><path d="M159.5 63 L146 60" stroke="#222" stroke-width="2.5"/>',
    shades:
      '<rect x="157" y="58" width="22" height="12" rx="5" fill="#111"/><path d="M157 62 L145 59" stroke="#111" stroke-width="3"/><path d="M162 61 l5 0" stroke="#fff" stroke-width="2" opacity=".6"/>'
  };
  var K = {
    stetho:
      '<path d="M146 92 Q160 120 176 90" fill="none" stroke="#555" stroke-width="3.5"/><circle cx="160" cy="112" r="6" fill="#cfd6dc" stroke="#555" stroke-width="2"/>',
    lanyard:
      '<path d="M146 92 L158 116 L174 90" fill="none" stroke="#2f6bff" stroke-width="4"/><rect x="150" y="114" width="18" height="22" rx="3" fill="#fff" stroke="#2f6bff" stroke-width="2"/><rect x="154" y="119" width="10" height="7" fill="#2f6bff"/>',
    tie: '<path d="M156 96 L168 96 L164 104 L170 132 L162 140 L154 132 L160 104Z" fill="#ff5a4e"/>',
    scarf:
      '<path d="M142 88 Q160 104 180 86 L182 96 Q160 116 140 98Z" fill="#2f6bff"/><path d="M150 100 L144 128 L156 128 L160 104" fill="#2f6bff"/><path d="M147 110 L157 110 M146 118 L156 118" stroke="#fff" stroke-width="3"/>',
    whistle:
      '<path d="M146 92 Q160 114 176 90" fill="none" stroke="#ff5a4e" stroke-width="2.5"/><rect x="152" y="106" width="16" height="9" rx="4" fill="#b8c2ca"/>'
  };
  var O = {
    rakmacka:
      '<g transform="rotate(-8 208 78)"><rect x="196" y="72" width="28" height="10" rx="3" fill="#d9a35b"/><path d="M198 72 q4 -7 8 0 q4 -7 8 0 q4 -7 8 0" fill="#ff8f7a" stroke="#e0624b" stroke-width="1.2"/></g>',
    wrench:
      '<g transform="rotate(35 70 150)"><rect x="66" y="124" width="9" height="46" rx="3" fill="#8b98a3"/><path d="M62 116 a10 10 0 1 0 17 0 l-4 6 h-9z" fill="#8b98a3"/></g>',
    notebook:
      '<g transform="rotate(-10 52 160)"><rect x="38" y="142" width="30" height="38" rx="3" fill="#ff8a1f"/><path d="M44 154 h18 M44 161 h18 M44 168 h12" stroke="#fff" stroke-width="2"/></g>'
  };
  if (eq.neck && K[eq.neck]) g += K[eq.neck];
  if (eq.head && H[eq.head]) g += H[eq.head];
  if (eq.face && F[eq.face]) g += F[eq.face];
  if (eq.hold && O[eq.hold] && !(eq.hold === 'rakmacka' && (m === 'shock' || m === 'talk'))) g += O[eq.hold];
  var tilt =
    m === 'proud' ? ' transform="rotate(-4 110 150)"' : m === 'think' ? ' transform="rotate(3 110 150)"' : '';
  return (
    '<svg class="gullsvg" viewBox="' +
    vb +
    '" aria-hidden="true"><g class="gb"' +
    tilt +
    '>' +
    g +
    '</g></svg>'
  );
}

// the gull's home: a Gothenburg harbour, 1000 × 300, the pier's top at y 236. The sky follows the time of day.
function gullHarbour() {
  const h = new Date().getHours(),
    night = h < 6 || h >= 21,
    eve = !night && h >= 17;
  const sky = night ? ['#16213f', '#33467a'] : eve ? ['#f08a5d', '#fcd38b'] : ['#5fb8ea', '#cdeefb'];
  const far = night ? '#2a3a63' : eve ? '#b5768a' : '#8fb2c9',
    near = night ? '#22305a' : eve ? '#94607a' : '#6f97b3';
  let s = `<svg class="glharb" viewBox="0 0 1000 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="glsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><linearGradient id="glsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? '#1f3d66' : '#2f78a8'}"/><stop offset="1" stop-color="${night ? '#122640' : '#1b4f78'}"/></linearGradient></defs><rect width="1000" height="300" fill="url(#glsky)"/>`;
  s += night
    ? '<circle cx="840" cy="62" r="22" fill="#f4f1d0"/><circle cx="850" cy="56" r="20" fill="#16213f"/>' +
      [
        [120, 40],
        [260, 70],
        [420, 30],
        [560, 64],
        [700, 26],
        [930, 90],
        [330, 110]
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fff" opacity=".8"/>`)
        .join('')
    : `<circle cx="${eve ? 780 : 840}" cy="${eve ? 120 : 64}" r="${eve ? 34 : 28}" fill="${eve ? '#ffcf6b' : '#fff3b0'}"/>`;
  if (!night)
    s +=
      '<g class="glclouds" fill="#fff" opacity=".9"><ellipse cx="150" cy="70" rx="58" ry="16"/><ellipse cx="185" cy="58" rx="34" ry="18"/><ellipse cx="560" cy="48" rx="46" ry="12"/><ellipse cx="588" cy="40" rx="26" ry="13"/></g>';
  s += `<g class="glbirds" fill="none" stroke="${night ? '#c8d3f0' : '#3b4a5a'}" stroke-width="2.2" stroke-linecap="round"><path d="M300 92 q7 -7 14 0 q7 -7 14 0"/><path d="M352 112 q5 -5 10 0 q5 -5 10 0"/></g>`;
  // the far shore with the red Eriksberg crane; the near shore with houses, Masthuggskyrkan and Läppstiftet
  s += `<path d="M0 196 L0 176 L80 172 L160 178 L240 170 L330 176 L420 168 L520 174 L600 170 L700 176 L820 170 L920 176 L1000 172 L1000 196Z" fill="${far}"/>`;
  s +=
    '<g fill="#d8453b"><rect x="610" y="96" width="7" height="78"/><rect x="664" y="96" width="7" height="78"/><rect x="596" y="90" width="110" height="10"/><rect x="694" y="78" width="12" height="16"/></g><path d="M617 100 L652 132" stroke="#d8453b" stroke-width="4"/>';
  s += `<g fill="${near}"><rect x="30" y="150" width="46" height="46"/><rect x="82" y="136" width="34" height="60"/><rect x="122" y="156" width="52" height="40"/><path d="M190 196 L190 148 L208 132 L226 148 L226 196Z"/><rect x="202" y="96" width="12" height="40"/><path d="M200 98 L208 70 L216 98Z"/><rect x="236" y="160" width="60" height="36"/><rect x="790" y="150" width="62" height="46"/><rect x="926" y="140" width="40" height="56"/><rect x="740" y="164" width="44" height="32"/></g>`;
  s +=
    '<rect x="880" y="84" width="34" height="112" fill="#f4f1ea"/><rect x="880" y="84" width="34" height="34" fill="#d8453b"/><rect x="890" y="70" width="14" height="16" fill="#d8453b"/>';
  // the river, with a ferry (Älvsnabben) crossing slowly
  s += '<rect y="192" width="1000" height="108" fill="url(#glsea)"/>';
  s +=
    '<g class="glferry"><path d="M0 206 h84 l-10 14 h-66z" fill="#f4f1ea"/><rect x="18" y="192" width="44" height="14" rx="2" fill="#f4f1ea"/><rect x="24" y="196" width="32" height="5" fill="#2b5a87"/><rect x="0" y="212" width="84" height="3" fill="#d8453b"/></g>';
  s +=
    '<g class="glwaves" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"><path d="M40 270 q12 -6 24 0 M180 284 q12 -6 24 0 M420 274 q12 -6 24 0 M610 290 q12 -6 24 0 M820 278 q12 -6 24 0 M930 292 q12 -6 24 0"/></g>';
  // the pier: planks, posts and a rope
  s +=
    '<rect x="0" y="236" width="1000" height="16" fill="#9a6a43"/><rect x="0" y="252" width="1000" height="6" fill="#6e4a2e"/>';
  for (let i = 0; i < 20; i++) s += `<path d="M${i * 52 + 26} 236 v16" stroke="#7b5233" stroke-width="2"/>`;
  for (let i = 0; i < 6; i++)
    s += `<rect x="${i * 190 + 40}" y="252" width="16" height="48" fill="#6e4a2e"/><rect x="${i * 190 + 36}" y="226" width="24" height="12" rx="3" fill="#8a5d3b"/>`;
  s +=
    '<path d="M48 232 q95 26 190 0 q95 26 190 0 q95 26 190 0 q95 26 190 0 q95 26 190 0" fill="none" stroke="#e8d3a2" stroke-width="3"/>';
  return s + '</svg>';
}
