# Recipe: First round questions

Follow `GEMINI.md` first (the lane, git, the language-file rules), then this recipe.

**Prompt:** `Do the "First round questions" task in docs/first-round-recipe.md. Language: sv.`

**Why:** a new player's first round should find out how much of the language they can follow, without feeling like a
test. These are the questions for it.

**Input:** a language (`sv`, `de` = Germany, `es` = Spain).

**Your set's name** is the date and time you start, from `date +%Y%m%d-%H%M` (for example `20261215-1642`). It goes in the
file name and the branch name, so sets from different models never overwrite each other.

Several models do this same task, and the best questions are picked from all the sets. So write your own: **don't open
or copy other files in a `first-round/` folder or on other branches.** Stefanie is going to play the questions herself,
so **never show a question in the chat or in the PR description.**

## What the questions are for

A new player's first round is 7 questions. It looks like a normal game round, but it quietly finds out how much of the
language the player can follow. A right answer makes the next question a bit harder, a wrong one a bit easier.

We don't measure how many words somebody knows. We measure **sense**: can they pick out what matters in what
they hear? So the difficulty sits in the small words (not, already, neither, only, rather, actually), never in rare nouns.

The player hears and reads the sentence in the language they are learning. The question and the answers are in English.

**The most important rule: every wrong answer means something.** Which wrong answer somebody picks tells us more than
the fact that it was wrong.

| Kind of player | What they do |
|---|---|
| Noob | Knows nothing, or a few famous words |
| Fishing | Hears the words they know, misses the "no" around them, so they add things that were refused |
| Following | Gets what is wanted and what isn't, misses what is only hinted at |
| At home | Also gets what is meant but not said |

## How many

110 questions: 10 openers (step 0) and 20 for each of steps 1 to 5.

## The steps

### Step 0: opener (10)

The very first question. It looks like a simple flash card, but hides a trap.

- A phrase of 2 or 3 small words, no nouns. It can't be guessed from English.
- 6 answers: 1 `right`, 2 `trap`, 3 `lost`.
- `trap` = what somebody picks who knows one of the words but not the other.
- Examples: sv "Inte ens jag" (Not even me; traps: Not just me, Me neither). de "Nicht mehr" (Not any more; traps: Not
  yet, Nothing). es "Yo tampoco" (Me neither; traps: Me too, Only me).

### Step 1: a first word (20)

For somebody who knows nothing. It should feel like "oh, I might know that one!"

- One word or a fixed phrase from the first page of any course: greetings, thanks, yes and no, numbers up to ten,
  the most basic words. About half should be words many people have picked up without studying.
- At most 5 of the 20 may look or sound nearly the same as in English.
- 4 answers: 1 `right`, 3 `lost`.

### Step 2: an everyday word (20)

- 10 cards (`"form": "card"`): one everyday word, with its article if it's a noun, or a short phrase. Example: "le chien" (the dog).
- 10 sentences (`"form": "sentence"`): 8 to 15 words with **one** everyday thing in them that the question is about.
  Nothing is refused, and no other answer is mentioned. This tests fishing: can they catch one known word in a stream?
- None of them guessable from English.
- 4 answers: 1 `right`, 3 `lost`.

### Step 3: a clear no (20)

- **Exactly 3 things** of the same kind are mentioned (three drinks, three days, three people). One or two are wanted, the
  rest are refused with a plain "no" word (not, no, neither, without).
- At most 18 words, in one to three short sentences, with only very common words.
- Example: de "Komm doch am Dienstag. Am Montag kann ich nicht, und Freitag passt mir leider auch nicht."
- 6 answers: see "Answers for steps 3 and 4".

### Step 4: a hidden no (20)

- **Exactly 3 things** of the same kind are mentioned. At least one is refused **without a "no" word**: the reason says it
  (it's cold, I already have one, it was sold out, too expensive, my brother ate it).
- **Never announce the choice.** No "so I bought the green one", "I'll have the soup", "only Friday works", "the pears
  are fine, though". Then the player can fish out the answer without understanding the refusals. Say something about
  each of the three things, in the same tone, so that only somebody who understands all of it knows which is left.
- 10 to 22 words, common words.
- Examples: es "El café está frío, el agua es para el perro y el té huele muy bien." de "Das rote Sofa war leider schon
  weg. Das blaue steht jetzt bei mir, weil mir das grüne zu teuer war."
- Not like this: "The blue jacket was too small and the black one cost too much, so I bought the green one."
- 6 answers: see below.

### Step 5: meant, but not said (20)

- The speaker means something they don't say: a polite excuse, irony, an accusation that pretends not to be one, a story
  where you have to draw the conclusion yourself. If you translate every word, you still have to *get* it.
- 12 to 35 words. Everyday words; the difficulty is in what is meant, never in rare vocabulary or obscure idioms.
- This is the fun step. It must not smell of a textbook.
- Examples: sv "Jag säger inte att det var du som åt upp den sista bullen. Jag säger bara att det ligger pärlsocker i din
  säng." (They're pretty sure you ate it.) sv "Soffan ni gav oss passar perfekt. I garaget, bakom cyklarna, där ingen
  ser den." (They can't stand it.) de "Eure Party klingt wirklich toll. Wenn ich nur nicht so früh aufstehen müsste!
  Erzählt mir danach, wie es war." (They're not coming.)
- **Not always the grumpy answer.** In about 7 of the 20, what is meant is kinder or happier than what is said: a
  complaint that is really affection, somebody who pretends not to care. Example: sv "Farfar klagar på katten varje dag.
  I går fick katten laxen och farfar åt knäckebröd." (He adores the cat.)
- In every question, at least two wrong answers have the same mood as the right one, so nobody can pick it by its tone.
- 6 answers: 1 `right`, at least 2 `literal` (what you'd believe if you took the words at face value, or caught only one
  of the facts), the rest `literal` or `lost`.

## Answers for steps 3 and 4

Always the same 6 answers: **each of the three things alone, and each pair.** With tea, coffee and water: Tea, Coffee,
Water, Tea and coffee, Tea and water, Coffee and water. Every thing is then in exactly three answers, so nothing in the
list gives the right one away.

| | They want tea | They want tea and coffee |
|---|---|---|
| Tea | `right` | `part` |
| Coffee | `refused` | `part` |
| Water | `refused` | `refused` |
| Tea and coffee | `added` | `right` |
| Tea and water | `added` | `added` |
| Coffee and water | `refused` | `added` |

`added` is the most useful wrong answer of all: what they want **plus** something they refused. It's what fishing looks
like.

- In 6 to 8 of the 20 questions in each step, the right answer is a pair.
- The question must not give away whether it is one thing or two: "What do they want?", not "Which one do they want?".

## Rules for all questions

1. **Exactly one right answer.** Nobody who speaks the language well may be able to argue for another one.
2. **The question doesn't give it away.** Nobody should be able to answer without understanding the sentence.
3. **No pattern.** What they want comes first in about a third of the sentences, in the middle in a third, and last in a
   third. Count this per step: last is the easy habit. The right answer isn't usually the longest or the shortest. Wrong answers don't look alike in a way that gives
   them away (not three answers that start with "Good").
4. **Loanwords prove nothing.** Pizza, café, taxi and words that are nearly the same in English may be in a sentence, but
   the right answer must never depend only on them.
5. **No knowledge needed.** No history, geography or culture questions.
6. **Vary the situation.** At most 7 of the 20 in a step are about food or ordering. The rest: who's coming, when, where,
   what to bring, what happened, what broke, the neighbours, the family, the weather, the cat.
7. **Vary the small words.** Don't use the same refusal more than 3 times in a step (not 8 sentences with "I already have").
8. **Everyday, with a twist.** Ordinary situations with one oddly specific detail: the uncle who always brings cake, the
   lactose-free milk from Copenhagen. Dry, warm humour. In step 3 the twist must not make the sentence harder.
9. **Natural language.** What somebody would really say out loud. Write each language from scratch: never translate
   questions from another language.
10. **Friendly.** Nothing about politics, religion, illness or bodies that could hurt, and no jokes about groups of people.
11. English answers: at most 8 words, everyday British English.
12. Don't reuse the examples in this recipe.

## Format

One new file, named after the set: `languages/<code>/first-round/<set>.json`, for example
`languages/de/first-round/20261215-1642.json`. The game doesn't read it yet. Change no other file.

```json
{
  "format": "sprakvind-first-round/1",
  "lang": "es",
  "set": "20261215-1642",
  "questions": [
    {
      "id": "es-4-01",
      "step": 4,
      "form": "sentence",
      "topic": "drinks",
      "say": "El café está frío, el agua es para el perro y el té huele muy bien.",
      "en": "The coffee is cold, the water is for the dog and the tea smells very good.",
      "ask": "What would you drink here?",
      "answers": [
        { "t": "Tea", "r": "right" },
        { "t": "Coffee", "r": "refused" },
        { "t": "Water", "r": "refused" },
        { "t": "Tea and coffee", "r": "added" },
        { "t": "Tea and water", "r": "added" },
        { "t": "Coffee and water", "r": "refused" }
      ],
      "key": ["está frío", "es para el perro"],
      "why": "The coffee has gone cold and the water is the dog’s, so that leaves the tea."
    }
  ]
}
```

- `id`: language, step, number: `es-0-01` to `es-0-10`, then `es-1-01` to `es-1-20`, and so on.
- `form`: `card` (a word or phrase) or `sentence`.
- `topic`: one word of your own: food, visit, time, home, family, travel, animals, work …
- `say`: what the player hears and reads. `en`: its translation, natural English.
- `ask`: the question. For cards, use `What does it mean?`
- `answers`: the right one first; the game shuffles them. `r` is one of `right`, `trap`, `refused`, `added`, `part`,
  `literal`, `lost`.
- `key`: the 1 to 3 small words or phrases in the sentence that decide the answer, exactly as they are written in `say`.
  If a player misses the question, these are the words to teach them. For steps 1 and 2: the word itself.
- `why`: one short, friendly sentence shown after a wrong answer. It explains the point, without grammar terms.

## How to work

1. Write one step at a time.
2. Then do a separate review of all 110. For each question:
   - Read only `say` and the answers, pick one, and check it against `right`.
   - Cover `say` and look only at the question and the answers. If you can still guess the right one, rewrite it.
   - Try to argue for each wrong answer. If you can, rewrite the question.
   - Check that each `r` is true: was it really refused, or never mentioned?
   - Check spelling, grammar, and that a native speaker would say it like that.
3. Replace anything doubtful. A correct question matters more than a clever one.
4. Check the counts (10 + 5 × 20), the number of answers per step, and that the JSON is valid.
5. Run `node tools/check.js`. It doesn't read this file, but it must still pass.

**PR:** branch `lang/<code>-first-round-<set>`, made from `main`, with just the one new file. In the description, without
quoting any questions: which model you are, the number per step, the topics, and the ids you are least sure about.
These PRs stay open (don't merge them) until the best questions are picked, so the next one doesn't have to wait.
