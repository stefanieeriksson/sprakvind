// core/analytics.js: Google Analytics events, ONLY on the public web copy.
// The Google tag itself is loaded by the small inline script in index.html's <head>,
// and only when the page runs on one of ANALYTICS_HOSTS (never inside Claude).
// Here we send one "game_start" event when a round begins (which game, which
// language and, where it applies, the chosen pack/shop) and a page view for every
// activity that is opened (see the end of this file). No personal data.
// To add a host (e.g. a custom domain), add it to ANALYTICS_HOSTS here AND in index.html.
const ANALYTICS_HOSTS = ['sprakvind.netlify.app'];
const analyticsOn = () => ANALYTICS_HOSTS.includes(location.hostname) && typeof window.gtag === 'function';
function track(name, params) {
  if (!analyticsOn()) return;
  try {
    window.gtag('event', name, Object.assign({ language: S && S.lang }, params || {}));
  } catch (e) {}
}
// Wrap each game's "round begins" function; the games themselves stay untouched.
(function () {
  const GAMES = {
    cardsGo: 'study_hall',
    betGo: 'casino',
    runGo: 'run',
    mktGo: 'market',
    petGo: 'pet',
    witGo: 'witness'
  };
  for (const [fn, game] of Object.entries(GAMES)) {
    const orig = window[fn];
    if (typeof orig !== 'function') continue;
    window[fn] = function (cfg) {
      const p = { game };
      if (cfg && typeof cfg === 'object') {
        if (cfg.t != null) p.topic = String(cfg.t).slice(0, 60);
        if (cfg.endless) p.size = 'survival';
        else if (cfg.n != null) p.size = cfg.n || 'surprise';
      }
      track('game_start', p);
      const r = orig.apply(this, arguments);
      playView(PLAY[fn]);
      return r;
    };
  }
  // Study Hall, Casino and Run start through the GO table (core/sets.js), which kept the unwrapped functions
  if (typeof GO === 'object' && GO)
    for (const [m, fn] of [
      ['cards', 'cardsGo'],
      ['bet', 'betGo'],
      ['run', 'runGo']
    ])
      if (GO[m]) GO[m] = window[fn];
})();

// ---------- page views: every move to another activity (or the welcome screen) counts as a page ----------
// On the web copy only: the tab title becomes "Språkvind – <activity>", the address becomes /<slug>
// (history.replaceState, so GA4's "page changes based on browser history events" records a page_view
// whose page path is /<slug>: each activity shows as its own page in reports, Realtime included),
// and a "virtual_page_view" event goes to the GTM dataLayer. The same view twice in a row counts once.
// The path is only a label: it does not choose the activity on load (the last activity still does).
// netlify.toml serves index.html for these paths, so a reload or a shared link still opens the game.
const VIEW_SLUG = {
  pet: 'pet',
  cards: 'study_hall',
  run: 'run',
  bet: 'casino',
  mkt: 'market',
  wit: 'witness',
  col: 'garden',
  shop: 'kiosk'
};
let lastView = null;
// starting a round is a page of its own: /play-run, /play-casino … (every start counts, even the same game again)
const PLAY = {
  cardsGo: 'study',
  betGo: 'casino',
  runGo: 'run',
  mktGo: 'market',
  petGo: 'pet',
  witGo: 'witness'
};
function playView(g) {
  if (!g) return;
  const m = (typeof MODES === 'function' ? MODES() : []).find(x => x[0] === mode);
  lastView = null;
  pageView('play_' + g, (m ? m[1] : g) + ' · playing');
}
function pageView(slug, title) {
  if (!analyticsOn() || !slug || slug === lastView) return;
  lastView = slug;
  try {
    document.title = 'Språkvind – ' + title;
    const u = new URL(location.href);
    u.pathname = '/' + slug.replace(/_/g, '-');
    u.searchParams.delete('view'); // the old ?view= label
    history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    (window.dataLayer = window.dataLayer || []).push({
      event: 'virtual_page_view',
      view: slug,
      language: S && S.lang,
      page_title: document.title,
      page_location: location.href,
      page_path: u.pathname + u.search
    });
  } catch (e) {}
}
function viewNow() {
  const w = document.getElementById('welc');
  if (w && w.open) return pageView('welcome', 'Welcome');
  const m = (typeof MODES === 'function' ? MODES() : []).find(x => x[0] === mode);
  pageView(VIEW_SLUG[mode], m ? m[1] : mode);
}
(function () {
  // tabs() runs on every change of activity; openWelcome/closeWelcome bracket the welcome screen
  // start() runs when a set-up screen opens again after a round, so that counts as the activity's page again
  for (const fn of ['tabs', 'openWelcome', 'start']) {
    const orig = window[fn];
    if (typeof orig !== 'function') continue;
    window[fn] = function () {
      const r = orig.apply(this, arguments);
      viewNow();
      return r;
    };
  }
  const w = document.getElementById('welc');
  if (w) w.addEventListener('close', viewNow);
  viewNow(); // the first view, once everything has loaded
})();
