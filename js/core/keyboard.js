// core/keyboard.js: Keyboard shortcuts (1-4, Enter, Space, Q, A, D, L, H, R), key badges and the legend under the game.

// ---------- keyboard shortcuts ----------
// Every multiple-choice question: 1 2 3 4 = the tiles, left to right, top to bottom (answers at once).
// The Casino: before the bet 0 1 2 3 = bet that many chips (0 = no bet), D = double or nothing (D again takes it back).
// Enter = Next / Continue (Run and the Casino: also 1–4 once answered, without waiting for the animation), Start on a set-up screen, the highlighted button on an end screen.
// Q = hear the word (once it's on screen), A = hear the example sentence (once it's shown).
// Study Hall: Space or Enter shows the answer (or checks what you typed); then 1 = Not yet, 2 = I knew it.
// While typing an answer only Enter (check) and Esc (leave the box) work. El Mercado: Q = hear the order, Enter = serve, then next.
const kvis = el => !!el && !el.disabled && !el.closest('.hid,.ghost,[inert],[aria-hidden="true"]');
const kbtns = sel => [...stageEl.querySelectorAll(sel)].filter(kvis);
const answered = () => !!stageEl.querySelector('.fb[data-done]') || !!stageEl.querySelector('#icard.flip');
function keyEnter() {
  if (mode === 'thr' && huKeys('Enter')) return true; // Word Hunt: go on after a miss
  const go = stageEl.querySelector('#sgo');
  if (kvis(go)) {
    go.click();
    return true;
  }
  clearTimeout(fbT);
  stageEl.classList.remove('fbwait'); // no need to wait for the animation (Run's runner, the Casino's chips): Enter goes on at once
  const na = kbtns('.act .nx .na > button');
  if (na.length) {
    if (mode === 'cards' && na.length === 2) return true;
    (na.find(x => x.classList.contains('pri')) || na[0]).click();
    return true;
  }
  const nb = kbtns('.act .nx .nb:not(.off) > button');
  if (nb.length) {
    (nb.find(x => x.classList.contains('pri')) || nb[0]).click();
    return true;
  }
  // the Casino's 4 chip: check the word you built
  const ck = stageEl.querySelector('.casbuild:not(.hid) #casok');
  if (kvis(ck) && !ck.disabled) {
    ck.click();
    return true;
  }
  if (stageEl.querySelector('.opts.tiles:not(.done)') || stageEl.querySelector('.bchips:not([data-bet])'))
    return false;
  const pr = kbtns('button.pri');
  if (pr.length) {
    pr[0].click();
    return true;
  }
  return false;
}
function keySpace() {
  const nb = kbtns('.act .nx .nb:not(.off) > button');
  if (nb.length) {
    nb[0].click();
    return true;
  }
  return false;
}
function keyDigit(k) {
  if (mode === 'prs') return prDigit(k); // Pairs: 1–5 the words, 6–0 the meanings
  if (!k && !(mode === 'bet' && stageEl.querySelector('.bchips:not([data-bet])'))) return false; // 0 is only a bet
  if (mode === 'sgn') return sgKey(k); // Signs: the sign or the guest with that number
  if (mode === 'drop') {
    // Letter drop: the number of the column
    const b = stageEl.querySelector(`.ldcol[data-c="${k - 1}"]`);
    if (b && !b.disabled) b.click();
    return true;
  }
  if (SNTM.includes(mode)) {
    // Sentence builder: the word with that number
    const b = stageEl.querySelector(`#sntbank [data-n="${k}"]`);
    if (b && !b.disabled) b.click();
    return true;
  }
  if (mode === 'bet') {
    const ch = stageEl.querySelector('.bchips');
    if (ch && !ch.dataset.bet) {
      const b = ch.querySelector(`.bchip[data-b="${k}"]`);
      if (!b) return true; // 4 is only there on some questions (the Casino's 4 chip)
      if (b && !b.disabled) b.click();
      else toast(`Not enough chips to bet ${k}`, true);
      return true;
    }
  }
  if (mode === 'cards') {
    const na = kbtns('.act .nx .na > button');
    if (na.length === 2 && k <= 2) {
      na[k - 1].click();
      return true;
    }
    return false;
  }
  const bx = stageEl.querySelector('.opts.tiles');
  // Run and the Casino: once answered, 1–4 work like Enter (Next), so your hand can stay on the digits
  if (bx && bx.dataset.done && (mode === 'run' || mode === 'bet')) return keyEnter();
  if (!bx || bx.dataset.done || bx.closest('.hid')) return false;
  const ts = bx.querySelectorAll('.tile'),
    t = ts[tileIx(ts.length, k)];
  if (t && !t.disabled) t.click();
  return true;
}
function tileIx(n, k) {
  return n === 4 ? [0, 2, 1, 3][k - 1] : k - 1;
}
function tileKey(n, i) {
  return n === 4 ? [1, 3, 2, 4][i] : i + 1;
}
function keyL() {
  if ((mode !== 'bet' && mode !== 'run') || frOn()) return false;
  const b = $('#rlb');
  if (kvis(b)) {
    b.click();
    return true;
  }
  if (stageEl.querySelector('.opts.tiles')) toast('Add it to your replay list after you answer', true);
  return true;
}
function keyD() {
  const d = stageEl.querySelector('#dbl');
  if (d && !d.disabled) d.click();
  return true;
}
function keyQ() {
  if (mode === 'thr') return huKeys('q');
  if (mode === 'vrb') return vbKeyQ(); // Verbs: what was heard last
  if (SNTM.includes(mode)) {
    // Sentence builder: hear the sentence again
    if (!sb || !sb.cur || !inProg) return false;
    if (sb.wm) return trwKeyQ();
    say(sb.cur.c.x[0]);
    return true;
  }
  if (mode === 'pet' || mode === 'wit') {
    const b = stageEl.querySelector('[data-sayq]');
    if (b) {
      say(b.dataset.sayq);
      return true;
    }
    return false;
  }
  if (mode === 'sgn') {
    // Signs: hear the word or the sentence again
    if (!sg || !sg.cur || !inProg) return false;
    say(sg.cur.text);
    return true;
  }
  if (mode === 'dlv') {
    // Delivery: hear the order again
    if (!dv || !dv.cur || !inProg) return false;
    say(dv.cur.o.t);
    return true;
  }
  if (mode === 'mkt') {
    const b = stageEl.querySelector('.mkbub [data-say]');
    if (b) {
      say(b.dataset.say);
      return true;
    }
    return false;
  }
  const q = curQ;
  if (!q || !stageEl.querySelector('.q')) return false;
  if (q.sn) {
    // Subtext: the line; What fits?: the whole sentence, once answered (games/casino-subtext.js)
    if (q.wk === 'wf' && !answered()) toast('You’ll hear the sentence after you answer', true);
    else say(q.wk === 'wf' ? snFull(q) : q.sn.say);
    return true;
  }
  if (q.dir === 'p' && !answered()) {
    toast('You’ll hear the word after you answer', true);
    return true;
  }
  say(q.es);
  return true;
}
function keyA() {
  if (frOn() || (mode === 'bet' && curQ && curQ.sn)) return keyQ(); // the first round, Subtext, What fits?: the sentence
  if (mode === 'mkt' || mode === 'wit') return false;
  if (mode === 'thr') return huKeys('a');
  if (mode === 'vrb') return vbKeyA(); // Verbs: the whole sentence
  if (mode === 'sgn') {
    const b = stageEl.querySelector('.sgcard [data-say]');
    if (b) say(b.dataset.say);
    return !!b;
  }
  if (mode === 'pet') {
    const v = stageEl.dataset.saya;
    if (answered() && v) {
      say(v);
      return true;
    }
    toast('You’ll hear the answer after you answer', true);
    return true;
  }
  const q = curQ;
  if (!q || !stageEl.querySelector('.q')) return false;
  if (!answered()) {
    toast('The sentence comes after you answer', true);
    return true;
  }
  say(q.x[0]);
  return true;
}
// focus moved with Tab (keyboard navigation) vs. a mouse click: only the first keeps Enter and Space for the focused control
let tabNav = false;
document.addEventListener(
  'pointerdown',
  () => {
    tabNav = false;
  },
  true
);
document.addEventListener(
  'keydown',
  e => {
    if (e.key === 'Tab') tabNav = true;
  },
  true
);
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
  const t = e.target,
    colour = t && t.matches && t.matches('input[type=color]'); // keeps the focus after a pick: only Enter and Space are its own
  if (colour && (e.key === 'Enter' || e.key === ' ')) return;
  if (!colour && t && t.closest && t.closest('input,textarea,select,[contenteditable]')) {
    if (e.key === 'Escape' && t.id === 'ty') {
      e.preventDefault();
      t.blur();
    }
    return;
  }
  if (document.querySelector('dialog[open]')) return;
  // Esc during a round: the "Leave this…?" question (Leave is its default; Esc again stays)
  if (e.key === 'Escape' && inProg && typeof focusLeave === 'function') {
    e.preventDefault();
    focusLeave();
    return;
  }
  if (!isRound(mode) || !stageEl.firstChild) return;
  const k = e.key,
    arrow = (mode === 'thr' || mode === 'vrb') && /^Arrow(Left|Right)$/.test(k), // Word Hunt, Verbs: the one before / the next one
    ours = arrow || /^[0-9 ]$|^[dDqQaArRlLhH]$|^Enter$|^Backspace$/.test(k);
  if (!ours) return;
  if (e.repeat) {
    if (k !== ' ') e.preventDefault();
    return;
  }
  // a control focused from the keyboard answers to its own Enter and Space
  // (the tab of the game you're already in is the exception: pressing it again would do nothing)
  const ae = document.activeElement;
  if (
    (k === 'Enter' || k === ' ') &&
    tabNav &&
    ae &&
    ae !== document.body &&
    ae.matches('button,a,[role=tab]') &&
    ae.getAttribute('aria-selected') !== 'true'
  )
    return;
  let done = false;
  if (k === 'Backspace') {
    // Sentence builder: take the last word back
    const b = SNTM.includes(mode) && kbtns('#sntans [data-pk]').pop();
    if (b) b.click();
    done = !!b;
  } else if (k === 'Enter') done = keyEnter();
  else if (k === ' ') done = mode === 'cards' && keySpace();
  else if (/^[0-9]$/.test(k)) done = keyDigit(+k);
  else if (k === 'd' || k === 'D') done = mode === 'bet' && keyD();
  else if (arrow) done = mode === 'vrb' ? vbArrow(k) : huKeys(k);
  else if (k === 'q' || k === 'Q') done = keyQ();
  else if (k === 'a' || k === 'A') done = keyA();
  else if (k === 'r' || k === 'R') done = keyR();
  else if (k === 'l' || k === 'L') done = keyL();
  else if (k === 'h' || k === 'H') done = toggleHear();
  if (done) e.preventDefault();
});
// small key badges on the things the keys press, and a one-line legend under the game
const KB = (t, c) => `<kbd class="kb${c ? ' ' + c : ''}" aria-hidden="true">${t}</kbd>`;
const badge = (b, t, c) => {
  if (!b) return;
  const kb = b.querySelector(':scope > kbd.kb');
  if (kb) {
    if (kb.textContent !== t) kb.textContent = t;
    return;
  }
  b.insertAdjacentHTML('beforeend', KB(t, c));
  if (b.id || b.closest('.ghost') === null) b.setAttribute('aria-keyshortcuts', t === '↵' ? 'Enter' : t);
};
stageEl.addEventListener('click', e => {
  if (e.target.closest('[data-hear]')) {
    e.preventDefault();
    toggleHear();
  }
});
function deco() {
  if (!isRound(mode)) return;
  stageEl.querySelectorAll('.opts.tiles').forEach(bx => {
    const ts = bx.querySelectorAll('.tile');
    ts.forEach((b, i) => badge(b, String(tileKey(ts.length, i)), 'kt'));
  });
  stageEl.querySelectorAll('.bchip').forEach(b => badge(b, b.dataset.b, 'kc'));
  stageEl.querySelectorAll('.sgp, .sgguest, button.prk').forEach(b => badge(b, b.dataset.n, 'kt'));
  badge(stageEl.querySelector('#dbl'), 'D');
  badge(stageEl.querySelector('#rlb'), 'L');
  badge(stageEl.querySelector('#sgo'), '↵');
  stageEl.querySelectorAll('.act .nx .nb button.pri').forEach(b => badge(b, '↵'));
  stageEl.querySelectorAll('.act .nx .na').forEach(na => {
    const bs = [...na.querySelectorAll('button')];
    if (mode === 'cards' && bs.length === 2) bs.forEach((b, i) => badge(b, String(i + 1)));
    else bs.filter(b => b.classList.contains('pri')).forEach(b => badge(b, '↵'));
  });
  stageEl.querySelectorAll('.endb .pri').forEach(b => badge(b, '↵'));
  stageEl.querySelectorAll('.mkbub .spk:not([data-k])').forEach(b => {
    b.dataset.k = 'Q';
    b.setAttribute('aria-keyshortcuts', 'Q');
    b.title = 'Listen (Q)';
  });
}
const keysEl = document.createElement('p');
keysEl.className = 'keys';
keysEl.id = 'keys';
stageEl.after(keysEl);
function legend() {
  const on = isRound(mode);
  keysEl.hidden = !on;
  if (!on) return;
  const su = !!stageEl.querySelector('#sgo');
  const eb = kbtns('.endb .pri')[0];
  let L = su
    ? [['↵', 'start']]
    : eb
      ? [
          [
            '↵',
            eb.textContent
              .replace(/↵/g, '')
              .trim()
              .replace(/^./, c => c.toLowerCase())
          ]
        ]
      : gv(gameOf(mode).keys) || [];
  if (LANG.script === 'kana') L = L.concat([['R', 'romaji']]);
  const h =
    '<span class="kl">Keyboard</span>' + L.map(([k, t]) => `<span><kbd>${k}</kbd> ${t}</span>`).join('');
  if (keysEl.innerHTML !== h) keysEl.innerHTML = h;
}
{
  let q = false;
  new MutationObserver(() => {
    if (q) return;
    q = true;
    requestAnimationFrame(() => {
      q = false;
      deco();
      legend();
      syncMini();
    });
  }).observe(stageEl, { childList: true, subtree: true, characterData: true });
  deco();
  legend();
}
document.querySelector('.mplay').addEventListener('click', e => {
  const b = e.target.closest('[data-mp]');
  if (!b || b.disabled) return;
  S.miniPlay = b.dataset.mp;
  S.miniPlayM = Object.assign({}, S.miniPlayM, { [mode]: b.dataset.mp }); // remembered per activity (ui/sidebar.js)
  save();
  paintMini();
});
