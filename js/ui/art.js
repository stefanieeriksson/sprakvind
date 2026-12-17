// ui/art.js: Drawn creatures and people, the same for a word every time (seeded by the word); the plants are in ui/plants.js.

// ---------- drawn creatures: one per word, the same every time (seeded by the word) ----------
function rng(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}
const f1 = n => Math.round(n * 10) / 10;
function eyes(x1, x2, y, s, mood) {
  if (mood === 'sleepy')
    return `<path d="M${x1 - s} ${y}q${s} ${s * 0.9} ${2 * s} 0M${x2 - s} ${y}q${s} ${s * 0.9} ${2 * s} 0" fill="none" stroke="#2a1d16" stroke-width="1.3" stroke-linecap="round"/>`;
  let e = `<circle cx="${x1}" cy="${y}" r="${s}" fill="#fff"/><circle cx="${x2}" cy="${y}" r="${s}" fill="#fff"/><circle cx="${f1(x1 + s * 0.25)}" cy="${f1(y + s * 0.15)}" r="${f1(s * 0.55)}" fill="#2a1d16"/><circle cx="${f1(x2 + s * 0.25)}" cy="${f1(y + s * 0.15)}" r="${f1(s * 0.55)}" fill="#2a1d16"/>`;
  if (mood === 'grumpy')
    e += `<path d="M${x1 - s * 1.2} ${f1(y - s * 1.5)}l${f1(s * 2.2)} ${f1(s * 0.9)}M${x2 + s * 1.2} ${f1(y - s * 1.5)}l${f1(-s * 2.2)} ${f1(s * 0.9)}" stroke="#2a1d16" stroke-width="1.4" stroke-linecap="round"/>`;
  return e;
}
function critArt(c, lv, sleepy, grumpy) {
  const r = rng(seedId(c) + '~'),
    h = ((fam(c.o).hue + (r() * 50 - 25) + 360) % 360) | 0;
  const body = `hsl(${h} ${sleepy ? 22 : 64}% ${sleepy ? 66 : 60}%)`,
    dark = `hsl(${h} ${sleepy ? 18 : 55}% ${sleepy ? 48 : 40}%)`,
    belly = `hsl(${h} ${sleepy ? 20 : 70}% ${sleepy ? 82 : 86}%)`;
  const mood = sleepy ? 'sleepy' : grumpy ? 'grumpy' : '',
    shadow = '<ellipse cx="30" cy="65" rx="15" ry="2.8" fill="rgba(0,0,0,.16)"/>';
  const mouth = (x, y) =>
    mood === 'sleepy'
      ? `<circle cx="${x}" cy="${y + 1}" r="1.2" fill="#2a1d16"/>`
      : mood === 'grumpy'
        ? `<path d="M${x - 3} ${y + 2}q3-2.6 6 0" fill="none" stroke="#2a1d16" stroke-width="1.3" stroke-linecap="round"/>`
        : `<path d="M${x - 3} ${y}q3 3 6 0" fill="none" stroke="#2a1d16" stroke-width="1.3" stroke-linecap="round"/>`;
  const zz = sleepy
    ? '<text x="44" y="20" font-size="9" font-weight="800" fill="#7d8fb3" font-family="Manrope,system-ui">z</text><text x="50" y="13" font-size="6.5" font-weight="800" fill="#7d8fb3" font-family="Manrope,system-ui">z</text>'
    : '';
  const EGG =
    'M30 22C42 22 46.5 42 46.5 49.5C46.5 58.8 39.5 64 30 64C20.5 64 13.5 58.8 13.5 49.5C13.5 42 18 22 30 22Z';
  const spots = () => {
    let s = '';
    for (let i = 0; i < 4; i++)
      s += `<ellipse cx="${f1(19 + r() * 22)}" cy="${f1(30 + r() * 28)}" rx="${f1(2 + r() * 2.6)}" ry="${f1(1.6 + r() * 2)}" fill="${body}" opacity=".85"/>`;
    return s;
  };
  if (lv === 'need') {
    const sp = spots();
    return (
      shadow +
      `<path d="${EGG}" fill="#fbf3e4" stroke="${dark}" stroke-width="1"/>${sp}<path d="M22 32c2-4 5-6 8-6.5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>`
    );
  }
  if (lv === 'shaky')
    return (
      shadow +
      `<circle cx="30" cy="42" r="11.5" fill="${body}" stroke="${dark}" stroke-width="1"/>${eyes(26, 34, 41, 2.6, mood)}${mouth(30, 46)}<path d="M13.5 49.5C13.5 58.8 20.5 64 30 64S46.5 58.8 46.5 49.5L46.5 46L41.5 50L36.5 45L31.5 50L26.5 45L21.5 50L16.5 46L13.5 46Z" fill="#fbf3e4" stroke="${dark}" stroke-width="1"/>` +
      zz
    );
  const big = lv === 'solid',
    k = (r() * 4) | 0,
    rx = big ? 17 : 13.5,
    ry = big ? 17.5 : 14,
    cy = big ? 45 : 48,
    top = cy - ry;
  let ears = '';
  if (k === 0)
    ears = `<path d="M${30 - rx * 0.6} ${top + 5}L${30 - rx * 0.75} ${top - (big ? 9 : 6)}L${30 - rx * 0.15} ${top + 1}ZM${30 + rx * 0.6} ${top + 5}L${30 + rx * 0.75} ${top - (big ? 9 : 6)}L${30 + rx * 0.15} ${top + 1}Z" fill="${body}" stroke="${dark}" stroke-width="1"/>`;
  else if (k === 1)
    ears = `<circle cx="${30 - rx * 0.62}" cy="${top + 3}" r="${big ? 5.5 : 4}" fill="${body}" stroke="${dark}" stroke-width="1"/><circle cx="${30 + rx * 0.62}" cy="${top + 3}" r="${big ? 5.5 : 4}" fill="${body}" stroke="${dark}" stroke-width="1"/>`;
  else if (k === 2)
    ears = `<path d="M27 ${top + 1}Q24 ${top - 6} 21 ${top - 9}M33 ${top + 1}Q36 ${top - 6} 39 ${top - 9}" stroke="${dark}" stroke-width="1.3" fill="none"/><circle cx="21" cy="${top - 9}" r="2.4" fill="${belly}" stroke="${dark}" stroke-width=".8"/><circle cx="39" cy="${top - 9}" r="2.4" fill="${belly}" stroke="${dark}" stroke-width=".8"/>`;
  else
    ears = `<path d="M${30 - rx * 0.45} ${top + 3}q-3-7 1-11q0 6 4 9ZM${30 + rx * 0.45} ${top + 3}q3-7-1-11q0 6-4 9Z" fill="#f1e3c2" stroke="${dark}" stroke-width=".9"/>`;
  const tail =
    big && r() < 0.7
      ? `<path d="M${30 + rx - 2} ${cy + 6}q10 2 9-8" stroke="${dark}" stroke-width="3" fill="none" stroke-linecap="round"/>`
      : '';
  const feet = `<ellipse cx="${30 - rx * 0.45}" cy="${cy + ry - 1}" rx="4.2" ry="2.6" fill="${dark}"/><ellipse cx="${30 + rx * 0.45}" cy="${cy + ry - 1}" rx="4.2" ry="2.6" fill="${dark}"/>`;
  const arms = big
    ? `<path d="M${30 - rx + 1} ${cy + 2}q-5 3-4 7M${30 + rx - 1} ${cy + 2}q5 3 4 7" stroke="${dark}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
    : '';
  const cheeks =
    mood === 'sleepy'
      ? ''
      : `<circle cx="${30 - rx * 0.55}" cy="${cy - 1}" r="2" fill="#ff8fa3" opacity=".55"/><circle cx="${30 + rx * 0.55}" cy="${cy - 1}" r="2" fill="#ff8fa3" opacity=".55"/>`;
  return (
    shadow +
    tail +
    feet +
    ears +
    `<ellipse cx="30" cy="${cy}" rx="${rx}" ry="${ry}" fill="${body}" stroke="${dark}" stroke-width="1"/><ellipse cx="30" cy="${cy + ry * 0.35}" rx="${f1(rx * 0.55)}" ry="${f1(ry * 0.45)}" fill="${belly}"/>` +
    arms +
    eyes(f1(30 - rx * 0.32), f1(30 + rx * 0.32), f1(cy - ry * 0.25), big ? 3 : 2.6, mood) +
    cheeks +
    mouth(30, f1(cy + ry * 0.05)) +
    zz
  );
}
function personArt(seed) {
  const r = rng('p' + seed),
    sk = ['#f1c9a5', '#e0ac85', '#c68a5e', '#8d5a3b', '#f6d7bf'][(r() * 5) | 0],
    hc = ['#2b1d16', '#5a3720', '#a0612f', '#d8b066', '#7b7b7b', '#1c1c1c'][(r() * 6) | 0];
  const sh = `hsl(${(r() * 360) | 0} 55% 52%)`,
    st = (r() * 3) | 0;
  const hair =
    st === 0
      ? `<path d="M17 30c0-10 6-15 13-15s13 5 13 15c-2-4-6-7-13-7s-11 3-13 7z" fill="${hc}"/>`
      : st === 1
        ? `<path d="M16 34c-1-12 5-19 14-19s15 7 14 19c-1 6-1 10 1 14h-6c-1-5 0-10 0-14-3-4-6-6-9-6s-6 2-9 6c0 4 1 9 0 14h-6c2-4 2-8 1-14z" fill="${hc}"/>`
        : `<circle cx="30" cy="14" r="5" fill="${hc}"/><path d="M17 30c0-10 6-15 13-15s13 5 13 15c-3-5-7-7-13-7s-10 2-13 7z" fill="${hc}"/>`;
  return `<ellipse cx="30" cy="66" rx="17" ry="2.6" fill="rgba(0,0,0,.14)"/><path d="M11 66c0-12 8-19 19-19s19 7 19 19z" fill="${sh}"/><rect x="26" y="40" width="8" height="8" rx="3" fill="${sk}"/><circle cx="30" cy="31" r="12" fill="${sk}"/>${hair}${eyes(25.5, 34.5, 32, 1.9, '')}<path d="M26.5 37q3.5 3 7 0" fill="none" stroke="#2a1d16" stroke-width="1.2" stroke-linecap="round"/>`;
}
const artOf = (c, big) =>
  S.colv === 'creatures'
    ? critArt(c, wordLv(c), wilt(c) && wordLv(c) !== 'need', false)
    : plantArt(c, wordLv(c), wilt(c) && wordLv(c) !== 'need');
const STAGE = {
  garden: { need: 'Seed', shaky: 'Sprout', getting: 'Young plant', solid: 'In flower' },
  creatures: { need: 'Egg', shaky: 'Hatchling', getting: 'Youngster', solid: 'Fully grown' }
};
const stageN = c => STAGE[S.colv === 'creatures' ? 'creatures' : 'garden'][wordLv(c)];
