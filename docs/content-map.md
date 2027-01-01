# Content map

Where every game's sentences, orders and questions come from, and what is live. Written 18 Dec 2026 from the code and
the language files; keep it up to date when content or a switch moves (her request, 18 Dec 2026).

**Status:** **Live** = players see it. **Test** = only with Test mode on. **Preview** = on a branch / the preview
build, not on `main`. **Planned** = agreed or in a doc, not built.
**Languages:** en (the course for Swedish speakers), sv, es, de, fr, ja. Gaps in detail: `docs/language-gaps.md`.

## Games

| Game · mode or switch | Content | From | Languages | Status |
|---|---|---|---|---|
| **Study Hall** | Word cards (word ↔ meaning), typed answers | pack words (`w`, `en`) | all six | Live |
| **Casino** · Classic | Word cards, bets | pack words; replay list shows `x` | all six | Live |
| Casino · other kinds (fill in, synonym, opposite, definition, clue, mix) | Questions in the language itself | a word's extended field, `extended` (games/casino-sense.js) | **sv only** (199 words) | Test |
| Casino and Arcade · First round | 7 questions that place a new player (Starting Out, Fishing, Following, Wizard) | `languages/<code>/first-round.json` (docs/first-round.md) | en, sv, es, de, fr | Preview (`try/new-start`); 13 PRs of more questions open (#107–#119) |
| **Arcade** (Run) | Word ↔ meaning answer tiles | pack words; replay list shows `x` | all six | Live |
| **Trains** · Translate | Rebuild the example sentence | `x` (+ `xa`: other right orders) | all six | Live |
| Trains · Question | Answer the word's question with its sentence | `q` | all six | Live |
| Trains · length Short / Medium / Long / Extra long | 3–4, 4–6, 5–9, 9–14 words | the same `x` / `q` | Extra long: not ja | Live (Extra long from the next deploy) |
| Trains · How tricky? Medium / Hard / Expert | Extra carriages: stray small words, wrong forms | `TR_STRAY` and word forms (games/trains-tricky.js) | ja: words from other sentences | Live |
| Trains · Hard / Expert, DNA words among the extras | Small words as traps | the DNA packs | not ja | Preview (PR #282) |
| Trains · slot swaps | A phrase in `x` swapped half the time; the other phrases as traps | `xs` + `languages/<code>/slots.json` | en, sv, es, de, fr | Preview (PR #282) |
| Trains · Voiced only (Off / On / All / Unapproved) | Voiced sentences, with Approve / Drop | `languages/<code>/voiced/<pack>.json` | en, sv, es, de, fr | Test |
| **Market** · goods shops, Basic customers | Orders | generated from the shelf (games/market-orders.js, 60%) + hand-written `shops[].orders` | generated: not ja | Live |
| Market · Chatty / Decoy switches | Small talk, things not wanted | hand-written orders with `"lv"`; or a Basic order + a generated line (`HARD_TALK`, decoy frames in games/market-harder.js) | all six | Live |
| Market · Chatty / Decoy, voiced | 9 in 10 such customers say a voiced order | `voiced/market-<shop>.json` | en, sv, es, de, fr; goods shops + mixed market | Test |
| Market · Voiced only (Off / On / All / Unapproved) | Only voiced orders, with Approve / Drop | the same | the same | Test |
| Market · colours, numbers | Varied written orders | games/market-vary.js, `colours`, `sizes` | numbers: not ja | Live |
| Market · pharmacy, booking desk | Orders | hand-written `shops[].orders` | all six | Live on laptops; phones need Test |
| Market · ticket office | Orders; More options and Chatty / Decoy (`hard`) | hand-written | `hard`: es, de only | Live on laptops |
| Market · fix-it service | 160 jobs (where, what, tools, when) | hand-written jobs (`fix`) | all six | Live on laptops |
| Market · restaurant | Orders built from the 4 × 4 menu and changes | games/market-resto.js + the menu's phrases | all six | Live on laptops |
| **Pocket pet** | What the pet says, by level | `pet.lines` in language.json | all six | Live |
| **Witness** · Easy / Medium / Hard | Statements to draw from | `witness` in language.json | all six | Live (phones: Test) |
| **Garden** | Plants per word, memory hooks | pack words, `hk` | `hk`: not en | Live |
| **Word Hunt** · Match 3 | Match DNA groups or word pairs | DNA packs (`parts` / `grp`), pack words, `three.json` | all six | Live (laptops, tablets) |
| Word Hunt · Survival / Tempo / Casual | Find the word for the meaning | pack words, DNA groups | all six | Test |
| **Verbs** · one verb | Build who + verb + rest | `languages/<code>/verbs.json` | all six have a file | Test |
| Verbs · Mix | Sentences built from a verb's `takes` and the words' `vb` | verbs.json + `vb` (games/verbs-mix.js) | rules for es, de, sv, ja | Test |
| **Pairs** · Casual / Tempo | Match words with meanings or Market drawings | pack words, the Market's drawings (shops, restaurant, fix-it service) | all six | Test |
| **Signs** · words / questions / door | Small words and questions, answered with pictures | `signs.json` | es, de, sv | Test (WIP) |
| **Letter drop** | Words to make | `data/letterdrop/<code>.txt` | all six | Test (WIP) |
| **Delivery** · food, courier | Orders generated from the job's frames | `delivery` in language.json + games/delivery-maps.js | not ja | Test |
| **Preview** | Every Market word, picture and sentence, to review | the Market's files | all six | Test (her tool) |

The Study Hall and the Garden stay as they are: no voiced or swapped sentences there (her call, 18 Dec 2026).

## What the files and engines can already make

Per word (in `languages/<code>/packs/<id>.json`):
- `x`, `xa`: an example sentence and its other right word orders. All six; 140–240 per language are 9+ words.
- `q`: a question the sentence answers. All six, about 1,400 per language.
- `xs`: a slot in `x` (global kind from `slots.json`, or local alternatives). Packs opinion, outdoors and society on
  `main` (about 54 words per language); feel in open PRs #270–#279. Not ja.
- `vb`: Verbs data (noun tags, places' go / at / in, adjective state / trait, verbs' act). About 500 words per language.
- `extended` (the extended field; `more` until 18 Dec 2026): fill in, synonym, opposite, definition, clue. Swedish only so far.
- `hk`: memory hooks. Not en. `e`: emoji, for things sold in the Market.
- DNA packs (`dwho`, `dact`, `dptm`, `dplot`): small words in groups, all six.

Per language:
- `slots.json`: 11+ kinds of swappable phrases (when, when_past, when_next, with, athome, to, how, very, because,
  someone, adj; typed forms in sv, es, fr). en, sv, es, de, fr.
- `shops`, `colours`, `sizes`: the Market's items, hand-written orders by level, colour and size forms.
- `pet`, `witness`, `delivery`: the pet's lines, the statements, Delivery's material.
- `first-round.json`, `three.json`, `signs.json`, `verbs.json`, `data/letterdrop/<code>.txt`.
- `voiced/`: voiced sentences per pack (`<pack>.json`: en feel, adj, dplot, verb; sv, es, de, fr feel) and voiced
  orders for all ten goods shops (en, sv, es, de, fr). Short voiced lines (3–6 words): recipe ready, none yet.

Engines that build sentences themselves:
- Market orders (games/market-orders.js): frames + colour forms + rules. es, de, fr, sv, en.
- Market small talk and decoys (games/market-harder.js).
- Market variation (games/market-vary.js): other colours and numbers in written orders.
- The restaurant (games/market-resto.js): whole orders from the menu.
- Verbs Mix (games/verbs-mix.js): who + verb + a fitting word with its article. es, de, sv, ja.
- Delivery (games/delivery-maps.js): orders from the job's frames.
- Trains slot swaps (games/trains-slots.js, preview).

## Test mode now (to plan what leaves it)

Casino's other kinds, Trains Voiced only, voiced Market orders, Word Hunt's Survival / Tempo / Casual,
Verbs, Pairs, Signs, Letter drop, Delivery, Preview. On phones also: the Witness and the Market's services.
