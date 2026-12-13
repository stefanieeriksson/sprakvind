# Gemini task recipes

Ready-made tasks for Gemini (Antigravity), so Stefanie's prompts can stay short: they name the recipe and give the
inputs (a language and/or packs or shops). Gemini follows `GEMINI.md` first (the lane, git, the language-file rules),
then the recipe here.

**Prompt shape** (Stefanie): `Do the "<recipe>" task in docs/gemini-tasks.md. Language: <code>. Packs / shops: <list>.
Count: <n>.` Packs / shops and Count are optional: without them, the recipe says how to pick them and how many.

Examples to copy into Antigravity:

```
Do the "Trains questions" task in docs/gemini-tasks.md. Language: ja. Packs: link, feel, opron.
```
```
Do the "Market orders" task in docs/gemini-tasks.md. Language: fr. Shops: fruta, ropa, casa. Count: 12.
```
```
Do the "Market orders" task in docs/gemini-tasks.md. Language: ja.
```
(The last one picks its own shops.) Add a line of purpose when it helps, for example "Japanese players see the same
few orders in the Café".

Run one task at a time: start the next one after the previous PR is merged. Several open PRs that edit the same file
(language.json, docs/language-gaps.md) clash when they're merged.

## Recipe: Trains questions

**Why:** in Trains, Question mode shows a question, and the player builds the answer out of the word's example
sentence (`x`). A word without a question (`q`) never comes up in Question mode, and a sentence that can also be said in
another right word order is marked wrong unless that order is listed in `xa`.

**Inputs:** a language, the packs to do (`languages/<code>/packs/<pack>.json`), and optionally a Count = about how many
words to do in all (default 120–150). Given packs are done whole. If no packs are given, pick the packs with the fewest
questions until you reach the Count.

**Do:**
- Add `"q": ["question", "its translation"]` to every word whose `x` sentence can be the answer, word for word. The
  format and examples are in `docs/adding-word-packs.md` (the `q` and `xa` rows), and the language's starter packs
  have many examples.
- Ask about the part of the sentence that the word is about, so the question makes sense on its own and has one clear
  answer. Repeating a question with a different answer is fine: the word tiles decide.
- Leave `q` out when the `x` sentence is itself a question, a greeting or an apology.
- Write it the way the language's existing sentences are written: same register, spelling and spacing (Japanese:
  mostly kana, words separated by spaces exactly like `x`, polite です/ます, ending with 。; use honorifics in the
  question when asking about someone else's family: おにいさん for the answer's あに).
- `xa`: add another word order only when it is really natural and uses exactly the same words (a time or place phrase
  moved, two objects swapped). No new commas.
- Never change `x`, the words or their order.
- Do a separate review pass for natural, correct language before you commit.
- If the language has a Trains question line in `docs/language-gaps.md`, update it to list the packs that still lack
  questions, or remove it when none are left.

**PR:** branch `lang/<code>-questions-<n>`. In the description: questions per pack, and any words skipped and why.

## Recipe: Market orders

**Why:** customers in the Market goods shops say hand-written orders (in `languages/<code>/language.json`, each shop's
`orders`); Stefanie loves them, especially longer and a bit silly ones. Spanish, German, French, Swedish and English
also get generated orders, but Japanese has only hand-written ones. A shift puts out a fixed shelf of 12 items, and an
order only comes up when all its items are on that shelf: orders with 1 item (at most 2) fit far more often.
`node tools/market-coverage.js` shows how many orders fit, per language and shop.

**Inputs:** a language, optionally a Count = new orders per shop (default 8–10), and the shops to do (shop ids: `cafe`, `fruta`, `ropa`, `ani`, `casa`, `ciudad`, `muebles`,
`oficina`, `wild`, `toys`). If no shops are given, run `node tools/market-coverage.js` and take the 3 shops with the
lowest "practice" numbers for that language.

**Do:**
- Run `node tools/market-coverage.js` before you start, and again at the end.
- Add the Count of new orders per shop (default 8–10), in the format in `docs/shops-schema.md` ("Item shops"): `t`, `en`, `items`
  (`w`, `q`, optional `col`, `size`, `alt`), optional `words`.
- Make them fun: a bit longer, a bit silly, a customer with a strange reason or a small story. Stefanie loves
  oddly specific, inane details ("It's Thursday, and you have to eat pancakes on Thursdays."); now and then an
  absurd twist is welcome too (a cat's wedding). Always natural everyday
  language at A1–A2 level, with exact grammar (colour, size and number agree with the noun; Japanese: correct
  counters, same style as the existing Japanese orders).
- Write new jokes for each language: don't reuse or translate the stories from other languages' orders (a learner
  of two languages would meet them twice). Read the language's existing orders first, so you don't repeat those either.
- 1 item per order, at most 2. Spread the orders over the shop's items, starting with items that no order asks for yet.
- Items must be words already sold in that shop (in a shop pack with `"sell": 1`, or in the shop's `shelf`). Never add
  items and never touch `"sell"`.
- Every order must be checkable from its text alone: if it says a colour, a size or a number, set `col`, `size` or
  `q`; if it doesn't, don't.
- The toys & sports shop: keep each order within one half (toys or sports), so it comes up there.
- Do a separate review pass for natural, correct language before you commit.

**PR:** branch `lang/<code>-orders-<n>`. In the description: orders added per shop, and the coverage before and after.
