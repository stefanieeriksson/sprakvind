// app/wiring.js: Wiring at start-up: dialogs, observers, header scrolling, tab clicks, settings switches, reset.

// ---------- start ----------
stageEl = $('#stage');
topEl = $('#top');
leaveDlg = $('#leave');
$('#lvgo').onclick = () => closeLeave(true);
$('#lvstay').onclick = () => closeLeave(false);
leaveDlg.addEventListener('cancel', e => {
  e.preventDefault();
  closeLeave(false);
});
{
  const d = $('#chdlg');
  $('#cdx').onclick = () => {
    if (d.close) d.close();
    else d.removeAttribute('open');
  };
  d.addEventListener('click', e => {
    if (e.target === d && d.close) d.close();
  });
}
{
  const d = $('#chpick');
  d.addEventListener('cancel', e => e.preventDefault());
  d.addEventListener('click', e => {
    const b = e.target.closest('[data-ch]');
    if (b) pickCharity(b.dataset.ch);
  });
}
document.addEventListener('click', e => {
  if (e.target.closest && e.target.closest('#chbtn')) openChips();
});
{
  const d = $('#wdlg');
  $('#wdx').onclick = () => {
    if (d.close) d.close();
    else d.removeAttribute('open');
  };
  d.addEventListener('click', e => {
    if (e.target === d && d.close) d.close();
  });
}
new ResizeObserver(() =>
  document.documentElement.style.setProperty('--hh', topEl.offsetHeight + 'px')
).observe(topEl);
new ResizeObserver(() => {
  // only during a round does the stage keep its tallest height (so nothing jumps); start and end screens fit their content
  if (!inProg) {
    if (stageEl.style.minHeight && !parked) stageEl.style.minHeight = '';
    return;
  }
  const h = stageEl.offsetHeight;
  if (h > (parseFloat(stageEl.style.minHeight) || 0)) stageEl.style.minHeight = h + 'px';
}).observe(stageEl);
{
  let slim = false,
    tick = false;
  const set = on => {
    if (on) {
      const h0 = topEl.offsetHeight;
      topEl.classList.add('slim');
      topEl.style.marginBottom = h0 - topEl.offsetHeight + 'px';
    } else {
      topEl.classList.remove('slim');
      topEl.style.marginBottom = '';
    }
  };
  addEventListener(
    'scroll',
    () => {
      if (tick) return;
      tick = true;
      requestAnimationFrame(() => {
        tick = false;
        const y = scrollY;
        if (!slim && y > 140) {
          slim = true;
          set(true);
        } else if (slim && y < 40) {
          slim = false;
          set(false);
        }
      });
    },
    { passive: true }
  );
  addEventListener('resize', () => {
    if (slim) {
      set(false);
      set(true);
    }
  });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]');
  if (b) {
    e.preventDefault();
    say(b.dataset.say);
  }
});
$('#tabs').addEventListener('click', e => {
  const b = e.target.closest('[data-m]');
  if (!b) return;
  switchTo(b.dataset.m);
  toGame();
});
$('#mini').addEventListener('click', e => {
  const x = e.target.closest('[data-exp]');
  if (x) return miniExp(x.dataset.exp); // a DNA pack opens to its groups
  const fo = e.target.closest('[data-fold]');
  if (fo) return miniFold(fo.dataset.fold); // a folder of the view
  const vw = e.target.closest('[data-view]');
  if (vw) return miniView(vw.dataset.view); // View by
  const so = e.target.closest('[data-sort]');
  if (so) return miniSort(so.dataset.sort); // the order inside the folders
  const k = e.target.closest('[data-lock]');
  if (k) return toast(lockWhy(k.dataset.lock)); // in play, but not open yet
  const b = e.target.closest('[data-f]');
  if (!b) return;
  panelPick(b.dataset.f); // the panel picks packs; on the Garden page that is also what the Garden shows
});
document.querySelector('.mpick').addEventListener('click', e => {
  const b = e.target.closest('[data-pm]');
  if (b) setPickMany(b.dataset.pm === 'many');
});
{
  let kh = false;
  try {
    kh = localStorage.getItem('palKeyHints') === 'on';
  } catch (e) {}
  const setKh = v => {
    kh = v;
    document.documentElement.classList.toggle('kh-off', !kh);
    const b = $('#khb');
    b.setAttribute('aria-checked', kh);
    try {
      localStorage.setItem('palKeyHints', kh ? 'on' : 'off');
    } catch (e) {}
  };
  setKh(kh);
  $('#khb').onclick = () => setKh(!kh);
}
$('#lvlb') &&
  ($('#lvlb').onclick = () => {
    S.lvlab = S.lvlab === 'off' ? 'on' : 'off';
    save();
    prefSync();
  });
// language pack progression: the waiting row (Library, Garden) opens the picker (ui/unlock.js)
document.addEventListener('click', e => {
  if (e.target.closest('[data-unl]')) unlockOffer();
});
// language pack progression (core/progression.js): open every pack while on
$('#apkb').onclick = () => {
  S.apk = !S.apk;
  save();
  prefSync();
  unlockRefresh();
};
// Delivery unlocks (games/delivery.js; S.dvo maps, S.dvj jobs; the start screen has the same two as checkboxes)
for (const [id, k] of [
  ['#dvmb', 'dvo'],
  ['#dvjb', 'dvj']
])
  $(id).onclick = () => {
    S[k] = !S[k];
    save();
    prefSync();
    if (mode === 'dlv' && !inProg) start();
  };
// Market promotions (games/market-progress.js)
$('#mopb').onclick = () => {
  S.mopen = !S.mopen;
  save();
  prefSync();
  if (mode === 'mkt' && !inProg) start();
};
// Market: shelf order and which items (moved here from the start screen, 22 Dec 2026)
for (const [id, k] of [
  ['msob', 'mso'],
  ['mpkb', 'mpk']
])
  $('#' + id).onclick = () => {
    S[k] = !S[k];
    save();
    prefSync();
  };
$('#mhdb').onclick = () => {
  S.mhard = !S.mhard;
  save();
  prefSync();
  if (mode === 'mkt' && !inProg) start();
};
// Trains' How tricky? unlocks (games/trains-tricky.js)
for (const [id, k] of [
  ['trob', 'tdo'],
  ['trpb', 'tpp']
])
  $('#' + id).onclick = () => {
    S[k] = !S[k];
    save();
    prefSync();
    if (mode === 'trn' && !inProg) start();
  };
// Word Hunt's themes (games/three.js: thSel; Test mode only)
$('#thsb').onclick = () => {
  S.thsel = !S.thsel;
  save();
  prefSync();
  if (mode === 'thr' && !inProg) start();
};
$('#ptmb').onclick = () => {
  S.petTest = !S.petTest;
  if (!S.petTest) petTidy();
  save();
  prefSync();
  palSync();
  hgUI();
  altRows();
  focusSync();
  toast(
    S.petTest
      ? 'Test mode on: new games to switch on under Games in the header, and every pet item and room colour free'
      : 'Test mode off: only what you bought stays'
  );
  if ((mode === 'pet' || mode === 'thr' || phoneOff(mode) || !modeOn(mode)) && !inProg) start();
  else tabs();
};
$('#rmjb').onclick = () => {
  S.romaji = S.romaji === 'on' ? 'off' : 'on';
  save();
  rmjSync();
  toast(
    S.romaji === 'on'
      ? 'Romaji on everywhere. R hides it for one question.'
      : 'Romaji off. R shows it for one question.'
  );
};
{
  const bs = [...document.querySelectorAll('.asay button')];
  const setAs = v => {
    autoSay = v;
    bs.forEach(b => b.setAttribute('aria-pressed', b.dataset.as === v));
    try {
      localStorage.setItem('palReadAloud', v);
    } catch (e) {}
  };
  // saved under a new key: the old 'palAutoSay' was written on every load, so it can't tell a chosen Off from the old default
  try {
    const v = localStorage.getItem('palReadAloud');
    if (v === 'word' || v === 'sentence' || v === 'none') autoSay = v;
  } catch (e) {}
  setAs(autoSay);
  bs.forEach(
    b =>
      (b.onclick = () => {
        setAs(b.dataset.as);
        if (autoSay !== 'none' && curQ && curQ.dir === 'r') say(autoSay === 'word' ? curQ.es : curQ.x[0]);
      })
  );
}
// sounds: on by default for new players, remembered in this browser ('palSound')
try {
  sound = localStorage.getItem('palSound') !== 'off';
} catch (e) {
  sound = true;
}
$('#snd').setAttribute('aria-checked', sound);
$('#snd').onclick = () => {
  sound = !sound;
  $('#snd').setAttribute('aria-checked', sound);
  try {
    localStorage.setItem('palSound', sound ? 'on' : 'off');
  } catch (e) {}
  beep(true);
};
let armed = false;
$('#reset').onclick = e => {
  if (!armed) {
    armed = true;
    e.target.textContent = 'Click again to reset';
    setTimeout(() => {
      armed = false;
      e.target.textContent = 'Reset progress';
    }, 3000);
    return;
  }
  mktStop();
  {
    const lg = S.lang,
      cu = S.customs,
      wel = S.wel,
      ovc = S.ovc;
    S = fresh();
    S.customs = cu || {};
    S.wel = wel;
    S.ovc = ovc;
    S.lang = packOf(lg) ? lg : LANG0();
    unstash(S.lang);
  }
  // a synced device stops syncing (the next sync would bring the progress back); the code keeps the old progress
  if (syncStop()) toast(tr('Progress reset. Syncing stopped on this device.'));
  armed = false;
  e.target.textContent = 'Reset progress';
  inProg = null;
  parked = null;
  tabs();
  paint();
  start();
  save();
  toast('Progress reset');
};
// after an answer, a click or tap on the result card does what Next does (every activity; Dec 2026). Not on the
// card's own buttons (the speaker …), not while selecting its text, and not on the placeholder before an answer.
$('#stage').addEventListener('click', e => {
  const r = e.target.closest('.res');
  if (!r || r.closest('.hid') || e.target.closest('button, a, input, select, textarea, [data-say]')) return;
  const sel = window.getSelection && window.getSelection();
  if (sel && !sel.isCollapsed && r.contains(sel.anchorNode)) return;
  const nx = $('#stage #nx');
  if (nx && !nx.disabled && nx.offsetParent !== null) nx.click();
});
