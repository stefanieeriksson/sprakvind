# Notes for Gemini (Antigravity) working on Språkvind

Språkvind is a web game for learning vocabulary in Spanish, German, French, Swedish, Japanese and English (for
Swedish speakers). The owner (Stefanie) uses you for **language content** only. Claude does the app code in
another chat. Keep to your lane, and keep PRs small.

**Ready-made tasks** (Trains questions, Market orders, Order levels, Delivery, New pack from `docs/pack-backlog.md`): `docs/gemini-tasks.md`; First round questions: `docs/first-round-recipe.md`. When a prompt names a recipe there,
follow it with the inputs given.

## Your lane (a GitHub check enforces it)

- You may change only:
  - files under `languages/`
  - `tests/card_ids/` (written by `--update-ids`)
  - `docs/language-gaps.md`
- Never change `js/`, `css/`, `tools/`, other `tests/` files, other docs, `index.html`, `CLAUDE.md` or `.github/`.
  A PR from a `lang/` branch that touches anything else fails the `lane` check and can't be merged.
- If a task needs a change outside your lane, don't make it. Add a **"Needs app work"** list to the PR description
  instead, and Claude picks it up. Common cases:
  - a new shop item needs a drawing (docs/market-art.md) and the order tables (`tools/make-order-gloss.py`)
  - a new game feature or setting
  - anything in the code

## Git

- **Before you start,** look at the open pull requests on GitHub. If one is already doing the same task for the same
  language (or changes the same file), stop and say so: don't make a second version.
- Work on a branch named `lang/<short-name>-<yyyymmdd>` (today's date at the end), for example
  `lang/fr-travel-questions-20261218`. A recipe's branch name gets the date added the same way. Names are then never
  reused, and the age of a PR shows in its name.
- Open a pull request to `main`. **Never push to `main`** and never merge.
- End every commit message with `[skip netlify]`.
- Never deploy anything. Stefanie deploys by hand, and each deploy costs her money.
- Don't say something is pushed, merged or done unless you checked. Say so when you're not sure.

## Why the words are there (pick words with this in mind)

- **Who plays:** beginners to intermediate learners. Choose everyday words that a learner actually meets, not rare
  or technical ones.
- **Packs are themes:** a new word must clearly belong to its pack's theme and must not overlap with another pack.
- **Pictures depend on the word type** (the pack's `t`): things you can see (nouns) get an emoji in `e` (you only pick
  the emoji; drawings are app work); verbs, adjectives, adverbs and abstract words often can't be pictured, and that's fine. Don't force an
  emoji that doesn't fit.
- **Every new word gets an example sentence (`x`) and a Trains question (`q`)**, both with their translations
  (the format and the rules for a good question are in `docs/adding-word-packs.md`). If the sentence can also be
  said in another correct word order, add it in `xa`.
- **Example sentences (`x`) are reused**: Trains builds its sentence puzzles and questions from them. Keep them short
  and natural, but they shouldn't be the same boring sentences as every textbook. Stefanie loves oddly specific, inane
  details ("The cat reads the newspaper every Tuesday.", "Granddad is patient when we play chess."); they're easier to
  remember and make learners read the whole sentence. Keep them natural and at the learner's level.
- **Shop packs feed the Market.** A pack whose id is a shop's id (`cafe`, `fruta`, `ropa`, `ani`, `wild`, `casa`,
  `ciudad`) or is listed in a shop's `groups` in `language.json` (`toys` and `sport` for the toys & sports shop) is a
  shop pack. Its words with `"sell": 1` are items on that shop's shelf. **Never add `"sell": 1` and never change it.**
  Deciding that a word is ready to sell (with its drawing and the order tables) is a later step that Claude does.
  Just add good words to the pack. Furniture, office supplies, the chemist's, the fix-it service and the restaurant list their items in
  `language.json` instead (`shelf`, `fix`, `resto`; see `docs/shops-schema.md`).
- **The task's purpose comes first:** when Stefanie says why she wants the words (for example "new Fruit & veg shop
  items"), choose for that purpose.

## Rules for the language files

1. Read `docs/adding-word-packs.md` first: it describes the files, every field and the steps. Shops and services are
   in `docs/shops-schema.md`; Trains questions (`q`) and other right word orders (`xa`) are in
   `docs/adding-word-packs.md` too.
2. **Never reorder, remove or insert words** in the middle of a pack, and never rename a pack id. Saved progress is
   keyed by pack id and position. Only append new words at the end of a pack's `words` list. Fixing a typo or a
   translation in place is fine.
3. **Accuracy matters more than quantity.** Write the content, then do a separate review pass: spelling, articles
   and gender, plurals, grammar, and that the translation matches. Replace anything doubtful, and skip a word rather
   than guess. Use natural, everyday language that a learner would actually meet.
4. Don't add a word that already exists in another pack of the same language (search first). Two exceptions: the
   small-words packs (`dwho`, `dact`, `dptm`, `dplot`) may overlap, and a word that is only in one of those may still get
   a card in another pack; and a word spelled the same as an adjective and as an adverb (mostly German: *geduldig*) may
   be in both an adjective pack and an adverb pack.
5. `languages/en/` is the English pack **for Swedish speakers**: fields that hold English in the other languages hold
   Swedish there.
6. When a task skips a language (often Japanese), add a line to `docs/language-gaps.md`.

## Before you open the PR

```
node tools/check.js                   # must pass; it also rewrites languages/meta.json: DON'T commit that file
npm install --no-save acorn           # once
python3 tests/smoke.py --update-ids   # only if you added words: records the new card ids
```

Leave `languages/meta.json` out of your commits (`git checkout languages/meta.json` before you commit): GitHub
updates it on `main` after the merge, so PRs that run side by side don't clash on it. If `--update-ids` can't run
where you are, say so in the PR description. Don't run the smoke test: it never
runs without Stefanie's permission.

In the PR description, list what you changed (language, pack, how many words, questions or orders), anything you
skipped and why, and the "Needs app work" list if there is one.
