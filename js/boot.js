// js/boot.js: starts Språkvind (formerly Palabritas).
// 0. picks the product (docs/products-design.md): startgrind (today's game, the default) or hp. The built web copy
//    has one product (tools/build-dist.js writes it to product.json); in the repo, ?product=hp picks one (kept for the tab).
//    Its config (products/<id>.json) says where its languages are (langRoot) and its storage key; it becomes PAL_PRODUCT.
// 1. loads the list of built-in languages (<langRoot>/index.json + meta.json) and the active language
//    (one folder each, one file per word pack); the others load when they are picked,
// 2. then loads the game's scripts in the order below (later files may use earlier ones).
// Every file's top-level names are shared (classic scripts, no modules, no build step).
// errors while the game loads are kept for js/core/analytics.js (loaded last), which reports them on the web copy
window.__errq = [];
addEventListener('error', e => {
  if (window.__errq && e && e.message) window.__errq.push([e.message, e.filename, e.lineno]);
});
(function () {
  const SCRIPTS = [
    'core/languages.js',
    'core/strings-sv.js',
    'core/i18n.js',
    'ui/flags.js',
    'core/state.js',
    'core/progression.js',
    'core/games.js',
    'core/moves.js',
    'core/questions.js',
    'ui/header.js',
    'ui/tooltip.js',
    'ui/answers.js',
    'core/sets.js',
    'core/starts.js',
    'core/replay.js',
    'core/navigation.js',
    'core/japanese.js',
    'core/voiced.js',
    'core/kept.js',
    'games/study-hall.js',
    'core/economy.js',
    'games/casino.js',
    'games/casino-sense.js',
    'games/casino-subtext.js',
    'games/first-round.js',
    'games/after-round.js',
    'games/run.js',
    'games/market-orders.js',
    'games/market-types.js',
    'games/market-vary.js',
    'games/market.js',
    'games/market-voiced.js',
    'games/market-dna.js',
    'games/market-services.js',
    'games/market-fix-art.js',
    'games/market-art.js',
    'games/market-art-shops.js',
    'games/market-art-wild.js',
    'games/market-fix.js',
    'games/market-resto.js',
    'games/market-harder.js',
    'games/market-adapt.js',
    'games/market-progress.js',
    'games/pet-witness-common.js',
    'games/pet-pictures.js',
    'games/pet.js',
    'games/witness.js',
    'games/trains-tricky.js',
    'games/trains-voices.js',
    'games/trains-slots.js',
    'games/trains-syllables.js',
    'games/trains-words.js',
    'games/sentences.js',
    'games/letterdrop.js',
    'games/signs-art.js',
    'games/signs.js',
    'games/three.js',
    'games/hunt.js',
    'games/verbs-art.js',
    'games/verbs-heist.js',
    'games/verbs-heist2.js',
    'games/verbs-mosaic.js',
    'games/hunt-art.js',
    'games/verbs.js',
    'games/verbs-mix.js',
    'games/verbs-picker.js',
    'games/pairs.js',
    'games/pairs-socks.js',
    'games/pairs-letters.js',
    'games/delivery-maps.js',
    'games/delivery-art.js',
    'games/delivery.js',
    'games/delivery-goods.js',
    'games/delivery-taxi.js',
    'games/delivery-bus.js',
    'games/delivery-amb.js',
    'games/preview.js',
    'games/order-review.js',
    'games/coverage.js',
    'ui/art.js',
    'ui/plants.js',
    'games/garden.js',
    'games/gull-art.js',
    'games/gull.js',
    'ui/unlock.js',
    'ui/sidebar.js',
    'core/audio.js',
    'ui/toast.js',
    'ui/palette.js',
    'core/save.js',
    'core/sync.js',
    'app/wiring.js',
    'ui/settings.js',
    'ui/alts.js',
    'ui/welcome-art.js',
    'ui/welcome-original.js',
    'ui/welcome-town.js',
    'ui/welcome.js',
    'ui/progress-ideas.js',
    'ui/progress.js',
    'ui/focus.js',
    'ui/idle.js',
    'app/start.js',
    'core/keyboard.js',
    'core/analytics.js'
  ];
  // The page stays hidden (html.booting) until every script has run, so nothing
  // jumps while the header and the game fill in; only the small note below shows.
  // Where js/, css/ and languages/ are: next to index.html in the repo, under v/<version>/ on the web copy
  // (tools/build-dist.js), which also puts each language in one file and marks this tag data-combined.
  const me = document.currentScript,
    BASE = me && me.src ? new URL('../', me.src).href : '',
    COMBINED = !!(me && me.dataset && me.dataset.combined);
  const note = document.getElementById('bootmsg');
  // Links to other sites open in a new tab, so the installed app (no address bar) never leaves the game.
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (a && a.origin && a.origin !== location.origin && !a.target) {
      a.target = '_blank';
      a.rel = 'noopener';
    }
  });
  const ready = () => {
    document.documentElement.classList.remove('booting');
    if (note) note.remove();
  };
  const get = p =>
    fetch(BASE + p).then(r => {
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
  // the product: built copy → product.json; repo → products/<id>.json, id from ?product= (kept for this tab)
  let pid = 'startgrind';
  try {
    const q = new URLSearchParams(location.search).get('product');
    if (q && /^[a-z]+$/.test(q)) sessionStorage.setItem('sprakvind-product', q);
    pid = sessionStorage.getItem('sprakvind-product') || pid;
  } catch (e) {}
  let ROOT = 'languages/';
  const getProduct = () =>
    get(COMBINED ? 'product.json' : 'products/' + pid + '.json').then(p => {
      window.PAL_PRODUCT = p;
      if (!COMBINED) ROOT = p.langRoot.replace(/\/?$/, '/');
      return p;
    });
  const getLang = c =>
    COMBINED
      ? get(ROOT + c + '.json')
      : get(ROOT + c + '/language.json').then(main =>
          Promise.all(
            (main.packs || []).map(id =>
              get(ROOT + c + '/packs/' + id + '.json').then(p => Object.assign({ id }, p))
            )
          ).then(packs => assemble(main, packs))
        );
  // Start-up loads only what the first screen needs: the language list with each language's meta
  // (languages/meta.json: names, speech, word counts) and the ONE language the player last used.
  // Every other language is a small stub ({meta, stub: true, words: n}) until it is picked:
  // palLoadLang(code) fetches it then (js/core/languages.js: ensureLang).
  // Which one (21 Dec 2026): ?lang= in the link (the website's buttons) → PAL_LANG_LINK; the saved one; on a first visit a
  // Swedish browser gets English and any other Swedish → PAL_LANG_FIRST. app/start.js puts them in S.
  const startCode = codes => {
    let k = null,
      saved = null;
    try {
      const q = new URLSearchParams(location.search).get('lang');
      if (q && codes.includes(q)) return (window.PAL_LANG_LINK = q);
      saved = JSON.parse(localStorage.getItem(window.PAL_PRODUCT.storageKey) || 'null');
      k = saved && typeof saved.lang === 'string' ? saved.lang : null;
    } catch (e) {}
    if (!saved) {
      const g = /^sv\b/i.test(navigator.language || '') ? 'en' : 'sv';
      if (codes.includes(g)) return (window.PAL_LANG_FIRST = g);
    }
    return k && codes.includes(k) ? k : null;
  };
  // a language's first-round questions (games/first-round.js), fetched when a round starts
  window.palLoadFirst = c => get(ROOT + c + '/first-round.json');
  window.palLoadThree = c => get(ROOT + c + '/three.json'); // Three in a row (games/three.js), the same way
  window.palLoadSigns = c => get(ROOT + c + '/signs.json'); // Signs (games/signs.js), fetched when its screen opens
  window.palLoadVerbs = c => get(ROOT + c + '/verbs.json'); // Verbs (games/verbs.js), the same way
  // the verbs of every verb pack (languages/<code>/verbs/<pack>.json and general.json; docs/verbs.md), together:
  // {general, packs: {id: the file}}. One file on the built web copy; in the repo a pack without a file is left out
  window.palLoadVerbPacks = (c, ids) =>
    COMBINED
      ? get(ROOT + c + '/verbs-packs.json')
      : Promise.all(
          ['general', ...ids].map(id => get(ROOT + c + '/verbs/' + id + '.json').catch(() => null))
        ).then(([general, ...fs]) => ({
          general,
          packs: Object.fromEntries(ids.map((id, i) => [id, fs[i]]).filter(x => x[1]))
        }));
  window.palLoadSlots = c => get(ROOT + c + '/slots.json'); // the slot lists (games/trains-slots.js)
  // The voiced files stay on the device, also after a deploy (her call, 1 Jan 2027; core/kept.js has the Settings button):
  // kept in a cache of their own, by language and file, without the deploy's version. Only on the built web copy.
  const KEPT = 'sprakvind-kept',
    keptKey = (c, f) => location.origin + '/kept/' + c + '/' + f,
    keepFile = (c, f) =>
      fetch(BASE + ROOT + c + '/' + f).then(async r => {
        if (!r.ok) throw new Error(f + ': ' + r.status);
        const t = await r.text(),
          d = JSON.parse(t); // a page instead of the file (a wrong address) is never kept
        await caches
          .open(KEPT)
          .then(k =>
            k.put(keptKey(c, f), new Response(t, { headers: { 'Content-Type': 'application/json' } }))
          )
          .catch(() => {});
        return d;
      }),
    keptMatch = (c, f) =>
      caches
        .open(KEPT)
        .then(k => k.match(keptKey(c, f)))
        .catch(() => null);
  if (COMBINED && 'caches' in window && window.crypto && crypto.subtle)
    window.palKept = {
      list: c => get(ROOT + c + '/kept.json'),
      fetch: keepFile,
      // a kept file's fingerprint, as in kept.json ('' when it isn't kept)
      print: async (c, f) => {
        const r = await keptMatch(c, f);
        if (!r) return '';
        const h = new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer()));
        return [...h.slice(0, 6)].map(x => x.toString(16).padStart(2, '0')).join('');
      }
    };
  const kept = (c, f) =>
    window.palKept ? keptMatch(c, f).then(r => (r ? r.json() : keepFile(c, f))) : get(ROOT + c + '/' + f);
  window.palLoadVoiced = (c, f) => kept(c, 'voiced/' + f + '.json'); // voiced sentences (Trains) and orders (Market)
  // a pack's Subtext / What fits? questions (games/casino-subtext.js)
  window.palLoadSense = (c, f) => kept(c, 'sense/' + f + '.json');
  const loading = {};
  // Offline play (docs/pwa.md): the service worker is asked to keep every language used on this visit: its words and
  // its small extra files (Three in a row, the first round, Signs, Verbs; product.json's "small" says which it has)
  const usedLangs = [];
  let swReg = null;
  const keepLangs = codes => {
    const w = swReg && swReg.active,
      small = (window.PAL_PRODUCT || {}).small || {};
    if (w && codes.length)
      w.postMessage({
        type: 'cache',
        urls: codes.flatMap(c =>
          [c + '.json'].concat((small[c] || []).map(f => c + '/' + f)).map(f => BASE + 'languages/' + f)
        )
      });
  };
  window.palLoadLang = c => {
    const L = window.PAL_LANGS;
    if (L && L[c] && !L[c].stub) return Promise.resolve(L[c]);
    if (!loading[c])
      loading[c] = getLang(c).then(
        p => {
          window.PAL_LANGS[c] = p;
          usedLangs.push(c);
          keepLangs([c]);
          return p;
        },
        e => {
          delete loading[c];
          throw e;
        }
      );
    return loading[c];
  };
  getProduct()
    .then(() => Promise.all([get(ROOT + 'index.json'), get(ROOT + 'meta.json')]))
    .then(([codes, meta]) => {
      window.PAL_META = meta; // also says which packs have Subtext / What fits? questions (games/casino-subtext.js)
      const first = startCode(codes),
        // a saved custom (uploaded) language falls back to Spanish if its file is gone, so load that too
        need = first ? [first] : codes.includes('es') ? ['es'] : codes.slice(0, 1);
      usedLangs.push(...need);
      return Promise.all(need.map(getLang)).then(full => {
        const L = {};
        codes.forEach(c => {
          const i = need.indexOf(c);
          L[c] =
            i >= 0
              ? full[i]
              : {
                  meta: (meta[c] || {}).meta || { code: c, name: c },
                  stub: true,
                  words: (meta[c] || {}).words || 0
                };
        });
        return L;
      });
    })
    .then(L => {
      window.PAL_LANGS = L;
      SCRIPTS.forEach((f, i) => {
        const s = document.createElement('script');
        s.src = BASE + 'js/' + f;
        s.async = false;
        if (i === SCRIPTS.length - 1) {
          s.onload = ready;
          s.onerror = ready;
        }
        document.body.appendChild(s);
      });
    })
    .then(() => {
      // The installable app (docs/pwa.md): only on the built web copy, over https (or localhost to test).
      // The service worker keeps this deploy's files for offline play; it is also told to keep the language
      // in use (it loaded before the worker was running), and again when a new deploy's worker takes over (it starts
      // with an empty cache). Other languages are kept when first picked (palLoadLang).
      const okHost = location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname);
      if (!COMBINED || !okHost || !('serviceWorker' in navigator)) return;
      navigator.serviceWorker.addEventListener('controllerchange', () => keepLangs(usedLangs));
      navigator.serviceWorker
        .register('sw.js') // next to index.html (relative, so a copy in a sub-folder works too)
        .then(() => navigator.serviceWorker.ready)
        .then(reg => {
          swReg = reg;
          keepLangs(usedLangs);
        })
        .catch(() => {});
    })
    .catch(e => {
      if (note) note.textContent = 'The word lists could not be loaded. Reload the page to try again.';
      setTimeout(() => {
        throw e;
      });
    });
})();
