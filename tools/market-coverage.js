// tools/market-coverage.js: how many Market orders fit the fixed 12-item shelf, per language and goods shop.
// Mirrors pickShelf() in js/games/market.js (random: best of many candidate 12-sets, kept among the top 5;
// need most practice: here with no progress, so a random 12 plus up to 4 swaps while fewer than 6 orders fit).
// Use it to see where shops need more (short, single-item) orders. Run: node tools/market-coverage.js [samples]
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const N = +process.argv[2] || 200;
const GOODS = ['cafe', 'fruta', 'ropa', 'ani', 'casa', 'ciudad', 'muebles', 'oficina'];
const mix = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const langs = JSON.parse(fs.readFileSync(path.join(ROOT, 'languages/index.json'), 'utf8'));
const codes = (Array.isArray(langs) ? langs : langs.languages || Object.keys(langs)).map(x =>
  typeof x === 'string' ? x : x.code
);
const rows = [];
for (const code of codes) {
  const dir = path.join(ROOT, 'languages', code);
  if (!fs.existsSync(path.join(dir, 'language.json'))) continue;
  const lang = JSON.parse(fs.readFileSync(path.join(dir, 'language.json'), 'utf8'));
  const words = {},
    byGroup = {};
  for (const id of lang.packs || []) {
    const f = path.join(dir, 'packs', id + '.json');
    if (!fs.existsSync(f)) continue;
    const p = JSON.parse(fs.readFileSync(f, 'utf8'));
    byGroup[id] = p.words || [];
    for (const w of p.words || []) words[w.w] = w;
  }
  for (const sh of lang.shops || []) {
    if (!GOODS.includes(sh.id)) continue;
    let items = sh.shelf
      ? sh.shelf.filter(w => words[w] && words[w].e)
      : (byGroup[sh.id] || []).filter(w => w.sell && w.e && !w.plOnly).map(w => w.w);
    items = [...new Set(items)];
    const iset = new Set(items);
    const ords = (sh.orders || [])
      .map(o => [...new Set((o.items || []).map(it => it.w))])
      .filter(ws => ws.length && ws.every(w => iset.has(w)));
    const fits = set => ords.reduce((n, ws) => n + (ws.every(w => set.has(w)) ? 1 : 0), 0);
    const pickRand = () => {
      if (items.length <= 12) return new Set(items);
      const cands = [];
      for (let k = 0; k < 40; k++) cands.push(new Set(mix(items.slice()).slice(0, 12)));
      for (let k = 0; k < 40; k++) {
        const set = new Set();
        for (const ws of mix(ords.slice()))
          if (set.size + ws.filter(w => !set.has(w)).length <= 12) ws.forEach(w => set.add(w));
        for (const w of mix(items.slice())) {
          if (set.size >= 12) break;
          set.add(w);
        }
        cands.push(set);
      }
      const r = cands.map(set => ({ set, f: fits(set) })).sort((a, b) => b.f - a.f);
      return r[Math.floor(Math.random() * Math.min(5, r.length))].set;
    };
    const pickWeak = () => {
      if (items.length <= 12) return new Set(items);
      let set = new Set(mix(items.slice()).slice(0, 12));
      for (let k = 0; k < 4 && fits(set) < 6; k++) {
        const outs = [...set].slice(0, 4);
        let top = fits(set),
          swap = null;
        for (const o of outs)
          for (const c of items) {
            if (set.has(c)) continue;
            const t = new Set(set);
            t.delete(o);
            t.add(c);
            const f = fits(t);
            if (f > top) {
              top = f;
              swap = t;
            }
          }
        if (!swap) break;
        set = swap;
      }
      return set;
    };
    const stat = pick => {
      const v = Array.from({ length: N }, () => fits(pick())).sort((a, b) => a - b);
      return [v[0], v[Math.floor(v.length / 2)]];
    };
    const [rmin, rmed] = stat(pickRand),
      [wmin, wmed] = stat(pickWeak);
    rows.push({ code, shop: sh.id, items: items.length, orders: ords.length, rmin, rmed, wmin, wmed });
  }
}
console.log('lang shop     items orders | random min/median | practice min/median');
for (const r of rows)
  console.log(
    `${r.code.padEnd(4)} ${r.shop.padEnd(8)} ${String(r.items).padStart(5)} ${String(r.orders).padStart(6)} | ${String(r.rmin).padStart(6)} / ${String(r.rmed).padEnd(8)} | ${String(r.wmin).padStart(8)} / ${r.wmed}`
  );
