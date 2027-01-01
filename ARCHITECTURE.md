# How Språkvind is built

A one-page map. If you are about to change something, find it here first.

Plain files, no framework, and no build step to run while working (the web copy gets one small build step on
Netlify: tools/build-dist.js, see "The web copy build"). The page loads the language files, then
37 small scripts in a fixed order. Every script's top-level names are shared, so a
function in one file can call a function in another.

## The map

```
index.html              The page shell: header, the game box (#stage), dialogs, settings drawer markup.
                        Links the 25 style files and loads js/boot.js. No game code in here.
languages/
  index.json            Which languages are built in, in picker order: ["es","de","fr","sv","ja","en"].
  meta.json             Every language's meta + word count, loaded at start-up for the language pickers (and
                        `sense`: which packs have Subtext / What fits? questions, window.PAL_META).
                        MADE by tools/check.js (it rewrites it when it is out of date; commit the change).
  <code>/language.json  One per language: meta, ui, shops, pet and witness lines, colours, sizes…; "packs" lists the
                        word pack ids in display order. THE SOURCE.
  <code>/first-round.json  The first round's questions, if the language has them ("firstRound": true in language.json).
  <code>/sense/<pack>.json  Subtext and What fits? questions (docs/sense.md); <pack>.notes.json is for review only
                        (never loaded, never copied to the web copy).
  <code>/packs/<id>.json  One word pack each: its group fields (id, t, en, native, ex, ic, hue, lv…) + "words".
                        How to add one: docs/adding-word-packs.md.
products/                The products (docs/products-design.md): one engine, one product per deployment.
  startgrind.json       Today's game: langRoot "languages", storageKey "palabritas". The default.
  hp.json               HP (Högskoleprovet): langRoot "products/hp/languages", storageKey "sprakvind-hp".
  hp/                   HP's content: languages/ (index.json, meta.json, sv-hp/ like languages/<code>/), gull/, icons/
                        (made by tools/make-hp-icons.sh from the gull) and manifest.webmanifest. hp.json also sets the
                        title, icons, manifest and header logo; tools/build-dist.js uses them for PRODUCT=hp.
js/
  boot.js               Picks the product (built copy: product.json; repo: ?product=hp, kept for the tab, else
                        startgrind) into window.PAL_PRODUCT, then loads every language folder and puts each back into the one-file shape (palabritas-language/1:
                        groups + words) in window.PAL_LANGS, then the scripts below, in order.
  core/                 The engine: data, state, rules, saving. No game-specific screens.
    languages.js        A language file turned into cards (buildLang): C, FAM, SHOPS, PACK, LANG, UIX; checkPack.
    strings-sv.js       The game's own text in Swedish, keyed by the English text ("#" a number, "*" any text).
    i18n.js             The base language: uiSv(), tr(), LOC(), langSub(); a page translator that shows the game's
                        text in Swedish while a pack with meta.base "sv" is active (content marked lang= is left alone).
    state.js            The saved state S, word boxes (Leitner), levels, record() after every answer (no level-up
                        pop-ups during games since Dec 2026). The chip ledger (S.cl per language): games change
                        chips only with earn(n) / spend(n), never S.chips directly (sync needs the totals).
    progression.js      Language pack progression (rules in its header): starter packs (PSTART), S.pg per language,
                        packOpen/openFAM/openC (Smart mix, Surprise, Library, Garden, header use only open packs),
                        a pick after a pack's first Solid (progCheck after end screens and leaving, not the Study Hall's; what opened: dnaTell), promotions'
                        packs (promoPacks), "Enable all language packs" (S.apk), packsMissing for Pet/Witness levels.
    moves.js            Word moves between packs (a pack split): a language file's "moves" carry saved progress,
                        unlocks, pack choices and the Market path over to the new card ids, once per language.
    games.js            The activities (GAMES): each game describes itself with game(id, {...}) in its own file
                        (tab, icon, sizes, options, keys, leave wording, analytics names); everything reads it.
    questions.js        Asking a word one way or the other, wrong options, speaking.
    starts.js           Starts with (Word Hunt, Casino): keep a game to words with certain first letters; rows with several on.
    sets.js             Set-up screens (SUI, setup()), building a set, progress bars, end buttons, the picked packs as pills (packPills).
                        Also the pack picker (pickTopic, setPickMany, tIds/tName: "verb+verb2" = several packs).
    replay.js           The replay list in the Casino and Run.
    navigation.js       Moving between games: switchTo, "Leave this set?", start().
    japanese.js         Kana <-> romaji, romaji under Japanese text, romaji typing.
    voiced.js           Her review of the voiced sentences and orders (Test mode): codes, Approve / Drop, Voiced only, export.
    kept.js             Voiced content kept on the device, also after a deploy: the button in Settings → Language (Download /
                        Refresh), the "newer" line, and trying again after a failed fetch (docs/pwa.md).
    economy.js          Chips: Casino payouts, the daily cap (CAP), playing for charity.
    audio.js            Speech: the browser's voice, else Claude's voice; beeps (the sound engine sleeps 5 s after a sound: battery).
    save.js             Saving: per-person database + this browser (localStorage "palabritas").
    sync.js             Sync across devices with a code, no login (Settings → Sync across devices; rules in its
                        header). The server is the sprakvind-sync repo (Cloud Run + Firestore), set as "syncUrl" in
                        products/<id>.json; without it the section is hidden. Merge rules: syncLang().
    keyboard.js         Keyboard shortcuts and the key legend under the game.
    analytics.js        Analytics on the public web copy only (sprakvind.netlify.app): GTM dataLayer events for rounds,
                        language, settings, kiosk, errors (list + GTM setup: docs/analytics.md),
                        and a page view per activity opened; loaded last.
  games/                One file per game. Each adds its set-up screen (SUI.<mode>) and its play loop.
    study-hall.js       Study Hall (mode "cards"): index cards, typing, end card, review pass.
    casino.js           The Casino ("bet"): bets, hot table, double or nothing, payout slip, reels.
    casino-sense.js     The Casino's other kinds of question (Test mode, but Subtext and What fits? are for everyone): fill in the blank, synonym, opposite, definition,
                        clue, mix, from a word's `more` field. One row on the start screen (S.hide.bet.kind, s.wk); a
                        language gets it with a line in WKASK. Chips count, word progress doesn't; no replay list.
                        Also Subtext and What fits? (kinds st, wf), whose questions come from casino-subtext.js.
    casino-subtext.js   Subtext and What fits? (docs/sense.md): fetches languages/<code>/sense/<pack>.json (the
                        packs meta.json lists), puts the questions on their words' cards, fills plugs and slots, six
                        answers; a right answer counts for its word (record), a wrong one does nothing.
    first-round.js      The first round (docs/first-round.md): 7 questions on the Casino's table or the Arcade's track (betGo and
                        runGo hand over when the set has `first`), which question comes next, the level (FR_CATS), saved in S.fr.
                        Started from the welcome screen; questions in languages/<code>/first-round.json, fetched then.
    after-round.js      The screen after the first round: the level, the situations (FR_NEEDS, saved in S.fr.need, change nothing
                        yet) and on to the Café (goCafe). Three designs.
    run.js              Run ("run"): the 8-bit side-scroller. Also holds GO = {cards, bet, run}. A random power-up
                        every 5 right in a row, a new world every 10 questions (RWORLDS), the optional ghost runner.
    market.js           El Mercado ("mkt"): shops with shelves, orders, tips. Goods shops get one fixed, sorted
                        12-item shelf per shift (pickShelf, SHELF_ORDER by emoji; "Which items": random / need most
                        practice); orders must fit it. Shop colour on buttons/progress bar during a shift (shopCol).
    market-types.js   The kinds of places (goods shop, mixed market, pharmacy; the services at the end of their own files):
                        each describes itself once with shopType(id, {...}), read by market.js. The fields are in its header.
    market-vary.js    Hand-written goods orders with another colour or number each time (mkVary); what stays as written.
    market-voiced.js  Voiced orders (Test mode): a goods shop's languages/<code>/voiced/market-<shop>.json joins its orders;
                      Voiced only On / All / Unapproved; the bubble says who talks, with Approve / Drop (core/voiced.js).
    (bad orders)      languages/<code>/voiced/bad_examples/market-<shop>.json: orders removed from the game (ids
                      x_<id>_<yyyy_mm_dd>, reason in "drop"); never loaded (the build copies only voiced/*.json), kept as
                      examples of what not to write. Never copy from them.
    market-dna.js     Generic DNA orders: languages/<code>/voiced/market-dna.json, written once per language with gaps
                      ({x:1}, {x:pl}, {x:3}) filled from the shelf; 35% of DNA customers in a shop with its own DNA orders.
    market-services.js  El Mercado services: booking desk and ticket office (forms), with the ticket
    market-fix.js     The fix-it service: WHERE / WHAT / (WHEN) rows and the 16-tool shelf; its check and words.
    market-fix-art.js The fix-it service's drawn pictures (rooms and things), shown for "@key" in fix.e.
    market-art.js     Drawn pictures for the goods shops' shelves, found by the item's emoji; goodsPic(). The drawing
                      style and how to add one: docs/market-art.md.
    market-art-shops.js More drawings: furniture, office, chemist's, clothes, toys & sports, the restaurant (RESTO_ART).
    market-art-wild.js  More drawings: the exotic animal shop.
    market-resto.js   The restaurant: the shift's menu (4 per course), orders with changes, the note card.
    market-harder.js  Customer levels Basic / Chatty / Decoy (start-screen switches, per language): goods shops, the mixed
                        market, the ticket office; the generated small talk and decoy sentences.
                        office's More options (extras TXTRA, meals TMEAL) and its Chatty / Decoy versions.
    market-adapt.js   The Market's Order type: Adaptive (the ladders, up/down) or types picked by hand, the proposals, labels' Auto.
    pet-witness-common.js  Shared by pet and witness: recording words, tiles, hearing lines.
    pet.js              Pocket pet ("pet"): meters, growth, wardrobe (PITEMS), room colours,
                        the four "How tricky?" levels (PLV, petPool) and the Wishes meter.
    witness.js          The witness ("wit"): statements, the sketch, the three levels.
    letterdrop.js       Letter drop ("drop", Test mode): the daily puzzle, a 7×7 grid with gravity where words vanish;
                        letter groups with points and Colour lab colours (LDCAT, ld-* slots), bombs, kept for the day;
                        word lists in data/letterdrop/ (README there: sources, licence). S.ld per language.
    signs.js            Signs ("sgn", Test mode, docs/signs.md): the small words in pictures. Three kinds of round on one
                        toggle: words, questions, the door. Content in languages/<code>/signs.json, fetched when its screen opens.
    three.js            Word Hunt ("thr", docs/three.md): its start screen (four ways to play) and Match 3, 8 x 7 blocks. Content in
                        languages/<code>/three.json, fetched when its screen opens; the symbols come from signs-art.js.
    verbs.js            Verbs ("vrb", Test mode, docs/verbs.md): one verb, a sentence for every person, put together from three
                        columns. Content in languages/<code>/verbs.json (es, de, sv, ja), fetched when its screen opens.
    verbs-mix.js        Verbs' fifth card, Mix: random verbs from the Library (verbs.json, list `more`), a random person and a third
                        word built from the packs' Verbs data (`vb`); the article / particle rules per language.
    verbs-picker.js     A small colour picker in hex, for Verbs' Adjust display.
    verbs-art.js        The themes of Verbs (VB_THEMES): drawn start pages and rooms for a round. Their boxes: css/38-verbs-themes.css.
                        Also Word Hunt's haunted house.
    verbs-heist.js      Heist, a theme of Verbs that plays Mix only: the city cut open, a vault's door as the safe place. css/45-verbs-heist.css.
    verbs-heist2.js     Heist 2: Heist with something hidden in every vault, behind shutters. css/47-verbs-heist2.css.
    verbs-mosaic.js     Mosaic, a theme of Verbs that plays Mix only: lays its pictures stone by stone (moLay). css/46-verbs-mosaic.css.
    pairs.js            Pairs ("prs", Test mode, docs/pairs.md): five words and five meanings or pictures; Casual and Tempo.
    pairs-socks.js      Laundry day, how Pairs looks: the socks, the line on the start page, above the board and at the end.
    pairs-letters.js    Letters in Pairs (Japanese only): the steps and rows, the picker that is also the chart, the record per letter (S.kn).
    hunt.js             Word Hunt's Survival, Tempo and Casual: find the word that fits the meaning, on the same board.
    hunt-art.js         Word Hunt's pictures: start pages (HP_WORLDS) and behind a game (HP_ROOMS: the Haunted house; the others when themes can be picked).
    signs-art.js        Its drawings, two tones each: 30 signs (SG_ART) and the 7 guests at the door (SG_GUEST).
    delivery.js         Delivery ("dlv", Test mode): the engine: jobs list (DV_JOBS) and unlocks, the start screen, the
                        route finder, the car, the timer, shifts of 4/7/12/20, the result chips (dvOne/dvSet/dvSeq →
                        vChips). Each job plugs in hooks (order, cur, tap, upd, stops, check). docs/delivery.md.
    delivery-goods.js   Delivery's Food delivery and Package courier jobs (orders, taps, panel, check).
    delivery-taxi.js    Delivery's Taxi job: the passengers (drawn people: dvtDraw), taxi orders, its taps, panel and check.
    delivery-bus.js     Delivery's School bus job: bus-stop orders, children to schools (taps, panel, check).
    delivery-amb.js     Delivery's Ambulance job: calls, the body to tap (dvaBody), its taps, panel and check.
    delivery-maps.js    Delivery's maps (roads, places, house numbers) and each language's order material (DLV_LANG).
    delivery-art.js     Delivery's map drawn in four looks (town, paper, satnav, toy): dvMapSVG().
    sentences.js        Trains ("trn"): the station start screen; order shuffled
                        word tiles into a pack's example sentence (the Library's pick when there is one).
                        4/7/12/20 trains or Endless (3 lives); the scene's time of day (SNTTOD, stage data-tod)
                        moves on every 7–10 trains in Endless. Mode in the start bar: Translate or Question (the
                        word's "q" question, its sentence the answer).
    trains-tricky.js    Trains' How tricky? (Easy/Medium/Hard/Expert): extra word carriages (stray words TR_STRAY, wrong
                        forms from TR_SETS and word paradigms) and the level unlocks (S.trp; Settings: S.tdo, S.tpp).
    trains-slots.js     Trains' slot swaps (Translate mode; docs/slots.md): a word's xs phrase swapped half the time
                        from its own list or languages/<code>/slots.json; the slot's other phrases as extra carriages.
    trains-syllables.js Splits a word into syllables for Word mode: rules per language, and TRW_FIX for words written out (all English chunks).
    trains-words.js     Trains' Word mode: a word's letters and syllables as carriages, the wrong
                        ones, its levels (S.trp.w); and the one retry after a miss that every mode has (sntRetry).
    trains-voices.js    The voiced sentences in Trains (mixed into Translate; Voiced only in Test mode, core/voiced.js): the played packs'
                        languages/<code>/voiced/<pack>.json, every length, who said it above the train, Approve / Drop.
    preview.js          Preview ("pvw", Test mode, laptops first): every Market word with its picture and sentences, read straight from
                        any language's files; Change / Redo / Note marks kept for the session (sessionStorage), exported
                        as JSON (sprakvind-review/1) for Claude or Gemini (docs/gemini-tasks.md, "Preview feedback").
                        "New pictures": redrawn pictures, old / new / richer side by side (data/preview-art.json).
    order-review.js   Order review (Test mode, Admin): the Market's voiced orders one by one, to Approve or Drop.
    coverage.js         Coverage ("cov", Test mode, laptops): which language content exists per pack and language, and where it
                        is used. Counts read live from the language files; the constructs, where they are used and notes
                        from data/coverage.json (kept by Claude). Tabs: Summary, Activities, Words, Activity content.
    garden.js           The garden ("col"): a bed per pack with at least one plant (a word right once), best words first; sort switch.
                        Laptops: the left panel's pick and status chips steer it; phones: its own row of pack levels.
                        Back on phones since Dec 2026: a waiting pick shows at its top there.
    gull.js             The gull (HP only, products/hp/gull/README.md): greets you, steals learned words while you're
                        away (at most 5), you win them back. Lines: the language file's "gull" section. S.gl per language.
    gull-art.js         gullSVG(): the gull drawn in SVG (copied from the syv repo, evolves separately).
  ui/                   Shared pieces of screen.
    flags.js            Flags as small SVGs (ticket office).
    header.js           Header metrics (paint), game tabs (tabs), the list of tabs (MODES, from GAMES), and hdrFit,
                        which keeps the header on one row (icon-only tabs, then compact metrics).
    tooltip.js          The quick tooltip for anything with data-tip / data-tipd (tabs, metrics, garden fold).
    answers.js          The result box, the four answer tiles and actRow (the row for Next / Check under a question);
                        fbHold/fbRelease (the result waits for Run's and the Casino's animations) and fbOverlay
                        (laptops/tablets: Run's and the Casino's result card + Replay list + Next over the scene/table).
    art.js              Drawn creatures and people (seeded by the word).
    plants.js           The garden's plants: every word is a flower seen from above (Growing blooms), seeded by
                        the word, so a new pack needs nothing here.
    sidebar.js          The overview beside the game (the Library): View by on top, then the folders: DNA first (the same
                        in every view), then the word packs by View by (Life area · Kind of word · Level; packFolders in core/sets.js). It is the pack picker (One · Many) on every screen:
                        on the Study Hall, Casino and Run set-up screens it picks this set; elsewhere
                        (Market, Pet, Witness, Kiosk, rounds) it changes the shared pick (panelPick in core/sets.js),
                        which Market, Pet and Witness ignore; the Garden shows what is picked there.
    toast.js            The small pop-up message.
    unlock.js           The "Pick a new word pack" picker (unlockOffer, styles in css/12-sets-dialogs.css) and the
                        waiting row at the top of the Library and the Garden (unlockRowHTML).
    palette.js          The Colour lab (test mode, laptops): named colour slots (PALS), presets (PPRE), saved palettes in
                        localStorage "sprakvind-palettes" (not in S), applied as CSS variables --p-<slot>.
    settings.js         The settings drawer: language picker, language files, switches,
                        and "Move your progress" (download / load a progress file, format palabritas-progress/1).
    alts.js             The designs being tried out (try/ branches, preview): round 1 2 3 buttons on a screen (ALTS, altOf, altDots),
                        kept on the device; hidden in Settings → Testing; never on the public address.
    welcome-art.js      The welcome screen's drawings: the evening street, the card and the cartridge, the wind with words.
    welcome-original.js The welcome screen as it was until 21 Dec 2026, whole, as design 0.
    welcome-town.js     Welcome designs 6 (with 6a–6c) and 9, the town: a map and a postcard.
    welcome.js          The welcome screen (first visit only): the first round in the Casino or the Arcade, or straight to the
                        Café, and the other languages. Three designs. Also the garden panel folding to a slim strip with its
                        round button (ovSync). Remembered in S: wel (seen), ovc (folded); the last activity S.lm is kept by
                        noteMode/lastMode in header.js.
    progress.js         The progress panel, opened from the logo on top of the game: streak and week (S.dy), flowers, the pack
                        closest to Solid, what's next, the pet. Three designs.
    progress-ideas.js   Progress panel designs 4–7 (concepts): situations you can handle, your town, Market level, this week vs last.
    focus.js            Focus mode (always on): during a round, class "focus" on <html> hides the side pane
                        and the header's tabs and metrics; ✕ Leave (or Esc) goes back to the start screen (focusLeave);
                        ✕ takes Settings' place, in Test mode it sits beside it.
    idle.js             Battery: pauses endless animations after 40 s untouched, starts them again at any touch.
  app/
    wiring.js           Start-up wiring: dialogs, observers, tab clicks, settings switches, reset.
    start.js            Start: load progress, apply the language, first paint, then the account's state.
css/                    26 files, loaded in this order (the order matters: later rules win).
  01-base  02-replay-list  03-header  04-settings  05-game-common  06-casino  07-run
  08-pet  09-witness  10-study-hall  12-sets-dialogs  13-layout  14-market
  15-garden  17-settings-footer  26-sentences  28-letterdrop  29-gull  30-delivery  31-preview  18-header-black  19-keyboard
  20-pet-room (the night room)  21-witness-sketch  22-romaji  23-welcome  32-first-round  40-after-round  41-progress  42-welcome-original  43-welcome-town  44-order-review  33-signs  34-three  35-hunt  36-three-start  37-verbs  38-verbs-themes  45-pairs  45-verbs-heist  46-verbs-mosaic  47-verbs-heist2  39-coverage  24-palette (the Colour lab)  25-focus (focus mode)
docs/delivery.md        Delivery: the design so far, what the draft has, and the ideas backlog.
docs/ideas-personalities.md  Ideas: 40 personality embryos (tone for sentences), to shortlist for the cast.
docs/voices.md           The voices for voiced example sentences: the pilot plan, weights, descriptions, changelog.
docs/content-map.md      Where every game's sentences, orders and questions come from, live / Test / preview, per language.
docs/sense.md            Subtext and What fits? (Casino question types, Following): the format, plugs, the notes file.
docs/slots.md            Slots: example sentences with a swappable phrase (shared lists per language, xs in a word), her design.
docs/ideas-words-and-characters.md  Ideas (not built): more per word, sentence tags, the house voice, the station-café cast, the assessment.
docs/adding-word-packs.md  How to add a word pack or words (written so a Claude chat with no context can follow it).
docs/pack-template.json A pack file to copy.
docs/shops-schema.md    The format of shops and services in a language file (ticket office: more, hard).
docs/market-art.md      The Market's drawing style (every shelf picture) and how to add a drawing.
docs/tile-art.md        The header tiles' drawing style (each game's `art`), the colours taken and how to draw one.
docs/pet-schema.md      The format of the pet part of a language file, with the full Spanish example.
docs/language-gaps.md   What some languages still lack (Japanese most often, e.g. no generated Market orders).
docs/dna.md             The DNA packs (small words): the four packs, their groups, the file format, what's decided.
docs/verbs.md           Verbs (Test mode): the rules, the word file, what's decided.
docs/theme-ideas.md     Themes that were drawn and tried out, what she said about them, and where the drawings are.
docs/pairs.md           Pairs (Test mode): the rules and what's decided.
docs/three.md           Word Hunt, with Match 3: the rules, the word file, what the numbers are based on.
docs/signs.md           Signs (Test mode): the rules, the content format, how to add a language, ideas.
tools/
  check.js              Validates every language (folder layout + the game's own checkPack) and keeps
                        languages/meta.json up to date. `node tools/check.js`
  voiced-ids.js         Gives every voiced sentence and order a stable id (docs/voices.md, "Codes").
  voiced-check.js       Checks the voiced files (format, ids, voices, shop items, the spread and tells of hard orders…; not the language). Exit 1 on errors.
  sense-check.js        Checks the Subtext / What fits? files (docs/sense.md: answers, gaps, plugs per gender, notes). Exit 1 on errors.
  build-dist.js         Builds the web copy into dist/ (Netlify runs it): one JSON per language, versioned folders.
  serve.sh              Serves the folder locally: `tools/serve.sh` then open http://localhost:8000
tests/
  smoke.py              Plays the games in a headless browser. Never runs without Stefanie's permission.
  card_ids/<code>.txt   Snapshot of every card id. Saved progress depends on these never changing.
  load_order.js         Checks that no script uses something from a later script while loading.
  first_round.js        The first round's category and next-question rules, in Node (nothing runs it).
  sync_merge.js         The sync merge rules and the chip ledger, in Node (nothing runs it).
  screens.py            Screenshots every screen, light and dark; compares two versions pixel by pixel.
.github/workflows/check.yml  Does the web copy build? On every PR and push to main.
.github/workflows/words.yml  check.js, on main, only when word files changed.
.github/workflows/startup.yml  load_order.js, on main, only when code changed.
.github/workflows/lane.yml   Fails a lang/ PR (Gemini's language work) that changes files outside languages/.
GEMINI.md               Instructions for Gemini (Antigravity): language content only, on lang/ branches with PRs.
docs/pack-backlog.md    New word packs to make (codes, levels, concepts, English starting words), for Gemini's New pack recipe.
docs/gemini-tasks.md    Gemini task recipes (Trains questions, Market orders, Order levels, Delivery, New pack), so prompts only give language and packs.
.prettierrc.json        Formatting settings (see Conventions).
```

Every file starts with a one-line comment saying what it holds. To find something:
`grep -rn "function name\|const name" js`.

## How loading works

1. `index.html` loads `js/boot.js`.
2. boot.js loads the product's config (`products/<id>.json`; `product.json` on the built copy). Its `langRoot` is
   where the languages are (`languages/` for startgrind) and its `storageKey` is where progress is saved. Games show
   only in their products (`products` in `game()`, `gameIn()` in core/games.js; none = startgrind). Build one product
   with `PRODUCT=hp node tools/build-dist.js`; check.js covers every product's languages.
3. boot.js fetches `<langRoot>/index.json` and `<langRoot>/meta.json` (every language's meta and word count), and
   then only the active language (?lang= in the link, else the last used one, else on a first visit English for a
   Swedish browser and Swedish for any other): its `<code>/language.json` and the
   pack files it lists (`<code>/packs/<id>.json`), in parallel. It puts that language back together in the
   one-file shape (`groups` + `words`) in `window.PAL_LANGS` (core/languages.js reads it as `BUILTIN`). Every other
   language is a stub there, `{meta, stub: true, words: n}`, until it is picked: `setLang` (ui/settings.js) calls
   `ensureLang(k)` (core/languages.js), which fetches it through `window.palLoadLang` (boot.js) while the
   language buttons show `aria-busy`. `langReady(k)` says whether a language is fetched. Code that switches the
   language must go through `setLang` or `await ensureLang(S.lang)` before `applyLang()` (progress import and
   the account's saved state do). Everything after this step, and language files players load themselves, only
   ever sees the one-file shape.
4. boot.js adds the scripts in the `SCRIPTS` list with `async=false`, so they run in
   exactly that order.
5. `app/start.js` runs third from last (then keyboard.js, then analytics.js) and starts the game.

They are **classic scripts, not modules**. All top-level `const`, `let` and `function`
names live in one shared space, as if the files were one long script. That means:

- Any function can call any other function, in any file, **when the game is running**.
- Code that runs **while a file loads** (outside a function) may only use names from
  **earlier** files in `SCRIPTS`. `node tests/load_order.js` checks this.
- Names must be unique across all files. The load-order check also catches duplicates.
- No `import`/`export`, no bundler. Edit a file, reload the page.

Because the page fetches its own files, opening `index.html` straight from disk does not
work in most browsers: use `tools/serve.sh`.

## The web copy build (Netlify)

Netlify runs `node tools/build-dist.js dist` (netlify.toml) and publishes dist/. The repo stays as it is; the
build only changes how the web copy is served:

- Each language becomes one file, `languages/<code>.json`, put together exactly as boot.js does, so the web copy
  fetches one file per language instead of one per pack. boot.js knows because the build marks its script tag
  `data-combined="1"`; an un-built copy (tools/serve.sh, the tests) loads the per-pack files.
- js/, css/ and languages/ go under `v/<version>/` (a hash of their contents) and index.html points there.
  netlify.toml lets browsers keep `/v/*` for a year (`immutable`); index.html gets Netlify's default (re-checked
  on every visit). So a repeat visit fetches only index.html, and a new deploy always brings a new version folder:
  never a stale mix. A file of an old version that's gone is a real 404 (a player who keeps an old page open past
  a deploy sees "could not be loaded… reload the page" when picking another language).
- boot.js finds the folder from its own address (`BASE`), so nothing else needs to know the version.
- GitHub builds dist/ on every PR and push to main, to see that it builds.

## How data flows

```
languages/es/ ──► buildLang() ─► cards C (id, word, translation, group)
                                    groups FAM, shops SHOPS, PACK (pet, witness lines)
                            │
          set-up screen (SUI.<mode>) ─► a set of cards ─► the game asks questions
                            │
                     record(card, ok) ─► S (boxes, stats, chips) ─► save()
                                                                     ├─ localStorage "palabritas"
                                                                     ├─ the person's database doc
                                                                     └─ the sync server, with a code
                                                                        (activity end / page hidden; core/sync.js)
```

- **Card ids** are `group id + word index` (a `_` is added when the group id ends in a
  digit), e.g. `fruta3`. Saved progress is keyed by them. **Never reorder or remove
  words**; add new ones at the end of their group.
- `S` holds everything saved. `S.L[lang]` keeps per-language parts (boxes, stats,
  set-up choices, high scores); chips, pet and settings are shared.
- Each game reads its own part of the language file:

| Game | Reads from the language file |
|---|---|
| Study Hall, Casino, Run | `groups`, `words` |
| El Mercado | `shops` (see docs/shops-schema.md), `sizes`, `colours` |
| Pocket pet | `pet` (see docs/pet-schema.md), `petItems` |
| The witness | `witness.cases` |
| Kiosk | `petItems`, `ui` (boosts were removed in Dec 2026, PR #5; their `boosts` / `boostsEn` data was dropped from the built-in languages in PR "Readable code, one file per word pack"; old custom files that still have them load fine) | (El kiosco itself was removed in Dec 2026, PR \"Remove El kiosco\"; pet clothes are bought in the Pet's Dress up; `petItems` and `ui.kiosk` are still used)

## Recipes

**Add a word pack, or words to a pack.** Follow docs/adding-word-packs.md. In short: a new
`languages/<code>/packs/<id>.json` (copy docs/pack-template.json or a pack of the same language), its id added to
`"packs"` in `languages/<code>/language.json`; new words only at the END of a pack. Then
`node tools/check.js`, `python3 tests/smoke.py --update-ids` (it refuses if any existing id is gone; new ids are
appended to the snapshot). No code changes. Memory hooks (`hk`) are optional.

**Add a language.** Copy a language folder to `languages/<code>/` and translate it (language.json and every pack).
Add the code to `languages/index.json`. Run `node tools/check.js`, then
`python3 tests/smoke.py --update-ids` (it records the new language's card ids).

**Add a shop or a service.** Add an entry to `shops` in each language file, following
`docs/shops-schema.md`. Shops with shelves run in games/market.js; forms (booking desk,
ticket office) in games/market-services.js; their styles are in css/14-market.css. A new kind of place (its own
panel, rules or screen) is one `shopType(id, {...})` in its own js/games/ file (fields: games/market-types.js); nothing
in market.js needs to know its name.
- `js/games/market-orders.js`: generated Market orders for the goods shops (frames, colour forms, number words, translations).
- `js/games/market-progress.js`: Market promotions (path, rules, start-screen status, locked next shop, promotion badge).

**Add ticket office options for a language.** Add `more` (≥ 25 orders with `f.x` / `f.meal`) and a
`hard` version to every order of its ticket office, as in `docs/shops-schema.md`. The toggles
switch on by themselves once the content is there.

**Add pet content or a difficulty level for a language.** Follow `docs/pet-schema.md`: verbs with
`lv` and `m` (and `face`/`act`), 2–3 lines per verb, `near` groups. A level unlocks for a language
as soon as it has verbs (with lines) for every level up to it.

**Add a game.** Pick a short mode name, e.g. `quiz`.
1. `js/games/quiz.js`: `SUI.quiz=(cfg,D)=>({html, ...})` for its set-up screen and a
   `quizGo(cfg)` play loop. Copy the shape of an existing game (sentences.js is a small one).
2. At the end of that file, describe it once with `game('quiz', {...})`: tab position, name, icon, tooltip,
   look, `go: 'quizGo'`, sizes, options, keyboard legend, leave wording and analytics names (`track`, `view`,
   `play`, `params`). The fields are listed at the top of core/games.js; every other file reads them from there.
   New analytics values go in docs/analytics.md, and she is told.
3. Add it to `SCRIPTS` in js/boot.js, after `core/sets.js` and before `app/wiring.js`.
4. Game-specific key handling (beyond the legend), if any, in `core/keyboard.js`.
5. Styles in a new `css/29-quiz.css`, linked at the end of the list in index.html.
6. No tests (see the top of CLAUDE.md).

**Change prices or payouts.** Casino daily cap and payouts: `CAP`, `WINS` in
core/economy.js. Pet items: `PITEMS`
- `js/games/pet-pictures.js`: one drawing per pet verb (40, same in every language) for picture-mode buttons (Pet → Advanced options → Buttons) and room props; `PICNEAR` keeps look-alikes apart.
and `RPP` in games/pet.js. Market tips: `tipRoll` in games/market.js.

**Add a setting.** Markup in the settings drawer in index.html; what it does in
app/wiring.js (switches) or ui/settings.js (language-related); its value goes in `S`
so it is saved.

**Change a colour, or bake in a palette from the Colour lab.** Colours that the lab can change are written
`var(--p-<slot>,<original>)` in css/ (e.g. `light-dark(var(--p-mk-bg,#fbefe2),#2a1c15)`); the slot list, with labels and
Original values, is `PALS` in js/ui/palette.js. To make a palette exported from the lab the new look, replace each
slot's fallback colour in css/ with the exported value (and its Original in `PALS`), then check with tests/screens.py.
Keep the old look viewable as a preset in `PPRE` (as "Original v1" was kept when Original v2, Dec 2026, baked in
WIP's Garden and Kiosk, and "Original v2" was kept when Original v3 baked in her WIP v5: near-black page, light pack
panel, white Market with purple accents; the fruit-stall picture uses the Market title colour). The baked look is listed as "Default" in the lab.
From 13 Dec 2026 old defaults are numbered "Default v1", "Default v2"… (her choice): Default v2 baked in the balanced
answer tiles and the deep teal Casino felt, and "Default v1" (preset key v3, the former Original v3) holds what they
replaced, via `PV1` in palette.js, which also gives every other preset those old values. Next time add a "Default v2"
preset and a `PV2` the same way. Status colours (Need, Emerging, Getting
there, Solid) are one set used everywhere, the pack panel included; don't add per-area status slots. Give the other presets the old values of the baked slots they didn't set, so they keep
their look. The game has one look (light) in both OS modes (`color-scheme: light` in 01-base.css), so `light-dark()` always
takes its first value; new colours need no dark value.
Slots ending in a suffix like `-a045` are see-through copies the lab works out (rgba with that alpha). A new slot: add
it to `PALS` (and Swedish labels to strings-sv.js) and use `var(--p-<id>,<colour>)` where the colour is.
Per activity, `body[data-m=<mode>]` (set in tabs(), ui/header.js) carries the page and pack-panel colours (24-palette.css).

**Hover styles.** Write every `:hover` rule inside `@media (hover:hover) and (pointer:fine){…}`: phones and tablets get no
mouse-overs (the quick tooltip in ui/tooltip.js also ignores touch).

**Change how something looks.** Find the file in css/ by its name; each starts with a
comment saying what it styles. Later files override earlier ones, so a rule in
20-pet-room.css beats one in 08-pet.css.

## Conventions

- **Formatting:** Prettier, settings in `.prettierrc.json` (110 columns, single quotes). After editing, run
  `npx prettier --write "js/**/*.js" "css/**/*.css"` (or just the files you touched). Long HTML/SVG template
  strings stay on one line on purpose: breaking them would change the markup.
- **Names:** short names are fine for locals. Shared top-level names live in one space across all files, so
  they must be unique (load_order.js checks). New shared names: say what they are (`pickActive`, `shopGroups`).
  Never rename a key of `S` (saved progress) or a pack/card id.
- **Comments:** one line above anything non-obvious; each file starts with `// path: what it holds`.
- **Glossary** of the short names used everywhere:

| Name | What |
|---|---|
| `S` | The saved state (core/state.js `fresh()` lists every key). `S.L[code]` holds the per-language parts. |
| `C` | Every word of the active language as a card: `id`, `o` (its pack id), `es` (the word itself, in ANY language), `en` (its meaning), `t` (type), `x` (example pair), `hk`, `nt`. |
| `FAM` | The word packs ("families", `groups` in a language file): `id`, `en`, `es` (native name), `ic`, `hue`, `lv`, `ex`, `perk`. `fam(id)` finds one. |
| `PACK`, `LANG`, `UIX` | The active language file, its `meta`, its `ui` names. |
| `SHOPS`, `COLS`, `SIZEW` | The Market's shops, colours and sizes. |
| `mode` | The open activity: `cards` Study Hall, `bet` Casino, `run`, `mkt` Market, `pet`, `wit` Witness, `col` Garden (`shop` was the Kiosk, removed Dec 2026). |
| `inProg` | The mode whose round is running (null on set-up and end screens). |
| `SUI.<mode>` | A game's set-up screen; `setup(m)` shows it, `setupOf(m)` is the saved choice. |
| `GO`, `cardsGo`/`betGo`/`runGo`, `mktGo`, `petGo`, `witGo` | Start a round. |
| `sv` | The running Market shift. `RL` the replay list. `parked` a round paused while the kiosk is open. |
| `record(card, ok)` | After every answer: moves the word between boxes, stats, perks. |
| `box(id)`, `due(c)`, `wordLv(c)`, `status(packId)` | Leitner box of a card; whether it is due; need/shaky/getting/solid for a word or a pack. |
| `paint()`, `paintMini()`, `look(v)` | Repaint the header metrics; the pack list beside the game; the stage's look. |
| `t` in a set-up cfg | `''` Smart mix, `'*'` Surprise, `'verb'` one pack, `'verb+verb2'` several (`tIds`, `tName`). |

## Tests

| Command | What | Time |
|---|---|---|
| `node tools/check.js` | Every language and pack is valid. Only when word files changed | 1 s |
| `node tests/load_order.js` | No script uses a later script while loading (needs `npm install --no-save acorn`) | 1 s |
| `node tests/sync_merge.js` | Sync merge rules and the chip ledger | 1 s |
| `python3 tests/smoke.py --quick` | Spanish only, every game once. Never without Stefanie's permission | ~20 s |
| `python3 tests/smoke.py` | Every game in every language. Never without Stefanie's permission | ~100 s |
| `python3 tests/screens.py` | Screenshots for comparing before/after a refactor | a few minutes |

The smoke test needs Python Playwright with Chromium.

### Analytics (web copy only)

The Google tag (`GTM-K3CKKF6V`) is loaded by a small inline script at the top of
`index.html`'s `<head>`, but only when the page runs on a host listed there
(`sprakvind.netlify.app`). Inside Claude nothing loads. `js/core/analytics.js`
pushes flat events to the GTM `dataLayer` (`track(name, params)`; every push carries every key in `TRACK_KEYS`).
It wraps the games' start functions (game_start), `bindEnd` (game_completed), `askLeave` (game_exited),
`setup` (game_setup_view), `setLang`, `openSettings`, `casPay`, `progApply`, `storePack`, and listens for
pagehide/hidden (game_abandoned) and errors (js_error); the kiosk and the pet call `track` for purchases and
items put on. The full list, the parameter names (fixed: her GTM uses them) and the GTM/GA4 setup:
docs/analytics.md. Tested by `events_suite` in tests/smoke.py. To add a host, e.g. a custom domain, add it
in both places.

Page views: every time a different activity opens (or the welcome screen), the
same file sets the tab title to "Språkvind – <activity>", changes the address to
`?view=<slug>` with `history.replaceState`, and pushes
`{event: 'virtual_page_view', view, page_title, page_location, page_path}` to the
GTM `dataLayer`. Slugs: pet, study_hall, run, casino, market, witness, garden,
kiosk, welcome. The same view twice in a row counts once, and `?view=` never
chooses the activity on load (the remembered last activity does). In GA4, the
data stream's enhanced measurement setting "Page changes based on browser history
events" (on by default) turns each address change into a page_view. Use that OR
a GTM trigger on the `virtual_page_view` event that sends a GA4 page_view, not
both, or every view counts twice. No banner yet: fine for a private test; add a consent banner
before sharing the web copy widely in the EU.

## Recipe: a language file with a Swedish base (Svenska → English)

- A pack with `meta.base: "sv"` uses the same fields as every other pack, but its meaning side is Swedish:
  word meanings `en`, the second item of each `x` pair, notes, group names, perks, shop `en` names and
  order translations are Swedish; the words, sentences and names to learn are English. Memory hooks may be left out
  (the garden then shows none for those words).
- While such a pack is active, `<html lang>` is "sv" and core/i18n.js translates the game's own text on the page through
  core/strings-sv.js. Anything inside an element with its own `lang` (the words being learned) is left alone, so keep
  marking content with `lang="${LANG.code}"`.
- New game text: write it in English as usual, then add its Swedish to core/strings-sv.js. Text built from pieces works
  when the key uses "*" for the pieces (e.g. `"Visit *": "Hälsa på *"`); a piece that is itself a known text, or a
  language name, is translated too. Code can call `tr('…')` directly, e.g. for labels it lowercases or joins.
- Dates: use `LOC()` for the locale (sv-SE or en-GB).

**Installable app (PWA).** `manifest.webmanifest`, `icons/` (made by `tools/make-icons.sh`) and `sw.js` at the site
root; `tools/build-dist.js` copies them and stamps `sw.js` with the deploy's version; `js/boot.js` registers it on the
built web copy only. Opens without an address bar. See docs/pwa.md.
