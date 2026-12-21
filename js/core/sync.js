// core/sync.js: Sync across devices with a code (no login): the sync server keeps the progress, merging keeps the most.
//
// How it works (Dec 2026). The server is the sprakvind-sync repo: one blob per code with a version number. It knows
// nothing about the game, so all the rules live here.
// - Only the per-language parts (S.L) travel, without their set-ups. S.L['*'] holds what every language shares (chips,
//   the pet, its room and wardrobe; core/state.js PSH) and merges with the same rules. Settings, the active language, loaded language
//   files and everything else outside S.L stay on each device.
// - One call does both directions (POST <syncUrl>/v1/links/<code>/sync): the version this device last saw, plus its
//   state if it changed since the last send. If another device saved in between, the server answers with its copy
//   (409): merge, apply, and send once more.
// - When: on start-up; at the end of an activity (only with new progress, at most once every 5 minutes); when the page
//   is hidden (only with new progress); when coming back after 2+ minutes away (fetch only); when back online.
//   Offline, nothing is lost: this browser's own save stays the main copy and goes up at the next sync.
// - Merge rules: syncLang() below. The most progress wins (word boxes, records, unlocks, purchases); chips go through
//   the ledger (core/state.js); the pet, the Casino day and other "now" state come from the side played last.
// - Where: "syncUrl" in products/<id>.json (none: the Settings section stays hidden). The code is kept in this browser
//   (localStorage "sprakvind-sync:<product id>"), never in S. Share links carry it after # (#sync=CODE), so it never
//   reaches server logs or analytics.

const SY_KEEP = ['setup']; // per-language parts that stay on each device
const SY_END_GAP = 5 * 60e3, // activity-end saves: at most this often
  SY_AWAY = 2 * 60e3; // coming back after this long away fetches what other devices did
const syObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const syNum = v => (typeof v === 'number' && isFinite(v) ? v : 0);
const syDay = s => {
  const m = /^(\d+)-(\d+)-(\d+)$/.exec(s || '');
  return m ? +m[1] * 1e4 + +m[2] * 100 + +m[3] : 0;
};

// ---------- merging (pure: two per-language parts in, one out) ----------
// the default: objects merge key by key, numbers keep the higher, anything else (text, lists) comes from the newer side
function syMax(a, b, bNew) {
  if (a === undefined || a === null) return b;
  if (b === undefined || b === null) return a;
  if (syObj(a) && syObj(b)) {
    const o = {};
    for (const k of new Set(Object.keys(a).concat(Object.keys(b)))) o[k] = syMax(a[k], b[k], bNew);
    return o;
  }
  if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
  return bNew ? b : a;
}
const syNewer = (a, b, bNew) =>
  b === undefined || b === null ? a : a === undefined || a === null ? b : bNew ? b : a;
const SY_RULES = {
  // word boxes: the higher box wins (a wrong answer on one device never takes progress away), then the later answer
  b: (a, b) => {
    const o = Object.assign({}, a);
    for (const [k, y] of Object.entries(b || {})) {
      const x = o[k];
      if (!syObj(x) || (syObj(y) && (syNum(y.b) > syNum(x.b) || (y.b === x.b && syNum(y.t) > syNum(x.t)))))
        o[k] = y;
    }
    return o;
  },
  // what is unlocked: both together; after a new start (core/progression.js, v) the older one is dropped
  pg: (a, b, bNew) => (syNum(a.v) === syNum(b.v) ? syMax(a, b, bNew) : syNum(a.v) > syNum(b.v) ? a : b),
  // the first round: the later one
  fr: (a, b) => (syNum(b.t) > syNum(a.t) ? b : a),
  // the best Run: the higher score, with its world and ghost
  bests: (a, b, bNew) => {
    const o = syMax(a, b, bNew),
      w = syNum(b.all) > syNum(a.all) ? b : a;
    for (const k of ['all', 'allw', 'allg']) {
      if (w[k] === undefined) delete o[k];
      else o[k] = w[k];
    }
    return o;
  },
  // high-score tables: both lists together, the top 5
  hs: (a, b) => {
    const o = Object.assign({}, a);
    for (const [k, l] of Object.entries(b || {})) {
      const seen = new Set();
      o[k] = (Array.isArray(o[k]) ? o[k] : [])
        .concat(Array.isArray(l) ? l : [])
        .filter(e => e && !seen.has(e.p + '|' + e.d) && seen.add(e.p + '|' + e.d))
        .sort((x, y) => y.p - x.p)
        .slice(0, 5);
    }
    return o;
  },
  // the chip ledger: each device's higher totals (core/state.js)
  cl: (a, b) => {
    const d = {};
    for (const src of [a.d || {}, b.d || {}])
      for (const [k, x] of Object.entries(src)) {
        if (!Array.isArray(x)) continue;
        const y = d[k] || [0, 0];
        d[k] = [Math.max(y[0], syNum(x[0])), Math.max(y[1], syNum(x[1]))];
      }
    return { b: Math.max(syNum(a.b), syNum(b.b)), d };
  },
  // today's Casino: the later day; the same day: the higher winnings and pot
  cas: (a, b, bNew) => {
    const da = syDay(a.day),
      db = syDay(b.day);
    return da === db ? syMax(a, b, bNew) : db > da ? b : a;
  },
  // the pet (hunger, mood…): the side that looked after it last, whole
  pet: (a, b) => (syNum(b.t) > syNum(a.t) ? b : a),
  // room colours: everything bought on either device; what's picked from the newer side
  room: (a, b, bNew) => Object.assign({}, bNew ? b : a, { own: syMax(a.own, b.own, bNew) }),
  // Letter drop: points per day, the higher; an unfinished puzzle only from the newer side
  ld: (a, b, bNew) => {
    const o = syMax(a, b, bNew),
      cur = syNewer(a.cur, b.cur, bNew);
    if (cur === undefined) delete o.cur;
    else o.cur = cur;
    return o;
  }
};
// one language's parts (a: this device, b: the other copy) → merged. Neither is changed.
function syncLang(a, b) {
  if (!syObj(a)) return b;
  if (!syObj(b)) return a;
  const bNew = syNum(b.at) > syNum(a.at),
    o = {};
  for (const k of new Set(Object.keys(a).concat(Object.keys(b)))) {
    if (SY_KEEP.includes(k) || k === 'chips' || k === 'streak' || k === 'last') continue;
    const x = a[k],
      y = b[k];
    o[k] =
      SY_RULES[k] && syObj(x) && syObj(y)
        ? SY_RULES[k](x, y, bNew)
        : k === 'pet'
          ? syNewer(x, y, bNew)
          : syMax(x, y, bNew);
  }
  // the streak: the later last day played; the same day: the longer streak
  const la = syDay(a.last),
    lb = syDay(b.last);
  const s = lb > la ? b : a;
  o.last = s.last;
  o.streak = la === lb ? Math.max(syNum(a.streak), syNum(b.streak)) : syNum(s.streak);
  // chips: always what the merged ledger says
  o.chips = syObj(o.cl) ? clSum(o.cl) : Math.max(syNum(a.chips), syNum(b.chips));
  return o;
}
// word moves between packs (core/moves.js) that one side hasn't had yet, done on that side before merging, so both use
// the same card ids. Like packMoves(), without the parts that stay on each device (set-ups) or need the Market.
function syncMoves(o, moves) {
  if (!syObj(o) || !Array.isArray(moves) || !moves.length) return o;
  o = Object.assign({}, o, { mv: Object.assign({}, o.mv) });
  const fresh = !(o.pg && o.pg.v) && !Object.keys(o.b || {}).length;
  for (const m of moves) {
    const v = String(m && m.v);
    if (!m || o.mv[v]) continue;
    if (!fresh) {
      const ids = m.ids || {},
        nb = {};
      for (const [k, x] of Object.entries(o.b || {})) nb[ids[k] || k] = x;
      o.b = nb;
      if (o.pg && o.pg.v) {
        const g = (o.pg = Object.assign({}, o.pg, {
          un: Object.assign({}, o.pg.un),
          sol: Object.assign({}, o.pg.sol)
        }));
        for (const [p, ns] of Object.entries(m.packs || {}))
          for (const n of ns) {
            if (g.un[p]) g.un[n] = 1;
            if (g.sol[p]) g.sol[n] = 1;
          }
      }
    }
    o.mv[v] = 1;
  }
  return o;
}
// two synced states ({v, L}) → merged. movesOf(code) gives a language's word moves (or none).
function syncMerge(a, b, movesOf) {
  const L = {},
    la = (a && a.L) || {},
    lb = (b && b.L) || {};
  for (const k of new Set(Object.keys(la).concat(Object.keys(lb)))) {
    let x = la[k],
      y = lb[k];
    if (syObj(x) && syObj(y) && JSON.stringify(x.mv || {}) !== JSON.stringify(y.mv || {})) {
      const mv = (movesOf && movesOf(k)) || [];
      x = syncMoves(x, mv);
      y = syncMoves(y, mv);
    }
    L[k] = syncLang(x, y);
  }
  return { v: 1, L };
}

// ---------- this device ----------
const SY_ID_RE = /^[A-HJKMNP-Z]{3}[0-9]{8}$/;
const syClean = s =>
  String(s || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
const syPretty = c => (c ? c.slice(0, 3) + '-' + c.slice(3, 7) + '-' + c.slice(7) : '');
const syUrl = () => ((window.PAL_PRODUCT && window.PAL_PRODUCT.syncUrl) || '').replace(/\/+$/, '');
const syPid = () => (window.PAL_PRODUCT && window.PAL_PRODUCT.id) || 'startgrind';
const SYK = () => 'sprakvind-sync:' + syPid();
// what this device remembers: {code, ver: the version last seen, sent: a hash of the state last sent or received, at, push}
let SY = {},
  syBusy = false,
  syHidden = 0,
  syErr = '';
function syLoad() {
  try {
    SY = JSON.parse(localStorage.getItem(SYK()) || '{}') || {};
  } catch (e) {
    SY = {};
  }
}
function syStore() {
  try {
    if (SY.code) localStorage.setItem(SYK(), JSON.stringify(SY));
    else localStorage.removeItem(SYK());
  } catch (e) {}
}
const syOn = () => !!(syUrl() && SY.code);
// analytics (core/analytics.js; docs/analytics.md): existing keys only, so GTM and GA4 need no changes
const syTrack = (name, p) => {
  if (typeof track === 'function') track(name, p);
};
// JSON with its keys in a fixed order, so the same state always gives the same text (and hash) on every device
function syJson(v) {
  if (Array.isArray(v)) return '[' + v.map(x => (x === undefined ? 'null' : syJson(x))).join(',') + ']';
  if (syObj(v))
    return (
      '{' +
      Object.keys(v)
        .filter(k => v[k] !== undefined)
        .sort()
        .map(k => JSON.stringify(k) + ':' + syJson(v[k]))
        .join(',') +
      '}'
    );
  return JSON.stringify(v === undefined ? null : v);
}
// a small hash, to tell whether the state changed since the last send
function syHash(s) {
  let h1 = 0x811c9dc5,
    h2 = 0x1b873593;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619);
    h2 = Math.imul(h2 ^ c, 2246822507);
  }
  return (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36) + s.length.toString(36);
}
// this device's state as it travels: every language's parts without the set-ups, each with a ledger that matches its chips
function syncState() {
  chipLedger(S);
  stash();
  const L = {};
  for (const [k, o] of Object.entries(S.L || {})) {
    if (!syObj(o)) continue;
    if (!isLangKey(k) || o.chips !== undefined) chipLedger(o); // the shared part ('*') holds the chips
    const c = {};
    for (const [x, v] of Object.entries(o)) if (!SY_KEEP.includes(x) && v !== undefined) c[x] = v;
    L[k] = c;
  }
  return JSON.parse(JSON.stringify({ v: 1, L }));
}
// "last played" (S.at, per language) moves whenever the active language's synced parts change: answers and chips, but
// also a room colour picked, a Letter drop move or the Casino day. syncLang() uses it to tell the newer side.
// Called on every save (core/save.js saveNow); changes that came from a merge don't count (syncApply resets the base).
let syPart = null; // {lang, h}: the active language's synced parts at the last check
function syPartHash() {
  const o = {};
  for (const k of PERL) if (!SY_KEEP.includes(k) && k !== 'at' && S[k] !== undefined) o[k] = S[k];
  return syHash(syJson(o));
}
function syTouch() {
  const h = syPartHash();
  if (syPart && syPart.lang === S.lang && syPart.h !== h) S.at = Date.now();
  syPart = { lang: S.lang, h };
}
// a merged state becomes this device's (set-ups stay), saved here and shown
function syncApply(m) {
  stash();
  for (const [k, o] of Object.entries(m.L || {})) {
    if (!syObj(o)) continue;
    const here = S.L[k] || {},
      n = Object.assign({}, o);
    for (const x of SY_KEEP) if (here[x] !== undefined) n[x] = here[x];
    S.L[k] = n;
  }
  unstash(S.lang);
  syPart = { lang: S.lang, h: syPartHash() };
  try {
    localStorage.setItem(LS, saveData());
  } catch (e) {}
  try {
    paint();
    if (!inProg && !parked) {
      tabs();
      start();
    }
  } catch (e) {}
}
// gzip + base64 where the browser can (every current one), else plain JSON
async function syPack(js) {
  if (typeof CompressionStream === 'undefined') return { state: js, enc: 'json' };
  const st = new Blob([js]).stream().pipeThrough(new CompressionStream('gzip'));
  const u = new Uint8Array(await new Response(st).arrayBuffer());
  let bin = '';
  for (let i = 0; i < u.length; i += 0x8000)
    bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return { state: btoa(bin), enc: 'gz64' };
}
async function syUnpack(r) {
  if (!r || !r.state) return null;
  let js = r.state;
  if (r.enc === 'gz64') {
    const u = Uint8Array.from(atob(r.state), c => c.charCodeAt(0));
    js = await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  }
  const v = JSON.parse(js);
  return syObj(v) && syObj(v.L) ? v : null;
}
async function syPost(path, body, keep) {
  const js = JSON.stringify(body);
  const r = await fetch(syUrl() + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: js,
    keepalive: !!keep && js.length < 60000 // a page being hidden may close: keepalive lets small saves finish
  });
  let b = null;
  try {
    b = await r.json();
  } catch (e) {}
  return { status: r.status, body: b || {} };
}
const syMoves = k => {
  const p = packOf(k);
  return (p && !p.stub && p.moves) || [];
};
// before merging: load the languages whose word moves differ, so their moves are known
async function syPrep(a, b) {
  for (const k of Object.keys(a.L || {}))
    if (b.L && syObj(b.L[k]) && JSON.stringify(a.L[k].mv || {}) !== JSON.stringify(b.L[k].mv || {}))
      try {
        await ensureLang(k);
      } catch (e) {}
}

// one sync. why: 'start' | 'end' | 'hide' | 'back' | 'online' | 'now' | 'join'
async function syncRun(why) {
  if (!syOn() || syBusy || !navigator.onLine) return;
  syBusy = true;
  try {
    let mine = syncState(),
      js = syJson(mine),
      h = syHash(js),
      changed = h !== SY.sent;
    // activity ends send at most every 5 minutes (the save when hidden covers the rest); hidden: only with news
    if (why === 'end' && (!changed || Date.now() - (SY.push || 0) < SY_END_GAP)) return;
    if (why === 'hide' && !changed) return;
    const send = async (state, base) => {
      const body = { product: syPid(), base };
      if (state) Object.assign(body, await syPack(state));
      return syPost('/v1/links/' + SY.code + '/sync', body, why === 'hide');
    };
    let r = await send(changed ? js : null, SY.ver === undefined ? -1 : SY.ver);
    // (another device saved first: the server answers {conflict: true, version, state}, or 409 from older servers)
    for (
      let round = 0;
      round < 2 && (r.status === 409 || (r.status === 200 && r.body.state !== undefined));
      round++
    ) {
      // another device saved: merge its copy into ours, show it, send the result if it adds anything
      // (an empty copy on the server, a code nobody has saved to yet, simply gets ours)
      const theirs = await syUnpack(r.body);
      if (theirs) {
        await syPrep(mine, theirs);
        const merged = syncMerge(mine, theirs, syMoves);
        if (syHash(syJson(merged)) !== h) {
          syncApply(merged);
          syTrack('sync_progress_loaded', { item_type: why });
          mine = syncState();
          js = syJson(mine);
          h = syHash(js);
        }
        if (syHash(syJson(theirs)) === h) {
          // the server already has exactly this: nothing to send
          r = { status: 200, body: { version: r.body.version } };
          SY.sent = h;
          break;
        }
      }
      r = await send(js, r.body.version);
    }
    if (r.status === 200) {
      SY.ver = r.body.version;
      if (r.body.state === undefined) {
        if (SY.sent !== h) SY.push = Date.now();
        SY.sent = h;
      }
      SY.at = Date.now();
      syErr = '';
    } else if (r.status === 404) {
      syErr = tr('This sync code no longer exists, so syncing stopped on this device.');
      SY = {};
      syTrack('sync_stopped', { exit_reason: 'code_gone' });
    } else syErr = tr('Sync failed for now; it will try again later.');
  } catch (e) {
    syErr = navigator.onLine ? tr('Sync failed for now; it will try again later.') : '';
  } finally {
    syBusy = false;
    syStore();
    syncUI();
  }
}
// the end of an activity (core/analytics.js roundOver calls this)
function syncSoon() {
  if (syOn()) setTimeout(() => syncRun('end'), 1500);
}

// ---------- Settings: the "Sync across devices" section ----------
let syPend = null, // a code being joined, with what it holds, waiting for "Merge"
  syTyped = ''; // what was typed in the code box (kept when it shows an error)
function syWhen(t) {
  const d = new Date(t);
  return isNaN(d)
    ? ''
    : d.toLocaleString(LOC(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}
// Safari on iPhone/iPad (not the home-screen app) deletes a site's saved data after 7 days of Safari use without a visit
const syIosWeb = () =>
  (/iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) &&
  !navigator.standalone &&
  !matchMedia('(display-mode: standalone)').matches;
const syIosNote = on =>
  syIosWeb()
    ? `<p class="xnote">${tr(
        on
          ? 'On iPhone and iPad, Safari deletes saved progress after 7 days of use without a visit. Add Språkvind to your home screen (Share → Add to Home Screen), or note your code: the progress is safe with it.'
          : 'On iPhone and iPad, Safari deletes saved progress after 7 days of use without a visit. Add Språkvind to your home screen (Share → Add to Home Screen), or create a code to keep it safe.'
      )}</p>`
    : '';
function syncUI(mode) {
  const sec = $('#sec-sync'),
    box = $('#syncin');
  if (!sec || !box) return;
  sec.hidden = !syUrl();
  if (sec.hidden) return;
  const err = syErr ? `<div class="syerr" role="alert">${esc(syErr)}</div>` : '';
  if (SY.code) {
    const st = !navigator.onLine
      ? tr('Offline: it will sync when you’re back online.')
      : SY.at
        ? tr('Last synced {t}.', { t: syWhen(SY.at) })
        : tr('Not synced yet.');
    box.innerHTML = `<p class="xnote">${tr('This device syncs with the code')} <b class="sycd">${syPretty(SY.code)}</b>. ${esc(st)}</p>
<p class="xnote">${tr('Enter the code on your other devices, or open the link there. Anyone with the code can see and change this progress, so keep it to yourself.')}</p>
${syIosNote(true)}<div class="xfile"><button type="button" class="xbtn" id="sylink">${tr('Share link')}</button><button type="button" class="xbtn" id="synow">${tr('Sync now')}</button><button type="button" class="xbtn" id="syoff">${tr('Stop syncing on this device')}</button></div>${err}`;
    $('#sylink').onclick = syShare;
    $('#synow').onclick = () => syncRun('now');
    $('#syoff').onclick = () => {
      syTrack('sync_stopped', { exit_reason: 'button' });
      SY = {};
      syErr = '';
      syStore();
      syncUI();
      toast(tr('Syncing stopped on this device. Your progress here stays.'));
    };
    return;
  }
  if (syPend) {
    box.innerHTML = `<div class="xpask"><p><b>${tr('The code')} ${syPretty(syPend.code)}:</b> ${syPend.sum}.</p><p><b>${tr('This device now:')}</b> ${progSum(syncState())}.</p><p>${tr('Both are kept: for each thing, the most progress wins.')}</p><div class="xfile"><button type="button" class="xbtn" id="syyes">${tr('Merge and sync')}</button><button type="button" class="xbtn" id="syno">${tr('Cancel')}</button></div></div>${err}`;
    $('#syyes').onclick = () => {
      const c = syPend.code;
      syTrack('sync_joined', { item_type: syPend.via });
      syPend = null;
      SY = { code: c, ver: -1 };
      syStore();
      syncRun('join');
    };
    $('#syno').onclick = () => {
      syPend = null;
      syncUI();
    };
    $('#syyes').focus();
    return;
  }
  if (mode === 'enter') {
    box.innerHTML = `<p class="xnote">${tr('Type the code from your other device.')}</p>
<div class="xfile"><input type="text" class="sycode" id="sycode" placeholder="ABC-1234-5678" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" aria-label="${tr('Sync code')}"><button type="button" class="xbtn" id="syjoin">${tr('Connect')}</button><button type="button" class="xbtn" id="syback">${tr('Cancel')}</button></div>${err}`;
    const inp = $('#sycode');
    inp.value = syTyped;
    $('#syjoin').onclick = () => syJoin(inp.value);
    inp.onkeydown = e => {
      if (e.key === 'Enter') syJoin(inp.value);
    };
    $('#syback').onclick = () => {
      syErr = '';
      syncUI();
    };
    inp.focus();
    return;
  }
  box.innerHTML = `<p class="xnote">${tr('Keep the same progress on your phone, tablet and computer. No account: you get a code to enter on your other devices.')}</p>
${syIosNote(false)}<div class="xfile"><button type="button" class="xbtn" id="sycr">${tr('Create a code')}</button><button type="button" class="xbtn" id="syhave">${tr('I have a code')}</button></div>${err}`;
  $('#sycr').onclick = syCreate;
  $('#syhave').onclick = () => {
    syErr = '';
    syncUI('enter');
  };
}
async function syCreate() {
  syErr = '';
  try {
    const r = await syPost('/v1/links', { product: syPid() });
    if (r.status !== 201 || !SY_ID_RE.test(r.body.id || '')) throw new Error('create');
    SY = { code: r.body.id, ver: 0 };
    syStore();
    syTrack('sync_code_created');
    await syncRun('now');
  } catch (e) {
    syErr = navigator.onLine
      ? tr('Could not create a code right now. Try again later.')
      : tr('You’re offline. Connect to the internet to create a code.');
  }
  syncUI();
}
// a typed or linked code: see what it holds, then ask before merging (unless it holds nothing yet)
async function syJoin(raw, via) {
  const c = syClean(raw);
  syTyped = String(raw || '');
  syErr = '';
  if (!SY_ID_RE.test(c)) {
    syErr = tr(
      'That doesn’t look like a sync code. It is three letters and eight digits, like ABC-1234-5678.'
    );
    return syncUI('enter');
  }
  try {
    const r = await syPost('/v1/links/' + c + '/sync', { product: syPid(), base: -1 });
    if (r.status === 404) syErr = tr('No progress was found for that code. Check it and try again.');
    else if (r.status !== 200) syErr = tr('Could not check the code right now. Try again later.');
    else {
      const theirs = await syUnpack(r.body);
      if (!theirs) {
        SY = { code: c, ver: r.body.version };
        syStore();
        syTrack('sync_joined', { item_type: via || 'typed' });
        await syncRun('now');
        return syncUI();
      }
      syPend = { code: c, sum: progSum(theirs), via: via || 'typed' };
      return syncUI();
    }
  } catch (e) {
    syErr = navigator.onLine
      ? tr('Could not check the code right now. Try again later.')
      : tr('You’re offline. Connect to the internet to use a code.');
  }
  syncUI('enter');
}
async function syShare() {
  const url = location.origin + location.pathname.replace(/[^/]*$/, '') + '#sync=' + SY.code;
  try {
    if (navigator.share && PHONE.matches) return await navigator.share({ title: 'Språkvind', url });
  } catch (e) {
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    toast(tr('Link copied. Open it on your other device.'));
  } catch (e) {
    toast(url);
  }
}
// Reset progress stops syncing here (otherwise the next sync would bring the progress back)
function syncStop() {
  if (!SY.code) return false;
  syTrack('sync_stopped', { exit_reason: 'reset' });
  SY = {};
  syErr = '';
  syStore();
  syncUI();
  return true;
}

// ---------- start-up (app/start.js) ----------
function syncStart() {
  syLoad();
  syTouch(); // the starting point for last played (S.at)
  syncUI();
  if (!syUrl()) return;
  // a share link: #sync=CODE opens Settings at the sync section and asks before merging
  const m = /[#&]sync=([A-Za-z0-9-]+)/.exec(location.hash || '');
  if (m) {
    try {
      history.replaceState(null, '', location.pathname + location.search);
    } catch (e) {}
    if (!SY.code || SY.code !== syClean(m[1]))
      setTimeout(() => {
        try {
          openSettings('sec-sync');
        } catch (e) {}
        syJoin(m[1], 'link');
      }, 400);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      syHidden = Date.now();
      syncRun('hide');
    } else if (syHidden && Date.now() - syHidden > SY_AWAY && !inProg) syncRun('back');
  });
  addEventListener('online', () => {
    syncUI();
    syncRun('online');
  });
  addEventListener('offline', () => syncUI());
  syncRun('start');
}
