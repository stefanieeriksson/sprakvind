// games/pet-pictures.js: one small drawing per pet verb (viewBox 0 0 48 48), for picture-mode buttons and the room.
//
// The verbs have the same ids in every language (eat, sleep, swim …), so these 40 drawings serve all of them.
// Picture mode (Pet → Advanced options → Buttons: Words / Pictures / Both) shows them on the answer buttons for
// players who don't read yet; with "Show what it says: Off" the pet's line is read aloud. After a right answer the
// room shows the verb's prop next to the pet: pet.js has hand-placed ones for a few verbs, the rest use these.
const PETPIC = {
  eat: '<path d="M8 24h32a16 12 0 0 1-32 0z" fill="#e4813b"/><path d="M12 24q12-8 24 0" fill="#f4c430"/><path d="M31 6l-6 15" stroke="#7a5a3a" stroke-width="3" stroke-linecap="round"/>',
  drink:
    '<path d="M15 10h18l-3 30H18z" fill="#d6ecf7" stroke="#5aa0c8" stroke-width="2"/><path d="M16.5 20h15l-2 18h-11z" fill="#7cc4ef"/><path d="M28 4l-3 22" stroke="#e0473a" stroke-width="2.5" stroke-linecap="round"/>',
  sleep:
    '<path d="M30 8a15 15 0 1 0 12 24a12 12 0 0 1-12-24z" fill="#f4c430"/><path d="M6 10h8l-8 9h8M16 4h5l-5 6h5" stroke="#5b6fa8" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  play: '<circle cx="24" cy="24" r="16" fill="#f4c430"/><path d="M24 8a16 16 0 0 1 0 32z" fill="#e0473a"/><path d="M8 24h32" stroke="#fff" stroke-width="3"/><circle cx="24" cy="24" r="16" fill="none" stroke="#b8861b" stroke-width="2"/>',
  run: '<path d="M16 16c4 0 6 5 10 6l10 3c3 1 5 3 5 6v4H13z" fill="#2f5fd0"/><path d="M12 35h30v4H12z" fill="#fff" stroke="#3b2f2f" stroke-width="1.5"/><path d="M3 20h8M2 27h9M4 34h6" stroke="#7d8fb3" stroke-width="2.6" stroke-linecap="round"/>',
  swim: '<circle cx="18" cy="18" r="5.5" fill="#f2b9a0"/><path d="M25 21q6-11 13-5" stroke="#f2b9a0" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M4 28q5-5 10 0t10 0t10 0t10 0" stroke="#2f8fd0" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M4 37q5-5 10 0t10 0t10 0t10 0" stroke="#7cc4ef" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
  wash: '<rect x="6" y="26" width="26" height="14" rx="5" fill="#f7a8c8"/><circle cx="33" cy="17" r="6.5" fill="#e3f2fb" stroke="#7fb8dd" stroke-width="1.6"/><circle cx="22" cy="12" r="4.5" fill="#e3f2fb" stroke="#7fb8dd" stroke-width="1.6"/><circle cx="40" cy="31" r="4" fill="#e3f2fb" stroke="#7fb8dd" stroke-width="1.6"/>',
  read: '<path d="M5 12l19 5 19-5v24l-19 5-19-5z" fill="#fff" stroke="#3f6fb0" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 17v24" stroke="#3f6fb0" stroke-width="2"/><path d="M9 20l11 3M9 26l11 3M28 23l11-3M28 29l11-3" stroke="#9ab3da" stroke-width="1.6"/>',
  listen:
    '<path d="M10 31v-7a14 14 0 0 1 28 0v7" stroke="#3b2f2f" stroke-width="3.5" fill="none"/><rect x="5" y="28" width="10" height="14" rx="3" fill="#8a4fc0"/><rect x="33" y="28" width="10" height="14" rx="3" fill="#8a4fc0"/>',
  rest: '<rect x="10" y="12" width="28" height="14" rx="5" fill="#86b886"/><rect x="5" y="22" width="38" height="12" rx="5" fill="#6fa36f"/><rect x="7" y="34" width="4" height="7" rx="1" fill="#7a5a3a"/><rect x="37" y="34" width="4" height="7" rx="1" fill="#7a5a3a"/>',
  dance:
    '<path d="M24 4v8" stroke="#3b2f2f" stroke-width="2"/><circle cx="24" cy="24" r="12" fill="#b9c3d6"/><path d="M12 24h24M24 12v24M14.5 18h19M14.5 30h19" stroke="#fff" stroke-width="1.6"/><path d="M5 41l4-4M43 41l-4-4M3 27h5M40 27h5" stroke="#f4c430" stroke-width="2.6" stroke-linecap="round"/>',
  walk: '<ellipse cx="15" cy="32" rx="6" ry="9" fill="#7a5a3a"/><circle cx="15" cy="19" r="3.2" fill="#7a5a3a"/><ellipse cx="33" cy="22" rx="6" ry="9" fill="#7a5a3a"/><circle cx="33" cy="9" r="3.2" fill="#7a5a3a"/>',
  shower:
    '<path d="M10 6h14v7" stroke="#8a8f98" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M13 14h22l-3 7H16z" fill="#8a8f98"/><path d="M18 26v5M24 26v7M30 26v5M21 36v5M27 36v5" stroke="#5aa0c8" stroke-width="2.6" stroke-linecap="round"/>',
  teeth:
    '<path d="M15 8c-7 0-9 7-7 13 2 6 2 15 6 17 3 1 3-8 6-8s3 9 6 8c4-2 4-11 6-17 2-6 0-13-7-13-3 0-4 2-5 2s-2-2-5-2z" fill="#fff" stroke="#3b2f2f" stroke-width="2"/><path d="M39 6v6M36 9h6" stroke="#5aa0c8" stroke-width="2.2" stroke-linecap="round"/>',
  cook: '<rect x="8" y="22" width="32" height="17" rx="4" fill="#8a8f98"/><path d="M3 25h5M40 25h5" stroke="#3b2f2f" stroke-width="3" stroke-linecap="round"/><rect x="6" y="19" width="36" height="5" rx="2" fill="#5f646d"/><path d="M18 15q-3-4 0-9M24 15q-3-4 0-9M30 15q-3-4 0-9" stroke="#b9c3d6" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
  draw: '<path d="M9 39l4-12 21-21 8 8-21 21z" fill="#f4c430" stroke="#3b2f2f" stroke-width="2" stroke-linejoin="round"/><path d="M9 39l4-12 8 8z" fill="#f2d2a9" stroke="#3b2f2f" stroke-width="2" stroke-linejoin="round"/><path d="M9 39l2-5 3 3z" fill="#3b2f2f"/><path d="M30 10l8 8" stroke="#e0473a" stroke-width="4"/>',
  sing: '<rect x="17" y="5" width="14" height="21" rx="7" fill="#5f646d"/><path d="M12 22a12 12 0 0 0 24 0" stroke="#3b2f2f" stroke-width="3" fill="none"/><path d="M24 34v8M17 42h14" stroke="#3b2f2f" stroke-width="3" stroke-linecap="round"/><path d="M39 7l3-4M41 14h5" stroke="#8a4fc0" stroke-width="2.6" stroke-linecap="round"/>',
  warm: '<path d="M24 3c4 8 13 12 13 23a13 13 0 0 1-26 0c0-6 4-10 6-14 1 5 3 7 4 7 0-6 0-11 3-16z" fill="#f08a2b"/><path d="M24 22c2 4 6 6 6 11a6 6 0 0 1-12 0c0-3 3-5 4-8 0 2 1 3 2 3z" fill="#f4c430"/>',
  snack:
    '<circle cx="24" cy="24" r="16" fill="#d9a066"/><circle cx="18" cy="18" r="2.6" fill="#5a3a22"/><circle cx="29" cy="19" r="2.6" fill="#5a3a22"/><circle cx="20" cy="29" r="2.6" fill="#5a3a22"/><circle cx="31" cy="30" r="2.2" fill="#5a3a22"/>',
  nap: '<rect x="5" y="20" width="38" height="19" rx="9.5" fill="#a9b8e0"/><path d="M13 29h22" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M32 6h8l-8 9h8" stroke="#5b6fa8" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  comb: '<rect x="5" y="13" width="38" height="9" rx="3" fill="#e0473a"/><path d="M9 22v15M14 22v15M19 22v15M24 22v15M29 22v15M34 22v15M39 22v11" stroke="#e0473a" stroke-width="3" stroke-linecap="round"/>',
  photo:
    '<rect x="5" y="14" width="38" height="25" rx="5" fill="#3b2f2f"/><rect x="16" y="9" width="13" height="7" rx="2" fill="#3b2f2f"/><circle cx="24" cy="27" r="8" fill="#7cc4ef" stroke="#fff" stroke-width="3"/><circle cx="37" cy="20" r="2" fill="#f4c430"/>',
  call: '<path d="M14 6c3 0 6 7 6 9s-4 3-4 5c0 4 8 12 12 12 2 0 3-4 5-4s9 3 9 6c0 4-4 8-8 8C20 42 6 28 6 14c0-4 4-8 8-8z" fill="#2f9a46"/>',
  plant:
    '<path d="M14 30h20l-3 12H17z" fill="#c4683f"/><path d="M24 30V15" stroke="#2f9a46" stroke-width="3"/><path d="M24 21c-8 0-12-6-12-11 6 0 12 4 12 11zM24 16c0-6 6-11 12-11 0 6-6 11-12 11z" fill="#4fb35f"/>',
  story:
    '<rect x="10" y="5" width="28" height="37" rx="3" fill="#8a4fc0"/><rect x="10" y="5" width="5" height="37" fill="#6c3a99"/><path d="M27 15l2.4 5 5.4.6-4 3.7 1.1 5.4-4.9-2.8-4.9 2.8 1.1-5.4-4-3.7 5.4-.6z" fill="#f4c430"/>',
  water:
    '<path d="M9 20h21v19H9z" fill="#2f8fd0"/><path d="M30 25l12-9" stroke="#2f8fd0" stroke-width="4" stroke-linecap="round"/><path d="M9 24c-6 0-6 11 0 11" stroke="#2f8fd0" stroke-width="3" fill="none"/><path d="M43 21v4M45 28v4M41 28v4" stroke="#7cc4ef" stroke-width="2.2" stroke-linecap="round"/>',
  dress: '<path d="M16 7L5 13l4 9 5-2v21h20V20l5 2 4-9-11-6c-1 3-4 5-8 5s-7-2-8-5z" fill="#e0473a"/>',
  sunbathe:
    '<circle cx="24" cy="24" r="10" fill="#f4c430"/><path d="M24 4v6M24 38v6M4 24h6M38 24h6M10 10l4 4M34 34l4 4M38 10l-4 4M14 34l-4 4" stroke="#f08a2b" stroke-width="3" stroke-linecap="round"/>',
  stretch:
    '<circle cx="24" cy="9" r="4.6" fill="#3b2f2f"/><path d="M24 14v14M24 28l-7 13M24 28l7 13M24 19L9 8M24 19l15-11" stroke="#3b2f2f" stroke-width="3.6" stroke-linecap="round"/>',
  hug: '<path d="M24 41S5 30 5 17a9.5 9.5 0 0 1 19-3 9.5 9.5 0 0 1 19 3c0 13-19 24-19 24z" fill="#e0473a"/>',
  write:
    '<rect x="7" y="5" width="25" height="35" rx="2" fill="#fff" stroke="#8a8f98" stroke-width="2"/><path d="M12 13h15M12 19h15M12 25h10" stroke="#9ab3da" stroke-width="2"/><path d="M26 42l2-7 12-12 5 5-12 12z" fill="#2f5fd0" stroke="#1d3f8f" stroke-width="1.2" stroke-linejoin="round"/>',
  bike: '<circle cx="12" cy="32" r="8" fill="none" stroke="#3b2f2f" stroke-width="3"/><circle cx="36" cy="32" r="8" fill="none" stroke="#3b2f2f" stroke-width="3"/><path d="M12 32l8-14h12l4 14M20 18l6 14H12M28 12h6" stroke="#e0473a" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"/>',
  jump: '<path d="M24 5v19M15 14l9-9 9 9" stroke="#2f9a46" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 34h34" stroke="#3b2f2f" stroke-width="3.6" stroke-linecap="round"/><path d="M12 34l-3 8M36 34l3 8" stroke="#3b2f2f" stroke-width="3" stroke-linecap="round"/>',
  hide: '<path d="M5 22l6-8h26l6 8z" fill="#d9b48a"/><rect x="5" y="22" width="38" height="19" rx="3" fill="#c49a6c"/><circle cx="18" cy="15" r="3.4" fill="#fff" stroke="#3b2f2f" stroke-width="1.5"/><circle cx="30" cy="15" r="3.4" fill="#fff" stroke="#3b2f2f" stroke-width="1.5"/><circle cx="18" cy="15" r="1.4" fill="#3b2f2f"/><circle cx="30" cy="15" r="1.4" fill="#3b2f2f"/>',
  tidy: '<path d="M33 3L22 26" stroke="#7a5a3a" stroke-width="3.6" stroke-linecap="round"/><path d="M14 23l15 7-6 14c-7-2-12-6-13-11z" fill="#f4c430"/><path d="M13 35l7 4M16 29l9 4" stroke="#c49a2c" stroke-width="1.6"/>',
  nose: '<path d="M7 24h34v17H7z" fill="#7cc4ef"/><path d="M17 24c0-8 5-15 7-17 2 2 7 9 7 17" fill="#fff" stroke="#b9c3d6" stroke-width="1.6"/>',
  taste:
    '<ellipse cx="18" cy="16" rx="9" ry="11" fill="#b9c3d6"/><path d="M23 25l16 17" stroke="#b9c3d6" stroke-width="5" stroke-linecap="round"/><ellipse cx="16" cy="13" rx="3" ry="4" fill="#fff" opacity=".7"/>',
  relax:
    '<path d="M5 22a19 15 0 0 1 38 0z" fill="#e0473a"/><path d="M11.3 22a6.3 4 0 0 1 12.7 0a6.3 4 0 0 1 12.7 0" fill="#fff" opacity=".55"/><path d="M24 22v20" stroke="#7a5a3a" stroke-width="3"/><path d="M14 42h20" stroke="#e8c98a" stroke-width="3" stroke-linecap="round"/>',
  paint:
    '<path d="M24 6C12 6 4 14 4 24s8 18 18 18c4 0 4-4 2-6s0-6 4-6h6c6 0 10-4 10-10C44 12 36 6 24 6z" fill="#f2d2a9" stroke="#c9a77a" stroke-width="1.5"/><circle cx="14" cy="22" r="3.6" fill="#e0473a"/><circle cx="20" cy="13" r="3.6" fill="#2f5fd0"/><circle cx="31" cy="13" r="3.6" fill="#2f9a46"/><circle cx="37" cy="21" r="3.6" fill="#f4c430"/>',
  breakfast:
    '<path d="M24 7c10 0 19 6 17 15s4 16-6 18-21 2-25-6S10 7 24 7z" fill="#fff" stroke="#e4d6c0" stroke-width="2"/><circle cx="24" cy="25" r="7.5" fill="#f4c430"/>'
};
// verbs whose pictures look alike: in picture mode two of them are never choices at the same time
const PICNEAR = [
  ['sleep', 'nap', 'rest', 'relax'],
  ['eat', 'snack', 'breakfast', 'taste', 'cook'],
  ['draw', 'paint', 'write'],
  ['wash', 'shower'],
  ['read', 'story'],
  ['water', 'plant'],
  ['listen', 'sing', 'dance'],
  ['sunbathe', 'warm', 'relax'],
  ['run', 'walk', 'jump', 'stretch']
];
const picNear = (a, b) => PICNEAR.some(g => g.includes(a) && g.includes(b));
const petPics = () => hideOf('pet', 'btn'); // 'words' | 'pics' | 'both'
const petPicSvg = k =>
  PETPIC[k] ? `<span class="ppic" aria-hidden="true"><svg viewBox="0 0 48 48">${PETPIC[k]}</svg></span>` : '';
// yes / no for the pet's "tells you about its day" questions, as pictures
const PETYES =
  '<span class="ppic" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="#2f9a46"/><path d="M15 25l6 6 12-13" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
const PETNO =
  '<span class="ppic" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="#e0473a"/><path d="M17 17l14 14M31 17L17 31" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/></svg></span>';
