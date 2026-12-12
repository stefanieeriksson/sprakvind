# The HP gull

HP's companion: the gull from the syv repo (copied; the two evolve separately). Dry, a bit smug, Gothenburg
humour plus some general Swedish. Its lines are the `gull` section of HP's language file
(`products/hp/languages/sv-hp/language.json`), one list per event, Swedish only. Code: `js/games/gull.js` (the
activity) and `js/games/gull-art.js` (the drawing).

**Built (Dec 2026):** the gull on its pier in a Gothenburg harbour (sky by time of day, Läppstiftet, the red crane,
a ferry, boats' wake), talking (typed out, beak moving), blinking, bobbing, hopping and ruffling up. A home view with
the three activities as cards and the start bar; rounds with the game's answer tiles (four, five in tutor mode; keys
1–5, Enter), the answer's example and note; end screens with Spela igen / Avsluta. Stolen words lie on the pier as
tags and fly back when won. Level badge with a bar. Fixed heights: the page never changes size between views.

## Three activities

1. **The gull steals words.** Each day it steals a few words you've already learned (at most 5, never a
   backlog). Answer one to win it back (`wonBack`), miss and it keeps it (`keptIt`). It uses the words' normal
   question; the steal count is the review, never shown as "due".
2. **Daily duel.** 10 ORD words, you against the gull (`duelStart`, `duelGullWins`, `duelYouWin`, `duelDraw`).
3. **Tutor the gull.** It confidently guesses a wrong meaning, taken from the word's `wo` list
   (`tutorGuess` with `{ord}` and `{fel}`); you pick the right one among the five (`tutorCorrected` /
   `tutorWrong`). Trains seeing through near-miss options.

**Away from the game:** after 1, 3, 7 and 30 days the greeting gets more irritated, funny not guilt-inducing
(`away1` … `away30`).

**Chips and the shop** work as in the Pocket pet (buy items, paint the room; `buy` lines). Level titles in
`levels`.

## Shop and gear ideas

Gear slots as in syv (head, face, hold):

- **head:** student cap (studentmössa), graduation laurel, reading lamp headband, pencil behind the ear
- **face:** reading glasses, monocle (very pseudointellectual), ink smudge
- **hold:** räkmacka (default, from syv), a dictionary, an answer sheet with a pencil, a stopwatch, a coffee mug
- **room:** a bookshelf, a desk lamp, an exam-hall clock, a pin board with word notes, a view of the harbour

## Not decided

- How the gull's shop and room share code with the Pocket pet.
- The drawing: syv's gull is SVG written in `js/art/art.js`; it is copied when the gull is built.
