// games/run.js: Run: an 8-bit side-scroller with lives, combos and power-ups; one best and high-score table for every length; Survival plays until the lives run out.

// Run: level select in an arcade cabinet
SUI.run = (cfg, D) => {
  const meter = d => {
    // the pack's status as 4 steps: Need 1, Shaky 2, Getting there 3, Solid 4 (lit in the status colour)
    const k = { need: 1, shaky: 2, getting: 3, solid: 4 }[d.st] || 1;
    return `<span class="meter st-${d.st}" aria-hidden="true">${[0, 1, 2, 3].map(i => `<i class="${i < k ? 'on' : ''}"></i>`).join('')}</span>`;
  };
  const lv = (v, cls, ic, name, row, lab) =>
    `<button class="lv ${cls}" data-v="${esc(v)}" aria-pressed="${v === cfg.t}" aria-label="${lab}"><span class="li">${rico(ic)}</span><span class="ln">${name}</span><span class="lr">${row}</span></button>`;
  const tiles = [
    lv(
      '',
      'smart',
      'smart',
      'Smart mix',
      `<span>Weakest first</span><span></span>`,
      'Smart mix: weakest words first'
    ),
    lv(
      '*',
      'surp',
      'surp',
      'Mystery level',
      '<span>Random level</span><span></span>',
      'Surprise me: a random family'
    )
  ].concat(
    D.map(d =>
      lv(
        d.id,
        '',
        d.reg,
        esc(d.name) + lvB(d.lv),
        `${meter(d)}<span class="rst">${STN[d.st]}</span>`,
        `${esc(d.name)}: ${STN[d.st]}`
      )
    )
  );
  const trk = v =>
    v < 0
      ? `<span class="trk inf" aria-hidden="true">${Array.from({ length: 20 }, (_, i) => `<i class="${i % 2 ? 'mb' : 'on'}"></i>`).join('')}</span>`
      : `<span class="trk" aria-hidden="true">${Array.from({ length: 20 }, (_, i) => `<i class="${i < (v || 7) ? 'on' : v ? '' : 'mb'}"></i>`).join('')}</span>`;
  return {
    html: `<div class="ah"><div><h3>Run</h3><p>Three lives, combos and a power-up every 4 right in a row. Every 50 points earns a chip. Every run counts for the high-score table, whatever level you pick.</p></div><span class="rorn" aria-hidden="true">${pxSvg(SPR.coin, 'rcoin', 3)}${pxSvg(SPR.j, '', 4)}</span></div>
 <h4 id="la">Choose a level</h4><div class="lvgrid" role="group" aria-labelledby="la" data-k="t">${tiles.join('')}</div>
 <h4 id="lb">Run length</h4><div class="steps" role="group" aria-labelledby="lb" data-k="n">${[
   [-1, 'Survival']
 ]
   .concat(SIZES)
   .map(([v, l]) =>
     v < 0
       ? `<button class="step" data-v="-1" aria-pressed="${cfg.n === -1}" aria-label="Survival: play until you lose all three lives"><b>∞</b><span>Survival</span>${trk(v)}</button>`
       : `<button class="step" data-v="${v}" aria-pressed="${v === cfg.n}" aria-label="${l}: ${v || '7 to 20'} questions"><b>${v || '?'}</b><span>${l === 'Surprise me' ? 'Mystery' : l}</span>${trk(v)}</button>`
   )
   .join('')}</div>
 <dl class="brief"><div><dt>Level</dt><dd id="bl"></dd></div><div><dt>Questions</dt><dd id="bq"></dd></div><div><dt>Lives</dt><dd class="h">${lifeHTML(3)}</dd></div><div><dt id="bbt">Best</dt><dd id="bb"></dd></div></dl>
 ${hideCtl('run')}<div class="gofoot rgo"><span class="gico rgico" aria-hidden="true">${pxSvg(SPR.coin, 'rgc', 2)}${pxSvg(SPR.a, 'rgr', 3)}</span><div class="pinfo"><b id="dsum"></b><span id="sinfo"></span></div><button class="launch" id="sgo"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3.2v13.6L16.5 10z"/></svg><span id="sgol">Start run</span></button></div>`,
    upd: cfg => {
      $('#sgol').textContent =
        cfg.n > 0 ? `Start run · ${cfg.n} questions` : cfg.n < 0 ? 'Start a survival run' : 'Start run';
      $('#bl').textContent = cfg.t === '' ? 'Smart mix' : cfg.t === '*' ? 'Mystery' : tName(cfg.t);
      $('#bq').textContent = cfg.n < 0 ? '∞' : cfg.n || '7–20';
      $('#bbt').textContent = 'Best';
      $('#bb').textContent = runHS().best;
      // the start bar: how long (about 12–18 seconds a question), Study Hall style
      const n = cfg.n;
      $('#dsum').textContent =
        n < 0
          ? 'Survival, as long as your lives last'
          : n
            ? `${n} questions, about ${minsRange(n, 12, 18)} minutes`
            : `7 to 20 questions, ${minsOf(7, 12)} to ${minsOf(20, 18)} minutes`;
      $('#sinfo').innerHTML = repeats(cfg)
        ? repNote(cfg)
        : cfg.t === '*'
          ? 'The level is a surprise until the run starts.'
          : '';
    }
  };
};

// ---------- Run: an 8-bit side-scroller at dusk. One art pixel = 3 screen pixels ----------
const U = 3,
  PSF = '"Press Start 2P",ui-monospace,monospace';
const PX = {
  R: '#FF004D',
  S: '#FFCCAA',
  E: '#1D2B53',
  B: '#29ADFF',
  P: '#83769C',
  K: '#AB5236',
  O: '#2b1a12',
  C: '#AB5236',
  L: '#FFA300',
  Y: '#FFEC27',
  o: '#FFA300',
  W: '#FFF1E8',
  G: '#29ADFF',
  g: '#83769C',
  H: '#00E436',
  h: '#008751',
  D: '#AB5236',
  d: '#7E2553',
  p: '#FFCCAA'
};
function pxArt(rows) {
  let r = '';
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.') {
        x++;
        continue;
      }
      let w = 1;
      while (row[x + w] === ch) w++;
      r += `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${PX[ch]}"/>`;
      x += w;
    }
  });
  return { svg: r, w: rows[0].length, h: rows.length };
}
const pxSvg = (a, cls, u) => {
  u = u || U;
  return `<svg class="${cls || ''}" viewBox="0 0 ${a.w} ${a.h}" width="${a.w * u}" height="${a.h * u}" shape-rendering="crispEdges" aria-hidden="true">${a.svg}</svg>`;
};
const pxUri = (a, u) => {
  u = u || U;
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${a.w} ${a.h}" width="${a.w * u}" height="${a.h * u}" shape-rendering="crispEdges">${a.svg}</svg>`)}")`;
};
const HEADTOP = ['....RRRR....', '...RRRRRRRR.', '...SSSSES...', '...SSSSSS...', '....SSSS....'];
const SPR = {
  a: pxArt(
    HEADTOP.concat([
      '...BBBBBB...',
      '..BBBBBBBBS.',
      '.SBBBBBB....',
      '....BBBB....',
      '...PPPPPP...',
      '..PPP..PPP..',
      '.PPP....PPP.',
      '.PP......PP.',
      'KK........KK'
    ])
  ),
  b: pxArt(
    HEADTOP.concat([
      '...BBBBBB...',
      '...BBBBBBS..',
      '...SBBBBB...',
      '....BBBB....',
      '...PPPPPP...',
      '....PPPP....',
      '....PPPP....',
      '....PP.PP...',
      '...KKK.KKK..'
    ])
  ),
  i: pxArt(
    HEADTOP.concat([
      '...BBBBBB...',
      '..BBBBBBBB..',
      '..S.BBBB.S..',
      '....BBBB....',
      '...PPPPPP...',
      '...PP..PP...',
      '...PP..PP...',
      '...PP..PP...',
      '..KKK..KKK..'
    ])
  ),
  j: pxArt([
    '....RRRR....',
    '...RRRRRRRR.',
    '...SSSSES...',
    '...SSSSSS...',
    '.S..SSSS..S.',
    '.BBBBBBBBBB.',
    '...BBBBBB...',
    '....BBBB....',
    '...PPPPPP...',
    '..PPPPPPPP..',
    '..PP....PP..',
    '..KK....KK..',
    '............',
    '............'
  ]),
  h: pxArt([
    '....RRRR....',
    '...RRRRRRRR.',
    '...SESSES...',
    '...SSSSSS...',
    '....SSES....',
    'S..BBBBBB..S',
    '.BBBBBBBBBB.',
    '....BBBB....',
    '....BBBB....',
    '...PPPPPP...',
    '..PPP..PPP..',
    '..PP....PP..',
    '..PP....PP..',
    '.KKK....KKK.'
  ]),
  crate: pxArt([
    'OOOOOOOOOOOO',
    'OLLLLLLLLLLO',
    'OLCCCCCCCCLO',
    'OLCLCCCCLCLO',
    'OLCCLCCLCCLO',
    'OLCCCLLCCCLO',
    'OLCCCLLCCCLO',
    'OLCCLCCLCCLO',
    'OLCLCCCCLCLO',
    'OLCCCCCCCCLO',
    'OLLLLLLLLLLO',
    'OOOOOOOOOOOO'
  ]),
  coin: pxArt([
    '..oooo..',
    '.oYYYYo.',
    'oYWYYYYo',
    'oYWYYYYo',
    'oYYYYYYo',
    'oYYYYYYo',
    '.oYYYYo.',
    '..oooo..'
  ]),
  gem: pxArt(['..GGGG..', '.GWWGGG.', 'GWGGGGGg', '.GGGGGg.', '..GGGg..', '...Gg...']),
  star: pxArt(['..Y..', '.YYY.', 'YYYYY', '.YYY.', '..Y..']),
  head: pxArt(['..RRRR..', '.RRRRRRR', '.SSSSES.', '.SSSSSS.', '..SSSS..'])
};
const GND = pxArt([
  'HHHHHHHHHHHHHHHH',
  'hHhhhhHhhhhhHhhh',
  'DDDDDDDDDDDDDDDD',
  'DDdDDDDDDDDdDDDD',
  'DDDDDDpDDDDDDDDD',
  'DDDDDDDDDDDDDdDD',
  'DdDDDDDDDdDDDDDD',
  'DDDDDDDDDDDDDDDD'
]);
const HEADURI = pxUri(SPR.head);
// a dusk skyline per language: whitewash and terracotta, half-timbering, falu-red houses
const SKY = {
  es: { w: ['#9b8f99', '#b3a6a6', '#8a8197'], r: '#AB5236', roof: ['flat', 'flat', 'tower', 'flat', 'flat'] },
  de: {
    w: ['#b9ab92', '#a89a86', '#c2b49b'],
    r: '#5F574F',
    t: '#5F574F',
    roof: ['gable', 'gable', 'gable', 'gable', 'gable']
  },
  sv: {
    w: ['#9e3b2c', '#8f3527', '#a8432f'],
    r: '#3b3a45',
    trim: '#FFF1E8',
    roof: ['gable', 'gable', 'gable', 'gable', 'gable']
  },
  x: { w: ['#40508a', '#4a5996', '#38467c'], r: '#2b3a6e', roof: ['flat', 'gable', 'flat', 'gable', 'flat'] }
};
function skyTile(code) {
  const P = SKY[code] || SKY.x,
    W = 72,
    H = 30;
  let r = '';
  const rect = (x, y, w, h, c) => {
    r += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  };
  [
    [1, 12, 16],
    [15, 10, 21],
    [27, 9, 14],
    [38, 14, 18],
    [55, 11, 13]
  ].forEach(([x, w, h], i) => {
    const y = H - h,
      wall = P.w[i % P.w.length],
      roof = P.roof[i];
    rect(x, y, w, h, wall);
    if (roof === 'gable')
      for (let k = 0; k < Math.ceil(w / 2); k++) rect(x + k, y - k - 1, w - 2 * k, 1, P.r);
    else if (roof === 'tower') {
      rect(x + 3, y - 6, w - 6, 6, wall);
      rect(x + 4, y - 8, w - 8, 2, P.r);
      rect(x + 4, y - 4, w - 8, 2, '#3d2f4f');
    } else rect(x, y, w, 1, P.r);
    if (P.trim) {
      rect(x, y, 1, h, P.trim);
      rect(x + w - 1, y, 1, h, P.trim);
    }
    if (P.t) {
      rect(x, y + Math.floor(h / 2), w, 1, P.t);
      for (let k = x + 2; k < x + w - 1; k += 4) rect(k, y, 1, h, P.t);
    }
    let n = i * 7 + 3;
    for (let wy = y + 2; wy < H - 2; wy += 4)
      for (let wx = x + 2; wx < x + w - 2; wx += 3) {
        n = (n * 13 + 5) % 17;
        rect(wx, wy, 1, 2, n % 3 ? '#FFA300' : '#2a2442');
      }
    if (roof !== 'tower' && i === 1) rect(x + Math.floor(w / 2) - 1, H - 3, 2, 3, '#2a2442');
  });
  return { svg: r, w: W, h: H };
}
const SPD = {
  svg: '<rect x="4" y="6" width="22" height="1" fill="#FFF1E8"/><rect x="40" y="19" width="14" height="1" fill="#FFF1E8"/><rect x="18" y="31" width="30" height="1" fill="#FFF1E8"/><rect x="58" y="12" width="9" height="1" fill="#FFF1E8"/>',
  w: 72,
  h: 40
};
const WORLD = { es: 'MUNDO', de: 'WELT', sv: 'VÄRLD', en: 'WORLD' };
const STARS =
  '18px 10px,74px 26px,131px 6px,190px 34px,246px 14px,302px 4px,357px 28px,412px 12px,470px 30px,523px 8px,588px 22px,640px 6px,701px 32px,757px 14px,812px 4px,870px 24px';
const lifeHTML = l =>
  `<span class="lf lf-arc" role="img" aria-label="${l} of 3 lives">${[0, 1, 2].map(i => `<i class="${l >= i + 1 ? 'f' : l > i ? 'h' : 'e'}" style="background-image:${esc(HEADURI)}"></i>`).join('')}</span>`;
const pxTrack = () => {
  const s = run.s,
    a = s.endless ? Math.max(0, s.i - 15) : 0,
    len = s.endless ? 20 : s.n;
  return `<span class="pxt" aria-hidden="true">${Array.from({ length: len }, (_, k) => {
    const i = a + k;
    return `<i class="${run.hist[i] === 1 ? 'r' : run.hist[i] === 0 ? 'w' : run.hist[i] === 2 ? 'k' : i === s.i ? 'c' : ''}"></i>`;
  }).join('')}</span>`;
};
function hudHTML() {
  const s = run.s,
    m = Math.max(1, Math.min(run.combo, 5)),
    sh = run.shield ? '<span class="hchip">2nd chance ready</span>' : '';
  const hi = s.t || s.shift ? null : Math.max(runHS().best, run.score),
    p5 = n => String(n).padStart(5, '0'),
    w = WORLD[LANG.code] || 'WORLD';
  return (
    lifeHTML(run.lives) +
    `<span class="hv hw">${esc(w)} <b>1-${Math.min(s.i + 1, s.n)}</b></span><span class="hv">SCORE <b>${p5(run.score)}</b></span><span class="hv">COMBO <b>×${m}</b></span>${hi != null ? `<span class="hv hi">HI <b>${p5(hi)}</b></span>` : ''}` +
    sh
  );
}
function sceneHTML() {
  const f = ['a', 'b', 'i', 'j', 'h'];
  return `<div class="scene" id="scene" role="img" aria-label="Your runner faces the next crate. Answer right to jump it."><i class="stars" style="box-shadow:${STARS.split(
    ','
  )
    .map(s => s + ' #FFF1E8')
    .join(',')}"></i>
 <i class="far" style="background-image:${esc(pxUri(skyTile(LANG.code), 2))}"></i><i class="gnd" style="background-image:${esc(pxUri(GND))}"></i><i class="spd" style="background-image:${esc(pxUri(SPD, 1))}"></i>
 <i class="ob" id="sob">${pxSvg(SPR.crate)}</i><i class="cn" id="scn">${pxSvg(SPR.coin)}</i><i class="gm" id="sgm">${pxSvg(SPR.gem)}</i><i class="fl" id="sfl"></i>
 <i class="pl" id="spl" data-f="i">${f.map(k => pxSvg(SPR[k], 'pf-' + k)).join('')}<i class="ring"></i><i class="dz">${pxSvg(SPR.star, '', 2)}${pxSvg(SPR.star, '', 2)}</i></i><i class="scan"></i></div>`;
}
const panelHTML = () =>
  `<div class="rtrack rt-arc" id="rtrack"><div class="rhud" id="hud">${hudHTML()}</div>${sceneHTML()}<div class="rfoot">${pxTrack()}</div></div>`;
function runPanel() {
  const h = $('#hud');
  if (h) h.innerHTML = hudHTML();
  const p = $('#spl');
  if (p && run) p.classList.toggle('sh', !!run.shield);
}
// the world: an offset that only moves in short bursts; the crate waits in front of the runner while you answer
const PL = 72,
  GAP = 30,
  STOP = PL + 36 + GAP;
let scRaf = 0;
const scState = () =>
  run && (run.sc = run.sc || { off: 0, cx: null, px: 0, py: 0, f: 'i', coin: true, anim: null });
function scFinish(sc) {
  const a = sc.anim;
  if (!a) return;
  sc.anim = null;
  if (a.D) sc.off = a.off0 + a.D;
  a.step && a.step(1, sc);
  a.done && a.done(sc);
}
function scPlay(a) {
  const sc = scState();
  if (!sc) return;
  scFinish(sc);
  a.off0 = sc.off;
  a.t0 = null;
  sc.anim = a;
  if (RM()) {
    scFinish(sc);
    scDraw();
    return;
  }
  if (!scRaf) scRaf = requestAnimationFrame(scTick);
}
function scTick(now) {
  scRaf = 0;
  const sc = run && run.sc;
  if (!sc || !sc.anim) return;
  const a = sc.anim;
  if (a.t0 == null) a.t0 = now;
  const t = Math.min(1, (now - a.t0) / a.T);
  if (a.D) sc.off = a.off0 + a.D * (a.ease ? a.ease(t) : t);
  a.step && a.step(t, sc);
  if (t >= 1) {
    sc.anim = null;
    a.done && a.done(sc);
  }
  scDraw();
  if (sc.anim) scRaf = requestAnimationFrame(scTick);
}
const q3 = v => Math.round(v / U) * U,
  stride = sc => (Math.floor(sc.off / 21) % 2 ? 'a' : 'b');
function scDraw() {
  const sc = run && run.sc,
    el = $('#scene');
  if (!sc || !el) return;
  el.querySelector('.far').style.backgroundPositionX = -Math.round((sc.off * 0.3) / 2) * 2 + 'px';
  el.querySelector('.gnd').style.backgroundPositionX = -q3(sc.off) + 'px';
  el.querySelector('.spd').style.backgroundPositionX = -Math.round(sc.off * 1.8) + 'px';
  el.classList.toggle('fast', !!(sc.anim && sc.anim.D && run.combo >= 3));
  const ob = $('#sob'),
    cn = $('#scn'),
    pl = $('#spl');
  if (sc.cx == null) {
    ob.hidden = true;
    cn.hidden = true;
  } else {
    const x = q3(sc.cx - sc.off);
    ob.hidden = false;
    ob.style.transform = `translateX(${x}px)`;
    cn.hidden = !sc.coin;
    cn.style.transform = `translateX(${x + 6}px)`;
  }
  pl.dataset.f = sc.f;
  pl.style.transform = `translate(${q3(PL + sc.px)}px,${-q3(sc.py)}px)`;
  pl.classList.toggle('dazed', !!sc.dz);
  pl.classList.toggle('down', !!sc.down);
  pl.classList.toggle('sh', !!run.shield);
}
function scFloat(txt, gem) {
  const fl = $('#sfl'),
    gm = $('#sgm');
  if (!fl) return;
  fl.textContent = txt;
  fl.style.left = PL - 6 + 'px';
  fl.classList.remove('on');
  void fl.offsetWidth;
  fl.classList.add('on');
  if (gm) {
    gm.classList.remove('on');
    if (gem) {
      gm.style.left = PL + 40 + 'px';
      void gm.offsetWidth;
      gm.classList.add('on');
    }
  }
}
function scEnter() {
  const sc = scState();
  if (!sc) return;
  scFinish(sc);
  const el = $('#scene');
  const W = el ? el.clientWidth : 700;
  Object.assign(sc, { px: 0, py: 0, dz: false, down: false, coin: true, f: 'a' });
  sc.cx = sc.off + W + 6;
  scDraw();
  scPlay({
    T: 900,
    D: W + 6 - STOP,
    ease: t => 1 - Math.pow(1 - t, 3),
    step: (t, sc) => {
      sc.f = t < 1 ? stride(sc) : 'i';
    }
  });
}
function scRight(gain, pow, then) {
  const sc = scState();
  if (!sc) return;
  const D = STOP + 48,
    c = Math.min(run.combo, 5);
  let popped = false;
  scPlay({
    T: Math.round(1000 / (1 + 0.12 * c)),
    D,
    ease: t => (t < 0.8 ? (t / 0.8) * 0.9 : 0.9 + 0.1 * (1 - Math.pow(1 - (t - 0.8) / 0.2, 2))),
    step: (t, sc) => {
      const s = Math.min(1, t / 0.6);
      sc.py = s < 1 ? 4 * 54 * s * (1 - s) : 0;
      sc.f = s < 1 ? 'j' : t < 1 ? stride(sc) : 'i';
      if (!popped && t >= 0.3) {
        popped = true;
        sc.coin = false;
        scFloat('+' + gain, pow);
      }
    },
    done: sc => {
      sc.cx = null;
      sc.py = 0;
      sc.f = 'i';
      if (!popped) {
        sc.coin = false;
        scFloat('+' + gain, pow);
      }
      then && then();
    }
  });
}
function scWrong(shield, dead, then) {
  const sc = scState();
  if (!sc) return;
  scPlay({
    T: 220,
    D: GAP - 3,
    step: (t, sc) => {
      sc.f = t < 1 ? stride(sc) : 'h';
    },
    done: () =>
      scPlay({
        T: 420,
        D: 0,
        step: (t, sc) => {
          sc.f = 'h';
          sc.px = -24 * (1 - Math.pow(1 - t, 2));
          sc.py = 14 * Math.sin(Math.PI * t);
        },
        done: sc => {
          sc.py = 0;
          sc.dz = !shield;
          sc.down = !!dead;
          sc.f = dead ? 'h' : shield ? 'i' : 'h';
          then && then();
        }
      })
  });
}
let run = null;
function runGo(s) {
  run = { s, lives: 3, score: 0, combo: 0, pow: [], shield: false, over: false, hist: [] };
  inProg = 'run';
  look('run-arc');
  runNext();
}
function runNext() {
  const st = $('#stage'),
    s = run.s;
  topUp(s);
  run.pow = run.pow.filter(Boolean);
  const more = s.i < s.n && !run.over;
  look('run-arc');
  if (!more || run.lives <= 0) return runEnd();
  const base = s.q[s.i],
    c = ask(base, s.dirs && s.dirs[s.i]);
  st.innerHTML =
    progHTML(s, s.replay ? RPLAB : setLabel(s)) +
    panelHTML() +
    head(c) +
    `<div class="btns" id="pw">${run.pow.map((p, i) => `<button data-p="${i}">${{ hint: 'Hint: remove 2', shield: 'Second chance', skip: 'Skip' }[p]}</button>`).join('')}</div>`;
  scEnter();
  options(c, ok => {
    let gain = 0,
      shieldUsed = false,
      gotPow = false;
    if (ok) {
      run.combo++;
      gain = 10 * Math.min(run.combo, 5);
      run.score += gain;
      if (!s.replay && run.combo % 4 === 0) {
        const p = ['hint', 'shield', 'skip'][Math.floor(Math.random() * 3)];
        run.pow.push(p);
        gotPow = true;
        toast('Power-up: ' + { hint: 'hint', shield: 'second chance', skip: 'skip' }[p]);
      }
    } else {
      run.combo = 0;
      if (s.replay) {
      } else if (run.shield) {
        run.shield = false;
        shieldUsed = true;
      } else run.lives = Math.max(0, run.lives - 1);
    }
    run.hist[s.i] = ok ? 1 : 0;
    if (s.replay) {
      beep(ok);
      s.rr.push({ c: base, ok });
    } else record(s.q[s.i], ok);
    scored(s, ok);
    runPanel();
    fbHold(); // the result and Next show once the runner has landed
    // phones: a short extra pause after the runner lands, so Next doesn't pop up over him
    const rel = () => setTimeout(fbRelease, PHONE.matches ? 450 : 0);
    if (ok) scRight(gain, gotPow, rel);
    else scWrong(shieldUsed, run.lives <= 0, rel);
    {
      const px = $('#rtrack .pxt');
      if (px) px.outerHTML = pxTrack();
    }
    fill(
      res(
        ok ? 'good' : 'bad',
        ok
          ? `Correct · +${gain} pts${s.replay ? ' (practice)' : ''}`
          : `Not quite · ${s.replay ? 'practice, no life lost' : shieldUsed ? 'second chance used' : run.lives <= 0 ? 'out of lives' : '−1 life'}`,
        ok ? exp2(c) : theAns(c),
        s.replay ? 'Replay' : ''
      ),
      rlBtn(base) + B('nx', !s.replay && run.lives <= 0 ? 'Game over' : 'Next', 1)
    );
    rlBind(s, base, c.dir);
    $('#nx').onclick = () => {
      s.i++;
      runNext();
    };
  });
  $('#pw').onclick = e => {
    const b = e.target.closest('button[data-p]');
    if (!b || b.disabled) return;
    const i = b.dataset.p;
    const o = st.querySelector('.opts');
    if (o && o.dataset.done) return;
    const p = run.pow[+i];
    run.pow[+i] = null;
    if (p === 'skip') {
      run.hist[s.i] = 2;
      s.i++;
      runNext();
      return;
    }
    if (p === 'shield') {
      run.shield = true;
      runPanel();
      b.disabled = true;
      return;
    }
    if (p === 'hint') {
      const wrong = [...st.querySelectorAll('.opts button')].filter(
        x => x.dataset.a !== mcA(c) && !x.disabled
      );
      wrong.slice(0, Math.min(2, wrong.length - 1)).forEach(ruleOut);
      b.disabled = true;
    }
  };
  actRow();
  fbSlot(
    res('bad', 'Not quite · second chance used', theAns(c), s.replay ? 'Replay' : ''),
    '',
    RLGHOST + B('x', 'Next', 1)
  );
}
function runEnd() {
  if (run && run.s && run.s.replay) return rlEnd(run.s);
  inProg = null;
  stageEl.style.minHeight = '';
  const s = run.s,
    st = $('#stage'),
    bonus = perkOn('adj') ? 1 : 0,
    earned = Math.floor(run.score / 50) + bonus;
  S.chips += earned;
  look('run-arc');
  const H = runHS();
  let rec = false,
    hsi = -1; // every run counts, whatever packs it used
  if (run.score > H.best) {
    S.bests.all = run.score;
    rec = true;
    toast('New best run!');
  }
  if (run.score > 0) {
    const L = H.list.slice(),
      d = new Date(),
      e = { p: run.score, d: d.getDate() + ' ' + d.toLocaleString(LOC(), { month: 'short' }) };
    L.push(e);
    L.sort((a, b) => b.p - a.p);
    S.hs.all = L.slice(0, 5);
    hsi = S.hs.all.indexOf(e);
  }
  paint();
  save();
  const done = !s.endless && s.i >= s.n;
  const stats = `<dl class="rstats"><div><dt>Points</dt><dd>${run.score}</dd></div><div><dt>Right</dt><dd>${s.right} of ${s.ans}${s.ans ? ` · ${pct(s)}%` : ''}</dd></div><div><dt>Chips earned</dt><dd>+${earned}${bonus ? ' (incl. bonus)' : ''}</dd></div><div><dt>Best</dt><dd>${S.bests.all || 0}</dd></div></dl>`;
  const best = rec ? '<p class="rnote"><b>New record!</b></p>' : '';
  const L = S.hs.all || [],
    p5 = n => String(n).padStart(5, '0');
  st.innerHTML =
    `<div class="rend rend-arc${done ? '' : ' over'}"><div class="rsp" aria-hidden="true">${done ? pxSvg(SPR.j, '', 4) + pxSvg(SPR.coin, '', 3) : pxSvg(SPR.h, '', 4) + pxSvg(SPR.crate, '', 3)}</div><div class="reh"><h3>${done ? 'Stage clear' : 'Game over'}</h3><span>${setLabel(s)}</span></div><div class="rbig"><b>${p5(run.score)}</b><span>${hsi === 0 && run.score > 0 ? 'New high score!' : 'Final score'}</span></div>` +
    (s.endless ? `<p class="rnote">You lasted ${pl(s.ans, 'question')}.</p>` : '') +
    `<h4>High scores</h4><ol class="hst">${L.map((e, i) => `<li class="${i === hsi ? 'me' : ''}"><span>${i + 1}</span><b>${p5(e.p)}</b><em>${i === hsi ? 'You, just now' : esc(e.d)}</em></li>`).join('') || '<li class="none">No scores yet</li>'}</ol>` +
    stats +
    best +
    `</div>` +
    rlListHTML() +
    endBtns(s, rlOffer());
  bindEnd(s);
  rlBindGo();
}
const GO = { cards: cardsGo, bet: betGo, run: runGo };

// phones: tapping the little scene moves on, like Next (the button stays too)
document.addEventListener('click', e => {
  if (mode !== 'run' || !PHONE.matches || !e.target.closest('#rtrack') || e.target.closest('button')) return;
  const nx = $('#nx');
  if (nx && !stageEl.classList.contains('fbwait')) nx.click();
});
