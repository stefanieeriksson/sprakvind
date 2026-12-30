// games/market-types.js: the kinds of places in the Market: each describes itself once with shopType(id, {...}).
//
// games/market.js runs the shift (customer, patience, shelf, counter, serve, tips, report) and asks the place's type for
// whatever is special about it, so it never needs to know a service by name. The goods shops, the mixed market and the
// pharmacy are described here; the restaurant, the fix-it service and the desks at the end of their own files.
//
// A new kind of place: one shopType() call in its own js/games/ file. Fields (all optional except is):
//   is         (shop) => true when a shop from the language file is of this type (exactly one type should say yes)
//   Start screen
//   sort       its place among the services (lower first; 9 when left out)
//   meta       (shop, items) => the small line on its card; emoji: its pictures when nothing on sale has a drawing
//   intro      (shop, cfg) => what customers want, under the shops
//   options    which set-up rows it uses: 'half' (one pack or both), 'pick' (which items), 'order' (shelf order), 'levels',
//              'ticket', 'when'
//   hasLevel   (shop, level) => false when the language has no such orders
//   params     () => its own analytics parameters (["more=on"])
//   A shift
//   items      (shop, half) => the cards it sells
//   setUp      (s) => what stays the same for the whole shift (s.shelf: the fixed shelf)
//   order      (s) => the next order {o, lines}; without it mkOrder picks one
//   generated  true = orders may also be generated, and the written ones vary their colours and numbers
//   levels     true = Chatty and Decoy customers come here too
//   begin      (s, order) => its state for this customer; may return {t, en (added to the order), secs (more patience)}
//   Working
//   tiles      how many things the shelf holds (12); sorted: true = always in shelf order; listOrder: the file's own order
//   small      true = lower shelf tiles (room for a panel); pic: (s, card) => its picture
//   panel, bind  (s) => the HTML beside the shelf, and its clicks
//   picks      true = no counter and no amounts: tap to pick, tap again to put back
//   answers    true = after serving, the counter itself shows what was right and wrong (mkAnswer)
//   picked     (s) => true when something besides the shelf is filled in (then Serve opens)
//   check      (s, timeout) => {ok, chips} for what isn't on the shelf
//   next, serve  a place with its own screen instead of a shelf: (customer) => …, (timeout) => …

const SHOP_TYPES = [];
function shopType(id, d) {
  SHOP_TYPES.push(Object.assign({ id }, d));
}
const typeOf = sh => (sh && SHOP_TYPES.find(t => t.is(sh))) || {};

// ---------- the places with a shelf and a counter ----------
const introGoods = s => `Customers want 1 to 3 things: numbers${s.sz ? ', sizes' : ''} and colours included.`;
shopType('goods', {
  is: goodsIs,
  intro: introGoods,
  options: ['half', 'pick', 'order', 'levels'],
  setUp: s => (s.shelf = pickShelf(s.shop, S.mpk ? 'weak' : 'rand', s.cfg.tg)), // the same 12 for the whole shift (Settings → Market: which items)
  generated: true,
  levels: true,
  answers: true
});
shopType('mix', {
  is: sh => sh.id === 'mix',
  meta: () => 'Everything from all the shops',
  intro: introGoods,
  options: ['order', 'levels'],
  items: () => C.filter(c => c.s && SHOPS.some(s => s.f === c.o || (s.groups || []).includes(c.o))),
  generated: true,
  levels: true,
  sorted: true,
  answers: true
});
shopType('pharmacy', {
  is: sh => sh.kind === 'items' && sh.cat === 'service' && !sh.fix && !sh.resto,
  intro: () => 'Customers say what’s wrong; you pick what helps from the shelf.',
  answers: true
});
// a shop that sells goods: a shelf, not a service, not the mixed market
function goodsIs(sh) {
  return sh.kind === 'items' && sh.cat !== 'service' && sh.id !== 'mix';
}
