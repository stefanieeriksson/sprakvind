// games/market-fix-art.js: the fix-it service's pictures (WHERE and WHAT): one drawn set, 64 × 64 SVG, one style.
//
// Rooms are small framed scenes (wall, floor, one or two things), things are single objects on no background, so a
// bath and a bathroom never look alike. The language files point at them as "@key" in the shop's fix.e (by word);
// anything else there is shown as it is (an emoji). Dec 2026: replaced the emojis, which didn't read well.
const FXO = 'stroke="#4a3b35" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
// a room: rounded frame, wall colour, floor band, then the scene
const fxRoom = (wall, floor, scene) =>
  `<rect x="2" y="2" width="60" height="60" rx="12" fill="${wall}"/><path d="M2 46h60v4a12 12 0 0 1-12 12H14A12 12 0 0 1 2 50z" fill="${floor}"/>${scene}<rect x="2" y="2" width="60" height="60" rx="12" fill="none" ${FXO}/>`;
const FIX_ART = {
  // ---- rooms (WHERE) ----
  kitchen: fxRoom(
    '#fff3d6',
    '#d7b48a',
    `<rect x="8" y="12" width="16" height="4" rx="1" fill="#c99566" ${FXO}/><rect x="10" y="7" width="4" height="5" rx="1" fill="#e8636b"/><rect x="16" y="8" width="5" height="4" rx="1" fill="#7cc4a4"/><path d="M33 9c-2 3 2 4 0 7M39 9c-2 3 2 4 0 7" fill="none" stroke="#b9a99a" stroke-width="1.6" stroke-linecap="round"/><rect x="28" y="19" width="16" height="7" rx="2" fill="#e8636b" ${FXO}/><path d="M26 21h2M44 21h2" ${FXO}/><rect x="24" y="27" width="24" height="21" rx="2" fill="#fff" ${FXO}/><rect x="28" y="35" width="16" height="9" rx="1.5" fill="#4a3b35"/><circle cx="29" cy="31" r="1.3" fill="#4a3b35"/><circle cx="34" cy="31" r="1.3" fill="#4a3b35"/>`
  ),
  bathroom: fxRoom(
    '#d6f0f2',
    '#a9c7cf',
    `<path d="M2 14h60M2 26h60M2 38h60M14 2v44M26 2v44M38 2v44M50 2v44" stroke="#bfe2e6" stroke-width="1.2"/><ellipse cx="32" cy="17" rx="8" ry="9" fill="#eef9ff" ${FXO}/><path d="M28 13l4-3" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M19 31h26a13 7 0 0 1-26 0z" fill="#fff" ${FXO}/><rect x="29" y="37" width="6" height="11" fill="#fff" ${FXO}/><rect x="47" y="24" width="8" height="15" rx="2" fill="#f2a65a" ${FXO}/>`
  ),
  bedroom: fxRoom(
    '#e9e2f5',
    '#c9b49a',
    `<rect x="34" y="8" width="20" height="18" rx="2" fill="#2f3a66" ${FXO}/><path d="M48 12a4 4 0 1 0 2 6 3.2 3.2 0 1 1-2-6z" fill="#ffe08a"/><circle cx="40" cy="14" r="1" fill="#fff"/><circle cx="43" cy="21" r="0.9" fill="#fff"/><rect x="8" y="26" width="5" height="22" rx="1.5" fill="#b8763e" ${FXO}/><rect x="13" y="36" width="34" height="8" rx="2" fill="#7fa7e0" ${FXO}/><rect x="14" y="31" width="10" height="6" rx="3" fill="#fff" ${FXO}/><path d="M13 44v4M47 44v4" ${FXO}/>`
  ),
  living: fxRoom(
    '#ffe5d6',
    '#c99f78',
    `<rect x="24" y="8" width="16" height="12" rx="1.5" fill="#bfe3f7" stroke="#d9a441" stroke-width="2.5"/><path d="M26 18l5-5 4 4 3-2 2 3" fill="none" stroke="#5aa469" stroke-width="1.6" stroke-linejoin="round"/><path d="M50 14h8l-2 8h-4z" fill="#ffd966" ${FXO}/><path d="M54 22v24M51 46h6" ${FXO}/><rect x="10" y="30" width="34" height="10" rx="4" fill="#4fa3a5" ${FXO}/><rect x="6" y="33" width="7" height="12" rx="3" fill="#3f8a8c" ${FXO}/><rect x="41" y="33" width="7" height="12" rx="3" fill="#3f8a8c" ${FXO}/><rect x="13" y="38" width="28" height="7" rx="2" fill="#5bb5b7" ${FXO}/>`
  ),
  garden: fxRoom(
    '#cfeefd',
    '#8fd17a',
    `<circle cx="50" cy="13" r="6" fill="#ffd34d" ${FXO}/><rect x="16" y="28" width="5" height="19" rx="1" fill="#9a6a3c" ${FXO}/><circle cx="18.5" cy="21" r="10" fill="#5aa469" ${FXO}/><circle cx="14" cy="19" r="2" fill="#e8636b"/><circle cx="22" cy="24" r="2" fill="#e8636b"/><path d="M42 46v-9" stroke="#4f8f3f" stroke-width="2"/><circle cx="42" cy="34" r="3.5" fill="#f28cb1" ${FXO}/><circle cx="42" cy="34" r="1.3" fill="#ffd34d"/><path d="M50 46v-6" stroke="#4f8f3f" stroke-width="2"/><circle cx="50" cy="38" r="2.6" fill="#fff" ${FXO}/>`
  ),
  garage: fxRoom(
    '#e4e6ea',
    '#9aa0a8',
    `<rect x="8" y="10" width="48" height="36" rx="2" fill="#c7ccd3" ${FXO}/><path d="M8 19h48M8 28h48M8 37h48" stroke="#a9b0b9" stroke-width="2"/><rect x="14" y="30" width="36" height="14" rx="5" fill="#e8636b" ${FXO}/><path d="M19 30l4-7h18l4 7" fill="#f28c8f" ${FXO}/><circle cx="21" cy="45" r="4" fill="#4a3b35"/><circle cx="43" cy="45" r="4" fill="#4a3b35"/><circle cx="46" cy="35" r="1.6" fill="#ffd34d"/>`
  ),
  balcony: fxRoom(
    '#cfeefd',
    '#e9dcc7',
    `<circle cx="14" cy="13" r="5" fill="#ffd34d" ${FXO}/><path d="M36 12c2-3 7-3 8 0 3-1 6 1 5 4H34c-1-2 0-4 2-4z" fill="#fff" ${FXO}/><path d="M4 30h56" stroke="#4a3b35" stroke-width="3" stroke-linecap="round"/><path d="M10 30v16M18 30v16M26 30v16M34 30v16M42 30v16M50 30v16" stroke="#4a3b35" stroke-width="2"/><path d="M44 30v-6" stroke="#4f8f3f" stroke-width="2"/><circle cx="44" cy="21" r="4" fill="#f28cb1" ${FXO}/><rect x="39" y="24" width="10" height="6" rx="1" fill="#c98a4f" ${FXO}/>`
  ),
  basement: fxRoom(
    '#8f7e72',
    '#5f544c',
    `<path d="M2 14h60M2 26h60M2 38h60M14 2v12M34 2v12M54 2v12M24 14v12M44 14v12M14 26v12M34 26v12M54 26v12" stroke="#7b6b60" stroke-width="1.5"/><path d="M32 4v6" ${FXO}/><circle cx="32" cy="13" r="4" fill="#ffe08a" ${FXO}/><path d="M24 20l-3 3M40 20l3 3M32 21v4" stroke="#ffe08a" stroke-width="2" stroke-linecap="round"/><path d="M6 46V40h8v-6h8v-6h8v18z" fill="#b8763e" ${FXO}/><rect x="40" y="34" width="14" height="12" rx="1" fill="#d9b382" ${FXO}/><path d="M40 39h14" ${FXO}/>`
  ),
  attic: fxRoom(
    '#f3e2c4',
    '#c99f78',
    `<path d="M2 26L32 4l30 22" fill="none" stroke="#9a6a3c" stroke-width="4" stroke-linejoin="round"/><path d="M14 17v29M50 17v29" stroke="#b8763e" stroke-width="3"/><circle cx="32" cy="22" r="6" fill="#bfe3f7" ${FXO}/><path d="M26 22h12M32 16v12" ${FXO}/><rect x="20" y="36" width="12" height="10" rx="1" fill="#d9b382" ${FXO}/><rect x="28" y="30" width="10" height="7" rx="1" fill="#e9c995" ${FXO}/><path d="M40 46l4-9h6l4 9" fill="#fff" ${FXO}/>`
  ),
  office: fxRoom(
    '#e3ecf3',
    '#b69a7e',
    `<rect x="6" y="8" width="16" height="22" rx="1" fill="#c98a4f" ${FXO}/><path d="M6 15h16M6 22h16" ${FXO}/><rect x="9" y="10" width="3" height="5" fill="#e8636b"/><rect x="13" y="10" width="3" height="5" fill="#5aa469"/><rect x="10" y="17" width="3" height="5" fill="#7fa7e0"/><rect x="30" y="14" width="22" height="15" rx="2" fill="#3a3f4b" ${FXO}/><rect x="33" y="17" width="16" height="9" fill="#7fc8ef"/><path d="M41 29v4" ${FXO}/><rect x="26" y="33" width="32" height="5" rx="1.5" fill="#c98a4f" ${FXO}/><path d="M29 38v8M55 38v8" ${FXO}/>`
  ),
  // ---- things (WHAT) ----
  fridge: `<rect x="17" y="5" width="30" height="53" rx="6" fill="#eaf3f8" ${FXO}/><path d="M17 24h30" ${FXO}/><rect x="40" y="11" width="3" height="8" rx="1.5" fill="#8d9aa4"/><rect x="40" y="29" width="3" height="13" rx="1.5" fill="#8d9aa4"/><circle cx="25" cy="14" r="2.6" fill="#e8636b"/><rect x="23" y="31" width="7" height="5" rx="1" fill="#ffd34d" transform="rotate(-8 26 33)"/><path d="M21 58v2M43 58v2" ${FXO}/>`,
  tap: `<rect x="4" y="18" width="7" height="14" rx="2" fill="#b9c6cf" ${FXO}/><path d="M11 21h23a9 9 0 0 1 9 9v5h-8v-3a2 2 0 0 0-2-2H11z" fill="#d3dde3" ${FXO}/><path d="M24 21v-6" ${FXO}/><rect x="16" y="10" width="16" height="5" rx="2.5" fill="#d3dde3" ${FXO}/><path d="M39 40c-3 4-4.5 6.5-4.5 8.5a4.5 4.5 0 0 0 9 0c0-2-1.5-4.5-4.5-8.5z" fill="#5bb6ea" ${FXO}/>`,
  shower: `<path d="M12 4v10a8 8 0 0 0 8 8h10" fill="none" stroke="#8d9aa4" stroke-width="4" stroke-linecap="round"/><path d="M26 16h20l-3 9H29z" fill="#d3dde3" ${FXO}/><path d="M30 30l-2 6M36 30v7M42 30l2 6M33 41l-1 5M39 41l1 5M30 50l-1 5M36 49v6M42 50l1 5" stroke="#5bb6ea" stroke-width="2.4" stroke-linecap="round"/>`,
  toilet: `<rect x="13" y="6" width="22" height="16" rx="3" fill="#fff" ${FXO}/><rect x="26" y="9" width="6" height="3" rx="1.5" fill="#c9d4db"/><path d="M10 26h38c0 9-6 15-14 16l2 14H20l2-14c-8-2-12-8-12-16z" fill="#fff" ${FXO}/><path d="M10 26c4 3 34 3 38 0" fill="none" ${FXO}/><rect x="9" y="22" width="40" height="4" rx="2" fill="#eef2f4" ${FXO}/>`,
  sink: `<path d="M34 30V16a7 7 0 0 1 14 0v3" fill="none" stroke="#8d9aa4" stroke-width="4" stroke-linecap="round"/><path d="M26 30v-4M30 30v-4" stroke="#8d9aa4" stroke-width="3" stroke-linecap="round"/><rect x="4" y="30" width="56" height="8" rx="2" fill="#d9c3a5" ${FXO}/><path d="M14 38h36l-3 14H17z" fill="#c9d4db" ${FXO}/><ellipse cx="25" cy="45" rx="6" ry="2.5" fill="#fff" ${FXO}/>`,
  socket: `<rect x="11" y="11" width="42" height="42" rx="9" fill="#fff" ${FXO}/><circle cx="32" cy="32" r="13" fill="#eef1f3" ${FXO}/><circle cx="27" cy="32" r="2.6" fill="#4a3b35"/><circle cx="37" cy="32" r="2.6" fill="#4a3b35"/><path d="M32 19v3M32 42v3" stroke="#b9c6cf" stroke-width="2" stroke-linecap="round"/>`,
  door: `<rect x="15" y="5" width="34" height="54" rx="3" fill="#b8763e" ${FXO}/><rect x="20" y="10" width="24" height="18" rx="2" fill="#c98a4f" ${FXO}/><rect x="20" y="33" width="24" height="20" rx="2" fill="#c98a4f" ${FXO}/><circle cx="43" cy="31" r="2.6" fill="#ffd34d" ${FXO}/><path d="M10 59h44" ${FXO}/>`,
  window: `<rect x="9" y="8" width="46" height="40" rx="3" fill="#bfe3f7" ${FXO}/><path d="M32 8v40M9 28h46" ${FXO}/><path d="M14 20l4-5M38 20l4-5" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><rect x="5" y="48" width="54" height="6" rx="2" fill="#e9dcc7" ${FXO}/>`,
  bed: `<rect x="6" y="14" width="6" height="40" rx="2" fill="#b8763e" ${FXO}/><rect x="52" y="28" width="6" height="26" rx="2" fill="#b8763e" ${FXO}/><rect x="12" y="34" width="40" height="10" rx="2" fill="#fff" ${FXO}/><rect x="14" y="27" width="12" height="8" rx="4" fill="#fff" ${FXO}/><path d="M24 34h28v10H28c-3 0-4-3-4-5z" fill="#7fa7e0" ${FXO}/><path d="M12 44h40v6H12z" fill="#c98a4f" ${FXO}/>`,
  chair: `<rect x="20" y="6" width="5" height="52" rx="2" fill="#b8763e" ${FXO}/><rect x="40" y="32" width="5" height="26" rx="2" fill="#b8763e" ${FXO}/><rect x="25" y="10" width="15" height="4" rx="1" fill="#c98a4f" ${FXO}/><rect x="25" y="18" width="15" height="4" rx="1" fill="#c98a4f" ${FXO}/><rect x="18" y="31" width="30" height="6" rx="2" fill="#d9a441" ${FXO}/>`,
  table: `<rect x="5" y="20" width="54" height="7" rx="2" fill="#c98a4f" ${FXO}/><rect x="10" y="27" width="5" height="30" rx="1.5" fill="#b8763e" ${FXO}/><rect x="49" y="27" width="5" height="30" rx="1.5" fill="#b8763e" ${FXO}/><path d="M15 32h34" ${FXO}/><circle cx="26" cy="15" r="4" fill="#fff" ${FXO}/><rect x="38" y="10" width="6" height="10" rx="2" fill="#bfe3f7" ${FXO}/>`,
  lamp: `<path d="M20 8h24l7 22H13z" fill="#ffd966" ${FXO}/><path d="M18 18h28" stroke="#f2c14e" stroke-width="2"/><rect x="30" y="30" width="4" height="18" fill="#8d9aa4" ${FXO}/><path d="M20 56c0-5 5-8 12-8s12 3 12 8z" fill="#7a8a96" ${FXO}/><path d="M32 30v4" ${FXO}/>`,
  tv: `<path d="M24 4l8 8 8-8" fill="none" ${FXO}/><rect x="5" y="12" width="54" height="36" rx="5" fill="#3a3f4b" ${FXO}/><rect x="10" y="17" width="44" height="26" rx="3" fill="#7fc8ef"/><path d="M14 38l9-10 7 7 6-5 8 8" fill="none" stroke="#5aa469" stroke-width="2.4" stroke-linejoin="round"/><circle cx="46" cy="23" r="3" fill="#ffd34d"/><path d="M20 48l-3 8M44 48l3 8" ${FXO}/>`,
  bath: `<circle cx="20" cy="16" r="4" fill="#fff" ${FXO}/><circle cx="28" cy="11" r="3" fill="#fff" ${FXO}/><circle cx="34" cy="18" r="3.5" fill="#fff" ${FXO}/><path d="M6 26h52v6c0 10-8 16-18 16H24C14 48 6 42 6 32z" fill="#fff" ${FXO}/><path d="M4 26h56" stroke="#4a3b35" stroke-width="3" stroke-linecap="round"/><path d="M12 30h40" stroke="#bfe3f7" stroke-width="3" stroke-linecap="round"/><path d="M14 47l-3 9M50 47l3 9" stroke="#d9a441" stroke-width="3.5" stroke-linecap="round"/><path d="M50 26V14a5 5 0 0 1 10 0" fill="none" stroke="#8d9aa4" stroke-width="3" stroke-linecap="round"/>`,
  sofa: `<rect x="10" y="16" width="44" height="18" rx="6" fill="#4fa3a5" ${FXO}/><rect x="4" y="26" width="11" height="22" rx="5" fill="#3f8a8c" ${FXO}/><rect x="49" y="26" width="11" height="22" rx="5" fill="#3f8a8c" ${FXO}/><rect x="15" y="34" width="17" height="12" rx="3" fill="#5bb5b7" ${FXO}/><rect x="32" y="34" width="17" height="12" rx="3" fill="#5bb5b7" ${FXO}/><path d="M10 48v6M54 48v6" ${FXO}/>`,
  picture: `<path d="M22 14l10-9 10 9" fill="none" ${FXO}/><rect x="8" y="14" width="48" height="38" rx="2" fill="#d9a441" ${FXO}/><rect x="14" y="20" width="36" height="26" fill="#cfeefd" ${FXO}/><path d="M14 46l12-14 8 8 6-5 10 11z" fill="#5aa469" ${FXO}/><circle cx="42" cy="27" r="3.5" fill="#ffd34d"/>`,
  washer: `<rect x="10" y="5" width="44" height="54" rx="5" fill="#f4f6f8" ${FXO}/><path d="M10 16h44" ${FXO}/><circle cx="18" cy="10.5" r="2" fill="#7fa7e0"/><circle cx="25" cy="10.5" r="2" fill="#e8636b"/><rect x="36" y="8.5" width="13" height="4" rx="2" fill="#c9d4db"/><circle cx="32" cy="37" r="15" fill="#c9d4db" ${FXO}/><circle cx="32" cy="37" r="10" fill="#7fc8ef" ${FXO}/><path d="M24 39c3-3 6 2 9-1s5 1 7-1" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
  oven: `<rect x="9" y="5" width="46" height="54" rx="4" fill="#fff" ${FXO}/><path d="M9 17h46" ${FXO}/><circle cx="18" cy="11" r="2.6" fill="#4a3b35"/><circle cx="27" cy="11" r="2.6" fill="#4a3b35"/><circle cx="36" cy="11" r="2.6" fill="#4a3b35"/><rect x="42" y="9" width="8" height="4" rx="1" fill="#e8636b"/><rect x="15" y="23" width="34" height="27" rx="3" fill="#3a3f4b" ${FXO}/><path d="M19 39h26" stroke="#f2a65a" stroke-width="2.5" stroke-linecap="round"/><path d="M24 34c0-3 4-3 4-6M32 34c0-3 4-3 4-6" fill="none" stroke="#ffb35c" stroke-width="1.8" stroke-linecap="round"/><path d="M18 20h28" stroke="#8d9aa4" stroke-width="3" stroke-linecap="round"/>`,
  radiator: `<rect x="6" y="14" width="52" height="36" rx="4" fill="#f4f6f8" ${FXO}/>${[13, 21, 29, 37, 45]
    .map(x => `<rect x="${x}" y="17" width="6" height="30" rx="3" fill="#e3e8ec" ${FXO}/>`)
    .join(
      ''
    )}<path d="M10 50v6M54 50v6" ${FXO}/><circle cx="55" cy="11" r="3" fill="#e8636b" ${FXO}/><path d="M24 9c-2-2 2-3 0-5M32 9c-2-2 2-3 0-5M40 9c-2-2 2-3 0-5" fill="none" stroke="#f2a65a" stroke-width="1.8" stroke-linecap="round"/>`,
  fence: `<path d="M4 26h56M4 44h56" stroke="#9a6a3c" stroke-width="5" stroke-linecap="round"/>${[
    8, 22, 36, 50
  ]
    .map(x => `<path d="M${x} 58V16l3-6 3 6v42z" fill="#f4ecdf" ${FXO}/>`)
    .join('')}<path d="M2 58h60" stroke="#5aa469" stroke-width="3" stroke-linecap="round"/>`,
  // ---- tools (the shelf, Dec 2026: drawn like the rest) ----
  hammer: `<rect x="29" y="22" width="7" height="36" rx="3" fill="#c98a4f" ${FXO}/><path d="M14 10h30a6 6 0 0 1 6 6v4H38l-4 4h-4l-4-4H14l-6-5z" fill="#8d9aa4" ${FXO}/>`,
  screwdriver: `<rect x="23" y="4" width="18" height="26" rx="8" fill="#e8636b" ${FXO}/><path d="M29 10v14M35 10v14" stroke="#c94d55" stroke-width="2" stroke-linecap="round"/><rect x="27" y="30" width="10" height="5" rx="1.5" fill="#4a3b35"/><path d="M29 35h6v17l-3 7-3-7z" fill="#c9d4db" ${FXO}/>`,
  spanner: `<path d="M18 46l20-20" stroke="#4a3b35" stroke-width="11" stroke-linecap="round"/><path d="M18 46l20-20" stroke="#c9d4db" stroke-width="7" stroke-linecap="round"/><path d="M44 8a11 11 0 0 0-10 15l6 6a11 11 0 0 0 15-10l-7 2-6-6z" fill="#c9d4db" ${FXO}/><path d="M12 42a9 9 0 1 0 10 10l-6-2-2-6z" fill="#c9d4db" ${FXO}/>`,
  drill: `<path d="M10 16h30a8 8 0 0 1 8 8v2a8 8 0 0 1-8 8H10z" fill="#f2a65a" ${FXO}/><rect x="48" y="22" width="6" height="6" rx="1" fill="#4a3b35"/><path d="M54 25h7" stroke="#8d9aa4" stroke-width="3" stroke-linecap="round"/><path d="M20 34h12l2 14H18z" fill="#4a3b35" ${FXO}/><rect x="15" y="48" width="22" height="9" rx="2" fill="#f2a65a" ${FXO}/><rect x="16" y="20" width="14" height="10" rx="2" fill="#fff" opacity=".35"/>`,
  saw: `<path d="M8 18h34l14 26H22z" fill="#c9d4db" ${FXO}/><path d="M22 44l2 3 2-3 2 3 2-3 2 3 2-3 2 3 2-3 2 3 2-3 2 3 2-3 2 3 2-3" fill="none" stroke="#4a3b35" stroke-width="1.6" stroke-linejoin="round"/><path d="M4 14h12v16H4z" fill="#c98a4f" ${FXO}/><rect x="7" y="18" width="6" height="8" rx="2" fill="#f4ecdf"/>`,
  tape: `<rect x="8" y="14" width="34" height="34" rx="8" fill="#ffd34d" ${FXO}/><circle cx="25" cy="31" r="9" fill="#f2c14e" ${FXO}/><circle cx="25" cy="31" r="3" fill="#4a3b35"/><path d="M42 40h16v8H42" fill="#fff6c9" ${FXO}/><path d="M46 40v3M50 40v4M54 40v3" stroke="#4a3b35" stroke-width="1.4"/><rect x="56" y="38" width="3" height="12" rx="1" fill="#8d9aa4"/>`,
  brush: `<rect x="27" y="30" width="10" height="28" rx="4" fill="#c98a4f" ${FXO}/><rect x="24" y="22" width="16" height="9" rx="2" fill="#c9d4db" ${FXO}/><path d="M22 8h20v14H22z" fill="#5bb6ea" ${FXO}/><path d="M26 8v14M32 8v14M38 8v14" stroke="#3d93c7" stroke-width="1.4"/><path d="M22 8c0-3 2-4 5-4h10c3 0 5 1 5 4" fill="#5bb6ea" ${FXO}/>`,
  ladder: `<path d="M18 4l-6 56M46 4l6 56" stroke="#c98a4f" stroke-width="5" stroke-linecap="round"/><path d="M17 14h30M16 26h32M15 38h34M13.5 50h37" stroke="#b8763e" stroke-width="4" stroke-linecap="round"/><path d="M18 4l-6 56M46 4l6 56" fill="none" stroke="#4a3b35" stroke-width="1.2" opacity=".35"/>`,
  toolbox: `<path d="M24 20v-6h16v6" fill="none" stroke="#4a3b35" stroke-width="3" stroke-linejoin="round"/><rect x="6" y="20" width="52" height="32" rx="4" fill="#e8636b" ${FXO}/><path d="M6 32h52" ${FXO}/><rect x="28" y="28" width="8" height="8" rx="1.5" fill="#ffd34d" ${FXO}/><path d="M6 44h52" stroke="#c94d55" stroke-width="2"/>`,
  plunger: `<rect x="29" y="4" width="6" height="32" rx="3" fill="#c98a4f" ${FXO}/><path d="M14 52c0-10 8-16 18-16s18 6 18 16z" fill="#d64037" ${FXO}/><rect x="11" y="51" width="42" height="6" rx="3" fill="#b0302a" ${FXO}/>`,
  screw: `<path d="M18 12h28l-4 8H22z" fill="#c9d4db" ${FXO}/><path d="M27 15h10" stroke="#4a3b35" stroke-width="2.4" stroke-linecap="round"/><path d="M25 20h14v26l-7 12-7-12z" fill="#dfe6eb" ${FXO}/><path d="M25 26l14-3M25 33l14-3M25 40l14-3M27 47l10-2" stroke="#8d9aa4" stroke-width="1.8"/>`,
  hook: `<rect x="22" y="4" width="20" height="10" rx="3" fill="#c9d4db" ${FXO}/><circle cx="32" cy="9" r="1.6" fill="#4a3b35"/><path d="M32 14v18a10 10 0 1 1-12 9.5" fill="none" stroke="#4a3b35" stroke-width="7" stroke-linecap="round"/><path d="M32 14v18a10 10 0 1 1-12 9.5" fill="none" stroke="#d9a441" stroke-width="4" stroke-linecap="round"/>`,
  padlock: `<path d="M21 28V19a11 11 0 0 1 22 0v9" fill="none" stroke="#4a3b35" stroke-width="7"/><path d="M21 28V19a11 11 0 0 1 22 0v9" fill="none" stroke="#c9d4db" stroke-width="4"/><rect x="13" y="27" width="38" height="30" rx="5" fill="#ffd34d" ${FXO}/><circle cx="32" cy="39" r="3.5" fill="#4a3b35"/><path d="M32 41v7" stroke="#4a3b35" stroke-width="3" stroke-linecap="round"/>`,
  magnet: `<path d="M14 8v24a18 18 0 0 0 36 0V8H38v24a6 6 0 0 1-12 0V8z" fill="#d64037" ${FXO}/><path d="M14 8h12v9H14zM38 8h12v9H38z" fill="#dfe6eb" ${FXO}/><path d="M8 40l-4 2M8 48l-5 0M56 40l4 2M56 48h5" stroke="#5bb6ea" stroke-width="2" stroke-linecap="round"/>`,
  mousetrap: `<rect x="6" y="34" width="52" height="16" rx="3" fill="#d9a441" ${FXO}/><path d="M6 42h52" stroke="#c98a4f" stroke-width="1.6"/><path d="M16 34V22h22v12" fill="none" stroke="#8d9aa4" stroke-width="3" stroke-linejoin="round"/><path d="M42 34l6-8 8 8z" fill="#ffd34d" ${FXO}/><circle cx="48" cy="31" r="1.2" fill="#d9a441"/><circle cx="51" cy="32" r="1" fill="#d9a441"/>`,
  ext: `<path d="M26 10h8l10-4v6h-6" fill="none" stroke="#4a3b35" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><rect x="24" y="8" width="10" height="8" rx="2" fill="#3a3f4b" ${FXO}/><path d="M24 14c-8 2-12 8-12 16" fill="none" stroke="#4a3b35" stroke-width="3" stroke-linecap="round"/><rect x="18" y="16" width="22" height="42" rx="9" fill="#d64037" ${FXO}/><rect x="21" y="28" width="16" height="14" rx="2" fill="#fff" ${FXO}/><path d="M29 31c-3 3-3 6 0 8 3-2 3-5 0-8z" fill="#f2a65a"/>`
};
// a picture for a fix.e value: "@key" → the drawing (inline SVG), anything else as it is
const fixPic = v =>
  typeof v === 'string' && v[0] === '@' && FIX_ART[v.slice(1)]
    ? `<svg viewBox="0 0 64 64" class="fxsvg" aria-hidden="true">${FIX_ART[v.slice(1)]}</svg>`
    : v || '❔';
