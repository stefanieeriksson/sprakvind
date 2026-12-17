// games/verbs.js: Verbs ("vrb", Test mode; tablets and laptops): one verb at a time. Build the sentence the English asks for from three columns: who, the verb, the rest.
//
// Stefanie's design, 17 Dec 2026 (docs/verbs.md). Every person and every form of the verb is on the screen at once.
// - Click one word in each column, in any order; the third one checks it. A click on a picked word puts it back.
// - Right: the three join and go to the safe place, where every person has a fixed spot, so the whole verb stands there at
//   the end. Their words leave the columns; the others stay where they are.
// - Wrong: it shows the right three, the words stay, and the question goes to the back.
// - Word progress: only the verb counts, and only where its form has a card in the DNA packs (pack "dact"). One box up for
//   right on the first try while VB_EARLY or more sentences are left (after that you can work it out), one down for a wrong
//   verb on the first try; each form moves once a round at most. No chips.
// The words: languages/<code>/verbs.json, fetched when the screen opens. Styles: css/37-verbs.css.

const VB_LANGS = ['es', 'de']; // the languages with a verbs.json
const VB_EARLY = 4;
const VB_COLS = ['Who', 'The verb', 'The rest'];
// the English around it: [I, you / we / they, he / she]
const VB_EN = {
  be: ['am', 'are', 'is'],
  was: ['was', 'were', 'was'],
  have: ['have', 'have', 'has'],
  get: ['am getting', 'are getting', 'is getting']
};
const VBD = {};
const vbD = () => VBD[sgBase()];
async function vbLoad() {
  const c = sgBase();
  if (!VBD[c]) VBD[c] = await window.palLoadVerbs(c);
  return VBD[c];
}
const vbVerb = t => vbD().verbs[Number(t) - 1] || vbD().verbs[0];
const vbLa = () => ` lang="${LANG.code}"`;

// ---------- the sentences ----------
// one for every person, each with another "rest": {w: the three words, en, who: the person's number}
function vbRows(v) {
  const d = vbD(),
    rest = frShuffle(d.rest[v.rest]);
  return d.persons.map((p, i) => {
    const [r, en, be] = rest[i],
      g = p.g === '*' ? (Math.random() < 0.5 ? 'm' : 'f') : p.g, // cansado or cansada: I and you can be either
      say = VB_EN[be ? 'be' : v.say][p.k];
    return {
      who: i,
      w: [p.w, v.forms[i], Array.isArray(r) ? r['mfp'.indexOf(g)] : r],
      en: `${p.en} ${say} ${en}`
    };
  });
}

// ---------- the pieces ----------
// a word as a piece that fits the next one: k = 0 who, 1 the verb, 2 the rest
const vbPiece = (w, k, more = '') => `<span class="vbp k${k}${more}"${vbLa()}><b>${esc(w)}</b></span>`;
const vbStrip = ws => `<span class="vbstrip">${ws.map((w, k) => vbPiece(w, k)).join('')}</span>`;

// ---------- the start screen ----------
SUI.vrb = cfg => {
  if (!vbD())
    return {
      html: `<div class="vbset" data-v="${cfg.t}"><h3 class="vbttl">Verbs</h3><p class="vbwait" id="vbwait">Fetching the verbs…</p><button class="pri go" id="sgo" hidden>Start</button></div>`,
      upd: () => {},
      bind: () =>
        vbLoad().then(
          () => mode === 'vrb' && !inProg && $('#vbwait') && setup('vrb'),
          () =>
            $('#vbwait') &&
            ($('#vbwait').textContent = 'The verbs could not be loaded. Try again in a moment.')
        )
    };
  // a sentence with I for each verb, a short one so that it fits its box
  const ex = vbD().verbs.map(
    v =>
      Array.from({ length: 12 }, () => vbRows(v)[0]).sort((a, b) => a.w[2].length - b.w[2].length)[
        Math.floor(Math.random() * 4)
      ]
  );
  return {
    html: `<div class="vbset" data-v="${cfg.t}"><div class="vbhero"><div><h3 class="vbttl">Verbs <small class="dvtest">test mode</small></h3><p>One verb, everyone who can use it. Put the three parts of each sentence together, until you have the whole verb.</p></div>
 <div class="vbdemo" aria-hidden="true"><em id="vbden"></em><div id="vbdemo"></div></div></div>
 <h4 id="vbh">Which verb?</h4><div class="vbcards" role="group" aria-labelledby="vbh" data-k="t">${vbD()
   .verbs.map(
     (v, i) =>
       `<button type="button" data-v="${i + 1}" aria-pressed="${String(i + 1) === cfg.t}"><b${vbLa()}>${esc(v.name)}</b><span class="vbwhen">${v.when}</span><strong>${esc(v.en)} <i${vbLa()}>${esc(v.of)}</i></strong><span>${esc(v.what)}</span></button>`
   )
   .join('')}</div></div>
 <div class="gofoot vbgo"><span class="gico" aria-hidden="true"><span class="vbstrip"><i class="vbp k0"></i><i class="vbp k1"></i><i class="vbp k2"></i></span></span><div class="pinfo"><b id="dsum"></b><span id="sinfo"></span></div><button class="pri go" id="sgo">Start</button></div>`,
    upd: c => {
      const box = stageEl.querySelector('.vbset'),
        v = vbVerb(c.t),
        x = ex[Number(c.t) - 1];
      if (!box || !$('#vbdemo')) return;
      box.dataset.v = c.t;
      $('#vbden').textContent = x.en;
      $('#vbdemo').innerHTML = vbStrip(x.w);
      $('#dsum').innerHTML = `<i${vbLa()}>${esc(v.name)}</i>, ${v.forms.length} sentences, about 2 minutes`;
      $('#sinfo').textContent = 'Counts for your word progress. No chips.';
    }
  };
};

// ---------- a round ----------
let vb = null;
const vbLive = s => vb === s && inProg === 'vrb' && !!stageEl.querySelector('.vbplay');
const vbWait = ms => new Promise(r => setTimeout(r, ms));
const vbCalm = matchMedia('(prefers-reduced-motion: reduce)');
function vrbGo(cfg) {
  if (!vbD()) {
    vbLoad().then(
      () => mode === 'vrb' && !inProg && vrbGo(cfg),
      () => toast('The verbs could not be loaded. Try again.', true)
    );
    return;
  }
  const v = vbVerb(cfg.t),
    rows = vbRows(v),
    ids = rows.map((_, i) => i),
    s = (vb = {
      m: 'vrb',
      cfg: Object.assign({}, cfg),
      v,
      rows,
      n: rows.length,
      i: 0, // sentences in the safe place
      ans: 0,
      right: 0, // right on the first try
      deck: frShuffle(ids),
      // the columns: who in their own order, the others mixed; each word is {w, row}
      cols: [ids, frShuffle(ids), frShuffle(ids)].map((o, k) =>
        o.map(i => ({ w: rows[i].w[k], gone: false }))
      ),
      pick: [-1, -1, -1],
      tried: new Set(),
      moved: new Set(),
      last: '',
      wait: false // a miss is up: a click or Enter goes on
    });
  inProg = 'vrb';
  look('vrb');
  stageEl.style.minHeight = '';
  $('#stage').innerHTML =
    `<div class="vb" data-v="${cfg.t}" style="--rows:${s.n}"><section class="vbsafe" aria-labelledby="vbsh"><h4 id="vbsh">Safe place <span id="vbn"></span></h4><ol>${rows.map((r, i) => `<li data-r="${i}"><span class="vbhole"${vbLa()}>${esc(r.w[0])}</span></li>`).join('')}</ol></section>` +
    `<section class="vbplay"><p class="vbq" id="vbq" aria-live="polite"></p><div class="vbtray" id="vbtray" aria-label="Your sentence">${[0, 1, 2].map(k => `<span class="vbsock k${k}"></span>`).join('')}</div>` +
    `<div class="vbmsg" id="vbmsg" aria-live="polite"></div><div class="vbcols">${s.cols.map((c, k) => `<div role="group" aria-label="${VB_COLS[k]}">${c.map((x, i) => `<button type="button" class="vbp k${k}" data-c="${k}" data-i="${i}" aria-pressed="false"${vbLa()}><b>${esc(x.w)}</b></button>`).join('')}</div>`).join('')}</div></section></div>`;
  stageEl.querySelector('.vbplay').onclick = e => vbClick(s, e);
  stageEl.querySelector('.vbsafe').onclick = e => {
    const b = e.target.closest('[data-say]');
    if (b) s.last = b.dataset.say; // the click itself is said by the page (app/wiring.js)
  };
  vbAsk(s);
}
const vbBtn = (k, i) => stageEl.querySelector(`.vbcols [data-c="${k}"][data-i="${i}"]`);
function vbAsk(s) {
  const r = s.rows[s.deck[0]];
  s.wait = false;
  s.pick = [-1, -1, -1];
  stageEl.querySelector('.vb').classList.remove('miss');
  stageEl.querySelectorAll('.vbcols .vbp').forEach(b => {
    b.classList.remove('up', 'yes');
    b.setAttribute('aria-pressed', 'false');
  });
  $('#vbq').textContent = r.en;
  $('#vbn').textContent = `${s.i} of ${s.n}`;
  $('#vbmsg').innerHTML = s.ans ? '' : '<span>Click one word in each column.</span>';
  vbTray(s);
}
function vbTray(s) {
  stageEl.querySelectorAll('.vbsock').forEach((el, k) => {
    const i = s.pick[k],
      w = i < 0 ? '' : s.cols[k][i].w;
    if ((el.dataset.w || '') === w && !!el.firstChild === !!w) return;
    el.dataset.w = w;
    el.innerHTML = w
      ? `<button type="button" class="vbp k${k} in" data-back="${k}"${vbLa()}><b>${esc(w)}</b></button>`
      : '';
  });
}
function vbClick(s, e) {
  if (!vbLive(s) || s.busy) return;
  if (s.wait) return vbOn(s);
  const back = e.target.closest('[data-back]'),
    b = e.target.closest('.vbcols [data-c]');
  if (!back && !b) return;
  const k = Number(back ? back.dataset.back : b.dataset.c),
    i = back ? s.pick[k] : Number(b.dataset.i),
    was = s.pick[k];
  if (!back && s.cols[k][i].gone) return;
  if (was >= 0) {
    vbBtn(k, was).classList.remove('up');
    vbBtn(k, was).setAttribute('aria-pressed', 'false');
  }
  s.pick[k] = was === i ? -1 : i;
  if (s.pick[k] >= 0) {
    vbBtn(k, i).classList.add('up');
    vbBtn(k, i).setAttribute('aria-pressed', 'true');
  }
  vbTray(s);
  if (!s.pick.includes(-1)) vbCheck(s);
}
// the verb's card moves a box (see the top of this file); returns whether record() has already made the sound
function vbRecord(s, form, ok) {
  const c = C.find(x => x.o === 'dact' && x.es === form);
  if (!c || s.moved.has(form)) return false;
  s.moved.add(form);
  record(c, ok);
  return true;
}
async function vbCheck(s) {
  s.busy = true;
  const at = s.deck[0],
    r = s.rows[at],
    got = s.pick.map((i, k) => s.cols[k][i].w),
    good = got.map((w, k) => w === r.w[k]), // two blocks can have the same word (él está, ella está): either is right
    ok = good.every(Boolean),
    first = !s.tried.has(at),
    left = s.n - s.i;
  s.tried.add(at);
  s.ans++;
  if (first && ok) s.right++;
  const told = first && ((ok && left >= VB_EARLY) || !good[1]) ? vbRecord(s, r.w[1], ok) : false;
  if (!told) beep(ok);
  s.last = r.w.join(' ');
  await vbWait(vbCalm.matches ? 60 : 160); // the third word lands first
  if (!vbLive(s)) return;
  if (!ok) return vbMiss(s, r, good);
  s.deck.shift();
  s.i++;
  await vbHome(s, at);
  if (!vbLive(s)) return;
  s.busy = false;
  if (s.deck.length) vbAsk(s);
  else {
    await vbWait(500);
    if (vbLive(s)) vbEnd(s);
  }
}
// wrong: the wrong words turn red in the tray, the right three light up in their columns
function vbMiss(s, r, good) {
  stageEl.querySelector('.vb').classList.add('miss');
  stageEl.querySelectorAll('.vbsock').forEach((el, k) => el.classList.toggle('no', !good[k]));
  r.w.forEach((w, k) => {
    const i = good[k] ? s.pick[k] : s.cols[k].findIndex(x => !x.gone && x.w === w);
    vbBtn(k, i).classList.remove('up');
    vbBtn(k, i).classList.add('yes');
  });
  $('#vbmsg').innerHTML =
    `<span>It’s <b${vbLa()}>${esc(r.w.join(' '))}</b></span><button type="button" class="pri" id="vbon">Go on</button>`;
  vbSay(s);
  s.deck.push(s.deck.shift());
  s.wait = true;
  s.busy = false;
}
function vbOn(s) {
  stageEl.querySelectorAll('.vbsock').forEach(el => el.classList.remove('no'));
  vbAsk(s);
}
// "Read aloud on a question" in Settings counts here too
const vbSay = s => autoSay !== 'none' && say(s.last);
// right: the three slide together, then the sentence goes to its spot in the safe place
async function vbHome(s, at) {
  const tray = $('#vbtray'),
    ps = [...tray.querySelectorAll('.vbp')],
    li = stageEl.querySelector(`.vbsafe [data-r="${at}"]`),
    fast = vbCalm.matches;
  vbSay(s);
  s.pick.forEach((i, k) => {
    s.cols[k][i].gone = true;
    const b = vbBtn(k, i);
    b.disabled = true;
    b.classList.add('gone');
  });
  $('#vbmsg').innerHTML = '';
  if (!fast && tray.animate) {
    const [a, b, c] = ps.map(p => p.getBoundingClientRect()),
      ease = 'cubic-bezier(0.3, 1.5, 0.5, 1)',
      slide = (p, x) =>
        p.animate([{ transform: 'none' }, { transform: `translateX(${x}px)` }], {
          duration: 230,
          easing: ease,
          fill: 'forwards'
        });
    slide(ps[0], b.left - a.right);
    await slide(ps[2], b.right - c.left).finished;
    await vbWait(170);
    if (!vbLive(s)) return;
    const x0 = ps[0].getBoundingClientRect(),
      x1 = ps[2].getBoundingClientRect(),
      t = tray.getBoundingClientRect(),
      to = li.getBoundingClientRect(),
      z = to.width / (x1.right - x0.left);
    tray.classList.add('fly');
    tray.style.transformOrigin = `${x0.left - t.left}px 50%`;
    const mid = r => r.top + r.height / 2;
    await tray.animate(
      [
        { transform: 'none' },
        { transform: `translate(${to.left - x0.left}px, ${mid(to) - mid(t)}px) scale(${z.toFixed(3)})` }
      ],
      { duration: 420, easing: 'cubic-bezier(0.5, 0, 0.2, 1)' }
    ).finished;
    if (!vbLive(s)) return;
    tray.classList.remove('fly');
  }
  li.innerHTML = vbRow(s.rows[at]);
  li.classList.add('in');
  $('#vbn').textContent = `${s.i} of ${s.n}`;
}
// a finished sentence; a click says it
const vbRow = r =>
  `<button type="button" data-say="${esc(r.w.join(' '))}" title="Listen" aria-label="Listen: ${esc(r.w.join(' '))}">${vbStrip(r.w)}</button>`;
// Q: hear the last sentence again
function vbKeyQ() {
  if (!vb || !vb.last || !inProg) return false;
  say(vb.last);
  return true;
}

// ---------- the end: the whole verb ----------
function vbEnd(s) {
  inProg = null;
  look('vrb');
  const all = s.right === s.n;
  $('#stage').innerHTML =
    `<div class="vb vbdone" data-v="${s.cfg.t}"><div class="vbfin"><h3><span${vbLa()}>${esc(s.v.name)}</span>, the whole verb</h3><p>${all ? 'Every sentence right first time!' : `<b>${s.right} of ${s.n}</b> right first time`}</p></div>` +
    `<ol class="vball">${s.rows.map(r => `<li class="in">${vbRow(r)}<span>${esc(r.en)}</span></li>`).join('')}</ol></div>` +
    `<div class="btns endb"><button class="pri" id="same">Play again</button><button id="endx">Exit</button></div>`;
  window.scrollTo({ top: 0, behavior: 'instant' });
  bindEnd(s);
}

// ---------- this game in the list of activities (core/games.js) ----------
game('vrb', {
  tab: 93,
  test: true, // still being tried out: only with Test mode on, switched on in Settings → Games in the header
  show: () => VB_LANGS.includes(sgBase()) && !PHONE.matches,
  name: 'Verbs',
  short: 'Verbs',
  art: '<rect width="64" height="64" fill="#4a1230"/><path d="M7 22h12a3 3 0 0 1 3 3v3a4.500 4.500 0 1 1 0 8v3a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V25a3 3 0 0 1 3-3z" fill="#ffd65c"/><path d="M26 22h11a3 3 0 0 1 3 3v3a4.500 4.500 0 1 1 0 8v3a3 3 0 0 1-3 3H26a3 3 0 0 1-2-1v-3.500a5.500 5.500 0 0 0 4-5.500 5.500 5.500 0 0 0-4-5.500V23a3 3 0 0 1 2-1z" fill="#fff"/><path d="M44 22h13a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H44a3 3 0 0 1-2-1v-3.500a5.500 5.500 0 0 0 4-5.500 5.500 5.500 0 0 0-4-5.500V23a3 3 0 0 1 2-1z" fill="#ffc9dd"/>',
  icon: '<path d="M3 7.500h7v3a2 2 0 1 1 0 3v3H3zM14 7.500h7v9h-7"/>',
  tip: 'One verb, everyone who can use it',
  look: 'vrb',
  go: 'vrbGo',
  sizes: [[9], 9],
  topic: t => (['1', '2', '3', '4'].includes(t) ? t : '1'),
  keys: [
    ['↵', 'go on after a miss'],
    ['Q', 'hear the last sentence']
  ],
  leave: 'Leave this verb?',
  state: () => vb,
  track: 'verbs',
  view: 'verbs',
  play: 'verbs',
  params: (p, a) => {
    p.sub_game = vbD() ? vbVerb(a.t).name : a.t;
  }
});
