// games/market-voiced.js: voiced orders: customers who talk in the voices of docs/voices.md (for everyone since 22 Dec 2026;
// the Approve / Drop tags stay Test mode only, and dropped orders never come).
//
// Her trial (18 Dec 2026): languages/<code>/voiced/market-<shop>.json (recipe "Voiced orders", docs/gemini-tasks.md)
// holds orders in the usual shape plus "v" (the voice and its version) and "id". With Test mode on, a goods shop's
// voiced orders join its hand-written ones (shopOrders in market.js), and 9 in 10 Chatty and Decoy customers say one
// when one fits the shelf (mkOrder; her choice, 18 Dec 2026; Basic customers never do).
// Voiced only (Off / On / All / Unapproved, setup cfg.vo; core/voiced.js): On, every customer says a voiced order, the
// ones not yet said this session first (MKV_SEEN); All / Unapproved, one shift with every one (no fixed shelf, so each
// customer's shelf has the order's items). The speech bubble says who is talking, with Approve / Drop (core/voiced.js);
// dropped orders never come. The file is fetched when a shift starts, once per
// language and shop (a shop without one is remembered as empty).
const MKV = {}, // 'sv:cafe' -> the voiced orders
  MKV_SEEN = new Set();
const mkvKey = id => LANG.code + ':' + id;
const mkvShops = id =>
  id === 'mix' ? SHOPS.filter(s => s.f && goodsShop(s)) : SHOPS.filter(s => s.id === id && goodsShop(s));
const mkVoiced = id => MKV[mkvKey(id)] || []; // for everyone since 22 Dec 2026 (her call): Adaptive needs the hard and DNA orders
// the ones this shift may use (never dropped ones; Unapproved: only unmarked ones)
const mkvList = (id, s) => vrPick(mkVoiced(id), vrMode(s && s.cfg));
const mkvNeed = id =>
  mkvShops(id).some(s => !MKV[mkvKey(s.id)]) || (kdShop(SHOPS.find(s => s.id === id)) && mkdNeed());
const mkvOnly = s => !!s && vrMode(s.cfg) !== 'off' && mkvShops(s.shop).some(x => mkvList(x.id, s).length);
function mkvAll(s) {
  const m = vrMode(s.cfg);
  if (m !== 'all' && m !== 'new') return;
  const n = new Set(mkvShops(s.shop).flatMap(x => mkvList(x.id, s).map(o => o.id || o.vt))).size;
  if (!n)
    return toast(m === 'new' ? 'Every voiced order here is marked already' : 'No voiced orders here yet');
  s.n = n;
  s.sn = false;
  s.shelf = null;
}
// her drops from before the shared review (18 Dec 2026, key 'sprakvind-voiced-drops'): moved into core/voiced.js
function mkvMove(orders) {
  let old;
  try {
    old = JSON.parse(localStorage.getItem('sprakvind-voiced-drops') || '[]');
  } catch (e) {
    old = [];
  }
  if (!old.length) return;
  const all = vrAll(),
    left = old.filter(d => {
      const o = d.lang === LANG.code && orders.find(x => x.t === d.t);
      if (!o || !o.id) return true;
      all[vrCode(o)] = { s: 'drop', why: d.why, at: d.at, f: o.vf, v: o.v, t: o.t };
      return false;
    });
  vrKeep(all);
  try {
    if (left.length) localStorage.setItem('sprakvind-voiced-drops', JSON.stringify(left));
    else localStorage.removeItem('sprakvind-voiced-drops');
  } catch (e) {}
}
function mkvLoad(id) {
  return Promise.all(
    // the generic DNA orders too (games/market-dna.js), for the goods shops and the mixed market
    (kdShop(SHOPS.find(s => s.id === id)) ? [mkdLoad()] : []).concat(
      mkvShops(id)
        .filter(s => !MKV[mkvKey(s.id)])
        .map(s => {
          const k = mkvKey(s.id);
          return window.palLoadVoiced(LANG.code, 'market-' + s.id).then(
            // vt / vf: the order's text as written and its file (market-vary may change a number in t)
            d => {
              MKV[k] = ((d && d.orders) || [])
                .filter(o => o && o.t)
                .map(o => ({ ...o, vt: o.t, vf: 'market-' + s.id }));
              mkvMove(MKV[k]);
            },
            () => {
              MKV[k] = [];
              keptMiss(() => delete MKV[k]);
            }
          );
        })
    )
  );
}
// the speech bubble's label with Approve / Drop, and the end screen's review line (core/voiced.js)
const mkvTag = o => (o && o.v ? `<div class="mkvoice">${vrTag(o, o.vf)}</div>` : '');
const mkvBind = (st, o) => vrBind(st, [o]);
const mkvEnd = () => vrBar();
const mkvEndBind = st => vrBarBind(st);
