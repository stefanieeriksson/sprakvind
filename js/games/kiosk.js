// games/kiosk.js: El kiosco: the price list of things for your pet (wardrobe items for sale).

// El kiosco: the corner kiosk's price list. One row per thing for your pet: what it is, whether you have it, the price, Buy.
// each item: a solid tile in the kiosk's colours with a simple white drawing of the item on it
const PBG = {
  hat: '#3A4C8F',
  cap: '#C8453A',
  beanie: '#E07B2A',
  crown: '#B8861B',
  bow: '#C2477A',
  scarf: '#3E8E4F',
  bandana: '#7A4E2D',
  tie: '#2F6DB5',
  glasses: '#2E8A86',
  sunglasses: '#4A4458',
  socks: '#7B5EA7'
};
const PGLY = {
  hat: '<path d="M3.5 18.5h17"/><path d="M7 18.5V6.5h10v12"/><path d="M7 14.5h10"/>',
  cap: '<path d="M4.5 16.5a7.5 7.5 0 0 1 15 0z"/><path d="M19.5 16.5h2"/><path d="M12 9V8"/>',
  beanie:
    '<path d="M5.5 16.5a6.5 6.5 0 0 1 13 0"/><rect x="4.5" y="16.5" width="15" height="3.5" rx="1.5"/><circle cx="12" cy="7.5" r="2"/>',
  crown: '<path d="M4 18.5V8l4.5 4.5L12 6l3.5 6.5L20 8v10.5z"/><path d="M4 15.5h16"/>',
  bow: '<path d="M12 12 4 7.5v9zM12 12l8-4.5v9z"/><circle cx="12" cy="12" r="1.8" fill="#fff"/>',
  scarf: '<path d="M5 8.5q7 4 14 0v4q-7 4-14 0z"/><path d="M13.5 14.3V20.5h3.5v-7.2"/>',
  bandana:
    '<path d="M4 7h16l-8 13z"/><circle cx="9.5" cy="10" r="1" fill="#fff" stroke="none"/><circle cx="14.5" cy="10" r="1" fill="#fff" stroke="none"/><circle cx="12" cy="14" r="1" fill="#fff" stroke="none"/>',
  tie: '<path d="M10 3.5h4l-1 3 2.5 9.5L12 20l-3.5-4L11 6.5z"/><path d="M10.6 6.5h2.8"/>',
  glasses:
    '<circle cx="7.5" cy="13" r="3.8"/><circle cx="16.5" cy="13" r="3.8"/><path d="M11.3 12.6h1.4M3.7 12.2 2.5 10M20.3 12.2l1.2-2.2"/>',
  sunglasses:
    '<path d="M3.5 10h7v3.5a3 3 0 0 1-3 3h-1a3 3 0 0 1-3-3zM13.5 10h7v3.5a3 3 0 0 1-3 3h-1a3 3 0 0 1-3-3z" fill="#fff"/><path d="M10.5 11h3"/>',
  socks: '<path d="M9 3.5h6v9l4.3 3.3a2.5 2.5 0 0 1-1.7 4.5l-6.4-2.5A4 4 0 0 1 9 14.3z"/><path d="M9 7h6"/>'
};
const pglyph = (k, sz = 28) =>
  `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PGLY[k] || ''}</svg>`;
const PSLOTD = {
  head: 'For the head.',
  neck: 'For round the neck.',
  eyes: 'For over the eyes.',
  feet: 'For the feet.'
};
function petRowsHTML() {
  const W = wardrobe();
  return Object.entries(PITEMS)
    .map(([k, it]) => {
      const has = !!W[k],
        can = S.chips >= it.p;
      return (
        `<li class="srow${has ? ' owned' : ''}"><span class="sic" style="background:${PBG[k] || '#7A4E2D'}">${pglyph(k)}</span><span class="snm"><b lang="${LANG.code}">${esc(pitemName(k))}</b><small>${esc(pitemMean(k))} · for your pet</small></span><span class="sds">${PSLOTD[it.slot]} Just for looks.</span>` +
        `<span class="shv${has ? ' has' : ''}" aria-label="You have ${has ? 1 : 0}"><b>${has ? 1 : 0}</b></span><span class="spr" aria-label="${pl(it.p, 'chip')}"><i aria-hidden="true"></i>${it.p}</span>` +
        `<span class="sbt">${has ? '<button disabled>Owned</button>' : `<button data-pbuy="${k}" ${can ? '' : 'disabled'} aria-label="Buy ${esc(pitemName(k))} for ${pl(it.p, 'chip')}${can ? '' : `, you need ${it.p - S.chips} more`}">${can ? 'Buy' : 'Need ' + (it.p - S.chips) + ' more'}</button>`}</span></li>`
      );
    })
    .join('');
}
function shopStart() {
  const st = $('#stage');
  look('kiosk');
  const pet = hasPet();
  st.innerHTML =
    (parked
      ? `<div class="parked">${inProg ? `Your ${PAUSED[parked.m]} is paused.` : 'Your replay list is waiting.'} <button id="back">Back to it</button></div>`
      : '') +
    `<div class="kiosk"><div class="awning" aria-hidden="true"></div><div class="sheet"><div class="shd"><div><h3 lang="${LANG.code}">${esc(UIX.kiosk)}</h3><p class="sform"><span lang="${LANG.code}">${esc(UIX.priceList)}</span> · price list · everything in chips</p></div>` +
    `<div class="wallet"><i class="mini" aria-hidden="true"></i><b>${S.chips}</b><span>${S.chips === 1 ? 'chip' : 'chips'} to spend</span></div></div>` +
    (pet
      ? `<p class="lede">Things for ${esc(petName())} to wear, just for looks. Dress your pet on its set-up screen. Every item is named in ${esc(LANG.name)}.</p>` +
        (S.petTest
          ? '<p class="ptest">Test mode is on: every item is free to try on the pet’s set-up screen.</p>'
          : '') +
        `<div class="shead" aria-hidden="true"><span></span><span>For your pet</span><span class="c-ds">What it is</span><span class="c-n">You have</span><span class="c-n">Price</span><span></span></div>` +
        `<ul class="slist">${petRowsHTML()}</ul><p class="muted snote">Room colours: on ${esc(petName())}’s set-up screen, under “Decorate the room”, 40–300 chips a colour.</p>`
      : `<p class="lede">Nothing for sale in ${esc(LANG.name)} yet: this language has no pocket pet.</p>`) +
    `<div class="sfoot"><p>Earn chips in The Casino (up to ${CAP} a day), in runs (+1 per 50 points), on visits to your pet, in the witness’s cases and from tips at ${esc(UIX.market)}.</p><p class="ssig" lang="${LANG.code}">${esc(UIX.bye)}</p></div></div></div>`;
  st.onclick = null;
  if (parked) $('#back').onclick = () => switchTo(parked.m);
  st.querySelectorAll('[data-pbuy]').forEach(
    b =>
      (b.onclick = () => {
        const k = b.dataset.pbuy,
          it = PITEMS[k];
        if (S.chips < it.p || wardrobe()[k]) return;
        track('store_purchase', { item: k, item_type: 'pet_item', cost: it.p, chips_before: S.chips });
        S.chips -= it.p;
        wardrobe()[k] = 1;
        const p = petState();
        if (p.kind && !p.wear[it.slot]) p.wear[it.slot] = k;
        beep(true);
        toast('Added to ' + petName() + '’s wardrobe: ' + pitemName(k));
        paint();
        save();
        shopStart();
        const nb = $(`[data-pbuy]`);
        if (nb && !nb.disabled) nb.focus();
      })
  );
}
