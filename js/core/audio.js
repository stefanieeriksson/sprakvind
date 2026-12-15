// core/audio.js: Speech: the browser's voice for the language, else Claude's voice (the lightbulb); beeps.

// ---------- audio: the browser's voice for the language; else Claude's voice; else the word stays on screen ----------
let vES = null,
  ttsNS;
const CLUSED = {};
const BULB =
  '<svg class="bulbi" viewBox="0 0 16 16" aria-hidden="true"><path class="bg" d="M8 1.6a4.4 4.4 0 0 0-2.6 8c.45.33.7.8.7 1.3v.5h3.8v-.5c0-.5.25-.97.7-1.3A4.4 4.4 0 0 0 8 1.6z"/><path class="bs" d="M6.2 12.9h3.6M6.7 14.5h2.6" fill="none"/></svg>';
const vlang = x => String(x).toLowerCase().replace('_', '-');
function voiceFor(meta) {
  try {
    const vs = speechSynthesis.getVoices(),
      sp = (meta.speech || [meta.code]).map(vlang);
    for (const want of sp) {
      const v =
        vs.find(v => vlang(v.lang) === want) ||
        (want.includes('-') ? null : vs.find(v => vlang(v.lang).split('-')[0] === want));
      if (v) return v;
    }
  } catch (e) {}
  return null;
}
function claudeLit(t) {
  const tip = `Read by Claude: your browser has no ${LANG.name} voice`;
  CLUSED[LANG.code] = 1;
  document.querySelectorAll('[data-say],[data-sayq]').forEach(b => {
    if ((b.dataset.say || b.dataset.sayq) !== t) return;
    b.title = tip;
    if (!b.querySelector('.clb')) b.insertAdjacentHTML('beforeend', `<span class="clb">${BULB}</span>`);
  });
  const c = $('#cbulb');
  if (c) {
    c.classList.add('on');
    c.title = tip;
    c.setAttribute('aria-label', tip);
    clearTimeout(c._t);
    c._t = setTimeout(() => {
      c.classList.remove('on');
      c.title = 'Lights up when Claude reads aloud instead of your browser';
      c.setAttribute('aria-label', c.title);
    }, 4500);
  }
  voicesPanel();
}
function voicesPanel() {
  const el = $('#vlist');
  if (!el) return;
  el.innerHTML = langKeys()
    .map(k => {
      const p = packOf(k),
        m = p.meta,
        v = voiceFor(m);
      return `<li class="${v ? 'vy' : 'vn'}">${v ? '<span class="xvck" aria-hidden="true">✓</span>' : `<span class="xvcl">${BULB}</span>`}<b lang="${esc(m.code)}">${esc(m.native || m.name)}</b><span>${v ? `browser voice: ${esc(v.name)}` : 'Claude reads this one'}</span></li>`;
    })
    .join('');
}
function pickVoice() {
  try {
    const vs = speechSynthesis.getVoices(),
      sp = (LANG.speech || [LANG.code]).map(x => String(x).toLowerCase().replace('_', '-'));
    vES = null;
    for (const want of sp) {
      vES =
        vs.find(v => String(v.lang).toLowerCase().replace('_', '-') === want) ||
        (want.includes('-')
          ? null
          : vs.find(v => String(v.lang).toLowerCase().replace('_', '-').split('-')[0] === want));
      if (vES) break;
    }
  } catch (e) {
    vES = null;
  }
  voiceNote();
}
function voiceNote() {
  const el = $('#vnote');
  if (el)
    el.textContent = vES
      ? `${LANG.name} voice: ${vES.name} (${vES.lang})`
      : `No ${LANG.name} voice in this browser: the speaker buttons use Claude’s voice instead (a small lightbulb lights up).`;
  voicesPanel();
}
try {
  if ('speechSynthesis' in window) {
    pickVoice();
    speechSynthesis.addEventListener('voiceschanged', pickVoice);
  }
} catch (e) {}
async function say(t) {
  const t0 = t;
  t = sayText(t);
  try {
    if (!vES && 'speechSynthesis' in window) pickVoice();
    if (vES) {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(t);
      u.voice = vES;
      u.lang = vES.lang;
      u.rate = 0.9;
      speechSynthesis.speak(u);
      return;
    }
  } catch (e) {}
  try {
    if (ttsNS === undefined) ttsNS = window.claude && claude.use ? await claude.use('tts') : null;
    if (ttsNS) {
      claudeLit(t0);
      await ttsNS.speak(t, { language: (LANG.speech || [LANG.code])[0], rate: 0.9 });
      return;
    }
  } catch (e) {
    if (e && e.code === 'not_granted') ttsNS = null;
    else return;
  }
  toast(`No ${LANG.name} voice on this device: read it from the screen`);
}

// ---------- sound, toast, reset ----------
let ac = null,
  acT = 0;
// a running context keeps the device's sound hardware awake (battery), so it sleeps 5 s after the last sound;
// the longest clink (casino.js) is over well before that, and audioCtx() wakes it
const acSleep = () => {
  clearTimeout(acT);
  acT = setTimeout(() => {
    if (ac && ac.state === 'running') ac.suspend().catch(() => {});
  }, 5000);
};
// the shared Web Audio context for beeps and chip clinks. iPad/iPhone start it suspended and mute it with the
// silent switch, so it is unlocked on the first tap/key (audioUnlock) and asks for the "playback" audio session.
function audioCtx() {
  try {
    if (navigator.audioSession && navigator.audioSession.type !== 'playback')
      navigator.audioSession.type = 'playback';
  } catch (e) {}
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ac = new AC();
  }
  if (ac.state === 'suspended' || ac.state === 'interrupted') ac.resume().catch(() => {});
  acSleep();
  return ac;
}
// first user gesture: start the context and play one silent sample; older iOS also needs a silent <audio>
// playing so Web Audio follows the media volume instead of the ringer switch
function audioUnlock() {
  const a = audioCtx();
  if (!a) return;
  try {
    const src = a.createBufferSource();
    src.buffer = a.createBuffer(1, 1, 22050);
    src.connect(a.destination);
    src.start(0);
  } catch (e) {}
  try {
    if (!audioUnlock.el) {
      const el = new Audio(
        'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='
      );
      el.setAttribute('playsinline', '');
      audioUnlock.el = el;
      const p = el.play();
      if (p && p.catch) p.catch(() => {});
    }
  } catch (e) {}
  // unlocked once it has run: then stop listening, so later taps don't wake it
  const off = () => {
    if (a.state !== 'running') return;
    a.onstatechange = null;
    for (const t of ['touchend', 'pointerup', 'keydown']) document.removeEventListener(t, audioUnlock, true);
  };
  a.onstatechange = off;
  off();
}
for (const t of ['touchend', 'pointerup', 'keydown']) document.addEventListener(t, audioUnlock, true);
function beep(ok) {
  if (!sound) return;
  try {
    const a = audioCtx();
    if (!a) return;
    const o = a.createOscillator(),
      g = a.createGain();
    o.frequency.value = ok ? 660 : 220;
    g.gain.value = 0.06;
    o.connect(g).connect(a.destination);
    o.start();
    o.stop(a.currentTime + 0.12);
  } catch (e) {}
}
