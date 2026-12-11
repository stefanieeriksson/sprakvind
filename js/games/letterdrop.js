// games/letterdrop.js: Letter drop ("drop", Test mode): the daily puzzle. Letters fall one at a time; pick a column; words vanish.
//
// Rules (Dec 2026, the owner's design):
// - A 7×7 grid (Japanese: 6×6 with kana) with gravity. One letter at a time, the next two shown. Tap a column (or
//   press its number) to drop it.
// - Any word read along a row or a column, either way (left to right, right to left, top to bottom, bottom to top;
//   3+ letters, Japanese 2+ kana) vanishes and the letters above drop;
//   new words made by the drop vanish too (a combo). No time limit.
// - Letters have a value, like Scrabble, and a colour per group (LDCAT; the colours are Colour lab slots ld-*):
//   vowels 1 (and only vowels in that group), then the consonants by how common they are in the language: 1, 2, 3, 5, 8.
// - Points: 1 for every letter dropped; a word scores the sum of its letters × its length; combo step n multiplies by n.
// - Bombs (LD_BOMB of the letters): a letter in a circle. When it vanishes in a word, then after the letters have
//   dropped and any combos are done, the square it was in and the 8 around it are cleared (the letters there score
//   their values), the letters drop again, and more words can follow. A bomb caught in a blast goes off too.
// - Everyone gets the same letters on the same day (seeded by the date and the language): 50 letters (Japanese 40),
//   about a third vowels, never more than 3 consonants or 2 vowels in a row (Japanese: plain frequency). The game ends after the last letter, or
//   earlier when the letter fits nowhere.
// - Once a day (per language, S.ld); an unfinished puzzle is kept for the day (S.ld.cur) and continues where you
//   left it. Test mode also offers practice rounds that don't count (and aren't kept).
//   Stats: best score, days in a row at ldX() points or more (100; Japanese 80), a 30-day chart.
// - Words: data/letterdrop/<code>.txt (data/letterdrop/README.md: where they come from, the licence). Spanish and
//   French accents count as the plain letter (á = a); Swedish å ä ö and German ä ö ü are letters of their own.
const LD_X = 100;
const ldX = () => (LANG.code === 'ja' ? 80 : LD_X);
const LD_BOMB = 0.1; // about 5 bombs in a 50-letter puzzle
const ldJa = () => LANG.code === 'ja';
const ldSize = () => (ldJa() ? 6 : 7);
const ldCount = () => (ldJa() ? 40 : 50);
const ldMin = () => (ldJa() ? 2 : 3);
const LDVOW = { es: 'aeiou', de: 'aeiouäöü', fr: 'aeiouy', sv: 'aeiouyåäö', en: 'aeiou', ja: 'あいうえお' };
// accents that are not letters of their own in the language: folded to the plain letter
const ldFold = w => {
  const L = LANG.code;
  if (L !== 'es' && L !== 'fr') return w;
  return w
    .replace(/[áàâä]/g, 'a')
    .replace(/[éèêë]/g, 'e')
    .replace(/[íìîï]/g, 'i')
    .replace(/[óòôö]/g, 'o')
    .replace(/[úùûü]/g, 'u')
    .replace(/ÿ/g, 'y')
    .replace(/ç/g, 'c')
    .replace(/œ/g, 'oe');
};
// the letter groups: [id, points]
const LDCAT = [
  ['v', 1],
  ['1', 1],
  ['2', 2],
  ['3', 3],
  ['4', 5],
  ['5', 8]
];
let LDW = null; // {code, set, show: folded → as written, vow / con: [[letter, weight]], cat: letter → group id}
async function ldWords() {
  const L = LANG.code;
  if (LDW && LDW.code === L) return LDW;
  const r = await fetch(new URL('data/letterdrop/' + L + '.txt', document.baseURI));
  if (!r.ok) throw new Error('no word list');
  const ws = (await r.text()).split('\n').filter(Boolean);
  const set = new Set(),
    show = {},
    cnt = {};
  for (const w of ws) {
    const f = ldFold(w);
    if (!set.has(f)) show[f] = w;
    set.add(f);
    for (const ch of f) cnt[ch] = (cnt[ch] || 0) + 1;
  }
  const V = LDVOW[L] || 'aeiou',
    all = Object.entries(cnt).sort((a, b) => b[1] - a[1]),
    vow = all.filter(([ch]) => V.includes(ch)),
    con = all.filter(([ch]) => !V.includes(ch)),
    tot = con.reduce((s, [, n]) => s + n, 0),
    cat = {};
  vow.forEach(([ch]) => (cat[ch] = 'v'));
  // consonants by their share of all consonants: the commonest 45 % → 1, then 70 % → 2, 87 % → 3, 96 % → 5, the rest 8
  let acc = 0;
  for (const [ch, n] of con) {
    const before = acc / tot;
    acc += n;
    cat[ch] = before < 0.45 ? '1' : before < 0.7 ? '2' : before < 0.87 ? '3' : before < 0.96 ? '4' : '5';
  }
  LDW = { code: L, set, show, vow, con, cat };
  return LDW;
}
const ldVal = ch => (LDCAT.find(x => x[0] === (LDW.cat[ch] || '5')) || [0, 8])[1];
// the same letters for everyone today: a small seeded random generator (mulberry32) over the date and the language
function ldRng(seed) {
  let a = 0;
  for (const ch of seed) a = (Math.imul(a ^ ch.charCodeAt(0), 2654435761) + 1) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function ldPick(r, F) {
  const tot = F.reduce((s, [, w]) => s + w, 0);
  let x = r() * tot;
  for (const [ch, w] of F) {
    x -= w;
    if (x <= 0) return ch;
  }
  return F[0][0];
}
// the day's letters and which of them are bombs
function ldLetters(seed, n) {
  const r = ldRng(seed),
    out = [],
    bomb = [];
  let cons = 0,
    vows = 0;
  for (let i = 0; i < n; i++) {
    let ch;
    if (ldJa()) ch = ldPick(r, LDW.vow.concat(LDW.con));
    else {
      // about a third are vowels: never more than 3 consonants or 2 vowels in a row
      const v = cons >= 3 || (vows < 2 && r() < 0.28);
      ch = ldPick(r, v ? LDW.vow : LDW.con);
      cons = v ? 0 : cons + 1;
      vows = v ? vows + 1 : 0;
    }
    out.push(ch);
    bomb.push(r() < LD_BOMB);
  }
  return { letters: out, bombs: bomb };
}
const ldDay = () => today();
const ldS = () => {
  S.ld = S.ld && typeof S.ld === 'object' ? S.ld : {};
  S.ld.d = S.ld.d || {}; // day → points
  if (S.ld.cur && S.ld.cur.day !== ldDay()) delete S.ld.cur; // an unfinished puzzle only lasts its day
  return S.ld;
};
function ldStats() {
  const d = ldS().d,
    best = Math.max(0, ...Object.values(d));
  // days in a row (up to today, or yesterday if today isn't played yet) with at least ldX() points
  let run = 0;
  const day = k => {
    const t = new Date(Date.now() - k * DAY);
    return t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate();
  };
  for (let k = d[day(0)] != null ? 0 : 1; k < 400; k++) {
    if ((d[day(k)] || 0) >= ldX()) run++;
    else break;
  }
  const last30 = Array.from({ length: 30 }, (_, i) => d[day(29 - i)]);
  return { best, run, last30 };
}
function ldChart(vals) {
  const W = 300,
    H = 70,
    mx = Math.max(ldX() * 1.5, ...vals.map(v => v || 0)),
    bw = W / vals.length,
    y = v => H - (H * v) / mx;
  return `<svg class="ldchart" viewBox="0 0 ${W} ${H + 14}" role="img" aria-label="Your points, the last 30 days">${vals
    .map((v, i) =>
      v == null
        ? ''
        : `<rect x="${(i * bw + 1).toFixed(1)}" y="${y(v).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${(H - y(v)).toFixed(1)}" rx="2" class="${v >= ldX() ? 'hi' : ''}"/>`
    )
    .join(
      ''
    )}<path d="M0 ${y(ldX()).toFixed(1)}H${W}" class="x"/><text x="${W}" y="${H + 12}" text-anchor="end">today</text><text x="0" y="${H + 12}">30 days ago</text></svg>`;
}
SUI.drop = () => {
  const st = ldStats(),
    L = ldS(),
    done = L.d[ldDay()],
    cur = L.cur;
  return {
    html: `<div class="ldh"><div><h3>Letter drop</h3><p>Today’s puzzle in ${esc(LANG.name)}: ${ldCount()} letters fall one at a time, and you pick the column. Any word across or down, forwards or backwards (${ldMin()}+ letters), vanishes and the letters above drop, which can make more words. No clock. Everyone gets the same letters today; you can play once a day.</p></div></div>
 <dl class="rstats ldst"><div><dt>Today</dt><dd>${done != null ? done + ' points' : cur ? 'in progress' : 'not played yet'}</dd></div><div><dt>Best</dt><dd>${st.best}</dd></div><div><dt>Days in a row at ${ldX()}+</dt><dd>${st.run}</dd></div></dl>
 ${ldChart(st.last30)}
 <p class="hh">Points: 1 for each letter you drop. A word scores its letters’ points added up × its length, and a combo (a word made by letters dropping) doubles, then triples… Vowels and the commonest letters are worth 1, rarer ones 2, 3, 5 and 8 (the colour shows which). A letter in a circle is a bomb: when its word vanishes, it clears the 8 squares around it. Word lists: FrequencyWords (Hermit Dave, CC BY-SA 4.0) checked against Hunspell dictionaries.</p>
 <div class="gofoot"><div class="pinfo"><b id="dsum">${done != null ? 'Come back tomorrow for a new puzzle.' : cur ? 'Your puzzle is waiting where you left it.' : 'Today’s puzzle is ready.'}</b><span id="sinfo">${done != null ? 'Practice: a random puzzle that doesn’t count.' : ''}</span></div><button class="pri go" id="sgo">${done != null ? 'Practice round' : cur ? 'Continue today’s puzzle' : 'Play today’s puzzle'}</button></div>`,
    upd: () => {}
  };
};
let ld = null;
function dropGo(cfg) {
  // the word list first (fetched once per language), then the round
  if (!LDW || LDW.code !== LANG.code) {
    ldWords().then(
      () => dropGo(cfg),
      () => toast('The word list could not load. Check your connection.')
    );
    return;
  }
  const L = ldS(),
    practice = L.d[ldDay()] != null,
    N = ldSize(),
    seed = practice ? 'p' + Math.random() : ldDay() + '|' + LANG.code,
    lb = ldLetters(seed, ldCount()),
    cur = !practice && L.cur;
  ld = {
    m: 'drop',
    cfg: cfg || {},
    t: '',
    practice,
    letters: lb.letters,
    bombs: lb.bombs,
    i: cur ? cur.i : 0,
    g: cur ? cur.g : Array.from({ length: N }, () => Array(N).fill('')), // g[row][col], row 0 at the top
    gb: cur ? cur.gb : Array.from({ length: N }, () => Array(N).fill(0)), // 1 where a bomb is
    score: cur ? cur.score : 0,
    words: cur ? cur.words : [],
    best: cur ? cur.best : 0, // the longest combo
    busy: false,
    ans: cur ? cur.i : 0,
    right: cur ? cur.words.length : 0,
    n: ldCount()
  };
  inProg = 'drop';
  look('drop');
  ldDraw();
}
// keep the day's unfinished puzzle (not practice rounds)
function ldKeep() {
  const s = ld;
  if (s.practice) return;
  ldS().cur = { day: ldDay(), i: s.i, g: s.g, gb: s.gb, score: s.score, words: s.words, best: s.best };
  save();
}
const ldUp = ch => (ldJa() ? ch : ch.toUpperCase());
const ldTile = (ch, bomb, cls) =>
  `<span class="ldc on c${LDW.cat[ch] || '5'}${bomb ? ' bomb' : ''}${cls || ''}"><i>${esc(ldUp(ch))}</i><sub>${ldVal(ch)}</sub></span>`;
function ldDraw(flash, boom) {
  const s = ld,
    N = ldSize(),
    nx = s.letters.slice(s.i, s.i + 3);
  const cell = (r, c) => {
    const ch = s.g[r][c],
      k = r + ',' + c,
      f = (flash && flash.has(k) ? ' fl' : '') + (boom && boom.has(k) ? ' boom' : '');
    return ch ? ldTile(ch, s.gb[r][c], f) : `<span class="ldc${f}"></span>`;
  };
  $('#stage').innerHTML =
    `<div class="ldtop"><div class="ldnext"><span class="ldlab">Next</span>${nx.map((ch, k) => ldTile(ch, s.bombs[s.i + k], k ? ' sm' : ' cur')).join('') || '<span class="ldlab">That was the last letter</span>'}</div><div class="ldsc"><b>${s.score}</b><span>points · ${s.letters.length - s.i} letters left</span></div></div>` +
    `<div class="ldg" style="--n:${N}" role="grid" aria-label="The grid: tap a column to drop the letter">${Array.from({ length: N }, (_, c) => `<button type="button" class="ldcol" data-c="${c}" data-k="${c + 1}" aria-label="Column ${c + 1}"${s.g[0][c] || s.busy ? ' disabled' : ''}>${Array.from({ length: N }, (_, r) => cell(r, c)).join('')}</button>`).join('')}</div>` +
    `<div class="ldlog" id="ldlog">${s.words
      .slice(-4)
      .reverse()
      .map(
        w =>
          `<span><b lang="${LANG.code}">${esc(w.w)}</b>${w.m ? ` <small>${esc(w.m)}</small>` : ''} +${w.p}</span>`
      )
      .join('')}</div>`;
  $('#stage .ldg').onclick = e => {
    const b = e.target.closest('.ldcol');
    if (b && !b.disabled) ldDrop(+b.dataset.c);
  };
}
// the words in the grid now: every run across and down, longest first; a word inside a longer one doesn't count
function ldFind() {
  const s = ld,
    N = ldSize(),
    min = ldMin(),
    found = [];
  const lines = [];
  for (let r = 0; r < N; r++) lines.push(Array.from({ length: N }, (_, c) => [r, c]));
  for (let c = 0; c < N; c++) lines.push(Array.from({ length: N }, (_, r) => [r, c]));
  // backwards too: right to left and bottom to top
  lines.push(...lines.map(l => l.slice().reverse()));
  const have = new Set(); // the same letters read both ways count once
  for (const line of lines) {
    const got = [];
    for (let len = N; len >= min; len--)
      for (let a = 0; a + len <= N; a++) {
        const cs = line.slice(a, a + len);
        if (cs.some(([r, c]) => !s.g[r][c])) continue;
        if (got.some(([a2, l2]) => a >= a2 && a + len <= a2 + l2)) continue;
        const w = cs.map(([r, c]) => s.g[r][c]).join('');
        const key = cs
          .map(x => x.join(','))
          .sort()
          .join(' ');
        if (LDW.set.has(w) && !have.has(key)) {
          got.push([a, len]);
          have.add(key);
          found.push({ w, cs });
        }
      }
  }
  return found;
}
function ldFall() {
  const s = ld,
    N = ldSize();
  for (let c = 0; c < N; c++) {
    const col = [];
    for (let r = N - 1; r >= 0; r--) if (s.g[r][c]) col.push([s.g[r][c], s.gb[r][c]]);
    for (let r = N - 1, k = 0; r >= 0; r--, k++) {
      s.g[r][c] = col[k] ? col[k][0] : '';
      s.gb[r][c] = col[k] ? col[k][1] : 0;
    }
  }
}
const ldMeaning = w => {
  const c = C.find(
    x =>
      ldFold(
        String(x.es)
          .replace(/^(el|la|los|las|der|die|das|le|la|les|l’|en|ett|a|an|the) /i, '')
          .toLowerCase()
      ) === w
  );
  return c ? c.en : '';
};
function ldDrop(c) {
  const s = ld,
    N = ldSize();
  if (s.busy || s.i >= s.letters.length || s.g[0][c]) return;
  let r = N - 1;
  while (r >= 0 && s.g[r][c]) r--;
  s.g[r][c] = s.letters[s.i];
  s.gb[r][c] = s.bombs[s.i] ? 1 : 0;
  s.i++;
  s.score += 1;
  s.ans++;
  s.busy = true;
  let step = 0,
    armed = []; // bombs that vanished in a word: they go off when the combos are done
  const done = () => {
    s.busy = false;
    ldDraw();
    ldKeep();
    if (s.i >= s.letters.length || s.g[0].every(Boolean)) setTimeout(ldEnd, 500);
  };
  const go = () => {
    const ws = ldFind();
    if (!ws.length) {
      if (!armed.length) return done();
      // the bombs go off: their square and the 8 around it (a bomb caught in the blast goes off too)
      const blast = new Set(),
        seen = new Set();
      while (armed.length) {
        const [br, bc] = armed.pop();
        if (seen.has(br + ',' + bc)) continue;
        seen.add(br + ',' + bc);
        for (let dr = -1; dr <= 1; dr++)
          for (let dc = -1; dc <= 1; dc++) {
            const r2 = br + dr,
              c2 = bc + dc;
            if (r2 < 0 || r2 >= N || c2 < 0 || c2 >= N || !s.g[r2][c2]) continue;
            const k = r2 + ',' + c2;
            if (!blast.has(k) && s.gb[r2][c2]) armed.push([r2, c2]);
            blast.add(k);
          }
      }
      let pts = 0;
      blast.forEach(k => {
        const [r2, c2] = k.split(',').map(Number);
        pts += ldVal(s.g[r2][c2]);
      });
      s.score += pts;
      if (pts) s.words.push({ w: '💥', m: '', p: pts });
      beep(true);
      ldDraw(null, blast);
      setTimeout(() => {
        blast.forEach(k => {
          const [r2, c2] = k.split(',').map(Number);
          s.g[r2][c2] = '';
          s.gb[r2][c2] = 0;
        });
        ldFall();
        ldDraw();
        setTimeout(go, 220);
      }, 550);
      return;
    }
    step++;
    s.best = Math.max(s.best, step);
    const cells = new Set();
    for (const x of ws) {
      x.cs.forEach(([r2, c2]) => cells.add(r2 + ',' + c2));
      const p = x.cs.reduce((t, [r2, c2]) => t + ldVal(s.g[r2][c2]), 0) * x.w.length * step;
      s.score += p;
      s.right++;
      s.words.push({ w: LDW.show[x.w] || x.w, m: ldMeaning(x.w), p });
    }
    beep(true);
    ldDraw(cells);
    setTimeout(() => {
      cells.forEach(k => {
        const [r2, c2] = k.split(',').map(Number);
        if (s.gb[r2][c2]) armed.push([r2, c2]); // the square stays where it was: that's where it explodes
        s.g[r2][c2] = '';
        s.gb[r2][c2] = 0;
      });
      ldFall();
      ldDraw();
      setTimeout(go, 220);
    }, 450);
  };
  ldDraw();
  setTimeout(go, 120);
}
function ldEnd() {
  const s = ld;
  if (inProg !== 'drop') return;
  inProg = null;
  stageEl.style.minHeight = '';
  if (!s.practice) {
    const L = ldS();
    L.d[ldDay()] = s.score;
    delete L.cur;
    save();
  }
  const st = ldStats();
  look('drop');
  $('#stage').innerHTML =
    `<div class="ldend"><h3>${s.practice ? 'Practice round' : 'Today’s puzzle'} done</h3><div class="big"><b>${s.score}</b><span>points${s.practice ? ' (practice, not counted)' : ''}</span></div>` +
    `<dl class="rstats"><div><dt>Words</dt><dd>${s.words.filter(w => w.w !== '💥').length}</dd></div><div><dt>Longest combo</dt><dd>${s.best ? '×' + s.best : '–'}</dd></div><div><dt>Best</dt><dd>${st.best}</dd></div><div><dt>Days in a row at ${ldX()}+</dt><dd>${st.run}</dd></div></dl>` +
    ldChart(st.last30) +
    (s.words.length
      ? `<h4>Your words</h4><ul class="ldwords">${s.words.map(w => `<li><b lang="${LANG.code}">${esc(w.w)}</b>${w.m ? ` <small>${esc(w.m)}</small>` : ''} <em>+${w.p}</em></li>`).join('')}</ul>`
      : '') +
    `</div><div class="btns endb"><button class="pri" id="same">Practice round</button><button id="endx">Exit</button></div>`;
  bindEnd(s);
}

// ---------- this game in the list of activities (core/games.js) ----------
game('drop', {
  tab: 90,
  test: true, // still being tried out: only with Test mode on
  name: 'Letter drop',
  short: 'Daily',
  icon: '<rect x="4" y="14" width="5" height="5" rx="1"/><rect x="9.5" y="14" width="5" height="5" rx="1"/><rect x="15" y="14" width="5" height="5" rx="1"/><rect x="9.5" y="8.5" width="5" height="5" rx="1"/><path d="M12 2.5v3.5M10.3 4.5 12 6.2l1.7-1.7"/>',
  tip: 'The daily letter puzzle: drop letters, make words',
  look: 'drop',
  go: 'dropGo',
  topic: () => '',
  keys: [['1–7', 'drop in that column']],
  state: () => ld,
  track: 'letter_drop',
  view: 'letter_drop',
  play: 'letter_drop',
  params: (p, a) => {
    p.game_parameters = 'practice=' + (a.practice ? 'yes' : 'no');
  }
});
