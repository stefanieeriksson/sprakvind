# Language gaps

Things some languages have and others don't yet (was the Japanese backlog until 13 Dec 2026). We often build a
feature for a few languages first and leave the rest for later; Japanese most often (it needs its own grammar:
counters, no articles, kana). When something skips a language, add a line under that language; when it's done,
remove it.

## Every language: parts of an activity that lack something

- Market voiced orders (Test mode, 18 Dec 2026; games/market-voiced.js): every goods shop and the mixed market have
  them in en, sv, es, de and fr. The services (pharmacy, booking desk, ticket office, fix-it service, restaurant) have
  none in any language: the code only uses voiced orders in goods shops, and there is no recipe for services yet.
- Voiced sentences and orders: none in Japanese.
- Short voiced lines (recipe "Voiced short lines", 18 Dec 2026): pack by pack, not ja.

## French

- Ticket office: "more options" (parked) and Chatty / Decoy versions of its orders (`hard`).

## Swedish (sv)

- Ticket office: "more options" (parked) and Chatty / Decoy versions of its orders (`hard`).

## Japanese

### Known before 12 Dec 2026 (not a full check)

- First round (21 Dec 2026): no questions (languages/ja/first-round.json), so its welcome screen only offers "I’m brand new" →
  the Café. Recipe: docs/first-round-recipe.md.
- Market generated orders (games/market-orders.js): none for ja (it needs counters), so ja shops only have
  hand-written orders, and new shop items are often on the shelf without any order asking for them.
- Market hand-written orders vary their colours but not their numbers (games/market-vary.js): numbers need counters.
- Ticket office: "more options" (parked) and Chatty / Decoy versions of its orders (`hard`).
- Trains How tricky?: no wrong forms (Hard, Expert) and no stray-word list (Medium): words carry their particles, so
  the extras are words from other sentences (games/trains-tricky.js).
- Trains: few long sentences (Japanese uses SNTLEN_JA, shorter lengths), and no Extra long (9–14 words).

### From 12 Dec 2026

- Toys & sports shop: no kite (たこ is the octopus in Wild animals) and no video game; only one simple order per
  item ("〜を ひとつ ください。"), no real hand-written orders.
- Pet & farm / exotic animal shops: the new animals only have one simple order each ("〜の ぬいぐるみを ひとつ ください。").
- Verbs (Test mode, 17 Dec 2026): es, de, sv and ja have a `verbs.json` (sv and ja pick only who and one more word); none yet for fr and en.
- Signs (Test mode, 15 Dec 2026): es, de, sv and ja have a `signs.json`; none yet for fr, ja and en (docs/signs.md says how to add one).
- DNA packs: all six languages since 17 Dec 2026 (docs/dna.md). Their words have no extended field (`extended`), questions (`q`) or Trains
  sentences of their own outside sv and es yet.
- Delivery (Test mode, 13 Dec 2026): no `"delivery"` block yet for Japanese (es, de, fr, sv and en are complete).
- Prepositions pack (`prep`, P14, 13 Dec 2026): Japanese has no prepositions, so `languages/ja/packs/prep.json` is a
  "Place words" (`ばしょの ことば`) pack (spatial nouns like `うえ`, `した`, `まえ`, `うしろ`, `となり`, `なか`, `そと`,
  `あいだ` plus relational expressions like `ために`, `について`, `によると`); core particles (`に`, `で`, `へ`, `から`,
  `まで`, `と`) were already in `opron`.
- The extended field, `extended` (definition,
  synonyms, opposites, gap sentence, clue) is Swedish only, in `feel`, `adj`, `verb2` and `adv2`.
- Slots (docs/slots.md, 18 Dec 2026): no `slots.json` and no `xs` in Japanese yet; new packs (from `society`,
  P09) are made without slots.
- Topic verb packs, Adjectives 4 and Adverbs 4 (20 Dec 2026): no voiced sentences in Japanese (it has no voiced files at all
  yet); the other five languages have them for every word.
- The 31 Dec 2026 batch of packs (P04, P07, P25, P26, P28 and P29–P40 in docs/pack-backlog.md): made in en, es, de, fr and
  sv only; Japanese is skipped for now (her call).
- Subtext and What fits? (docs/sense.md, 20 Dec 2026): never in Japanese (the Casino's row doesn't offer them there).
- Trains' Word mode (30 Dec 2026): Spanish, German and Swedish; not yet French, Japanese and English. Splitting words into syllables needs rules per language (`TRW_SYL` in
  `js/games/trains-syllables.js`); a language without them doesn't show the mode, nor the Casino's 4th chip or the Study Hall's
  Write it advanced (its Write it is typed there).
- Starts with (Word Hunt and the Casino, 30 Dec 2026): not in Japanese.
