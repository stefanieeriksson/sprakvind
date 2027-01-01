// core/kept.js: Voiced content kept on the device: the Settings button (Download / Refresh), "newer" line, and retries after a failed fetch.
//
// Her design (1 Jan 2027): the voiced files (voiced Market orders and Trains sentences, the Casino's Subtext / What fits?
// questions) are fetched once per device and stay there, also after a deploy; only Refresh fetches them again, and only
// the ones that changed. Settings → Language has one button for the language in use: Download fetches every file ahead, for
// offline play. Without it a file is fetched when it is first used, and stays too. js/boot.js reads and keeps them
// (palLoadVoiced, palLoadSense; palKept); tools/build-dist.js writes languages/<code>/kept.json: each file's fingerprint and
// the download size. Only on the built web copy; the last download's date is in KP_KEY, on this device only.
const KP_KEY = 'sprakvind-kept';
// a file that couldn't be fetched is empty for now; what it left behind is forgotten when a start screen opens, so the
// next use tries again (start() in core/navigation.js)
const KP_MISS = [];
const keptMiss = undo => KP_MISS.push(undo);
function keptRetry() {
  for (const undo of KP_MISS.splice(0)) undo();
}
// everything read from the kept files of this language goes, so the next use reads the fresh ones
function keptForget(code) {
  for (const o of [MKV, TVO]) for (const k of Object.keys(o)) if (k.startsWith(code + ':')) delete o[k];
  delete MKD[code];
  delete SN[code];
  delete SNLOAD[code];
}
const keptDates = () => {
  try {
    return JSON.parse(localStorage.getItem(KP_KEY) || '{}') || {};
  } catch (e) {
    return {};
  }
};
// what this device has of a language: {list, todo: the files that are missing or changed, old: some it has are out of date}
async function keptState(code) {
  const list = await window.palKept.list(code),
    names = Object.keys(list.files),
    have = await Promise.all(names.map(f => window.palKept.print(code, f))),
    todo = names.filter((f, i) => have[i] !== list.files[f]);
  return { list, todo, old: names.some((f, i) => have[i] && have[i] !== list.files[f]) };
}
let keptBusy = false;
// the row in Settings → Language
function keptUI(note) {
  const row = $('#kprow');
  if (!row) return;
  const code = LANG.code;
  // only the web copy keeps files, and only these languages have any
  row.hidden = !(window.palKept && ((window.PAL_META || {})[code] || {}).voiced);
  if (row.hidden || keptBusy) return;
  const b = $('#kpb'),
    day = keptDates()[code],
    show = (text, label) => {
      $('#kpt').textContent = text;
      b.textContent = tr(label);
      b.disabled = false;
    },
    saved = day ? tr('Saved {d}. Works offline.', { d: fmtDay(day) }) : '';
  $('#kpl').firstChild.textContent = tr('Voiced content: {l}', {
    l: (uiSv() && SV_LN[LANG.name]) || LANG.name
  });
  show(note || saved, day ? 'Refresh' : 'Download');
  if (note) return;
  keptState(code)
    .then(s => {
      if (code !== LANG.code || keptBusy) return;
      const newer = s.old || (day && s.todo.length) ? ' ' + tr('There is newer voiced content.') : '',
        what = tr('The voiced orders, sentences and questions, so they work offline. About {n} MB.', {
          n: (s.list.kb / 1000).toLocaleString(LOC(), { maximumFractionDigits: 1 })
        });
      show((saved || what) + newer, day ? 'Refresh' : 'Download');
    })
    .catch(() => {}); // offline: the date is enough
}
async function keptGet() {
  if (keptBusy) return;
  const code = LANG.code,
    b = $('#kpb');
  keptBusy = true;
  b.disabled = true;
  let bad = 0,
    note = '';
  try {
    const s = await keptState(code),
      left = s.todo.slice(),
      all = left.length;
    const work = async () => {
      for (let f; (f = left.shift());) {
        await window.palKept.fetch(code, f).catch(() => bad++);
        $('#kpt').textContent = tr('Downloading… {i} of {n}', { i: all - left.length, n: all });
      }
    };
    await Promise.all(Array.from({ length: 6 }, work));
    if (!bad) {
      try {
        localStorage.setItem(KP_KEY, JSON.stringify({ ...keptDates(), [code]: today() }));
      } catch (e) {}
      if (!all) note = tr('Nothing new: you have the latest.');
    }
  } catch (e) {
    bad++;
  }
  if (bad) note = tr('Not everything could be downloaded. Check the internet and try again.');
  keptBusy = false;
  // between rounds the start screen is drawn again with the fresh files; during one, at the next start screen
  keptMiss(() => keptForget(code));
  if (!inProg) start();
  keptUI(note);
}
