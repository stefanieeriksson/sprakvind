// games/gull.js: The gull (HP only, products/hp/gull/README.md): it greets you, gets more irritated the longer you're
// away, and has three activities: it steals words you've learned (win them back), a 10-word duel, and tutor mode
// (it guesses wrong with confidence; you pick the right meaning among five). Its lines are the language
// file's "gull" section; the drawing is games/gull-art.js. Saved per language in S.gl (PERL):
// {seen: last visit (today()), st: day of the last steal, w: [stolen card ids], n: words won back in all,
//  dw: the day of the last duel win (its chips come once a day)}. Three activities: steal, duel, tutor (glTab).

const GL_MAX = 5; // never more stolen words than this: no backlog
// the levels: one per 10 words won back (titles in the language file); grown up (white) from level 2
const glLevel = () => Math.min(5, Math.floor(((S.gl && S.gl.n) || 0) / 10));
// days between a today() string and today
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

let glSay = '',
  glMood = 'smug';
// a visit: greet by how long you've been away, then (once a day) steal a few learned words
function glVisit() {
  const g = S.gl;
  g.w = (g.w || []).filter(glCard);
  const away = g.seen ? glDays(g.seen) : 0,
    t = today();
  let stole = 0;
  if (g.st !== t) {
    const want = Math.min(GL_MAX - g.w.length, g.st ? Math.min(3, Math.max(1, away)) : 2),
      loot = mix(glLoot()).slice(0, Math.max(0, want));
    loot.forEach(c => g.w.push(c.id));
    stole = loot.length;
    g.st = t;
  }
  const k = away >= 30 ? 'away30' : away >= 7 ? 'away7' : away >= 3 ? 'away3' : away >= 1 ? 'away1' : 'hello';
  glMood = { away1: 'think', away3: 'smug', away7: 'talk', away30: 'shock', hello: 'smug' }[k];
  glSay = glLine(k, { n: stole });
  if (stole) {
    glSay += ' ' + glLine('steal', { n: stole });
    glMood = 'happy';
  } else if (!g.w.length) glSay += ' ' + glLine(glLoot().length ? 'safe' : 'empty');
  g.seen = t;
  save();
}

let glTab = 'steal', // steal (win back stolen words), duel, tutor
  glDuel = null; // a running duel: {cs: 10 cards, i, me, gull}
function glStart() {
  inProg = null;
  look(lookOf('gull'));
  S.gl = S.gl && typeof S.gl === 'object' ? S.gl : {};
  S.gl.w = S.gl.w || [];
  if (S.gl.seen !== today() || !glSay) glVisit();
  glDraw();
}
// the options for a card: its meaning among k − 1 of its own near-misses (wo), else other meanings of the same type
function glOpts(c, k) {
  const pool =
    c.wo && c.wo.length >= k - 1
      ? c.wo.slice()
      : C.filter(x => x.t === c.t && x.id !== c.id && x.en !== c.en).map(x => x.en);
  return mix([c.en].concat(mix(pool).slice(0, k - 1)));
}
// a question in el: the word, its options; pick → onPick(ok, picked) after marking right/wrong
function glQuestion(el, c, k, head, onPick) {
  el.innerHTML = `<p class="glqw">${head ? head + ' · ' : ''}<b lang="${LANG.code}">${esc(c.es)}</b> · ${tr('What does it mean?')}</p><div class="glopts${k > 4 ? ' five' : ''}">${glOpts(
    c,
    k
  )
    .map(o => `<button type="button" class="glopt">${esc(o)}</button>`)
    .join('')}</div>`;
  el.querySelectorAll('.glopt').forEach(
    b =>
      (b.onclick = () => {
        const ok = b.textContent === c.en;
        el.querySelectorAll('.glopt').forEach(x => {
          x.disabled = true;
          if (x.textContent === c.en) x.classList.add('right');
        });
        if (!ok) b.classList.add('wrong');
        record(c, ok);
        onPick(ok, b.textContent);
      })
  );
}
// words for the duel and tutor mode: open words, the ones with near-misses first
const glPool = () => {
  const o = openC();
  return mix(o.filter(c => c.wo && c.wo.length >= 4)).concat(mix(o.filter(c => !(c.wo && c.wo.length >= 4))));
};
function glSaid(k, v, mood) {
  glSay = glLine(k, v);
  glMood = mood;
  const p = stageEl.querySelector('.glsay');
  if (p) p.textContent = glSay;
  const bd = stageEl.querySelector('.glbird');
  if (bd) bd.innerHTML = glBird();
}
const glBird = () => {
  const lv = glLevel();
  return gullSVG({ adult: lv >= 2, mood: glMood, eq: { head: lv >= 4 ? 'studcap' : '', hold: 'rakmacka' } });
};
function glDraw() {
  const g = S.gl,
    lv = glLevel(),
    titles = ((PACK && PACK.gull) || {}).levels || [];
  const tabs = [
    ['steal', tr('Stolen words') + ` (${g.w.length})`],
    ['duel', tr('Duel')],
    ['tutor', tr('Teach the gull')]
  ]
    .map(
      ([k, n]) =>
        `<button type="button" class="gltab" data-gt="${k}" aria-pressed="${glTab === k}">${esc(n)}</button>`
    )
    .join('');
  stageEl.innerHTML = `<div class="glwrap">
  <div class="glscene">
    <div class="glbird">${glBird()}</div>
    <p class="glsay" aria-live="polite">${esc(glSay)}</p>
  </div>
  <div class="glside">
    <p class="gllv">${esc(titles[lv] || '')} · ${tr('{n} won back', { n: g.n || 0 })}</p>
    <div class="gltabs">${tabs}</div>
    <div class="glbody"></div>
  </div>
</div>`;
  stageEl.querySelectorAll('[data-gt]').forEach(
    b =>
      (b.onclick = () => {
        glTab = b.dataset.gt;
        if (glTab === 'duel' && !glDuel) glSaid('duelStart', null, 'talk');
        if (glTab === 'tutor') glTutor = null;
        glDraw();
      })
  );
  const body = stageEl.querySelector('.glbody');
  if (glTab === 'duel') glDuelDraw(body);
  else if (glTab === 'tutor') glTutorDraw(body);
  else glStealDraw(body);
}

// ---------- 1. the gull steals words: win them back ----------
function glStealDraw(body) {
  const g = S.gl;
  const words = g.w
    .map(glCard)
    .filter(Boolean)
    .map(
      c =>
        `<button type="button" class="glword" data-gw="${esc(c.id)}"><b lang="${LANG.code}">${esc(c.es)}</b><span>${tr('Win it back')}</span></button>`
    )
    .join('');
  body.innerHTML = `<h2 class="glh">${tr('Stolen words')} <span>${g.w.length}/${GL_MAX}</span></h2>
    <div class="glwords">${words || `<p class="muted">${tr('Nothing stolen right now.')}</p>`}</div><div class="glq"></div>`;
  body.querySelectorAll('[data-gw]').forEach(
    b =>
      (b.onclick = () => {
        const c = glCard(b.dataset.gw);
        body.querySelectorAll('.glword').forEach(x => x.classList.toggle('on', x === b));
        glQuestion(body.querySelector('.glq'), c, 4, '', ok => {
          const was = glLevel();
          if (ok) {
            g.w = g.w.filter(id => id !== c.id);
            g.n = (g.n || 0) + 1;
            S.chips += 2;
            glSaid(g.w.length ? 'wonBack' : 'allBack', { ord: c.es }, 'shock');
            if (glLevel() > was) {
              glSay += ' ' + glLine('levelUp');
              glMood = 'proud';
            }
          } else glSaid('keptIt', { ord: c.es }, 'happy');
          paint();
          save();
          setTimeout(glDraw, 1400);
        });
      })
  );
}

// ---------- 2. the duel: 10 words, you against the gull ----------
const GL_DUEL = 10;
// how often the gull gets one right: better as it grows (55 % → 80 %)
const glSkill = () => Math.min(0.8, 0.55 + glLevel() * 0.05);
function glDuelDraw(body) {
  const d = glDuel;
  if (!d) {
    body.innerHTML = `<h2 class="glh">${tr('Duel')}</h2><p>${tr('{n} words, you against the gull. Win and you get 5 chips (once a day).', { n: GL_DUEL })}</p>
      <button type="button" class="glgo">${tr('Start the duel')}</button>`;
    body.querySelector('.glgo').onclick = () => {
      glDuel = { cs: glPool().slice(0, GL_DUEL), i: 0, me: 0, gull: 0 };
      glDuelDraw(body);
    };
    return;
  }
  const score = `<p class="glscore">${tr('You')} <b>${d.me}</b> – <b>${d.gull}</b> ${tr('The gull')}</p>`;
  if (d.i >= d.cs.length) {
    const won = d.me > d.gull,
      draw = d.me === d.gull;
    let prize = '';
    if (won && S.gl.dw !== today()) {
      S.gl.dw = today();
      S.chips += 5;
      prize = ` ${tr('+5 chips')}`;
    }
    glSaid(
      won ? 'duelYouWin' : draw ? 'duelDraw' : 'duelGullWins',
      null,
      won ? 'tired' : draw ? 'think' : 'proud'
    );
    paint();
    save();
    body.innerHTML = `<h2 class="glh">${tr('Duel')}</h2>${score}<p>${esc(prize.trim())}</p><button type="button" class="glgo">${tr('Play again')}</button>`;
    body.querySelector('.glgo').onclick = () => {
      glDuel = null;
      glSaid('duelStart', null, 'talk');
      glDuelDraw(body);
    };
    return;
  }
  const c = d.cs[d.i];
  body.innerHTML = `<h2 class="glh">${tr('Duel')} <span>${tr('Word {i} of {n}', { i: d.i + 1, n: d.cs.length })}</span></h2>${score}<div class="glq"></div><p class="glgull"></p>`;
  glQuestion(body.querySelector('.glq'), c, 4, '', ok => {
    const gok = Math.random() < glSkill();
    if (ok) d.me++;
    if (gok) d.gull++;
    const gp = gok ? c.en : c.wo && c.wo.length ? c.wo[Math.floor(Math.random() * c.wo.length)] : '…';
    body.querySelector('.glgull').innerHTML =
      `${tr('The gull answered: {x}', { x: esc(gp) })} ${gok ? '✓' : '✗'}`;
    glMood = gok ? 'happy' : 'shock';
    const bd = stageEl.querySelector('.glbird');
    if (bd) bd.innerHTML = glBird();
    d.i++;
    setTimeout(() => glDuelDraw(body), 1600);
  });
}

// ---------- 3. teach the gull: it guesses wrong with confidence, you pick the right meaning among five ----------
let glTutor = null; // the card it's guessing
function glTutorDraw(body) {
  const pool = glPool().filter(c => c.wo && c.wo.length >= 4);
  if (!pool.length) {
    body.innerHTML = `<p class="muted">${tr('Nothing stolen right now.')}</p>`;
    return;
  }
  const c = (glTutor = pool[0]);
  glSaid('tutorGuess', { ord: c.es, fel: c.wo[Math.floor(Math.random() * c.wo.length)] }, 'smug');
  body.innerHTML = `<h2 class="glh">${tr('Teach the gull')}</h2><p class="muted">${tr('The gull is sure it knows. Pick the right meaning.')}</p><div class="glq"></div>`;
  glQuestion(body.querySelector('.glq'), c, 5, '', ok => {
    if (ok) S.chips += 1;
    glSaid(ok ? 'tutorCorrected' : 'tutorWrong', { ord: c.es }, ok ? 'shock' : 'happy');
    paint();
    save();
    const nx = document.createElement('button');
    nx.type = 'button';
    nx.className = 'glgo';
    nx.textContent = tr('Next word');
    nx.onclick = () => glTutorDraw(body);
    body.appendChild(nx);
  });
}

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
