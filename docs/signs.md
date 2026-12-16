# Signs (Test mode)

The small words in pictures: you hear the language and tap a picture, with no English until you've answered. Stefanie's
idea (15 Dec 2026), out of the talk about Fishing and Following: the small words (*no, ni, todavía, dónde…*) decide what
a sentence means, and a picture trains sound → meaning directly. It is its own activity: no chips, no bets, and the
words' progress isn't touched.

Code: `js/games/signs.js`, drawings `js/games/signs-art.js`, styles `css/33-signs.css`.

## Three kinds of round (one toggle)

| Round | You get | You tap |
|---|---|---|
| **Words** | one small word | the sign that means it (30 signs, all or one family) |
| **Questions** | a whole question | the kind of answer they want: a person, a place, a reason… Then you hear the answer |
| **The door** | someone calls out who gets in to the party | the guests, then Open the door. Anyone not mentioned waits outside |

- The wrong signs are the easiest to mix up (`SG_NEAR`), then others of the same family.
- Sign colours mean something (her design, 16 Dec 2026), in one of two ways (`SG_WAYS`): **by aspect**, what the word is about
  (a question word has the colour of its answers), or **by function**, what it does to the sentence (yes, partly, no, a
  question, pointing). The toggle is on the start screen and during a round. A new sign needs a place in both.
- The door has three levels: 3, 4 and 5 guests, and trickier sentences. Two right in a row go up, a miss goes down.
- *Show the word: Off (listen only)* works in all three.
- The end shows how many were right, the most in a row and the average time for a right answer. Speed is only mentioned
  when it's good news. The last round of each kind is kept on the device (`sprakvind-signs` in localStorage).

## The drawings (her rule: two tones)

One solid colour and white, nothing else, 96×96 with white lines 4 wide. Filled white = it is there, an outline = the thing
itself, dashed = missing. Families change one thing at a time (the same pie, the same week, the same line of time). A word
whose picture would be a riddle of its own (*aunque, pues, en realidad*) doesn't get a sign.

## The content: `languages/<code>/signs.json`

- `words`: one entry per sign id: `w` the word, `en`, `x` `[sentence, English]`.
- `questions`: `s` the sign, `q` the question, `k` the question word exactly as it is in `q`, `en`, `a` a short answer, `aen`.
- `guests`: `w` with its article, `en`; German also `dat` and `acc`.
- `door`: `lv` 1–3, `in` who gets in (`a`, `ab`, `*` everyone, `*-a` everyone but a, empty = nobody), `t` the sentence and
  `en`. `{a}` `{b}` `{c}` are guests, `{A}` starts a sentence, `{a3}` is the dative and `{a4}` the accusative. Small words
  go in `*stars*`: they light up after the answer.

**A new language:** copy a `signs.json`, write it for that language (don't translate word by word), add its code to
`SG_LANGS` in `js/games/signs.js`, run `node tools/check.js`. The English course would also need the screen's texts in
`js/core/strings-sv.js`.

A language file a player loads (like "es-small") uses the signs of its language.

## Ideas, not built

- The other way round: see the sign, pick or say the word.
- Combine two signs: *nunca* + *con*.
- More families: *ya / todavía / otra vez* (the same pizza, at three moments).
- A wrong guest at the party: something goes wrong inside.
- Count toward word progress, when the small-words packs are in the game.
