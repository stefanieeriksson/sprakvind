// tests/first_round.js: the first round's rules (js/games/first-round.js): the category and the next question's step.
//   node tests/first_round.js        (also run by tests/smoke.py)
const fs = require('fs'),
  path = require('path'),
  vm = require('vm'),
  assert = require('assert');
const store = {},
  ctx = {
    S: { lang: 'sv' },
    localStorage: { getItem: k => store[k] || null, setItem: (k, v) => (store[k] = v) }
  };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/games/first-round.js'), 'utf8'), ctx);
const run = s => vm.runInContext(s, ctx);
// "0R 4W 0trap": step and answer, as in docs/first-round.md
const log = t =>
  t.split(' ').map(x => {
    const a = x.slice(1);
    return { step: +x[0], r: a === 'R' ? 'right' : a === 'W' ? 'lost' : a };
  });
// Stefanie's own four rounds
for (const [lang, t, want] of [
  ['Swedish', '0R 5R 5R 5R 5R 5R 5R', 'At home'],
  ['German', '0R 4R 5W 4W 3R 4R 5W', 'Following'],
  ['Spanish', '0trap 3R 4R 4W 3R 4W 3W', 'Fishing'],
  ['French', '0lost 1W 2W 1R 2W 1R 2R', 'Noob']
])
  assert.equal(run('frCat')(log(t)).n, want, lang);
// nearly the same: the higher category
assert.equal(run('frCat')([]).n, 'At home');
// which step comes next
const next = t => run('frStep')(log(t)[0]);
assert.deepEqual(
  ['0R', '0trap', '0lost', '1R', '4R', '5R', '5W', '2W', '1W'].map(next),
  [5, 3, 1, 2, 5, 5, 4, 1, 1]
);
// every question of a step comes once before any comes back
const qs = Array.from({ length: 8 }, (_, i) => ({ id: 'q' + i, step: i < 5 ? 3 : 4 }));
const got = Array.from({ length: 5 }, () => run('frPick')(qs, 3).id);
assert.deepEqual([...got].sort(), ['q0', 'q1', 'q2', 'q3', 'q4']);
run('frSeen')().q2 = 1; // seen longest ago
assert.equal(run('frPick')(qs, 3).id, 'q2');
console.log('first_round: ok');
