// games/market-voiced.js: voiced orders (Test mode): Chatty and Decoy customers who talk in the voices of docs/voices.md.
//
// Her trial (18 Dec 2026): languages/<code>/voiced/market-<shop>.json (recipe "Voiced orders", docs/gemini-tasks.md)
// holds orders in the usual shape plus "v" (the voice and its version). With Test mode on, a goods shop's voiced orders
// join its hand-written ones (shopOrders in market.js), so Chatty and Decoy customers often say one; orders marked
// "drop" are left out. The speech bubble shows who is talking. With Test mode off nothing changes. The file is fetched
// when a shift starts, once per language and shop (a shop without one is remembered as empty).
// Drops (her wish, 18 Dec 2026): "Drop" next to the voice label opens reason chips; a tap marks the order as dropped
// (it doesn't come back this session). Drops stay in localStorage (MKV_DK, outside the saved state) until she exports
// them from a shift's end screen and clears them; Claude then marks them "drop" in the files (docs/voices.md, "Drops").
const MKV = {}; // 'sv:cafe' -> the voiced orders
// Voiced only (her wish, 18 Dec 2026; a start-screen switch in Test mode, setup cfg.vo): every customer says a voiced
// order and nothing else: On = the ones not yet said this session first (MKV_SEEN); All = one shift with every one.
const MKV_SEEN = new Set();
const mkvOnly = s =>
  !!S.petTest &&
  !!s &&
  !!s.cfg &&
  (s.cfg.vo === 'on' || s.cfg.vo === 'all') &&
  mkvShops(s.shop).some(x => mkVoiced(x.id).length);
// All: one shift with every voiced order of the shop, once each (a shift never repeats an order); no fixed shelf, so
// each customer's shelf has the order's items
function mkvAll(s) {
  if (!mkvOnly(s) || s.cfg.vo !== 'all') return;
  s.n = new Set(mkvShops(s.shop).flatMap(x => mkVoiced(x.id).map(o => o.vt))).size;
  s.sn = false;
  s.shelf = null;
}
const mkvKey = id => LANG.code + ':' + id;
const mkvShops = id =>
  id === 'mix' ? SHOPS.filter(s => s.f && goodsShop(s)) : SHOPS.filter(s => s.id === id && goodsShop(s));
const mkVoiced = id => (S.petTest && MKV[mkvKey(id)]) || [];
const mkvNeed = id => !!S.petTest && mkvShops(id).some(s => !MKV[mkvKey(s.id)]);
function mkvLoad(id) {
  return Promise.all(
    mkvShops(id)
      .filter(s => !MKV[mkvKey(s.id)])
      .map(s => {
        const k = mkvKey(s.id);
        return window.palLoadVoiced(LANG.code, 'market-' + s.id).then(
          // vt / vf: the order's text as written and its file, so a drop finds it after market-vary changes a number
          d =>
            (MKV[k] = ((d && d.orders) || [])
              .filter(o => o && o.t && !o.drop && !mkvGone(o.t))
              .map(o => ({ ...o, vt: o.t, vf: 'market-' + s.id }))),
          () => (MKV[k] = [])
        );
      })
  );
}
const MKV_DK = 'sprakvind-voiced-drops',
  MKV_WHY = ['Weak', 'Wrong language', 'Unclear', 'Repeat', 'Too long'];
function mkvDrops() {
  try {
    return JSON.parse(localStorage.getItem(MKV_DK) || '[]');
  } catch (e) {
    return [];
  }
}
function mkvKeep(a) {
  try {
    localStorage.setItem(MKV_DK, JSON.stringify(a));
  } catch (e) {}
}
const mkvGone = t => mkvDrops().some(d => d.lang === LANG.code && d.t === t);
// who is talking (Test mode), at the top of the speech bubble, with Drop
const mkvTag = o =>
  S.petTest && o && o.v
    ? `<div class="mkvoice"><small>${esc(String(o.v).split('@')[0])}</small><span class="mkvd"><button type="button" data-vd>Drop</button></span></div>`
    : '';
function mkvBind(st, o) {
  const box = st.querySelector('.mkvd');
  if (!box || !o || !o.v) return;
  const show = () => {
    const d = mkvDrops().find(x => x.lang === LANG.code && x.t === o.vt);
    box.innerHTML = d
      ? `<i>Dropped · ${esc(d.why)}</i> <button type="button" data-vu>Undo</button>`
      : `<button type="button" data-vd>Drop</button>`;
  };
  box.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-vd'))
      box.innerHTML = MKV_WHY.map(w => `<button type="button" data-vw="${w}">${w}</button>`).join('');
    else if (b.dataset.vw) {
      mkvKeep(
        mkvDrops().concat({
          lang: LANG.code,
          file: o.vf,
          v: o.v,
          t: o.vt,
          why: b.dataset.vw,
          at: new Date().toISOString().slice(0, 10)
        })
      );
      for (const k in MKV) if (k.startsWith(LANG.code + ':')) MKV[k] = MKV[k].filter(x => x.vt !== o.vt);
      show();
    } else if (b.hasAttribute('data-vu')) {
      mkvKeep(mkvDrops().filter(x => !(x.lang === LANG.code && x.t === o.vt)));
      show();
    }
  };
}
// a shift's end screen (Test mode): how many drops are waiting, Export (a file for Claude) and Clear
const mkvEnd = () => {
  const n = mkvDrops().length;
  return S.petTest && n
    ? `<p class="mkvend"><span>Dropped voiced orders: ${n}</span> <button type="button" class="sec" data-vx>Export</button> <button type="button" class="sec" data-vc>Clear</button></p>`
    : '';
};
function mkvEndBind(st) {
  const x = st.querySelector('[data-vx]'),
    c = st.querySelector('[data-vc]');
  if (x)
    x.onclick = () =>
      dlFile(
        'sprakvind-voiced-drops-' + new Date().toISOString().slice(0, 10) + '.json',
        JSON.stringify({ format: 'sprakvind-voiced-drops/1', items: mkvDrops() }, null, 2)
      );
  if (c)
    c.onclick = () => {
      mkvKeep([]);
      const p = st.querySelector('.mkvend');
      if (p) p.remove();
      toast('Drops cleared');
    };
}
