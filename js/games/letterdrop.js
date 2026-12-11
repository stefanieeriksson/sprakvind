// games/letterdrop.js: Letter drop ("drop", Test mode): the daily puzzle. Letters fall one at a time; pick a column; words vanish.
//
// Rules (Dec 2026, the owner's design):
// - A 7×7 grid (Japanese: 6×6 with kana) with gravity. One letter at a time, the next two shown. Tap a column to drop it.
// - Any word read left to right or top to bottom (3+ letters; Japanese 2+ kana) vanishes and the letters above drop;
//   new words made by the drop vanish too (a combo). No time limit.
// - Everyone gets the same letters on the same day (seeded by the date and the language): 50 letters (Japanese 40).
//   The game ends after the last letter, or earlier when the letter fits nowhere.
// - Points: 1 for every letter dropped; a word scores its length squared; combo step n multiplies by n.
// - Once a day (per language, S.ld); Test mode also offers a practice round that doesn't count.
//   Stats: best score, days in a row at ldX() points or more (100; Japanese 80), a 30-day chart.
// - Words: data/letterdrop/<code>.txt (data/letterdrop/README.md: where they come from, the licence). Spanish and
//   French accents count as the plain letter (á = a); Swedish å ä ö and German ä ö ü are letters of their own.
const LD_X = 100; // the streak counts days with at least this many points (Japanese, with fewer letters: 80)
const ldX = () => (LANG.code === 'ja' ? 80 : LD_X);
const ldJa = () => LANG.code === 'ja';
const ldSize = () => (ldJa() ? 6 : 7);
const ldCount = () => (ldJa() ? 40 : 50);
const ldMin = () => (ldJa() ? 2 : 3);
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
let LDW = null; // {code, set: Set of folded words, show: folded → the word as written, freq: [[letter, weight]]}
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
  LDW = { code: L, set, show, freq: Object.entries(cnt) };
  return LDW;
}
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
function ldLetters(seed, n) {
  const r = ldRng(seed),
    F = LDW.freq,
    tot = F.reduce((s, [, w]) => s + w, 0),
    out = [];
  for (let i = 0; i < n; i++) {
    let x = r() * tot;
    for (const [ch, w] of F) {
      x -= w;
      if (x <= 0) {
        out.push(ch);
        break;
      }
    }
    if (out.length <= i) out.push(F[0][0]);
  }
  return out;
}
const ldDay = () => today();
const ldS = () => {
  S.ld = S.ld && typeof S.ld === 'object' ? S.ld : {};
  S.ld.d = S.ld.d || {}; // day → points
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
    done = ldS().d[ldDay()];
  return {
    html: `<div class="ldh"><div><h3>Letter drop</h3><p>Today’s puzzle in ${esc(LANG.name)}: ${ldCount()} letters fall one at a time, and you pick the column. Any word across or down (${ldMin()}+ letters) vanishes and the letters above drop, which can make more words. No clock. Everyone gets the same letters today; you can play once a day.</p></div></div>
 <dl class="rstats ldst"><div><dt>Today</dt><dd>${done != null ? done + ' points' : 'not played yet'}</dd></div><div><dt>Best</dt><dd>${st.best}</dd></div><div><dt>Days in a row at ${ldX()}+</dt><dd>${st.run}</dd></div></dl>
 ${ldChart(st.last30)}
 <p class="hh">Points: 1 for each letter, a word scores its length × its length, and a combo (a word made by letters dropping) doubles, then triples… Word lists: FrequencyWords (Hermit Dave, CC BY-SA 4.0) checked against Hunspell dictionaries.</p>
 <div class="gofoot"><div class="pinfo"><b id="dsum">${done != null ? 'Come back tomorrow for a new puzzle.' : 'Today’s puzzle is ready.'}</b><span id="sinfo">${done != null ? 'Practice: a random puzzle that doesn’t count.' : ''}</span></div><button class="pri go" id="sgo">${done != null ? 'Practice round' : 'Play today’s puzzle'}</button></div>`,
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
  const practice = ldS().d[ldDay()] != null;
  const N = ldSize(),
    seed = practice ? 'p' + Math.random() : ldDay() + '|' + LANG.code;
  ld = {
    m: 'drop',
    cfg: cfg || {},
    t: '',
    practice,
    letters: ldLetters(seed, ldCount()),
    i: 0,
    g: Array.from({ length: N }, () => Array(N).fill('')), // g[row][col], row 0 at the top
    score: 0,
    words: [],
    best: 0, // the longest combo
    busy: false,
    ans: 0,
    right: 0,
    n: ldCount()
  };
  inProg = 'drop';
  look('drop');
  ldDraw();
}
// a letter's colour: the same letter always has the same colour
const LDCOL = [
  '#ff6b6b',
  '#ffa94d',
  '#ffd43b',
  '#69db7c',
  '#38d9a9',
  '#4dabf7',
  '#748ffc',
  '#da77f2',
  '#f783ac',
  '#a9e34b'
];
const ldColOf = ch => LDCOL[[...ch].reduce((s, c) => s + c.charCodeAt(0), 0) % LDCOL.length];
const ldUp = ch => (ldJa() ? ch : ch.toUpperCase());
function ldDraw(flash) {
  const s = ld,
    N = ldSize(),
    nx = s.letters.slice(s.i, s.i + 3);
  const cell = (r, c) => {
    const ch = s.g[r][c],
      f = flash && flash.has(r + ',' + c);
    return `<span class="ldc${ch ? ' on' : ''}${f ? ' fl' : ''}"${ch ? ` style="--lc:${ldColOf(ch)}"` : ''}>${ch ? esc(ldUp(ch)) : ''}</span>`;
  };
  $('#stage').innerHTML =
    `<div class="ldtop"><div class="ldnext"><span class="ldlab">Next</span>${nx.map((ch, k) => `<span class="ldc on${k ? ' sm' : ' cur'}" style="--lc:${ldColOf(ch)}">${esc(ldUp(ch))}</span>`).join('') || '<span class="ldlab">That was the last letter</span>'}</div><div class="ldsc"><b>${s.score}</b><span>points · ${s.letters.length - s.i} letters left</span></div></div>` +
    `<div class="ldg" style="--n:${N}" role="grid" aria-label="The grid: tap a column to drop the letter">${Array.from({ length: N }, (_, c) => `<button type="button" class="ldcol" data-c="${c}" aria-label="Column ${c + 1}"${s.g[0][c] || s.busy ? ' disabled' : ''}>${Array.from({ length: N }, (_, r) => cell(r, c)).join('')}</button>`).join('')}</div>` +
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
  for (const line of lines) {
    const got = [];
    for (let len = N; len >= min; len--)
      for (let a = 0; a + len <= N; a++) {
        const cs = line.slice(a, a + len);
        if (cs.some(([r, c]) => !s.g[r][c])) continue;
        if (got.some(([a2, l2]) => a >= a2 && a + len <= a2 + l2)) continue;
        const w = cs.map(([r, c]) => s.g[r][c]).join('');
        if (LDW.set.has(w)) {
          got.push([a, len]);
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
    for (let r = N - 1; r >= 0; r--) if (s.g[r][c]) col.push(s.g[r][c]);
    for (let r = N - 1, k = 0; r >= 0; r--, k++) s.g[r][c] = col[k] || '';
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
  s.g[r][c] = s.letters[s.i++];
  s.score += 1;
  s.ans++;
  s.busy = true;
  let step = 0;
  const go = () => {
    const ws = ldFind();
    if (!ws.length) {
      s.busy = false;
      ldDraw();
      const full = s.g[0].every(Boolean);
      if (s.i >= s.letters.length || full) setTimeout(ldEnd, 500);
      return;
    }
    step++;
    s.best = Math.max(s.best, step);
    const cells = new Set();
    for (const x of ws) {
      x.cs.forEach(([r2, c2]) => cells.add(r2 + ',' + c2));
      const p = x.w.length * x.w.length * step;
      s.score += p;
      s.right++;
      s.words.push({ w: LDW.show[x.w] || x.w, m: ldMeaning(x.w), p });
    }
    beep(true);
    ldDraw(cells);
    setTimeout(() => {
      cells.forEach(k => {
        const [r2, c2] = k.split(',').map(Number);
        s.g[r2][c2] = '';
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
    ldS().d[ldDay()] = s.score;
    save();
  }
  const st = ldStats();
  look('drop');
  $('#stage').innerHTML =
    `<div class="ldend"><h3>${s.practice ? 'Practice round' : 'Today’s puzzle'} done</h3><div class="big"><b>${s.score}</b><span>points${s.practice ? ' (practice, not counted)' : ''}</span></div>` +
    `<dl class="rstats"><div><dt>Words</dt><dd>${s.words.length}</dd></div><div><dt>Longest combo</dt><dd>${s.best ? '×' + s.best : '–'}</dd></div><div><dt>Best</dt><dd>${st.best}</dd></div><div><dt>Days in a row at ${ldX()}+</dt><dd>${st.run}</dd></div></dl>` +
    ldChart(st.last30) +
    (s.words.length
      ? `<h4>Your words</h4><ul class="ldwords">${s.words.map(w => `<li><b lang="${LANG.code}">${esc(w.w)}</b>${w.m ? ` <small>${esc(w.m)}</small>` : ''} <em>+${w.p}</em></li>`).join('')}</ul>`
      : '') +
    `</div><div class="btns endb"><button class="pri" id="same">Practice round</button><button id="endx">Exit</button></div>`;
  bindEnd(s);
}
