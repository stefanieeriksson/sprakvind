# Word Hunt

Four ways to play with the small words on a board of blocks (tablets and laptops; out of Test mode since 18 Dec 2026): **Survival, Tempo, Casual** and
**Match 3**. Stefanie's design, 16 and 17 Dec 2026. Code: `js/games/three.js` (the start screen and Match 3), `js/games/hunt.js` (the
other three), `js/games/hunt-art.js` (the start pages with a picture), `css/34-three.css`, `35-hunt`, `36-three-start`.

Until 17 Dec 2026 Match 3 was a game of its own, Three in a row. Inside the code it still has its old names (`thr`, `three.json`,
the page `/three` and the `three` in analytics). What was taken away then (Match by aspect v1 / function / parts of speech, the
choice of how many tile groups, the Flood look) is in the commit before: `f495a24`, and in the PR "Word Hunt: one game, four ways to play".

## The start screen

- Four cards, in this order: Tempo, Casual (picked the first time), Survival, Match 3. Under them: **Board** (16, 30 or 56, the number in a circle over the little board) and **On top**
  (Word or Meaning); both are greyed out for Match 3. More options is a fold.
- **Tile groups are not chosen, only shown**: everything picked in the Library, and a random 8 when that is more, on every board. Nothing
  picked: a random 8 of the open DNA groups; other packs only fill up when there are fewer than 8 (her rule, 17 Dec 2026). A group inside a DNA pack is a tile group, and so is every other word pack as a whole.
  Words with the same meaning are both right, whichever pack they are in.
- With few groups: Survival needs 3 and Match 3 needs 4 (below that the blocks match by themselves); Tempo and Casual take any
  number. A line recommends more where that is better. It is fine when a game can go on for ever (her words).
- The look of the page, with buttons at its top, to try out: Blocks (the game's own blocks), Haunted house, Alien,
  and four labs to compare (v4 is v2 without the coils) (a picture with the four ways to play as places in it). Her notes: v1 is too cute, v2 too creepy; v3 is
  v2's room without coils and water heater, with v1's flowing glass pipes, and not too many flasks; no city in the window.
- The tile groups are pills in the Library's status colours (need, emerging, getting there, solid). A click takes one out of the pick, in
  the left panel too; the last one out means everything again.
- More options (redone 18 Dec 2026, her design): one column, Game then Look, in the old quiet box. Game: switches for Sentence
  under the word, New groups join, Duplicates (one short line each); Match for Match 3; Play until in Test mode. Look: the block
  styles, each a block in its own style with its name on it, the picked one in a cyan ring (Enamel, Candy, Flat, Alien, Lab); Block colours (the palettes show only when it is on); Blocks show (Word, Symbol, Both); the
  palettes; the eight colour pickers in Test mode. No sample words, no preview.

- **Which words** (30 Dec 2026, not in Match 3): Starts with (letters, several at once; `js/core/starts.js`, the Casino has it too) and the
  words' own levels (Need, Emerging, Getting there, Solid), with Prioritize (those first, others fill up) or Only. The screen says how
  many words you are short for the board, and Start stays off then. At most 8 packs a game, as before; with a letter on and
  nothing picked they come from every open pack, not just the DNA groups. A letter and a level together often leave too few words: known.

## Themes and colours

- One theme in all four games: the Haunted house since 31 Dec 2026 (her choice; Lab v4 before that), with no buttons under the game: how it
  looks is picked before the start only, in More options. Its faint, still picture is behind the game (`HP_ROOMS`; the words come first),
  with its frame and letters. The start page is the Haunted house too.
- The other themes (Blocks, Alien, Lab v1–v4; `TH_PAGES`, `TH_THEMES`) come back as buttons at the top of the start page with Settings →
  "Select themes in Word Hunt" (`S.thsel`, off at first; only there, and only works, with Test mode on).
- Block styles (`TH_MADE`): Plain, Alien (screens), Lab (glass). The old wood (Haunted house) went on 18 Dec 2026.
- Themes that were tried and put away: docs/theme-ideas.md.
- Palettes (`TH_PALS`): Berry, Original, Alien (her pick), Lab and Confetti (31 Dec 2026, her colours in her
  order; the Haunted house starts with it). Balanced, Reef and Retro went on 17 Dec 2026, Haunted house
  on 18 Dec 2026.
- The order of the colours matters: groups get them from the left. They are sorted so that the first 3, 4, 5… differ most, also for
  colour-blind eyes. A new palette: try all orders and keep the one with the biggest smallest difference (OKLab, with protan and deutan).

## Match 3

- 8 x 7 blocks, every block a word. Drag a block onto its neighbour (or space + an arrow key); three or more of the same
  **group** in a line go. A swap that makes no match isn't allowed and costs nothing.
- What matches (More options): the tile groups (the groups inside the DNA packs, docs/dna.md; at first) or word pairs (a word, its
  translation and its symbol). The game hands out the colours anew every time and lists the groups beside the board.
- 4 in a line leaves a bomb (it takes the 8 around it along), 5 clears a row and a column. Chains multiply the points.
- A tap turns a block over to its translation, one at a time; turn it back before you drag (her choice, so that a look
  never costs a move). "Read aloud on a question" in Settings reads the word or a sentence.
- The translations flash on a match.
- Play until (More options, Test mode only; without it always until you're stuck, with no goal): until you're stuck, with no goal (at first: you can't win, only get stuck or press End game) or with 20, 40
  or 60 matches to reach first; or a number of moves or minutes, where a stuck board is mixed again.
- Starts with and Which words (letters, levels, Prioritize / Only) are saved with the set-up, per language (31 Dec 2026).
- Choices about the look and the best scores are kept on the device (`sprakvind-three` in localStorage).
- The words you match show above the board.
- No chips and no word progress.

## Survival, Tempo and Casual

`js/games/hunt.js`, `css/35-hunt.css`. The meaning or the word stands above the board, one at a time, and you click what belongs to
it. The first time the start screen opens it shows Casual, 16 words, the word on top.

- **Tempo**: a right word goes and leaves a hole, nothing falls. A missed word (the one that was asked, not the one that was
  clicked) flashes and goes to the stack while the next question is already up. When the board is empty the stack is laid out
  again, until it stays empty. The arrows before the question (and the left / right keys) go to another one, as often as you like (Casual too).
  The stack keeps its size, ends where the board ends and scrolls; its blocks show the word | what it means. The
  score is the time; best time per board size (16, 30 or 56 words).
- **Score** (Tempo and Casual, 31 Dec 2026): words right the first time that you never went past with the arrows, and the number of times
  you used the arrows, on the end screen.
- **Casual**: the same without a clock. After a miss the right word stays lit until you click.
- **Sort, Shuffle, Zoom** (Tempo and Casual; her design, 31 Dec 2026): three quiet icon buttons under the stack. Sort: the colours in
  columns, in the order of the list, each in columns of its own when there is room, else one after the other. Shuffle: the blocks and the
  holes. Zoom shows only when the words left fit a smaller board (30 or 16) and goes to the smallest that fits; no way back out. Every
  round starts on the board the game started on. Best times count as always.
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
  new one, and a random one of the others left out when the tile groups are full (her rule, 17 Dec 2026; not with word pairs).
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

`"groups"` names the groups of the DNA packs. A word: `{"w": word, "en": translation, "g": its group, "a": aspect v1, "f": function, "k": kind, "s": sign}`. `a`, `f` and `k` are not used since 17 Dec 2026. `s` is a drawing in `js/games/signs-art.js`; a word without one always shows as a
word. `node tools/check.js` checks the file. All six languages have one (de, fr, ja and en since 17 Dec 2026). A new language: add the
file and put its code in `TH_LANGS`; words that mean the same go in `HU_SAME` (hunt.js), so that either one is right. A word that
is in two DNA groups (ihr, si, から) is in the file once. In the English pack both games are in Swedish (core/strings-sv.js).

## The end screen (her picks, 18 Dec 2026)

`thxView` in js/games/three.js, styles in css/34-three.css (`.thx`). A card in the theme's look over its faint room, for all four:
a flask that fills once to how well it went (correct the first time; Survival: right of all answers; Match 3: the goal, or your best) and
runs over on a new best; the headline; one big number (Tempo the time, Casual correct the first time, Survival and Match 3 the points);
the lines worth telling, only when true (the longest run correct the first time from 3, a pack or group that reached a level for the first
time, as its name and the Library's status pill, Match 3's longest chain); then the missed words (Match 3: the matched ones), tap to hear. A new word pack shows above it, as in
every game. Buttons: Replay same words, New words, Exit; Match 3: Play again, Exit. (A "Try Tempo" button went again the same night: no icon.)
