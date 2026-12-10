// core/i18n.js: The game's own text in the base language: English, or Swedish for packs with meta.base "sv" (tr(), and a translator for the page).
// The game is written in English. When the active language file says its base is Swedish (meta.base "sv": its meanings and
// translations are in Swedish, the words to learn are in English), every piece of the game's own text on the page is shown
// in Swedish: text, tooltips and screen-reader labels. Words and sentences of the language being learned are marked with
// their lang attribute and are left alone. The Swedish texts are in core/strings-sv.js, keyed by the English text:
//   "#" stands for a number ("# cards" matches "12 cards"), "*" for any text ("Visit *" matches "Visit Pixel").
// Text caught by "*" is translated too where it is itself a known text (or a language name), so pieces combine.
// Code can also ask directly: tr('Start run'), tr('{n} cards', {n:12}). With an English base everything stays as written.

const uiSv = () => !!(LANG && LANG.base === 'sv');
const LOC = () => (uiSv() ? 'sv-SE' : 'en-GB');
// language names as they appear inside Swedish sentences (lower case) and on their own (capitalised)
const SV_LN = {
  English: 'engelska',
  Spanish: 'spanska',
  German: 'tyska',
  French: 'franska',
  Swedish: 'svenska',
  Japanese: 'japanska',
  Italian: 'italienska',
  Portuguese: 'portugisiska',
  Dutch: 'nederländska'
};
let I18N = null; // built on first use: exact texts, number-shaped texts, and patterns with "*"
function i18nBuild() {
  const ex = new Map(),
    pats = [];
  const rxq = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const [k, v] of Object.entries(window.SV_STRINGS || {})) {
    if (!k.includes('*')) {
      ex.set(k, v);
      continue;
    }
    const lit = k.replace(/[*#]/g, '').replace(/\s+/g, ' ').trim();
    if (lit.replace(/[^A-Za-zÀ-ÿ]/g, '').length < 3) continue;
    const parts = k.split('*').map(p => rxq(p).replace(/#/g, '(\\d+(?:[.,:]\\d+)*)'));
    const chunk = k.split(/[*#]/).sort((a, b) => b.length - a.length)[0];
    pats.push({
      rx: new RegExp('^' + parts.join('(.*?)') + '$', 's'),
      v,
      chunk,
      len: lit.length,
      order: k.match(/[*#]/g)
    });
  }
  pats.sort((a, b) => b.len - a.len);
  I18N = { ex, pats, cache: new Map() };
}
const NUMRX = /\d+(?:[.,:]\d+)*/g;
// one piece of text (already trimmed) → Swedish, or null if it isn't the game's text
function trSv(s, depth) {
  if (!I18N) i18nBuild();
  const C = I18N.cache;
  if (C.has(s)) return C.get(s);
  let r = null;
  if (I18N.ex.has(s)) r = I18N.ex.get(s);
  if (r == null && NUMRX.test(s)) {
    NUMRX.lastIndex = 0;
    const nums = s.match(NUMRX),
      k = s.replace(NUMRX, '#');
    const v = I18N.ex.get(k);
    if (v != null) {
      let i = 0;
      r = v.replace(/#/g, () => nums[i++] ?? '#');
    }
  }
  NUMRX.lastIndex = 0;
  if (r == null && (depth || 0) < 3 && /[A-Za-z]/.test(s))
    for (const p of I18N.pats) {
      if (p.chunk && !s.includes(p.chunk)) continue;
      const m = p.rx.exec(s);
      if (!m) continue;
      const caps = m.slice(1);
      let ci = 0,
        ni = 0;
      // "#" groups come out as numbers, "*" groups as text; the Swedish has them in the same order
      const stars = [],
        hashes = [];
      caps.forEach((c, i) => (p.order[i] === '*' ? stars : hashes).push(c));
      r = p.v.replace(/\*|#/g, t => {
        if (t === '#') return hashes[ni++] ?? '';
        const c = stars[ci++] ?? '';
        return trCap(c, depth);
      });
      break;
    }
  if (C.size > 6000) C.clear();
  C.set(s, r);
  return r;
}
// a piece caught by "*": a language name, a known text, or left as it is
function trCap(c, depth) {
  const t = c.trim();
  if (!t) return c;
  const pre = c.slice(0, c.indexOf(t)),
    post = c.slice(c.indexOf(t) + t.length);
  if (SV_LN[t]) return pre + SV_LN[t] + post;
  const v = trSv(t, (depth || 0) + 1);
  return v == null ? c : pre + v + post;
}
// for code: tr('Start run'), tr('{n} cards',{n:12})
function tr(s, vars) {
  let out = s;
  if (uiSv()) {
    const v = trSv(String(s).trim());
    if (v != null) out = v;
  }
  if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  return out;
}
const trName = n => (uiSv() ? (SV_LN[n] ? SV_LN[n][0].toUpperCase() + SV_LN[n].slice(1) : n) : n); // a language's name in the game's base language
const baseName = () => (uiSv() ? 'Swedish' : 'English'); // the language the meanings are written in (English text; shown translated)

// ---------- the page: translate the game's text as it appears, and put the English back when the base turns English again ----------
const TR_ATTR = ['aria-label', 'title', 'placeholder', 'data-tip', 'data-tipd', 'alt'];
const ORIG = new WeakMap(); // node → its English text; element → {attr: English}
let i18nOn = false,
  i18nObs = null;
function i18nSkip(el) {
  if (!el) return true;
  if (el.closest('script,style,textarea,code,kbd.kb')) return true;
  const l = el.closest('[lang]');
  return !!(l && l !== document.documentElement);
}
function trNode(n) {
  const s = n.data;
  if (!s || !/[A-Za-z]/.test(s)) return;
  const el = n.parentElement;
  if (i18nSkip(el)) return;
  const t = s.trim();
  if (!t) return;
  const v = trSv(t);
  if (v == null || v === t) return;
  const lead = s.slice(0, s.indexOf(t)),
    trail = s.slice(s.indexOf(t) + t.length);
  ORIG.set(n, s);
  n.data = lead + v + trail;
}
function trAttrs(el) {
  if (el.closest('[lang]') && el.closest('[lang]') !== document.documentElement && !el.hasAttribute('lang'))
    return;
  for (const a of TR_ATTR) {
    const s = el.getAttribute(a);
    if (!s || !/[A-Za-z]/.test(s)) continue;
    const v = trSv(s.trim());
    if (v == null || v === s) continue;
    const o = ORIG.get(el) || {};
    o[a] = s;
    ORIG.set(el, o);
    el.setAttribute(a, v);
  }
}
function trTree(root) {
  if (root.nodeType === 3) return trNode(root);
  if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
  if (root.nodeType === 1) {
    trAttrs(root);
    if (root.matches('script,style,textarea')) return;
  }
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n;
  while ((n = w.nextNode()))
    if (n.nodeType === 3) trNode(n);
    else trAttrs(n);
}
function i18nUndo() {
  const w = document.createTreeWalker(
    document.documentElement,
    NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT
  );
  let n;
  while ((n = w.nextNode())) {
    const o = ORIG.get(n);
    if (o == null) continue;
    if (n.nodeType === 3) n.data = o;
    else for (const a in o) n.setAttribute(a, o[a]);
    ORIG.delete(n);
  }
}
// called whenever the language changes (settings.js langUI)
function i18nSync() {
  const sv = uiSv();
  document.documentElement.lang = sv ? 'sv' : 'en';
  if (sv === i18nOn) return;
  i18nOn = sv;
  if (sv) {
    trTree(document.documentElement);
    i18nObs = new MutationObserver(ms => {
      for (const m of ms) {
        if (m.type === 'childList') m.addedNodes.forEach(trTree);
        else if (m.type === 'characterData') trNode(m.target);
        else if (m.type === 'attributes') trAttrs(m.target);
      }
    });
    i18nObs.observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: TR_ATTR
    });
  } else {
    if (i18nObs) i18nObs.disconnect();
    i18nObs = null;
    i18nUndo();
  }
}
// the small line under a language's name on its card: "Spanish", or "for Swedish speakers" for a pack with a Swedish base
const langSub = m => (m && m.base === 'sv' ? 'för svenskar' : (m && m.name) || '');
