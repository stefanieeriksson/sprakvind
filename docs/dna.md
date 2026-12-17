# DNA: the small words

The little words that hold a language together, in four packs, each split into groups. Stefanie's design, 16 Dec 2026.
In Swedish and Spanish so far; German and Japanese still have the two older packs `small` and `twist` (Basic and Twist).

| Pack | id | What it is about |
|---|---|---|
| Who & What | `dwho` | people and things: who, whose, which one, somebody |
| Action | `dact` | verbs, in the form you hear |
| Place, Time & Measure | `dptm` | where, when, how often, how much, how sure |
| Plot Twist | `dplot` | what turns a sentence: answers, questions, but, because, anyway, how you feel about it |

Swedish has 32 groups and 233 words, Spanish 36 and 245. **The groups differ per language on purpose**: good in each language
matters more than identical (Spanish has *ser* and *estar* apart, Swedish *ute* and *ut*). A group has 4 to 10 words (How I am 16) and one
line that says what binds it ("from always to never").

## In the game

- First in the Library under the heading DNA, which folds (open at first, then as it was left: `S.dnaShut`).
- A pack opens to its groups in the Library. A set (Study Hall, Casino, Arcade, Trains) can be a whole pack or one or more
  groups; the start screens show the groups of a picked pack too. "One" means one pack and any number of its groups.
- Every group has its own level (Need, Emerging, Getting there, Solid), counted from its words: nothing extra is saved.
- **The groups open one by one** (her design, 17 Dec 2026; rules in js/core/progression.js). The `parts` of a pack stand in the
  order they open, and a group opens the next one the first time it is Solid. `"with": 1` = opens together with the one before
  it; groups that open together must all be Solid before the next one opens (Answers + How I am; Spanish *ser*, *estar*, having). What comes next isn't shown, unless the activity uses it: then it is grey in the Library ("In play").
  All groups of all four packs Solid: one pick of a word pack.
- From the start: Who · Being and having · Which day · Answers + How I am (and the packs Café and Numbers). The same steps in
  every language matter more than the same number of words.
- How I am (in Plot Twist, her call): adjectives that work right after "I am", feelings and what somebody is like. Existing words moved there
  with their progress (`"moves"`, v 4 and 5).
- Three in a row: By aspect matches the groups (docs/three.md).
- Wrong answers come from the word's own group first. Pairs that could both be right are in `"exclude"` in `language.json`.

## The files

A pack file has `"dna": true`, `"overlap": true` and `"parts": [{"id", "en", "why"}]`; every word has `"grp"`, the id of its part.
`parts` and `grp` work in any pack and in an imported language file. A picked group is written `dptm:often` (`tPack`, `partOf`,
`inT` in js/core/state.js; `tPick` in js/core/sets.js).

The DNA packs stay **last** in `"packs"` in `language.json`: the game looks words up by spelling and takes the first card. The same
spelling can have two cards in different groups (*var*: was, where). Progress from Basic and Twist followed the words
(`"moves"`, v 3).

Drafts for German, French, Japanese and English (for Swedish speakers) exist outside the repo; each language is checked with
Stefanie before it is built.
