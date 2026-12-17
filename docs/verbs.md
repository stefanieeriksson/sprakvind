# Verbs

One verb at a time, to sort out who goes with which form (Test mode; tablets and laptops; Spanish, German, Swedish and Japanese). Stefanie's
design, 17 Dec 2026. Code: `js/games/verbs.js`, `css/37-verbs.css`. Switch it on: Settings → Test mode, then Games in the header.

Why: the first Spanish DNA groups (*ser*, *estar*, having) bring 17 look-alikes that are hard to keep apart one by one.

## The rules

- Four verbs on the start page, and you pick one: *estoy, estaba, soy, tengo*; *bin, war, habe, mache*. No word packs needed.
- The English sentence stands on top. Three columns: who, the verb, the rest. All persons and all forms are there from the
  start, so *está* is there once for each person that shares it. Click one in each column, in any order; the third one checks.
- Right: the words leave the columns, and the sentence goes to its person's fixed spot in the safe place. At the end the whole verb
  stands there. Wrong: the right words are shown, they stay, and the question goes to the back. No holding cell, no refill.
- Player texts say "correct", not "right" (her word). A gives the answer away; that's fine, it counts all the same (her call).
- The arrows ‹ › (keys ← →) go to another sentence, without a sound (her call). A selected word is read aloud, and the whole sentence after the third one; Q repeats whatever was heard last, A reads the sentence of the question that is up.
- The third column is called "?" until it has a good name.
- "Adjust display" (a fold under the game): the colours of each piece and the background (the defaults are hers), the
  shape of the pieces (Round, Wave, Pebble, Bolt, Steps; Changing: round on the board, and a correct
  sentence turns into a random other shape; Fun :): every person has a shape of their own, the verb and the rest get it when the
  sentence is correct; Fun is the default), and
  the safe place on the right (default) or the left. Kept on the device. The safe place's rows stand level with the rows of the who column.
- A star left of a person's spot: that sentence was right on the first try. The number of them stands in the safe place.
- The whole set of persons, formal ones and *ihr* / *vosotros* included ("You (formal) are tired"): a verb with a hole in it looks
  finished when it isn't.
- Word progress: only the verb, only forms with a card in the DNA packs. Up one box for right on the first try while 4 or more
  sentences are left; down one for a wrong verb on the first try; each form once a round. The word file may have forms the
  DNA packs don't. No chips for now.

## Themes, to try out (17 Dec 2026)

Buttons on the start page and under a round: Original, Time travel, Fantasy, Haunted house, Undercover alien. They are there to find
out what works, not a choice that has to stay. Same game in all of them: only the pictures, letters, colours and a few names change
(`VB_THEMES` in `js/games/verbs-art.js`, boxes in `css/38-verbs-themes.css`). The verbs are places in a drawn picture; a round has the
theme's room behind it. Places with a padlock or boards are only drawn: nothing unlocks yet. Colours picked in "Adjust display" are
kept for each theme.

## The words: `languages/<code>/verbs.json`

- `given` (Swedish): the verb is the same for every person, so it already stands in the middle and only who and the last word are
  picked. One adjective comes twice a round, for one person and for several (*trött, trötta*). No word progress (her call).
- `persons`: `w`, `en`, `k` (the English form: 0 I, 1 you / we / they, 2 he / she), `g` (m, f, p = several, `*` = m or f at random).
- A person's `s` is its shape in Fun: every person its own, and the same one for the same person in every language (*yo, ich, jag,
  わたしは* = wave). Under "Adjust display" the shapes can be moved around (kept on the device). The setup in the files is hers (17 Dec 2026).
- `verbLast` (Japanese): the given verb stands last. `(わたしは)` in brackets = people leave it out; the sentence is read without it.
- `verbs`: four, each with its `forms` in the order of the persons, `say` (the English around it, `VB_EN` in verbs.js) and
  `rest` (its list).
- `rest`: `[word, English]`; the word can be `[m, f, plural]`; a third item names another English
  verb from `VB_EN` ("be": *tengo hambre* = I am hungry; "take": *ich mache Pause* = I take a break).
  Every entry must fit every person of every verb that uses the list, and no two may have the same English.
- A new language: add the file and put its code in `VB_LANGS`.

## Later, maybe

Several verbs mixed, so that the third word decides between *ser* and *estar*; more verbs; chips.
