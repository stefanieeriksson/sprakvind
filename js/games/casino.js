// games/casino.js: The Casino: bets with chips, the hot table and double or nothing, the payout slip, slot-machine reels.

// the start bar's icon: a small stack of casino chips (colours from the Colour lab's Casino slots)
function chipStackSvg() {
  const chip = (cy, face, edge, dash) =>
    `<ellipse cx="27" cy="${cy + 3.5}" rx="20" ry="7" style="fill:${edge}"/><rect x="7" y="${cy}" width="40" height="3.5" style="fill:${edge}"/>` +
    `<ellipse cx="27" cy="${cy}" rx="20" ry="7" style="fill:${face}"/>` +
    `<ellipse cx="27" cy="${cy}" rx="15.5" ry="5.2" fill="none" style="stroke:${dash || '#fff'}" stroke-width="2.2" stroke-dasharray="4.2 4.2"/>`;
  return (
    '<svg viewBox="0 0 56 48" width="56" height="48">' +
    chip(37, 'var(--p-cs-card, #fbfdfc)', '#b8c9c7', 'var(--p-cs-mag, #f25cab)') +
    chip(29, 'var(--p-cs-magd, #c81f7a)', '#8f1557') +
    chip(21, 'var(--p-cs-mag, #f25cab)', 'var(--p-cs-magd, #c81f7a)') +
    '<ellipse cx="27" cy="21" rx="9" ry="3" style="fill:var(--p-cs-magd, #c81f7a)" opacity=".35"/></svg>'
  );
}
// The Casino: the stage becomes a card table, families are cards dealt on it, sizes are poker chips
SUI.bet = (cfg, D) => {
  const pips = ex =>
    `<span class="pips" aria-hidden="true">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= ex ? 'on' : ''}"></i>`).join('')}</span>`;
  const tile = (v, cls, inner, lab) =>
    `<button class="tt ${cls}" data-v="${esc(v)}" aria-pressed="${v === cfg.t}"${lab ? ` aria-label="${lab}"` : ''}>${inner}</button>`;
  const tiles = [
    tile(
      '',
      'smart',
      `<span class="tn"><span aria-hidden="true">✦</span> Smart mix</span><span class="tx2"><span class="tm"><span>Weakest, most common words first</span></span></span>`,
      `Smart mix: weakest, most common words first`
    ),
    tile(
      '*',
      'surp',
      `<span class="back" aria-hidden="true"></span><span class="q" aria-hidden="true">?</span><span class="tn">Surprise me</span>`,
      'Surprise me: a random family'
    )
  ].concat(
    D.map(d =>
      tile(
        d.id,
        'st-' + d.st,
        `<span class="tn">${esc(d.name)}${lvB(d.lv)}</span><span class="tx2"><span class="tst"><i class="sdot ${d.st}" aria-hidden="true"></i><span><em>${STN[d.st]}</em></span></span><span class="tex">${pips(d.ex)}<span>${COMMON[d.ex]} words</span></span></span>`,
        `${esc(d.name)}: ${STN[d.st]}, ${COMMON[d.ex].toLowerCase()} words`
      )
    )
  );
  return {
    html: `<div class="th"><div><h3>Casino</h3><p>Your side hustle: a back room behind the language school where students bet on the words they know. Stake big when you’re sure, small when you’re not. A right answer pays +1, +1 or +2 for a bet of 1, 2 or 3; a wrong one costs what you bet.</p></div><div class="stack"><span class="mini" aria-hidden="true"></span><span><span><b>${S.chips}</b> chips</span><small class="capm">${esc(capTxt())}</small></span></div></div>
 <h4 id="ta">Pick a family of words</h4><div class="tgrid" role="group" aria-labelledby="ta" data-k="t">${tiles.join('')}</div>
 ${wkRow()}<h4 id="tb">How many questions?</h4><div class="pchips" role="group" aria-labelledby="tb" data-k="n">${SIZES.map(([v, l], i) => `<button class="pchip" data-v="${v}" aria-pressed="${v === cfg.n}" aria-label="${l}: ${v || '7 to 20'} questions"><span class="disc c${i}" aria-hidden="true"><b>${v || '?'}</b></span><span class="pl">${l}</span></button>`).join('')}</div>
 ${swHas() ? `<div class="cassw" id="cassw"><h4 id="tsw">Starts with</h4>${swRow(cfg.sw, 'tsw')}<p class="swnote" id="swnote" role="status"></p></div>` : ''}
 ${hideCtl('bet')}<div class="gofoot tfoot"><span class="gico cgico" aria-hidden="true">${chipStackSvg()}</span><div class="pinfo"><b id="dsum"></b><span id="sinfo"></span></div><button class="deal" id="sgo"></button></div>`,
    upd: cfg => {
      $('#sgo').textContent = cfg.n ? `Deal ${cfg.n} questions` : 'Deal a surprise round';
      // the start bar: how long (about 20–31 seconds a question with the bet), Study Hall style
      const n = cfg.n;
      $('#dsum').textContent = n
        ? `${n} questions, about ${minsRange(n, 20, 31)} minutes`
        : `7 to 20 questions, ${minsOf(7, 20)} to ${minsOf(20, 31)} minutes`;
      let t = '';
      if (cfg.t === '*') t = 'A random family, spun on the reels when the round starts.';
      else if (wkSn(wkOf(cfg.t)) && n > wkPool(cfg.t, wkOf(cfg.t)).length)
        t = 'Some questions come back to fill the round.';
      else if (wkOf(cfg.t) !== 'orig' ? n > wkCards(cfg.t, wkOf(cfg.t)).length : repeats(cfg))
        t = 'Some words come back to fill the round.';
      if (!n) t += (t ? ' <!---->' : '') + 'The reels decide the length.';
      $('#sinfo').innerHTML = t;
      wkSync(cfg);
      casShort(cfg);
    },
    // the kind of question changes what the start bar says
    bind: () => {
      const row = $('.wkseg');
      if (row) row.addEventListener('click', () => pickCfg && pickCfg.ui.upd(pickCfg.cfg));
      // Subtext / What fits?: their questions, then the row again (games/casino-subtext.js)
      if (row && snLangHas())
        snLoad().then(() => {
          if (mode === 'bet' && $('.wkseg') && pickCfg) pickCfg.ui.upd(pickCfg.cfg);
        });
    }
  };
};

// Starts with: how many words there are, and how many short of the set (they come back to fill it, so it can still start)
function casShort(cfg) {
  const row = $('#cassw');
  if (!row) return;
  row.hidden = wkOf(cfg.t) !== 'orig'; // the other kinds of question don't use it
  const test = row.hidden ? null : swTest(cfg.sw),
    ids = tIds(cfg.t),
    have = test ? (ids.length ? openIn(ids) : openC()).filter(c => test(c.es)).length : 0,
    short = test && cfg.t !== '*' ? Math.max(0, (cfg.n || 7) - have) : 0;
  $('#swnote').textContent = !test
    ? ''
    : !have
      ? `No words here start with ${swName(cfg.sw)}. Pick more packs.`
      : short
        ? `${pl(have, 'word')} start with ${swName(cfg.sw)}: ${short} short, so some come back. Pick more packs for new ones.`
        : cfg.t === '*'
          ? ''
          : `${pl(have, 'word')} to choose from.`;
  $('#sgo').disabled = !!test && !have;
}
// No options (a switch on the start screen, off at first; her design, 30 Dec 2026): when a word is asked in English you can
// choose, before you bet, to do without the four answers and build the word from letters, for 1 extra chip on a won bet.
// The crates: the article, the word's letters, the other article and 3 letters that don't belong.
const casCan = c => c.dir === 'p' && !bs.wk && hideOf('bet', 'typ') === 'on' && !!trwParts(c);
const CAS_MORE = 1;
const casAsk = () =>
  `<div class="casno"><button type="button" id="casno" aria-pressed="false">No options</button><p><b>Really know this one?</b> Build the word from letters instead of picking an answer: ${pl(CAS_MORE, 'extra chip')} if you’re right.</p></div>`;
function casTiles(c) {
  const { art, ws } = trwParts(c),
    toks = (art ? [art] : []).concat([...ws.join('')]),
    has = new Set(toks.map(t => t.toLowerCase())),
    abc = trwAbc(),
    like = uniq(TRW_LIKE.filter(g => [...g].some(l => has.has(l))).flatMap(g => [...g])).filter(l =>
      abc.includes(l)
    ),
    more = uniq(mix(like).slice(0, 2).concat(mix(abc)))
      .filter(l => !has.has(l))
      .slice(0, 3);
  return mix(toks.concat(trwArts(art), trwCaps(toks, more)));
}
function casBuild(c, onDone) {
  const st = $('#stage'),
    all = casTiles(c),
    L = LANG.code;
  let at = [];
  st.querySelector('.opts').insertAdjacentHTML(
    'afterend',
    `<div class="casbuild slot hid" style="display:none"><div class="casw" id="casw" aria-label="Your word" aria-live="polite"></div><div class="casl" id="casl" role="group" aria-label="Letters to pick"></div><div class="castb"><button type="button" id="casun">Take one back</button><button type="button" class="pri" id="casok">Check</button></div></div>`
  );
  const box2 = st.querySelector('.casbuild');
  const draw = () => {
    $('#casw').innerHTML = at.length
      ? at
          .map(
            (k, j) => `<button type="button" class="stile" data-cu="${j}" lang="${L}">${esc(all[k])}</button>`
          )
          .join('')
      : '<span>Your word</span>';
    $('#casl').innerHTML = all
      .map(
        (t, k) =>
          `<button type="button" class="stile" data-ct="${k}" lang="${L}"${at.includes(k) ? ' disabled' : ''}>${esc(t)}</button>`
      )
      .join('');
    $('#casok').disabled = $('#casun').disabled = !at.length;
  };
  box2.onclick = e => {
    const b = e.target.closest('button');
    if (!b || b.disabled || box2.classList.contains('hid') || box2.dataset.done) return;
    if (b.dataset.ct) at.push(+b.dataset.ct);
    else if (b.dataset.cu) at.splice(+b.dataset.cu, 1);
    else if (b.id === 'casun') at.pop();
    else if (b.id === 'casok') {
      const got = at.map(k => all[k]).join(''),
        ok = trwOk(c).has(trwFlat(got));
      box2.dataset.done = 1;
      box2.querySelectorAll('button').forEach(x => (x.disabled = true));
      $('#casw').classList.add(ok ? 'ok' : 'bad');
      return onDone(ok, got, ok ? '' : `You built <b>${es1(at.map(k => all[k]).join(''))}</b>`);
    }
    draw();
  };
  draw();
}

// ---------- The Casino ----------
// A back-room table where he bets chips on the words he knows. Chips go onto the table when he bets; a win slides
// them back doubled, a loss gets raked away. Three right in a row heats the table up and offers double or nothing.
let bs = null;
const BETL = ['Hunch', 'Fairly sure', 'Confident'];
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const FLAME =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.2 1.5c.4 3.3 2.7 5 4.3 7.2A8 8 0 0 1 19 13.4 7 7 0 0 1 5 13.6c0-2.9 1.4-4.9 3-6.3.1 2 1 3.3 2.3 3.9-.3-3.6 1.1-6.9 2.9-9.7z"/><path d="M12 22a3.9 3.9 0 0 1-3.9-4c0-2 1.3-3.2 2.4-4.4.3 1.3 1 2 1.9 2.4.6-1.1.6-2.4.4-3.6 1.8 1.4 3.1 3.2 3.1 5.6A3.9 3.9 0 0 1 12 22z" fill="#fff5fa"/></svg>';
function hotLook(s) {
  if (s && s.hot) stageEl.dataset.hot = '1';
  else delete stageEl.dataset.hot;
}
function clink(n, delay) {
  if (!sound) return;
  try {
    if (!audioCtx()) return;
    const t0 = ac.currentTime + (delay || 0) / 1000;
    for (let i = 0; i < Math.min(n, 6); i++) {
      const t = t0 + i * 0.07;
      [2700, 4100].forEach((f, j) => {
        const o = ac.createOscillator(),
          g = ac.createGain();
        o.type = 'triangle';
        o.frequency.value = f * (1 + Math.random() * 0.05);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(j ? 0.02 : 0.045, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
        o.connect(g).connect(ac.destination);
        o.start(t);
        o.stop(t + 0.12);
      });
    }
  } catch (e) {}
}
function chipsTo(stack, n, from, cls, delay) {
  if (!stack) return;
  const rm = RM();
  delay = delay || 0;
  for (let i = 0; i < n; i++) {
    const k = stack.children.length,
      ch = document.createElement('i');
    ch.className = 'pch ' + cls;
    ch.style.bottom = k * 6 + 'px';
    ch.style.left = (k % 2 ? 2 : -1) + (k % 3) + 'px';
    stack.appendChild(ch);
    if (from && !rm) {
      const r = ch.getBoundingClientRect(),
        dx = from.left + from.width / 2 - r.left - r.width / 2,
        dy = from.top + from.height / 2 - r.top - r.height / 2;
      ch.style.transform = `translate(${dx}px,${dy}px)`;
      ch.style.opacity = '0';
      const d = delay + i * 70;
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          ch.style.transition = `transform .5s cubic-bezier(.2,.8,.25,1) ${d}ms,opacity .15s ${d}ms`;
          ch.style.transform = '';
          ch.style.opacity = '1';
        })
      );
    }
  }
  clink(n, rm ? 0 : delay + 380);
}
function countTo(v) {
  const el = $('#balv');
  if (!el) return;
  const a = +el.textContent || 0;
  if (RM() || a === v) {
    el.textContent = v;
    return;
  }
  const t0 = performance.now(),
    step = t => {
      const k = Math.min(1, (t - t0) / 500);
      el.textContent = Math.round(a + (v - a) * k);
      if (k < 1 && el.isConnected) requestAnimationFrame(step);
    };
  requestAnimationFrame(step);
}
function potWin(stake) {
  const pot = $('#pot');
  if (!pot) return;
  const st = stageEl.getBoundingClientRect(),
    rm = RM();
  chipsTo(
    $('#pwin'),
    stake,
    rm ? null : { left: st.left + st.width * 0.6, top: st.top - 20, width: 0, height: 0 },
    'house',
    150
  );
  const go = () => {
    const bal = $('#bal');
    if (!bal || !pot.isConnected) return;
    const b = bal.getBoundingClientRect();
    pot.querySelectorAll('.pch').forEach((ch, i) => {
      const r = ch.getBoundingClientRect();
      ch.style.transition = `transform .55s cubic-bezier(.5,0,.3,1) ${i * 35}ms,opacity .25s ${400 + i * 35}ms`;
      ch.style.transform = `translate(${b.left + 20 - r.left - r.width / 2}px,${b.top + b.height / 2 - r.top - r.height / 2}px) scale(.6)`;
      ch.style.opacity = '0';
    });
    setTimeout(() => countTo(balVal()), 450);
  };
  if (rm) {
    countTo(balVal());
    return;
  }
  setTimeout(go, 1150);
}
// the chips after an answer; without a bet nothing moves, so the result card doesn't wait
function betPot(ok, stake, win) {
  fbHold(stake ? potT(ok, win) : 0);
  if (stake) ok ? potWin(win) : potLose();
}
// how long the pot's chips take to fly (potWin / potLose), so the result card waits for them
function potT(ok, win) {
  if (RM()) return 0;
  const n = (($('#pot') && $('#pot').querySelectorAll('.pch').length) || 0) + (ok ? win || 0 : 0);
  return ok ? 1800 + 35 * n : 900 + 25 * n;
}
function potLose() {
  const pot = $('#pot');
  if (!pot) return;
  countTo(balVal());
  if (RM()) {
    pot.querySelectorAll('.pch').forEach(x => x.remove());
    return;
  }
  const rk = $('#rake');
  rk.classList.add('go');
  pot.querySelectorAll('.pch').forEach((ch, i) => {
    ch.style.transition = `transform .5s cubic-bezier(.4,0,.6,1) ${260 + i * 25}ms,opacity .3s ${430 + i * 25}ms`;
    ch.style.transform = `translate(${-150 - i * 4}px,${-50 - i * 3}px) rotate(-25deg)`;
    ch.style.opacity = '0';
  });
}
const casHead = (s, lab) =>
  `<div class="chd">${progHTML(s, lab || (s.replay ? RPLAB : setLabel(s)))}<div class="bal" id="bal">${balHTML()}</div></div>`;
// out of chips: the house gives one, so there is always something to bet (also the first round, games/first-round.js)
function houseSpot(s) {
  earn(1 - S.chips);
  s.bstart--;
  paint();
  return 'Out of chips: the house spots you one.';
}
// the bet row: the question, no bet or one of the three chips, and the pot (lim() = the most you can bet).
// 0 = "No bet" (21 Dec 2026, her idea): the word counts as usual, no chips move.
const betRow = (note, lim) =>
  `<div class="betrow"><div class="bask"><b>How sure are you?</b><span>${note || 'Bet before the options show.'}</span></div>
  <div class="bchips" role="group" aria-label="Your bet"><button class="bchip none" data-b="0" aria-label="No bet: no chips move"><span class="disc c9" aria-hidden="true"><b>0</b></span><span class="pl">No bet</span></button>${[1, 2, 3].map(b => `<button class="bchip" data-b="${b}" ${b > lim() ? 'disabled' : ''} aria-label="Bet ${pl(b, 'chip')}: ${BETL[b - 1]}"><span class="disc c${b - 1}" aria-hidden="true"><b>${b}</b></span><span class="pl">${BETL[b - 1]}</span></button>`).join('')}</div>
  <div class="pot" id="pot" aria-hidden="true"><span class="potl" id="potl">Your bet</span><div class="pst" id="pst"></div><div class="pst" id="pwin"></div><i class="rake" id="rake"></i></div></div>`;
// the result card's title: what the answer did to your chips (pay: casPay's answer)
function payTitle(ok, pay, stake) {
  if (!stake) return ok ? 'Correct · no bet, no chips' : 'Not quite · no bet, nothing lost';
  const chn = charOf(cas().ch),
    win = pay.win || 0;
  return ok
    ? chn && !pay.w && !pay.pend
      ? `Correct · +${win} for ${chn.n}`
      : pay.pend
        ? `Correct · +${pay.w} for you, +${pay.pend} past today’s cap`
        : `Correct · the table pays +${win}`
    : pay.fromPot
      ? pay.lost
        ? `Not quite · ${pay.lost} out of today’s pot for ${chn.n}`
        : `Not quite · the pot is empty, nothing lost`
      : `Not quite · the house takes ${stake}`;
}
// the daily cap was just reached: pick a charity, once the chips have landed
function pickSoon(ok) {
  if (needPick())
    setTimeout(
      () => {
        if (needPick()) openPick();
      },
      ok && !RM() ? 1900 : 300
    );
}
function betGo(s) {
  bs = s;
  if (s.first) return frGo(s); // the first round (games/first-round.js)
  s.blog = [];
  s.bstart = S.chips;
  s.streak = 0;
  s.hot = false;
  s.wn = 0;
  s.cg = 0;
  s.pg = 0;
  s.cap0 = cas().won;
  inProg = 'bet';
  betNext();
}
function betNext() {
  const st = $('#stage'),
    s = bs;
  if (s.i >= s.n) return betEnd();
  if (!s.replay && needPick()) {
    openPick(() => betNext());
    return;
  }
  const base = s.q[s.i],
    c = s.wk ? wkAsk(s, base) : ask(base, s.dirs && s.dirs[s.i]);
  const can = casCan(c); // No options is on offer
  let bare = false; // … and picked
  if (s.sw && c.dir === 'p') c.w = swWrong(c); // Starts with: the wrong answers share the letter
  look('table');
  hotLook(s);
  const fc = forCharity(),
    lim = () => (s.replay || forCharity() ? Infinity : S.chips);
  let note = s.replay ? 'Practice: bet for fun, no chips move.' : '';
  if (!s.replay && !fc && S.chips < 1) {
    note = houseSpot(s);
  }
  const flw = wordLv(c) === 'solid',
    canDbl = s.hot && !flw && lim() >= 2;
  st.innerHTML =
    casHead(s) +
    (s.wk ? wkHead(c) : head(c)) +
    (s.hot
      ? `<div class="dbl${canDbl ? '' : ' no'}${flw ? ' flw' : ''}">${FLAME}<p><b>Hot table: ${s.streak} right in a row.</b> ${flw ? 'Already in flower: no doubling on this one. Win it and the table stays hot.' : canDbl ? 'Double or nothing? Your stake and your win both count twice. Only if you’re really sure.' : 'Double or nothing needs 2 chips. Win this one and the table stays hot.'}</p>${canDbl ? '<button class="dbtn" id="dbl" aria-pressed="false">Double it</button>' : ''}</div>`
      : '') +
    (can ? casAsk() : '') +
    betRow(note, lim);
  let bet = null, // null = not picked yet, 0 = no bet
    mult = 1;
  const done = (ok, t, note2) => {
    const said = note2 ? `<p class="casnote">${note2}</p>` : '';
    if (s.replay) {
      s.rr.push({ c: base, ok });
      beep(ok);
      scored(s, ok);
      betPot(ok, bet, WINS[bet] * mult);
      fill(
        res(
          ok ? 'good' : 'bad',
          ok ? 'Correct · practice, no chips' : 'Not quite · practice, nothing lost',
          said + (ok ? exp2(c) : theAns(c)),
          'Replay'
        ),
        rlBtn(base) + B('nx', 'Next', 1)
      );
      rlBind(s, base, c.dir);
      $('#nx').onclick = () => {
        s.i++;
        betNext();
      };
      return;
    }
    const stake = bet * mult,
      pay = casPay(ok, bet, mult, bare ? CAS_MORE : 0),
      win = pay.win || 0;
    s.wn += (pay.w || 0) - (ok || pay.fromPot ? 0 : stake);
    s.cg += pay.cg || 0;
    s.pg += pay.pend || 0;
    s.blog.push({ c, bet, mult, ok, win });
    // Subtext / What fits? (games/casino-subtext.js): a right answer counts for its word, a wrong one does nothing
    if (!s.wk || (ok && c.sn)) record(c, ok);
    scored(s, ok);
    if (ok) {
      s.streak++;
      if (s.streak >= 3 && !s.hot) {
        s.hot = true;
        toast('Hot table! ' + s.streak + ' in a row');
      }
    } else {
      if (s.hot) toast('The table cools down');
      s.streak = 0;
      s.hot = false;
    }
    hotLook(s);
    betPot(ok, stake, win);
    fill(
      res(
        ok ? 'good' : 'bad',
        payTitle(ok, pay, stake),
        s.wk ? wkBody(c, t) : said + (ok ? exp2(c) : theAns(c)),
        mult > 1 ? 'Double or nothing' : ''
      ),
      (s.wk ? '' : rlBtn(base)) + B('nx', 'Next', 1)
    );
    if (!s.wk) rlBind(s, base, c.dir);
    $('#nx').onclick = () => {
      s.i++;
      betNext();
    };
    paint();
    save();
    pickSoon(ok);
  };
  options(c, done, null, true);
  if (can) {
    casBuild(c, done);
    $('#casno').onclick = () => {
      if (bet !== null) return;
      bare = !bare;
      $('#casno').setAttribute('aria-pressed', bare);
      st.querySelector('.opts').style.display = bare ? 'none' : '';
      st.querySelector('.casbuild').style.display = bare ? '' : 'none';
      st.querySelector('.bask span').textContent = bare
        ? 'Bet before the letters show.'
        : note || 'Bet before the options show.';
    };
  }
  actRow();
  fbSlot(
    res(
      'bad',
      'Not quite · the house takes 6',
      s.wk ? wkBody(c, '') : theAns(c),
      s.hot ? 'Double or nothing' : ''
    ),
    '',
    (s.wk ? '' : RLGHOST) + B('x', 'Next', 1)
  );
  const chips = st.querySelector('.bchips'),
    dbl = $('#dbl');
  const upd = () => {
    chips.dataset.mult = mult;
    chips
      .querySelectorAll('.bchip')
      .forEach(
        x => (x.disabled = bet !== null || (mult > 1 && x.dataset.b === '0') || +x.dataset.b * mult > lim())
      );
  };
  if (dbl)
    dbl.onclick = () => {
      if (bet !== null) return;
      mult = mult === 1 ? 2 : 1;
      dbl.setAttribute('aria-pressed', mult === 2);
      dbl.textContent = mult === 2 ? 'Doubled ×2' : 'Double it';
      $('#potl').textContent = mult === 2 ? 'Your bet ×2' : 'Your bet';
      upd();
    };
  chips.onclick = e => {
    const b = e.target.closest('.bchip');
    if (!b || b.disabled || bet !== null) return;
    const v = +b.dataset.b;
    if (v * mult > lim()) return;
    bet = v;
    chips.dataset.bet = v * mult;
    b.classList.add('on');
    b.setAttribute('aria-pressed', 'true');
    upd();
    if (dbl) dbl.disabled = true;
    if (s.hot && canDbl && mult === 1) {
      s.hot = false;
      s.streak = 0;
      hotLook(s);
      toast('No double: the table cools down');
    }
    if (!s.replay && !forCharity()) $('#balv').textContent = S.chips - v * mult;
    chipsTo($('#pst'), v * mult, b.querySelector('.disc').getBoundingClientRect(), 'c' + (v - 1));
    if (can) $('#casno').disabled = true;
    // only what you chose: the answers, or the letters
    st.querySelector(bare ? '.casbuild' : '.opts').classList.remove('hid');
  };
}
function betEnd() {
  if (bs && bs.replay) return rlEnd(bs);
  inProg = null;
  stageEl.style.minHeight = '';
  look('table');
  const s = bs,
    st = $('#stage'),
    blog = s.blog;
  s.hot = false;
  hotLook(s);
  const bonus = perkOn('gente') ? 1 : 0;
  if (bonus) {
    earn(bonus);
    paint();
    save();
  }
  const net = S.chips - s.bstart,
    wins = blog.filter(x => x.ok).map(x => x.win || 0),
    big = wins.length ? Math.max(...wins) : 0,
    cc = cas(),
    chn = charOf(cc.ch);
  const cgot = (s.cg || 0) + (chn ? s.pg || 0 : 0),
    sg = n => (n > 0 ? '+' + n : n < 0 ? '−' + Math.abs(n) : '0');
  const charBlock =
    chn && (cgot || blog.length)
      ? `<div class="schar" style="--cc:${chn.c}" role="group" aria-label="${esc(chn.n)}: ${sg(cgot)} chips this round, ${cc.pot} today">${chIcon(chn)}<span class="scn">${esc(chn.n)}</span><span class="scr"><b${cgot < 0 ? ' class="neg"' : ''}>${sg(cgot)}</b><small>this round</small></span><span class="sct">Today: <b>${pl(cc.pot, 'chip')}</b> · ${equiv(chn, cc.pot)}</span>${s.pg && s.cap0 < CAP ? `<p class="scp">You hit today’s ${CAP}-chip cap this round: your own chips got the part up to the cap, the rest went to ${esc(chn.n)}.</p>` : cgot < 0 ? `<p class="scp">Misses came out of today’s pot, not your own chips.</p>` : !cgot ? `<p class="scp">Nothing changed in the pot this round.</p>` : ''}</div>`
      : '';
  const bad = blog.filter(x => !x.ok && (x.bet === 3 || x.mult > 1)),
    slp = blog.filter(x => x.ok && x.bet === 1 && x.mult === 1);
  const tally = a => {
    const m = new Map();
    a.forEach(x => m.set(x.c.es, (m.get(x.c.es) || 0) + 1));
    return [...m]
      .map(([w, k]) => `<li><span lang="${LANG.code}">${esc(w)}</span>${k > 1 ? `<b>×${k}</b>` : ''}</li>`)
      .join('');
  };
  const d = new Date(),
    when =
      d.toLocaleDateString(LOC(), { day: 'numeric', month: 'short' }) +
      ', ' +
      d.toLocaleTimeString(LOC(), { hour: '2-digit', minute: '2-digit' });
  st.innerHTML =
    `<div class="slipw"><div class="slip" role="group" aria-label="Payout slip">
 <div class="sh"><b>Payout slip</b><span>Back room, mesa 3 · ${when}</span></div>
 <dl class="srw"><div><dt>Round</dt><dd>${setLabel(s)}</dd></div><div><dt>Right</dt><dd>${s.right} of ${s.n} · ${pct(s)}%</dd></div><div><dt>Chips in</dt><dd>${s.bstart}</dd></div><div><dt>Chips out</dt><dd>${S.chips}</dd></div><div><dt>Biggest win</dt><dd>${big ? '+' + big : '–'}</dd></div>${bonus ? '<div><dt>People bonus</dt><dd>+1</dd></div>' : ''}<div><dt>Today’s winnings</dt><dd>${cc.won} / ${CAP}</dd></div></dl>
 ${charBlock}
 <div class="snet ${net >= 0 ? 'up' : 'down'}"><span>${charBlock ? 'Your own chips' : 'Net'}</span><b>${net > 0 ? '+' : net < 0 ? '−' : ''}${Math.abs(net)}</b></div>
 <div class="sx"><h4>Bad beats</h4>${bad.length ? `<p>Bet big and missed. Words to revisit:</p><ul>${tally(bad)}</ul>` : '<p>None. Every big bet you made, you could back up.</p>'}</div>
 <div class="sx"><h4>Sleepers</h4>${slp.length ? `<p>Bet 1 and got it right. You know more than you think:</p><ul>${tally(slp)}</ul>` : '<p>None this round. Your small bets were small for a reason.</p>'}</div>
 <p class="sfoot">${chn ? `Playing for ${esc(chn.n)} until midnight. ${NOREAL}` : 'La casa le da las gracias. Chips have no cash value. Right answers pay +1, +1 or +2 for bets of 1, 2 or 3; the Casino pays out up to ' + CAP + ' chips a day.'}</p></div></div>` +
    rlListHTML() +
    endBtns(s, rlOffer());
  bindEnd(s);
  rlBindGo();
}
function slotReveal(s, then) {
  const reels = [];
  if (s.st) reels.push({ lab: 'Family', items: topics().map(o => o.en), fin: fam(s.t).en });
  if (s.sn)
    reels.push({
      lab: 'Questions',
      items: Array.from({ length: 14 }, (_, i) => String(7 + i)),
      fin: String(s.n)
    });
  if (!reels.length) return then();
  const H = 54,
    strips = reels.map(r => {
      const a = [];
      for (let i = 0; i < 16; i++) a.push(r.items[Math.floor(Math.random() * r.items.length)]);
      a.push(r.fin);
      return a;
    });
  look('table');
  $('#stage').innerHTML =
    `<div class="slots"><p class="slh">Spinning for your surprise…</p><div class="reels">${reels.map((r, i) => `<div class="reel"><span class="rlab">${r.lab}</span><div class="rwin"><div class="rstrip" id="rs${i}">${strips[i].map(t => `<span>${esc(t)}</span>`).join('')}</div></div></div>`).join('')}</div><p class="vh" role="status">Surprise: ${reels.map(r => r.lab + ' ' + esc(r.fin)).join(', ')}</p></div>`;
  const rm = RM();
  reels.forEach((r, i) => {
    const el = $('#rs' + i),
      y = -(strips[i].length - 1) * H;
    if (rm) {
      el.style.transform = `translateY(${y}px)`;
      return;
    }
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        el.style.transition = `transform ${1.3 + i * 0.5}s cubic-bezier(.12,.82,.22,1)`;
        el.style.transform = `translateY(${y}px)`;
      })
    );
  });
  if (sound && !rm) reels.forEach((r, i) => clink(2, 1250 + i * 500));
  setTimeout(then, rm ? 1100 : 2300 + (reels.length - 1) * 500);
}

// phones: tapping the table moves on, like Next (the button stays in its row under the answers)
document.addEventListener('click', e => {
  if (
    mode !== 'bet' ||
    !PHONE.matches ||
    e.target.closest('button, .opts') ||
    !e.target.closest('#stage .chd + *')
  )
    return;
  const nx = $('#nx');
  if (nx && !stageEl.classList.contains('fbwait')) nx.click();
});

const BETKEYS = [
  ['0–3', 'bet'],
  ['D', 'double'],
  ['1 2 | 3 4', 'answer: left column | right column'],
  ['↵', 'next'],
  ['H', 'hear only'],
  ['L', 'replay list'],
  ['Q', 'hear word'],
  ['A', 'hear sentence']
];

// ---------- this game in the list of activities (core/games.js) ----------
game('bet', {
  products: ['startgrind', 'hp'],
  tab: 30,
  name: 'Casino',
  short: 'Casino',
  art: (() => {
    let o =
      '<rect width="64" height="64" fill="#1b7d80"/><circle cx="32" cy="33" r="19" fill="rgba(0,0,0,.25)"/>';
    o += '<circle cx="32" cy="31" r="19" fill="#c2407e"/>';
    for (let i = 0; i < 8; i++)
      o += `<rect x="29.5" y="12" width="4.9" height="4.6" rx="1" fill="#f7efe4" transform="rotate(${i * 45} 32 31)"/>`;
    return (
      o +
      '<circle cx="32" cy="31" r="11.8" fill="none" stroke="#f7efe4" stroke-width="1.6" stroke-dasharray="3 2.4" opacity=".85"/>'
    );
  })(),
  icon: '<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="3.9"/><path d="M12 3.4v3.4M12 17.2v3.4M3.4 12h3.4M17.2 12h3.4"/>',
  tip: 'Bet chips on how sure you are of each word',
  look: 'table',
  go: 'betGo',
  words: true,
  sizeMap: { 10: 12 },
  opts: [
    OPT_WORD,
    [
      'typ',
      'off',
      [
        ['off', 'Off'],
        ['on', 'On']
      ],
      'No options'
    ]
  ],
  extra: d => ({ sw: swOf(d.sw).join('+') }), // Starts with (core/starts.js)
  hide: { kind: 'orig' }, // the kind of question (games/casino-sense.js)
  optsNote:
    NOTE_WORD +
    ' No options: on an English question you can choose to build the word from letters, for 1 extra chip.',
  keys: () => (frOn() ? frKeys() : wkOn() ? wkKeys() : BETKEYS),
  leave: 'Leave the table?',
  leaveNote: () => (frOn() ? 'The chips you’ve won or lost so far stay that way.' : ''),
  state: () => bs,
  track: 'casino',
  view: 'casino',
  play: 'casino',
  params: (p, a) => {
    if (a.first) return frParams(p, a);
    wordParams(p, a, 'bet');
    if (wkSn(a.wk)) p.sub_game = a.wk === 'st' ? 'subtext' : 'what_fits'; // games/casino-subtext.js
  }
});
