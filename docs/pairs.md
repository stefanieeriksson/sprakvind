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

## Letters (Japanese only, 1 Jan 2027)

Words or Letters on the start page; Letters matches a letter with its sound in romaji (`js/games/pairs-letters.js`). Her design.

- **The pick**, freely combined and remembered: Base letters (46), With marks (25), Combined (33), Katakana (46), Katakana with marks and
  combined (58), Katakana for foreign words (20), and the extra sets Look-alikes and Hiragana with katakana (か = カ). Every step and set
  opens to its rows; "All" picks the whole step. A new player has the row a i u e o.
- **Small picks:** the letters come back in a new order until the round is full, never the same one twice in a row. With five sounds or
  fewer the board is "Five at a time", with as many places as there are sounds (や ゆ よ: three).
- **Same sound, never together:** じ ぢ, ず づ, お を, か カ. を is "o". The sounds come from `toRomaji`, from the katakana, because は and へ
  alone are read as particles there.
- **Look-alikes** picked: letters that look alike are often on the board together.
- **Progress:** never the words'. Each letter has a record of 0 to 4 (`S.kn`, per language, synced), which fills it in in the chart.
- The letter is read aloud only once it is matched, and romaji under Japanese text stays hidden: both would give the answer away.
- Casual, Tempo and the board work as for words; no pictures. Tempo's best has its own keys in `S.bests.prs` (`let-…`).

## Laundry day (her pick, 1 Jan 2027)

Every match hangs a pair of socks on a clothesline (`js/games/pairs-socks.js`): on the start page, above the board, and every
pair of the round on the end screen. The tiles stay plain and light; the two of a match snap together and fly to the line, a miss shows two
odd socks that fall off. In Tempo's last 10 seconds the wind picks up.
During a round the line hangs between two poles in a garden around the board (her pick, 1 Jan 2027): sky, sun, clouds, a yellow meadow, a
laundry basket beside the left pole. It stands still, and the tiles stay solid white. Phones: sky, line and meadow only. Tried and dropped: Flowers and DNA (commit `b40d3eb0`). Turned
down: a ski lift, a dance hall, a market stall, a card table.

Ideas for later: Listen (hear the word instead of reading it).
