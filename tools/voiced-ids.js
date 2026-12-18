// tools/voiced-ids.js: gives every voiced sentence and order a stable id (docs/voices.md, "Codes").
//
// Sentences (languages/<code>/voiced/<pack>.json): "<pack>-<word place>-<n>", n counting that word's sentences from 0.
// Orders (languages/<code>/voiced/market-<shop>.json): "<shop>-<n>", n counting up from the highest id already there.
// An id is never changed once given; only items without one get one. Run after adding voiced files:
//   node tools/voiced-ids.js
// Prints what it filled in per file.
const fs = require('fs'),
  path = require('path');
const root = path.join(__dirname, '..', 'languages');
for (const code of fs.readdirSync(root)) {
  const dir = path.join(root, code, 'voiced');
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json'))) {
    const file = path.join(dir, f),
      d = JSON.parse(fs.readFileSync(file, 'utf8'));
    let n = 0;
    if (Array.isArray(d.words)) {
      const pack = d.pack || f.replace(/\.json$/, '');
      for (const w of d.words) {
        const used = new Set((w.s || []).map(s => s.id).filter(Boolean));
        let k = 0;
        for (const s of w.s || []) {
          if (s.id) continue;
          while (used.has(`${pack}-${w.i}-${k}`)) k++;
          s.id = `${pack}-${w.i}-${k}`;
          used.add(s.id);
          n++;
        }
      }
    } else if (Array.isArray(d.orders)) {
      const shop = d.shop || f.replace(/^market-|\.json$/g, '');
      let top = -1;
      for (const o of d.orders) {
        const m = String(o.id || '').match(/-(\d+)$/);
        if (m) top = Math.max(top, +m[1]);
      }
      for (const o of d.orders) {
        if (o.id) continue;
        o.id = `${shop}-${++top}`;
        n++;
      }
    }
    if (n) {
      fs.writeFileSync(file, JSON.stringify(d, null, 2) + '\n');
      console.log(`${code}/${f}: ${n} ids`);
    }
  }
}
