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
Do the "Market orders" task in docs/gemini-tasks.md. Language: fr. Shops: fruta, ropa, casa. Level: decoy. Count: 12.
```
```
Do the "Market orders" task in docs/gemini-tasks.md. Language: ja. Level: basic.
```
```
Do the "Order levels" task in docs/gemini-tasks.md. Language: sv.
```
```
Languages: en, es, de, fr, sv
Slots: .45/.40/.15
Local: 4
Short: 30
Extended: 0
Sense: yes

Do the "New pack" task in docs/gemini-tasks.md. Code: P40. Use the settings above.
```
```
Pack: verb2
Languages: en, es, de, fr, sv
Questions: yes
Verbs data: yes
Slots: .45/.40/.15
Local: 4
Per word: 4
Short: 30
Extended: 0
Sense: yes

Do the "Pack backfill" task in docs/gemini-tasks.md. Use the settings above.
```
```
Do the "Delivery" task in docs/gemini-tasks.md. Language: de.
```
```
Do the "Delivery: complete" task in docs/gemini-tasks.md. Language: de.
```
```
Do the "First round questions" task in docs/first-round-recipe.md. Language: sv.
```
```
Do the "Preview feedback" task in docs/gemini-tasks.md with the attached file.
```
```
Do the "Review packs" task in docs/gemini-tasks.md. Language: en. PRs: 510, 511, 514.
```
```
Do the "Merge lang PRs" task in docs/gemini-tasks.md.
```
```
Do the "Voiced sentences" task in docs/gemini-tasks.md. Language: en. Pack: feel.
```
```
Do the "Voiced orders" task in docs/gemini-tasks.md. Language: sv. Shop: cafe. Chatty: 1. Decoy: 1. Items: .6/.3/.1.
```
```
Do the "New orders (hard and DNA)" task in docs/gemini-tasks.md. Language: sv. Shop: cafe. Hard chatty: 10. Hard decoy: 10. DNA: 10.
```

Slots (docs/slots.md): the shared lists first, one language per line, one at a time:

```
Do these one at a time, each its own PR.

Do the "Slot lists" task in docs/gemini-tasks.md. Language: en.
Do the "Slot lists" task in docs/gemini-tasks.md. Language: sv.
Do the "Slot lists" task in docs/gemini-tasks.md. Language: es.
Do the "Slot lists" task in docs/gemini-tasks.md. Language: de.
Do the "Slot lists" task in docs/gemini-tasks.md. Language: fr.
```

Later, more phrases in the lists: write how many to **add** per kind at the top (leave a kind out to add none):

```
when: 20
with: 10
athome: 10

Do these one at a time, each its own PR. Use the amounts above for every line.

Do the "Slot lists: extend" task in docs/gemini-tasks.md. Language: en.
Do the "Slot lists: extend" task in docs/gemini-tasks.md. Language: sv.
Do the "Slot lists: extend" task in docs/gemini-tasks.md. Language: es.
Do the "Slot lists: extend" task in docs/gemini-tasks.md. Language: de.
Do the "Slot lists: extend" task in docs/gemini-tasks.md. Language: fr.
```

Then slots for existing packs (the settings at the top hold for every line; change the Pack for the next round):

```
Pack: feel
Slots: .45/.40/.15
Local: 4

Do these one at a time, each its own PR. Use the Pack, Slots and Local above for every line.

Do the "Slots: backfill" task in docs/gemini-tasks.md. Language: en.
Do the "Slots: backfill" task in docs/gemini-tasks.md. Language: sv.
Do the "Slots: backfill" task in docs/gemini-tasks.md. Language: es.
Do the "Slots: backfill" task in docs/gemini-tasks.md. Language: de.
Do the "Slots: backfill" task in docs/gemini-tasks.md. Language: fr.
```

The extended field for a pack (`extended`: definitions, synonyms…; test in the Casino's other kinds; Swedish
already has it in feel, adj, verb2 and adv2):

```
Pack: feel

Do these one at a time, each its own PR. Use the Pack above for every line.

Do the "Extended field" task in docs/gemini-tasks.md. Language: en.
Do the "Extended field" task in docs/gemini-tasks.md. Language: es.
Do the "Extended field" task in docs/gemini-tasks.md. Language: de.
Do the "Extended field" task in docs/gemini-tasks.md. Language: fr.
```

Subtext and What fits? for one pack on its own (docs/sense.md; "New pack" and "Pack backfill" already include it):

```
Pack: feel

Do the "Subtext and What fits?" task in docs/gemini-tasks.md. Language: sv. Use the Pack above.
```

Short voiced lines (3–6 words) for a pack:

```
Pack: feel
Count: 30

Do these one at a time, each its own PR. Use the Pack and Count above for every line.

Do the "Voiced short lines" task in docs/gemini-tasks.md. Language: en.
Do the "Voiced short lines" task in docs/gemini-tasks.md. Language: sv.
Do the "Voiced short lines" task in docs/gemini-tasks.md. Language: es.
Do the "Voiced short lines" task in docs/gemini-tasks.md. Language: de.
Do the "Voiced short lines" task in docs/gemini-tasks.md. Language: fr.
```

The four "Verbs data" tasks, each language its own PR, English first (the others follow it). The four tasks touch
different files, so they can run side by side, each in its own AI chat:

```
4 tasks, one after another sequentially, each its own PR, English must be first

Do the "Verbs data: nouns" task in docs/gemini-tasks.md. Language: en
Do the "Verbs data: nouns" task in docs/gemini-tasks.md. Language: es
Do the "Verbs data: nouns" task in docs/gemini-tasks.md. Language: de
Do the "Verbs data: nouns" task in docs/gemini-tasks.md. Language: fr
Do the "Verbs data: nouns" task in docs/gemini-tasks.md. Language: sv
Do the "Verbs data: nouns" task in docs/gemini-tasks.md. Language: ja
```
More verbs later: `Do the "Verbs data: verb tables" task in docs/gemini-tasks.md. Language: es. Count: all.`
(The same with "Verbs data: adjectives", "Verbs data: can-verbs" and "Verbs data: verb tables". After "nouns", run
"Verbs data: nouns, part 2" the same way, English first.)
(Without shops, a recipe picks its own.) Add a line of purpose when it helps, for example "Japanese players see the same
few orders in the Café".

**For every recipe** (18 Dec 2026):
- **Look first:** check the open pull requests on GitHub. If one already does the same task for the same language, or
  changes the same file, stop and say so: don't make a second version.
- **Branch names get today's date at the end:** a recipe's `lang/<code>-questions-<n>` becomes
  `lang/<code>-questions-<n>-20261218`. Names are never reused, and a PR's age shows in its name.
- **Leave `languages/meta.json` out of the commit** (`git checkout languages/meta.json` after `node tools/check.js`):
  GitHub updates it on `main` after the merge (.github/workflows/words.yml).
- Tasks that change different files can run side by side, each with its own PR. Two tasks that change the same file
  (`language.json`, `docs/language-gaps.md`): start the second after the first PR is merged.
- Open PRs are merged by Claude with the recipe "Merge lang PRs" (at the end of this file).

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

**Inputs:** a language, a Level (`basic`, `chatty` or `decoy`; see "Order levels" below; default `chatty`), optionally a
Count = new orders per shop (default 8–10), and the shops to do (shop ids: `cafe`, `fruta`, `ropa`, `ani`, `casa`, `ciudad`, `muebles`,
`oficina`, `wild`, `toys`). If no shops are given, run `node tools/market-coverage.js` and take the 3 shops with the
lowest "practice" numbers for that language.

**Do:**
- Run `node tools/market-coverage.js` before you start, and again at the end.
- Add the Count of new orders per shop (default 8–10), in the format in `docs/shops-schema.md` ("Item shops"): `t`, `en`, `items`
  (`w`, `q`, optional `col`, `size`, `alt`), optional `words`.
- Write them at the Level asked for, and mark it: `"lv": "chatty"` or `"lv": "decoy"`; leave `lv` out for basic.
  - **basic:** just the order (a greeting, "please", "I'd like" are fine), plain and short; for beginners. Give about a
    third of them 2–3 items, so Basic has some variety.
  - **chatty** and **decoy:** the fun ones, below. Decoys: mostly another shelf item they don't want, with varied
    excuses so there's no pattern ("I'm allergic to…", "my kids don't like…", "not X, Y", "X is never good this time
    of year", "my husband bought X yesterday"); now and then a different number instead.
- Chatty and decoy orders: make them fun: a bit longer, a bit silly, a customer with a strange reason or a small story. Stefanie loves
  oddly specific, inane details ("It's Thursday, and you have to eat pancakes on Thursdays."); now and then an
  absurd twist is welcome too (a cat's wedding). Always natural everyday
  language at A1–A2 level, with exact grammar (colour, size and number agree with the noun; Japanese: correct
  counters, same style as the existing Japanese orders).
- Vary how they start: no more than about 1 in 10 orders in a batch may open the same way ("Pas de…", "No … today"),
  so players can't spot the trick from the first words. Mix where the decoy comes: before the order, after it, or inside it.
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

## Recipe: Order levels

**Why:** Market customers come in three levels, and players pick on the start screen which they want (per language):
Basic always comes; Chatty and Decoy can be added. A hand-written order says its level with `"lv"`; without it, it
counts as Basic, so unlabelled chatty orders show up for beginners who only want Basic.

**The levels** (the test is what is said beyond the order, not how many sentences):
- **Basic** (no `lv`): only the order. A greeting, "please", "thanks", "I'd like", "Do you have…?" don't count.
  "Två bananer, tack." / "Vi vill flyga till Japan på fredag. Två biljetter tur och retur, tack." (all of it is the
  order).
- **Chatty** (`"lv": "chatty"`): small talk, a reason or a story that can't be mistaken for the order. "Vad kallt det är
  i dag! En soppa och ett te, tack." The same number or colour as in the order is fine ("Jag har tre prov i dag…
  Tre kaffe, tack.").
- **Decoy** (`"lv": "decoy"`): the talk mentions something that could be served by mistake: another item of that
  shop ("En soppa och en sallad, tack. Och sedan tårta hemma."), or a different number ("Min lunchrast är bara fem
  minuter lång. Två smörgåsar, tack.").

**Inputs:** a language, and optionally the shops (default: every shop with `orders` in `languages/<code>/language.json`,
and the ticket office's `hard` versions).

**Do:**
- Read every hand-written order and set `lv` (or leave it out for Basic). Change nothing else: not the text, the items
  or the order of the list.
- The ticket office: every `hard` version is Chatty or Decoy; set `"lv": "decoy"` inside `hard` when it has a red
  herring ("my husband wants to fly, but…"), otherwise leave it (Chatty is the default there).
- When unsure between Chatty and Decoy, ask: could a learner serve the wrong thing because of this sentence? Yes: Decoy.

**PR:** branch `lang/<code>-levels`. In the description: how many Basic, Chatty and Decoy per shop, and any you were
unsure about.

## Recipe: Delivery

**Why:** Delivery (a game in Test mode) has the player drive orders around a town: food from restaurants and goods
from shops to an address. Each language needs its own material: street names, menus, shop goods and the order frames
the game builds orders from. Spanish has it; the other languages don't yet.

**Inputs:** a language (`de`, `fr`, `sv`; Japanese later).

**Do:**
- Read "The language part" in `docs/delivery.md` (the format) and the `"delivery"` block in
  `languages/es/language.json` (the complete example). Add a `"delivery"` block to `languages/<code>/language.json`,
  right after `"shops"`, with every key the Spanish one has.
- Street names: ones that sound real in the language's country, one per road id (es: Mayor, del Sol, de la Luna…).
- Restaurants and shops: the same cuisines and shops as Spanish. Menus and goods: 4 per restaurant or shop, from
  words already in that language's packs, with a `"e"` emoji (the picture comes from it). Use the same things as
  Spanish where the language has the word; otherwise pick another fitting word that is already in a pack. Never add
  words to packs.
- Frames: 6 food frames and 5 courier frames (at least 2 courier frames without "many"), natural everyday language at
  A1–A2 level: how people really phone in an order or ask a courier. Write them for the language; don't translate the
  Spanish ones word for word. Check that every frame is grammatical with every dish, shop, street and number 1–30
  (cases, articles, prepositions, contractions). Use named forms (`{C:<name>}`) where frames need different forms.
- The English in each frame and item must match the text.
- Add a line for Delivery to `docs/language-gaps.md` if something is left out (and update the Delivery line there).
- Do a separate review pass for natural, correct language before you commit.

**PR:** branch `lang/<code>-delivery`. In the description: the street names, the menus and goods, all frames with a
filled-in example each, and anything that needs app work (for example a form the format can't express).

## Recipe: Delivery: complete

**Why:** Delivery grew after the first language blocks were written: three more maps (17 new streets), the School
bus and the Ambulance. A language only offers the maps and jobs it has material for, so until its block is complete
its players see two maps and three jobs.

**Inputs:** a language that has a `"delivery"` block (`de`, `fr`, `sv`, `en`).

**Do:**
- Compare its `"delivery"` block in `languages/<code>/language.json` with Spanish's (`languages/es/language.json`)
  and the format in `docs/delivery.md` ("The language part"). Add what is missing; don't change what is there unless
  it is wrong.
- `streets`: a name for every road id listed in `docs/delivery.md`, natural for the language's country, fitting each
  map (the Spanish names say what each street is about: church, fountain, mill, cathedral, lake…).
- `bus` and `amb`: as in Spanish, written for the language (not word for word). Children use the taxi's `people`
  and `wear`; if `people[...].w` isn't a definite form, add `d` with one ("the girl", "das Mädchen").
- Where the translation side of this language isn't English (the English pack's is Swedish): give every `gloss` the
  format lists (`gloss` at the top, and `gloss` in `taxi`, `bus` and `amb`), in that language. `languages/en/language.json`
  has the top and taxi ones as an example.
- Check every frame with every person, colour, place and number 1–30, then a separate review pass. Update the Delivery
  line in `docs/language-gaps.md`.

**PR:** branch `lang/<code>-delivery-2`. In the description: the new street names, every new frame with a filled-in
example, and anything that needs app work.

## Recipe: New pack

**Why:** new word packs from the backlog in `docs/pack-backlog.md` (each has a code, a pack id, a level, a concept and
a starting list of English words). The same pack exists in every language with the same id.

**Input:** a Code from the backlog (P01…, or X01 for additions to an existing pack), and optionally `Slots: <static>/<global>/<local>`
(default `.45/.40/.15`; docs/slots.md), `Local: <n>` (alternatives per local slot, default 4, up to 8), `Extended: <n>` (how many
of the pack's words get the extended field (`extended`), "Extended field" recipe; default 0, `all` = every word; not ja) and `Short: <n>`
(short voiced lines, "Voiced short lines" recipe; default 30; not ja), `Sense: yes / no` (Subtext and What fits?, the
"Subtext and What fits?" recipe, as a second PR per language; default yes; not ja) and `Languages: <list>` (default `en, es, de, fr, sv`:
every language but Japanese, which only runs when listed; her call, 18 Dec 2026). Do **the Languages one after the other, in
this order: en, es, de, fr, sv, ja**, each on its own branch (made from `main`) with its own PR; en always first when listed.
Skip a language that already has the pack (say so in the last PR). English comes first because the others follow it.
One AI chat makes one pack, in all its Languages, one after another; the next pack gets a new chat (her call, 31 Dec 2026).

**Do (English, `en`):**
- Read `docs/adding-word-packs.md` (the files, every field, the steps) and the code's entry in `docs/pack-backlog.md`.
- **Nouns only in a topic pack** (her rule, 20 Dec 2026): leave verbs out, even when the backlog list has them, and list
  them in the PR under "Verbs for a verb pack". A pack that is itself a verb pack (a numbered Verbs pack, or a topic verb
  pack such as "Verbs (Health)") holds only verbs.
- Make `languages/en/packs/<id>.json` from the backlog words: keep the ones that are natural and useful at the level,
  drop any already in another `en` pack (search first), and **add the 5 best extra words** you can think of that fit
  the concept and aren't in any pack. List the 5 in the PR.
- **Adjectives and adverbs spelled the same** (German above all: *geduldig* is patient and patiently): the word may be in
  both an adjective pack and an adverb pack (her call, 31 Dec 2026). Never bend the other languages' word lists around it.
  Its meaning (`en`) says which one the card is ("patiently"; add "(adverb)" or "(adjective)" only if the meaning
  itself doesn't show it), and its `x` uses it that way. List these words in the PR under "Needs app work".
- `en` is the pack for Swedish speakers: the meanings, the pack's name and the example translations are in Swedish.
- Copy the pack fields from a similar pack (`lv` from the backlog, `ic` = the backlog's icon, a `hue` that differs from
  its neighbours). Add the id to `"packs"` in `languages/en/language.json`, after the last pack of the same level.

**Do (any other language):**
- Follow the English pack you just made (from your `en` branch, or `main` if it's merged): the same id, level and icon, and the same words in the same order, in the
  language's own natural form. When a word has no good everyday equivalent, use the closest natural word or leave it
  out, and list it in the PR. Don't add words that aren't in the English pack.
- Japanese: the same style as the other Japanese packs (mostly kana, spaces between words).

**Verbs data:** give every word its `vb` the way the "Verbs data" recipes below say (nouns: tags, `mass`, places' `go` /
`at` / `in`, `my`, `play`, `inst`; adjectives: `state` / `trait` and `fm`; verbs: `act`). Format and tag list:
`docs/verbs.md`, "Growing the content".

**Every word:** `x` and `q` (and `xa` where another order is natural), as in the Trains questions recipe; oddly specific,
fun example sentences welcome. **One concrete detail** (her call, 18 Dec 2026): the plain `x` stays neutral (no
character, no joke, no word above the pack's level) but has one specific detail that makes a picture: "The cat sleeps on
my homework every evening", not "The cat is sleeping on the sofa". **Slots** (docs/slots.md; not ja): about the
Slots shares of the pack's `x` get an `xs`: global ones use a kind from the language's `languages/<code>/slots.json`
and keep its promise, local ones carry Local alternatives of their own (fewer only where no more fit naturally). Only where a slot fits naturally; a language
without `slots.json` yet gets no global slots (say so in the PR). Write each language's own sentences and questions: don't translate the English pack's
(or any other language's) sentences literally; natural, everyday phrasing in that language comes first. Do a separate review pass for natural, correct language. Run `node tools/check.js`.
No card ids to record (31 Dec 2026): leave `tests/card_ids/` alone.

**X01 and other additions:** append the words at the end of the named pack (never reorder, remove or change the words that are there).
The backlog's list is the list: no 5 extra words, unless its entry says so. Several codes in one prompt (`Codes: X07, X08, X09`) go in **one PR
per language**: all the packs in English first, then all of them in the next language (her call, 31 Dec 2026). Branch
`lang/<code>-add-<yyyymmdd>`, named in the PR title. For the new words only:
- everything a word in a new pack gets (`x`, `q`, `vb`, slots), and the same checks: no word that is already in another pack of the
  language, no two words that turn out the same in it;
- the voiced sentences and short voiced lines, added to the pack's own voiced file: new entries after the last one, `i` = the word's
  place in the pack; the lines that are there stay exactly as they are. Short = that many short lines per pack. Read the pack's old lines first, so
  the jokes don't repeat them;
- no change in `language.json` (the pack is already listed). Subtext and What fits? only with Sense: yes.
Before the PR, read every new line once more as an editor, by the "Fix" list in "Review packs".

**PR:** branch `lang/<code>-<pack id>` (for example `lang/en-outdoors`). In the description: the words, the 5 extra
words (English), anything left out and why. "Needs app work": a pack icon for the new id.

**In the same PR, every language but ja** (her call, 18 Dec 2026: part of every new pack, no extra prompt): once the
pack itself is done and checked, on the same branch,
1. the voiced sentences, by the "Voiced sentences" recipe, with Per word 4 for packs played a lot (verbs, the DNA
   packs, adjectives) and 3 for the rest, B1–B2 packs included (they are what the voiced sentences are for);
2. the short voiced lines, by the "Voiced short lines" recipe, with Count = Short;
3. when Extended isn't 0: the extended field (`extended`) on Extended words, by the "Extended field" recipe.
Each step runs its own checks. The PR description lists each step's counts too.

**Right after it, a second PR for the same language** (Sense: yes; not ja; her call, 31 Dec 2026): Subtext and What
fits? for the pack, by the "Subtext and What fits?" recipe with its defaults. If the pack's PR isn't merged yet, make
this branch from the pack's branch, open the PR to `main`, and write "Merge after #<the pack's PR>" at the top of its
description. Then go on to the next language.

## Recipe: Pack backfill

**Why:** bring an existing pack up to what a new pack gets, in every language, with one prompt (her plan, 18 Dec 2026).
The Coverage page (Test mode) shows what each pack is missing.

**Input:** `Pack: <id>`, `Languages: <list>` (default `en, es, de, fr, sv`: every language but Japanese, which only runs
when listed; her call, 18 Dec 2026) and the same settings as "New pack", each with its default; `0` (or `no`) skips that step:
- `Questions:` yes. A `q` for every word without one ("Trains questions").
- `Verbs data:` yes. A `vb` for every word without one that fits a tag (the "Verbs data" recipes).
- `Slots:` `.45/.40/.15`, `Local:` 4. Slots until the pack's `x` reach these shares, counting the slots already there
  ("Slots: backfill"; not ja).
- `Per word:` 3 (4 for verbs, the DNA packs and adjectives). Voiced sentences until every word has Per word
  ("Voiced sentences"; not ja).
- `Short:` 30. Short voiced lines until the pack has Short in all ("Voiced short lines"; not ja).
- `Extended:` 0. The extended field on words without one until Extended words have it, `all` = every word
  ("Extended field"; not ja).
- `Sense:` yes. Subtext and What fits? until the pack has the recipe's Count of each type ("Subtext and What fits?"; not
  ja). In its own PR, after the language's fill PR; a language that already has them is skipped.

Do **the Languages that have the pack, one after the other, in this order: en, es, de, fr, sv, ja**, each on its own
branch (made from `main`) with its own PR, the steps in the order above, each by its own recipe's rules and checks.

**Only fill what is missing:** never change, reorder or remove words, sentences, questions, slots or anything else
already there (a slot backfill never changes `x`). A step with nothing missing is skipped; say so in the PR.

**PR:** branch `lang/<code>-fill-<pack>-<yyyymmdd>`. In the description: per step what was added (counts), and the
steps skipped and why.

## Recipes: Verbs data (nouns, adjectives, can-verbs, verb tables)

**Why:** the Verbs game will build its third word from the word packs, by meaning, and play many more verbs. These four
recipes add the data; the game code comes later. Read **"Growing the content" in `docs/verbs.md` first**: the `vb` field,
the fixed tag list and the rules are there. Any AI can do these (Gemini, another Claude chat): the steps are the same.

**For all four:**
- **Input:** a language. Do the whole task for that language in one PR. Branch from `main`: `lang/<code>-vdata-<task>`
  (`nouns`, `adj`, `act`, `verbs`), for example `lang/de-vdata-nouns`.
- **English (`en`) first.** `en` is the pack for Swedish speakers: there the word (`w`) is English and `en` holds Swedish.
  The other languages follow the English tagging **by meaning**: open the `en` branch of the same task (or `main` once it is
  merged), find the word with the same meaning, and use its tags, checking that they still fit in this language. A word with
  no English match is tagged on its own. List differences from English in the PR.
- Only add the `vb` field. Never change, reorder or remove words or other fields (saved progress depends on them).
  Use only the tags in the list in `docs/verbs.md`; if a word needs one that isn't there, leave it untagged and list it
  under "Needs app work".
- Do a separate review pass: does every tagged word fit every verb that takes its tag, for every person ("I eat a chair")?
  When in doubt, leave the tag out: fewer, safe tags beat many risky ones.
- Run `node tools/check.js` before the PR. In the PR description: how many words got which tag, what was left out and why.

### Recipe: Verbs data: nouns

**Files:** every noun in `languages/<code>/packs/*.json` (not the DNA packs: `dwho`, `dact`, `dptm`, `dplot`).

**Do:** `vb.t` with the meaning tags that fit; `vb.mass: 1` when the word is normally used without an article in "I eat /
drink / buy ___" (water, bread, tea, rice); for every `place`: `vb.go` and `vb.at`, each `[phrase, English]`, the way people
really say it (*al médico / en el médico*, *zum Arzt / beim Arzt*, *till affären / i affären*, *à la plage / à la plage*,
*to the shop / at the shop*). Japanese: also `vb.in` (で: where something is done): `"go": ["がっこうに", "to school"]`,
`"at": ["がっこうに", "at school"]`, `"in": ["がっこうで", "at school"]`. A noun that fits no tag gets no `vb`.

### Recipe: Verbs data: nouns, part 2

**Why:** three things the first nouns pass didn't ask for (format in `docs/verbs.md`, "Growing the content").
**Files:** the noun packs, as in "Verbs data: nouns" (run it after that one is merged for this language). Branch
`lang/<code>-vdata-nouns2`.

**Do:**
- `vb.my: 1` on every family word (mum, dad, brother, sister, son, daughter, grandparents, aunt, uncle, cousin, husband,
  wife…), and keep their `person` tag. Not in Japanese (its family words already mean "my").
- Sports and games: add the `play` tag and `vb.play`, `[the phrase after "play", English]` (*["al fútbol", "football"]*,
  *["Fußball", "football"]*, *["au football", "football"]*, *["fotboll", "football"]*, *["サッカーを", "football"]*;
  `en`: *["football", "fotboll"]*). Look for them in `sport`, `toys` and the other packs (football, tennis, chess, cards,
  hide-and-seek…). A ball, a bat or a board is a `thing`, not `play`: the game is played, not the ball.
- Musical instruments: the `inst` tag and `vb.inst`, `[the phrase after "play", English]` (*["la guitarra", "the
  guitar"]*, French *["de la guitare", "the guitar"]*, German *["Gitarre", "the guitar"]*, Swedish *["gitarr", "the
  guitar"]*, Japanese *["ギターを", "the guitar"]*). Keep any `thing` tag.
- Check every `mass` again: only when the bare noun works after *I eat / drink / buy* in this language. Remove it from
  "a loaf of bread" and the like.

### Recipe: Verbs data: adjectives

**Files:** `adj.json`, `adj2.json`, `feel.json` in `languages/<code>/packs/`.

**Do:** `vb.t`: `state` (how a person is right now: tired, hungry, ready), `trait` (how a person is: tall, kind, clever),
both, or none (an adjective that doesn't describe a person: colours, shapes, materials). When the meaning changes with the
tag, `vb.en2` gives the other English: *listo* `"t": ["trait", "state"], "en2": {"state": "ready"}` (en = "clever").
`vb.fm`, the forms: Spanish and French `[m, f, m plural, f plural]` (*cansado, cansada, cansados, cansadas*), Swedish
`[en, ett, plural]` (*stor, stort, stora*). German, English and Japanese: no `fm`.

### Recipe: Verbs data: can-verbs

**Files:** `verb.json`, `verb2.json`, `verb3.json` in `languages/<code>/packs/`.

**Do:** `vb.t: ["act"]` on every verb that can follow *can* for every person and still make an everyday sentence on its own
(*puedo nadar, ich kann schwimmen, jag kan simma, I can swim*). Japanese has no separate *can* verb in this pattern: for
`ja`, tag the verbs that work in ～ことができます (*およぐことができます*). Leave out verbs that need something more to make sense (*to put*,
*to give*) and reflexive verbs.

### Recipe: Verbs data: verb tables

**File:** `languages/<code>/verbs.json` (Spanish, German, Swedish and Japanese have one; for English and French, make it:
copy the Spanish file's `format`, write `lang`, the `persons` in that language's order with `w`, `en`, `k`, `g`, `s` as in
`docs/verbs.md`, `verbs: []` and `rest: {}`).

**More verbs (input "Count: <n>" or "Count: all"):** when `more` already has verbs, add the next `n` verbs instead (`all`:
every verb in the language's `verb`, `verb2` and `verb3` packs that isn't in `more` yet and fits *who + verb + third word*),
most common first, in the same format and with the same rules. Also give the four verbs in `verbs` their `parts` (the
same forms with `|`), if they don't have them yet. Branch `lang/<code>-vdata-verbs-<n>`. List the verbs added and the
ones skipped (and why) in the PR.

**Do:** add a list `more` (leave `verbs` and `rest` as they are) with these 25 verbs, in this order, each as in the example
in `docs/verbs.md`: **eat, drink, read, write, buy, need, have, take, wear, play, open, close, cook, see, call, visit, help,
go, come, live, work, sleep, can, want, must.** Skip a verb that doesn't fit *who + verb + third word* in this language
(reflexive, separable, *gustar*-type) and say so in the PR.
- `forms`: present tense, in the order of the file's `persons`; Swedish and Japanese (`given`): one form (Japanese: polite
  ます form).
- `parts`: the same forms with `|` between stem and ending; no `|` in a fully irregular form; Swedish: leave `parts` out.
- `en`: `[base, he/she form]`: `["eat", "eats"]`; *can* / *must*: `["can", "can"]`.
- `takes`: the tags its third word can have (a place verb takes `go` or `at`; *can, want, must* take `act`). Only tags from the
  list. German: `case: "dat"` for a dative verb. Japanese: `p`, the particle (を, に, で).
- Check every form twice, against a grammar you trust: these tables are what players learn.

## Recipe: Verb endings

**Why:** in the game Verbs the player joins who + the verb's form + an ending ("yo" + "me ducho" + "con agua fría"). Mix can play
only about 50 verbs per language. This gives every verb in the verb packs its forms and endings, so any verb pack can be played.
The finished example is Spanish Verbs 2: `languages/es/verbs/verb2.json` and `languages/es/verbs/general.json`. Read both first, and
"Content per verb pack" in `docs/verbs.md` (the format).

**Inputs:** a Language (`en`, `es`, `de`, `fr`, `sv`; not ja) and Packs, done in that order. Optionally Own (own endings per verb, default 10: a board needs up to nine).

**Do, for the language once** (in the PR of the first pack): `languages/<code>/verbs/general.json`, if it isn't there. The same five groups
as Spanish (`when`, `often`, `how`, `where`, `with`), 8–12 endings each. Written for the language, not translated word for word. Where the language's
adverb packs (`adv`, `adv2` …) or the time pack have a fitting word, use it exactly as it is written there: the game can then
count it as a word being learned.

**Do, for each pack:** `languages/<code>/verbs/<pack>.json`, every verb of the pack in the pack's order:
- `i` and `of`: the word's place in the pack (from 0) and the word exactly as in the pack.
- `en`: the translation as it goes after the person, `["have a shower", "has a shower"]`. In the English pack it is Swedish, one form: `["duschar"]`.
- `forms`: the present tense, one for each of the `persons` in `languages/<code>/verbs.json`, in that order. Everything that changes with the person
  or belongs to the verb goes in here: reflexive pronouns and fixed parts ("me cepillo los dientes", "brush my teeth", "putze mir die Zähne",
  "sätter mig"). Swedish: one form when it is the same for everybody, otherwise one per person.
- `parts`: the same forms with `|` before and, if something follows, after the ending ("me cepill|o| los dientes"). No `|` in a form with
  no ending or a fully irregular one ("voy", "bin"). Not for Swedish.
- `tail` (German separable verbs): the part that stands last, `"tail": "auf"` for "ich stehe … auf". Not in the forms, not in the endings.
- `takes`: only when the verb really takes things from the word packs: the meaning tags in `docs/verbs.md` (food, drink, thing, wear …). German
  `"case": "dat"` for a verb with a dative object. A verb that is already in `verbs.json` under `more`: start from its forms and `takes`.
- `ends`: the general groups whose endings **all** work with this verb. Leave a group out if even two of its endings are wrong or nonsense ("drive on
  tiptoe"). A verb that needs an object ("water", "choose") usually gets none.
- `own`: 10 endings (or the number in Own) made for this verb, `[ending, translation]`. A third item when the English needs another verb:
  `["la cuenta", "the bill", ["ask for", "asks for"]]`.
- `skip` at the top: verbs that don't fit who + verb + ending, with the reason (Spanish *gustar*: the person isn't the subject; verbs about
  the weather).

**Rules for every ending** (own and general):
- **Short: 1 to 3 words and at most 16 characters, spaces included** (her OK, 1 Jan 2027). An ending is one puzzle piece on one line, not half a sentence.
  Articles and prepositions count as words. At least half have 1 or 2 words. Nothing that fits? Write another ending, don't shorten a long one until it
  is dull. Longer in German, where one compound word can be long: up to 18. The translation has no limit, but keep it short too.
- It works with **every person** of that language, he, we and the formal ones too. So nothing that changes with the person: no "my / your / his", no adjective that
  agrees (Spanish *cansado*, *descalzo*), no "like a cat" after "we". In the translation, `{my}` and `{self}` stand for the word that fits the person
  ("with {my} fingers").
- It follows the verb form directly, so that who + form + ending is a whole, natural sentence. Present tense: nothing that needs another tense ("yesterday").
- Different kinds per verb, not ten places. About half plain ones that people really say, and the rest small, odd and concrete: one unexpected word does it
  ("with a fork", "the cactus", "on the throne"). Cosy humour. No jokes about weight or diets, nothing about death, injury, drunkenness or dangerous driving.
- Within one verb no two endings have the same text or the same translation, the general ones of its `ends` included.
- Translations are natural English (Swedish for `en`), not word for word.

**Check before you commit, in a second pass:** read every form aloud in your head for every person (stem changes, accents, irregular forms); read every ending with "I", "we" and
"they"; then check by a small script of your own, not committed: the number of `forms` and `parts` equals the number of persons, `parts` without `|`
equals `forms`, every ending has at most 3 words and 16 characters, no doubles within a verb, every verb of the pack is in `verbs` or `skip`, valid JSON. Then `node tools/check.js` and
`git checkout languages/meta.json`.

**PR:** one per pack, branch `lang/<code>-verbs-<pack>-<date>`, all from `main` (each pack has its own file, so they never clash; the first one also brings
`general.json`). In the description: the number of verbs and endings, what was skipped and why, ten endings you like, and anything the format can't
express. Don't wait for an answer: go on with the next pack.

## Recipe: Verb endings: DNA Action

**Why:** the game Verbs plays DNA's Action pack (`dact`) through the verb packs, which only have the present tense. The other half of Action, the past
and the polite forms (*era, tenía, quería, podría*; *was, had, would, should*), is where the forms look alike, and nothing plays it. This gives each
of them a board with every person (Stefanie's OK, 1 Jan 2027). The finished example is `languages/es/verbs/dact.json`; read it first, then "DNA's
Action" in `docs/verbs.md` (the format) and the recipe "Verb endings" above: its rules hold here too, except where this one says otherwise.

**Input:** a Language (`en`, `es`, `de`, `fr`, `sv`; not ja). Optionally Own (endings per board, default 10).

**Do:** `languages/<code>/verbs/dact.json`, one board for each verb form in `languages/<code>/packs/dact.json` that isn't a plain present tense in the verb
packs' files (`languages/<code>/verbs/*.json`), in the pack's order.
- **One board can hold several words** of the pack (*fui* and *fue*; *was* and *were*): all their places go in `i`. Two words with different verbs or tenses never share one.
- **Leave out:** the present forms that a verb pack's file has; and, in `skip` with the reason, the words with no person (*hay*, *il y a*, *es gibt*, *det finns*, *there is*).
- **English pack:** also *don't / doesn't* and *didn't* (the endings are verbs: "like tea", "know why"), *will, may, might, used to, have to / has to, want to*.
- **German:** the perfect is a board per word: `forms` = *habe, hast, hat* … or *bin, bist, ist* …, `tail` = *gemacht, gegangen* (it stands last: "ich bin gestern nach Hause gegangen").
- **French:** the perfect whole in the form (*ai fait, as fait*), no `tail`. With *être* the form agrees: masculine for *je* and *tu*, *elle est allée*,
  plural for *nous, vous, ils*.
- **Swedish:** one form for everybody, `["hade"]`.
- `en`: one form when it is the same for everybody (`["wanted"]`), two for base and he / she (`["have to", "has to"]`), three for I, you / we / they, he / she
  (`["was", "were", "was"]`). The same in the third item of an ending (`["miedo", "scared", ["was", "were", "was"]]`). In the English pack: Swedish, one form.
- `takes` only as in the present tense of the same verb (*tenía*: thing, animal), never `act`. No `ends`.

**The endings** (10 per board): short as always (1 to 3 words, at most 16 characters, German 18), and every one works for every person.
- **About half have one of DNA's own small words** from `dwho`, `dptm` or `dplot` (*algo, otro, todo, aquí, ayer, también, demasiado*): *quería* **algo más**, *tenía* **otro plan**.
  Spread them: no small word in more than four boards if you can help it, and never words that change with the person (*conmigo, mi*).
- The tense fits: *ayer* with a past form is fine, *mañana* with *podría* too. Not all ten with a time word.
- Two boards with the same English (*podía* and *podría*, both "could") get endings that show the difference: what somebody was able to, and what somebody could do now.

**Check, PR:** as in "Verb endings", and every word of `dact` is on a board, in `skip` or a present form in a verb pack's file (list the last ones in the PR). Branch
`lang/<code>-verbs-dact-<date>`. In the description: the boards, the words left out and why, ten endings you like.

## Recipe: Slot lists

**Why:** the shared lists of swappable phrases for slots (docs/slots.md, her design 18 Dec 2026): one file per
language, written once, used by every pack.

**Input:** a language (not ja).

**Do:** read `docs/slots.md` (the kinds, their promises, the sizes). Write `languages/<code>/slots.json`
(`"format": "sprakvind-slots/1"`) with every kind in the table, at its size, plus the typed kinds this language needs
(es, fr: `someone_m`, `someone_f`, `someone_pl`, `adj_m`, `adj_f`, `adj_pl`; sv: `someone`, `someone_pl`, `adj_en`,
`adj_ett`, `adj_pl`; de, en: `someone`, `someone_pl`, `adj`). Every entry `[phrase, translation]`, the translation in
the course's base language (Swedish for `en`, English for the others), lower case. Each phrase:
- complete on its own (its preposition, article, word order), so it fits any sentence that keeps the kind's promise;
- everyday words, A1–A2, a few A2–B1 at most; natural in the language, written fresh (don't translate another
  language's list);
- for `when_past`: finished events only; `how` and `adj`: ones that fit almost any action / thing; `because`: present
  tense, general enough to fit many sentences;
- no two that mean the same.

Then a separate review pass: for every kind, try three different sentences that keep its promise and check that every
phrase fits each. Replace any that don't.

**Check before the PR:** valid JSON (`python3 -m json.tool`), every kind there, sizes as in the table, no duplicates.
Change nothing outside `languages/<code>/slots.json`.

**PR:** branch `lang/<code>-slots`. In the description: the kinds and their sizes, and any phrase you weren't sure of.

## Recipe: Slot lists: extend

**Why:** more phrases in a language's shared slot lists (docs/slots.md), when one feels repetitive.

**Inputs:** a language (not ja), and how many phrases to **add** per kind, one per line: `when: 20`, `with: 10`… Only
the kinds given grow. A typed kind counts on its own (`someone_f: 5`); a plain name grows all its typed versions the
same way (`adj: 5` in Swedish = 5 each to `adj_en`, `adj_ett`, `adj_pl`). A new kind from docs/slots.md that the file
doesn't have yet is made with that many.

**Do:** read `docs/slots.md` and the existing `languages/<code>/slots.json`. Add the new phrases at the **end** of each
list; never change, reorder or remove what is there. The same rules as "Slot lists": complete on their own, everyday
words, natural in the language, written fresh, keeping the kind's promise; no phrase that means the same as one already
in the list. Then the same review pass (each new phrase tried in three sentences that keep the promise).

**Check before the PR:** valid JSON, the right number added per kind, no duplicates in a list. Change nothing outside
`languages/<code>/slots.json`.

**PR:** branch `lang/<code>-slots-more`. In the description: how many added per kind, and any phrase you weren't sure
of.

## Recipe: Slots: backfill

**Why:** slots for the example sentences of a pack that already exists (docs/slots.md).

**Inputs:** a language (not ja), a Pack, `Slots: <static>/<global>/<local>` (default `.45/.40/.15`): the shares are a
ceiling, not a quota; and `Local: <n>` (default 4, up to 8): how many alternatives a local slot gets.

**Do:** read `docs/slots.md` and the language's `languages/<code>/slots.json` (if it doesn't exist yet: stop and say so;
the "Slot lists" task comes first). Go through the pack's words. For each `x`, decide:
- **global slot** where the sentence already has a phrase that keeps a kind's promise (for example a habit with a time
  phrase: `when`). Add `"xs": { "k": "<kind>", "d": [phrase in x[0], phrase in x[1]] }`. Every entry of that kind must
  fit; try three of them in the sentence before deciding;
- **local slot** where one phrase could naturally be something else (a place, an object): add
  `"xs": { "d": [...], "o": [[..], [..], [..]] }` with Local alternatives that fit as well as the default (fewer only
  where no more fit naturally: never force one; say so in the PR);
- **static** otherwise.

**Never change `x`** (or `q`, `xa`) in a backfill: only add `xs`. Don't reorder or remove words. One slot per word.
Stay at or under the shares.

**Check before the PR:** `d[0]` appears exactly once in `x[0]` and `d[1]` once in `x[1]`; every global `k` is in
`slots.json`; local slots have Local alternatives (or fewer, noted); `node tools/check.js`. Then a separate review pass: read every slotted
sentence with two other entries swapped in, and drop the slot when one doesn't sound natural. Change nothing outside
the pack file (leave `languages/meta.json` out, as always).

**PR:** branch `lang/<code>-slots-<pack>`. In the description: how many static, global (per kind) and local.

## Recipe: Voiced sentences

**Why:** extra example sentences for a word, each written in one of a dozen character voices, because they are more
fun and memorable than a language course's sentences (her plan, 18 Dec 2026; the tests are in
`docs/ideas-personalities.md`). No longer a pilot: Trains' Translate shows them to every player, about half the time
for a word that has them (31 Dec 2026), so every sentence must be good enough to publish. Other games come later.

**Input:** a language, one pack, and optionally `Per word: <n>` (how many voiced sentences each word gets, 1–4; default
3; 4 for verbs, the DNA packs and adjectives; never fewer for B1–B2 packs, her call, 18 Dec 2026). Write the model you are running as in the file (`model`), e.g. `claude-opus`.

**Read first:** `docs/voices.md` (the voices: ids, versions, the description of each). Use each description exactly
as written there; never look up or name where a voice came from. Also read the **related** packs' files in
`languages/<code>/voiced/`, at most 4 (not all of them, it costs too much; her OK, 31 Dec 2026): the packs of the same series (Verbs, Verbs 2…), of the
same kind of word and level, or of the same life area. Don't repeat their jokes or situations. If the same pack already exists in other
languages (`languages/*/voiced/<pack>.json`), prefer new jokes, but a repeat across languages is fine (her call), and
languages may run side by side.

**Which voices, how many:** Per word sentences for every word (default 3; 4 for verbs, the DNA packs and adjectives). Take
the voices from this list of 16 slots, in order, carrying on from word to word and starting again at the top when it
runs out:

deadpan, wit, literal, cynic, undecided, joker, fewwords, polite, bigtalk, fussy, whirlwind, wit,
literal, cynic, undecided, joker

(`star` is no longer used, her call, 22 Dec 2026; `polite` shows politeness in what he does and never leans on the same hedging phrase, docs/voices.md.)

A word never gets the same voice twice: if the next slot's voice is already on that word, swap it with the slot after.

**Each sentence:**
- Uses the word (any natural form) in the meaning the pack gives it (its translation shows which). **Very important**: the
  player is learning this word from the line. Not another meaning, not a different word from the same family, never left out.
- At most 12 words (Japanese: about as short), and it has a verb.
- In the language itself, and it must sound like something people really say in it. Borrowing the best ideas from
  another language's voiced file is fine when they work very well in this one (her call, 31 Dec 2026), but never
  translate line by line. When an idea doesn't work well here, write a new one.
- Where words change with the speaker's gender (es, fr…), use the voice's gender from docs/voices.md, always.
- Easy (A1–A2). Use the tense that sounds natural; mostly present.
- Gentle: no meanness, nothing sad or scary, nothing that needs knowing a TV show. No jokes about weight, dieting or
  calories (her rule, 31 Dec 2026).
- Shows the voice through how the person talks and reacts. No favourite object made up for them.
- A voice's main trait shows in about half of its sentences; the others are ordinary sentences with a small touch.
- A voice with an **Ideas** list in docs/voices.md (Literal, Fewwords): follow the rules above the voices there. Each
  idea at most once per pack, about a third of the lines without one, and first the ideas the related packs didn't use.
- Within one voice: each item of its description at most once in 10 sentences, no word from the description repeated,
  varied openings, no catchphrase or pet word twice, and no famous catchphrases.
- At most one "!" in three sentences per voice. No semicolons.
- No work or office settings (printers, emails, meetings), unless the word itself is about work.
- Skip the over-used jokes: goats, soup, borrowed coats, a curtain rising, a key in the fridge or freezer, the circus,
  Monday being asked to leave, "the world will learn my name", forgotten shoes, towels, "my face always looks like
  this", standing up to show excitement, Paris.
- No formula within a voice: for example `literal` putting a word in quotes and correcting it, or `polite` saying thank you
  every time. At most two sentences in ten of the same shape.
- Also skip sentences marked `"drop"` in earlier files, and their jokes.
- Not every sentence a joke: a small surprise or a real reaction is enough. Don't reuse a joke across voices.
- With its translation into the course's base language (the same as the pack's `x`: for `en` that is Swedish, for the
  other languages English), natural, not word for word.
- Level `1`, or `P` when it uses the past tense or a word above A2.

**File:** `languages/<code>/voiced/<pack>.json` (the game and `tools/check.js` ignore this folder):

```json
{
  "format": "sprakvind-voiced/1",
  "lang": "en",
  "pack": "feel",
  "model": "claude-opus",
  "date": "2026-12-18",
  "words": [
    {
      "i": 0,
      "w": "proud",
      "s": [
        { "v": "deadpan@3", "lv": "1", "x": ["…the sentence…", "…its translation…"] },
        { "v": "wit@3", "lv": "1", "x": ["…", "…"] }
      ]
    }
  ]
}
```

`i` is the word's position in the pack (from 0), `w` its word, `v` the voice id and its version from docs/voices.md.
She marks rejects later with `"drop": "<why>"`; never delete a sentence that has one.

**Check before the PR:** run `node tools/voiced-ids.js` (every sentence gets its `id`), then `node tools/voiced-check.js` (no errors; read its warnings); every word of the pack is there with Per word sentences; the counts per voice follow the slot
list; no sentence over 12 words; the JSON is valid (`python3 -m json.tool <file>`). Then **the word check**, line by line, short
lines too: is the pack's word in the line, does it mean there what the pack says, and is it used the way people use it? Then a separate review pass: read
each voice's sentences together and replace any that are doubtful, wrong in the language, repeat a joke, or sound like
a formula. Change nothing outside `languages/<code>/voiced/`.

**PR:** branch `lang/<code>-voiced-<pack>`. In the description: the number of sentences per voice, and anything that
was hard (a word whose meaning didn't fit a voice, a rule that couldn't be kept).

## Recipe: Extended field

**Why:** a word's extended field (`extended`; definition, fill in, clue, synonyms, near synonyms, opposites, easily confused,
look-alikes; all in the language itself) feeds the Casino's other kinds of question (Test mode, games/casino-sense.js).
Only Swedish has it so far; this fills other languages and packs so she can see whether the questions are interesting
(her plan, 18 Dec 2026).

**Input:** a language (not ja), one pack, and optionally `Words: <n>` (how many of the pack's words get one; default
`all`). With fewer than all, take the words that give the best questions (clear meaning, good opposites or look-alikes).

**Read first:** "The extended field" in `docs/adding-word-packs.md` (every key, its rules) and the Swedish packs that
have it (`languages/sv/packs/feel.json`, `adj.json`, `verb2.json`, `adv2.json`) as examples of the style.

**Do:** add `extended` to the chosen words of `languages/<code>/packs/<pack>.json`:
- `df`, `gap` and `clue` on every chosen word; `syn`, `near`, `opp`, `look`, `close` only where there is something good
  (leave a key out rather than force it).
- Everything in the language being learned, at the pack's level or easier; `gap`'s answers in the form the sentence
  needs, with exactly one that fits.
- A word is in only one of the lists, and a definition or clue must not fit a word in `opp`, `look` or `gap`.
- Change nothing else: never reorder, remove or rename words or other fields.

**Check before the PR:** `node tools/check.js` (no errors). Then a separate review pass: read every `gap` and check
that only one answer fits; replace anything doubtful.

**PR:** branch `lang/<code>-more-<pack>-<yyyymmdd>`. In the description: how many words got `extended`, and per key how
many have it.

## Recipe: Subtext and What fits?

**Why:** two Casino question types for players who are Following, middle to late: Subtext (a line, a question, six
answers; meant but not said) and What fits? (a sentence with one or two gaps, six options; only one fits the
meaning). Format, rules and examples: `docs/sense.md` (her design, 20 Dec 2026).

**Input:** a language (not ja), one pack, and optionally:
- `Count: <n>` per type. Default: 35, or the pack's word count when that is more.
- `Types: subtext, fits` (default both).
- `Fixed: <share>` of the Subtext questions that are fixed (default `.5`; the rest are dynamic, with plugs).
- `Gaps: <one>/<two>`: the share of What fits? questions with one and with two gaps (default `.3/.7`).
- `Variety: <n>`: the fewest words a plug must have for each gender it is used with (default 4).

**Read first:** `docs/sense.md` (all of it), `docs/voices.md`, the pack (`languages/<code>/packs/<pack>.json`), the
packs your plugs will draw from, `languages/<code>/slots.json`, and the voiced files of this pack and its related packs
(`languages/<code>/voiced/`, chosen as in "Voiced sentences") so the jokes don't repeat theirs.

**Write** `languages/<code>/sense/<pack>.json` and `languages/<code>/sense/<pack>.notes.json` (append to them if
they exist; never change or renumber what's there):
- **Natural in the language.** The best ideas from another language's file may be borrowed when they work very well in
  this one (her call, 31 Dec 2026), but never translate the file question by question: check every borrowed question
  again, since a wrong option can fit in one language and not in another. The question, answers,
  translation and why in the course's base language (English; Swedish for `en`), natural.
- **Built around the pack's words**: use as many different words as you can; no word gets a third question before
  every word has one.
- **In the voices**, by weight: the 16-slot rotation in docs/voices.md, in order, carrying on through both types.
  Two questions in a row never have the same voice.
- **Subtext:** Fixed share fixed (meant-not-said lines whose point needs that exact word), the rest dynamic (choice
  questions: what's wanted, what's refused, with plugs, the answers built from the same plugs). **Every dynamic
  question is its own template**: never reuse a line. Mix the kinds of no: clear no, hidden no (a fact rules it
  out), meant but not said (irony, politeness). Answers short (up to 8 words), six, exactly one right, each wrong one
  labelled with what it catches (`refused`, `added`, `literal`, `part`, `lost`).
- **Vary the joke's shape** (after the Swedish pilot, 20 Dec 2026): the "I'm not X, I'm just…" denial at most once in
  10 questions. Let each voice's own description decide how it lands (understatement, an oddly specific detail, a
  boast that undercuts itself, dithering, a terse order, taking it literally, polite refusal, sarcasm…), so two
  voices never tell the same joke.
- **Ask what happens, not whether the word fits**: not "Is he jealous? → Yes", but what really happened, what they
  will do, what they want, what they think of it. The answer must not simply restate the pack's word, and "yes" must
  not be right more often than the other answers.
- **Mix the question words** (after the second Swedish run, 20 Dec 2026): "What" in at most about half of the
  questions; the rest a mix of Why, How, Which, When and Who. A yes / no answer only when it carries the reason ("No,
  he's in the wrong city"), and at most about 1 in 8.
- **Plugs: prefer their own word list** (`list`, docs/sense.md): words picked for that line, which don't have to be
  in any word pack, each with its gender and its base-language form with its article. One kind of thing per list.
- **No answer gives itself away by its kind:** all six answers are the same kind of thing as the right one (if it's
  a piece of clothing, so are the others, never a pencil, an apple and a stapler).
- **Plugs never cause a gender trip-up:** a `say` line for every gender the question takes, and every plug has at
  least Variety fitting words for each of them. Write a line for every gender the word list allows (in Swedish both
  `c` and `n`, not only `c`), so the question varies as much as it can. In English base-language fields never put
  "a" or "an" before a plug (it would give "a apple"): use "the {A}", or rephrase. Read the line with three different words from each plug: if any
  sounds wrong, narrow the plug with `words` / `not` / `tag`.
- **"The" or "my" for a thing the listener already knows** (31 Dec 2026): in English lines `{A+}` gives "a vase", which is
  wrong once the thing is known ("Mum hid a vase… she forgot to hide a teapot"). Write "the {A}" or "my {A}". In
  Swedish the word list can hold the definite form instead (`"en": "vasen"`), so `{A+}` gives "vasen". Read every
  filled-in line aloud, in both languages.
- **No jokes about weight, dieting or calories** (her rule, 31 Dec 2026).
- **What fits?:** Gaps share of one-gap and two-gap sentences. Six options, the first is the right one; every
  option fits the grammar, only the first fits the meaning; the clue is elsewhere in the sentence (a "but", an "and
  then", a tone). **One-gap questions:** every wrong option must make a sensible sentence if you read only the gap's
  own clause, so the answer can't be found from the words right next to the gap ("Säg tack. Var ___." fails this).
- **Wrong options are real competitors** (after the Swedish packs, 20 Dec 2026): every wrong option, and every wrong
  word in a two-gap option, must be plausible on its own, the kind of thing a player could pick; no nonsense fillers
  ("baklänges", "blå", "soffa" in a sentence about cleaning). No filler word or phrase in more than two questions of a
  pack. Plugs and slots only outside the gaps. In the notes file, for every question, one short reason
  per wrong option (`fails`).
- Japanese: not this recipe.

**Check before the PR:** `node tools/sense-check.js languages/<code>/sense/<pack>.json` (no errors). Then a
separate review pass: read every question as a player would; for every What fits? put **each wrong option into the
whole sentence** and read it: if it also makes sense, even as a joke, change the option or the sentence, so truly only the first
option fits; for every Subtext check there is only one defensible answer; replace anything doubtful, flat, or wrong
in the language. Change nothing outside `languages/<code>/sense/`.

**PR:** branch `lang/<code>-sense-<pack>-<yyyymmdd>`, one pack per PR. In the description: the counts per type
(fixed / dynamic, one gap / two gaps), the words used and how many questions each got, and anything you were unsure
of.

## Recipe: Voiced short lines

**Why:** the voiced sentences are 9–12 words, too long for Trains' Short and Medium trains and for newer learners
(her plan, 18 Dec 2026). Short lines in the same voices fill that gap, and can later serve the first round and the
DNA activities.

**Input:** a language and one pack, optionally `Count: <n>` (default 30). Not Japanese.

**Read first:** as in "Voiced sentences" (docs/voices.md, the related packs' files in `languages/<code>/voiced/`, the same pack in
other languages), and the language's DNA packs (`languages/<code>/packs/dwho.json`, `dact.json`, `dptm.json`,
`dplot.json`).

**Where:** in the pack's voiced file, `languages/<code>/voiced/<pack>.json`, under the word each line uses (append to
the word's `s`; add the word's entry, `i` and `w`, if it has none yet; make the file as in "Voiced sentences" if
there is none). Never change or remove the sentences already there.

**Which words, which voices:** Count lines across the pack, at most 2 per word; pick the words that make natural short
lines, and spread them over the pack. Voices: the 16-slot list of "Voiced sentences", in order, carrying on from the
last voice used in the file (or from the top), and a line's voice not already on that word where possible (else take the slot after).

**Each line:** every rule of "Voiced sentences" holds, except the length:
- 3 to 6 words (punctuation doesn't count): about half 3–4 words, half 5–6. Japanese: not this recipe.
- A whole sentence that makes sense on its own, with a verb (an imperative counts). No "he said", no names.
- **It needs a point too** (31 Dec 2026): a small surprise, a reaction or something true, never just the word in an empty
  sentence. Not "I will help happily.", but "Panic is for after breakfast."
- Uses the word in the pack's meaning, and where it fits naturally one or two of the language's DNA words (small
  words: who, what, here, always, again, too…), so newer learners meet them in context.
- A1 (`lv` `1`); mostly present tense. The voice shows in the word choice or reaction, even in four words.
- Its translation as in "Voiced sentences" (Swedish for `en`, English for the others), natural, not word for word.

**Check before the PR:** `node tools/voiced-ids.js`, then `node tools/voiced-check.js` (no errors; its "1–4 sentences"
warning counts these lines too, so it may show on words that got one: that's fine). Count the lines: Count in all,
none under 3 or over 6 words, at most 2 per word. The JSON is valid. Then the word check of "Voiced sentences", and a separate review pass: read each voice's
lines together; replace any that are doubtful, wrong in the language, or a formula. Change nothing outside
`languages/<code>/voiced/`.

**PR:** branch `lang/<code>-short-<pack>-<yyyymmdd>`. In the description: the lines per voice and per length (3–4,
5–6), and the DNA words used.

## Recipe: Voiced orders

**Why:** a trial (her idea, 18 Dec 2026): Market customers who talk in the voices of `docs/voices.md`, for Chatty and
Decoy orders. They go to a review file first; the game doesn't use them yet.

**Inputs:** a language, one shop (a goods shop id, as in "Market orders"), and how many orders of each level **per item
the shop sells**: `Chatty: <n>` and `Decoy: <n>` (default 1 each; 0 = none of that level). Decimals are fine:
`Decoy: 0.3` = a decoy order for about 3 in 10 items; `Chatty: 1.2` = one for every item, plus a second for about 2 in
10. So a shop selling 18 items with `Chatty: 1. Decoy: 0.5` gets 18 chatty and 9 decoy orders. Spread them: an item
gets a second order of a level only when every item has one, and pick first the items with the fewest existing orders.
`Items: <a>/<b>/<c>`: the share of orders with 1, 2 and 3 items (default `.6/.3/.1`; combos only: `0/.7/.3`). The number
of orders stays as Chatty and Decoy give it; Items only says how many of them are combos. Spread the items so each is in
about as many orders as the others, counting combos. Write the model you are running as in the file.

**If the file already exists** (a backfill, e.g. combos for a shop that has single-item orders): add to its `orders`,
never change or remove what is there, and don't repeat its jokes.

**Read first:** `docs/voices.md` (the voices, their versions, genders and descriptions; use the descriptions exactly,
never name where a voice came from), the "Market orders" recipe above and `docs/shops-schema.md` ("Item shops"): every
rule there about items, numbers, colours, levels and checkable orders holds here too. Also read the shop's existing
orders and every file already in `languages/<code>/voiced/`: don't repeat their jokes.

**Voices:** the same 16-slot list as "Voiced sentences", one voice per order, in order from the top, the levels mixed
down the list.

**Each order:**
- The order itself stays plain and clear: items from the shop only, said the plain way (number, colour and noun
  together, so the game can vary them), as many items as Items asks for (at most 3). Never let the voice change what is
  ordered.
- Combos: things that go together naturally (a coffee and a bun; two dogs and a rabbit), with varied numbers; every
  item in the text is in `items`, and nothing else is. A combo's decoy mentions a shelf item that is not in the order.
- The voice is in the talk around it: how the customer chats (`chatty`) or what they don't want and why (`decoy`).
  Decoys follow the Market orders rules (mostly another shelf item, varied excuses, sometimes a different number).
- At most about 20 words (25 for 3 items). Natural everyday language at A1–A2, exact grammar, the voice's gender where words change
  with it.
- The rules of "Voiced sentences" about the voices hold: shown through how they talk and react, the trait in about
  half, no formulas, no favourite object, the over-used jokes skipped, gentle.
- Written fresh in the language: don't translate another language's orders.

**File:** `languages/<code>/voiced/market-<shop>.json`:

```json
{
  "format": "sprakvind-voiced-orders/1",
  "lang": "sv",
  "shop": "cafe",
  "model": "claude-opus",
  "date": "2026-12-18",
  "orders": [
    { "v": "undecided@3", "lv": "decoy", "t": "…", "en": "…", "items": [{ "w": "ett te", "q": 1 }] }
  ]
}
```

Each order is a normal order (`t`, `en`, `items`, optional `words`, `lv`) plus `v`, the voice id and its version. She
marks rejects later with `"drop": "<why>"`.

**Check before the PR:** run `node tools/voiced-ids.js` (every order gets its `id`), then `node tools/voiced-check.js` (no errors; read its warnings); the numbers per level and per item count match the inputs, the voices follow the slot list, every item is sold in that shop and
matches its text, the JSON is valid. Then a separate review pass for natural, correct language, and to replace weak or
repeated ones. Change nothing outside `languages/<code>/voiced/`.

**PR:** branch `lang/<code>-voiced-orders-<shop>`. In the description: orders per voice and level, and anything hard.

## Recipe: New orders (hard and DNA)

**Why:** in the voiced orders so far the order nearly always stands in a sentence of its own ("En pizza, tack."; 92% of the
Swedish ones), so a player can find it and skip the rest. That is fine for the easy ones. These are the next steps up
(Stefanie's design, 21 Dec 2026): **hard chatty**, **hard decoy** and **DNA** orders. In the Market they are kinds of customers in a
mix: single, multi, chatty/decoy easy (every voiced order without `"hard"`), chatty/decoy hard, DNA.

**Bad examples (22 Dec 2026):** `languages/<code>/voiced/bad_examples/market-<shop>.json` holds the orders removed in the
22 Dec sort (ids `x_<id>_<yyyy_mm_dd>`: removed, and when, with the reason in `drop`). They are examples of what NOT to
write: the game never loads them. Never copy from them, never reword one into a new order, never move one back.

**After the pilot (21 Dec 2026):** the Café was done in sv, es, de, en and fr. The DNA orders worked best. Hard chatty
orders were too easy (the item was the only food named) and hard decoys could often be solved by finding the one item
with an article. The hard chatty and hard decoy rules were rewritten on 22 Dec 2026 (Stefanie): A2–B2, and decoys that
are more than refusals. The pilot's orders are refit with "Rework hard orders" below. Don't do more than the prompt asks for.

**Inputs:** a language, one goods shop, and how many: `Hard chatty: <n>`, `Hard decoy: <n>`, `DNA: <n>` (default 10 each).

**Read first:** `docs/voices.md`, the "Voiced orders" recipe above (its rules about voices, items, numbers, jokes and
language hold here, except where this recipe says otherwise), `docs/shops-schema.md` ("Item shops"), the shop's orders and
its voiced file, and for DNA the language's own four packs (`packs/dwho.json`, `dact.json`, `dptm.json`, `dplot.json`).

**The bar (22 Dec 2026, from Stefanie's test; every order passes all six):**
1. **It sounds like its voice:** you could tell who said it without the tag. The voice shows in how the person talks and
   what they notice, and its most obvious trait comes up in at most a third of that voice's orders.
2. **Real and oddly specific, never absurd:** a detail from an ordinary life you can picture (a situation, a habit, a
   place). No first names. Funny comes from the shop's own world (an exotic animal shop is odd by nature) or from how the
   voice sees things, not invented on top. If you can't picture the moment happening, rewrite it.
3. **The reason holds:** the thing ordered really fits or fixes what the customer describes. If the link needs
   explaining, rewrite it.
4. **Clear on first hearing and natural:** something a real person would say, and better than a language-school sentence.
5. **Something decides it:** a small word, a step you can follow while listening, or a decoy (below).
6. **Fresh:** a similar idea now and then is fine; the same idea in many shops is not.

Passed her test (office supplies, sv; don't reuse them): "Vi delar en whiteboard på kontoret, och ingen av
tuschpennorna fungerar. Så har det varit i ett år. Jag tar en svart, och den stannar i min väska." (cynic) · "Min dotter
har prov på måndag. Behöver hon en miniräknare, eller räcker telefonen? Läraren sa nej till telefoner, tror jag. Då tar vi
en miniräknare." (undecided) · "Min kollega bad mig köpa ”några gem”. Några betyder minst tre. Jag tar en ask, eftersom
det inte finns askar med tre." (literal). Failed: "Hon får ett kuvert, och i kuvertet ligger ett nej." (absurd); "Vi fick
nya datorer i måndags. De är långsammare än de gamla. Ett eget tangentbord, så att åtminstone något fungerar." (the
reason doesn't hold: a keyboard doesn't make a computer faster).

**The reason check:** for every order write in `why`, in one short line, what decides it and why the thing fits ("he
already has a phone, the TV is for the evenings"). If you can't say it in one line, rewrite the order.

**The test for all three:** cover everything except the shortest sentence that names an item. If you can still serve the
right thing, the order is not hard: rewrite it.

**No puzzles (all kinds, 22 Dec 2026):** a customer orders, they don't set a riddle. No weights, measures, prices or
facts the player must know (how many legs a dog has, litres per fish, kilos per horse); no "between four and six", "count
the letters", gaps between trees or rows to fill; no fractions beyond "half" (at most 10% of a batch). Steps are fine when
each is something a customer would naturally say and you can follow them while listening: "four of us, all except me";
"my two aunts won't share plates, so two each, one for the main course and one for dessert". If you have to work it out
on paper, rewrite it.

**Hard chatty** (`"lv": "chatty", "hard": 1`) and **hard decoy** (`"lv": "decoy", "hard": 1`):
- Level A2–B2. Hard because of how it is said: longer clauses, conditions, word order, the order late in the sentence.
  Not because of rare words for the shop's items.
- The talk matters: you need it to serve the right thing. The order can sit inside a longer sentence ("Te är för folk
  med små planer, så för mig får det bli en kaffe.") or be a plain sentence of its own, as long as the talk decides it.
- 8 to 30 words.
- **Spread what lands on the counter** (each kind, in every batch): at least a third have two things, at least half have
  a number above 1, and at least a third have a colour or size (`col`, `size`) where the item has them. A batch of single
  things, one of each, with no colour, is not hard: the player only has to find one word.
- Vary how they ask: it'll have to be, I'm leaning towards, she needs, could you pack, there's room for… No way in more
  than 20% of the batch. At most 20% say please or thank you, and never right beside the order.
- Vary where it comes: about a third each early, in the middle and late.
- Vary how the sentence is built, not only the words: no joining word (för, så, men / porque, así que / denn, also…) in
  more than 20%. Use questions, two short sentences, a condition (om…), the order first or last.
- **Hard chatty:** the talk carries the order, *and* a small word from the DNA packs or one simple step of logic
  decides how many or what: "…en smörgås åt henne och samma sak åt mig" → 2; "Four of us in the balloon… everybody needs
  a pancake except the pilot" → 3; "Är det grymt att skilja två körsbär som hänger ihop på samma kvist? De får följa med
  tillsammans." → 2. Logic is fine; puzzles are not (see "No puzzles"). Add `why` and `"keep": 1`, and `dna` when a
  small word decides.
- Hard chatty: no other food, drink or thing in the talk, from the shop or not, and no other number that could be
  served; that is what decoys are for.
- **Hard decoy:** something in the talk could be served by mistake. It doesn't have to be a refusal. Ways to do it (not a
  full list; new ways are welcome):
  - for later or somewhere else: "…och sedan tårta hemma"
  - someone else's food: "min bror åt pizza i går"
  - last time: "i går tog jag en korv"
  - something they already have: "jag har redan ett bröd hemma"
  - what the person before them ordered: "han framför mig tog tre korvar"
  - a question about one thing, then an order for another: "Är tårtan färsk? Då tar jag en kaka."
  - something sold out: "ni har visst slut på glass"
  - the shop's word inside another word: glassbil, kaffekopp, tårtkalas
  - the word as a name: "min katt heter Muffin"
  - an idiom with the word: "det är inte min kopp te", "kaka på kaka"
  - the word as a size or a comparison: "en hund stor som en pizza"
  - a price comparison: "tårtan kostar lika mycket som tre kakor"
  - a wish they won't act on: "jag drömmer om pizza, men…"
  - advice they ignore: "mamma säger att jag ska äta sallad"
  - a number about something else: the time, an age, a price, a bus line
  - food for an animal, or a use other than eating: "korven är till hunden"
  - a mistake last time: "förra gången fick jag en muffin av misstag"
  - a refusal: the refused thing gets as much room as the wanted one, and the no can be said without the word "no"
  - they correct themselves mid-order: "två, nej, en"
  - a gift they were given
  - an allergy, or someone at home who won't eat or use it
  - a plan that got cancelled
  - a word with a second meaning (avocado, the lawyer)
  - the item as a colour or a place name
  - something the item reminds them of
  - a shopping list someone else wrote, which they overrule

  **No tell:** the decoy is said the same way as the wanted thing: both with en/ett (un/una, ein/eine…) or both with a
  number, not "kniven" or "gafflarna" against "en sked". The decoy comes after the wanted thing as often as before it. A
  decoy can also be a number or a colour: "the red one is for my sister, I want two blue ones".

  At least 6 ways in a batch, and none in more than 20%. Once you have seen the translation it must be plain that there
  was only one right answer.
- **A good way for either:** a small word from any DNA pack decides inside the talk: "Vi har gått hela vägen från
  stationen i regnet, och nu vill alla fyra ha en varm soppa, utom min dotter, som aldrig fryser." → 3 soppor. Then also
  add `dna`, `why` and `"keep": 1`, as in DNA orders.

**DNA** (`"lv": "dna"`, `"dna": ["utom", "alla"]`, `"keep": 1`):
- A small word decides what to serve, or how many. Take it away or misread it, and the wrong thing lands on the counter:
  - "Vi är fyra. Alla vill ha en glass, utom jag. Jag har principer." → 3 glass (alla, utom)
  - "Antingen ett te eller en kaffe. Nej, vänta. Både och. Man lever bara en gång." → 1 te, 1 kaffe (antingen … eller, både … och)
  - "Min syster vill ha en kaka. Jag vill ha samma, fast två. Hon behöver inte få veta." → 3 kakor (samma)
- `dna`: the small word or words that decide, written exactly as in the language's DNA packs. At least one must be there.
- Good for this (English names; use the language's own words from its DNA packs, and spread them):
  - how many: both, every, everybody, nobody, except, without, the same, another, again, enough, only, either … or,
    neither … nor, both … and, also, me neither
  - who it's for: me, him, her, us, them, mine, yours, theirs, for, instead of
  - now or not now: already, still, yet, later, tomorrow, before, until, unless, if, otherwise
  - a change of mind: actually, instead, anyway, but, although, not
  - habit or today: always, usually, never, rarely, used to, did / didn't
  - maybe or sure: would, could, should, might, maybe, definitely
- Not: this one / that one (nobody can point), and words for time or place that change nothing on the counter.
- The same small word decides in at most 20% of the batch, and no two orders have the same build.
- A small word deciding inside longer talk is written as a hard chatty or hard decoy order (see above).
- Do the sum yourself and write it in `why`, in the language's base language, short: "four people, all except one: 3". `items` is the
  answer: 1 to 6 of each thing, at most 3 things.
- Only one answer. "A couple of", "some" or "a few" without a number is not checkable.
- `"keep": 1` always: the game changes numbers in other orders, and here that would break the sum.
- 6 to 20 words. Short is good.

**Fresh ideas:** don’t translate another language’s orders, and keep most ideas new, also when another language’s file for the
same shop is there to see. A shared idea now and then is fine.

**No reuse across shops (22 Dec 2026):** before you write, read the hard and DNA orders in the language’s other
`voiced/market-*.json` files and in `voiced/market-dna.json`. A similar idea now and then is fine; the same idea or build
coming back shop after shop is not: an order that
matches one there with only the names, the things or the numbers swapped is a reuse ("Nisse ska ha en get. Samma till
Karin." → "Tove behöver en anteckningsbok. Samma till Ali."; "the note says X, he means Y"; "they called me [thing] at
school"; "last time I asked for X and got Y"). A player meets every shop in one language, so they would see it again.

**Voices:** the 16-slot list of "Voiced sentences", in order, the three kinds mixed.

**File:** add to `languages/<code>/voiced/market-<shop>.json`, after what is there. Change and remove nothing. Every new
order gets `"src": "bar1"` (written to the bar, from 22 Dec 2026): that is how they are told apart from the older ones,
and the check's spread counts only these.

```json
{ "v": "wit@3", "src": "bar1", "lv": "decoy", "hard": 1, "t": "…", "en": "…", "items": [{ "w": "en pizza", "q": 1 }] },
{ "v": "literal@4", "src": "bar1", "lv": "dna", "dna": ["alla", "utom"], "keep": 1, "why": "four people, all except one: 3", "t": "…", "en": "…", "items": [{ "w": "en glass", "q": 3 }] }
```

**Check before the PR:** `node tools/voiced-ids.js`, then `node tools/voiced-check.js` on the file: no errors, and no warning
"the order stands on its own" or "tell" for a new order. The spread errors (two things, numbers above 1, colours, per
kind) mean the batch isn't hard enough: fix the orders. Then three separate passes:
1. Language: natural, correct, how someone would really say it.
2. Answers: read only `t`, write down what you would serve, and compare with `items`. Any difference: rewrite the order.
3. Shortcuts (hard decoy only): could someone who knows only the shop's words, and none of the rest, still
   serve it? Only the shop's word in the sentence, or the only item word with an article: rewrite it.

**PR:** branch `lang/<code>-new-orders-<shop>`. In the description: how many of each kind, the ways of asking used, the DNA words
used, and what in this recipe was unclear or hard to follow.

## Recipe: Rework hard orders

**Why:** the hard chatty, hard decoy and DNA orders written before 22 Dec 2026 were too easy (nearly all one thing,
one of it, no colour, and decoys with a tell), and some were absurd or in the `star` voice. This brings a shop's file up to
"New orders (hard and DNA)" while keeping every order that already passes.

**Inputs:** a language, a shop, and how many of each kind the file should have: `Hard chatty: <n>`, `Hard decoy: <n>`,
`DNA: <n>` (Stefanie gives them; a kind left out keeps the number it has). Where the file has fewer, write new ones by
"New orders (hard and DNA)" up to that number; never remove orders to get down to it. Optionally `Only: chatty` (or
`Only: decoy`): then check and refit only that kind.
Or `Only: variety` (22 Dec 2026), with a language and no shop: read every hard chatty, hard decoy and DNA order in all of
the language’s `voiced/market-*.json` files and in `voiced/market-dna.json`, find the ones that reuse an idea or a
build from another shop (see "No reuse across shops"), keep the first and refit the others with ideas of their own,
by every rule of "New orders (hard and DNA)", the no-puzzles rule included. One PR for the language, branch
`lang/<code>-variety`; in the description, how many were refit and which ideas were repeated.
Or `Only: puzzles` (22 Dec 2026), with a language and no shop: check every hard chatty, hard decoy and DNA order in all
of the language's `voiced/market-*.json` files, and every order in `voiced/market-dna.json`, against "No puzzles"
in "New orders (hard and DNA)", and refit only the ones that break it (for a generic DNA order: its gaps, `ask`, `dna`
and `why` change with it). One PR for the language, branch `lang/<code>-no-puzzles`.

**Read first:** "New orders (hard and DNA)" above, and what it tells you to read. Leave `voiced/bad_examples/` alone.

**Do (22 Dec 2026, up to the bar):** check every hard chatty, hard decoy and DNA order in
`languages/<code>/voiced/market-<shop>.json` against "New orders (hard and DNA)": the bar, the reason check, no tell, no
puzzles.
- If it passes, leave it. A good order that doesn't sound much like its voice can stay, as long as most of the file does.
- If not, refit it: keep the voice and the idea where they hold; if the idea is absurd or its reason doesn't hold, give it
  a new idea in the same voice. Keep its `id`; rewrite `en` and `why` to match.
- `star` orders (she is no longer used): give each another voice from the slot list (change `v`) and refit it in that voice.
- Then the spread: until `node tools/voiced-check.js` has no errors for the file, refit more orders so that they have a
  second thing, a number above 1, or a colour or size where the item takes one (the colours are in the pack's `col`, or in
  the shop's own orders). Prefer small changes to good orders ("en hink" → "två röda hinkar") over new ideas, and make the
  text say it plainly. Some orders stay one thing, one of it: the check only asks for the spread. In a DNA or hard chatty
  order the small word or the step must still decide after the change: check the sum, and update `why`.
- Leave the easy orders (no `"hard"`, not DNA) as they are.

**Check before the PR:** `node tools/voiced-ids.js`, then `node tools/voiced-check.js` on the file: no errors, and no
"tell" or "stands on its own" warning. Then the three passes of "New orders (hard and DNA)" for every order you changed.

**PR:** branch `lang/<code>-rework-<shop>`. In the description: how many were left as they were, refit and given a new
voice, and the check's last output.

## Recipe: Generic DNA orders

**Why:** DNA orders worked best in the pilot, but they are written for one shop. Generic ones are written once per
language with gaps for the things; the game fills them from the shift's shelf, so every goods shop (and the mixed market)
gets DNA customers. In a shop with its own DNA orders about 35% of the DNA customers say a generic one (her choice). The
game uses them through games/market-dna.js.

**Inputs:** a language and how many: `Generic DNA: <n>`.

**Read first:** `docs/voices.md`, the DNA part of "New orders (hard and DNA)" (its rules hold here, except where this
recipe says otherwise), and the language's four DNA packs.

**Each order:**
- `t` and `en` hold gaps for one or two things, `x` and `y`:
  - `{x:1}` one, with its article: "en kaka", "a cake", "una manzana", "einen Apfel" (German: the accusative)
  - `{x:pl}` the plural without a number: "kakor", "cakes"
  - `{x:2}` … `{x:6}` that many: "tre kakor", "three cakes"
- `ask`: how many of each the customer wants, the answer: `{"x": 3}`, or `{"x": 1, "y": 0}` (0: mentioned, not wanted).
- `dna` and `why`, as in DNA orders, and a voice `v` by the slot list.
- It must work for any thing in any goods shop: no eating or drinking words, nothing that fits only food, animals or toys.
- No word that points back to the thing ("soppan", "den", "it", "la", "ihn"): its form changes with the thing. Say it
  again with a gap, or build the sentence so it isn't needed.
- The same small word in at most 20% of the batch; no two orders with the same build.
- Something decides in every order: misread one small word or one bit of logic, and the answer comes out wrong.
- Nothing that belongs to another shop or service (a gate that was fixed, a table booked) and nothing unkind to an animal
  or a person: the thing may be a puppy.
- People are clear: "han", "hon", "honom" (he, she, him…) point to one person only.
- No puzzles, as in "New orders (hard and DNA)": no weights, measures or facts to know, no riddles, at most one step.
- Fresh in each language: don't translate another language's orders, and keep most ideas new, also when another
  language’s file is there to see. A shared idea now and then is fine.

**File:** `languages/<code>/voiced/market-dna.json`, after what is there. Change and remove nothing.

```json
{
  "format": "sprakvind-voiced-dna/1",
  "lang": "sv",
  "orders": [
    { "v": "literal@4", "dna": ["alla", "utom"], "why": "four people, all except one: 3", "t": "Vi är fyra. Alla vill ha {x:1}, utom jag. Jag har principer.", "en": "There are four of us. Everyone wants {x:1}, except me. I have principles.", "ask": { "x": 3 } }
  ]
}
```

**Check before the PR:** `node tools/voiced-ids.js`, then `node tools/voiced-check.js` on the file: no errors. Then fill
each order with three things: an animal, a piece of furniture and a food, and read it: natural,
correct, and the same answer each time. Then the answers pass: read only `t`, work out `ask`, compare.

**PR:** branch `lang/<code>-generic-dna`. In the description: how many, the DNA words used, and what was unclear.

## Recipe: First round questions

In its own file: `docs/first-round-recipe.md`. Input: a language.

## Recipe: Preview feedback

**Why:** Stefanie checks the Market's words, pictures and sentences in the game (Preview, in Test mode), marks what is
wrong and exports a file, `sprakvind-review-<date>.json` (format `sprakvind-review/1`). This recipe is for Claude too.

**Input:** that file. Each entry in `items`:
- `kind`: `sentence` (an order, or a dish's or a change's phrase), `word` (its picture, the word and its translation) or
  `template` (a sentence the game builds itself, with blanks like `{x}`), or `picture` (from "New pictures": a redrawn
  picture's old, new and richer versions; the note says which one she means).
- `change: true`: keep it, but fix it. `redo: true`: replace it with a new one. Both: redo.
- `note`: what she wants. Without a note, find what is wrong (language, translation, level, or a sentence that doesn't
  match `serve`, what the game expects) and say in the PR what you found. If nothing is wrong, say so; don't change it.
- `file` and `at`: where it is. Find it by its text: `at` is only its place when the file was made.

**Do:**
- A sentence: change its text and translation together, keep its level (`lv`) and keep `items` / `f` / `room` / `thing`
  true to the text (docs/shops-schema.md). A redone order is a new one for the same thing, by the Market orders recipe.
- A word: fix the spelling, article or translation in place. Never reorder, remove or swap a word for another one
  (saved progress is keyed by its position); if she wants another word, ask.
- **Gemini:** only entries whose `file` is under `languages/`. Pictures and templates (files under `js/`) are app work:
  list them, with her notes, under "Needs app work".
- Do a separate review pass, then run `node tools/check.js`.

**PR:** branch `lang/<code>-review-<date>`. In the description: every entry, with the old and the new text.

## Recipe: Review packs

**Why:** many chats write packs side by side, and nothing is merged before somebody has read it as an editor (her call,
31 Dec 2026). Use a chat that didn't write the packs. **Input:** a Language and a list of PRs, each a pack with its
voiced lines (`languages/<code>/packs/<id>.json` and `languages/<code>/voiced/<id>.json`). One language per chat.

**Read first:** the recipes "New pack" and "Voiced sentences", and docs/voices.md (the voices, and the Ideas lists with
their rules). For the tone she likes, read `languages/en/voiced/emotion.json` (on `main`, or in PR #598): "Geese always
have goosebumps." / "I have no shame. Or rhythm." / "Big surprise. You're early."

**Do, one PR at a time, on the PR's own branch:**
1. If its newest commit is less than 30 minutes old, its chat may still be working: skip it, and say so at the end.
   Merge `main` into the branch first if the branch doesn't have the newest docs/voices.md.
2. Read every word, example sentence, question, note, voiced line and translation. Read, don't search for patterns.
3. **Fix** (the smallest change that solves it):
   - wrong or unnatural language, in the line or its translation: grammar, gender, prepositions, word order, a word
     nobody uses, a sentence that sounds translated;
   - **the pack's word used wrongly or missing** (the most important one: the player learns the word from the line). Check every
     line for it: is the word there, in the pack's meaning, used the way people use it? If not, rewrite the line;
   - a translation that says something else than the line;
   - jokes about weight, dieting or calories, and anything mean, sad or scary;
   - a voice that is a formula: Literal with a number or counting in more than about 1 line in 6, Fewwords quietly doing
     something for someone in more than about 1 line in 5, Literal quoting someone or starting with "You said" in more than
     two lines per pack, any other voice with the same sentence shape again and again.
     Rewrite the weakest of those lines, with ideas from the voice's list that the pack hasn't used, and keep the best;
   - a line with no point at all: nothing funny, surprising or true in it. Short lines too: "I will help happily." is just the
     word in an empty sentence;
   - voiced lines without an `id`: run `node tools/voiced-ids.js` and keep only this PR's file.
4. **Leave alone:** jokes that resemble a joke somewhere else, ideas borrowed from another language that work well in this
   one, and lines you would only have written differently. When in doubt, leave it. Most lines should stay as they are.
5. **Never:** change, add, remove or reorder words, change an `id`, touch a sentence with `"ok"` or `"drop"`, change
   anything outside this PR's own pack and voiced file, force-push, or merge the PR.
6. A rewritten voiced line keeps its `id` and its voice, with the voice's current version from docs/voices.md, the right
   `lv`, and every rule of "Voiced sentences" (short lines stay 3 to 6 words).
7. Run `node tools/check.js` (then `git checkout languages/meta.json`) and `node tools/voiced-check.js`. Commit with
   `[skip netlify]`, push, and check that the push arrived.

A wrong or badly chosen **word** isn't yours to change: list it.

**Report in the chat**, short, per PR: ready or not; how many lines changed; every change with before and after, and why in
a few words; its three best and three weakest remaining lines; anything for her to decide. Last: what was skipped, and
any fault that comes back in several packs, so the recipe can be changed.

## Recipe: Merge lang PRs

**Why:** many chats open `lang/` PRs side by side. One routine merges them, so nothing piles up or clashes (her OK,
18 Dec 2026). **For Claude only:** Gemini never merges. **Input:** none, or a list of PR numbers.

**Do:**
1. List the open PRs whose branch starts with `lang/`, oldest first. Leave `try/` PRs alone.
2. Don't merge, but list for her to keep or close: two PRs for the same task and language, and any `lang/` PR older
   than 3 days.
3. For each other PR:
   - Green checks (`check`, `lane`) on its newest commit are enough. No test runs, no playing, no trial merges
     (CLAUDE.md, "Test only what is necessary").
   - A PR with voiced files (`languages/<code>/voiced/`): if `tools/voiced-check.js` is on `main`, run it on those
     files on the branch. The only error is "no id" (the branch predates `tools/voiced-ids.js`): merge `main` into
     the branch; if the voiced file conflicts, keep `main`'s version and add after its orders (or sentences) the
     ones the PR added, provided the PR left the old ones unchanged. Then run `node tools/voiced-ids.js`, check it
     changed only that PR's file, rerun the check, commit with `[skip netlify]` and push. Any other error: don't
     merge, list them.
   - Behind `main`, or a conflict only in `languages/meta.json` (older PRs still commit it): merge `main` into the
     branch, take `main`'s `languages/meta.json`, commit with `[skip netlify]`, push, and wait until the PR shows that
     commit with green checks.
   - A conflict in `languages/<code>/language.json` where both sides only added pack ids to `"packs"` (two new
     packs merged the same day): keep both ids, in the order `main` has plus the PR's id where the PR put it, check
     the file is valid JSON, then as for meta.json above.
   - A conflict in `tests/card_ids/<code>.txt` (two new packs): the file only grows and its order doesn't matter.
     If both sides only added lines at the end, keep `main`'s lines, then the PR's new ones.
   - A conflict in any other file, or any other change in a `language.json` conflict: don't fix it. List the PR and
     the file.
   - Merge with a merge commit titled `Merge PR #<n>: <short title> [skip netlify]`, giving the head commit, so a push
     that came in meanwhile isn't merged unseen. Check it's on `origin/main` before saying so.
4. After the merges, straight to `main` with `[skip netlify]`:
   - `docs/pack-backlog.md`: a pack now merged in every language gets its "Merged" date, and "Known gaps" from the PRs'
     "Needs app work".
   - `docs/language-gaps.md`: any line a PR asked for and didn't add itself.
   - Check that `.github/workflows/words.yml` ran after the last merge: a commit "meta.json: word counts", or a green
     run with nothing to change.
5. Report: what was merged (number and title), what was skipped and why, the PRs for her to keep or close, the "Needs
   app work" items collected, and whether `main` is ready to deploy. Never deploy.
