# Subtext and What fits? (format)

Two new kinds of Casino question for players who are Following, middle to late (agreed with Stefanie, 20 Dec 2026).
They work with the first round's ideas (a clear no, a hidden no, meant but not said: docs/first-round.md) but use
their own content, tied to word packs. Recipe: "Subtext and What fits?" in docs/gemini-tasks.md. Checker:
`node tools/sense-check.js`. The game side (the Casino's kind row, for everyone since 31 Dec 2026) is js/games/casino-subtext.js; it reads this
format.

- **Subtext**: a line, read aloud, a question, six answers and a "why". Example (English shown for clarity): "The
  soup looks wonderful, it really does. I'll just have the bread, thanks." *What do they order?* → the bread.
- **What fits?**: a sentence with one or two gaps and six options that each fill every gap. Every option fits the
  grammar; only one fits the meaning. Example: "She said the stew was ___, and then she left half of it ___ on the
  plate." → delicious – untouched.

## Rules for the content

- The line (`say`) is in the language being learned. The question, the answers, the translation and the "why" are
  in the course's **base language**: English for sv, es, de and fr; Swedish for en.
- Natural in each language. The best ideas may be borrowed from another language's file when they work very well, but
  never translate a file question by question (her call, 31 Dec 2026).
- In the voices (docs/voices.md), by weight: the 20-slot rotation.
- Every question is built around one word of the pack (`i`, `w`). A right answer counts for that word only.
- Six answers (Subtext) or six options (What fits?); exactly one right.
- Not Japanese.
- **Subtext: half fixed, half dynamic** (her choice). Fixed: meant-not-said lines whose point needs that exact word.
  Dynamic: choice questions (what's wanted, what's refused) with plugs. Every dynamic question is its own template:
  no line is reused across questions.
- **What fits?**: about 30% with one gap, 70% with two (her choice, 20 Dec 2026). In a one-gap question every wrong
  option must make a sensible sentence if you read only the gap's own clause: the clue comes from elsewhere (a "but",
  a consequence, the tone), never from the words right next to the gap. Plugs only outside the gaps; gap words and
  options are always fixed.
- **No answer may give itself away by its kind**: the six answers are the same kind of thing (if the right one is a
  piece of clothing, so are the others, not a pencil, an apple and a stapler).
- **Never a gender trip-up**: a line is written once per gender its plugs can take, and a plug is only filled with
  words of that gender. Answers built from plugs are therefore always right too.

## Files

One file per pack and language, and a notes file next to it:

- `languages/<code>/sense/<pack>.json`: format `sprakvind-sense/1`. The game reads this.
- `languages/<code>/sense/<pack>.notes.json`: format `sprakvind-sense-notes/1`. For review (and maybe hints later):
  the game never loads it and the web build doesn't copy it.

```json
{
  "format": "sprakvind-sense/1",
  "lang": "de",
  "pack": "ropa",
  "subtext": [ … ],
  "fits": [ … ]
}
```

Ids: `<pack>-st-<n>` (Subtext) and `<pack>-wf-<n>` (What fits?), numbered from 1, unique in the file. Never renumber
or reuse an id: the notes and the game's "seen" list use them. New questions get the next number.

## Subtext

```json
{
  "id": "ropa-st-1",
  "i": 7,
  "w": "die Jacke",
  "v": "cynic@4",
  "say": "Die grüne Jacke? Klar. Wenn ich wie ein Frosch aussehen will.",
  "en": "The green jacket? Sure. If I want to look like a frog.",
  "ask": "Will they wear the green jacket?",
  "answers": [
    { "t": "No", "r": "right" },
    { "t": "Yes", "r": "literal" },
    { "t": "Only if it's cold", "r": "lost" },
    { "t": "They want to borrow it", "r": "lost" },
    { "t": "They love frogs", "r": "literal" },
    { "t": "They don't have one", "r": "lost" }
  ],
  "why": "\"Sure… if I want to look like a frog\" is a no."
}
```

- `i`, `w`: the word's index in the pack and the word as written there (checked).
- `v`: the voice, `id@version`.
- `answers[].r`: what a wrong answer catches, as in the first round: `right`, `refused` (took something that was
  turned down), `added` (added something that was turned down), `literal` (took it literally), `part` (got half),
  `lost` (a guess). Exactly one `right`.

## Plugs (dynamic questions)

A plug is a placeholder the game fills with a different pack word each time the question comes up.

```json
{
  "id": "ropa-st-2",
  "i": 9,
  "w": "der Mantel",
  "v": "polite@3",
  "plugs": { "A": { "from": "ropa" }, "B": { "from": "ropa" } },
  "say": {
    "m": "Den {A}? Hübsch, wirklich. Ich nehme aber lieber den {B}.",
    "f": "Die {A}? Hübsch, wirklich. Ich nehme aber lieber die {B}."
  },
  "en": "The {A}? Lovely, really. But I'd rather take the {B}.",
  "ask": "What do they take?",
  "answers": [
    { "t": "The {B}", "r": "right" },
    { "t": "The {A}", "r": "refused" },
    { "t": "The {A} and the {B}", "r": "added" },
    { "t": "Neither", "r": "lost" },
    { "t": "The {A}, later", "r": "literal" },
    { "t": "Something else", "r": "lost" }
  ],
  "why": "\"Lovely, really\" is politeness; \"lieber\" picks the {B}."
}
```

- `plugs`: each plug's words, in one of two ways:
  - **its own list** (preferred; the words don't have to be in any word pack): `"list": [{"w": "die Mütze", "g": "f",
    "en": "a woolly hat"}, …]`. `w` is the word as it is written in the language (with its article where the
    language has one), `g` its gender key (left out in English), `en` its base-language form as written, with its
    article ("an apron", "a pear"; Swedish "en mössa" in the English course). One kind of thing per list.
  - **words from a pack**: `"from": "<pack id>"` (any pack of the language). Optional: `words` (only these word
    indices), `not` (word indices to leave out), `tag` (only words whose `vb.t` has this tag).
- Placeholders: `{A}` is the word without its leading article ("Mantel"); `{A+}` is the word as written ("der
  Mantel"). Plugs only give these two forms (no definite endings, no plurals), so write lines that work with them.
  In base-language fields (`en`, `ask`, `answers`, `why`) the same placeholder gives the word's base-language form
  (a list entry's `en`, or a pack word's `en` field), without anything in brackets: `{A}` without a leading article,
  `{A+}` as written.
- Gender keys: de `m` `f` `n`, sv `c` `n`, es `m` `f`, fr `m` `f` (a list entry's `g`, or a pack word's `g` field).
  Words with `g` `pl` or `mf`, or without `g`, are never used. English has no gender: there, pack words are the ones
  written with "a" / "an"; list entries need no `g`.
- **One gender per line**: all plugs in a line take the same gender. `say` is an object keyed by gender (the keys
  are the genders the question can take: the game picks one, then fills every plug with words of that gender); in
  English it is a plain string.
- Base-language fields are always plain strings: write them so they work for every plug word. Never "a" or "an"
  before a plug in English (it gives "a apple"): use "the {A}", or `{A+}` with a list (its `en` carries the right
  article). In the English course's Swedish, `{A+}` keeps the word's own en / ett.
- The plugs of one question are always different words.
- **Enough words per plug**: every plug needs at least Variety words (a recipe setting, default 4) for every gender
  key it is used with, so the question really varies.
- Slots (docs/slots.md) can be used too: `{@when}`, `{@with}`, `{@someone_m}`… take a phrase from
  `languages/<code>/slots.json`; the base-language fields get its translation from the same pair.

## What fits?

```json
{
  "id": "adj3-wf-1",
  "i": 12,
  "w": "unberührt",
  "v": "deadpan@3",
  "gaps": 2,
  "say": "Sie sagte, der Eintopf sei ___, und dann ließ sie die Hälfte ___ auf dem Teller.",
  "en": "She said the stew was delicious, and then she left half of it untouched on the plate.",
  "options": [
    ["köstlich", "unberührt"],
    ["scheußlich", "unberührt"],
    ["köstlich", "leer"],
    ["kalt", "leer"],
    ["scheußlich", "sauber"],
    ["salzig", "warm"]
  ],
  "why": "\"Und dann\" turns her compliment into irony: she didn't eat it."
}
```

- `gaps`: 1 or 2. Each gap in `say` is `___` (three underscores).
- `options`: six, each a list with one entry per gap, in order. **The first option is the right one** (the game
  shuffles). All six fit the grammar of the sentence; only the first fits its meaning. No two options the same.
- `en`: the translation of the whole sentence with the right option filled in.
- The game asks the same question every time ("What fits?" / "Vad passar?"), so there is no `ask`.
- Plugs and slots may appear in `say`, `en` and `why`, never in `options`.

## Notes file

```json
{
  "format": "sprakvind-sense-notes/1",
  "lang": "de",
  "pack": "adj3",
  "notes": {
    "adj3-wf-1": {
      "fails": ["", "she wouldn't praise and then leave it", "an empty plate means she ate it", "…", "…", "…"]
    }
  }
}
```

- For every What fits? question: `fails`, one short reason per option, in the same order; the first (the right one)
  is `""`. A few words each.
- Subtext questions may have a `note` (free text) when something needs explaining for review.
