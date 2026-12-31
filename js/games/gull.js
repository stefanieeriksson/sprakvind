// games/gull.js: The gull (HP only, products/hp/gull/README.md), on its pier in the Gothenburg harbour. A home view
// with three activities (stolen words: win back what it took while you were away; the duel: 10 words against it;
// tutor mode: it guesses wrong with confidence, you pick the right meaning among five), each a round with the
// game's own answer tiles and an end screen. It talks (typed out, beak moving), blinks, bobs and reacts.
// Lines: the language file's "gull" section. Drawing and harbour: games/gull-art.js. Saved per language in S.gl:
// {seen: last visit (today()), st: day of the last steal, w: [stolen card ids], n: words won back in all,
//  dw: the day of the last duel win (its chips come once a day), hi: 1 once it has introduced itself}.

const GL_MAX = 5, // never more stolen words than this: no backlog
  GL_DUEL = 10,
  GL_TUTOR = 5;
// the levels: one per 10 words won back (titles in the language file); grown up (white) from level 2
const glLevel = () => Math.min(5, Math.floor(((S.gl && S.gl.n) || 0) / 10));
function glDays(d) {
  if (!d) return 0;
  const [y, m, dd] = String(d).split('-').map(Number),
    now = new Date();
  return Math.round(
    (new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(y, m - 1, dd)) / DAY
  );
}
// a line for an event, with {ord}, {fel}, {n} filled in
function glLine(k, v) {
  const L = ((PACK && PACK.gull) || {})[k] || [];
  const s = L.length ? L[Math.floor(Math.random() * L.length)] : '';
  return s.replace(/\{(\w+)\}/g, (m, x) => (v && v[x] !== undefined ? v[x] : m));
}
const glCard = id => C.find(c => c.id === id);
// words it may steal: learned (box 2 or more), open, not already stolen
const glLoot = () => openC().filter(c => box(c.id).b >= 2 && !S.gl.w.includes(c.id));
// words for the duel and tutor mode: open words, the ones with near-misses (wo) first
const glPool = () => {
  const o = openC(),
    has = c => c.wo && c.wo.length >= 4;
  return mix(o.filter(has)).concat(mix(o.filter(c => !has(c))));
};

let glSay = '',
  glMood = 'smug',
  glAct = 'steal', // the picked activity on the home view
  glR = null, // the running round: {act, cs, i, ok, me, gull, chips, done}
  glNew = []; // words stolen on this visit (they drop onto the pier)

// a visit: greet by how long you've been away, then (once a day) steal a few learned words
function glVisit() {
  const g = S.gl;
  g.w = (g.w || []).filter(glCard);
  const away = g.seen ? glDays(g.seen) : 0,
    t = today();
  glNew = [];
  if (g.st !== t) {
    const want = Math.min(GL_MAX - g.w.length, g.st ? Math.min(3, Math.max(1, away)) : 2);
    mix(glLoot())
      .slice(0, Math.max(0, want))
      .forEach(c => {
        g.w.push(c.id);
        glNew.push(c.id);
      });
    g.st = t;
  }
  if (!g.hi) {
    g.hi = 1;
    glSay = glLine('intro');
    glMood = 'smug';
  } else {
    const k =
      away >= 30 ? 'away30' : away >= 7 ? 'away7' : away >= 3 ? 'away3' : away >= 1 ? 'away1' : 'hello';
    glMood = { away1: 'think', away3: 'smug', away7: 'smug', away30: 'shock', hello: 'smug' }[k];
    glSay = glLine(k);
  }
  if (glNew.length) {
    glSay += ' ' + glLine('steal', { n: glNew.length });
    glMood = 'happy';
  } else if (!g.w.length && !glLoot().length) glSay += ' ' + glLine('empty');
  g.seen = t;
  save();
}

// ---------- the gull: drawn, talking, reacting ----------
const glBird = mood => {
  const lv = glLevel();
  return gullSVG({ adult: lv >= 2, mood, eq: { head: lv >= 4 ? 'studcap' : '', hold: 'rakmacka' } });
};
let glTypeT = 0;
// say a line: typed out with the beak moving, then the mood it ends in
function glSpeak(text, mood) {
  glSay = text;
  glMood = mood || 'smug';
  clearInterval(glTypeT);
  const p = stageEl.querySelector('.glsay'),
    bd = stageEl.querySelector('.glbird');
  if (!p || !bd) return;
  let i = 0;
  bd.innerHTML = glBird('talk');
  p.textContent = '';
  glTypeT = setInterval(() => {
    i += 2;
    p.textContent = text.slice(0, i);
    if (i >= text.length) {
      clearInterval(glTypeT);
      p.textContent = text;
      if (stageEl.querySelector('.glbird') === bd) bd.innerHTML = glBird(glMood);
    }
  }, 28);
}
function glReact(kind) {
  const bd = stageEl.querySelector('.glbird');
  if (!bd) return;
  bd.classList.remove('hop', 'ruffle');
  void bd.offsetWidth;
  bd.classList.add(kind);
}
// "+2 marker" rising from the level badge
function glChips(n) {
  if (!n) return;
  earn(n);
  paint();
  const sc = stageEl.querySelector('.glscene');
  if (!sc) return;
  const f = document.createElement('span');
  f.className = 'glplus';
  f.textContent = tr('+{n} chips', { n });
  sc.appendChild(f);
  setTimeout(() => f.remove(), 1600);
}

// ---------- the screen: the harbour scene, then the panel for the view ----------
const GL_ACTS = {
  steal: {
    name: () => tr('Stolen words'),
    desc: () => tr('The gull took words you know. Win them back.'),
    stat: () => (S.gl.w.length ? tr('{n} stolen', { n: S.gl.w.length }) : tr('Nothing stolen')),
    sum: () =>
      tr('{n} words · about {m} min', { n: S.gl.w.length, m: Math.max(1, Math.ceil(S.gl.w.length / 3)) }),
    go: () => tr('Win them back'),
    can: () => S.gl.w.length > 0,
    icon: '<path d="M5 9h14l-1.5 10.5h-11z"/><path d="M9 9V7a3 3 0 0 1 6 0v2"/>'
  },
  duel: {
    name: () => tr('Duel'),
    desc: () => tr('{n} words, you against the gull.', { n: GL_DUEL }),
    stat: () => (S.gl.dw === today() ? tr('Won today') : tr('5 chips for a win')),
    sum: () => tr('{n} words · about {m} min', { n: GL_DUEL, m: 3 }),
    go: () => tr('Start the duel'),
    can: () => openC().length >= 4,
    icon: '<path d="M5 19 15 9M9 5l10 10M4 16l4 4M16 4l4 4"/>'
  },
  tutor: {
    name: () => tr('Teach the gull'),
    desc: () => tr('It guesses wrong with confidence. Put it right.'),
    stat: () => tr('{n} words, five options', { n: GL_TUTOR }),
    sum: () => tr('{n} words · about {m} min', { n: GL_TUTOR, m: 2 }),
    go: () => tr('Teach it'),
    can: () => glPool().some(c => c.wo && c.wo.length >= 4),
    icon: '<path d="M3 9l9-5 9 5-9 5z"/><path d="M7 11v5c3 2 7 2 10 0v-5"/>'
  }
};
function glStart() {
  inProg = null;
  look(lookOf('gull'));
  S.gl = S.gl && typeof S.gl === 'object' ? S.gl : {};
  S.gl.w = S.gl.w || [];
  if (S.gl.seen !== today() || !glSay) glVisit();
  glR = null;
  glDraw();
  glSpeak(glSay, glMood);
}
function glDraw() {
  const g = S.gl,
    lv = glLevel(),
    titles = ((PACK && PACK.gull) || {}).levels || [],
    n = g.n || 0,
    left = lv >= 5 ? 0 : (lv + 1) * 10 - n;
  const loot = g.w
    .map(glCard)
    .filter(Boolean)
    .map(
      (c, i) =>
        `<span class="gltag${glNew.includes(c.id) ? ' new' : ''}" data-tw="${esc(c.id)}" style="--i:${i}" lang="${LANG.code}">${esc(c.es)}</span>`
    )
    .join('');
  stageEl.innerHTML = `<div class="glw">
  <div class="glscene">${gullHarbour()}
    <div class="gllevel"><b>${esc(titles[lv] || '')}</b><span class="glbar"><i style="width:${lv >= 5 ? 100 : (n % 10) * 10}%"></i></span><small>${left ? tr('{n} words to the next level', { n: left }) : tr('Top level')}</small></div>
    <div class="glloot">${loot}</div>
    <div class="glbird">${glBird(glMood)}</div>
    <div class="glbub"><p class="glsay" aria-live="polite">${esc(glSay)}</p></div>
  </div>
  <div class="glpanel"></div>
</div>`;
  glNew = [];
  const p = stageEl.querySelector('.glpanel');
  if (!glR) glHome(p);
  else if (glR.done) glEnd(p);
  else glQ(p);
}

// the home view: three activity cards and the start bar
function glHome(p) {
  if (!GL_ACTS[glAct].can() && glAct === 'steal') glAct = 'duel';
  const cards = Object.entries(GL_ACTS)
    .map(
      ([k, a]) =>
        `<button type="button" class="glcard c-${k}" data-ga="${k}" aria-pressed="${glAct === k}"><span class="glci"><svg viewBox="0 0 24 24" aria-hidden="true">${a.icon}</svg></span><b>${esc(a.name())}</b><span class="glcd">${esc(a.desc())}</span><span class="glcs">${esc(a.stat())}</span></button>`
    )
    .join('');
  const a = GL_ACTS[glAct],
    can = a.can();
  p.innerHTML = `<div class="glcards">${cards}</div>
  ${!openC().some(c => S.b[c.id]) ? `<p class="glhint">${tr('Learn some words first, then the gull has something to take.')} <button type="button" class="gllink" data-go="cards">${tr('Go to Study Hall')}</button></p>` : ''}
  <div class="gofoot glgo"><span class="gico" aria-hidden="true">${glBird('smug').replace('class="gullsvg"', 'class="gullsvg glmini"')}</span><div class="pinfo"><b>${esc(a.name())}</b><span>${esc(can ? a.sum() : a.stat())}</span></div><button type="button" class="launch" ${can ? '' : 'disabled'}>${esc(a.go())}</button></div>`;
  p.querySelectorAll('[data-ga]').forEach(
    b =>
      (b.onclick = () => {
        glAct = b.dataset.ga;
        glHome(p);
      })
  );
  const gs = p.querySelector('[data-go]');
  if (gs) gs.onclick = () => switchTo('cards');
  p.querySelector('.launch').onclick = () => can && glBegin(glAct);
}
function glBegin(act) {
  const cs =
    act === 'steal'
      ? S.gl.w.map(glCard).filter(Boolean)
      : act === 'duel'
        ? glPool().slice(0, GL_DUEL)
        : glPool()
            .filter(c => c.wo && c.wo.length >= 4)
            .slice(0, GL_TUTOR);
  glR = { act, cs, i: 0, ok: 0, me: 0, gull: 0, chips: 0, done: false };
  glDraw();
  if (act === 'duel') glSpeak(glLine('duelStart'), 'smug');
  else if (act === 'steal') glSpeak(glLine('stealStart'), 'smug');
}

// a question: the word, its options as the game's answer tiles (keys 1–5), then the answer with its example
function glOptsFor(c, k) {
  const pool =
    c.wo && c.wo.length >= k - 1
      ? c.wo.slice()
      : C.filter(x => x.t === c.t && x.id !== c.id && x.en !== c.en).map(x => x.en);
  return mix([c.en].concat(mix(pool).slice(0, k - 1)));
}
function glQ(p) {
  const r = glR,
    c = r.cs[r.i],
    k = r.act === 'tutor' ? 5 : 4,
    opts = glOptsFor(c, k);
  const head =
    r.act === 'duel'
      ? `<span class="glsc"><b>${tr('You')} ${r.me}</b> – <b>${r.gull} ${tr('The gull')}</b></span>`
      : `<span class="glsc">${tr('{n} correct', { n: r.ok })}</span>`;
  const dots = r.cs.map((_, i) => `<i class="${i < r.i ? 'd' : i === r.i ? 'on' : ''}"></i>`).join('');
  if (r.act === 'tutor')
    glSpeak(glLine('tutorGuess', { ord: c.es, fel: c.wo[Math.floor(Math.random() * c.wo.length)] }), 'smug');
  p.innerHTML = `<div class="glround">
  <div class="glrh"><span class="gldots">${dots}</span><span class="glpos">${tr('Word {i} of {n}', { i: r.i + 1, n: r.cs.length })}</span>${head}</div>
  <p class="glword" lang="${LANG.code}">${esc(c.es)}</p>
  <div class="opts tiles${k > 4 ? ' five' : ''}" role="group" aria-label="${tr('Answer options')}">${opts
    .map(
      (o, i) =>
        `<button class="tile t${i}" data-a="${esc(o)}"><svg class="shp" viewBox="0 0 20 20" aria-hidden="true">${SHP[i] || SHP[0]}</svg><span class="tx">${esc(o)}</span><span class="mk" aria-hidden="true"></span><kbd class="kb">${i + 1}</kbd></button>`
    )
    .join('')}</div>
  <div class="glfb"></div>
</div>`;
  const bx = p.querySelector('.opts');
  bx.onclick = e => {
    const b = e.target.closest('button');
    if (!b || bx.dataset.done) return;
    bx.dataset.done = 1;
    bx.classList.add('done');
    const ok = b.dataset.a === c.en;
    b.classList.add(ok ? 'ok' : 'bad');
    if (!ok) [...bx.children].forEach(x => x.dataset.a === c.en && x.classList.add('ok'));
    record(c, ok);
    glAnswer(p, c, ok);
  };
}
function glAnswer(p, c, ok) {
  const r = glR,
    fb = p.querySelector('.glfb');
  let extra = '';
  if (ok) r.ok++;
  if (r.act === 'steal') {
    if (ok) {
      S.gl.w = S.gl.w.filter(id => id !== c.id);
      const was = glLevel();
      S.gl.n = (S.gl.n || 0) + 1;
      r.chips += 2;
      glChips(2);
      const tag = stageEl.querySelector(`.gltag[data-tw="${CSS.escape(c.id)}"]`);
      if (tag) tag.classList.add('back');
      glSpeak(glLine(S.gl.w.length ? 'wonBack' : 'allBack', { ord: c.es }), 'shock');
      glReact('ruffle');
      if (glLevel() > was) setTimeout(() => glSpeak(glLine('levelUp'), 'proud'), 1800);
    } else {
      glSpeak(glLine('keptIt', { ord: c.es }), 'happy');
      glReact('hop');
    }
  } else if (r.act === 'duel') {
    const gok = Math.random() < Math.min(0.8, 0.55 + glLevel() * 0.05);
    if (ok) r.me++;
    if (gok) r.gull++;
    const gp = gok ? c.en : c.wo && c.wo.length ? c.wo[Math.floor(Math.random() * c.wo.length)] : '…';
    extra = `<p class="glgull ${gok ? 'y' : 'n'}">${tr('The gull answered: {x}', { x: esc(gp) })}</p>`;
    glReact(gok ? 'hop' : 'ruffle');
    const sc = p.querySelector('.glsc');
    if (sc) sc.innerHTML = `<b>${tr('You')} ${r.me}</b> – <b>${r.gull} ${tr('The gull')}</b>`;
  } else {
    if (ok) {
      r.chips += 1;
      glChips(1);
    }
    glSpeak(glLine(ok ? 'tutorCorrected' : 'tutorWrong', { ord: c.es }), ok ? 'shock' : 'happy');
    glReact(ok ? 'ruffle' : 'hop');
  }
  save();
  const last = r.i >= r.cs.length - 1;
  fb.innerHTML = `<p class="glres ${ok ? 'y' : 'n'}">${ok ? tr('Correct!') : tr('Not quite: {x}', { x: `<b>${esc(c.en)}</b>` })}</p>${extra}
  <p class="glex" lang="${LANG.code}">${esc(c.x[0])}</p>${c.nt ? `<p class="glnt">${esc(c.nt)}</p>` : ''}
  <button type="button" class="launch glnext">${last ? tr('See the result') : tr('Next word')} <kbd class="kb">Enter</kbd></button>`;
  fb.querySelector('.glnext').onclick = () => {
    r.i++;
    if (r.i >= r.cs.length) {
      r.done = true;
      glDraw();
      glFinish();
    } else glQ(p);
  };
  fb.querySelector('.glnext').focus({ preventScroll: true });
}
// the end of a round: what it says, the chips
function glFinish() {
  const r = glR;
  if (r.act === 'duel') {
    const won = r.me > r.gull,
      draw = r.me === r.gull;
    if (won && S.gl.dw !== today()) {
      S.gl.dw = today();
      r.chips += 5;
      glChips(5);
      glEnd(stageEl.querySelector('.glpanel'));
    }
    glSpeak(
      glLine(won ? 'duelYouWin' : draw ? 'duelDraw' : 'duelGullWins'),
      won ? 'tired' : draw ? 'think' : 'proud'
    );
    glReact(won ? 'ruffle' : 'hop');
  } else if (r.act === 'steal')
    glSpeak(glLine(S.gl.w.length ? 'stealEnd' : 'allBack'), S.gl.w.length ? 'happy' : 'tired');
  else
    glSpeak(
      glLine(r.ok >= r.cs.length - 1 ? 'tutorCorrected' : 'tutorWrong'),
      r.ok >= r.cs.length - 1 ? 'shock' : 'happy'
    );
  save();
}
// the end screen: the result, the chips, Play again / Exit
function glEnd(p) {
  const r = glR;
  const big =
    r.act === 'duel'
      ? `${tr('You')} ${r.me} – ${r.gull} ${tr('The gull')}`
      : tr('{n} of {m} correct', { n: r.ok, m: r.cs.length });
  p.innerHTML = `<div class="glend"><p class="glbig">${esc(big)}</p><p class="glchips">${r.chips ? esc(tr('+{n} chips', { n: r.chips })) : ''}</p>
  <div class="glendb"><button type="button" class="launch glagain">${tr('Play again')}</button><button type="button" class="glexit">${tr('Exit')}</button></div></div>`;
  const again = p.querySelector('.glagain');
  if (r.act === 'steal' && !S.gl.w.length) again.remove();
  else again.onclick = () => glBegin(r.act);
  p.querySelector('.glexit').onclick = () => {
    glR = null;
    glDraw();
  };
}
// keys while the gull is open: 1–5 answer, Enter goes on
document.addEventListener('keydown', e => {
  if (typeof mode === 'undefined' || mode !== 'gull' || e.metaKey || e.ctrlKey || e.altKey) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return;
  const bx = stageEl && stageEl.querySelector('.glround .opts');
  if (bx && !bx.dataset.done && /^[1-5]$/.test(e.key)) {
    const b = bx.children[+e.key - 1];
    if (b) {
      e.preventDefault();
      b.click();
    }
  } else if (e.key === 'Enter') {
    const nx = stageEl && stageEl.querySelector('.glnext');
    if (nx && document.activeElement !== nx) {
      e.preventDefault();
      nx.click();
    }
  }
});

// ---------- this activity in the list of activities (core/games.js): no set-up screen, it opens straight away ----------
game('gull', {
  products: ['hp'],
  tab: 10, // first: HP's own activity
  name: 'The gull',
  short: 'Gull',
  // the whole gull on its pier (her pick "2", Dec 2026), nested in the tab's 24×24 icon
  icon: () =>
    gullSVG({ adult: glLevel() >= 2, mood: 'smug', eq: { hold: 'rakmacka' } })
      .replace(/viewBox="[^"]*"/, 'viewBox="6 20 214 180"')
      .replace('<svg ', '<svg x="0" y="0" width="24" height="24" '),
  tip: 'The gull steals your words. Win them back.',
  look: 'gull',
  open: () => glStart(),
  view: 'gull'
});
