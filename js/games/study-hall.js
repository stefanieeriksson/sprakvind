// games/study-hall.js: Study Hall: index cards with Leitner boxes, typing answers, judging them, the end card and review pass.

// how the cards are asked (her idea, 30 Dec 2026; S.hide.cards.way): Auto is dirOf in core/questions.js. A word asked in
// English is built from syllables (31 Dec 2026), as in Trains: like its Easy, or with Write it advanced like its Expert.
// Where a word can't be cut up (a language without syllables), it is typed, as it always was; no advanced there.
const shWays = () =>
  trwHas()
    ? [
        ['auto', 'Auto', 'New words are read. Words you know well are often written, the easy way.'],
        ['r', 'Read it', 'Every card: read the word and say what it means.'],
        ['p', 'Write it', 'Every card: you get the English and build the word from syllables.'],
        ['px', 'Write it advanced', 'The same, with letters too and many more pieces that don’t belong.']
      ]
    : [
        ['auto', 'Auto', 'New words are read. Words you know well are often written.'],
        ['r', 'Read it', 'Every card: read the word and say what it means.'],
        ['p', 'Write it', 'Every card: you get the English and type the word.']
      ];
// a small line drawing for each: turning arrows, an open book, a pencil, a pencil with loose pieces
const SH_PEN =
  '<path d="M4 20l1.2-4.6L15.8 4.8a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L8.6 18.8z"/><path d="M13.8 6.8l3.4 3.4"/>';
const SH_ART = {
  auto: '<path d="M5 10a7.5 7.5 0 0 1 13-3l2 2.2M19 14a7.5 7.5 0 0 1-13 3l-2-2.2"/><path d="M20 4.6v4.6h-4.6M4 19.4v-4.6h4.6"/>',
  r: '<path d="M12 6.5C10 5 7 4.6 3.5 5v13c3.5-.4 6.5 0 8.5 1.5 2-1.5 5-1.9 8.5-1.500V5C17 4.6 14 5 12 6.500zM12 6.500v13"/>',
  p: SH_PEN,
  px:
    SH_PEN +
    '<rect x="3" y="4" width="4.5" height="4.5" rx="1"/><rect x="16" y="15.5" width="4.5" height="4.5" rx="1"/>'
};
const shWay = () => {
  const w = hideOf('cards', 'way');
  return w === 'px' && !trwHas() ? 'p' : w;
};
const SH_WAIT = 900; // ms
const shDir = () => ({ r: 'r', p: 'p', px: 'p' })[shWay()];

// Study Hall: the quiet planner list on a lamp-lit desk
SUI.cards = (cfg, D) => {
  const row = (v, cls, inner, lab) =>
    `<button class="prow ${cls}" data-v="${esc(v)}" aria-pressed="${v === cfg.t}"${lab ? ` aria-label="${lab}"` : ''}><span class="rad" aria-hidden="true"></span>${inner}</button>`;
  const w = weakest();
  return {
    html: `<div class="hh"><div><h3>Study Hall</h3><p class="lede">Pull up a chair. New words go ${esc(LANG.name)} → English: say the meaning in your head, then flip. Words you know well come back the other way, and you ${trwHas() ? 'write' : 'type'} them in ${esc(LANG.name)}.</p></div>${LAMP}</div>
 <div data-k="t" role="group" aria-label="Family">
 <div class="plist">${row('', 'wide', `<span class="rn"><b>Smart mix</b><small>${w.length ? `Starts with ${esc(w.join(' and '))}: your weakest families among the words you’ll use most.` : 'Your weakest, most common words first.'}</small></span>${reviewAll() ? `<span class="rd"><b>${reviewAll()}</b>to review</span>` : ''}`)}
 ${row('*', 'wide', '<span class="rn"><b>Surprise me</b><small>A random family, shown when the set starts.</small></span><span class="rd"></span>')}
 <button class="prow wide psel" id="pselr" data-v="" aria-pressed="false"><span class="rad" aria-hidden="true"></span><span class="rn"><b>Selected packs</b><small id="pselx"></small></span><span class="rd"></span></button></div>
 <ul class="pkpills pselc" id="pselc"></ul>
 <div class="plist pfams"><div class="phd" aria-hidden="true"><span></span><span>Family</span><span>Words solid</span><span>Status</span><span class="r">Due</span></div>
 ${D.map(d => row(d.id, '', `<span class="rn"><b>${esc(d.name)}${lvB(d.lv)}</b><small lang="${LANG.code}">${esc(d.sv)}</small></span><span class="rp"><span class="rbar"><i style="width:${d.n ? ((100 * d.sol) / d.n).toFixed(0) : 0}%"></i></span><small>${d.sol} of ${d.n}</small></span><span class="rs"><i class="sdot ${d.st}"></i>${STN[d.st]}</span><span class="rd"><b>${d.due}</b><span class="dl">to review</span></span>`, `${esc(d.name)}: ${d.sol} of ${d.n} words solid, ${STN[d.st]}, ${d.due} to review`)).join('')}</div></div>
 <div class="segw"><h4 id="pw">How do you want to study?</h4><div class="shway" role="group" aria-labelledby="pw" data-hk="way">${shWays()
   .map(
     ([v, l, d]) =>
       `<button type="button" data-hv="${v}" aria-pressed="${shWay() === v}"><svg viewBox="0 0 24 24" aria-hidden="true">${SH_ART[v]}</svg><b>${l}</b><span>${d}</span></button>`
   )
   .join('')}</div></div>
 <div class="segw"><h4 id="pz">Cards in the set</h4><div class="seg" role="group" aria-labelledby="pz" data-k="n">${SIZES.map(([v, l]) => `<button data-v="${v}" aria-pressed="${v === cfg.n}" aria-label="${l}: ${v || '7 to 20'} cards"><b>${v || '?'}</b><span>${l === 'Surprise me' ? 'Surprise' : l}</span></button>`).join('')}</div></div>
 ${hideCtl('cards')}<div class="pfoot"><span class="deck" aria-hidden="true"><i></i><i></i><i><b id="dn"></b></i></span><div class="pinfo"><b id="dsum"></b><span id="sinfo"></span></div><button class="pri go" id="sgo"></button></div>`,
    upd: cfg => {
      const n = cfg.n,
        mins = k => Math.round((k * 15) / 60) + '–' + Math.round((k * 22) / 60);
      $('#dn').textContent = n || '?';
      $('#dsum').textContent = n ? `${n} cards, about ${mins(n)} minutes` : '7 to 20 cards, 2 to 7 minutes';
      $('#sinfo').innerHTML = repeats(cfg)
        ? repNote(cfg)
        : cfg.t === '*'
          ? 'The family is a surprise until you start.'
          : '';
      $('#sgo').textContent = n ? `Start ${n} cards` : 'Start a surprise set';
      // laptops and tablets: the packs are picked in the left panel; this row stands for them (phones keep the list)
      const ids = tIds(cfg.t),
        r = $('#pselr');
      if (r) {
        r.dataset.v = ids.length ? cfg.t : '#none';
        r.classList.toggle('none', !ids.length);
        // the packs are picked in the left panel: if it is folded away, open it
        r.onclick = () => {
          if (S.ovc) {
            S.ovc = 0;
            save();
            ovSync();
          }
        };
        r.setAttribute('aria-pressed', !!ids.length);
        $('#pselx').textContent = ids.length
          ? `${pl(ids.length, 'pack')}. Click one to take it out.`
          : 'Pick packs in the panel on the left.';
      }
      $('#pselc').innerHTML = packPills(ids);
    }
  };
};

// ---------- Study Hall: index cards (Leitner boxes) ----------
// Spanish → English: flip and be honest. English → Spanish: type it; accents and a missing article are forgiven with a note.
let fs = null;
function cardsGo(s) {
  fs = s;
  inProg = 'cards';
  s.res = [];
  look('hall');
  cardNext();
}
const boxPips = b =>
  `<span class="bx" aria-label="Box ${b} of 5">Box ${b}<span aria-hidden="true" style="display:flex;gap:3px;margin-left:4px">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= b ? 'on' : ''}"></i>`).join('')}</span></span>`;
const artIn = q => q.t === 'n' && ARTRE.test(q.es);
const typeBox = q =>
  q.dir === 'p'
    ? `<div class="tyw"><label for="ty" class="tyl">Type it in ${esc(LANG.name)}${LANG.script === 'kana' ? ': type romaji and it turns into kana as you type (- makes ー, nn makes ん)' : ''}${artIn(q) ? ', with ' + ARTSG.join(ARTSG.length > 2 ? ', ' : ' or ').replace(/, ([^,]*)$/, ' or $1') : ''}</label><div class="tyr"><input id="ty" lang="${LANG.code}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${LANG.script === 'kana' ? 'romaji → かな' : artIn(q) ? ARTSG.join(' / ') + ' …' : '…'}"><span class="acc" role="group" aria-label="Special letters">${(LANG.letters || []).map(a => `<button type="button" data-ins="${a}" tabindex="-1">${a}</button>`).join('')}</span></div></div>`
    : '';
const icardHTML = (q, topL, backL) =>
  `<div class="icard" id="icard"><div class="iin"><section class="if ifr"><div class="itop"><span>${topL}</span>${boxPips(box(q.id).b)}</div><div class="ibody">${head(q)}${q.dir === 'p' && bldCan(q) ? `<div class="shbuild">${BLD_HTML}</div>` : typeBox(q)}</div></section>` +
  `<section class="if ibk" aria-hidden="true" inert><div class="itop"><span>${backL || 'Back'}</span>${boxPips(box(q.id).b)}</div><div class="ibody"><div class="jr" id="jr"></div><div class="al">Answer</div><div class="aa">${ansName(q)}</div>${exp2(q)}</div></section></div></div>`;
function flipCard() {
  const k = $('#icard');
  if (!k) return;
  k.classList.add('flip');
  const f = k.querySelector('.ifr'),
    b = k.querySelector('.ibk');
  f.setAttribute('aria-hidden', 'true');
  f.inert = true;
  b.removeAttribute('aria-hidden');
  b.inert = false;
  const r = $('#icres');
  if (r) r.textContent = 'Answer: ' + b.querySelector('.aa').textContent;
}
// the forms a typed answer may take
function forms(q) {
  const e = q.es,
    alt = q.alt || [];
  if (q.t === 'a') {
    const m = e.match(/^(.+)o\/a$/);
    return (m ? [m[1] + 'o', m[1] + 'a', e] : [e]).concat(alt);
  }
  if (e.includes(' / ')) return e.split(' / ').concat([e], alt);
  return [e].concat(alt);
}
// ASCII stand-ins the language file allows (German: ae for ä, ss for ß): both sides are spelled out the long way before comparing
const foldIn = v => {
  let o = String(v);
  for (const [k, r] of Object.entries(LANG.fold || {})) o = o.split(r).join(k);
  return o;
};

function judge(q, val) {
  if (LANG.script === 'kana') return judgeKana(q, val);
  const ap = x =>
    String(x)
      .replace(/['ʼ`´]/g, '’')
      .replace(/’\s+/g, '’');
  const raw = ap(val.trim().replace(/\s+/g, ' ')),
    v = raw.toLowerCase(),
    F = forms(q).map(x => ap(x).toLowerCase());
  // English verbs are written "to eat": "eat" on its own is right too
  if (q.t === 'v' && /^en\b/.test(LANG.code || ''))
    F.slice().forEach(x => {
      if (x.startsWith('to ')) F.push(x.slice(3));
    });
  const other = C.find(c => c.o === q.o && c.id !== q.id && c.es === raw && c.es !== q.es);
  if (other)
    return {
      ok: false,
      note: `That’s ${es1(other.es)}: ${esc(other.en)}. The answer is <b>${es1(q.es)}</b>`
    };
  if (F.includes(v)) {
    if (LANG.capNouns && q.t === 'n' && !forms(q).includes(raw) && core(raw) !== core(q.es))
      return { ok: true, note: `Nouns take a capital letter: <b>${es1(q.es)}</b>` };
    return { ok: true, note: '' };
  }
  if (Object.keys(LANG.fold || {}).length && F.some(x => foldIn(x) === foldIn(v)))
    return { ok: true, note: `Type the special letters when you can: <b>${es1(q.es)}</b>` };
  if (F.some(x => na(x) === na(v) || na(x) === na(foldIn(v))))
    return { ok: true, note: `Watch the ${esc(LANG.diacritics || 'accents')}: <b>${es1(q.es)}</b>` };
  {
    const m = q.t === 'n' && String(q.es).match(ARTRE);
    const el = LANG.elide || {};
    if (m && ELID(m[1]) && Object.keys(el).length) {
      const t = v.match(/^(\S+) (.+)$/);
      if (
        t &&
        Object.values(el).includes(t[1]) &&
        na(foldIn(t[2])) === na(foldIn(core(q.es)).toLowerCase())
      ) {
        const gn = (LANG.genders || {})[q.g] || '';
        if (el[q.g] === t[1])
          return {
            ok: true,
            note: `Before a vowel sound, ${esc(t[1])} becomes ${esc(m[1])}: <b>${es1(q.es)}</b>`
          };
        return {
          ok: false,
          note: `Correct word, wrong gender: <b>${es1(q.es)}</b> is ${esc(gn)} (${esc(el[q.g] || '')} → ${esc(m[1])})`
        };
      }
    }
  }
  if (q.t === 'n' && artIn(q)) {
    const cv = na(foldIn(core(v))),
      cw = na(foldIn(core(q.es)));
    if (cv === cw && na(foldIn(v)) === cv)
      return {
        ok: true,
        note: `${v === core(q.es).toLowerCase() ? 'Remember the article' : 'Remember the article and the accent'}: <b>${es1(q.es)}</b>`
      };
    if (cv === cw && !Object.keys(LANG.genders || {}).length)
      return { ok: true, note: `Remember the article: <b>${es1(q.es)}</b>` }; // no genders (English): the other article is a slip, not a wrong word
    if (cv === cw) return { ok: false, note: `Correct word, wrong article: it’s <b>${es1(q.es)}</b>` };
  }
  return { ok: false, note: `You wrote <b>${es1(val)}</b>` };
}
function cardNext() {
  const st = $('#stage'),
    s = fs;
  if (s.i >= s.n) return cardsEnd();
  const card = s.q[s.i],
    q = ask(card, shDir());
  look('hall');
  st.innerHTML =
    progHTML(s, setLabel(s)) +
    icardHTML(
      q,
      q.dir === 'r'
        ? `Front · ${esc(LANG.name)} → English`
        : uiSv()
          ? `Framsida · svenska → ${SV_LN[LANG.name] || esc(LANG.name)}`
          : `Front · English → ${esc(LANG.name)}`
    ) +
    '<p class="vh" role="status" id="icres"></p>';
  actRow();
  const yn = B('n', 'Not yet') + B('y', 'I knew it', 1);
  // late: correct on the second try. The word stays where it was, and it is one to look at again
  const grade = (ok, late) => {
    if (s.q[s.i] !== card) return;
    if (late) ok = false;
    else record(card, ok);
    scored(s, ok);
    s.res.push(ok);
    if (!ok && !s.miss.includes(card)) s.miss.push(card);
    s.i++;
    cardNext();
  };
  const selfGrade = () => {
    flipCard();
    fill('', yn);
    $('#y').onclick = () => grade(true);
    $('#n').onclick = () => grade(false);
  };
  // checked by the game: the answer with what was right or wrong, then Next
  const judged = r => {
    flipCard();
    $('#jr').innerHTML =
      `<span class="${r.ok ? 'jok' : 'jno'}">${r.late ? '✓ Correct on the second try' : r.ok ? '✓ Correct' : '✗ Not quite'}</span>${r.note ? ' · ' + r.note : ''}${r.fix || ''}`;
    fill('', B('nx', 'Next', 1));
    $('#nx').onclick = () => grade(r.ok, r.late);
    $('#nx').focus({ preventScroll: true });
  };
  if (q.dir === 'r') {
    fbSlot('', B('show', 'Show answer', 1), yn);
    $('#show').onclick = selfGrade;
    return;
  }
  fbSlot('', B('show', 'Check', 1), yn);
  if (bldCan(q)) {
    // built from pieces; with none picked, Check shows the answer and you judge yourself, as with an empty box
    let n = 0,
      over = false;
    const b = bldOpen(st.querySelector('.shbuild'), q, shWay() === 'px' ? 'x' : 'e', (_, k) => {
      n = k;
    });
    $('#show').onclick = () => {
      if (!n && !b.tried()) return selfGrade();
      if (over) return;
      const x = b.check(); // on the second try with a gap still open: it gives the answer
      if (!x) return;
      over = true;
      if (x.ok && x.second) beep(true);
      const go = () =>
        fs === s &&
        s.q[s.i] === card &&
        $('#icard') &&
        judged({ ok: x.ok, late: x.ok && x.second, note: '', fix: x.fix });
      // correct: a moment to see the word in green before the card turns (her wish, 31 Dec 2026)
      if (x.ok) setTimeout(go, SH_WAIT);
      else go();
    };
    return;
  }
  const inp = $('#ty');
  if (LANG.script === 'kana') kanaInput(inp, q);
  st.querySelector('.acc').onclick = e => {
    const b = e.target.closest('[data-ins]');
    if (!b) return;
    const a = b.dataset.ins,
      p0 = inp.selectionStart ?? inp.value.length,
      p1 = inp.selectionEnd ?? p0;
    inp.value = inp.value.slice(0, p0) + a + inp.value.slice(p1);
    inp.focus();
    inp.setSelectionRange(p0 + 1, p0 + 1);
  };
  const check = () => {
    if (LANG.script === 'kana')
      inp.value = romaToKana(inp.value, true, inp.dataset.kata === 'ti' ? 'ti' : inp.dataset.kata === '1');
    const v = inp.value.trim();
    if (!v) return selfGrade();
    inp.disabled = true;
    judged(judge(q, v));
  };
  $('#show').onclick = check;
  inp.onkeydown = e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      check();
    }
  };
  setTimeout(() => {
    if (inp.isConnected && !inp.disabled) inp.focus({ preventScroll: true });
  }, 50);
}
function cardsEnd() {
  inProg = null;
  stageEl.style.minHeight = '';
  look('hall');
  const s = fs,
    st = $('#stage'),
    k = s.miss.length,
    res2 = s.res || [];
  const bonus = perkOn('pron') ? 1 : 0;
  if (bonus) {
    earn(bonus);
    paint();
    save();
  }
  st.innerHTML =
    `<div class="lcard"><div class="itop"><span>Study Hall · ${setLabel(s)}</span><span>${pl(s.n, 'card')}${s.reps ? ', some repeated' : ''}</span></div><div class="lb">` +
    `<h3>${pct(s) >= 80 ? `<span lang="${LANG.code}">${esc(UIX.great)}</span>` : pct(s) >= 50 ? 'Good session.' : 'Good start. Every miss is a word you now know to revisit.'}</h3><div class="big"><b>${s.right} of ${s.n}</b><span>known · ${pct(s)}%</span></div>` +
    `<ul class="stamps" aria-label="${s.right} known, ${s.n - s.right} not yet">${res2.map(ok => `<li class="${ok ? '' : 'x'}">${ok ? '✓' : '✗'}</li>`).join('')}</ul>` +
    (k
      ? `<p>${k === 1 ? 'One word' : k + ' words'} to look at again. The review shows ${k === 1 ? 'it' : 'them'} once more and doesn't change your score.</p>`
      : '<p>You knew every word. They come back as they move up the boxes.</p>') +
    (bonus ? '<p>Subject pronouns bonus: +1 chip.</p>' : '') +
    `</div></div>` +
    endBtns(s, k ? `<button class="pri" id="rev">Review the ${k === 1 ? 'one' : k} you missed</button>` : '');
  bindEnd(s);
  if (k) $('#rev').onclick = () => reviewNext(s, 0);
}
function reviewNext(s, k) {
  const st = $('#stage'),
    c = s.miss[k];
  look('hall');
  if (!c) {
    stageEl.style.minHeight = '';
    st.innerHTML =
      `<div class="lcard"><div class="itop"><span>Study Hall · review</span><span>done</span></div><div class="lb"><h3>Review done</h3><p>Those ${s.miss.length === 1 ? 'word comes' : 'words come'} back soon in your sets, since you missed ${s.miss.length === 1 ? 'it' : 'them'}. Set score: ${s.right} of ${s.n} (${pct(s)}%).</p></div></div>` +
      endBtns(s);
    bindEnd(s);
    return;
  }
  const q = ask(c, 'r');
  st.innerHTML =
    `<div class="revtag">Review the ones you missed · ${k + 1} of ${s.miss.length} · doesn't count</div>` +
    icardHTML(q, 'Review · front', 'Review · back') +
    '<p class="vh" role="status" id="icres"></p>';
  const nb = B('rn', k + 1 < s.miss.length ? 'Next' : 'Finish review', 1);
  fbSlot('', B('show', 'Show answer', 1), nb);
  $('#show').onclick = () => {
    flipCard();
    fill('', nb);
    $('#rn').onclick = () => reviewNext(s, k + 1);
  };
}

// ---------- this game in the list of activities (core/games.js) ----------
game('cards', {
  products: ['startgrind', 'hp'],
  tab: 70,
  name: 'Study Hall',
  short: 'Study',
  art: '<rect width="64" height="64" fill="#5a3820"/><circle cx="54" cy="6" r="22" fill="#ffce7a" opacity=".25"/><path d="M10 22c7-3 15-3 22 2 7-5 15-5 22-2v24c-7-3-15-3-22 2-7-5-15-5-22-2z" fill="#fff4dc" stroke="#ffd27a" stroke-width="1.5"/><path d="M32 24v24" stroke="#c9a26a" stroke-width="1.5"/>',
  icon: '<path d="M3 5.6c3-1.1 6-1 9 1 3-2 6-2.1 9-1V19c-3-1.1-6-1-9 1-3-2-6-2.1-9-1z"/><path d="M12 6.6V20"/>',
  tip: 'Flashcards: flip new words, write the ones you know',
  look: 'hall',
  go: 'cardsGo',
  words: true,
  sizeMap: { 10: 12 },
  hide: { way: 'auto' },
  opts: [OPT_WORD],
  optsNote: NOTE_WORD,
  keys: [
    ['Space', 'show / check'],
    ['1', 'not yet'],
    ['2', 'knew it'],
    ['Q', 'hear word'],
    ['A', 'hear sentence'],
    ['Esc', 'leave typing']
  ],
  state: () => fs,
  track: 'study_hall',
  view: 'study_hall',
  play: 'study',
  params: (p, a) => wordParams(p, a, 'cards')
});
