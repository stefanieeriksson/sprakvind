// core/voiced.js: her review of the voiced sentences and orders (Test mode; docs/voices.md), shared by Trains and the Market.
//
// Her design (18 Dec 2026): every voiced item has a code, its language and its id ("sv:cafe-37", "sv:feel-12-2";
// tools/voiced-ids.js). On each one she can Approve, or Drop with a reason, and Undo. The marks are kept in their own
// browser key (VR_KEY), not in the saved game, so they never sync. Export all (approved and dropped) or Export drops,
// as sprakvind-voiced-review/1; Claude then writes "ok": 1 / "drop": "<why>" into the files. An item with "ok" or "drop"
// in its file counts as marked already. Trains has Voiced only: Off / On / All / Unapproved (vrSeg; setup cfg.vo); the
// Market has Order review instead (games/order-review.js, 22 Dec 2026):
// On = voiced items only, as many as the size picked; All = one round with every one; Unapproved = one round with every
// one not marked yet (here or in the file).
const VR_KEY = 'sprakvind-voiced-review',
  VR_WHY = ['Weak', 'Wrong language', 'Unclear', 'Repeat', 'Too long'],
  VR_MODES = [
    ['off', 'Off'],
    ['on', 'On'],
    ['all', 'All'],
    ['new', 'Unapproved']
  ];
function vrAll() {
  try {
    return JSON.parse(localStorage.getItem(VR_KEY) || '{}') || {};
  } catch (e) {
    return {};
  }
}
function vrKeep(m) {
  try {
    localStorage.setItem(VR_KEY, JSON.stringify(m));
  } catch (e) {}
}
const vrCode = it => (it && it.id ? LANG.code + ':' + it.id : '');
// this item's mark: {s: 'ok' | 'drop', why}; the browser's own first, then the file's
function vrMark(it) {
  const m = vrAll()[vrCode(it)];
  if (m) return m;
  if (it && it.drop) return { s: 'drop', why: String(it.drop), file: 1 };
  if (it && it.ok) return { s: 'ok', file: 1 };
  return null;
}
const vrDropped = it => (vrMark(it) || {}).s === 'drop';
const vrNew = it => !vrMark(it);
const vrMode = cfg => (S.petTest && cfg && ['on', 'all', 'new'].includes(cfg.vo) ? cfg.vo : 'off');
// the items a round may use: never dropped ones; Unapproved: only the ones not marked yet
const vrPick = (items, mode) => items.filter(it => !vrDropped(it) && (mode !== 'new' || vrNew(it)));
// the start-screen switch (Test mode only)
const vrSeg = cfg =>
  S.petTest
    ? `<span class="hl" id="h-vo">Voiced only</span><span class="hseg" role="group" aria-labelledby="h-vo" data-k="vo">${VR_MODES.map(
        ([v, t]) =>
          `<button type="button" data-v="${v}" aria-pressed="${(cfg.vo || 'off') === v}">${t}</button>`
      ).join(
        ''
      )}</span><p class="hh">Test mode: On, voiced ones only; All, every one in one round; Unapproved, every one you haven’t marked yet.</p>`
    : '';
const vrSetup = d => (['on', 'all', 'new'].includes(d.vo) ? d.vo : 'off');
// who is talking, with Approve / Drop / Undo (Test mode); file and t say where it is, for the export
function vrTag(it, f) {
  if (!S.petTest || !it || !it.v) return '';
  return `<span class="vrtag" data-vr="${esc(vrCode(it))}" data-vf="${esc(f || '')}"><small>${esc(String(it.v).split('@')[0])}${it.lv === 'P' ? ' · harder' : it.lv === 'dna' ? ' · DNA' : it.hard ? ' · hard ' + it.lv : ''}</small><span class="vrb">${vrBtns(it)}</span></span>`;
}
function vrBtns(it) {
  const m = vrMark(it);
  if (m)
    return `<i${m.s === 'ok' ? '' : ' class="vrdrop"'}>${m.s === 'ok' ? 'Approved' : 'Dropped · ' + esc(m.why || '')}</i>${m.file ? '' : ' <button type="button" data-vu>Undo</button>'}`;
  return '<button type="button" data-va>Approve</button><button type="button" data-vd>Drop</button>';
}
// wire the tags inside el for these items (by code); done: called after Approve or a Drop (Trains goes on to the next)
function vrBind(el, items, done) {
  if (!el) return;
  const by = {};
  for (const it of items || []) if (it && it.id) by[vrCode(it)] = it;
  el.querySelectorAll('.vrtag').forEach(tag => {
    const it = by[tag.dataset.vr],
      box = tag.querySelector('.vrb');
    if (!it || !box) return;
    const set = m => {
      const all = vrAll();
      if (m)
        all[vrCode(it)] = Object.assign(
          {
            at: new Date().toISOString().slice(0, 10),
            f: tag.dataset.vf,
            v: it.v,
            t: it.vt || it.t || (it.x && it.x[0]) || ''
          },
          m
        );
      else delete all[vrCode(it)];
      vrKeep(all);
      document
        .querySelectorAll(`.vrtag[data-vr="${CSS.escape(tag.dataset.vr)}"] .vrb`)
        .forEach(x => (x.innerHTML = vrBtns(it)));
      if (m && done) setTimeout(done, 250);
    };
    box.onclick = e => {
      e.stopPropagation();
      const b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-va')) set({ s: 'ok' });
      else if (b.hasAttribute('data-vd'))
        box.innerHTML = VR_WHY.map(w => `<button type="button" data-vw="${w}">${w}</button>`).join('');
      else if (b.dataset.vw) set({ s: 'drop', why: b.dataset.vw });
      else if (b.hasAttribute('data-vu')) set(null);
    };
  });
}
// the counts, Export all / Export drops / Clear (end screens and Settings, Test mode)
function vrCounts() {
  const v = Object.values(vrAll());
  return { ok: v.filter(m => m.s === 'ok').length, drop: v.filter(m => m.s === 'drop').length };
}
function vrBar() {
  const c = vrCounts();
  if (!S.petTest || !(c.ok + c.drop)) return '';
  return `<p class="vrbar"><span>Voiced review: ${c.ok} approved · ${c.drop} dropped</span> <button type="button" class="sec" data-vx="all">Export all</button> <button type="button" class="sec" data-vx="drop">Export drops</button> <button type="button" class="sec" data-vc>Clear</button></p>`;
}
function vrBarBind(el) {
  if (!el) return;
  el.querySelectorAll('[data-vx]').forEach(
    b =>
      (b.onclick = () => {
        const all = vrAll(),
          items = Object.entries(all)
            .filter(([, m]) => b.dataset.vx === 'all' || m.s === 'drop')
            .map(([k, m]) => ({
              lang: k.split(':')[0],
              id: k.slice(k.indexOf(':') + 1),
              file: m.f,
              status: m.s,
              why: m.why || '',
              c: m.c || '', // her comment (Order review)
              v: m.v,
              t: m.t,
              at: m.at
            }));
        dlFile(
          `sprakvind-voiced-review-${b.dataset.vx}-${new Date().toISOString().slice(0, 10)}.json`,
          JSON.stringify({ format: 'sprakvind-voiced-review/1', items }, null, 2)
        );
      })
  );
  el.querySelectorAll('[data-vc]').forEach(
    b =>
      (b.onclick = () => {
        vrKeep({});
        el.querySelectorAll('.vrbar').forEach(p => p.remove());
        toast('Voiced review cleared');
      })
  );
}
// Settings → Testing: the same line, when Test mode is on and something is marked
function vrSettings() {
  const r = document.getElementById('vrrow');
  if (!r) return;
  const h = vrBar();
  r.hidden = !h;
  r.innerHTML = h;
  vrBarBind(r);
}
