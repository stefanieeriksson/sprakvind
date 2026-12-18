// games/market-voiced.js: voiced orders (Test mode): Chatty and Decoy customers who talk in the voices of docs/voices.md.
//
// Her trial (18 Dec 2026): languages/<code>/voiced/market-<shop>.json (recipe "Voiced orders", docs/gemini-tasks.md)
// holds orders in the usual shape plus "v" (the voice and its version). With Test mode on, a goods shop's voiced orders
// join its hand-written ones (shopOrders in market.js), so Chatty and Decoy customers often say one; orders marked
// "drop" are left out. The speech bubble shows who is talking. With Test mode off nothing changes. The file is fetched
// when a shift starts, once per language and shop (a shop without one is remembered as empty).
const MKV = {}; // 'sv:cafe' -> the voiced orders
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
          d => (MKV[k] = ((d && d.orders) || []).filter(o => o && o.t && !o.drop)),
          () => (MKV[k] = [])
        );
      })
  );
}
// who is talking (Test mode), at the top of the speech bubble
const mkvTag = o =>
  S.petTest && o && o.v ? `<small class="mkvoice">${esc(String(o.v).split('@')[0])}</small>` : '';
