# First round (build plan)

**Changed 21 Dec 2026 (on `try/new-start`), her calls; this wins over the plan below:** no longer Test mode; it is the welcome
screen's main thing, and players are told what it is, but it is never called a test. Played in the Casino or the Arcade (there
without lives). "0" is a bet too (No bet). The levels are called Starting Out (was Noob), Fishing, Following and Wizard (was At
home). After it comes a screen with the level and which situations they want the language for (games/after-round.js), then the
Café. The level and the situations are saved (S.fr) but don't set anything yet. The old score card is folded under it in Test mode.

Agreed with Stefanie 15 Dec 2026. Status: **built on `try/first-round`**, not on `main`. Test mode only for now.

Her answers while building (15 Dec 2026): the table glows after 3 right in a row, but no double or nothing. Six answers are
one column on phones, 2 columns of 3 on tablets and laptops. Analytics: a Casino round with `sub_game` `first_round`.

Five languages: sv, de, es, fr and en. The English course is for Swedish speakers, so there the button, the score card and
the category names are in Swedish (js/core/strings-sv.js). A language shows the button when its `language.json` has
`"firstRound": true`, next to its `first-round.json`.

## What it is for

A new player's first 7 questions. It plays like a normal Casino round, but quietly finds out how much of the language
the player can follow (their **sense** of it), so the game can later start them at the right level. It must also make
them feel "this game is for me". Too easy is worse than too hard. It must never look like a test.

Four categories:

| Category | Catches | Market (later) | Casino and Arcade (later) |
|---|---|---|---|
| Noob | Single words | Basic | Simple word cards |
| Fishing | Known words, but adds refused ones | Basic, then Chatty once the pack sits | Words, plus sentences with a clear no |
| Following | What's wanted and what isn't | Chatty and Decoy | Plus sentences with a hidden no |
| At home | What's meant but not said | Chatty and Decoy | Mostly the fun, twisty ones |

## Scope now

**In:** a "First round" button on the welcome screen, the 7 questions in the Casino, the score card. Languages sv, de, es, fr, en.

**Not in (don't build):** changing any setting, the Market, Trains, Arcade, real players seeing it, a small words pack,
signals in normal play, a new welcome screen.

## Welcome screen

- Only with Test mode on (`S.petTest`) and only when the active language has first-round questions: a "First round" button.
- It goes straight to question 1 in the Casino: no set-up screen.

## The round

It looks and feels like the normal Casino (table, chips, sounds, focus mode, the leave dialog). **The normal Casino must
not change.**

- 7 questions. Each shows a phrase or a sentence (`say`), read aloud, and under it the question (`ask`).
- **Betting stays**, 1 to 3 chips, with real chips and the normal daily cap and "the house spots you one". The player bets
  before the answers show, so `say` and `ask` must both be visible while betting. The bet is **not** used as a signal.
- Then the answers, shuffled: **4** for steps 1 and 2, **6** for the opener (step 0) and steps 3, 4 and 5. The Casino has
  colours and shapes for 4 tiles today; it needs 2 more. Keys 1–6 pick an answer. Answers can be a short sentence (up to
  8 words) and must fit at 390 px and 1366 px wide.
- After the answer: right or wrong, the translation (`en`), and after a wrong one `why`.
- No replay list. Nothing is recorded on words, packs or the streak (don't call `record()`).

### Which question comes next

- Question 1 is an opener (step 0). `right` → step 5. `trap` → step 3. `lost` → step 1.
- After that: right = one step up (at most 5), wrong = one step down (at least 1). All 7 are played.
- Pick a random question of that step that this player hasn't seen on this device. When a step has run out, the one seen
  longest ago. Remember the seen ids outside the saved state `S` (their own localStorage key), so there is no migration
  and nothing to sync.

### Working out the category

All 7 answers count, not only where the player ended up. For each category, multiply the chance of each answer; the
highest wins. Chance of a right answer:

| | Opener right | Opener trap | Step 1 | Step 2 | Step 3 | Step 4 | Step 5 |
|---|---|---|---|---|---|---|---|
| Noob | .17 | .33 | .50 | .25 | .20 | .17 | .17 |
| Fishing | .30 | .50 | .95 | .85 | .55 | .33 | .20 |
| Following | .75 | .18 | .98 | .95 | .90 | .65 | .35 |
| At home | .95 | .04 | .99 | .98 | .97 | .93 | .88 |

(Opener `lost` = what is left; never use a chance below .005.) If two are nearly the same (natural logs within 0.3),
take the higher category. Keep the table in one place: the numbers are a first guess, to be tuned when people have played.

Her own four rounds, for a test (step and answer, R = right, W = wrong):

- Swedish: 0R 5R 5R 5R 5R 5R 5R → At home
- German: 0R 4R 5W 4W 3R 4R 5W → Following
- Spanish: 0trap 3R 4R 4W 3R 4W 3W → Fishing
- French: 0lost 1W 2W 1R 2W 1R 2R → Noob

**Speed:** measure the time from the answers showing to the pick, and show it on the score card. It doesn't count yet. If
it ever does, fast and right is a plus; slow is never a minus.

## The score card (the end screen, Test mode)

- The language, the category with one line on what it means, and the four categories in a row with this one marked.
- The 7 questions in a table: number, step, what was picked, the reading, the time. Readings from the answer's `r`:
  `right` = "Right", `trap` = "Knew part of it", `refused` = "Took a refused thing", `added` = "Fishing: added a refused
  thing", `part` = "Got half of it", `literal` = "Took it literally", `lost` = "Guessed".
- Step names: Opener, First word, Everyday word, Clear no, Hidden no, Meant, not said.
- "What the game would set": the Market and Casino / Arcade columns from the table at the top, as text. It changes nothing.
- "Small words to train": the `key` of the questions answered wrong.
- Buttons: "Play as a new player" (a new round with unseen questions) and "Exit".

## The questions

- Format and rules: `docs/first-round-recipe.md`. Several models write sets in open PRs (`lang/…-first-round-…`,
  `languages/<code>/first-round/<set>.json`). Another chat reads them and makes the final set per language.
- The game reads only the final file: `languages/<code>/first-round.json`, the same format. Load it when the round starts,
  not at start-up. A language without it doesn't show the button.
- The final files are on `main` (15 Dec 2026, 779 questions).
- `tools/build-dist.js` must copy the final files to the web copy, and `tools/check.js` should check them: the counts of
  answers per step, exactly one `right`, known `r` values, unique ids, `key` found in `say`.
- **Never show Stefanie a German, Spanish, French or English question** in a chat, PR or commit message: she tests them by playing.

## How to build it

- A `try/first-round` branch with a PR. Its own file, `js/games/first-round.js`, sharing the Casino's pieces instead of
  copying them. Follow CLAUDE.md and ARCHITECTURE.md.
- No new analytics events or keys without asking her.
- Tests: the category rule with the four rounds above, a round in the smoke test's test-mode suite, and that the normal
  Casino still passes.
