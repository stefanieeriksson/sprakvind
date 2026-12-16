# Language gaps

Things some languages have and others don't yet (was the Japanese backlog until 13 Dec 2026). We often build a
feature for a few languages first and leave the rest for later; Japanese most often (it needs its own grammar:
counters, no articles, kana). When something skips a language, add a line under that language; when it's done,
remove it.

## French

- Ticket office: "more options" (parked) and Chatty / Decoy versions of its orders (`hard`).

## Swedish (sv)

- Ticket office: "more options" (parked) and Chatty / Decoy versions of its orders (`hard`).

## Japanese

### Known before 12 Dec 2026 (not a full check)

- Market generated orders (games/market-orders.js): none for ja (it needs counters), so ja shops only have
  hand-written orders, and new shop items are often on the shelf without any order asking for them.
- Market hand-written orders vary their colours but not their numbers (games/market-vary.js): numbers need counters.
- Ticket office: "more options" (parked) and Chatty / Decoy versions of its orders (`hard`).
- Trains How tricky?: no wrong forms (Hard, Expert) and no stray-word list (Medium): words carry their particles, so
  the extras are words from other sentences (games/trains-tricky.js).
- Trains: few long sentences (Japanese uses SNTLEN_JA, shorter lengths).

### From 12 Dec 2026

- Toys & sports shop: no kite (たこ is the octopus in Wild animals) and no video game; only one simple order per
  item ("〜を ひとつ ください。"), no real hand-written orders.
- Pet & farm / exotic animal shops: the new animals only have one simple order each ("〜の ぬいぐるみを ひとつ ください。").
- Signs (Test mode, 15 Dec 2026): es, de and sv have a `signs.json`; none yet for fr, ja and en (docs/signs.md says how to add one).
- Three in a row (Test mode, 16 Dec 2026): sv and es have a `three.json`; none yet for de, fr, ja and en (docs/three.md).
- DNA packs (16 Dec 2026): sv and es; de and ja still have Basic and Twist, fr and en have no small-words packs yet (docs/dna.md).
- Delivery (Test mode, 13 Dec 2026): no `"delivery"` block yet for Japanese (es, de, fr, sv and en are complete).
- Prepositions pack (`prep`, P14, 13 Dec 2026): Japanese has no prepositions, so `languages/ja/packs/prep.json` is a
  "Place words" (`ばしょの ことば`) pack (spatial nouns like `うえ`, `した`, `まえ`, `うしろ`, `となり`, `なか`, `そと`,
  `あいだ` plus relational expressions like `ために`, `について`, `によると`); core particles (`に`, `で`, `へ`, `から`,
  `まで`, `と`) were already in `opron`.
- Small words (`small`, `twist`, 15 Dec 2026): sv, de, es and ja only; none yet for fr and en. The `more` field (definition,
  synonyms, opposites, gap sentence, clue) is Swedish only, in `feel`, `adj`, `verb2` and `adv2`.
