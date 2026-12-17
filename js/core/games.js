// core/games.js: The activities (GAMES): each game's file describes itself once with game(id, {...}); the header, set-up
// screens, options, keys, focus mode, the leave dialog and analytics all read from here.
//
// A new game: one game('<id>', {...}) call at the end of its own js/games/ file (see ARCHITECTURE.md, "A new game").
// Fields (all optional except the ones the game needs):
//   tab        position in the header (a number; no tab without it). Lower is further left.
//   name       its name (text, or a function for one that changes), short: the short name.
//   show       () => true when the tab is shown at all (the pet before a pet exists, …). test: true = Test mode only.
//   tag        the pill beside a Test mode game in Settings instead of "test": 'WIP' (on hold, no plan to take it up now) or
//              'Admin' (a tool for the owner, always in Test mode).
//   phone      false = not on phones (unless Test mode is on).
//   icon       the tab icon: SVG markup for a 24×24 viewBox (text or function). tip: (language name) => one line.
//   art        the full-colour tile that replaces icon where it is set (Dec 2026): SVG markup for a 64×64 viewBox,
//              its own background included (text or function). gameSVG(id) gives art, or icon when there is none.
//   tabClass   () => extra class on the tab.
//   onPick     () => … when the Library pick changes while its start screen is open (Trains' "Today's cargo").
//   withNew    (s, ids) => what starts a round like s with packs that have just opened (the end screen's "Play it now"), or
//              null. Leave it out when the game can't choose its packs; word sets (words) have it by themselves.
//   look       the stage's data-look while it is open (text or function).
//   open       () => … for an activity without a set-up screen (the Garden).
//   go         the name of its start function ('trnGo'), called by name so the analytics wrapper sees it.
//              With go the game is a round: set-up screen (SUI[id]), focus mode, keys and the leave dialog.
//   words      true = a word set built by newSet and started through GO[id] (Study Hall, Casino, Run).
//   sizes      [allowed set sizes, default] (−1 = endless, 0 = surprise); sizeMap {old size: new size}.
//   topic      (saved t) => a valid t for its set-up; extra (saved set-up) => more saved fields (the Market's shelf).
//   opts       [[key, default, [[value, label], …], label], …]: the options row under the set-up (S.hide[id]);
//              optsNote: the line under it (text or function).
//   keys       the keyboard legend during a round: [[key, what], …] (or a function).
//   leave      the leave dialog's question; leaveNote: its line (text or function).
//   state      () => the running round (for analytics). track/view/play: its analytics names (never rename them).
//   params     (p, a) => fills p, the round's analytics parameters, from a (the start function's argument).
//   products   the products it belongs to (docs/products-design.md): ['startgrind', 'hp']. Leave it out for
//              startgrind only.

const GAMES = {};
function game(id, d) {
  GAMES[id] = Object.assign(GAMES[id] || {}, d, { id });
}
const gameOf = m => GAMES[m] || {};
// whether a game is in the running product (no products field = startgrind only)
const gameIn = m => (gameOf(m).products || ['startgrind']).includes(PRODUCT);
// a field that may be a function: its value
const gv = (x, ...a) => (typeof x === 'function' ? x(...a) : x);
const isRound = m => !!gameOf(m).go;
const gameIcon = m => gv(gameOf(m).icon) || '';
const gameSVG = m => {
  const a = gv(gameOf(m).art);
  return a
    ? `<svg class="gart" viewBox="0 0 64 64">${a}</svg>`
    : `<svg viewBox="0 0 24 24">${gameIcon(m)}</svg>`;
};
// Study Hall, Casino and Run: the same analytics parameters (from their word set)
function wordParams(p, a, m) {
  p.word_packs = a.shift ? 'market_practice' : a.st ? 'surprise' : a.t ? String(a.t) : 'smart_mix';
  p.question_count = a.endless ? 'survival' : a.sn ? 'surprise' : a.n;
  p.game_parameters = 'show_word=' + (trkHide(m, 'word') || 'on');
}
// the options row most games share: show the word, or listen only
const OPT_WORD = [
  'word',
  'on',
  [
    ['on', 'On'],
    ['off', 'Off (listen only)']
  ],
  'Show the word'
];
const NOTE_WORD =
  'Listen only: the word is read aloud and shows after you answer. English questions are not affected.';
