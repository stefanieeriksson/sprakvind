// core/analytics.js: Google Analytics events, ONLY on the public web copy.
// The Google tag itself is loaded by the small inline script in index.html's <head>,
// and only when the page runs on one of ANALYTICS_HOSTS (never inside Claude).
// Here we send one "game_start" event when a round begins: which game, which
// language and, where it applies, the chosen pack/shop. No personal data.
// To add a host (e.g. a custom domain), add it to ANALYTICS_HOSTS here AND in index.html.
const ANALYTICS_HOSTS = ['sprakvind.netlify.app'];
const analyticsOn = () => ANALYTICS_HOSTS.includes(location.hostname) && typeof window.gtag === 'function';
function track(name, params) {
  if (!analyticsOn()) return;
  try { window.gtag('event', name, Object.assign({ language: S && S.lang }, params || {})); } catch (e) {}
}
// Wrap each game's "round begins" function; the games themselves stay untouched.
(function () {
  const GAMES = { cardsGo: 'study_hall', betGo: 'casino', runGo: 'run', mktGo: 'market', petGo: 'pet', witGo: 'witness' };
  for (const [fn, game] of Object.entries(GAMES)) {
    const orig = window[fn];
    if (typeof orig !== 'function') continue;
    window[fn] = function (cfg) {
      const p = { game };
      if (cfg && typeof cfg === 'object') {
        if (cfg.t != null) p.topic = String(cfg.t).slice(0, 60);
        if (cfg.n != null) p.size = cfg.n || 'surprise';
      }
      track('game_start', p);
      return orig.apply(this, arguments);
    };
  }
})();
