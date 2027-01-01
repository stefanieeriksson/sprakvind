// ui/settings.js: The settings drawer (gear): language picker, language files, progress files between devices, switches.

// ---------- language picker, language files from outside ----------
const PK = 'palabritas-pack:';
let udb = null,
  uid = null;
function loadLocalPacks() {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PK)) {
        const p = JSON.parse(localStorage.getItem(k));
        if (!checkPack(p).length) CUSTOM[k.slice(PK.length)] = p;
      }
    }
  } catch (e) {}
}
async function storePack(key, p) {
  try {
    localStorage.setItem(PK + key, JSON.stringify(p));
  } catch (e) {}
  if (udb && uid)
    try {
      await udb
        .collection('data/users/' + uid)
        .doc('pack-' + key)
        .set({ pack: JSON.stringify(p), saved: new Date().toISOString() });
    } catch (e) {}
}
async function fetchPacks() {
  if (!udb || !uid) return;
  for (const key of Object.keys(S.customs || {}))
    if (!CUSTOM[key])
      try {
        const sn = await udb
          .collection('data/users/' + uid)
          .doc('pack-' + key)
          .get();
        const d = sn && (sn.data ? sn.data() : sn);
        if (d && d.pack) {
          const p = JSON.parse(d.pack);
          if (!checkPack(p).length) {
            CUSTOM[key] = p;
            try {
              localStorage.setItem(PK + key, d.pack);
            } catch (e) {}
          }
        }
      } catch (e) {}
}
function lbox(k) {
  const o = k === S.lang ? S.b : ((S.L || {})[k] || {}).b;
  return o && typeof o === 'object' ? Object.values(o) : [];
}
function lwords(k) {
  const p = packOf(k);
  if (p && p.stub) return p.words || 0;
  let n = 0;
  for (const ws of Object.values((p && p.words) || {})) n += (ws || []).length;
  return n;
}
function lprog(k) {
  const b = lbox(k),
    n = lwords(k),
    sol = b.filter(x => x && x.b >= 4).length;
  return b.length ? `${sol} of ${n} words solid` : `${n} words · not started`;
}
function lpct(k) {
  const n = lwords(k);
  return n ? Math.round((100 * lbox(k).filter(x => x && x.b >= 4).length) / n) : 0;
}
let langWant = null; // the language last asked for while it is being fetched (a later click wins)
function langUI() {
  const cur = S.lang;
  i18nSync();
  keptUI();
  $('#lpick').innerHTML = langKeys()
    .map(k => {
      const p = packOf(k),
        pr = lprog(k);
      return `<button type="button" class="xlc" data-l="${esc(k)}" aria-pressed="${k === cur}"${langWant === k ? ' aria-busy="true"' : ''}><span class="xlcc">${esc(p.meta.code.toUpperCase())}</span><span class="xlcn"><b lang="${esc(p.meta.code)}">${esc(p.meta.native || p.meta.name)}</b><small>${esc(langSub(p.meta))}${BUILTIN[k] ? '' : ' · file'} · ${esc(pr)}</small></span><span class="xlbar" aria-hidden="true"><i style="width:${lpct(k)}%"></i></span></button>`;
    })
    .join('');
  $('#lchip').innerHTML =
    `<b>${esc(LANG.code.toUpperCase())}</b><span lang="${esc(LANG.code)}">${esc(LANG.native || LANG.name)}</span>`;
  $('#lchip').setAttribute('aria-label', `Language: ${langSub(LANG)}. Open settings to change language`);
  document.documentElement.dataset.lang = LANG.code;
  ovSync();
  {
    const w = $('#welc');
    if (w && w.open) welRender();
  }
}
function applyLang() {
  // a stub (not fetched yet) can't be built: use the first language that is loaded, and fetch this one
  let p = packOf(S.lang);
  if (!p || p.stub) {
    if (p && p.stub)
      ensureLang(S.lang).then(
        () => {
          if (langReady(S.lang) && PACK !== packOf(S.lang)) {
            applyLang();
            tabs();
            paint();
            if (!inProg) start();
          }
        },
        () => {}
      );
    p = [BUILTIN.es].concat(Object.values(BUILTIN)).find(x => x && !x.stub);
  }
  buildLang(p);
  packMoves(); // core/moves.js: saved progress follows words that moved to another pack
  curQ = null;
  try {
    pickVoice();
  } catch (e) {}
  langUI();
  rmjSync();
}
// the language buttons (settings, welcome) show that a language is still being fetched
function langBusy(k, on) {
  document.querySelectorAll('[data-l],[data-wl]').forEach(b => {
    if ((b.dataset.l || b.dataset.wl) === k) b.setAttribute('aria-busy', on ? 'true' : 'false');
  });
  document.documentElement.classList.toggle('lloading', !!on);
}
// returns a promise that settles once the switch is done (or was cancelled / failed)
function setLang(k) {
  if (k === S.lang || !packOf(k)) return Promise.resolve();
  const go = () => {
    mktStop();
    inProg = null;
    parked = null;
    stash();
    unstash(k);
    applyLang();
    tabs();
    paint();
    start();
    save();
    toast(`Now practising ${LANG.name}`);
  };
  const load = () => {
    if (langReady(k)) return Promise.resolve(go());
    langWant = k;
    langBusy(k, true);
    const t = setTimeout(() => {
      if (langWant === k) toast(`Loading ${langName(k)}…`);
    }, 250);
    return ensureLang(k).then(
      () => {
        clearTimeout(t);
        langBusy(k, false);
        if (langWant === k) {
          langWant = null;
          go();
        }
      },
      () => {
        clearTimeout(t);
        langBusy(k, false);
        if (langWant === k) langWant = null;
        toast(
          `${langName(k)} could not be loaded. Check your connection, or reload the page, and try again.`
        );
      }
    );
  };
  if (inProg) {
    ensureLang(k).catch(() => {}); // start fetching while the player decides
    return new Promise(res => askLeave(inProg, () => load().then(res), res));
  }
  return load();
}
$('#lpick').addEventListener('click', e => {
  const b = e.target.closest('[data-l]');
  if (b) setLang(b.dataset.l);
});
// ---------- settings drawer (gear, top left): a modal dialog, so focus stays inside; Esc or a click outside closes it ----------
let setOpener = null;
// Games in the header: one switch per game that could have a tab (S.hg lists the hidden ones; at least one
// stays). The ones in Test mode are in the list too, only with Test mode on: S.tg lists the ones switched on.
function hgUI() {
  const box = $('#hglist');
  if (!box) return;
  box.innerHTML = tabGames()
    .map(g => {
      const on = !hgHidden().includes(g.id);
      return `<div class="xrow"><span class="xlab" id="hgl-${g.id}">${esc(gv(g.name))}${g.test ? ` <small class="hgtest">${esc(g.tag || 'test')}</small>` : ''}</span><button type="button" class="xsw" data-hg="${g.id}" role="switch" aria-checked="${on}" aria-labelledby="hgl-${g.id}"><i></i></button></div>`;
    })
    .join('');
}
$('#hglist').addEventListener('click', e => {
  const b = e.target.closest('[data-hg]');
  if (!b) return;
  const id = b.dataset.hg,
    off = b.getAttribute('aria-checked') === 'true',
    test = !!gameOf(id).test,
    list = (Array.isArray(test ? S.tg : S.hg) ? (test ? S.tg : S.hg) : []).filter(x => x !== id);
  if (off && MODES().length <= 1) return toast(tr('Keep at least one game in the header'));
  if (off !== test) list.push(id); // S.hg gets the ones switched off, S.tg the ones switched on
  if (test) S.tg = list;
  else S.hg = list;
  save();
  hgUI();
  tabs();
  if (!modeOn(mode) && !inProg) switchTo(MODES()[0][0]); // the open game was hidden: go to the first one left
});
$('#kpb').onclick = keptGet;
function openSettings(sec, opener) {
  const d = $('#setp');
  setOpener = opener || $('#gear');
  langUI();
  voicesPanel();
  voiceNote();
  syncUI();
  hgUI();
  altRows();
  if (!d.open) {
    if (d.showModal) d.showModal();
    else d.setAttribute('open', '');
  }
  $('#gear').setAttribute('aria-expanded', 'true');
  const t = sec ? document.getElementById(sec) : null;
  if (t) {
    t.scrollIntoView({ block: 'start' });
    const f = t.querySelector('[aria-pressed="true"],[aria-checked],button');
    if (f) f.focus();
  } else $('#setx').focus();
}
function closeSettings() {
  const d = $('#setp');
  if (d.open) d.close();
}
$('#setp').addEventListener('close', () => {
  $('#gear').setAttribute('aria-expanded', 'false');
  const o = setOpener;
  setOpener = null;
  if (o && document.contains(o)) o.focus();
});
$('#setp').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeSettings();
});
$('#setx').onclick = closeSettings;
$('#gear').onclick = () => openSettings(null, $('#gear'));
$('#lchip').onclick = () => openSettings('sec-lang', $('#lchip'));
$('#lload').onclick = () => $('#lfin').click();
$('#lfin').onchange = e => {
  const f = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!f) return;
  const er = $('#lerr');
  er.innerHTML = '';
  if (f.size > 3e6) {
    er.textContent = 'That file is too big for a language file (over 3 MB).';
    return;
  }
  const rd = new FileReader();
  rd.onload = () => {
    let p = null;
    try {
      p = JSON.parse(rd.result);
    } catch (x) {
      er.innerHTML =
        '<b>That file isn’t valid JSON.</b> A language file is a .json file like the one “Download this language file” gives you.';
      return;
    }
    const E = checkPack(p);
    if (E.length) {
      er.innerHTML = `<b>That language file can’t be used yet:</b><ul>${E.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
      return;
    }
    const key = 'x-' + p.meta.code;
    CUSTOM[key] = p;
    S.customs = S.customs || {};
    S.customs[key] = { name: String(p.meta.native || p.meta.name) };
    storePack(key, p);
    save();
    if (S.lang === key) {
      buildLang(p);
      langUI();
      tabs();
      paint();
      if (!inProg) start();
      toast(`${p.meta.name} file updated`);
    } else {
      langUI();
      setLang(key);
    }
  };
  rd.onerror = () => {
    er.textContent = 'The file could not be read.';
  };
  rd.readAsText(f);
};
// downloads go through the viewer's own save prompt; outside the viewer (no claude) a plain file link is used
const DLB = ['#lsave', '#pdl'];
let dlns;
(async () => {
  try {
    dlns = window.claude && claude.use ? await claude.use('downloads') : null;
  } catch (e) {
    dlns = null;
  }
  if (window.claude && !dlns) DLB.forEach(q => ($(q).hidden = true));
})();
async function dlFile(name, txt) {
  if (dlns) {
    try {
      await dlns.save({ filename: name, data: txt });
      toast('Saved ' + name);
    } catch (e) {
      const c = e && e.code;
      if (c === 'declined') return;
      toast(
        c === 'rate_limited'
          ? 'A save is already waiting: try again in a moment'
          : 'This view can’t save files'
      );
      if (c === 'unavailable' || c === 'host_unavailable' || c === 'not_granted')
        DLB.forEach(q => ($(q).hidden = true));
    }
    return;
  }
  if (window.claude) return toast('This view can’t save files');
  try {
    const u = URL.createObjectURL(new Blob([txt], { type: 'application/json' })),
      a = document.createElement('a');
    a.href = u;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
    toast('Downloading ' + name);
  } catch (e) {
    toast('This view can’t save files');
  }
}
$('#lsave').onclick = () =>
  dlFile(`sprakvind-${String(LANG.code).replace(/[^A-Za-z0-9-]/g, '')}.json`, JSON.stringify(PACK, null, 1));
// ---------- moving progress between devices: one file with the whole saved state ----------
const PFMT = 'palabritas-progress/1';
const ymd = d =>
  d.getFullYear() +
  '-' +
  String(d.getMonth() + 1).padStart(2, '0') +
  '-' +
  String(d.getDate()).padStart(2, '0');
// what a saved state holds, in a few words: languages started, chips, streak. Chips and the streak are per language
// (Dec 2026): all the chips together, and the longest streak (older files keep them at the top)
function progSum(st) {
  const L = Object.assign({}, st.L || {});
  if (st.lang && st.b) L[st.lang] = Object.assign({}, L[st.lang], { b: st.b });
  const langs = Object.keys(L).filter(
    k => L[k] && L[k].b && typeof L[k].b === 'object' && Object.keys(L[k].b).length
  );
  const nm = k => {
    const p = packOf(k);
    return p ? p.meta.name : k;
  };
  const per = Object.values(st.L || {}).filter(o => o && typeof o === 'object'),
    chips = per.length ? per.reduce((n, o) => n + (+o.chips || 0), 0) : +st.chips || 0,
    streak = per.length ? Math.max(0, ...per.map(o => +o.streak || 0)) : +st.streak || 0;
  return `${langs.length ? pl(langs.length, 'language') + ' with progress (' + langs.map(k => esc(nm(k))).join(', ') + ')' : 'no word progress yet'} · ${pl(chips, 'chip')} · ${streak}-day streak`;
}
$('#pdl').onclick = () => {
  const st = JSON.parse(saveData());
  dlFile(
    `sprakvind-progress-${ymd(new Date())}.json`,
    JSON.stringify({ format: PFMT, saved: new Date().toISOString(), state: st })
  );
};
$('#pld').onclick = () => $('#pfin').click();
let pendProg = null;
function progAskClose() {
  pendProg = null;
  const a = $('#pask');
  a.hidden = true;
  a.innerHTML = '';
}
$('#pfin').onchange = e => {
  const f = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!f) return;
  const er = $('#perr');
  er.innerHTML = '';
  progAskClose();
  if (f.size > 20e6) {
    er.textContent = 'That file is too big to be a progress file.';
    return;
  }
  const rd = new FileReader();
  rd.onload = () => {
    let p = null;
    try {
      p = JSON.parse(rd.result);
    } catch (x) {
      er.innerHTML =
        '<b>That file isn’t valid JSON.</b> A progress file is the .json file “Download my progress” gives you.';
      return;
    }
    if (!p || typeof p !== 'object' || p.format !== PFMT) {
      er.innerHTML =
        p && p.format === 'palabritas-language/1'
          ? '<b>That’s a language file, not a progress file.</b> Load it under Language → Advanced.'
          : '<b>That isn’t a Språkvind progress file.</b> Use the .json file “Download my progress” gives you.';
      return;
    }
    const st = p.state;
    if (
      !st ||
      typeof st !== 'object' ||
      !((st.b && typeof st.b === 'object') || (st.L && typeof st.L === 'object'))
    ) {
      er.innerHTML = '<b>That progress file is empty or damaged.</b> Download it again on the other device.';
      return;
    }
    pendProg = st;
    const d = new Date(p.saved),
      when = isNaN(d)
        ? 'an unknown date'
        : d.toLocaleString(LOC(), {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          });
    const here = JSON.parse(saveData()),
      a = $('#pask');
    a.innerHTML = `<p><b>The file</b> (saved ${esc(when)}): ${progSum(st)}.</p><p><b>This device now:</b> ${progSum(here)}. This will be replaced.</p><div class="xfile"><button type="button" class="xdbtn" id="pyes">Replace my progress</button><button type="button" class="xbtn" id="pno">Cancel</button></div>`;
    a.hidden = false;
    $('#pyes').onclick = progApply;
    $('#pno').onclick = () => {
      progAskClose();
      $('#pld').focus();
    };
    $('#pno').focus();
  };
  rd.onerror = () => {
    er.textContent = 'The file could not be read.';
  };
  rd.readAsText(f);
};
async function progApply() {
  const st = pendProg;
  if (!st) return;
  progAskClose();
  const cu = S.customs || {};
  mktStop();
  inProg = null;
  parked = null;
  load(JSON.stringify(st));
  if (!S.customs || typeof S.customs !== 'object' || !Object.keys(S.customs).length) S.customs = cu;
  try {
    await fetchPacks();
  } catch (e) {}
  if (!packOf(S.lang)) unstash(LANG0());
  try {
    await ensureLang(S.lang);
  } catch (e) {}
  applyLang();
  prefSync();
  tabs();
  paint();
  start();
  await saveNow();
  closeSettings();
  toast('Progress loaded');
}
