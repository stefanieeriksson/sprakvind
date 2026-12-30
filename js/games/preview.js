// games/preview.js: Preview (Test mode): check the Market's words, pictures and sentences in one list, mark what is wrong
// (Change / Redo, with a note) and export the marked ones as a JSON file for Claude or Gemini.
//
// Her rules (15 Dec 2026): pick one market and one language at the top; switches for Basic, Chatty, Decoy and the
// templates (the sentences the game builds itself). One foldable row per word (its picture and name); open, it lists
// every order with that word, each with its level pill. Far right: Change and Redo, for the word and for each sentence;
// a Note column that can be hidden (the notes stay). The bar at the bottom exports only what is marked, filtered out
// or not. Everything is kept for the session (sessionStorage: a reload keeps it, closing the tab or app clears it).
// Looking at a language here never changes the language being played: the files are read directly (pvPack).
//
// Services: the pharmacy by remedy, the fix-it service by tool, thing and room (a job shows under all three, with one
// shared mark), the restaurant by dish and change (its phrases; whole orders are built by the game), the booking desk
// by venue, the ticket office by country.
// "New pictures" (in the market list): the pictures redrawn after her review of 15 Dec 2026, three versions side by side:
// the old one, the new one (in the game) and a richer one. The old and the richer ones are in data/preview-art.json
// (loaded when it is opened; a "fix:" key is a FIX_ART drawing), the new one is the game's own drawing.
// The file: format "sprakvind-review/1"; what to do with it: docs/gemini-tasks.md, "Preview feedback".

const PVKEY = 'sprakvind-preview';
const PVLV = [
  ['basic', 'Basic'],
  ['chatty', 'Chatty'],
  ['decoy', 'Decoy']
];
// the session's state. m: the marks, by key: {c: change, r: redo, n: note, rec: what the export says about it}
const PV = Object.assign(
  {
    lang: '',
    shop: 'cafe',
    basic: true,
    chatty: true,
    decoy: true,
    tpl: true,
    notes: !PHONE.matches, // phones start without it (a line of its own there)
    open: {},
    m: {}
  },
  (() => {
    try {
      return JSON.parse(sessionStorage.getItem(PVKEY)) || {};
    } catch (e) {
      return {};
    }
  })()
);
let pvList = [], // what is on the page, by its data-k number: {key, rec}
  pvSure = false; // "Clear marks" was pressed once
function pvSave() {
  try {
    sessionStorage.setItem(PVKEY, JSON.stringify(PV));
  } catch (e) {}
}
const pvLangs = () => Object.keys(BUILTIN);
const pvShops = p => {
  const ss = (p.shops || []).filter(s => s && s.id && s.id !== 'mix'),
    serv = s => s.cat === 'service' || ['book', 'ticket'].includes(s.kind);
  return ss.filter(s => !serv(s)).concat(ss.filter(serv));
};
// every word of a language file, with where it is: {w, en, e, o (pack), i (position), raw}
const PVCARDS = new WeakMap();
function pvCards(p) {
  if (!PVCARDS.has(p))
    PVCARDS.set(
      p,
      p.groups.flatMap(g =>
        (p.words[g.id] || []).map((raw, i) => ({
          es: raw.w,
          en: raw.en,
          e: raw.e || '',
          o: String(g.id),
          t: raw.t || g.t,
          i,
          raw
        }))
      )
    );
  return PVCARDS.get(p);
}
const pvSvg = a => `<svg viewBox="0 0 64 64" aria-hidden="true">${a}</svg>`;

// ---------- what a market holds: [{title, rows: [{id, pic, w, en, rec, ents: [{key, lv, t, en, info, rec}]}]}] ----------
function pvData(L, shopId) {
  const p = packOf(L),
    sh = pvShops(p).find(s => s.id === shopId) || pvShops(p)[0],
    cards = pvCards(p),
    noun = w => cards.find(c => c.t === 'n' && c.es === w) || cards.find(c => c.es === w),
    LF = `languages/${L}/language.json`,
    base = { language: L, market: sh.id };
  const goodsPicture = c => {
    const k = goodsKey(c, L);
    return k
      ? { html: pvSvg(GOODS_ART[k]), rec: { drawing: k, in: 'GOODS_ART (js/games/market-art*.js)' } }
      : { html: esc(c.e || ''), rec: { emoji: c.e || '' } };
  };
  // a row for a word; c: its card (or null for a venue), pic: {html, rec}
  const row = (w, en, c, pic, path) => ({
    id: w,
    w,
    en,
    pic: pic.html,
    key: `${L}|w|${sh.id}|${w}`,
    rec: Object.assign({ kind: 'word' }, base, {
      word: w,
      translation: en,
      file: c ? `languages/${L}/packs/${c.o}.json` : LF,
      at: c ? `words[${c.i}]` : path,
      picture: pic.rec
    }),
    ents: []
  });
  const ent = (lv, t, en, info, at) => ({
    key: `${L}|o|${sh.id}|${t}`,
    lv,
    t,
    en,
    info,
    rec: Object.assign({ kind: 'sentence' }, base, {
      level: lv,
      text: t,
      translation: en,
      serve: info,
      file: LF,
      at
    })
  });
  const orders = (sh.orders || []).map((o, i) => [o, `shops[id=${sh.id}].orders[${i}]`]);
  const col = k => ((p.colours || []).find(c => c.k === k) || {}).w || k;
  // what the game expects for an order, so the sentence can be checked against it
  const items = o =>
    (o.items || [])
      .map(
        it =>
          `${+it.q || 1} × ${it.w}${it.col ? `, ${col(it.col)}` : ''}${it.size ? `, ${(p.sizes || {})[it.size] || it.size}` : ''}${(it.alt || []).length ? ` (or ${it.alt.join(', ')})` : ''}`
      )
      .join(' + ');
  const groups = [];

  if (sh.resto) {
    const pic = (k, e, dot) => {
      const n = RESTO_ART[k] || k,
        a = GOODS_ART[n];
      return dot
        ? { html: `<i class="rdot" style="--d:${esc(dot)}"></i>`, rec: { dot } }
        : a
          ? { html: pvSvg(a), rec: { drawing: n, in: 'GOODS_ART (js/games/market-art*.js)' } }
          : { html: esc(e || ''), rec: { emoji: e || '' } };
    };
    [
      ['main', 'Mains'],
      ['side', 'Sides'],
      ['dessert', 'Desserts'],
      ['drink', 'Drinks']
    ].forEach(([k, title]) =>
      groups.push({
        title,
        rows: (sh.resto.menu[k] || []).map((d, i) => {
          const c = noun(d.w),
            r = row(d.w, c ? c.en : d.g, c, pic(d.k, c && c.e)),
            at = `shops[id=resto].resto.menu.${k}[${i}]`;
          r.ents.push(ent('basic', d.o, d.g, '', at + '.o / .g'));
          return r;
        })
      })
    );
    groups.push({
      title: 'Changes',
      rows: (sh.resto.mods || []).map((m, i) => {
        const c = noun(m.w),
          r = row(m.w, c ? c.en : '', c, pic(m.k, m.e, m.dot)),
          at = `shops[id=resto].resto.mods[${i}]`;
        for (const t of ['no', 'ex', 'sd'])
          if (m[t]) r.ents.push(ent('basic', m[t], m['g' + t], '', `${at}.${t} / .g${t}`));
        return r;
      })
    });
  } else if (sh.kind === 'book') {
    const day = Object.fromEntries(FDAYS);
    const rows = Object.entries(sh.venues || {}).map(([v, w]) => {
      const V = VENUES[v] || [v, '', ''],
        r = row(
          w,
          V[0],
          null,
          { html: esc(V[2]), rec: { emoji: V[2], in: 'VENUES (js/games/market-services.js)' } },
          `shops[id=${sh.id}].venues.${v}`
        );
      for (const [o, at] of orders)
        if (o.f.venue === v) {
          const f = o.f,
            time = `${f.h}:${String(f.m).padStart(2, '0')}${f.ampm ? ' ' + f.ampm : ''}`;
          r.ents.push(
            ent(
              'basic',
              o.t,
              o.en,
              [day[f.day], time, f.ppl && pl(f.ppl, 'guest')].filter(Boolean).join(' · '),
              at
            )
          );
        }
      return r;
    });
    groups.push({ title: '', rows });
  } else if (sh.kind === 'ticket') {
    const day = Object.fromEntries(FDAYS),
      XT = Object.fromEntries(TXTRA.concat(TMEAL)),
      all = orders.concat((sh.more || []).map((o, i) => [o, `shops[id=${sh.id}].more[${i}]`]));
    const rows = (sh.countries || [])
      .filter(x => FLAGS[x.v] && x.v !== p.meta.home)
      .map(x => {
        const c = noun(x.w),
          r = row(x.w, c ? c.en : CNAMES[x.v], c, {
            html: flagSvg(x.v),
            rec: { drawing: x.v, in: 'FLAGS (js/ui/flags.js)' }
          });
        for (const [o, at] of all)
          if (o.f.dest === x.v) {
            const f = o.f,
              info = [
                f.mode,
                f.trip && (f.trip === 'ret' ? 'return' : 'one-way'),
                day[f.day],
                f.tod,
                f.n && pl(f.n, 'ticket')
              ]
                .concat(
                  (f.x || []).map(k => XT[k] || k),
                  f.meal ? XT[f.meal] || f.meal : []
                )
                .filter(Boolean)
                .join(' · ');
            r.ents.push(ent('basic', o.t, o.en, info, at));
            if (o.hard && o.hard.t) r.ents.push(ent(hardLv(o.hard), o.hard.t, o.hard.en, info, at + '.hard'));
          }
        return r;
      });
    groups.push({ title: '', rows });
  } else if (sh.fix) {
    const fe = sh.fix.e || {},
      pic = w => {
        const v = fe[w] || (noun(w) || {}).e || '';
        return {
          html: fixPic(v),
          rec:
            v[0] === '@' ? { drawing: v.slice(1), in: 'FIX_ART (js/games/market-fix-art.js)' } : { emoji: v }
        };
      },
      info = o => [items(o), o.thing, o.room].filter(Boolean).join(' · ');
    [
      ['Tools', sh.shelf || [], (o, w) => (o.items || []).some(it => it.w === w)],
      ['Things', sh.fix.things || [], (o, w) => o.thing === w],
      ['Rooms', sh.fix.rooms || [], (o, w) => o.room === w]
    ].forEach(([title, ws, has]) =>
      groups.push({
        title,
        rows: ws.map(w => {
          const c = noun(w),
            r = row(w, c ? c.en : '', c, pic(w));
          for (const [o, at] of orders) if (has(o, w)) r.ents.push(ent(ordLv(o), o.t, o.en, info(o), at));
          return r;
        })
      })
    );
  } else {
    // the goods shops and the pharmacy: the same things as on the shelf (shopItems in games/market.js)
    const packs = Array.isArray(sh.groups) && sh.groups.length > 1 ? sh.groups.map(String) : [sh.id],
      cs = sh.shelf
        ? uniq(sh.shelf.map(noun).filter(Boolean))
        : cards.filter(c => c.t === 'n' && c.raw.sell && c.e && !c.raw.plOnly && packs.includes(c.o));
    cs.sort((a, b) => shelfRank(sh.id, a) - shelfRank(sh.id, b) || byEmo(a, b));
    const rows = cs.map(c => {
      const r = row(c.es, c.en, c, goodsPicture(c));
      for (const [o, at] of orders)
        if ((o.items || []).some(it => it.w === c.es)) r.ents.push(ent(ordLv(o), o.t, o.en, items(o), at));
      return r;
    });
    groups.push({ title: '', rows });
  }
  for (const g of groups)
    for (const r of g.rows)
      r.ents.sort((a, b) => PVLV.findIndex(x => x[0] === a.lv) - PVLV.findIndex(x => x[0] === b.lv));
  return { p, sh, groups, tpls: pvTemplates(L, p, sh) };
}
// the sentences the game builds itself: the goods shops' frames and extra lines (shared by all of them), the
// restaurant's openings, the fix-it service's "when" questions. The blanks: "___" on the page, as written in the file.
function pvTemplates(L, p, sh) {
  const out = [],
    add = (lv, t, en, file, at, shop) =>
      out.push({
        key: `${L}|t|${shop || ''}|${t}`,
        lv,
        t: t.replace('{A}', 'los/las').replace(/\{[xX]\}/g, '___'),
        en: en.replace(/\{[xX]\}/g, '___'),
        info: '',
        rec: {
          kind: 'template',
          language: L,
          market: shop || 'every goods shop',
          level: lv,
          text: t,
          translation: en,
          file,
          at
        }
      });
  if (goodsShop(Object.assign({ kind: 'items' }, sh))) {
    const H = 'js/games/market-harder.js';
    (GEN_FRAMES[L] || []).forEach((f, i) =>
      add('basic', f[0], f[1], 'js/games/market-orders.js', `GEN_FRAMES.${L}[${i}]`)
    );
    (HARD_TALK[L] || []).forEach((f, i) => add('chatty', f[0], f[1], H, `HARD_TALK.${L}[${i}]`));
    (HARD_DECOY[L] || []).forEach((f, i) => add('decoy', f[0], f[1], H, `HARD_DECOY.${L}[${i}]`));
  } else if (sh.resto) {
    const y = sh.resto.say || {},
      at = 'shops[id=resto].resto.say';
    (y.open || []).forEach((o, i) =>
      add(
        'basic',
        `${o[0]}{x}${o[1]}`,
        `${o[2]}{x}${o[3]}`,
        `languages/${L}/language.json`,
        `${at}.open[${i}]`,
        'resto'
      )
    );
  } else if (sh.fix)
    (sh.fix.when || []).forEach((w, i) =>
      add('basic', w.t, w.en, `languages/${L}/language.json`, `shops[id=fix].fix.when[${i}]`, 'fix')
    );
  return out;
}

// ---------- New pictures: {old: {key: svg}, rich: {key: svg}}, loaded once ----------
const PVPICS = '*pics';
let pvArt = null;
async function pvArtLoad() {
  const r = await fetch(new URL('data/preview-art.json', document.baseURI));
  if (!r.ok) throw new Error('preview-art ' + r.status);
  pvArt = await r.json();
}
// one row per redrawn picture, with its word in the language looked at (or the drawing's own name)
function pvPicRows(L) {
  const rows = pvShops(packOf(L)).flatMap(s => pvData(L, s.id).groups.flatMap(g => g.rows));
  return Object.keys(pvArt.old).map(k => {
    const fix = k.startsWith('fix:'),
      n = fix ? k.slice(4) : k,
      at = (fix ? 'FIX_ART' : 'GOODS_ART') + ' (',
      r = rows.find(x => x.rec.picture.drawing === n && x.rec.picture.in.startsWith(at));
    return {
      w: r ? r.w : '',
      en: r ? r.en : n,
      key: `pic|${k}`,
      pics: [
        ['Old', pvArt.old[k]],
        ['New, in the game', (fix ? FIX_ART : GOODS_ART)[n]],
        ['Richer', pvArt.rich[k]]
      ],
      rec: {
        kind: 'picture',
        language: L,
        market: r ? r.rec.market : '',
        word: r ? r.w : '',
        translation: r ? r.en : '',
        drawing: n,
        file: fix ? 'js/games/market-fix-art.js' : 'js/games/market-art*.js',
        at: `${fix ? 'FIX_ART' : 'GOODS_ART'}['${n}']; the old and the richer one: data/preview-art.json`
      }
    };
  });
}
const pvPicRow = (r, L, TL) =>
  `<section class="pvw pvpic"><div class="pvr"><div class="pvp3"><span class="pvn">${r.w ? `<b lang="${L}">${esc(r.w)}</b>` : ''}<small lang="${TL}">${esc(r.en)}</small></span>${r.pics
    .map(([n, a]) => `<figure>${pvSvg(a)}<figcaption>${n}</figcaption></figure>`)
    .join('')}</div>${pvChecks(r, r.w || r.en)}</div></section>`;

// ---------- the page ----------
const pvMark = k => PV.m[k] || {};
const pvOn = k => !!(pvMark(k).c || pvMark(k).r);
const pvShow = e => !!PV[e.lv];
function pvChecks(x, what) {
  const k = pvList.push(x) - 1,
    m = pvMark(x.key),
    box = (f, lab) =>
      `<label class="pvck"><input type="checkbox" data-k="${k}" data-f="${f}"${m[f] ? ' checked' : ''} aria-label="${lab}: ${esc(what)}"></label>`;
  return `<input type="text" class="pvnote" data-k="${k}" value="${esc(m.n || '')}" placeholder="Note" aria-label="Note: ${esc(what)}" maxlength="600" autocomplete="off">${box('c', 'Change')}${box('r', 'Redo')}`;
}
function pvEnts(es, L, TL) {
  return es
    .map(
      e =>
        `<li class="pvs"><div class="pvtx"><span class="pvpill ${e.lv}">${PVLV.find(x => x[0] === e.lv)[1]}</span><div><p class="pvt" lang="${L}">${esc(e.t)}</p><p class="pven" lang="${TL}">${esc(e.en)}</p>${e.info ? `<p class="pvin" lang="${L}">${esc(e.info)}</p>` : ''}</div></div>${pvChecks(e, e.t)}</li>`
    )
    .join('');
}
function pvRow(r, L, TL, oid, tpl) {
  const es = r.ents.filter(pvShow),
    open = !!PV.open[oid],
    counts = PVLV.map(([k, n]) => [k, n, es.filter(e => e.lv === k).length]).filter(x => x[2]);
  return (
    `<section class="pvw${open ? ' open' : ''}${tpl ? ' pvtpl' : ''}" data-o="${esc(oid)}"><div class="pvr"><button type="button" class="pvb" aria-expanded="${open}"><span class="pvic" aria-hidden="true">${r.pic}</span>` +
    `<span class="pvn">${tpl ? `<b>${r.w}</b><small>${r.en}</small>` : `<b lang="${L}">${esc(r.w)}</b><small lang="${TL}">${esc(r.en)}</small>`}</span>` +
    `<span class="pvcn">${counts.map(([k, n, c]) => `<i class="pvpill ${k}" title="${n}">${c}</i>`).join('') || '<i class="pvno">No sentences</i>'}</span><span class="pvmk" hidden></span><span class="chev" aria-hidden="true"></span></button>${tpl ? '' : pvChecks(r, r.w)}</div>` +
    (open
      ? `<ul class="pvl">${es.length ? pvEnts(es, L, TL) : '<li class="pvnone">No sentences here with these filters.</li>'}</ul>`
      : '') +
    `</section>`
  );
}
function pvDraw() {
  if (mode !== 'pvw') return;
  const L = PV.lang;
  if (!langReady(L)) {
    stageEl.innerHTML = '<p class="pvwait" role="status">Loading the language…</p>';
    ensureLang(L).then(pvDraw, () => {
      toast('The language could not be loaded');
      if (L !== S.lang) {
        PV.lang = S.lang;
        pvDraw();
      }
    });
    return;
  }
  const pics = PV.shop === PVPICS;
  if (pics && !pvArt) {
    stageEl.innerHTML = '<p class="pvwait" role="status">Loading the pictures…</p>';
    pvArtLoad().then(pvDraw, () => {
      toast('The pictures could not be loaded');
      PV.shop = 'cafe';
      pvDraw();
    });
    return;
  }
  const D = pics ? { p: packOf(L), sh: { id: PVPICS }, groups: [], tpls: [] } : pvData(L, PV.shop),
    TL = D.p.meta.base === 'sv' ? 'sv' : 'en',
    tog = (k, n, cls) =>
      `<button type="button" class="pvtg ${cls || k}" data-tg="${k}" aria-pressed="${!!PV[k]}">${n}</button>`;
  PV.shop = D.sh.id;
  pvList = [];
  const oid = (g, r) => `${L}|${D.sh.id}|${g.title}|${r.id}`;
  const tplRow = D.tpls.length
    ? pvRow(
        {
          w: 'Templates',
          en: 'Sentences the game builds itself',
          pic: '<svg viewBox="0 0 64 64"><path d="M10 12h44a6 6 0 0 1 6 6v22a6 6 0 0 1-6 6H30L18 56V46h-8a6 6 0 0 1-6-6V18a6 6 0 0 1 6-6z" fill="#fff" stroke="#4a3b35" stroke-width="2.4" stroke-linejoin="round"/><path d="M14 24h14M14 34h24" stroke="#4a3b35" stroke-width="3" stroke-linecap="round"/><rect x="33" y="19" width="17" height="10" rx="3" fill="#ffd34d" stroke="#4a3b35" stroke-width="2"/></svg>',
          ents: D.tpls
        },
        L,
        TL,
        `${L}|${D.sh.id}|templates`,
        true
      )
    : '';
  stageEl.innerHTML =
    `<div class="pvpg${PV.notes ? '' : ' nonote'}"><div class="pvh"><h3>Preview</h3><label class="pvlg"><span>Language</span><select id="pvlang">${pvLangs()
      .map(
        k =>
          `<option value="${esc(k)}"${k === L ? ' selected' : ''}>${esc(langName(k))}${BUILTIN[k].meta.base === 'sv' ? ' (för svenskar)' : ''}</option>`
      )
      .join('')}</select></label></div>` +
    `<div class="pvms" role="group" aria-label="Market">${pvShops(D.p)
      .map(
        s =>
          `<button type="button" class="pvm" data-shop="${esc(s.id)}" aria-pressed="${s.id === D.sh.id}" lang="${TL}">${esc(s.en || s.name)}</button>`
      )
      .join(
        ''
      )}<button type="button" class="pvm" data-shop="${PVPICS}" aria-pressed="${pics}">New pictures</button></div>` +
    `<div class="pvtgs" role="group" aria-label="Show">${PVLV.map(([k, n]) => tog(k, n)).join('')}${tog('tpl', 'Templates')}${tog('notes', 'Note column')}</div>` +
    `<div class="pvcols"><span></span><span class="pvcnote">Note</span><span>Change</span><span>Redo</span></div>` +
    `<div class="pvlist">${
      pics
        ? pvPicRows(L)
            .map(r => pvPicRow(r, L, TL))
            .join('')
        : ''
    }${PV.tpl ? tplRow : ''}${D.groups
      .map(g => (g.title ? `<h4>${g.title}</h4>` : '') + g.rows.map(r => pvRow(r, L, TL, oid(g, r))).join(''))
      .join('')}</div>` +
    `<div class="gofoot pvgo"><div class="pinfo"><b id="pvsum"></b><span id="pvsub"></span></div><button type="button" id="pvclr">Clear marks</button><button type="button" class="pri" id="pvexp">Export</button></div></div>`;
  Object.assign(stageEl.firstElementChild, { onclick: pvClick, onchange: pvChange, oninput: pvInput });
  // the marks inside a folded row still show on it: each row's keys, whatever the filters
  pvKeys = new Map(D.groups.flatMap(g => g.rows.map(r => [oid(g, r), r.ents.map(e => e.key)])));
  pvKeys.set(
    `${L}|${D.sh.id}|templates`,
    D.tpls.map(e => e.key)
  );
  pvSync();
}
let pvKeys = new Map();
// after a mark: the same thing elsewhere on the page, the rows' "marked" badges and the bar
function pvSync() {
  pvSure = false;
  stageEl.querySelectorAll('input[data-k]').forEach(i => {
    const m = pvMark(pvList[+i.dataset.k].key);
    if (i.type === 'checkbox') i.checked = !!m[i.dataset.f];
    else if (i !== document.activeElement && i.value !== (m.n || '')) i.value = m.n || '';
  });
  stageEl.querySelectorAll('.pvw').forEach(s => {
    const n = (pvKeys.get(s.dataset.o) || []).filter(pvOn).length,
      b = s.querySelector('.pvmk');
    if (!b) return; // New pictures: nothing folded
    b.hidden = !n;
    b.textContent = n ? n + ' marked' : '';
  });
  const on = Object.values(PV.m).filter(m => m.c || m.r),
    words = on.filter(m => ['word', 'picture'].includes(m.rec.kind)).length,
    ls = [...new Set(on.map(m => m.rec.language))];
  $('#pvsum').textContent = on.length
    ? `${pl(words, 'word')} and ${pl(on.length - words, 'sentence')} marked`
    : 'Nothing marked yet';
  $('#pvsub').textContent = on.length
    ? `In ${ls.map(langName).join(', ')}. Filtered-out ones are exported too.`
    : 'Tick Change or Redo on a word or a sentence.';
  $('#pvexp').disabled = $('#pvclr').disabled = !on.length;
  $('#pvclr').textContent = 'Clear marks';
}
function pvSet(x, f, v) {
  const m = Object.assign({}, PV.m[x.key], { [f]: v, rec: x.rec });
  // a note on something unmarked marks it as Change, or the note would never be exported
  if (f === 'n' && v.trim() && !m.c && !m.r) m.c = true;
  if (m.c || m.r || (m.n || '').trim()) PV.m[x.key] = m;
  else delete PV.m[x.key];
  pvSave();
  pvSync();
}
// the file: only what is marked, sorted by language, market and kind
function pvExport() {
  const items = Object.values(PV.m)
      .filter(m => m.c || m.r)
      .map(m => {
        const { kind, language, market, ...rest } = m.rec,
          o = { kind, language, market, change: !!m.c, redo: !!m.r, note: (m.n || '').trim(), ...rest };
        if (!o.note) delete o.note;
        if (!o.serve) delete o.serve;
        return o;
      })
      .sort((a, b) =>
        [a.language, a.market, a.kind].join('|').localeCompare([b.language, b.market, b.kind].join('|'))
      ),
    d = new Date(),
    two = n => String(n).padStart(2, '0');
  const out = {
    format: 'sprakvind-review/1',
    made: d.toISOString(),
    howTo:
      'change: keep it, but fix what the note says (without a note: find what is wrong). redo: replace it with a new one. A word covers its picture, the word and its translation. Find each one by its text in "file"; "at" is its place when this was made. Files under languages/ can be changed by Gemini or Claude, pictures and templates (js/) only by Claude. Never reorder or remove words. More: docs/gemini-tasks.md, "Preview feedback".',
    items
  };
  dlFile(
    `sprakvind-review-${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}-${two(d.getHours())}${two(d.getMinutes())}.json`,
    JSON.stringify(out, null, 1)
  );
}
function pvOpen() {
  inProg = null;
  look('preview');
  if (!PV.lang || !BUILTIN[PV.lang]) PV.lang = BUILTIN[S.lang] ? S.lang : LANG0();
  pvDraw();
}
// the page's taps, ticks and typing
function pvClick(e) {
  const b = e.target.closest('button');
  if (!b) return;
  const again = sel => {
    pvSave();
    pvDraw();
    const n = stageEl.querySelector(sel);
    if (n) n.focus({ preventScroll: true });
  };
  if (b.dataset.shop) {
    PV.shop = b.dataset.shop;
    const bar = b.parentNode.scrollLeft;
    again(`[data-shop="${PV.shop}"]`);
    const ms = stageEl.querySelector('.pvms'); // not there while the pictures load
    if (ms) ms.scrollLeft = bar;
  } else if (b.dataset.tg) {
    PV[b.dataset.tg] = !PV[b.dataset.tg];
    again(`[data-tg="${b.dataset.tg}"]`);
  } else if (b.classList.contains('pvb')) {
    const o = b.closest('.pvw').dataset.o;
    if (PV.open[o]) delete PV.open[o];
    else PV.open[o] = 1;
    again(`.pvw[data-o="${CSS.escape(o)}"] .pvb`);
  } else if (b.id === 'pvexp') pvExport();
  else if (b.id === 'pvclr') {
    if (!pvSure) {
      pvSure = true;
      b.textContent = 'Clear them all?';
      return;
    }
    PV.m = {};
    pvSave();
    pvSync();
  }
}
function pvChange(e) {
  const t = e.target;
  if (t.id === 'pvlang') {
    PV.lang = t.value;
    pvSave();
    pvDraw();
    const n = $('#pvlang');
    if (n) n.focus();
  } else if (t.type === 'checkbox' && t.dataset.k) pvSet(pvList[+t.dataset.k], t.dataset.f, t.checked);
}
function pvInput(e) {
  if (e.target.classList.contains('pvnote')) pvSet(pvList[+e.target.dataset.k], 'n', e.target.value);
}

// ---------- this activity in the list of activities (core/games.js): Test mode only, no set-up screen ----------
game('pvw', {
  tab: 100,
  test: true,
  tag: 'Admin',
  name: 'Preview',
  short: 'Preview',
  // the header tile (20 Dec 2026; docs/tile-art.md): a picture card circled in red pen
  art: '<rect width="64" height="64" fill="#6d5a8c"/><g transform="rotate(-6 32 32)"><rect x="11" y="12" width="42" height="40" rx="4" fill="#fff8ea"/><rect x="15" y="16" width="34" height="23" rx="2" fill="#bfe6ff"/><g transform="translate(31 28) scale(.8) translate(-32 -29)"><path d="M32 19c-2 0-3 2-3 5 0 2-5 4-5 9 0 4 4 6 8 6s8-2 8-6c0-5-5-7-5-9 0-3-1-5-3-5z" fill="#cfd64a"/><path d="M32 19c0-2 1-4 2.5-5" stroke="#5a3d22" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M33 17c2-3 6-3 7-2-1 3-5 3-7 2z" fill="#7cc47a"/></g><path d="M16 44h24M16 48.5h16" stroke="#c7b8a0" stroke-width="2.2" stroke-linecap="round"/><path d="M21 22c4-6 15-7 20-2 4 5 1 13-7 14-8 1-14-3-14-9 0-2 1-4 3-5" fill="none" stroke="#e0473a" stroke-width="2.6" stroke-linecap="round"/></g>',
  icon: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  tip: 'Check the Market’s words, pictures and sentences, and mark what to fix',
  look: 'preview',
  open: () => pvOpen(),
  view: 'preview'
});
