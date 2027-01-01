**STOP: no coding before Stefanie has said OK (her rule, 15 Dec 2026). This wins over everything else in this repo.**

- Any message that starts with ! means that you may not commit ANYTHING to github until a message appears that starts with !END.
- When !MODE is active. Claude needs to begin every reply with !MODE and should NOT put additional words related to that and not make further reference to !MODE in the replies themselves. It is sufficient with !MODE for Claude to demonstrate its understanding.
- If Claude every violates this I will cancel my subscription.

- **"Rogue" in this file is not meant in a charming way.** It means Claude is doing something Stefanie has strictly
  prohibited. Don't do it, whatever the reason; if it seems needed, stop and ask her first.
- Starting to code needs her clear OK in the chat for that piece of work. That includes editing files, commits, pushes
  and branches, however small the change is.
- An idea, a question, a wish list or "can we…" is not an OK. Discuss it, ask your questions, then wait for her OK.
- Her OK covers what was agreed and nothing more. Anything extra: ask again.
- Background coding (agents, forks, subagents, scheduled jobs) without her OK is just as forbidden.
- Once she has said OK, finished and tested work may go straight to `main`; not everything needs a PR.
- **Writing a test for a Test mode feature is a rogue activity: strictly prohibited** (her rule, 16 Dec 2026). We are still working out how it
  should behave, so a test only breaks when she changes her mind, and it wastes her tokens. That goes for tests/smoke.py and
  any other automatic test. Tests come when a feature has left Test mode.
- **Test only what is necessary.** Anything more without her OK is rogue. In practice:
  - A green check on GitHub is enough. "Merge" means merge: no test runs, no trial merge, no playing it through first.
  - Never test the same thing twice, and never test what she says is already tested.
  - **The play-through (tests/smoke.py) never runs without her permission. Literally never.** Not parts of it either.
  - **Word files** (`node tools/check.js`): only when a word file changed. Period.
  - **Start-up order** (tests/load_order.js): GitHub does it, on a commit to `main` or when a PR is merged, and only when code
    changed. Design, layout, colours and language files don't need it. Don't run it in the chat.
  - Never play a game that wasn't changed. Never play more than one language, unless the structure of the languages changed.
  - After a change: at most one short look at what you changed. Colours, texts and docs: nothing.
  - It costs her tokens (16 Dec 2026: a session re-tested two green PRs when she had only said "merge").
- Why: on 15 Dec 2026 a session coded and pushed a big Market change she had not agreed to. She calls that going rogue.

# Notes for Claude working on Språkvind

Read `WORKFLOW.md` first: `main` is finished, tested work, ready for the owner to deploy.
Read `ARCHITECTURE.md` next: it is the map of every file and has recipes.

## What this is

A web game for learning vocabulary in Spanish, German, French, Swedish and
Japanese. The repo is the source of truth; players use the web copy (sprakvind.netlify.app), which the owner
deploys herself from `main`. Plain files,
no build step while working (Netlify runs tools/build-dist.js for the web copy: one file per language, long-cached
versioned files): `index.html` (shell), `js/` (45 classic scripts loaded in order
by `js/boot.js`), `css/` (25 files), `languages/` (one folder per language, one JSON file per word pack).
Modes: Study Hall, Arcade (was Run), Casino, Trains (sentences, games/sentences.js), El Mercado (shops and services; the pet & farm
shop, the exotic animal shop, the toys & sports shop, the fix-it service and the restaurant since Dec 2026), Pocket pet,
Witness, Garden. (El kiosco was removed in Dec 2026 in its own PR, "Remove El kiosco", so it can be brought back;
pet clothes are bought in the Pet's Dress up, like room colours.)

- The Claude artifact (https://claude.ai/artifact/RwMLgqxhJqRkdyVBDpCBia, slug
  `c9f206aa-8018-4737-bac6-9954041c867b`) is **no longer updated**: it stays at its last version,
  1796904024-8fd3, unless the owner asks for an update (see "Only when she asks for an artifact update" below).
- Language data: `languages/<code>/language.json` + `languages/<code>/packs/<id>.json`, listed in
  `languages/index.json`. These are the source; edit them directly. `languages/meta.json` is made by
  `node tools/check.js`; lang/ PRs leave it out and `.github/workflows/words.yml` commits it on `main` (18 Dec 2026);
  a direct change to `main` may commit it. Start-up loads only the active language; others load when picked.
- **New word pack or new words** ("here is a new word pack" + a file): follow `docs/adding-word-packs.md`.
  No code changes needed; memory hooks are optional.
- Shop/service data format: `docs/shops-schema.md`. Market pictures (every shelf is drawn, no emoji): the style and
  how to add one are in `docs/market-art.md`; a new shop item gets a drawing.
- When a feature skips a language (often Japanese), add a line to `docs/language-gaps.md` (from 12 Dec 2026).
- Coverage (Test mode, games/coverage.js; her rule, 18 Dec 2026): its counts come live from the language files, the rest from
  `data/coverage.json`. When a construct (a kind of language content), a game's use of one, or a recipe in
  `docs/gemini-tasks.md` changes, update `data/coverage.json` in the same change (constructs, `where`, notes, `recipes`).
- Language content can come from Gemini (Antigravity, 13 Dec 2026): it works on `lang/...` branches and opens PRs, by
  `GEMINI.md`; the `lane` check (.github/workflows/lane.yml) fails a lang/ PR that changes anything outside
  `languages/`, `tests/card_ids/` and `docs/language-gaps.md`. Its PRs list "Needs app work" for Claude to pick up.
  Task recipes for its prompts: `docs/gemini-tasks.md` (Trains questions, Market orders, Order levels, Delivery, New pack); add new ones there.
  Open lang/ PRs are merged with the recipe "Merge lang PRs" there (her OK, 18 Dec 2026). New packs come from
  `docs/pack-backlog.md` (codes P01…; English first, then each language); a new pack id needs a pack icon (js/core/sets.js; how to draw one: docs/adding-word-packs.md, "Icons").
  Gemini never sets `"sell"`. When she says "Gemini added words to pack X (or made pack Y), check it for readiness and
  then make the pictures": review the content (accuracy, theme, `x`/`q`), run check.js and `--update-ids`, agree with
  her which words to sell, then set `"sell": 1`, draw them (docs/market-art.md) and run `tools/make-order-gloss.py`.

## Naming

The game is called **Språkvind** (shown to players) / **sprakvind** (repo, URLs, file names). It was called Palabritas: the internal storage keys (`palabritas` localStorage key and db doc, `palabritas-pack:`) and the language file format id `palabritas-language/1` keep the old name on purpose. (The GitHub repo itself is now `stefanieeriksson/sprakvind`.) Never rename those, or saved progress and custom language files stop loading.

Game names (Dec 2026): players see **Arcade** (was Run), **Casino** and **Witness** (no "The"), and **Market** as the
English market name; in Swedish Arkaden, Kasinot, Vittnet. Only the shown names changed: the ids (`run`, `bet`,
`wit`), file names, state keys and analytics names stay, so older notes saying "Run" mean the Arcade.
**The Arcade has no timer** (her words, 20 Dec 2026; it keeps being assumed): it plays almost like the Casino, with lives
and points instead of betting. The little runner and the side-scrolling are styling only.

## Rules

0. **Don't lie** (her rule, 13 Dec 2026). Never say something is done, pushed, merged or on `main` without checking it
   first: `git fetch` and look at `origin/main` on GitHub. Always show push output; never hide it. If you don't
   know, say so. Why: she deploys when told something is on `main`, and each deploy costs 15 Netlify credits (her plan: 80
   deploys a month for 20 USD, so 0.25 USD a deploy), so a wrong "it's on main" wastes a deploy and her money.
1. Keep the split: a game's code goes in its own `js/games/` file, shared code in
   `js/core/` or `js/ui/`, styles in the matching `css/` file. Start every new
   file with a one-line `// path: what it holds` comment and add it to
   ARCHITECTURE.md. A new script goes in `SCRIPTS` in `js/boot.js`.
2. Word files changed? `node tools/check.js` before it goes to `main`. Nothing else is required (see the top of this file).
3. Saved progress uses card ids built from group id + word index (groups whose
   id ends in a digit get an `_`). Never reorder or remove existing words;
   append new ones at the end of their group, then run
   `python3 tests/smoke.py --update-ids`. Moving words between packs needs a `moves` list (js/core/moves.js;
   Dec 2026: Animals → Pets & farm + Wild animals, Home → Household + Home + Furniture). Don't change the localStorage key
   `palabritas` or the shape of the saved state without a migration.
4. Code style: Prettier (`.prettierrc.json`); see Conventions in ARCHITECTURE.md.
5. Claude never deploys or publishes anything: no Netlify deploys, no artifact publishes (unless she asks).
   When `main` has new finished work, tell her it is ready to deploy. Netlify production deploys cost credits
   (15 each). Since Dec 2026 `netlify.toml` cancels every automatic production build (`[context.production]
   ignore`), so pushes and PR merges never deploy, on either project (Språkvind, HP); she deploys by hand from
   Netlify. Keep `[skip netlify]` in commit messages anyway (belt and braces), never remove the ignore rule, and
   batch work into as few pushes as possible.
   Free preview: when she asks to "update preview", MERGE `main` (or the `try/` branch) into `preview`. **Never overwrite it, never
   `--force`** on `preview` or `main` (her rule, 31 Dec 2026: a trial of hers fell out of preview when a chat copied `main` over it):
   what is on preview stays there until she says it can go. The top commit must have no `[skip netlify]` (Netlify skips the build
   otherwise, and our commits carry it): `git fetch origin && git worktree add --detach /tmp/pv origin/preview && cd /tmp/pv &&
   git merge --no-ff -m "Preview build" origin/main && git push origin HEAD:refs/heads/preview`. A conflict: keep both sides; if that
   isn't possible, stop and ask her. Refused push: fetch and merge again. Then check that preview holds both `main` and the trials.
   **`main` and `preview` hold the same** (her rule, 31 Dec 2026): work she has approved goes on both, language content too, so after a
   merge to `main` update preview as well (once per batch, not per PR). Nothing she has seen working may go missing from either.
   Netlify builds preview--sprakvind.netlify.app as a branch deploy (no credits). See WORKFLOW.md.
6. Work that isn't finished goes on a `try/<name>` branch with a PR; merge it (as a merge commit) when it
   is done and the checks pass.
7. Accuracy of language content matters more than quantity: write it, then do a
   separate review pass, and replace anything doubtful.
8. Don't make screenshots or before/after pictures for the owner unless she asks
   for them; check visuals yourself as needed.

## How the owner likes to work

- **Ask before any background job.** Never start a background agent, fork or subagent without asking her first and
  getting a yes. Once she has said OK, do small changes yourself, straight to `main`. Only real features get a `try/`
  branch and PR. Colours: no tests.
  She watches her weekly token use closely: keep work and replies lean.
- She checks changes herself on the web copy after she deploys. Keep replies short and plain;
  no recaps of steps.
- Laptops (about 1100 px and up) come first, but phones are supported now.
  Phone mode is not 100% great yet, but it is much better than it was. Below
  760 px (`PHONE` in js/ui/header.js): no garden side panel; the Witness is hidden unless the pet's test mode is on
  (`phoneOff`); the Market shows, with its goods shops and the mixed market only (services need test mode there,
  `phoneServOff` in games/market.js); the five
  trackers sit at the top of the Pet page instead of the header (`statsPlace`);
  Run and Casino keep their start button stuck to the bottom of the screen, and
  their Next button sits over the scene or table; and `html,body` never scroll
  sideways. Check every visual change at 390 px wide as well as 1366 px.
- One look: the game is always light, whatever the device's light/dark setting (`color-scheme: light`, Dec 2026).
  Don't add dark-mode colours.
- End screens (every activity): what was unlocked stands at the top (promotion, new word pack, new Trains level; records and
  bonuses stay with the results; her choice, 17 Dec 2026). Then "Play again" (the same set, or what was picked in the left
  panel since), "Play it now" on a new pack's banner (one round; only in games that can choose their packs), the game's own extra when there is one (the replay
  list, the Study Hall's missed cards), and "Exit" (back to that activity's start screen). No "New set" there.
- Laptops/tablets: in Run and the Casino the result card, with Replay list and Next under it, sits over the right of the
  scene / table (full width below 1000 px), and appears only once the animation is done (fbHold/fbOverlay in ui/answers.js).
- Colour lab (test mode, laptops; js/ui/palette.js): she tries colours there and may hand over an exported
  palette (format sprakvind-palette/1) to bake in; see the recipe in ARCHITECTURE.md. Keep it working when
  changing CSS colours: write new colours as `var(--p-<slot>,<colour>)` where a slot exists.
- Small visual tweaks: once she has said OK, do them directly (no background job),
  commit. Batch related tweaks into one push.
- Games describe themselves once (Dec 2026): `game(id, {...})` at the end of their own file, read by everything else
  (core/games.js lists the fields). Don't add per-game lists elsewhere.
- Simple changes: once she has said OK, commit straight to `main`, no `try/` branch or PR. Bigger
  features still go on a `try/<name>` branch with a PR.
- Keep token use low: open only the files the change needs (use ARCHITECTURE.md
  to find them), and don't view screenshots unless a visual bug needs it.
- Player-facing text says "correct", never "right", for an answer (her rule, 31 Dec 2026).
- Player-facing text around the game (welcome, tooltips, settings) is in English,
  except for the Svenska → English pack (`languages/en.json`, `meta.base: "sv"`):
  with that pack active the whole game is in Swedish via js/core/i18n.js and
  js/core/strings-sv.js. New player-facing text needs a Swedish entry in
  strings-sv.js too. In en.json, fields that hold English in the other packs
  hold Swedish. Don't give example words in a language she didn't ask about.
- Game rules she chose: one best run (`S.bests.all`) for every Run length,
  Survival included; Survival is Run's first option and default. The pack
  choice (Smart mix, Surprise, packs, One/Many) is shared by the Study Hall, the
  Casino and Run (`shareT` in js/core/sets.js); set sizes stay per game. Read
  aloud defaults to Word (`palReadAloud`).
- Per language (PERL in core/state.js, Dec 2026): word progress, set-ups, bests, Market promotions, Casino day, charity and
  the streak. Shared by every language (13 Dec 2026, her choice): ONE pet with its room and wardrobe, and ONE chip pot
  (PSH, kept in S.L['*'] so sync carries them).
- Pocket pet (Dec 2026): stages Newborn (in a basket, visit days 1–3), Baby from day 4, Small 7, Half-grown 14, Grown-up
  30. The colour is picked once (Change colour only in test mode); a new pet starts with a random colour, name (PNAMES)
  and pronoun. Advanced options → "Swap <name> for a new pet": a goodbye screen (it waves), progress stays, its things
  are handed down or not; old pets are kept in S.room.past for a photo wall (not built yet). The Pet's header icon is
  your own pet at its real age (no clothes).
- Language pack progression (core/progression.js, rules in its header; her new start, 17 Dec 2026): a language starts with Café,
  Numbers and the first DNA groups (docs/dna.md); DNA groups open the next ones in a fixed order; the Study Hall never opens anything;
  a pack's first Solid earns a pick (picker after the activity, or "Later" → a row atop the Library/Garden);
  Verbs 2/3 in order; Market promotions bring the shop's packs; Pet levels 2–4 and Witness Medium/Hard need their
  packs, the Witness itself People + Colours + Adjectives; locked packs in play are grey in the Library; "Enable all language packs" (Settings, S.apk) opens everything. No level-up pop-ups during games.
  Smoke tests set S.apk (progression_suite tests the locks).
- DNA (16 Dec 2026, her design; docs/dna.md): the small words in four packs (Who & What, Action, Place, Time & Measure, Plot
  Twist) with groups inside (`parts` / `grp`), in all six languages, replacing Basic and Twist. A set can be one or more
  groups (`dptm:often`). Groups differ per language on purpose.
- Test mode (Settings, S.petTest; was the pet's dress-up test switch): games still being tried out can be
  switched on under Settings → Games in the header (with a pill: test = being worked on; WIP = on hold, no plan to take it up now:
  Signs, Letter drop; Admin = her own tool: Preview), only with it on (S.tg; off by default, her choice, 16 Dec 2026):
  Signs (docs/signs.md), Word Hunt (docs/three.md: Survival, Tempo, Casual and Match 3, which was Three in a row), Verbs (docs/verbs.md), Letter drop (games/letterdrop.js,
  the daily puzzle; word lists in data/letterdrop/, copied by tools/build-dist.js) and Delivery (games/delivery*.js;
  plan, decisions and backlog in docs/delivery.md; each language's material in its language file, "delivery").
  Smoke: testmode_suite.
- Preview (Test mode, games/preview.js; her design, 15 Dec 2026): her tool for checking the Market's words, pictures and
  sentences. She marks Change / Redo (with notes) and exports a JSON file (`sprakvind-review/1`). When she hands one over:
  docs/gemini-tasks.md, "Preview feedback". It doesn't need to work well on phones (her call). A new kind of shop or
  service, or new generated sentences, must be added to its `pvData` / `pvTemplates`.
- Battery (15 Dec 2026): endless decorations pause after 40 s untouched (ui/idle.js, her choice), the sound engine sleeps
  after 5 s, game timers stop when no round runs. Don't put a CSS transition on something a timer moves all the time.
- No boosts any more (removed Dec 2026, in its own commit on the try/focus-mode-kiosk PR, so it can be
  reverted): chips buy pet items and room colours. Every Run counts for the best, whatever packs.
- Phones and tablets get no mouse-overs: every `:hover` rule sits in `@media (hover:hover) and (pointer:fine)`.
- Phones have the Garden again (Dec 2026, for pack picks). Run and Casino cards show no "due" counts. Study Hall (laptops/tablets): Smart mix,
  Surprise me, Selected packs (picked in the left panel, removable chips there); phones keep the family list.
- Library views (her design, 20 Dec 2026; `packFolders` in js/core/sets.js): View by sits on top of the list (no "Word
  packs" heading). DNA is always the first folder and the same in every view; its four packs open to their groups by a
  chevron on the left (closed at first, remembered: S.mDna). The word packs sit in the other folders, by **Life area** (default; the pack's `area`), **Kind of word** (its `t`: Nouns, Verbs, Adjectives, Adverbs,
  Pronouns, Other) or **Level** (its `lv`: Starter, Everyday, Confident, Advanced; no A1–B2 tags shown). The view is
  remembered (S.mView), folders are closed at first except the one with the current pick, then as they were left
  (S.mFold); a status chip or In play opens them all. The Garden (sorted as in the Library) and the pack picker follow
  the view. Order inside the folders (`packSorted`, S.mSort; four round buttons right of View by, no dropdowns): ↓ progress
  most learned first, ↑ weakest first (default; both then by area), 1 by area, 2 by kind of word (both then most learned
  first); a series (Verbs, Verbs 2, Verbs 3) stays together in order. DNA keeps its fixed order.
- Picked packs look the same everywhere (her standard, 31 Dec 2026): Word Hunt's pills in the Library's stage colours, a click
  takes one out (`packPill` / `packPills` in core/sets.js, `.pkpills` in 05-game-common.css). Used in Word Hunt, Study Hall
  (laptops/tablets) and Trains; the Casino and Arcade keep their own pack grids.
- The left pack panel only picks packs (shared by Study Hall, Casino and Run; Market, Pet and Witness ignore it);
  it never navigates to the Garden. On the Garden page it steers what is shown (her design, 16 Dec 2026): the picked packs,
  or every pack you have started; never seeds or packs without a started word. Phones have pack-level chips there instead.
- Focus mode is always on (js/ui/focus.js, no setting): during a round only the game and a header with Språkvind and ✕, in Settings' place
  (in Test mode ✕ sits beside Settings; her call, 21 Dec 2026).
  Leaving is the same in every game (21 Dec 2026, her call): ✕ (no word on it) or Esc, back to that game's start screen, with a question only
  when something has been answered. The logo never takes anyone out of the game: between rounds it opens the progress panel
  (ui/progress.js), during a round it does nothing.
- New start (21 Dec 2026, `try/new-start`): the welcome screen shows on a first visit only; the language comes from ?lang= in the
  link, else the browser. Designs being tried out have the same content in the same place and only look different, picked with
  round 1 2 3 buttons on the screen (ui/alts.js), as in syv.
- Market goods shops: one fixed, sorted 12-item shelf per shift (orders must fit it; `tools/market-coverage.js` shows
  where more orders would help). She likes hand-written orders: longer ones, a bit silly, with oddly specific inane details, are welcome (55 added
  12 Dec 2026, all six languages). "Next customer" sits in the speech bubble
  (laptops/tablets); the shop's colour is on its buttons and progress bar during a shift. Shelf labels default Off.
- Trains (Dec 2026): Mode Translate / Question (questions in every pack of every language, ja since 13 Dec 2026 via Gemini) and How
  tricky? Easy/Medium/Hard/Expert (games/trains-tricky.js, rules in its header): unlock with one perfect game of 4, 7,
  12, 20 at your top level; Word mode (30 Dec 2026; every language since 31 Dec 2026, English in word chunks, Japanese in kana; games/trains-words.js,
  rules in its header: spell the word out of letters and syllables; a new English word gets its chunks in TRW_FIX, games/trains-syllables.js) has levels of its own. Every mode has one retry after a miss; only first tries count.
  Second try (her rules, 31 Dec 2026; rules in the header of trains-words.js): correct pieces turn green and stay, the rest goes back, with
  one slot for every missing piece; if an extra piece was the only mistake, a correct one beside it goes back too, so there is
  always a slot to fill. After a second miss the answer shows in one row (fixHTML): green correct, dashed grey missing, small above it
  what you put there (red doesn't belong, amber wrong place). The same where a word is built in the Casino (the 4th chip; second
  try: chips back, no win, no word progress) and the Study Hall (Write it; second try: no progress either way).
  The start page never moves when Mode or How many? changes (her rule, 31 Dec 2026): greyed, not hidden; the start bar stays at the
  bottom of the window with the same height.
  "Open all difficulties" (S.tdo, nothing counts while on) and "Unlock per word pack" (S.tpp)
  in Settings.
- Out of Test mode since 31 Dec 2026 (her call): the voiced sentences in Trains (Translate: about half the time for a word that has
  them; no Voiced only, Skip or Approve / Drop there any more, she reviews them later in other ways) and the Casino's Subtext and What fits? (its other kinds stay).
- Market promotions (games/market-progress.js, rules in its header): start at the Café and earn the next shop (one
  perfect shift of each size: XS, 7, 12, 20, Surprise; max one promotion per 48 h; "Harder promotion" also needs the
  shop's packs Solid). The start screen shows only earned shops + the status + the locked next shop; "Open all markets"
  (Settings) shows all, and while it is on shifts don't count toward promotion (13 Dec 2026, her choice; Delivery's
  Unlock all maps / jobs work the same). Phones stop at the Mixed market. Progress is per language in S.mk.p. Smoke tests set S.mopen.
- Market orders (goods shops, not services): most are generated (games/market-orders.js: frames, colour forms and
  rules per language; es, de, fr, sv, en; not ja), the hand-written ones in the language files still come up (40%).
  After adding shop items run `python3 tools/make-order-gloss.py` (the translation tables). Customer levels (13 Dec 2026,
  her design; games/market-harder.js, rules in its header; replaced "Harder sentences"): Basic always; start-screen
  switches per language add Chatty and/or Decoy (one on: 35% of customers, both: 65%); orders carry `"lv"` (none = basic;
  docs/shops-schema.md). Goods shops, the mixed market and the ticket office (its `hard` versions, More options stays its
  own switch). Decoys: mostly other shelf items with varied excuses (allergic, kids don't like it…), some numbers.
- Market Order type (her design, 22 Dec 2026; games/market-adapt.js, rules in its header; the bar in games/market-harder.js):
  replaced the Customers band, Voiced only and the Chatty / Decoy switches (the ticket office keeps those two). Adaptive is
  the default: five kinds Single / Multi / C-D easy / C-D hard / DNA, a 9-step ladder written out for 4, 7, 12 and 20
  customers (her DNA numbers), up with at least 6 of 7 right and the hardest kind all right, down with 4 of 7 or fewer; the
  first round sets the start (Starting Out 1, Fishing 2, Following 5, Wizard 7).
  Up (her rules, 22 Dec 2026, rules in the file's header): Starting Out and Fishing never step up by themselves, the report
  asks "Want more of the difficult orders?" (never after XS; after 2 perfect 5–9 shifts in a row; after a 10+ shift with at
  most 1 not served right); Following steps up as before but never after XS; Wizard as before. The step is per shop
  (S.mk.ad.s): a new shop starts 2 below the shop it was earned in (the mixed market: below the highest). By hand: Single / Combos / Chatty /
  Complex together, split about equally; after 2 shifts in a row the report proposes harder (next type, then more of the
  hardest) or easier; a "no" stops it for the day. Labels' Auto: per word for Starting Out, off for others, with
  proposals. Missing kinds fall to the next easier one; the fixed shelf stays; every shift counts toward promotion.
  A promotion drops Adaptive 2 steps, except for a Wizard or a player already Getting there / Solid in the new shop's
  main pack (not Colours or Numbers); by hand: no change (her rule, 22 Dec 2026).
  Shelf order and Which items are in Settings → Market (S.mso, S.mpk). The adaptive table shows in Test mode.
  Order review (Test mode, Admin; games/order-review.js): every Market order of the language being played (voiced, generic DNA, hand-written in the language file, the generator's frames) as a table (tab Review) and a grid of counts per shop and kind (tab Overview, the same filters, a number opens those orders in Review),
  filters on everything (only values that exist, with counts; Batch 1 · 18 Dec, 2 · 21–22 Dec, 3 · 22 Dec), ↑ ↓ / Enter move, → approve (final: approved is approved), ← deny, Q hear it, a comment; Export
  (with "c" = comment) is applied by Claude: denied → voiced/bad_examples/ (ids x_<id>_<date>), approved → "ok": 1.
  Voiced orders come up for everyone (her call, 22 Dec 2026); the Approve / Drop tags stay Test mode only.
  Generic DNA orders (games/market-dna.js, voiced/market-dna.json): written once per language with gaps for the
  things, filled from the shelf; every goods shop and the mixed market gets DNA customers, 35% generic where the shop has
  its own DNA orders (her choice, 22 Dec 2026).
- Market answers (Dec 2026, every shop and service): Serve stays greyed out (no pop-up) until something is picked
  (`mkCan`/`mkServeUp` in games/market.js); running out of patience still serves. A wrong answer shows what was
  served as chips (`vChips` in ui/answers.js): green ✓ right, red ✗ wrong → the right one, red "not asked for", grey
  dashed "missing" last. Tapping the result card goes to the next customer / question (app/wiring.js). Services are
  listed restaurant first, then the fix-it service.
- Market counter (15 Dec 2026, her design): what is on the counter is lit on the shelf with its number; a tap after 6 (the
  most anyone orders) makes it 0. After serving, the counter itself shows the answer in the goods shops, the mixed
  market and the pharmacy (`mkGrade`/`mkAnswer` in games/market.js): green right, amber right thing but wrong number /
  colour / size (only that part struck out → the right one), red not asked for, dashed grey missing. The result card
  below stays as it was for now. Written orders vary their colour and number (games/market-vary.js).
- Kinds of shops describe themselves (15 Dec 2026): `shopType(id, {...})` (games/market-types.js). Don't check for a
  service by name in market.js.
- Fix-it service (games/market-fix.js, -fix-art.js; her choices, Dec 2026): 10 rooms, 20 things, 16 tools; each shift
  shows a fixed 5 rooms (WHERE) and 7 things (WHAT), like a goods shelf; tools are picked by tapping (no counts); about
  30% of jobs need two tools, and the job's text always makes that clear (plus a hint at the tool); 160 jobs, every
  thing in at least 4 jobs, each tool in roughly 8–20, painting spread over many things; WHEN = today, tomorrow and
  the 7 days as short forms (ja: full kana words), no pictures. All pictures are drawn in one style (rooms framed
  scenes, things and tools single objects): new rooms/things/tools get a drawing too. Shelf order: tools first.
- Restaurant (games/market-resto.js): 4 × 4 menu, one column per course; 60% full meals, the rest 1–3 courses; 0–2
  changes (without / extra / on the side, on the side only for sauces); sauces are colour dots, the brown one "sauce".
- Word boxes and pack levels (core/state.js; her rules, 16 Dec 2026): right = one box up, wrong = one box down and due at
  once; a word has a plant from box 2 (right once). Emerging (was Shaky; `shaky` in the code) at 15% of a pack in box 2+,
  Getting there at 50% in box 2+ and 15% in box 3+, Solid at 65% in box 4+ (30 Dec 2026, her rule; 75% in box 3+ came too early).
  New packs still open at Solid. Packs never fade with time. Names should encourage. A darker green level above Solid comes
  later (name ideas: Evergreen, Second nature, Rooted, Fluent); she doesn't want it to force typing or producing words.
- She works in this chat: no background tasks or agents (she said so, 12 Dec 2026). Push to `main` with
  `git pull --rebase` (no merge commits).
- Market shifts (laptops/tablets): "Serve", then "Next customer" (or "End shift" for the last customer) sit in the
  same spot in the speech bubble. Goods shops have "Shelf order": Columns (default, sorted down each column) / Rows.
- Sync across devices (core/sync.js, Dec 2026; server: the sprakvind-sync repo): no login, a code like ABC-1234-5678.
  Only S.L travels (minus set-ups); the most progress wins; chips via the ledger, so games use earn()/spend(), never
  `S.chips +=`. A new per-language key in PERL merges by syMax (objects key by key, numbers higher, the rest from the
  side played last); give it a rule in SY_RULES if that's wrong for it. Each product has its own codes ("syncUrl" in
  products/<id>.json). Sync saves at an activity's end (at most every 5 min) and once when hidden, only with news.
- Installable app (PWA, docs/pwa.md): manifest + sw.js + icons at the root, opens without an address bar; works
  offline after the first visit. Only the built web copy registers the service worker.
- Voiced content (orders, Trains sentences, Casino questions) is never fetched again just because of a deploy (her rule, 1 Jan
  2027): what a device has stays until she presses Refresh in Settings → Language (core/kept.js). So corrected sentences only
  reach a device then: say so when you tell her that voiced fixes are on `main`.
- Start screens end in a sticky start bar (`.gofoot`, or `.pfoot` in Study Hall) with a small picture, a one-line
  summary (rough minutes) and the button: Study Hall, Run, Casino, Market (with the customer count), Pet. The bars are solid,
  square and flush with the page's edges (she dislikes see-through bars and corners showing under them); the page's
  rounded corners round the bar off at the very end (`.stage:has(.gofoot, .pfoot)` in 05-game-common.css).
- Analytics (web copy only): each activity has its own path (/run,
  /study-hall …, `pageView` in js/core/analytics.js) and starting a round is
  /play-<game>. netlify.toml serves index.html for those paths.
  Events go to the GTM dataLayer with fixed flat keys she set up in GTM (docs/analytics.md): never rename a key or
  an event; a new event or key gets added to `TRACK_KEYS` and to docs/analytics.md, and she is told.
- The Casino's green is never used as a background anywhere else (her rule, 17 Dec 2026).
- Taste so far: she disliked the original orange pet screen and a lavender
  version; she chose "cosy night room" (navy, white cards, lamp-yellow accent).
  Don't describe her choices with words she didn't use (e.g. "calmer").
- The web copy (sprakvind.netlify.app) is deployed by the owner by hand from `main`. The repo is public
  because Netlify's free plan only builds a private repo from the owner's own
  commits (see WORKFLOW.md).

## Parked ideas (only when she asks)

- Richer words (more sentences, confused/synonyms/opposites, definitions), sentence tags, a house voice and a cast of
  characters at a station café, plus an optional assessment: the discussion so far is in
  `docs/ideas-words-and-characters.md` (14 Dec 2026); pick it up from its "Next steps".

- New pet content and more pet sentences (pack the bag, look what I found, outings, hidden meanings): `docs/ideas-pet.md`
  (15 Dec 2026).
- Trains: `docs/ideas-trains.md` (the missing carriage).
- Charity milestone badges shown in the pet's room.
- Ticket office "more options" and Chatty / Decoy versions (`hard`) for fr, sv and ja
  (es and de have them).
- Past-tense verbs and other "more difficult" content.
- Unlocking packs through garden progress or chips.
- A cookie/consent banner for Google Analytics before wider sharing.
- Other hosting (Firebase, Cloudflare) if Netlify becomes a problem.
- Colouring for little ones (removed Dec 2026 in its own PR, "Park Colouring"; she didn't like the drawings): bring
  it back as a story, a bus ride whose stops are places to colour (locked until you travel there), maybe the pet's
  adventures (getting lost…).

## Only when she asks for an artifact update

The Claude artifact is frozen at 1796904024-8fd3. If she asks to update it: `publish_files` to slug
`c9f206aa-8018-4737-bac6-9954041c867b` with every served file (`git ls-files index.html 'js/**' 'css/**' 'languages/**'`),
each with `as` = its path in the repo, a removed or renamed file in `remove`, at most 256 files per call;
`shared_live: "public"`, `artifact_title: "Språkvind"`, and the live version (from list_files) as the base.
Mention the new artifact version in the commit message.
