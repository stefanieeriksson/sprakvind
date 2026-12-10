// js/boot.js: starts Språkvind (formerly Palabritas).
// 1. loads the built-in languages listed in languages/index.json (one folder each, one file per word pack),
// 2. then loads the game's scripts in the order below (later files may use earlier ones).
// Every file's top-level names are shared (classic scripts, no modules, no build step).
(function () {
  const SCRIPTS = [
    'core/languages.js',
    'core/strings-sv.js',
    'core/i18n.js',
    'ui/flags.js',
    'core/state.js',
    'core/questions.js',
    'ui/header.js',
    'ui/tooltip.js',
    'ui/answers.js',
    'games/kiosk.js',
    'core/sets.js',
    'core/replay.js',
    'core/navigation.js',
    'core/japanese.js',
    'games/study-hall.js',
    'core/economy.js',
    'games/casino.js',
    'games/run.js',
    'games/market.js',
    'games/market-services.js',
    'games/pet-witness-common.js',
    'games/pet.js',
    'games/witness.js',
    'ui/art.js',
    'games/garden.js',
    'ui/sidebar.js',
    'core/audio.js',
    'ui/toast.js',
    'ui/palette.js',
    'core/save.js',
    'app/wiring.js',
    'ui/settings.js',
    'ui/welcome.js',
    'ui/focus.js',
    'app/start.js',
    'core/keyboard.js',
    'core/analytics.js'
  ];
  // The page stays hidden (html.booting) until every script has run, so nothing
  // jumps while the header and the game fill in; only the small note below shows.
  const note = document.getElementById('bootmsg');
  const ready = () => {
    document.documentElement.classList.remove('booting');
    if (note) note.remove();
  };
  const get = p =>
    fetch(p).then(r => {
      if (!r.ok) throw new Error(p + ': ' + r.status);
      return r.json();
    });
  // A built-in language is a folder: languages/<code>/language.json (everything but the words, with "packs":
  // the pack ids in display order) and languages/<code>/packs/<id>.json (one word pack: its group fields + "words").
  // They are put back together here into the one-file shape (palabritas-language/1) the game has always used.
  const assemble = (main, packs) => {
    const out = {};
    for (const [k, v] of Object.entries(main)) {
      if (k !== 'packs') {
        out[k] = v;
        continue;
      }
      out.groups = [];
      out.words = {};
      packs.forEach(p => {
        const { words, ...group } = p;
        out.groups.push(group);
        out.words[group.id] = words || [];
      });
    }
    return out;
  };
  const getLang = c =>
    get('languages/' + c + '/language.json').then(main =>
      Promise.all(
        (main.packs || []).map(id =>
          get('languages/' + c + '/packs/' + id + '.json').then(p => Object.assign({ id }, p))
        )
      ).then(packs => assemble(main, packs))
    );
  get('languages/index.json')
    .then(codes =>
      Promise.all(codes.map(getLang)).then(packs => {
        const L = {};
        codes.forEach((c, i) => {
          L[c] = packs[i];
        });
        return L;
      })
    )
    .then(L => {
      window.PAL_LANGS = L;
      SCRIPTS.forEach((f, i) => {
        const s = document.createElement('script');
        s.src = 'js/' + f;
        s.async = false;
        if (i === SCRIPTS.length - 1) {
          s.onload = ready;
          s.onerror = ready;
        }
        document.body.appendChild(s);
      });
    })
    .catch(e => {
      if (note) note.textContent = 'The word lists could not be loaded. Reload the page to try again.';
      setTimeout(() => {
        throw e;
      });
    });
})();
