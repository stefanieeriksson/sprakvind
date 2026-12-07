// js/boot.js: starts Palabritas.
// 1. loads the built-in language files listed in languages/index.json,
// 2. then loads the game's scripts in the order below (later files may use earlier ones).
// Every file's top-level names are shared (classic scripts, no modules, no build step).
(function () {
  const SCRIPTS = [
      "core/languages.js",
      "ui/flags.js",
      "core/state.js",
      "core/questions.js",
      "ui/header.js",
      "core/boosts.js",
      "ui/answers.js",
      "games/kiosk.js",
      "core/sets.js",
      "core/replay.js",
      "core/navigation.js",
      "core/japanese.js",
      "games/study-hall.js",
      "core/economy.js",
      "games/casino.js",
      "games/run.js",
      "games/market.js",
      "games/market-services.js",
      "games/pet-witness-common.js",
      "games/pet.js",
      "games/witness.js",
      "ui/art.js",
      "games/garden.js",
      "ui/sidebar.js",
      "core/audio.js",
      "ui/toast.js",
      "core/save.js",
      "app/wiring.js",
      "ui/settings.js",
      "app/start.js",
      "core/keyboard.js"
  ];
  const stage = document.getElementById('stage');
  stage.innerHTML = '<p class="booting">Loading words…</p>';
  const get = p => fetch(p).then(r => { if (!r.ok) throw new Error(p + ': ' + r.status); return r.json(); });
  get('languages/index.json')
    .then(codes => Promise.all(codes.map(c => get('languages/' + c + '.json'))).then(packs => {
      const L = {}; codes.forEach((c, i) => { L[c] = packs[i]; }); return L;
    }))
    .then(L => {
      window.PAL_LANGS = L;
      stage.innerHTML = '';
      for (const f of SCRIPTS) {
        const s = document.createElement('script');
        s.src = 'js/' + f; s.async = false;
        document.body.appendChild(s);
      }
    })
    .catch(e => {
      stage.innerHTML = '<p class="booting">The word lists could not be loaded. Reload the page to try again.</p>';
      setTimeout(() => { throw e; });
    });
})();
