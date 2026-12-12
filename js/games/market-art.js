// games/market-art.js: drawn pictures for the goods shops' shelves (Dec 2026), in the fix-it service's style.
//
// 64 × 64 SVG, the same outline (FXO in games/market-fix-art.js), single objects on no background. A drawing is found
// by the item's emoji (GOODS_EMO), so the language files don't change, the shelf keeps its emoji sort (SHELF_ORDER in
// games/market.js) and the word cards elsewhere keep their emoji. Items with no drawing yet show their emoji.
// Done: the Café. Next, one shop at a time: pets & farm, fruit & veg, household, the stationer's.
// Pairs that are easy to mix up are drawn apart on purpose: coffee (tall mug, dark) / tea (low cup, amber, tea-bag
// tag), muffin (paper case, dome, berries) / cake (a layered slice), sandwich (a cut triangle with filling) / bread
// (a whole scored loaf).
const GOODS_ART = {
  // ---- the Café ----
  coffee: `<path d="M24 10c-2 3 2 4 0 7M32 8c-2 3 2 4 0 7M40 10c-2 3 2 4 0 7" fill="none" stroke="#b9a99a" stroke-width="2" stroke-linecap="round"/><path d="M44 28h4a7 7 0 0 1 0 14h-4" fill="none" ${FXO}/><path d="M16 22h28v24a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8z" fill="#fff" ${FXO}/><ellipse cx="30" cy="22" rx="14" ry="3.5" fill="#6b3e26" ${FXO}/><path d="M20 34h20" stroke="#e8636b" stroke-width="3" stroke-linecap="round"/><path d="M10 56h40" stroke="#4a3b35" stroke-width="2.4" stroke-linecap="round"/>`,
  tea: `<path d="M27 16c-2 3 2 4 0 7M35 14c-2 3 2 4 0 7" fill="none" stroke="#b9a99a" stroke-width="2" stroke-linecap="round"/><path d="M48 32h2a6 6 0 0 1 0 12h-3" fill="none" ${FXO}/><path d="M12 28h38c0 12-8 20-19 20S12 40 12 28z" fill="#fff" ${FXO}/><ellipse cx="31" cy="28" rx="19" ry="3.5" fill="#d9893b" ${FXO}/><path d="M18 28c-2 6-3 12-4 16" stroke="#4a3b35" stroke-width="1.4" fill="none"/><rect x="9" y="42" width="8" height="9" rx="1.5" fill="#ffd34d" ${FXO}/><ellipse cx="31" cy="53" rx="24" ry="4" fill="#f4f6f8" ${FXO}/>`,
  juice: `<path d="M38 4l6 2-4 12" fill="none" stroke="#e8636b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 18l4-6h16l4 6z" fill="#ffc46b" ${FXO}/><rect x="18" y="18" width="24" height="40" rx="2" fill="#ffb347" ${FXO}/><circle cx="30" cy="38" r="8" fill="#ffd34d" ${FXO}/><path d="M30 30v16M22 38h16M24.5 32.5l11 11M35.5 32.5l-11 11" stroke="#f2a65a" stroke-width="1.4"/><circle cx="30" cy="38" r="2" fill="#fff6c9"/>`,
  bread: `<path d="M6 40c0-12 11-20 26-20s26 8 26 20v6a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" fill="#d9a35b" ${FXO}/><path d="M18 26l-5 10M28 23l-5 12M38 23l-5 12M48 26l-5 10" stroke="#f3d29b" stroke-width="3" stroke-linecap="round"/><path d="M8 44h48" stroke="#b8763e" stroke-width="1.6"/>`,
  egg: `<ellipse cx="32" cy="26" rx="12" ry="15" fill="#fff8ea" ${FXO}/><path d="M26 18c1-3 3-5 5-5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M16 34h32c0 8-7 13-16 13S16 42 16 34z" fill="#e8636b" ${FXO}/><path d="M26 47h12l3 9H23z" fill="#e8636b" ${FXO}/><path d="M20 56h24" stroke="#4a3b35" stroke-width="2.4" stroke-linecap="round"/>`,
  sandwich: `<path d="M8 52L32 10l24 42z" fill="#f3d29b"/><path d="M18.3 34h27.4l2.3 4H16z" fill="#7cc46a"/><path d="M16 38h32l2.3 4H13.7z" fill="#e8636b"/><path d="M13.7 42h36.6l1.7 3H12z" fill="#ffd34d"/><path d="M18.3 34c3-2 4 2 7 0s4 2 7 0 4 2 7 0 4 2 6.4 0" fill="none" stroke="#4f8f3f" stroke-width="1.6"/><path d="M8 52L32 10l24 42z" fill="none" stroke="#d9a35b" stroke-width="5" stroke-linejoin="round"/><path d="M8 52L32 10l24 42z" fill="none" ${FXO}/>`,
  scone: `<path d="M10 38c0-6 5-10 22-10s22 4 22 10v8c0 4-10 7-22 7s-22-3-22-7z" fill="#e2b06c" ${FXO}/><path d="M10 40c6 3 38 3 44 0" fill="none" stroke="#c98a4f" stroke-width="1.8"/><path d="M16 30c2-9 26-9 32 0-4 3-28 3-32 0z" fill="#fff" ${FXO}/><path d="M22 27c2-3 18-3 20 0-3 2-17 2-20 0z" fill="#d64037" ${FXO}/>`,
  croissant: `<path d="M8 40c2-10 8-16 14-18l6 20c-6 3-14 2-20-2z" fill="#e2a24f" ${FXO}/><path d="M56 40c-2-10-8-16-14-18l-6 20c6 3 14 2 20-2z" fill="#e2a24f" ${FXO}/><path d="M22 22c6-6 14-6 20 0l-4 22c-4 2-8 2-12 0z" fill="#efb866" ${FXO}/><path d="M27 26l3 14M37 26l-3 14" stroke="#c98a4f" stroke-width="1.6"/><path d="M14 32l6 6M50 32l-6 6" stroke="#c98a4f" stroke-width="1.6"/>`,
  biscuit: `<circle cx="32" cy="32" r="22" fill="#d9a35b" ${FXO}/><circle cx="32" cy="32" r="18" fill="none" stroke="#e8bf7a" stroke-width="2"/><circle cx="24" cy="24" r="3" fill="#5a3826"/><circle cx="38" cy="22" r="2.6" fill="#5a3826"/><circle cx="42" cy="36" r="3" fill="#5a3826"/><circle cx="28" cy="40" r="2.8" fill="#5a3826"/><circle cx="33" cy="31" r="2" fill="#5a3826"/><circle cx="20" cy="34" r="2" fill="#5a3826"/>`,
  muffin: `<path d="M14 34h36l-5 22H19z" fill="#7fc8ef" ${FXO}/><path d="M22 34l2 22M30 34v22M38 34l-2 22M45 34l-3 22" stroke="#5aa6d1" stroke-width="1.6"/><path d="M11 34c0-12 9-20 21-20s21 8 21 20c-1 3-41 3-42 0z" fill="#b5773f" ${FXO}/><circle cx="22" cy="26" r="2.6" fill="#5b4a9e"/><circle cx="31" cy="21" r="2.6" fill="#5b4a9e"/><circle cx="40" cy="25" r="2.6" fill="#5b4a9e"/><circle cx="34" cy="30" r="2.4" fill="#5b4a9e"/><circle cx="25" cy="31" r="2.2" fill="#5b4a9e"/>`,
  cake: `<path d="M8 30l40-14 8 8v26L16 56l-8-6z" fill="#fff6ef" ${FXO}/><path d="M8 30l40-14 8 8-40 14z" fill="#fff" ${FXO}/><path d="M16 38v18" ${FXO}/><path d="M16 44l40-12M16 50l40-12" stroke="#f28cb1" stroke-width="3"/><path d="M8 36l8 2M8 42l8 2" stroke="#f28cb1" stroke-width="3"/><path d="M40 16c0-5 5-7 8-4 3-3 8 0 6 5-2 4-7 5-9 5-3 0-5-2-5-6z" fill="#d64037" ${FXO}/><path d="M46 10l2-4" stroke="#5aa469" stroke-width="2" stroke-linecap="round"/>`,
  'ice cream': `<path d="M20 30h24L32 60z" fill="#e2a24f" ${FXO}/><path d="M24 34l14 12M28 30l12 10M40 34l-14 12M36 30l-11 10" stroke="#c98a4f" stroke-width="1.6"/><circle cx="25" cy="24" r="9" fill="#f28cb1" ${FXO}/><circle cx="39" cy="24" r="9" fill="#b8e6c9" ${FXO}/><circle cx="32" cy="14" r="8" fill="#fff6ea" ${FXO}/><circle cx="32" cy="5" r="2.6" fill="#d64037"/>`,
  soup: `<path d="M24 12c-2 3 2 4 0 7M32 10c-2 3 2 4 0 7M40 12c-2 3 2 4 0 7" fill="none" stroke="#b9a99a" stroke-width="2" stroke-linecap="round"/><path d="M50 30l8-14" stroke="#8d9aa4" stroke-width="3.5" stroke-linecap="round"/><path d="M6 30h52c0 14-12 24-26 24S6 44 6 30z" fill="#fff" ${FXO}/><ellipse cx="32" cy="30" rx="26" ry="5" fill="#f2a65a" ${FXO}/><circle cx="24" cy="30" r="1.8" fill="#5aa469"/><circle cx="36" cy="29" r="1.8" fill="#e8636b"/><circle cx="42" cy="31" r="1.5" fill="#5aa469"/>`,
  salad: `<path d="M12 26c2-8 8-6 10-2 2-7 9-8 12-2 3-6 11-5 12 2 5-2 9 2 7 6H11c-2-2-1-4 1-4z" fill="#7cc46a" ${FXO}/><circle cx="24" cy="26" r="4" fill="#e8636b" ${FXO}/><circle cx="40" cy="25" r="4" fill="#e8636b" ${FXO}/><circle cx="32" cy="28" r="3.5" fill="#d8f0c8" ${FXO}/><path d="M6 30h52c0 14-12 24-26 24S6 44 6 30z" fill="#fff" ${FXO}/><path d="M12 36h40" stroke="#bfe3f7" stroke-width="2.4" stroke-linecap="round"/>`,
  pizza: `<circle cx="32" cy="32" r="25" fill="#e2a24f" ${FXO}/><circle cx="32" cy="32" r="20" fill="#ffd34d"/><path d="M32 12v40M12 32h40M18 18l28 28M46 18L18 46" stroke="#e2a24f" stroke-width="1.6"/><circle cx="24" cy="24" r="3.6" fill="#d64037"/><circle cx="40" cy="24" r="3.6" fill="#d64037"/><circle cx="24" cy="40" r="3.6" fill="#d64037"/><circle cx="40" cy="40" r="3.6" fill="#d64037"/><circle cx="32" cy="32" r="3.2" fill="#d64037"/><path d="M33 18l2-2M18 33l-2 2M44 34l2 1" stroke="#5aa469" stroke-width="2" stroke-linecap="round"/>`,
  hamburger: `<path d="M8 28c0-10 11-16 24-16s24 6 24 16z" fill="#e2a24f" ${FXO}/><path d="M20 18l2-1M30 15l2 0M40 18l2 1M26 22l2-1M36 22l2 0" stroke="#fff6ea" stroke-width="2" stroke-linecap="round"/><path d="M6 31c4-4 6 2 10-1s6 2 10-1 6 2 10-1 6 2 10-1 6 2 12 0" fill="none" stroke="#5aa469" stroke-width="4" stroke-linecap="round"/><path d="M10 34h44l-4 5H14z" fill="#ffd34d" ${FXO}/><rect x="8" y="37" width="48" height="8" rx="4" fill="#7a4a2a" ${FXO}/><path d="M8 46h48v4a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z" fill="#e2a24f" ${FXO}/>`,
  pancake: `<ellipse cx="32" cy="52" rx="26" ry="5" fill="#f4f6f8" ${FXO}/><rect x="10" y="40" width="44" height="9" rx="4.5" fill="#e2b06c" ${FXO}/><rect x="11" y="31" width="42" height="9" rx="4.5" fill="#e8bf7a" ${FXO}/><rect x="12" y="22" width="40" height="9" rx="4.5" fill="#e2b06c" ${FXO}/><path d="M18 24c6 2 22 2 28 0v6c-2 0-3 5-5 5s-2-5-4-5-2 8-4 8-2-8-5-8-2 4-4 4-1-4-6-4z" fill="#b5651d" opacity=".9"/><rect x="27" y="15" width="10" height="8" rx="1.5" fill="#ffe08a" ${FXO}/>`,
  sausage: `<ellipse cx="32" cy="44" rx="27" ry="9" fill="#f4f6f8" ${FXO}/><path d="M12 38c4-14 36-14 40 0 1 4-3 6-6 4-6-6-22-6-28 0-3 2-7 0-6-4z" fill="#c4583e" ${FXO}/><path d="M22 30l3 4M30 28l2 4M38 29l2 4M45 32l1 3" stroke="#8a3524" stroke-width="2" stroke-linecap="round"/><path d="M18 34c4-3 8 1 12-2s8 1 12-2" fill="none" stroke="#ffd34d" stroke-width="2.2" stroke-linecap="round"/>`,
  'cinnamon bun': `<circle cx="32" cy="34" r="22" fill="#d9a35b" ${FXO}/><path d="M32 34c0-3 4-3 4 0 0 5-8 5-8 0 0-7 12-7 12 0 0 9-16 9-16 0 0-11 20-11 20 0 0 12-24 12-24 0" fill="none" stroke="#8a5a2b" stroke-width="2.6" stroke-linecap="round"/><path d="M16 22c4 4 8-2 12 2s8-2 12 2 6 0 8 2" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`,
  // ---- the Café, other languages' items ----
  baguette: `<path d="M6 40c0-6 6-10 14-12l30-8c6-1 10 2 9 7-1 4-4 7-9 8L20 44c-8 2-14 2-14-4z" fill="#e2a24f" ${FXO}/><path d="M10 38c8 2 30-6 44-12" fill="none" stroke="#7cc46a" stroke-width="4" stroke-linecap="round"/><path d="M12 41c8 1 28-5 42-11" fill="none" stroke="#e8636b" stroke-width="3" stroke-linecap="round"/><path d="M20 29l3 4M30 26l3 4M40 23l3 4M49 21l2 3" stroke="#f3d29b" stroke-width="2.4" stroke-linecap="round"/>`,
  roll: `<ellipse cx="32" cy="38" rx="24" ry="16" fill="#e2a24f" ${FXO}/><path d="M14 32c10-6 26-6 36 0" fill="none" stroke="#c98a4f" stroke-width="2.4" stroke-linecap="round"/><path d="M32 23v8" stroke="#c98a4f" stroke-width="2.4" stroke-linecap="round"/><path d="M20 44l1 1M28 46h1M37 45l1-1M44 42h1" stroke="#fff6ea" stroke-width="2" stroke-linecap="round"/>`,
  chocolate: `<rect x="14" y="8" width="36" height="48" rx="3" fill="#6b3e26" ${FXO}/><path d="M14 20h36M14 32h36M32 8v24" stroke="#4e2c1b" stroke-width="2"/><path d="M14 30h36v26H14z" fill="#d64037" ${FXO}/><path d="M14 30l6 4 6-4 6 4 6-4 6 4 6-4" fill="none" stroke="#a5302a" stroke-width="1.6"/><rect x="20" y="40" width="24" height="8" rx="2" fill="#ffd34d" ${FXO}/>`,
  teapot: `<path d="M26 14h12" stroke="#4a3b35" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="11" r="3" fill="#7cc4a4" ${FXO}/><path d="M14 30c0-9 8-14 18-14s18 5 18 14v10c0 8-8 14-18 14S14 48 14 40z" fill="#7cc4a4" ${FXO}/><path d="M14 32c-6 0-10-4-10-9" fill="none" stroke="#4a3b35" stroke-width="3" stroke-linecap="round"/><path d="M50 30c5-2 9 2 8 8l-2 6" fill="none" stroke="#4a3b35" stroke-width="3" stroke-linecap="round"/><path d="M18 34h28" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`,
  milk: `<rect x="25" y="4" width="14" height="7" rx="2" fill="#3d93c7" ${FXO}/><path d="M26 11h12v6c6 4 8 8 8 14v21a5 5 0 0 1-5 5H23a5 5 0 0 1-5-5V31c0-6 2-10 8-14z" fill="#fff" ${FXO}/><rect x="18" y="34" width="28" height="12" fill="#7fc8ef" ${FXO}/><path d="M24 40h16" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M23 24c-1 2-1 5-1 7" stroke="#e3edf3" stroke-width="2.4" stroke-linecap="round"/>`,
  cheese: `<path d="M6 44l38-24 14 10v14z" fill="#ffd34d" ${FXO}/><path d="M6 44h52v10H6z" fill="#f2c14e" ${FXO}/><circle cx="20" cy="49" r="2.6" fill="#e2a24f"/><circle cx="38" cy="50" r="3" fill="#e2a24f"/><circle cx="48" cy="34" r="2.6" fill="#e2a24f"/><circle cx="32" cy="38" r="2" fill="#e2a24f"/>`,
  onigiri: `<path d="M32 8c6 0 24 30 24 38 0 6-6 8-24 8S8 52 8 46c0-8 18-38 24-38z" fill="#fff" ${FXO}/><path d="M20 38h24v16H20z" fill="#3a4a3a" ${FXO}/><path d="M24 42h16" stroke="#4f6a4f" stroke-width="1.6"/>`,
  ramen: `<path d="M38 4l-8 26M46 6l-12 25" stroke="#c98a4f" stroke-width="2.6" stroke-linecap="round"/><path d="M6 30h52c0 14-12 24-26 24S6 44 6 30z" fill="#e8636b" ${FXO}/><path d="M14 40h36" stroke="#fff" stroke-width="2" stroke-dasharray="2 4" stroke-linecap="round"/><ellipse cx="32" cy="30" rx="26" ry="5" fill="#f2c14e" ${FXO}/><path d="M12 30c4-3 6 3 10 0s6 3 10 0 6 3 10 0 6 3 10 0" fill="none" stroke="#fff6c9" stroke-width="2" stroke-linecap="round"/><ellipse cx="22" cy="29" rx="5" ry="3" fill="#fff" ${FXO}/><circle cx="22" cy="29" r="1.6" fill="#f2a65a"/><path d="M38 26l6 6" stroke="#5aa469" stroke-width="3" stroke-linecap="round"/>`,
  curry: `<ellipse cx="32" cy="40" rx="27" ry="14" fill="#fff" ${FXO}/><path d="M10 38c2-8 12-12 22-12v24c-10 0-20-4-22-12z" fill="#fffaf0" ${FXO}/><path d="M32 26c10 0 20 4 22 12-2 8-12 12-22 12z" fill="#c9862b" ${FXO}/><circle cx="40" cy="36" r="3" fill="#f2a65a" ${FXO}/><circle cx="46" cy="42" r="2.6" fill="#e8636b" ${FXO}/><circle cx="38" cy="44" r="2.4" fill="#7cc46a" ${FXO}/>`,
  'ice cream cup': `<path d="M46 6l-8 22" stroke="#8d9aa4" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="30" r="9" fill="#f28cb1" ${FXO}/><circle cx="39" cy="30" r="9" fill="#fff6ea" ${FXO}/><path d="M10 34h44l-6 20H16z" fill="#7fc8ef" ${FXO}/><path d="M14 42h36" stroke="#5aa6d1" stroke-width="2"/>`,
  bento: `<rect x="6" y="14" width="52" height="38" rx="4" fill="#d64037" ${FXO}/><rect x="10" y="18" width="44" height="30" rx="2" fill="#fff" ${FXO}/><path d="M32 18v30M32 33h22" ${FXO}/><circle cx="17" cy="26" r="2.6" fill="#f4f6f8" ${FXO}/><circle cx="24" cy="26" r="2.6" fill="#f4f6f8" ${FXO}/><circle cx="20" cy="33" r="2.6" fill="#f4f6f8" ${FXO}/><circle cx="21" cy="41" r="3.6" fill="#e8636b" ${FXO}/><path d="M36 24h14" stroke="#f2a65a" stroke-width="4" stroke-linecap="round"/><path d="M36 40c3-3 5 3 8 0s5 3 6 0" fill="none" stroke="#5aa469" stroke-width="3" stroke-linecap="round"/>`,
  doughnut: `<circle cx="32" cy="34" r="22" fill="#e2a24f" ${FXO}/><path d="M12 30c2-10 10-16 20-16s18 6 20 16c-2 8-4 4-8 6s-6-4-12-2-8 6-12 2-6 0-8-6z" fill="#f28cb1" ${FXO}/><circle cx="32" cy="32" r="7" fill="#fff" ${FXO}/><path d="M20 24l2-1M28 20l2 1M40 22l2 1M44 30l1 2M18 32l-1 2" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M24 30l1 2M38 28l1 2" stroke="#7fc8ef" stroke-width="2" stroke-linecap="round"/>`
};
// emoji (without the variation selector) → drawing
const GOODS_EMO = {
  '☕': 'coffee',
  '🍵': 'tea',
  '🧃': 'juice',
  '🍞': 'bread',
  '🥚': 'egg',
  '🥪': 'sandwich',
  '🥯': 'scone',
  '🥐': 'croissant',
  '🍪': 'biscuit',
  '🧁': 'muffin',
  '🍰': 'cake',
  '🍦': 'ice cream',
  '🍲': 'soup',
  '🥗': 'salad',
  '🍕': 'pizza',
  '🍔': 'hamburger',
  '🥞': 'pancake',
  '🌭': 'sausage',
  '🍥': 'cinnamon bun',
  '🥖': 'baguette',
  '🍫': 'chocolate',
  '🫖': 'teapot',
  '🥛': 'milk',
  '🧀': 'cheese',
  '🍙': 'onigiri',
  '🍜': 'ramen',
  '🍛': 'curry',
  '🍨': 'ice cream cup',
  '🍱': 'bento',
  '🍩': 'doughnut'
};
// a language whose word for an emoji is a different thing (de 🥖 = das Brötchen, a roll, not a baguette sandwich)
const GOODS_LANG = { de: { '🥖': 'roll' } };
// a goods item's picture on the shelf and the counter: its drawing, or its emoji
const goodsPic = c => {
  const e = String((c && c.e) || '').replace(/\uFE0F/g, ''),
    k = c && ((GOODS_LANG[LANG.code] || {})[e] || GOODS_EMO[e]);
  return k && GOODS_ART[k]
    ? `<svg viewBox="0 0 64 64" class="gdsvg" aria-hidden="true">${GOODS_ART[k]}</svg>`
    : (c && c.e) || '';
};
