// core/replay.js: The replay list in the Casino and Run: practice rounds of words picked after answering.

// replay list: words picked after answering in the Casino or a run, for practice rounds of just those words.
// Practice only (no chips, scores or word levels), never saved, gone as soon as something new starts.
let RL = null;
const RPLAB = 'Replay · practice, doesn’t count';
const rlN = () => (RL ? RL.items.length : 0);
const rlHas = c => !!RL && RL.items.some(x => x.c.id === c.id);
const rlBtn = c => {
  const on = rlHas(c);
  return `<button type="button" class="rlb${on ? ' on' : ''}" id="rlb" aria-pressed="${on}" title="Keep this word for a quick practice round after the set">${on ? '✓ In replay list' : '＋ Replay list'}</button>`;
};
const RLGHOST = '<button class="rlb">✓ In replay list</button>';
function rlCount() {
  const el = $('#rlc');
  if (!el) return;
  const n = rlN();
  el.hidden = !n;
  el.textContent = 'Replay list: ' + n;
}
function rlToggle(s, base, dir) {
  if (!RL)
    RL = {
      m: s.m,
      src: s.replay
        ? s.src
        : {
            m: s.m,
            cfg: s.cfg,
            t: s.t,
            n: s.n,
            st: s.st,
            sn: s.sn,
            endless: s.endless,
            key: s.key,
            shift: s.shift,
            q0: s.q0
          },
      items: []
    };
  const i = RL.items.findIndex(x => x.c.id === base.id);
  if (i >= 0) {
    RL.items.splice(i, 1);
    toast('Off your replay list', true);
  } else {
    RL.items.push({ c: base, dir });
    toast('On your replay list', true);
  }
  rlCount();
}
function rlBind(s, base, dir) {
  const b = $('#rlb');
  if (!b) return;
  b.onclick = () => {
    rlToggle(s, base, dir);
    const on = rlHas(base);
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on);
    b.textContent = on ? '✓ In replay list' : '＋ Replay list';
  };
}
const rlOffer = () => (rlN() ? `<button class="pri" id="rlgo">Play replay list (${rlN()})</button>` : '');
const rlListHTML = () =>
  rlN()
    ? `<div class="rlbox"><h4>Your replay list · ${rlN()}</h4><ul>${RL.items.map(x => `<li lang="${LANG.code}">${esc(x.c.es)}</li>`).join('')}</ul><p>Practice only: no chips, scores or word levels change. The list is gone as soon as you start something new.</p></div>`
    : '';
function rlBindGo() {
  const b = $('#rlgo');
  if (b) b.onclick = rlPlay;
}
function rlPlay() {
  if (!rlN()) return;
  const items = mix(RL.items.slice()),
    src = RL.src;
  const s = {
    m: RL.m,
    cfg: src.cfg,
    t: src.t,
    n: items.length,
    q: items.map(x => x.c),
    dirs: items.map(x => x.dir),
    i: 0,
    ans: 0,
    right: 0,
    st: false,
    sn: false,
    miss: [],
    key: src.key,
    replay: true,
    src,
    rr: []
  };
  stageEl.style.minHeight = '';
  GO[RL.m](s);
}
function rlEnd(s) {
  inProg = null;
  stageEl.style.minHeight = '';
  const m = s.m,
    st = $('#stage');
  look(m === 'bet' ? 'table' : 'run-arc');
  if (m === 'bet') {
    s.hot = false;
    hotLook(s);
  }
  const n = rlN();
  st.innerHTML =
    `<div class="rlend"><div class="rlh"><span class="rltag">${RPLAB}</span><h3>Replay done: ${s.right} of ${s.n} right</h3><p>No chips, scores or word levels changed. ${n ? `${pl(n, 'word')} still on your list.` : 'Your list is empty now.'}</p></div>` +
    `<ul class="rlwl">${(s.rr || []).map(x => `<li class="${x.ok ? 'ok' : 'no'}"><span class="rlm" aria-hidden="true">${x.ok ? '✓' : '✗'}</span><b lang="${LANG.code}">${esc(x.c.es)}</b><small>${esc(x.c.en)}</small>${rlHas(x.c) ? '' : '<em>off the list</em>'}</li>`).join('')}</ul></div>` +
    `<div class="btns endb">${n ? `<button class="pri" id="rlgo">Replay again (${n})</button>` : ''}<button${n ? '' : ' class="pri"'} id="rldone">Done with this list</button><button id="same">Same again</button><button id="shop">${esc(UIX.kiosk)}</button></div>`;
  rlBindGo();
  $('#rldone').onclick = () => {
    RL = null;
    setup(m);
  };
  $('#shop').onclick = () => switchTo('shop');
  $('#same').onclick = () => {
    const src = s.src;
    RL = null;
    if (src.shift) return GO[src.m](shiftSet(src.m, src.q0));
    const s2 = newSet(src.m, { t: src.t, n: src.endless ? -1 : src.n });
    s2.st = src.st;
    s2.sn = src.sn;
    s2.key = src.key;
    s2.cfg = src.cfg;
    GO[src.m](s2);
  };
  toGame();
}
