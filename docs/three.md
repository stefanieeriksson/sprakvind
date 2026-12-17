# Three in a row

Match 3 with the small words (Test mode; tablets and laptops). Stefanie's design, 16 Dec 2026. Code: `js/games/three.js`,
`css/34-three.css`. Switch it on: Settings → Test mode, then Games in the header.

## The rules

- 8 x 7 blocks, every block a word. Drag a block onto its neighbour (or space + an arrow key); three or more of the same
  **group** in a line go. A swap that makes no match isn't allowed and costs nothing.
- One slice per game: by aspect (the groups inside the DNA packs, docs/dna.md; the game draws from all of them and hands
  out the colours anew), by aspect v1 (the eight bigger groups of the first version, only its own 105 words, to compare), by function, by part of speech, or word pairs (a word, its translation and its symbol).
- 4 to 8 groups (by function has 7, parts of speech 6); the game draws which and lists them beside the board.
- 4 in a line leaves a bomb (it takes the 8 around it along), 5 clears a row and a column. Chains multiply the points.
- A tap turns a block over to its translation, one at a time; turn it back before you drag (her choice, so that a look
  never costs a move). "Read aloud on a question" in Settings reads the word or a sentence.
- The translations flash on a match.
- It ends after a number of moves, when the time is up, or when you're stuck. Until stuck: reach your number of matches
  first and you win. In the other two a stuck board is mixed again.
- During play: colours on/off, word / symbol / both, and the look (enamel, candy, flat). Kept on the device
  (`sprakvind-three` in localStorage, with the best scores).
- The squares beside the board are colour pickers, with five palettes under them (`TH_PALS`, the first one is hers); a palette
  replaces your own colours. Groups that are nearly the same share a colour across the slices (`TH_SLOTS`), so that a word
  keeps its colour where it can; your own pick counts for the slice you are in. Words turn dark on a light colour. The clock waits while you pick.
- The start page (`css/36-three-start.css`) is made of the game's own blocks, in three looks to choose from with a switch at its
  bottom (Blocks, Flood, Wall), until she has picked one.
- The words: the DNA packs and groups picked in the Library (the same pick as the Study Hall), or all of them when nothing is
  picked. The number of tile groups is what the pick has, 8 at most (the palettes have 8 colours). Below 4 it can't start: the
  blocks would match by themselves.
- The palettes, colours on/off, word / symbol and the look sit in a fold, "Styling", at the bottom. The groups with their
  colour pickers stay visible.
- The words you match show above the board.
- No chips and no word progress.

## Word Hunt

The other game on this board (16 Dec 2026, her design; `js/games/hunt.js`, `css/35-hunt.css`), picked at the top of the same
start screen. The meaning stands above the board, one at a time, and you click the word. DNA words only, to start with.
The first time the start screen opens it shows Word Hunt, Casual, 16 words, the word on top (her defaults, 17 Dec 2026).

- **Tempo**: a right word goes and leaves a hole, nothing falls. A missed word (the one that was asked, not the one that was
  clicked) flashes and goes to the stack while the next question is already up. When the board is empty the stack is laid out
  again, until it stays empty. The arrows before the question (and the left / right keys) go to another one, as often as you like (Casual too).
  The stack keeps its size, ends where the board ends and scrolls; its blocks show the word | what it means. The
  score is the time; best time per board size (16, 30 or 56 words).
- **Casual**: the same without a clock. After a miss the right word stays lit until you click.
- **Survival**: 3 lives and 7 skips per game, on 16, 30 or 56 words (4 x 4, 6 x 5, 8 x 7). The column falls, three of a group (colour) in a line is a match: points and a life, 5
  at most. Every match gives a life (her choice, to try it out).
- **Duplicates** (Survival, off at first): off, every word is on the board once, as long as there are enough (the big board has 56
  blocks, 8 groups have about 50 to 65 words); on, a few words are there twice (6 at most), so you choose which one to click.
- **On top** (all three): the meaning, with the words on the blocks; or the word, with the meanings on the blocks. The second is
  a lot of reading (she tried it: best on a small board) and keeps its own bests; the word's example sentence can stand under
  it, with the word lit up (a switch, on at first). Symbols only show on words.
- **New groups join** (Survival, on/off): when a group is gone from the board, a new one takes its place. New blocks keep
  coming in, so a group would hardly ever run out; that's why a group that has been matched 3 times gets no new blocks.
- **Rounds** (Tempo, Casual): the full board is round 1, every time the stack is laid out again is one more; the number stands
  beside the board and on the end screen.
- A word pack that opened stands at the top of the end screen with "Play it now": a game with the groups of the pick plus the
  new one, and a random one of the others left out when the tile groups are full (her rule, 17 Dec 2026; by aspect only).
- The end screen has "Replay same words" and "New words" (her wish, 16 Dec 2026). The same words lie on other places; in
  Survival the groups, the first board's words and, as far as it fits, what falls in are the same. Your tries with the same words are
  listed there, to see if you get better; they are gone when you leave or take new words.
- Keys: Enter = go on after a miss (like a click), Q = hear the word, A = hear its sentence (with the meaning on top: only after a miss, or it would give the answer away).
- The asked words count for word progress, but not in the stack's rounds. No chips.
- Words that mean the same are both right (`HU_SAME`).

## How hard is it?

60 games per number of groups with random moves (16 Dec 2026), playing until stuck:

| Groups | 20 matches | 40 matches | 60 matches |
| ------ | ---------- | ---------- | ---------- |
| 4 or 5 | 100% win   | 100%       | 100%       |
| 6      | 98%        | 92%        | 90%        |
| 7      | 90%        | 67%        | 45%        |
| 8      | 53%        | 17%        | 8%         |

## The words: `languages/<code>/three.json`

`"groups"` names the groups of the DNA packs. A word: `{"w": word, "en": translation, "g": its group, "a": aspect v1, "f": function, "k": kind, "s": sign}`. A word that doesn't fit a slice has no
key for it and stays out of that slice. `s` is a drawing in `js/games/signs-art.js`; a word without one always shows as a
word. `node tools/check.js` checks the file. All six languages have one (de, fr, ja and en since 17 Dec 2026). A new language: add the
file and put its code in `TH_LANGS`; words that mean the same go in `HU_SAME` (hunt.js), so that either one is right. A word that
is in two DNA groups (ihr, si, から) is in the file once. In the English pack both games are in Swedish (core/strings-sv.js).
