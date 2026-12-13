# Language gaps

Things some languages have and others don't yet (was the Japanese backlog until 13 Dec 2026). We often build a
feature for a few languages first and leave the rest for later; Japanese most often (it needs its own grammar:
counters, no articles, kana). When something skips a language, add a line under that language; when it's done,
remove it.

## French

- Ticket office "more options" and "harder sentences" (parked).

## Swedish (sv)

- Ticket office "more options" and "harder sentences" (parked).

## Japanese

### Known before 12 Dec 2026 (not a full check)

- Market generated orders (games/market-orders.js): none for ja (it needs counters), so ja shops only have
  hand-written orders, and new shop items are often on the shelf without any order asking for them.
- Ticket office "more options" and "harder sentences" (parked).
- Trains Question mode (`q`) and other right word orders (`xa`): still missing in 20 packs (`opron`, `resto`, `home`,
  `casa`, `furn`, `ropa`, `wild`, `toys`, `sport`, `cosas`, `body`, `country`, `abstract`, `verb2`, `verb3`, `adj2`,
  `adv2`, `link`, `feel`, `tools`); those packs don't come up in Question mode and accept only the sentence's own order.
- Trains How tricky?: no wrong forms (Hard, Expert) and no stray-word list (Medium): words carry their particles, so
  the extras are words from other sentences (games/trains-tricky.js).
- Trains: few long sentences (Japanese uses SNTLEN_JA, shorter lengths).

### From 12 Dec 2026

- Toys & sports shop: no kite (たこ is the octopus in Wild animals) and no video game; only one simple order per
  item ("〜を ひとつ ください。"), no real hand-written orders.
- Pet & farm / exotic animal shops: the new animals only have one simple order each ("〜の ぬいぐるみを ひとつ ください。").
- Household shop: the new things (broom, bucket …) only have one simple order each.
