# Adding a word pack (or words) to Språkvind

This guide is for anyone, a Claude chat with no other context included, who is given
"here is a new word pack" plus a link to this repo
(https://github.com/stefanieeriksson/sprakvind). Follow it top to bottom. No code changes are needed.

## 1. Where packs live

```
languages/index.json              the built-in languages, in picker order: ["es","de","fr","sv","ja","en"]
languages/<code>/language.json    everything about a language except its words; "packs" lists the pack ids in display order
languages/<code>/packs/<id>.json  ONE word pack: its name, icon, colour, level and its words
```

`<code>` is the language being learned: es Spanish, de German, fr French, sv Swedish, ja Japanese,
en English **for Swedish speakers**. In `en` the meanings, names and example translations are in
**Swedish**, not English (see section 7).

The game puts the files back together when it loads (js/boot.js). Every pack listed in `"packs"` shows up by itself
in **Study Hall, the Casino, Run and the Garden**, and in the pack list beside the game. The Market, the Pocket pet
and the Witness use their own hand-written content in `language.json` (shops, pet lines, witness cases). A new
pack does **not** appear in those, and that is fine.

## 2. Adding a new pack: the steps

1. Create `languages/<code>/packs/<id>.json`. Copy `docs/pack-template.json` or, better, an existing pack of the
   same language and the same kind of word. Example: `languages/es/packs/casa.json` for nouns,
   `languages/es/packs/verb2.json` for verbs.
2. Add `<id>` to the `"packs"` list in `languages/<code>/language.json`, where it should appear (usually at the end).
3. Run the checks (section 6).
4. Ask the owner whether the same pack should also be made for the other languages. Each language has its own
   files, and a pack only exists where it was added.
5. Put it in a pull request (section 8).

## 3. The pack file format

```json
{
 "id": "kitchen",
 "t": "n",
 "en": "Kitchen",
 "native": "La cocina",
 "ex": 3,
 "ic": "casa",
 "hue": 30,
 "lv": "A2",
 "words": [
  {"w": "la sartén", "en": "frying pan", "g": "f", "pl": "sartenes", "x": ["La sartén está caliente.", "The frying pan is hot."]},
  {"w": "el horno", "en": "oven", "g": "m", "pl": "hornos", "x": ["El pan está en el horno.", "The bread is in the oven."], "hk": "…"}
 ]
}
```

One word per line, as above. Keep the file valid JSON: no trailing commas, and use straight double quotes `"` for JSON.
Typographic quotes (’ “ ”) are fine *inside* the text.

### Pack fields

| Field | Required | What |
|---|---|---|
| `id` | yes | Short lowercase id, letters/digits only, unique in that language. **Must equal the file name.** Never change it later. |
| `t` | yes | The default word type: `n` noun, `v` verb, `a` adjective, `d` adverb, `p` pronoun, `x` number, `c` linking word, `k` particle or question word, `h` phrase. |
| `en` | yes | The pack's name in English (in Swedish for `en`). |
| `native` | yes | The pack's name in the language being learned, e.g. "La cocina". |
| `ex` | yes | How common these words are, 1–5: 1 rare, 3 useful, 5 essential. Weaker, more common packs come first in Smart mix. |
| `ic` | yes | The icon (see below). |
| `hue` | yes | The icon tile's colour as a hue, 0–360 (0 red, 30 orange, 55 yellow, 120 green, 180 teal, 205 blue, 265 purple, 320 pink). Pick one that differs from packs listed next to it. |
| `lv` | no | The level: `A1` Starter (leave it out), `A2` Everyday, `B1` Confident, `B2` Advanced (`C1`, `C2` count as Advanced). The Library's Level view groups by it. Judge the words for an adult learner. |
| `area` | yes, except DNA | Its life area, the Library's default view: `food` Food & drink, `home` Home, `shop` Shopping & money, `health` Body & health, `around` Getting around, `nature` Nature & animals, `free` Free time, `work` Work & society, `people` People, feelings & ideas, `core` Words for everything (pronouns, the verb/adjective/adverb series, prepositions, numbers, time…). The list is `PACK_AREAS` in js/core/languages.js. |
| `overlap` | no | `true` only on the small-words packs (the DNA packs): their words may also be in other packs (see 5). |
| `parts` | no | Groups inside the pack: `[{"id": "often", "en": "How often", "why": "from always to never"}]`. Every word then needs a `grp`. See docs/dna.md. |
| `perk` | **no, leave it out** | The bonus text for completing a pack. Perks are built into the code for the original packs only. |

### Icons (`ic`)

Use one of these names; anything else shows a plain card icon:

`pron` person · `opron` person with arrow · `verb` arrow · `cafe` cup · `num` # · `gente` people ·
`adv` clock · `adj` sparkle · `col` palette · `fruta` apple · `casa` house · `ropa` shirt · `ani` paw ·
`cosas` bag · `idea` light bulb · `work` briefcase · `link` chain · `feel` heart · `body` health ·
`care` plaster · `housing` key · `outdoors` mountains · `society` town hall · `opinion` speech bubbles ·
`nature` leaf · `country` globe · `travel` plane · `time` calendar · `esc` pencil · `x` card ·
`vhealth` pulse · `vmoney` banknote · `bank` bank card · `vtalk` megaphone · `vsoc` ballot box · `vtravel` signpost · `adj4` tag ·
`adv4` gauge · `vcook` frying pan · `vroutine` alarm clock · `relat` two people and a heart · `vrelat` envelope with a heart ·
`person` theatre mask · `emotion` smiling face · `vtech` phone · `vfree` kite · `vwork` chart on a stand · `hobby` music notes ·
`school` school building · `enviro` recycling arrows · `tech` laptop · `crime` hat and turned-up collar (solid) · `career` steps with an arrow ·
`culture` clapperboard · `expr` speech bubble with quotation marks · `mind` head · `news` front page · `business` factory ·
`science` flask.

Icons may repeat across packs (Verbs, Verbs 2 and Verbs 3 all use `verb`). A new icon means a code change in `RIC`
in js/core/sets.js. A new pack uses the backlog's stand-in icon and lists "a pack icon" under "Needs app work";
Claude draws it after her OK, then sets `ic` in every language's pack file and adds it to the list above.

**Drawing a pack icon** (her OK, 18 Dec 2026), so it matches the others:

- One plain thing that says the theme at a glance (cup, key, plaster), not a scene. Line drawing only: the `<svg>`
  around it sets `viewBox="0 0 24 24"`, no fill, `stroke="currentColor"`, `stroke-width="1.8"`, round caps and
  joins. Write only the inner shapes (`<path>`, `<circle>`, `<rect>`, at most a `<g transform="rotate(…)">`); no
  colours, no `stroke-width` of your own.
- Keep it inside about 3.5–20.5 on both axes, and make it fill that box about as much as its neighbours do (a long
  thin thing goes on the diagonal; the key is one).
- 1–4 shapes. Details smaller than about 2 units (dots, tiny teeth) turn to mush at the real size (22 px): leave
  them out. A dot that matters is a `<circle r=".6" fill="currentColor"/>`.
- Check it next to its neighbours at the real size and at 4× (e.g. `rsvg-convert` on a small sheet) before
  committing. Run Prettier on sets.js; the key is the icon's name, usually the pack id.

### Word fields

| Field | Required | What |
|---|---|---|
| `w` | yes | The word as it is learned. Nouns include their article where the language has one: "la manzana", "der Apfel", "le pain", "ett äpple". German nouns are capitalised. Japanese is written in kana. |
| `en` | yes | Its meaning (in Swedish for `en`). If two words in the game share a meaning, add a hint in brackets: "to be (who or what)". |
| `x` | yes | An example pair: `["sentence in the language", "its translation"]`. Short, everyday, A1–B1 level. |
| `q` | no | Trains' Question mode: `["a question in the language", "its translation"]` whose answer is the word's `x` sentence, word for word (e.g. `["¿Qué come la vaca?", "What does the cow eat?"]` for "La vaca come hierba."). Leave it out when the sentence is itself a question or a greeting. |
| `xa` | no | Trains: the `x` sentence in other right word orders, same words, e.g. `["Vi äter glass på sommaren."]` for "På sommaren äter vi glass." (a time or place phrase moved). Two words joined by "and" at the end may swap without it. |
| `hk` | no | A memory hook: a funny sound-alike sentence with the meaning in square brackets, e.g. `"A MANSION built entirely of [apple]s."` The Garden shows it when present. Optional. |
| `nt` | no | A short note (irregular forms, a false friend, usage). |
| `g` | nouns | Gender: Spanish/French `m`/`f`; German `m`/`f`/`n`; Swedish `c` (en-words) or `n` (ett-words); `pl` for plural-only words. Japanese and English have none. |
| `pl` | nouns | The plural form, written the way that language's packs do it: German with its article ("die Häuser"), Spanish/French/Swedish/English without ("manzanas", "hus", "houses"). |
| `def` | Swedish nouns | The definite form: "huset", "lägenheten". |
| `f1` | verbs | The first-person present form, e.g. "yo soy", "ich bin", "jag är", "たべます". |
| `alt` | no | Other spellings that count as right when typing: `["vale", "va"]`. |
| `vb` | no | Data for the Verbs game: meaning tags, places' phrases, adjective forms, `act` on verbs. The format and the fixed tag list are in `docs/verbs.md` ("Growing the content"); filled by the "Verbs data" recipes in `docs/gemini-tasks.md`. |
| `t` | no | This word's type when it differs from the pack's `t`. |
| `e` | no | An emoji. Only needed for things sold in the Market (with `sell`). |
| `grp`, `ch` | small words only | `grp`: the word's group; `ch`: a short chunk with the word, `["vill inte", "don't want to"]`. See "Small words" and docs/dna.md. The game uses `grp` when the pack has `parts`; `ch` isn't used yet. |
| `extended` | no | The extended field: definition, synonyms, opposites and more, all in the language itself. See "The extended field" (called `more` until 18 Dec 2026). The Casino uses it in Test mode (js/games/casino-sense.js). |
| `sell`, `col`, `plOnly`, `r` | no | Used by the Market and by pronouns. Leave them out in new packs unless you copy a pattern from an existing pack on purpose. |

Copy the conventions of the existing packs in the same language: articles, capitals, kana, accents and the style of
the meanings. When unsure, open two existing packs of that language and match them.

### Small words (the DNA packs)

The four packs `dwho`, `dact`, `dptm` and `dplot`, in all six languages: see docs/dna.md. The words are written in the form you
hear (`gör`, not `göra`).

They stay **last** in the `"packs"` list of `language.json`: the game looks words up by spelling and takes the first
one, which must be the older card. A word that has a card elsewhere keeps that card's `en`, letter for letter.

### The extended field (`extended`)

In Swedish on every word in `feel`, `adj`, `verb2` and `adv2` (Dec 2026). Everything is in the language being learned.

| Key | What |
|---|---|
| `df` | A short definition that doesn't use the word. |
| `syn` | Synonyms: can replace the word. Never offer one as a wrong answer. |
| `near` | Almost the same, but stronger, weaker or kinder (snål / sparsam). Never offer one as a wrong answer either. |
| `opp` | Opposites. |
| `look` | Looks or sounds alike, means something else (snål / snäll). |
| `close` | Close in meaning but not the same, easily mixed up (svartsjuk / avundsjuk). |
| `gap` | `["a sentence with ___", "the right answer", "wrong", "wrong", "wrong"]`: only one fits; answers are in the form the sentence needs. |
| `clue` | A hint at the word without naming it. |

`syn`, `near`, `opp`, `look` and `close` are lists with the nearest first; leave a key out when there is nothing good.
A word is in only one of them. The game makes its wrong answers from these lists, so a clue or a definition must not
fit a word in `opp`, `look` or `gap`, and a word that could stand in for this one belongs in `syn` or `near`. When it goes with one meaning only, write `["tung", "om vikt"]`.

## 4. Adding words to an existing pack

Saved progress is keyed by **pack id + position** (the 4th word of `verb` is `verb3`; for a pack id that ends in
a digit, the id gets a `_`, e.g. `verb2_3`). So:

- **Only append** new words at the **end** of the `words` list.
- **Never** reorder, remove or insert words in the middle, and never rename a pack id. Fixing a typo or a
  translation in place is fine.
- Moving words to another pack (splitting a pack) is possible, but only with a move list in `language.json`
  (`"moves"`, see js/core/moves.js): every old card id → its new id, so saved progress follows. The Dec 2026 split of
  Animals and Home (tools are in the git history of that change) is the example; tests/card_ids are rewritten with it.

## 5. Quality

Accuracy matters more than quantity. Example sentences should not be textbook-boring: oddly specific, inane
details are welcome ("The cat reads the newspaper every Tuesday."), as long as they stay natural and at the learner's level. Write the words, then do a separate review pass: spelling, articles and
gender, plural, the example sentence's grammar, and that the translation matches. Replace anything doubtful. Don't
reuse a word that already exists in another pack of the same language (search the language's packs for it first).
Two exceptions: the small-words packs (the DNA packs), which overlap with other packs on purpose, and a word spelled the
same as an adjective and as an adverb (mostly German: *geduldig*, patient / patiently), which may be in both an
adjective pack and an adverb pack; its meaning says which one the card is (31 Dec 2026).

## 6. Checks

```
node tools/check.js                       # every language and pack is valid (also: listed in "packs", id = file name, examples present);
                                          # it also rewrites languages/meta.json (word counts): leave that file out of a
                                          # PR; GitHub updates it on main after the merge
```

No card ids to record any more (31 Dec 2026): only the switched-off smoke test read `tests/card_ids/`.
GitHub runs `tools/check.js` by itself when word files reach `main` (`.github/workflows/words.yml`).

## 7. The English pack for Swedish speakers (`languages/en`)

`en` teaches English to Swedish speakers (`meta.base: "sv"`). Here `w` and the first item of `x` are **English**,
and `en`, the second item of `x`, `native`… hold **Swedish**: `en` (the pack name) in Swedish, and `native` in English.
Look at `languages/en/packs/casa.json` before writing one.

## 8. Getting it into the game

Follow WORKFLOW.md and CLAUDE.md:

- Work on a branch `try/<name>` and open a pull request. Put `[skip netlify]` in every commit message.
- When the checks on the pull request pass, merge it into `main` (a merge commit), then tell the owner it is
  ready to deploy. Claude never deploys or publishes: she deploys the web copy herself.
