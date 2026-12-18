# Slots: example sentences with a swappable phrase

Her design (18 Dec 2026). A word's plain example sentence (`x`) can carry a **slot**: one phrase in it that a game may
swap for another that fits, so the same word comes in sentences the player hasn't seen in exactly that form. The plain
sentence stays a complete, natural sentence: every game that doesn't use slots goes on reading `x` as before.

Status: the data and recipes come first; nothing in the game reads slots yet ("Building it" below).

## Three kinds of sentence

| Kind | Share (target, never forced) | What it is |
|---|---|---|
| Static | about 45% | The plain sentence with one concrete detail. Nothing swaps. |
| Global slot | about 40% | A phrase that any entry of a shared list (per language) can replace. |
| Local slot | about 15% | A phrase with its own alternatives (`Local: <n>` in the recipes, default 4, up to 8), written for this sentence only. |

Written as `Slots: .45/.40/.15` in the recipes (static / global / local). One slot per sentence. A sentence only gets a
slot where it fits naturally; a pack about feelings will have fewer than one about daily routines.

The default phrase is the one written in `x`, and it should be as specific as any other detail ("every Sunday at ten",
not "every day"). It doesn't need to be on the shared list.

## The shared lists: `languages/<code>/slots.json`

One file per language, written and reviewed once (recipe "Slot lists"). Every entry is `[phrase, translation]`; the
translation is in the course's base language (Swedish for `en`, English for the others). Lists are written in lower
case; a game gives a phrase its capital letter when it starts the sentence.

```json
{
  "format": "sprakvind-slots/1",
  "lang": "sv",
  "kinds": {
    "when": [["varje kväll", "every evening"], ["på måndagar", "on Mondays"], ["två gånger i veckan", "twice a week"]],
    "when_past": [["i går", "yesterday"], ["förra veckan", "last week"]],
    "with": [["med min syster", "with my sister"], ["ensam", "alone"]]
  }
}
```

### The kinds and their promise

A kind is a list **plus a promise about grammar**: any entry fits any sentence that uses the kind, because the sentence
is written to keep that promise. Each phrase is complete on its own (its own preposition, article, word order), so
nothing else in the sentence changes when it is swapped.

| Kind | Examples | The sentence promises | Size (her call: a lot) |
|---|---|---|---|
| `when` | every evening, on Mondays, twice a week | present tense, a habit; no other time word | 40–50 |
| `when_past` | yesterday, last week, two days ago | past tense, a finished event (es `comí`, fr `j'ai mangé`, not the "used to" form) | 25–30 |
| `when_next` | tomorrow, next week, after the summer | future (or present for the future, where that's natural) | 25–30 |
| `with` | with my sister, alone, with the neighbours | an activity that can be shared (eat, walk, cook, watch TV) | 20–25 |
| `athome` | in the kitchen, on the balcony, in bed | something you can do anywhere at home (read, phone, drink coffee) | 20–25 |
| `to` | to the shop, to work, home | a verb of moving (go, walk, drive, take the bus) | 20–25 |
| `how` | slowly, quietly, with a smile, without a word | an action that can be done in a certain way; manners that fit almost any action | 15–20 |
| `very` | very, quite, a bit, really, not very | the phrase stands right before an adjective | 10–12 |
| `because` | because it's raining, because I'm tired, because it's Friday | a choice or action a reason fits; present tense; reasons general enough to fit many | 20–25 |
| `someone` | my sister, the neighbour, the man next door | a single other person doing it (3rd person); nothing else that changes with them | 20–25 |
| `adj` | new, old, strange, expensive, perfect | the adjective comes after "is"; adjectives that fit almost any thing | 15–20 |

**Typed kinds, where a language needs them.** Each language's sentence is written separately, so it only uses the
kinds its own grammar needs:

- People: `someone_m`, `someone_f`, `someone_pl` (es, fr: a sentence with *cansado* uses `someone_m`; the plural is its
  own kind because the verb changes too). Swedish, German and English use `someone` (and `someone_pl` for plural).
- Adjectives after "is": Swedish `adj_en`, `adj_ett`, `adj_pl` (*soppan är ny*, *paraplyet är nytt*, *barnen är nya*);
  es, fr `adj_m`, `adj_f`, `adj_pl`; German and English `adj` (no change after "is").
- es, fr `someone_pl` mixes masculine and feminine groups (*mis padres*, *las chicas de mi clase*), so it only goes in
  sentences where nothing changes with the people (no *cansados*, no *contentes*). A split into `someone_pl_m` /
  `someone_pl_f` can come later if it's needed.
- es, fr `adj_*` goes after *es* / *son* (es, not *está*) and *est* / *sont* (fr): lasting qualities, not states.

Not global, on purpose: "a little comment at the end" (her call), most places outside the home, numbers (they change
the noun), adjectives right before a noun (they change with gender, case and definiteness): those stay local.

## In a word: `xs`

Next to `x`, the word gets `xs`. `d` is the default phrase as it stands in `x`, on both sides:

Global slot:
```json
"x": ["Farfar dricker kaffe på balkongen varje söndag klockan tio.", "Grandpa drinks coffee on the balcony every Sunday at ten."],
"xs": { "k": "when", "d": ["varje söndag klockan tio", "every Sunday at ten"] }
```

Local slot (no `k`; `o` holds the alternatives):
```json
"x": ["Katten sover på mina läxor.", "The cat sleeps on my homework."],
"xs": { "d": ["på mina läxor", "on my homework"], "o": [["i tvättkorgen", "in the laundry basket"], ["under pianot", "under the piano"], ["i min resväska", "in my suitcase"]] }
```

Rules:
- `d[0]` appears exactly once in `x[0]`, and `d[1]` exactly once in `x[1]` (in its own place; word order may differ).
- A global `k` exists in that language's `slots.json`. A local slot has its alternatives in `o` (as many as the
  recipe's `Local`, default 4; fewer only where no more fit naturally), each fitting the sentence as well as the default.
- Only `x` gets a slot (not `q`). Where the word has `xa` (another accepted order), a game swaps the phrase in it the
  same way, or leaves `xa` out for that swap when the phrase isn't in it.
- Japanese: no slots for now (docs/language-gaps.md).
- Never change an existing `x` to make room for a slot in a backfill; add `xs` only where the sentence already fits.

## Where it is used

1. **Trains** (first): a sentence with `xs` comes with a swapped phrase about half the time; the tiles and the
   translation follow the swap.
2. **Wherever the example sentence is shown** (the Study Hall card, the Casino's and Arcade's replay lists, read
   aloud): a swapped version now and then.
3. Later: the Market's Chatty customers (`when`, `with` in their small talk); **spot the mistake**: a phrase that breaks
   the promise on purpose (a `when_past` phrase in a present sentence, the wrong adjective form) and "Is this right?",
   for Following and At home players; First round and later assessments (harder to pass on memory).

## Building it (each step with her OK)

1. Recipes (in `docs/gemini-tasks.md`): "Slot lists", "Slots: backfill", and the slot shares in "New pack". Done
   18 Dec 2026.
2. A checker, `tools/slots-check.js`: the lists' format, every `xs` (its default in both sides of `x`, its kind in the
   language's list, 1–8 local alternatives), the shares per pack. Until it exists the recipes check by hand.
3. The web-copy build copies `languages/<code>/slots.json` (tools/build-dist.js).
4. Trains swaps (Test mode first), then the shown example sentences.
