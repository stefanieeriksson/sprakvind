// tests/sync_merge.js: the sync merge rules and the chip ledger (core/sync.js, core/state.js), without a browser.
//   node tests/sync_merge.js        (also run by tests/smoke.py)
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.join(__dirname, '..');
const store = {};
const ctx = {
  console,
  crypto: require('crypto').webcrypto,
  localStorage: {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => (store[k] = String(v)),
    removeItem: k => delete store[k]
  },
  LANG0: () => 'es',
  window: {},
  navigator: { onLine: true }
};
vm.createContext(ctx);
for (const f of ['js/core/state.js', 'js/core/sync.js'])
  vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
const run = s => vm.runInContext(s, ctx);
const J = v => JSON.parse(JSON.stringify(v));
let n = 0;
const ok = (name, fn) => {
  fn();
  n++;
};

ok('chips: earning on one device and spending on another both count', () => {
  const laptop = { chips: 40, cl: { b: 10, d: { L: [30, 0] } }, at: 1 },
    phone = { chips: 2, cl: { b: 10, d: { P: [0, 8] } }, at: 2 };
  const m = run('syncLang')(J(laptop), J(phone));
  assert.equal(m.chips, 32);
  // merging again changes nothing (no double counting)
  assert.equal(run('syncLang')(m, J(phone)).chips, 32);
  assert.equal(run('syncLang')(J(laptop), m).chips, 32);
});

ok('ledger: earn/spend keep S.chips and the ledger in step; a direct change moves the base', () => {
  run('S = fresh(); S.chips = 10;');
  run('earn(30); spend(8);');
  assert.equal(run('S.chips'), 32);
  assert.equal(run('clSum(S.cl)'), 32);
  run('S.chips = 600; spend(100);'); // what the smoke test does
  assert.equal(run('S.chips'), 500);
  assert.equal(run('clSum(S.cl)'), 500);
  run('earn(1 - S.chips)'); // "the house spots you one" style reset
  assert.equal(run('S.chips'), 1);
});

ok('word boxes: the higher box wins, then the later answer', () => {
  const a = { b: { w1: { b: 4, d: 5, t: 1 }, w2: { b: 2, d: 5, t: 9 }, w3: { b: 3, t: 1 } }, at: 9 },
    b = {
      b: { w1: { b: 1, d: 6, t: 8 }, w2: { b: 3, d: 6, t: 2 }, w3: { b: 3, t: 5 }, w4: { b: 1, t: 1 } },
      at: 1
    };
  const m = run('syncLang')(J(a), J(b));
  assert.equal(m.b.w1.b, 4); // a wrong answer elsewhere doesn't take progress away
  assert.equal(m.b.w2.b, 3);
  assert.equal(m.b.w3.t, 5);
  assert.ok(m.b.w4);
});

ok('streak, records, unlocks, purchases, pet', () => {
  const a = {
    streak: 5,
    last: '2026-12-9',
    bests: { all: 300, allw: 2, allg: [1] },
    hs: {
      all: [
        { p: 300, d: '1 Dec' },
        { p: 100, d: '2 Dec' }
      ]
    },
    pg: { v: 1, un: { cafe: 1, num: 1 }, sol: { cafe: 1 }, pk: 0 },
    room: { own: { 'wall:blue': 1 }, pick: { wall: 'blue' } },
    wardrobe: { hat: 1 },
    pet: { name: 'Pixel', t: 100, m: { food: 10 } },
    mk: { p: { at: 2, t: 50, done: { a: 1 } } },
    stats: { cafe: { r: 10, w: 2 } },
    at: 100
  };
  const b = {
    streak: 1,
    last: '2026-12-12',
    bests: { all: 250, allw: 1, allg: [2] },
    hs: {
      all: [
        { p: 250, d: '3 Dec' },
        { p: 100, d: '2 Dec' }
      ]
    },
    pg: { v: 1, un: { cafe: 1, col: 1 }, sol: { num: 1 }, pk: 1 },
    room: { own: { 'wall:red': 1 }, pick: { wall: 'red' } },
    wardrobe: { cap: 1 },
    pet: { name: 'Pixel', t: 200, m: { food: 90 } },
    mk: { p: { at: 1, t: 70, done: { b: 1 } } },
    stats: { cafe: { r: 4, w: 6 } },
    at: 200
  };
  const m = run('syncLang')(J(a), J(b));
  assert.deepEqual([m.streak, m.last], [1, '2026-12-12']); // the later day played
  assert.deepEqual([m.bests.all, m.bests.allw, m.bests.allg], [300, 2, [1]]);
  assert.deepEqual(
    m.hs.all.map(e => e.p),
    [300, 250, 100]
  );
  assert.deepEqual(Object.keys(m.pg.un).sort(), ['cafe', 'col', 'num']);
  assert.deepEqual(Object.keys(m.pg.sol).sort(), ['cafe', 'num']);
  assert.deepEqual(Object.keys(m.room.own).sort(), ['wall:blue', 'wall:red']);
  assert.equal(m.room.pick.wall, 'red'); // from the side played last
  assert.deepEqual(Object.keys(m.wardrobe).sort(), ['cap', 'hat']);
  assert.equal(m.pet.m.food, 90);
  assert.deepEqual([m.mk.p.at, m.mk.p.t], [2, 70]);
  assert.deepEqual(Object.keys(m.mk.p.done).sort(), ['a', 'b']);
  assert.deepEqual(m.stats.cafe, { r: 10, w: 6 });
  assert.equal(m.at, 200);
  // the same day: the longer streak
  const s = run('syncLang')({ streak: 7, last: '2026-12-12' }, { streak: 3, last: '2026-12-12' });
  assert.equal(s.streak, 7);
});

ok('the Casino day and Letter drop', () => {
  const a = {
      cas: { day: '2026-12-12', won: 20, ch: null, pot: 0, pend: 1 },
      ld: { d: { x: 5 }, cur: { day: 'x' } },
      at: 1
    },
    b = { cas: { day: '2026-12-11', won: 90, ch: null, pot: 0, pend: 0 }, ld: { d: { x: 9, y: 2 } }, at: 2 };
  const m = run('syncLang')(J(a), J(b));
  assert.equal(m.cas.won, 20); // yesterday's Casino doesn't count today
  assert.deepEqual(m.ld.d, { x: 9, y: 2 });
  const m2 = run('syncLang')(
    J(a),
    J(Object.assign({}, b, { cas: Object.assign({}, a.cas, { won: 30, ch: 'red' }) }))
  );
  assert.deepEqual([m2.cas.won, m2.cas.ch], [30, 'red']);
});

ok('word moves: the side without a move gets it first, so card ids match', () => {
  const moves = [{ v: 1, ids: { ani3: 'pet1', ani4: 'ani3' }, packs: { ani: ['pet'] } }];
  const moved = {
    b: { pet1: { b: 4, t: 1 }, ani3: { b: 2, t: 1 } },
    pg: { v: 1, un: { ani: 1, pet: 1 }, sol: {} },
    mv: { 1: 1 },
    at: 1
  };
  const old = {
    b: { ani3: { b: 5, t: 2 }, ani4: { b: 1, t: 2 } },
    pg: { v: 1, un: { ani: 1 }, sol: {} },
    at: 2
  };
  const m = run('syncMerge')({ L: { es: J(moved) } }, { L: { es: J(old) } }, () => moves);
  assert.equal(m.L.es.b.pet1.b, 5); // old ani3 is now pet1
  assert.equal(m.L.es.b.ani3.b, 2); // old ani4 is now ani3
  assert.ok(!m.L.es.b.ani4);
  assert.ok(m.L.es.pg.un.pet);
  assert.deepEqual(m.L.es.mv, { 1: 1 });
});

ok('languages on one side only are kept; set-ups never travel', () => {
  run(
    `S = fresh(); S.lang = 'es'; S.setup = {study: {t: 'cafe'}}; S.L = {de: {b: {x: {b: 2}}, setup: {run: {}}, chips: 10}};`
  );
  const st = run('syncState()');
  assert.ok(st.L.es && st.L.de);
  assert.ok(!('setup' in st.L.es) && !('setup' in st.L.de));
  assert.ok(st.L['*'] && st.L['*'].cl && !('chips' in st.L.es)); // the chips travel once, in the shared part
  const m = run('syncMerge')(st, { L: { fr: { b: { y: { b: 3 } }, chips: 15, cl: { b: 15, d: {} } } } });
  assert.deepEqual(Object.keys(m.L).sort(), ['*', 'de', 'es', 'fr']);
});

ok('merging is stable: merging the result again changes nothing', () => {
  const a = {
      L: {
        es: {
          b: { w: { b: 2, t: 1 } },
          chips: 15,
          cl: { b: 10, d: { A: [5, 0] } },
          streak: 2,
          last: '2026-12-1',
          at: 5
        }
      }
    },
    b = {
      L: {
        es: {
          b: { w: { b: 3, t: 2 } },
          chips: 7,
          cl: { b: 10, d: { B: [0, 3] } },
          streak: 1,
          last: '2026-12-2',
          at: 6
        }
      }
    };
  const m = run('syncMerge')(J(a), J(b)),
    sj = run('syJson');
  assert.equal(sj(run('syncMerge')(J(m), J(b))), sj(m));
  assert.equal(sj(run('syncMerge')(J(a), J(m))), sj(m));
  assert.equal(m.L.es.chips, 12);
  // the same state gives the same text whatever the key order
  assert.equal(sj({ a: 1, b: { c: 2, d: 3 } }), sj({ b: { d: 3, c: 2 }, a: 1 }));
});

ok('last played moves when the progress changes (a room colour too), not for set-ups', () => {
  run(`S = fresh(); S.lang = 'es'; S.at = 0; syTouch();`);
  run(`S.setup = {study: {t: 'cafe'}}; syTouch();`);
  assert.equal(run('S.at'), 0);
  run(`S.room = {own: {'wall:red': 1}, pick: {wall: 'red'}}; syTouch();`);
  assert.ok(run('S.at') > 0);
  run(`S.at = 0; syTouch();`);
  assert.equal(run('S.at'), 0); // nothing new since the last check
});

ok('the pet and the chips are shared by every language (13 Dec 2026)', () => {
  run(
    `S = fresh(); S.lang = 'es'; S.L = {es: {chips: 30, pet: {name: 'Mochi', kind: 'bunny', t: 1}}, de: {chips: 5}}; unstash('es');`
  );
  assert.equal(run('S.pet.name'), 'Mochi');
  run(`earn(4); stash(); unstash('de');`);
  assert.equal(run('S.pet.name'), 'Mochi'); // another language: the same pet
  assert.equal(run('S.chips'), 34); // and the same chips
  run(`stash();`);
  assert.ok(!('pet' in run('S.L.de')) && !('chips' in run('S.L.es')));
});

console.log('sync_merge: ok (' + n + ' checks)');
