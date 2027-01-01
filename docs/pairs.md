# Pairs

Tap a word, then tap what it means: five words on the left, five meanings or pictures on the right. An activity of its own, on
phones, tablets and laptops, in Test mode since 1 Jan 2027. Stefanie's design. Code: `js/games/pairs.js`, `css/45-pairs.css`.

- **Casual:** 15, 30 or 60 pairs, no clock. Fewer when the picked packs have fewer words.
- **Tempo:** 1, 2 or 3 minutes. The score is how many pairs you match in that time, not how fast you clear them (her call).
  Best score per length and board, per language (`S.bests.prs`).
- **The board:** "New pairs fill in" or "Five at a time". New pairs come two at a time, into four mixed gaps: one at a time
  would show which two tiles belong together.
- **Words:** the Library's picked packs, or Smart mix. Words matched at once lately come last.
- **Pictures** (on at first): only words with a drawing somewhere in the Market (shops, restaurant, fix-it service), shown instead of
  the meaning. Off: every word, with its meaning as text (her call, 1 Jan 2027). The start screen says how many words there are; with
  fewer than 5 Start stays off, and a round is shorter when there are fewer words than pairs. A word whose emoji belongs to another
  drawing (cough syrup: a spoon) gets no picture: `PR_NOT`.
- **Never together on the board:** words with the same meaning or a part of it in common, near-synonyms (`exclude`, `HU_SAME`),
  or the same drawing.
- **A miss:** both tiles shake and the word comes back later in the round, until it is matched without a miss.
- **Progress:** a word's first try in a round counts. Pairs lifts a word to Getting there at most; a Solid word stays as it is;
  a miss lowers it one step. No chips.
- **Keys:** 1–5 the words, 6–0 the meanings.

## Looks being tried out (1 Jan 2027)

Three, with the round 1 2 3 buttons on the start page (`js/games/pairs-looks.js`, `ui/alts.js`): **Laundry day** (every match hangs a
pair of socks on the line), **Flowers** (two of a kind in a vase on a shelf, seen from the side, unlike the Garden's) and **DNA** (every
match is a base pair in the helix). The tiles stay plain, light and in the same place; the two tiles of a match snap together and fly to
the strip, a miss shows two that don't belong together. In Tempo's last 10 seconds the wind picks up. When she has picked one, the other
two go, and the header tile follows the look. Turned down: a ski lift, a dance hall, a market stall, a card table.

Ideas for later: Listen (hear the word instead of reading it).
