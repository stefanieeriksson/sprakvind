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
      '<circle cx="168" cy="64" r="' +
      er +
      '" fill="' +
      C.eye +
      '" stroke="' +
      C.ring +
      '" stroke-width="1.6"/><circle cx="169.5" cy="64" r="' +
      (m === 'shock' ? 1.8 : 2.4) +
      '" fill="#111"/>';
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
