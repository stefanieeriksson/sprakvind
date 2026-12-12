# Design: products (startgrind + HP) on one engine

*Status: agreed direction (merged Dec 2026). Nothing here is built yet. HP's first word packs are in
`products/hp/` (not wired in).*

## Why

Språkvind teaches the first, most painful stage of a new language. A second use case: Swedish speakers
preparing for the verbal part of **Högskoleprovet (HP)**. The first user is Stefanie's son. HP needs
different words, a Swedish interface, different defaults and its own progression, but the same engine
(Study Hall, Casino, Run, chips, saving, the installable app).

**Goal:** two products that share one engine, each deployed to its own URL with its own saved progress,
without slowing down work on the original product.

## Decisions so far

- **`startgrind` and `hp` are technical IDs**, used in code, config and when we need to talk about the
  products specifically. Players never see them: the original stays **Språkvind** on its URL, and HP gets
  its own name in its branding.
- **"Product"** is the layer above languages. Products: **`startgrind`** (today's game), **`hp`**,
  maybe **Kids** later (not separated for now). (`mode` is already used for the current activity in the code,
  `track` by analytics, `variant` by language meta.)
- **Products and activities are many-to-many.** Study Hall, Casino and Run are in both; the Market, Witness,
  Trains etc. stay startgrind-only; new HP activities are HP-only.
- **Each product owns its languages.** HP gets its own Swedish (HP words, Swedish definitions,
  `meta.base: "sv"`, so the whole interface is Swedish through core/i18n.js).
- **Separate progress, separate URL.** One deployment = one product.
- **Chips and charity stay in HP** (the Casino works unchanged).
- **HP gets a companion based on the gull from the syv repo** (copied, the two evolve separately; see below).
- **Only seen words can be due** (a general change, not HP-specific; see below).
- **Later, not now:** MEK activities, LÄS/ELF reading comprehension.

## The model

```
product (startgrind, hp, …)
 ├─ languages it offers        startgrind: es de fr sv ja en   ·   hp: sv (HP Swedish)
 ├─ activities it shows        (each activity declares its products)
 ├─ default settings
 ├─ pack progression           (starter packs, prerequisites)
 └─ branding + storage         name, icons, manifest, welcome text, analytics, storage key
```

### 1. A config file per product: `products/<id>.json`

```json
{
  "id": "hp",
  "name": "Språkvind HP",
  "langRoot": "products/hp/languages",
  "languages": ["sv"],
  "storageKey": "sprakvind-hp",
  "defaults": { "apk": 0 },
  "progression": { "start": ["…"], "needs": { "…": "…" } },
  "brand": { "manifest": "…", "icons": "…", "welcome": "…" }
}
```

`products/startgrind.json` describes exactly what the game does today: `langRoot: "languages"` (no files move),
`storageKey: "palabritas"` (must never change), today's starter packs and prerequisites.

### 2. Activities declare their products (the "describe yourself once" rule)

CLAUDE.md says games describe themselves once in `game(id, {...})` and per-game lists elsewhere are not wanted.
So the many-to-many link lives on the game side:

```js
game('casino', { …, products: ['startgrind', 'hp'] });
```

**A game without `products` means `['startgrind']`**, so no existing game file has to change. Only games that
join HP get the field. If a game needs different settings in a product (e.g. Run with five options and a
timer in HP), the product config can hold an override keyed by game id; add that only when needed.

The test-mode tab list (`MODES` in ui/header.js) also filters by product.

### 3. Progression per product

`PSTART` and `PREQ` in core/progression.js move into the product config. The other pack-id references (Market
promotions via `shopGroups`, `petLvNeed`, `wLvNeed`) belong to startgrind-only games and stay as they are.
A product with none of its listed starter packs keeps today's rule: every pack is open.

### 4. Saved progress

- startgrind keeps `palabritas` (localStorage key in core/save.js and js/boot.js, and the db doc in
  js/app/start.js). Nothing changes for existing players.
- HP uses its own key (`sprakvind-hp`) and db doc. Locally both run on localhost, so the separate key matters.
- Progress files get a `product` field; loading one from another product is refused with a plain message.
- Inside a product, everything stays as today (`S.L[lang]`, PERL).

### 5. Build, deploy, local dev

- `tools/build-dist.js` reads `PRODUCT` (env var, default `startgrind`) and copies only that product's languages,
  manifest, icons and texts. `netlify.toml` stays one file.
- Second Netlify site from the same repo with `PRODUCT=hp` set in its environment, own domain.
- **Netlify credits:** both sites build from `main`, so `[skip netlify]` must keep working for both (it does:
  it's per commit). Deploying both costs 2 × 15 credits; deploy HP only when it changed.
- Locally: `?product=hp` picks the product (default startgrind), no rebuild.

### 6. Checks and tests

- `tools/check.js` and `tests/smoke.py` loop over products → their languages → their activities, instead of
  every game in every language from `languages/index.json`.
- Card ids: startgrind keeps `tests/card_ids/<code>.txt`; HP gets `tests/card_ids/hp/<code>.txt`.
- The welcome test ("one card per language") counts the active product's languages.

## Impact on working on startgrind

What changes for each kind of change made today, once the refactor is in:

| Change | Impact |
|---|---|
| New word pack or words | None. Same files, same steps. |
| New game | None by default (no `products` field = startgrind). Add the field only if it should be in HP. |
| Change to a startgrind-only game (Market, Pet, Witness, Trains, Letter drop) | None. |
| Change to a shared game (Study Hall, Casino, Run) | **The real ongoing cost.** It must also work in HP: Swedish interface (strings-sv.js entries are already required), HP's question format, the HP smoke run. Small, but every time. |
| Progression rules | Edit `products/startgrind.json` instead of constants in progression.js. Same effort. |
| New setting | Optional per-product default. |
| Saved state | Unchanged for startgrind. |
| Deploy | Unchanged for startgrind. |
| Full smoke run | A little longer (HP: about 3 activities × 1 language). |

**The one-time refactor touches busy files:** js/boot.js, core/save.js, app/start.js, core/progression.js,
core/games.js, ui/header.js, tools/build-dist.js, tools/check.js, tests/smoke.py. To avoid merge conflicts,
do it in a quiet window when no other session is working, as one short `try/products` PR.

**Risk to watch:** HP-only checks creeping into shared code (`if (product === 'hp')`). Rule: differences go
into the product config or the language file, never into checks for a product id in shared code.

## Order of work (each step leaves startgrind working)

1. `products/startgrind.json` + loading it; behaviour identical to today. Tests unchanged.
2. Move starter packs and prerequisites into it.
3. `products` field on games, `?product=` switch, storage key per product.
4. `PRODUCT` in build-dist.js, check.js and smoke.py per product.
5. `products/hp.json` + HP Swedish with the first ORD packs; Study Hall, Casino and Run in HP.
6. Second Netlify site.

Separate from all of this (can go first): **only seen words are due.** core/state.js `due()` returns true for
words never seen (`!x || …`), so every unseen word counts as due and Study Hall's Smart mix shows a huge "due"
number before you start. Change: only words with a box can be due; unseen words still get picked for practice.
Check the callers of `due()`/`dueAll()` when doing it.

## HP content: ORD packs first

**ORD** (what does this word mean, five options; about 18 seconds per question) maps straight onto the word
games. The verbal test also has MEK (fill in the missing word), LÄS (Swedish reading) and ELF (English reading);
those come later.

**Sources**
- Past tests, published by UHR on studera.nu: for level and word types (loanwords, academic words, older
  words, fixed expressions like "slå sina lovar kring"). Use them for calibration; don't copy test items or
  answer options.
- The Kelly list (Språkbanken, 8,425 most frequent Swedish words with CEFR levels, CC BY 4.0: credit it):
  mostly as a filter to drop words that are too common, plus its C1/C2 band.
- Claude drafts themed packs; the son marks the words he doesn't know (the best level check). A separate
  review pass per CLAUDE.md rule 7, checked against a dictionary such as SAOL (for checking, not copying).

**Pack format:** today's format; the meaning field holds a short Swedish definition (`base: "sv"`), plus an
example sentence and a note on origin or root. **No memory hooks.** Fixed expressions use type `h`.

**Wrong options:** the engine picks other words of the same type from the same pack and skips near-synonyms
(EXCL). Tightly themed packs should give decent near-misses. Hand-written wrong options per word would be an
engine change: later, if needed.

**Size:** well beyond a first handful. Themes to start: Latin/Greek roots, French loans, German loans,
academic verbs, abstract nouns, character adjectives, fixed expressions, older/formal Swedish, science words.
Grow from the son's results.

## HP companion: the gull

Copied from syv (`js/art/art.js`: drawn in code, moods `smug/happy/tired/shock/talk/think/proud`, gear slots;
lines per event in content). Keeps its Gothenburg humour, can add general Swedish humour. Chips, shop and room
painting as in the Pocket pet (how much of `games/pet.js` can be shared is not checked yet).

Three activities, all wanted:
1. **The gull steals words.** It steals a few words you've already learned each day (capped, never a backlog);
   win them back by answering. The longer you're away, the more irritated it gets, funny not guilt-inducing.
2. **Daily duel.** 10 ORD words against the gull; it gloats or sulks.
3. **Tutor the gull.** It confidently guesses wrong meanings; you pick the right one among its wrong guesses
   (trains seeing through near-miss options).

## Open questions

- Which existing activities HP shows in v1 besides Study Hall, Casino and Run (Garden? Letter drop?).
- HP analytics: own GA stream or the same container with a product key (a new key needs `TRACK_KEYS` and
  docs/analytics.md).
- HP domain.
- How the gull's shop and room share code with the Pocket pet.
