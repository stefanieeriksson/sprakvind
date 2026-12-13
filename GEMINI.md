# Notes for Gemini (Antigravity) working on Språkvind

Språkvind is a web game for learning vocabulary in Spanish, German, French, Swedish, Japanese and English (for
Swedish speakers). The owner (Stefanie) uses you for **language content** only. Claude does the app code in
another chat. Keep to your lane, and keep PRs small.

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

- Work on a branch named `lang/<short-name>`, for example `lang/fr-travel-questions`.
- Open a pull request to `main`. **Never push to `main`** and never merge.
- End every commit message with `[skip netlify]`.
- Never deploy anything. Stefanie deploys by hand, and each deploy costs her money.
- Don't say something is pushed, merged or done unless you checked. Say so when you're not sure.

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
4. Don't add a word that already exists in another pack of the same language (search first).
5. `languages/en/` is the English pack **for Swedish speakers**: fields that hold English in the other languages hold
   Swedish there.
6. When a task skips a language (often Japanese), add a line to `docs/language-gaps.md`.

## Before you open the PR

```
node tools/check.js                   # must pass; it also updates languages/meta.json (commit that file)
npm install --no-save acorn           # once
python3 tests/smoke.py --update-ids   # only if you added words: records the new card ids
```

If `--update-ids` can't run where you are, say so in the PR description. Don't run the full smoke test: GitHub runs
it on the PR.

In the PR description, list what you changed (language, pack, how many words, questions or orders), anything you
skipped and why, and the "Needs app work" list if there is one.
