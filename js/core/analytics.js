// core/analytics.js: Google Analytics events, ONLY on the public web copy (sprakvind.netlify.app).
// Google Tag Manager is loaded by the small inline script in index.html's <head>, and only when the page runs on
// one of ANALYTICS_HOSTS (never inside Claude, never locally). Every event here is a plain push to the GTM
// dataLayer, {event: name, ...params}; which of them reach GA4 is set up in GTM (docs/analytics.md has the
// event list and the GTM steps). No personal data: no names, no typed answers, no ids.
// To add a host (e.g. a custom domain), add it to ANALYTICS_HOSTS here AND in index.html.
const ANALYTICS_HOSTS = [
  'sprakvind.netlify.app',
  'sprakvind.app',
  'www.sprakvind.app',
  'sprakvind.tech',
  'www.sprakvind.tech'
];
const analyticsOn = () => ANALYTICS_HOSTS.includes(location.hostname);
// Every parameter any event uses. Each push sets all of them (unused ones to undefined), because GTM keeps
// dataLayer values between pushes: without this, an event would inherit e.g. the difficulty of an earlier one.
const TRACK_KEYS = [
  'language',
  'game',
  'sub_game',
  'difficulty',
  'word_packs',
  'game_parameters',
  'question_count',
  'questions_answered',
  'percent_correct',
  'chips_earned_own',
  'chips_earned_charity',
  'replay_added',
  'duration_seconds',
  'exit_reason',
  'transport_type',
  'replay_words',
  'from_language',
  'item',
  'item_type',
  'cost',
  'chips_before',
  'chips_won_today',
  'score',
  'setting',
  'setting_value',
  'custom_language',
  'step',
  'message',
  'source',
  'line'
];
function track(name, params) {
  if (!analyticsOn() || !name) return;
  try {
    const ev = { event: name };
    for (const k of TRACK_KEYS) ev[k] = undefined;
    ev.language = typeof S === 'object' && S ? S.lang : undefined;
    for (const [k, v] of Object.entries(params || {}))
      if (v !== undefined && v !== null && v !== '') ev[k] = v;
    (window.dataLayer = window.dataLayer || []).push(ev);
  } catch (e) {}
}

// ---------- rounds: game_setup_view, game_start, game_completed, game_exited, game_abandoned ----------
const TGAME = {
  cards: 'study_hall',
  bet: 'casino',
  run: 'run',
  mkt: 'market',
  pet: 'pet',
  wit: 'witness',
  snt: 'sentences',
  clr: 'colouring',
  drop: 'letter_drop'
};
let ROUND = null; // the round being played: {m, game, p (its params), t0, chips0, pot0, best0, done, hidden}
const trkPot = () => {
  try {
    const c = cas();
    return c.ch ? c.pot : 0;
  } catch (e) {
    return 0;
  }
};
const trkHide = (m, k) => {
  try {
    return hideOf(m, k);
  } catch (e) {
    return undefined;
  }
};
// the set-up choices of a round, from the argument of its start function (a set for Study Hall, Casino and Run,
// the set-up choices for the Market, the pet and the witness)
function roundParams(m, a) {
  a = a || {};
  const p = { game: TGAME[m] };
  if (m === 'cards' || m === 'bet' || m === 'run') {
    p.word_packs = a.shift ? 'market_practice' : a.st ? 'surprise' : a.t ? String(a.t) : 'smart_mix';
    p.question_count = a.endless ? 'survival' : a.sn ? 'surprise' : a.n;
    p.game_parameters = 'show_word=' + (trkHide(m, 'word') || 'on');
  } else if (m === 'mkt') {
    const sh = (typeof SHOPS !== 'undefined' && SHOPS.find(x => x.id === a.t)) || {},
      gp = [
        'shop=' + (a.t || ''),
        'labels=' + (trkHide('mkt', 'labels') || 'auto'),
        'order_text=' + (trkHide('mkt', 'order') || 'on')
      ];
    if (sh.kind === 'ticket')
      gp.push('more=' + (trkHide('mkt', 'more') || 'off'), 'hard=' + (trkHide('mkt', 'hard') || 'off'));
    p.sub_game = a.t;
    p.question_count = a.n || 'surprise';
    p.game_parameters = gp.join(';');
  } else if (m === 'pet') {
    p.difficulty = 'level_' + (a.t || '1');
    p.question_count = a.n || 'surprise';
    p.game_parameters = 'show_text=' + (trkHide('pet', 'word') || 'on');
  } else if (m === 'drop') {
    p.game_parameters = 'practice=' + (a && a.practice ? 'yes' : 'no');
  } else if (m === 'clr') {
    p.difficulty = a.t || 'easy';
    p.question_count = a.n;
  } else if (m === 'snt') {
    p.question_count = a.n || 'surprise';
    p.game_parameters =
      'audio=' + (trkHide('snt', 'say') || 'on') + ';translation=' + (trkHide('snt', 'tr') || 'on');
  } else if (m === 'wit') {
    p.difficulty = a.t || 'easy';
    p.question_count = a.n || 'surprise';
    p.game_parameters = 'statement_text=' + (trkHide('wit', 'word') || 'on');
  }
  return p;
}
// the running state of a round, per game (each game keeps its own)
function roundState(m) {
  try {
    return (
      { cards: fs, bet: bs, run: run && run.s, mkt: sv, pet: pv, wit: wv, snt: sb, clr: cv, drop: ld }[m] ||
      null
    );
  } catch (e) {
    return null;
  }
}
function roundStats(R) {
  const s = roundState(R.m) || {},
    ans = typeof s.ans === 'number' ? s.ans : 0;
  return Object.assign({}, R.p, {
    questions_answered: ans,
    percent_correct: ans ? Math.round((100 * (s.right || 0)) / ans) : 0,
    chips_earned_own: S.chips - R.chips0,
    chips_earned_charity: trkPot() - R.pot0,
    replay_added: typeof RL !== 'undefined' && RL && RL.m === R.m ? RL.items.length : 0,
    duration_seconds: Math.round((Date.now() - R.t0) / 1000)
  });
}
const roundLive = () => !!(ROUND && !ROUND.done && inProg === ROUND.m);
function roundOver(name, extra) {
  if (!ROUND || ROUND.done) return;
  const R = ROUND;
  R.done = true;
  track(name, Object.assign(roundStats(R), extra || {}));
  if (R.m === 'run' && S.bests && +S.bests.all > R.best0)
    track('new_best', { game: R.game, score: +S.bests.all });
}
(function () {
  const GO_FN = {
    cardsGo: 'cards',
    betGo: 'bet',
    runGo: 'run',
    mktGo: 'mkt',
    petGo: 'pet',
    witGo: 'wit',
    sntGo: 'snt',
    clrGo: 'clr',
    dropGo: 'drop'
  };
  for (const [fn, m] of Object.entries(GO_FN)) {
    const orig = window[fn];
    if (typeof orig !== 'function') continue;
    window[fn] = function (a) {
      const r = orig.apply(this, arguments);
      try {
        if (a && a.replay) {
          // a replay-list round (Casino, Run): practice only, counted on its own
          ROUND = null;
          track('replay_round_started', { game: TGAME[m], replay_words: a.n });
        } else if (inProg === m) {
          const p = roundParams(m, a);
          ROUND = {
            m,
            game: TGAME[m],
            p,
            t0: Date.now(),
            chips0: S.chips,
            pot0: trkPot(),
            best0: +((S.bests || {}).all || 0),
            done: false,
            hidden: false
          };
          track('game_start', p);
          if (p.word_packs) track('word_pack_selected', { game: p.game, word_packs: p.word_packs });
        }
      } catch (e) {}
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
  // every finished round ends on bindEnd (core/sets.js): the end screen's buttons
  const be = window.bindEnd;
  if (typeof be === 'function')
    window.bindEnd = function (s) {
      try {
        if (ROUND && !ROUND.done && s && s.m === ROUND.m && !s.replay) roundOver('game_completed');
      } catch (e) {}
      return be.apply(this, arguments);
    };
  // a set-up screen shown
  const su = window.setup;
  if (typeof su === 'function')
    window.setup = function (m) {
      const r = su.apply(this, arguments);
      if (TGAME[m]) track('game_setup_view', { game: TGAME[m] });
      return r;
    };
  // leaving mid-round: the "Leave this…?" dialog, confirmed. Why: another activity, another language, or the
  // Språkvind button (focus mode)
  let why = null;
  const wrapWhy = (fn, w) => {
    const o = window[fn];
    if (typeof o === 'function')
      window[fn] = function () {
        const prev = why;
        why = w;
        try {
          return o.apply(this, arguments);
        } finally {
          why = prev;
        }
      };
  };
  wrapWhy('switchTo', 'activity');
  wrapWhy('setLang', 'language');
  const al = window.askLeave;
  if (typeof al === 'function')
    window.askLeave = function (m, yes, no) {
      const w = why || 'leave';
      return al.call(
        this,
        m,
        function () {
          try {
            if (roundLive()) roundOver('game_exited', { exit_reason: w });
          } catch (e) {}
          return yes && yes.apply(this, arguments);
        },
        no
      );
    };
  // the page closed or hidden mid-round (tab closed, app switched away): at most once a round, sent with
  // transport_type "beacon" so GA4 can still deliver it while the page goes away
  const gone = () => {
    try {
      if (!roundLive() || ROUND.hidden) return;
      ROUND.hidden = true;
      track('game_abandoned', Object.assign(roundStats(ROUND), { transport_type: 'beacon' }));
    } catch (e) {}
  };
  addEventListener('pagehide', gone);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') gone();
  });
})();

// ---------- the rest: language, settings, kiosk, pet, charity, progress, errors ----------
(function () {
  // language_selected: once a switch is done (settings, welcome screen, a loaded language file)
  const sl = window.setLang;
  if (typeof sl === 'function')
    window.setLang = function (k) {
      const from = S.lang,
        r = sl.apply(this, arguments),
        done = () => {
          if (S.lang !== from) track('language_selected', { language: S.lang, from_language: from });
        };
      if (r && typeof r.then === 'function') r.then(done, () => {});
      else done();
      return r;
    };
  const os = window.openSettings;
  if (typeof os === 'function')
    window.openSettings = function () {
      const d = document.getElementById('setp'),
        was = !!(d && d.open),
        r = os.apply(this, arguments);
      if (!was) track('settings_opened', {});
      return r;
    };
  // settings_changed: the switches and the read-aloud choice in the settings drawer
  const SET_NAME = {
    snd: 'sound',
    khb: 'keyboard_hints',
    lvlb: 'level_labels',
    apkb: 'enable_all_packs',
    mopb: 'open_all_markets',
    mhdb: 'harder_promotion',
    rmjb: 'romaji',
    ptmb: 'test_mode'
  };
  const sp = document.getElementById('setp');
  if (sp)
    sp.addEventListener('click', e => {
      const sw = e.target.closest('[role="switch"]'),
        ra = e.target.closest('[data-as]');
      setTimeout(() => {
        if (sw && SET_NAME[sw.id])
          track('settings_changed', {
            setting: SET_NAME[sw.id],
            setting_value: sw.getAttribute('aria-checked') === 'true' ? 'on' : 'off'
          });
        else if (ra) track('settings_changed', { setting: 'read_aloud', setting_value: ra.dataset.as });
      });
    });
  // charity_mode_reached: the Casino's daily cap reached (once a day: what is won today only grows)
  const cp = window.casPay;
  if (typeof cp === 'function')
    window.casPay = function () {
      let before = 0;
      try {
        before = cas().won;
      } catch (e) {}
      const r = cp.apply(this, arguments);
      try {
        const c = cas();
        if (before < CAP && c.won >= CAP)
          track('charity_mode_reached', { game: 'casino', chips_won_today: c.won });
      } catch (e) {}
      return r;
    };
  // progress files and loaded language files
  const pdl = document.getElementById('pdl');
  if (pdl) pdl.addEventListener('click', () => track('progress_exported', {}));
  const pa = window.progApply;
  if (typeof pa === 'function')
    window.progApply = function () {
      const had = typeof pendProg !== 'undefined' && !!pendProg,
        r = pa.apply(this, arguments);
      if (had) track('progress_imported', {});
      return r;
    };
  const sp2 = window.storePack;
  if (typeof sp2 === 'function')
    window.storePack = function (key, p) {
      track('custom_language_loaded', {
        custom_language: p && p.meta ? String(p.meta.code || key).slice(0, 20) : key
      });
      return sp2.apply(this, arguments);
    };
  // js_error: errors players run into (message without addresses, the file name, the line), at most 5 a page
  let nErr = 0;
  // harmless browser notices that come through as errors (ResizeObserver) and cross-origin "Script error."
  const NOISE = /ResizeObserver loop|^Script error\.?$/i;
  const err = (msg, src, line) => {
    if (nErr >= 5 || NOISE.test(String(msg || ''))) return;
    nErr++;
    const clean = s =>
      String(s || '')
        .replace(/https?:\/\/\S+/g, '')
        .replace(/\?\S*/g, '')
        .trim();
    track('js_error', {
      message: clean(msg).slice(0, 150) || 'unknown',
      source: clean(
        String(src || '')
          .split(/[?#]/)[0]
          .split('/')
          .pop()
      ).slice(0, 60),
      line: +line || 0
    });
  };
  for (const e of window.__errq || []) err(e[0], e[1], e[2]);
  window.__errq = null;
  addEventListener('error', e => {
    if (e && e.message) err(e.message, e.filename, e.lineno);
  });
  addEventListener('unhandledrejection', e => {
    const r = e && e.reason;
    err('unhandled: ' + (r && r.message ? r.message : r), r && r.fileName, r && r.lineNumber);
  });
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
  shop: 'kiosk',
  snt: 'sentences',
  clr: 'colouring',
  drop: 'letter_drop'
};
let lastView = null;
// starting a round is a page of its own: /play-run, /play-casino … (every start counts, even the same game again)
const PLAY = {
  cardsGo: 'study',
  betGo: 'casino',
  runGo: 'run',
  mktGo: 'market',
  petGo: 'pet',
  witGo: 'witness',
  sntGo: 'sentences',
  clrGo: 'colouring',
  dropGo: 'letter_drop'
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
