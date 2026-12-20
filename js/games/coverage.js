// games/coverage.js: Coverage (Test mode, laptops): which language content exists, per pack and language, and where it is used.
//
// Her design (18 Dec 2026): constructs (kinds of language content: a word's example sentence, its slot, a shop's orders…)
// can be planned before any game uses them. Their list, what each is used in and a short status are kept by Claude in
// data/coverage.json; everything that can be counted is counted here, live, from the language files (like Preview), so
// it is never out of date. Four tabs:
// - Summary: every construct, one column per language (words: % of all words; the rest: counts).
// - Activities: constructs × activities ("Casino extended": the Casino's questions from the extended field), Live / Test / Preview / Planned (from data/coverage.json); a filter shows all
//   constructs, the word ones or the activity ones (her wish, 18 Dec 2026).
// - Words: one language; a row per pack (its icon, a mark when it has none), a column per word construct, as % (her
//   choice, 18 Dec 2026: the pack's word count stands beside it; the count of words is in the tooltip).
// - Activity content: one language; the Market shop by shop, then the other activities' own files.
// Under Activities: the recipes (data/coverage.json, recipes), one foldable each with its ready prompt, a Copy button and
// links to its doc; the same All / Word / Activity filter picks them (her wish, 18 Dec 2026; tools show under All). Laptops; Japanese is in (filter by language).

const CV = { tab: 'sum', lang: null, kind: 'all' };
const CV_LANGS = ['en', 'sv', 'es', 'de', 'fr', 'ja'];
let cvMeta = null; // data/coverage.json
const cvData = {}; // language code -> {voiced: {pack: {i: [sentences]}}, vord: {shop: [orders]}, first, signs, three, verbs, slots, ld}
const cvLoading = {};
// a goods shop in the raw language file (goodsShop in games/market.js needs the built shops), and its items' words
const cvGoods = sh => (sh.cat ? sh.cat === 'shop' : !!sh.group);
const cvItems = (sh, P) =>
  sh.shelf
    ? sh.shelf.slice()
    : (sh.groups || [sh.group]).flatMap(g => (P.words[g] || []).filter(w => w.sell).map(w => w.w));
const cvTry = p =>
  p.then(
    x => x,
    () => null
  );
async function cvMetaLoad() {
  const r = await fetch(new URL('data/coverage.json', document.baseURI));
  if (!r.ok) throw new Error('coverage.json: ' + r.status);
  cvMeta = await r.json();
}
// everything a language's counts need: the language, then its other files (missing ones stay null)
function cvLoad(L) {
  if (cvData[L]) return Promise.resolve(cvData[L]);
  if (cvLoading[L]) return cvLoading[L];
  return (cvLoading[L] = ensureLang(L).then(async () => {
    const P = packOf(L),
      ld = cvTry(
        fetch(new URL('data/letterdrop/' + L + '.txt', document.baseURI)).then(r => (r.ok ? r.text() : null))
      ),
      shops = (P.shops || []).filter(cvGoods),
      [voiced, vord, first, signs, three, verbs, slots, words] = await Promise.all([
        Promise.all(P.groups.map(g => cvTry(window.palLoadVoiced(L, g.id)))),
        Promise.all(shops.map(sh => cvTry(window.palLoadVoiced(L, 'market-' + sh.id)))),
        cvTry(window.palLoadFirst(L)),
        cvTry(window.palLoadSigns(L)),
        cvTry(window.palLoadThree(L)),
        cvTry(window.palLoadVerbs(L)),
        cvTry(window.palLoadSlots(L)),
        ld
      ]),
      D = { voiced: {}, vord: {}, first, signs, three, verbs, slots, ld: words };
    P.groups.forEach((g, j) => {
      const m = (D.voiced[g.id] = {});
      ((voiced[j] && voiced[j].words) || []).forEach(w => (m[w.i] = (w.s || []).filter(s => !s.drop && s.x)));
    });
    shops.forEach((sh, j) => (D.vord[sh.id] = ((vord[j] && vord[j].orders) || []).filter(o => !o.drop)));
    return (cvData[L] = D);
  }));
}
// a sentence's length in words (punctuation doesn't count)
const cvLen = t =>
  String(t || '')
    .split(/\s+/)
    .filter(x => /[\p{L}\p{N}]/u.test(x)).length;
// the extended field (`extended`; `more` until 18 Dec 2026)
const cvMore = k => w => {
  const m = w.extended || w.more;
  return !!(m && m[k] && String(m[k]).length);
};
// the word constructs' counters: (word, pack, language, data) -> true / false, or null when the word doesn't count
const CV_WORD = {
  icon: w => !!w.e,
  draw: (w, g, L) => (w.sell ? !!goodsKey({ e: w.e, o: g.id }, L) : null),
  x: w => !!(w.x && w.x[0]),
  xa: w => !!(w.xa && w.xa.length),
  q: w => !!(w.q && w.q[0]),
  xs: w => !!w.xs,
  vb: w => !!w.vb,
  grp: (w, g) => (g.overlap || (g.parts && g.parts.length) ? !!w.grp : null),
  voiced: (w, g, L, D, i) => ((D.voiced[g.id] || {})[i] || []).some(s => cvLen(s.x[0]) > 6),
  short: (w, g, L, D, i) => ((D.voiced[g.id] || {})[i] || []).some(s => cvLen(s.x[0]) <= 6),
  df: cvMore('df'),
  gap: cvMore('gap'),
  clue: cvMore('clue'),
  syn: cvMore('syn'),
  near: cvMore('near'),
  opp: cvMore('opp'),
  close: cvMore('close'),
  look: cvMore('look')
};
// one pack's count for a word construct: {n: words with it, d: words it applies to}
function cvPackCount(id, g, L, D) {
  const f = CV_WORD[id],
    ws = packOf(L).words[g.id] || [];
  let n = 0,
    d = 0;
  ws.forEach((w, i) => {
    const r = f(w, g, L, D, i);
    if (r === null) return;
    d++;
    if (r) n++;
  });
  return { n, d };
}
const cvOrdLv = o => o.lv || 'basic';
const cvNorm = s =>
  String(s || '')
    .trim()
    .toLowerCase();
// the activity constructs' counters: (language, data) -> {n, t: a short detail} or null when there is nothing
const CV_ACT = {
  ord: L => {
    const os = (packOf(L).shops || []).filter(cvGoods).flatMap(sh => sh.orders || []);
    return os.length
      ? {
          n: os.length,
          t: ['basic', 'chatty', 'decoy'].map(v => os.filter(o => cvOrdLv(o) === v).length).join(' / ')
        }
      : null;
  },
  gen: L => (GEN_FRAMES[L] ? { n: 'yes' } : null),
  vord: (L, D) => {
    const v = Object.values(D.vord),
      n = v.reduce((a, o) => a + o.length, 0);
    return n ? { n, t: `${v.filter(o => o.length).length} shops` } : null;
  },
  svc: L => {
    const os = (packOf(L).shops || []).filter(sh => sh.cat === 'service').flatMap(sh => sh.orders || []);
    return os.length ? { n: os.length } : null;
  },
  hard: L => {
    const sh = (packOf(L).shops || []).find(s => s.id === 'billetes'),
      n = sh ? (sh.orders || []).filter(o => o.hard).length : 0;
    return n ? { n } : null;
  },
  frq: (L, D) => (D.first && D.first.questions ? { n: D.first.questions.length } : null),
  sgn: (L, D) =>
    D.signs
      ? { n: (D.signs.words || []).length + (D.signs.questions || []).length, t: 'words + questions' }
      : null,
  vrbf: (L, D) =>
    D.verbs
      ? { n: Object.keys(D.verbs.verbs || {}).length, t: `verbs · ${(D.verbs.more || []).length} for Mix` }
      : null,
  three: (L, D) =>
    D.three
      ? { n: (D.three.words || []).length, t: `words · ${(D.three.groups || []).length} groups` }
      : null,
  ld: (L, D) => (D.ld ? { n: D.ld.split('\n').filter(x => x.trim()).length, t: 'words' } : null),
  dlv: L => (packOf(L).delivery ? { n: 'yes' } : null),
  pet: L => {
    const p = packOf(L).pet;
    return p && p.lines ? { n: p.lines.length } : null;
  },
  wit: L => {
    const c = (packOf(L).witness || {}).cases || [];
    return c.length
      ? { n: c.length, t: ['easy', 'medium', 'hard'].map(v => c.filter(x => x.lvl === v).length).join(' / ') }
      : null;
  },
  slots: (L, D) => {
    const k = D.slots && D.slots.kinds;
    return k
      ? {
          n: Object.values(k).reduce((a, v) => a + v.length, 0),
          t: `phrases · ${Object.keys(k).length} kinds`
        }
      : null;
  }
};
// a cell's colour: none, some, most, all
const cvHeat = (n, d) => (!d ? '' : !n ? 'c0' : n >= d ? 'c3' : n / d >= 0.75 ? 'c2' : 'c1');
const cvPct = (n, d) => (d ? Math.round((100 * n) / d) + '%' : '');
const cvLangs = () => CV_LANGS.filter(k => BUILTIN[k]);
const cvWordCons = () => cvMeta.constructs.filter(c => c.kind === 'word');
const cvActCons = () => cvMeta.constructs.filter(c => c.kind === 'activity');

function cvOpen() {
  inProg = null;
  look('coverage');
  if (!CV.lang || !BUILTIN[CV.lang]) CV.lang = BUILTIN[S.lang] ? S.lang : LANG0();
  cvDraw();
}
function cvWait(t) {
  stageEl.innerHTML = `<p class="pvwait" role="status">${t}</p>`;
}
function cvDraw() {
  if (mode !== 'cov') return;
  if (!cvMeta) {
    cvWait('Loading…');
    return void cvMetaLoad().then(cvDraw, () => cvWait('data/coverage.json could not be loaded'));
  }
  const need = CV.tab === 'sum' ? cvLangs() : CV.tab === 'act' ? [] : [CV.lang],
    miss = need.filter(L => !(L in cvData));
  if (miss.length) {
    cvWait(`Loading ${miss.map(L => (BUILTIN[L].meta || {}).name || L).join(', ')}…`);
    return void Promise.all(miss.map(L => cvLoad(L).catch(() => (cvData[L] = null)))).then(cvDraw);
  }
  const tab = (v, n) =>
      `<button type="button" data-cvtab="${v}" aria-pressed="${CV.tab === v}">${n}</button>`,
    one = CV.tab === 'words' || CV.tab === 'cont',
    kinds = `<div class="seg cvseg" role="group" aria-label="Constructs">${[
      ['all', 'All'],
      ['word', 'Word'],
      ['activity', 'Activity']
    ]
      .map(
        ([v, n]) => `<button type="button" data-cvkind="${v}" aria-pressed="${CV.kind === v}">${n}</button>`
      )
      .join('')}</div>`,
    // always in the bar, hidden where it doesn't apply, so nothing moves between tabs (her wish, 18 Dec 2026)
    langs = `<div class="seg cvseg${one ? '' : ' cvoff'}" role="group" aria-label="Language"${one ? '' : ' aria-hidden="true"'}>${cvLangs()
      .map(
        L =>
          `<button type="button" data-cvlang="${L}" aria-pressed="${CV.lang === L}"${one ? '' : ' tabindex="-1"'}>${L}</button>`
      )
      .join('')}</div>`;
  const body =
    CV.tab === 'sum'
      ? cvSummary()
      : CV.tab === 'act'
        ? cvActs()
        : CV.tab === 'words'
          ? cvWords()
          : cvContent();
  stageEl.innerHTML =
    `<div class="cvpg"><div class="pvh cvh"><h3>Coverage</h3><div class="seg cvseg" role="group" aria-label="View">${tab('sum', 'Summary')}${tab('act', 'Activities')}${tab('words', 'Words')}${tab('cont', 'Activity content')}</div>${CV.tab === 'act' ? kinds : langs}</div>` +
    `${body}${CV.tab === 'act' ? cvRecipes() : ''}<p class="cvfoot">Counts come from the language files as they are now; the list of constructs, where they are used and their notes from data/coverage.json (${esc(cvMeta.updated || '')}).</p></div>`;
  stageEl.firstElementChild.onclick = cvClick;
}
function cvClick(e) {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.cvcopy) {
    const r = (cvMeta.recipes || [])[+b.dataset.cvcopy];
    if (r && navigator.clipboard)
      navigator.clipboard.writeText(r.prompt).then(
        () => toast('Copied'),
        () => toast('Could not copy')
      );
    return;
  }
  if (b.dataset.cvtab) CV.tab = b.dataset.cvtab;
  else if (b.dataset.cvlang) CV.lang = b.dataset.cvlang;
  else if (b.dataset.cvkind) CV.kind = b.dataset.cvkind;
  else return;
  cvDraw();
}
// the recipes, folded; the open ones stay open while you switch tabs
const cvOpenR = new Set();
function cvRecipes() {
  const R = (cvMeta.recipes || [])
    .map((r, i) => [r, i])
    .filter(([r]) => CV.kind === 'all' || r.kind === CV.kind);
  if (!R.length) return '';
  setTimeout(() =>
    stageEl
      .querySelectorAll('.cvrec')
      .forEach(d => (d.ontoggle = () => (d.open ? cvOpenR.add(d.dataset.i) : cvOpenR.delete(d.dataset.i))))
  );
  const links = r =>
    (r.links || []).length
      ? `<p class="cvlinks">${r.links.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join(' · ')}</p>`
      : '';
  return `<h4 class="cvsub">Recipes</h4><div class="cvrecs">${R.map(
    ([r, i]) =>
      `<details class="cvrec" data-i="${i}"${cvOpenR.has(String(i)) ? ' open' : ''}><summary><b>${esc(r.n)}</b><span>${esc(r.what || '')}</span></summary>${links(r)}<div class="cvrp"><pre>${esc(r.prompt)}</pre><button type="button" data-cvcopy="${i}">Copy</button></div></details>`
  ).join('')}</div>`;
}
// Summary: every construct, a column per language
function cvSummary() {
  const Ls = cvLangs().filter(L => cvData[L]),
    head = `<tr><th>Construct</th>${Ls.map(L => `<th>${L}</th>`).join('')}<th>Status</th></tr>`,
    row = c => {
      const cells = Ls.map(L => {
        const D = cvData[L];
        if (!c.count) return '<td class="cvna">–</td>';
        if (c.kind === 'word') {
          let n = 0,
            d = 0;
          packOf(L).groups.forEach(g => {
            const r = cvPackCount(c.count, g, L, D);
            n += r.n;
            d += r.d;
          });
          return `<td class="${cvHeat(n, d)}" title="${n} of ${d} words">${cvPct(n, d) || '–'}</td>`;
        }
        const r = CV_ACT[c.count] ? CV_ACT[c.count](L, D) : null;
        return r ? `<td class="c3" title="${esc(r.t || '')}">${r.n}</td>` : '<td class="c0">none</td>';
      }).join('');
      return `<tr><th title="${esc(c.about || '')}">${esc(c.n)}</th>${cells}<td class="cvnote">${esc(c.status || '')}</td></tr>`;
    };
  return (
    `<h4 class="cvsub">Words (% of all words)</h4><div class="cvscroll"><table class="cvt">${head}${cvWordCons().map(row).join('')}</table></div>` +
    `<h4 class="cvsub">Activity content (counts)</h4><div class="cvscroll"><table class="cvt">${head}${cvActCons().map(row).join('')}</table></div>`
  );
}
// Activities: constructs × activities
function cvActs() {
  const A = cvMeta.activities,
    pill = v => (v ? `<span class="cvst ${esc(v.toLowerCase())}">${esc(v)}</span>` : '');
  return `<div class="cvscroll"><table class="cvt cvacts"><tr><th>Construct</th>${A.map(a => `<th class="cvrot"><span>${esc(a.n)}</span></th>`).join('')}</tr>${cvMeta.constructs
    .filter(c => CV.kind === 'all' || c.kind === CV.kind)
    .map(
      c =>
        `<tr><th title="${esc(c.about || '')}">${esc(c.n)}</th>${A.map(a => `<td>${pill((c.where || {})[a.id])}</td>`).join('')}</tr>`
    )
    .join('')}</table></div>`;
}
// Words: a row per pack, a column per word construct
function cvWords() {
  const L = CV.lang,
    D = cvData[L],
    P = packOf(L),
    cons = cvWordCons().filter(c => c.count && CV_WORD[c.count]),
    cell = (n, d) =>
      d
        ? `<td class="${cvHeat(n, d)}" title="${n} of ${d} words">${cvPct(n, d)}</td>`
        : '<td class="cvna">–</td>';
  if (!D) return '<p class="pvwait">This language could not be loaded.</p>';
  return `<div class="cvscroll"><table class="cvt cvwords"><tr><th>Pack</th><th>Words</th>${cons

    .map(c => `<th title="${esc(c.about || '')}">${esc(c.n)}</th>`)
    .join('')}</tr>${P.groups
    .map(g => {
      const ic = g.ic || g.id,
        noIc = !RIC[ic];
      return `<tr><th><span class="mic" style="--h:${g.hue || 0}">${rico(ic)}</span>${noIc ? '<span class="cvnoic" title="No icon of its own">no icon</span>' : ''}<span class="cvpk">${esc(g.en || g.id)}</span> <small>${esc(g.id)}</small></th><td>${(P.words[g.id] || []).length}</td>${cons
        .map(c => {
          const r = cvPackCount(c.count, g, L, D);
          return cell(r.n, r.d);
        })
        .join('')}</tr>`;
    })
    .join('')}</table></div>`;
}
// Activity content: the Market shop by shop, then the other activities' files
function cvContent() {
  const L = CV.lang,
    D = cvData[L],
    P = packOf(L);
  if (!D) return '<p class="pvwait">This language could not be loaded.</p>';
  const shops = P.shops || [],
    goods = shops.filter(cvGoods),
    covered = (items, os) => {
      const have = new Set(os.flatMap(o => (o.items || []).map(x => cvNorm(x.w))));
      const n = items.filter(w => have.has(cvNorm(w))).length;
      return `<td class="${cvHeat(n, items.length)}">${n}/${items.length}</td><td class="${cvHeat(n, items.length)}">${cvPct(n, items.length)}</td>`;
    },
    lvc = (os, v) => {
      const n = os.filter(o => cvOrdLv(o) === v).length;
      return `<td class="${n ? '' : 'c0'}">${n}</td>`;
    };
  const goodsRows = goods
    .map(sh => {
      const items = cvItems(sh, P),
        os = sh.orders || [],
        vo = D.vord[sh.id] || [];
      return `<tr><th>${esc(sh.en || sh.id)} <small>${esc(sh.id)}</small></th><td>${items.length}</td>${lvc(os, 'basic')}${lvc(os, 'chatty')}${lvc(os, 'decoy')}${covered(items, os)}<td class="${vo.length ? '' : 'c0'}">${vo.length}</td>${covered(items, vo)}<td class="${GEN_FRAMES[L] ? 'c3' : 'c0'}">${GEN_FRAMES[L] ? 'yes' : 'no'}</td></tr>`;
    })
    .join('');
  const svcRows = shops
    .filter(sh => sh.cat === 'service')
    .map(sh => {
      const os = sh.orders || [],
        hard = os.filter(o => o.hard).length;
      return `<tr><th>${esc(sh.en || sh.id)} <small>${esc(sh.id)}</small></th><td class="${os.length ? '' : 'c0'}">${os.length}</td>${lvc(os, 'basic')}${lvc(os, 'chatty')}${lvc(os, 'decoy')}<td>${hard || ''}</td><td class="c0">0</td></tr>`;
    })
    .join('');
  const other = cvActCons()
    .filter(c => !['ord', 'gen', 'vord', 'svc', 'hard'].includes(c.count))
    .map(c => {
      const r = c.count && CV_ACT[c.count] ? CV_ACT[c.count](L, D) : null;
      return `<tr><th title="${esc(c.about || '')}">${esc(c.n)}</th><td class="${r ? 'c3' : 'c0'}">${r ? r.n : 'none'}</td><td class="cvnote">${esc((r && r.t) || '')}</td><td class="cvnote">${esc(c.status || '')}</td></tr>`;
    })
    .join('');
  return (
    `<h4 class="cvsub">Market: goods shops</h4><div class="cvscroll"><table class="cvt"><tr><th>Shop</th><th>Items sold</th><th>Basic</th><th>Chatty</th><th>Decoy</th><th colspan="2">Items in written orders</th><th>Voiced orders</th><th colspan="2">Items in voiced orders</th><th>Generated</th></tr>${goodsRows}</table></div>` +
    `<h4 class="cvsub">Market: services</h4><div class="cvscroll"><table class="cvt"><tr><th>Service</th><th>Orders</th><th>Basic</th><th>Chatty</th><th>Decoy</th><th>Hard versions</th><th>Voiced</th></tr>${svcRows}</table></div>` +
    `<h4 class="cvsub">Other activities</h4><div class="cvscroll"><table class="cvt"><tr><th>Content</th><th>Count</th><th>Detail</th><th>Status</th></tr>${other}</table></div>`
  );
}

game('cov', {
  tab: 101,
  test: true,
  tag: 'Admin',
  phone: false,
  name: 'Coverage',
  short: 'Coverage',
  // the header tile (20 Dec 2026; docs/tile-art.md on main): a patchwork quilt with one patch still missing
  art: '<rect width="64" height="64" fill="#d99a2b"/><rect x="9" y="9" width="46" height="46" rx="4" fill="#5a3d22"/><rect x="11" y="11" width="13" height="13" rx="2" fill="#d9452f"/><rect x="13" y="13" width="9" height="9" rx="1" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="2 1.5" opacity=".65"/><rect x="25.3" y="11" width="13" height="13" rx="2" fill="#4c7fd1"/><rect x="27.3" y="13" width="9" height="9" rx="1" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="2 1.5" opacity=".65"/><rect x="39.7" y="11" width="13" height="13" rx="2" fill="#7cc47a"/><rect x="41.7" y="13" width="9" height="9" rx="1" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="2 1.5" opacity=".65"/><rect x="11" y="25.3" width="13" height="13" rx="2" fill="#ffd34d"/><rect x="13" y="27.3" width="9" height="9" rx="1" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="2 1.5" opacity=".65"/><rect x="25.3" y="25.3" width="13" height="13" rx="2" fill="#af4b8f"/><rect x="27.3" y="27.3" width="9" height="9" rx="1" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="2 1.5" opacity=".65"/><rect x="39.7" y="25.3" width="13" height="13" rx="2" fill="#d9452f"/><rect x="41.7" y="27.3" width="9" height="9" rx="1" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="2 1.5" opacity=".65"/><rect x="11" y="39.7" width="13" height="13" rx="2" fill="#4c7fd1"/><rect x="13" y="41.7" width="9" height="9" rx="1" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="2 1.5" opacity=".65"/><rect x="25.9" y="40.3" width="11.8" height="11.8" rx="2" fill="#3e2a16" stroke="#f3d9a8" stroke-width="1.2" stroke-dasharray="2 2"/><rect x="39.7" y="39.7" width="13" height="13" rx="2" fill="#7cc47a"/><rect x="41.7" y="41.7" width="9" height="9" rx="1" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="2 1.5" opacity=".65"/>',
  icon: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 17.5h7M17.5 14v7"/>',
  tip: 'Which language content exists, per pack and language, and where it is used',
  look: 'coverage',
  open: () => cvOpen(),
  view: 'coverage'
});
