// games/gull.js: The gull (HP only, products/hp/gull/README.md): it greets you, gets more irritated the longer you're
// away, and steals words you've learned; you win them back by picking their meaning. Its lines are the language
// file's "gull" section; the drawing is games/gull-art.js. Saved per language in S.gl (PERL):
// {seen: last visit (today()), st: day of the last steal, w: [stolen card ids], n: words won back in all}.

const GL_MAX = 5; // never more stolen words than this: no backlog
// the levels: one per 10 words won back (titles in the language file); grown up (white) from level 2
const glLevel = () => Math.min(5, Math.floor((S.gl.n || 0) / 10));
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

function glStart() {
  inProg = null;
  look(lookOf('gull'));
  S.gl.w = S.gl.w || [];
  if (S.gl.seen !== today() || !glSay) glVisit();
  glDraw();
}
function glDraw() {
  const g = S.gl,
    lv = glLevel(),
    titles = ((PACK && PACK.gull) || {}).levels || [];
  const words = g.w
    .map(glCard)
    .filter(Boolean)
    .map(
      c =>
        `<button type="button" class="glword" data-gw="${esc(c.id)}"><b lang="${LANG.code}">${esc(c.es)}</b><span>${tr('Win it back')}</span></button>`
    )
    .join('');
  stageEl.innerHTML = `<div class="glwrap">
  <div class="glscene">
    <div class="glbird">${gullSVG({ adult: lv >= 2, mood: glMood, eq: { head: lv >= 4 ? 'studcap' : '', hold: 'rakmacka' } })}</div>
    <p class="glsay" aria-live="polite">${esc(glSay)}</p>
  </div>
  <div class="glside">
    <p class="gllv">${esc(titles[lv] || '')} · ${tr('{n} won back', { n: g.n || 0 })}</p>
    <h2 class="glh">${tr('Stolen words')} <span>${g.w.length}/${GL_MAX}</span></h2>
    <div class="glwords">${words || `<p class="muted">${tr('Nothing stolen right now.')}</p>`}</div>
    <div class="glq"></div>
  </div>
</div>`;
  stageEl.querySelectorAll('[data-gw]').forEach(b => (b.onclick = () => glAsk(glCard(b.dataset.gw))));
}
// win a word back: its meaning among three of its own near-misses (wo), else other meanings of the same type
function glAsk(c) {
  if (!c) return;
  const wrong = (
    c.wo && c.wo.length >= 3
      ? mix(c.wo.slice())
      : mix(C.filter(x => x.t === c.t && x.id !== c.id && x.en !== c.en)).map(x => x.en)
  ).slice(0, 3);
  const opts = mix([c.en].concat(wrong));
  const q = stageEl.querySelector('.glq');
  stageEl.querySelectorAll('.glword').forEach(b => b.classList.toggle('on', b.dataset.gw === c.id));
  q.innerHTML = `<p class="glqw"><b lang="${LANG.code}">${esc(c.es)}</b> · ${tr('What does it mean?')}</p><div class="glopts">${opts
    .map(o => `<button type="button" class="glopt">${esc(o)}</button>`)
    .join('')}</div>`;
  q.querySelectorAll('.glopt').forEach(
    b =>
      (b.onclick = () => {
        const ok = b.textContent === c.en;
        q.querySelectorAll('.glopt').forEach(x => {
          x.disabled = true;
          if (x.textContent === c.en) x.classList.add('right');
        });
        if (!ok) b.classList.add('wrong');
        record(c, ok);
        const g = S.gl,
          was = glLevel();
        if (ok) {
          g.w = g.w.filter(id => id !== c.id);
          g.n = (g.n || 0) + 1;
          S.chips += 2;
          glMood = 'shock';
          glSay = g.w.length ? glLine('wonBack', { ord: c.es }) : glLine('allBack');
          if (glLevel() > was) {
            glSay += ' ' + glLine('levelUp');
            glMood = 'proud';
          }
        } else {
          glMood = 'happy';
          glSay = glLine('keptIt', { ord: c.es });
        }
        paint();
        save();
        setTimeout(glDraw, 1400);
      })
  );
}

// ---------- this activity in the list of activities (core/games.js): no set-up screen, it opens straight away ----------
game('gull', {
  products: ['hp'],
  tab: 70,
  name: 'The gull',
  short: 'Gull',
  icon: '<path d="M3 14c3-1.5 6-1.5 9 .5 2-3 5-4.5 9-3.5-2 1-3 2.8-4 4.8-2 3-6 4-9.5 3"/><circle cx="17" cy="11.6" r=".9" fill="currentColor"/><path d="M12 14.5c-1.5 2-3.5 3-6 3"/>',
  tip: 'The gull steals your words. Win them back.',
  look: 'gull',
  open: () => glStart(),
  view: 'gull'
});
