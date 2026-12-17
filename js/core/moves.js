// core/moves.js: Word moves between packs (a pack split in two, Dec 2026): saved progress follows each word, once.
//
// A language file can list "moves": [{v, ids: {old card id: new card id}, packs: {old pack: [new packs]}, shops: [id]}].
// When that language is built and active (applyLang), each move not done yet (S.mv[v], per language: mv is in PERL):
// - the word boxes in S.b get their new card ids (words that stayed in the old pack are renumbered too);
// - a new pack is unlocked wherever its old pack was, and counts as having earned its pick if the old one had;
// - every saved pack choice (S.setup[mode].t, the Library pick) that held the old pack also holds the new ones;
// - a shop added to the Market path before a player's current shop moves them one step on (they had passed it), with
//   its packs opened.
// Word and pack progress (Solid and so on) is counted from the boxes, so it follows by itself.
function packMoves() {
  const mv = (PACK && PACK.moves) || [];
  if (!mv.length || !PACK.meta || PACK.meta.code !== S.lang) return;
  if (!S.mv || typeof S.mv !== 'object') S.mv = {};
  // a language started after the move has nothing to move (and must not get the new packs of the starter ones)
  if (!(S.pg && S.pg.v) && !Object.keys(S.b || {}).length) {
    for (const m of mv) if (m) S.mv[String(m.v)] = 1;
    return;
  }
  let done = false;
  for (const m of mv) {
    const v = String(m && m.v);
    if (!m || S.mv[v]) continue;
    const ids = m.ids || {},
      b = {};
    for (const [k, x] of Object.entries(S.b || {})) b[ids[k] || k] = x;
    S.b = b;
    const g = pg();
    for (const [o, ns] of Object.entries(m.packs || {}))
      for (const n of ns) {
        if (g.un[o]) g.un[n] = 1;
        if (g.sol[o]) g.sol[n] = 1;
      }
    for (const su of Object.values(S.setup || {}))
      if (su && typeof su.t === 'string' && su.t)
        su.t = tIds(su.t)
          .flatMap(id => [id].concat((m.packs || {})[id] || []))
          .join('+');
    try {
      for (const id of m.shops || []) {
        const i = mkPath().indexOf(id),
          p = mkP();
        if (i >= 0 && p.at >= i) {
          p.at++;
          // a shop they had passed: its packs open, as its promotion would have done
          for (const o of shopGroups(mkShop(id), new Set())) if (!o.includes(':')) g.un[o] = 1;
        }
      }
    } catch (e) {}
    S.mv[v] = 1;
    done = true;
  }
  if (done) save();
}
