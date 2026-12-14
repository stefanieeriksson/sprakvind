# Ideas: richer words, sentence types and a cast of characters

A thinking document, not a plan yet (brainstorm with the owner, 14 Dec 2026). Nothing here is built. It records where
the discussion stands so it can be picked up again: what she liked, what is still open, and the next steps.

## 1. More per word (Gemini work, stays in its lane: `languages/` only)

Today (Spanish as the measure): all 1,151 words have one example pair (`x`), most have a Trains question (`q`), about
half a note (`nt`), most a memory hook (`hk`), a few other word orders (`xa`). "2–3 sentences per word" would roughly
triple what Trains and the cards can draw on.

| New per word | Example (es) | What it could do in the game |
|---|---|---|
| More examples (2–3 more sentence pairs) | *el café*: "El café está caliente." / "Tomamos un café por la tarde." | Far more variety in Trains; cards and fill-in-the-gap rounds stop leaning on one sentence players end up memorising. |
| Easily confused with | *el pez* ↔ *el pescado*, *caro* ↔ *cara* | Much better wrong options in every multiple-choice game at harder levels; a "tricky pairs" round. Probably the most useful of the five. |
| Synonyms | *el coche* ↔ *el auto*, *bonito* ↔ *lindo* | A synonym never appears as a "wrong" option; a typed synonym can count as right; a "means the same" round. |
| Opposites | *caliente* ↔ *frío*, *abrir* ↔ *cerrar* | A new quick game type (match the pairs), mostly adjectives and verbs. |
| A definition in the language itself | *la panadería*: "una tienda donde venden pan" | An expert mode, "which word is this?", with no translation; the top steps of an assessment. |

Things to decide before Gemini starts:
- Opposites, synonyms and confused words point to words already in the packs where possible (picture + progress);
  free text is marked so games treat it differently.
- Rules per field in the recipe: examples keep the word's meaning, vary the situation, A1–B1; definitions are simple
  and never use the word or its root; confused words are real confusions (look, sound, false friends), not just
  related words.
- `check.js` can check that linked words exist, that a word isn't in its own definition, and that no sentence repeats.
- Size: five fields × ~1,150 words × 5 languages: pack by pack, one field at a time, each with a review pass.
- The English pack's translations are Swedish; Japanese needs its own rules (kana/kanji).
- Pair each field with its first use in a game, so nothing collects dust.

Suggested order: 1) more examples, 2) easily confused with, 3) synonyms, 4) opposites and definitions (with a new
game type or expert mode).

## 2. Ways to sort sentences (tags)

How sentences are tagged decides which games become possible. One sentence can carry several tags.

1. **What the sentence does:** statement, question, answer, request ("Pass me the salt"), greeting or social phrase,
   exclamation, a "no" sentence. *Unlocks:* conversation games (match a question to its answer, pick the right reply);
   more variety in Trains' Question mode; natural back-and-forth for Market customers.
2. **Tense and person:** present, past or future; I, you, she, we. *Unlocks:* difficulty from grammar, not only
   vocabulary (past tense is a parked idea); "say it about yesterday", "now say it about her"; filtering sets to tenses
   the player knows.
3. **Level and length:** A1, A2 or B1; short, medium or long. *Unlocks:* sets that grow with the player; Trains
   difficulty by sentence, not only by word; a ready-made ladder for an assessment.
4. **Situation:** at the café, at the doctor's, on the phone, at school, on holiday, at home. *Unlocks:* themed days
   ("a morning at the market"), little story chains, scene rounds across word packs; ties to Delivery and the Market.
5. **Sentence pattern:** "I want X", "Where is X?", "There are X", "I like X but not Y", "X is bigger than Y".
   *Unlocks:* pattern drills with one slot swapped for words from any pack; building sentences from blocks; new
   sentences the game can safely make up.
6. **Tone and politeness:** formal or friendly (tú/usted, du/Sie, du/ni, Japanese polite and plain). *Unlocks:* "who
   are you talking to?" rounds (a friend, a shop assistant, your boss); the same sentence in two tones. Matters most
   for German, French and Japanese.
7. **True or false about a picture:** sentences that describe a drawn scene, or deliberately don't. *Unlocks:* a "true
   or false?" game on the game's own drawings; listening comprehension; richer Witness statements; an easy assessment
   step.

The game can work out some tags itself at no cost (a question mark, length). Situation, tone, pattern and tense need
judging: Gemini work.

## 3. The house voice: "everyday, with a twist"

She wants sentences that go beyond normal language games: not boring textbook lines; not extreme, but a bit
unexpected. Ordinary situations and ordinary words, with one small detail you didn't expect (the spirit of the Market
orders she likes: a bit silly, oddly specific, a little inane).

Textbook: "The cat is on the table." Her style: "The cat is on the table again, and it knows exactly what it did."
Same word, grammar and level, but it sticks in memory because it makes you smile, so unexpected sentences are also
easier to learn.

Flavours of "a bit unexpected" (mixing several keeps it from becoming one repeated joke):

1. **Oddly specific:** "I need eleven bananas, not twelve. Eleven." ★
2. Deadpan, about something small: "My umbrella and I are no longer friends."
3. A tiny story in one line: "The dog found the sandwich before we found the dog."
4. Inner thoughts: "I said 'nice to meet you', but we've met four times."
5. Overheard: "…and that's why grandma doesn't go to the bakery any more."
6. Things acting like people: "The fridge looks at me every evening, disappointed."
7. **Unusual rules and habits:** "On Tuesdays we only eat things that are round." ★
8. **Recurring characters:** the same people (and animals) turning up across packs, so players recognise them and a
   little world builds up. ★ (She wants to develop this one: section 4.)

★ = her favourites (1, 7 and 8).

Limits, so it stays a learning game:
- The word keeps its normal, everyday meaning; the twist is in the situation, never in the word's meaning.
- The level stays the same: the twist doesn't make the sentence harder or longer.
- Gentle, not mean: no jokes at anyone's expense, no real people or brands, nothing scary or rude, fine for a child.
- Not every sentence: maybe one plain, one with a twist, one tiny story per word.
- Natural in each language: written for it, not translated jokes.

The rules could become a short "house voice" section in `GEMINI.md`, with good and bad examples, for every sentence
task (new examples per word, Trains questions, Delivery orders).

## 4. The cast: a station café in a small town

Her direction (14 Dec 2026): world first, then each character's goals and problems, and only then their voice, like a
good ensemble TV series (structure inspired by shows such as The Big Bang Theory, Friends, The Simpsons, Silicon Valley,
The West Wing, Parks and Recreation; nothing copied). Characters don't all have to be human, and they don't have to
appear in the game: if they are defined well, sentences can come from them and be tagged with them.

**The setting she chose:** a café at the **train station** of a smallish town, where everyone knows each other in some
way (mostly acquaintances). It is the hub everyone passes through: locals, commuters, travellers, station staff.

**The groups she described:**
- **Three roommates** sharing a flat, each with a different job; one is messy.
- **Three high-school students** who interact with each other.
- **Townspeople with different jobs** who come by for coffee.
- **Town events** across the year.

### First sketch (from the discussion; to be reworked for the station)

These are drafts only. Names are open: the same in every language, or local names with the same personalities.

- **The café owner:** knows every regular's order before they speak. Wants the café in the regional guidebook. Problem:
  the ancient espresso machine breaks every week, always at the worst moment.
- **The espresso machine** (non-human): has moods; everyone has a theory about how to fix it.
- **Roommates:**
  1. *The messy one, a delivery driver:* cheerful, always late, can't find anything, owes everyone small amounts.
     Wants to get their life together "starting Monday", every Monday.
  2. *The tidy one, works at the chemist's:* labels everything; a chart of house rules on the fridge that grows every
     week (flavour 7). Wants a calm life, and lives with roommate 1.
  3. *The dreamer, gives piano lessons and works at the library:* waiting for a big break; collects oddly specific
     things (spoons from every café, single gloves) that slowly take over the flat.
  Built-in tension: the rule chart against the mess, and both against the collection.
- **Students:**
  1. *The planner:* runs the school newspaper, interviews everyone in town, convinced there is a big story somewhere
     (could link to Witness).
  2. *The literal one:* loves science, takes everything word for word, asks "why?", alarmingly honest.
  3. *The one trying to be cool:* works Saturdays at the café, never quite manages to look relaxed; secretly the best at
     the espresso machine.
  Their lives: exams, a school project, the school play, the newspaper's next issue.
- **Regulars:**
  - *The mayor:* determined to win "Tidiest Town of the Year"; precise to an absurd degree (exactly 400 flowers).
  - *The police officer:* investigates tiny crimes with total seriousness (the missing garden gnome).
  - *The greengrocer from the market:* strong opinions about every fruit; a rivalry with the café over muffins.
  - *The retired regular:* the window table at 9:14 every day, the same order, rules for everything.
  - *The vet:* knows every animal in town by name, and most of their secrets.
- **The town cat** (non-human): belongs to nobody and everybody, a different name in every house, suspects everyone.

With the café at the station, new regulars suggest themselves (ideas, not decided): the station master, the ticket
office clerk (links to the Market's ticket office), a train conductor, a commuter who is always on the 7:42, travellers
passing through. The slow train idea from the brainstorm (a train that never quite arrives) could live here.

**Town events:** the Tidiest Town inspection (spring), the summer market festival, the giant vegetable contest, the
school play, the lake swim nobody wants to do, a power cut night, the winter lights switch-on (the fuse always goes).

**Running storylines** (carry sentences across packs): the missing gnome; the growing rule chart; the espresso machine
against the world; the newspaper's "big story"; the Tidiest Town contest; the dreamer's first real concert.

Other worlds that were considered (could become places in the town instead): an apartment building with a broken lift
and a noticeboard of passive-aggressive notes; the town where the game's activities happen (Market, Delivery, Witness);
a tiny guesthouse; a park whose animals run things after closing; a Lost and Found office; a slow train; a family
restaurant with a rival across the street.

### A character sheet (to write once the cast is settled)

- Who they are: role, age group, personality in three words.
- Their goal and their problem (what they want, what keeps going wrong).
- Their quirk: the obsession or rule everything comes back to.
- Who they know: links to the other characters.
- How they talk (last): short or long sentences, questions or statements, polite or casual.
- Favourite topics: which packs suit them.
- Never: what they would never say (keeps them gentle and in character).
- Grammar facts: gender and formality, for first-person sentences (Spanish, French and German adjectives agree).
- About five sample lines in English, as the model for Gemini.

## 5. How the characters tie to the words

The plan: extend words with more sentences (section 1), written in the house voice (section 3), many of them from or
about the cast (section 4), and tag each sentence (section 2).

- Tags go on **each sentence**, not each word (one word can have sentences from several characters).
- Two character tags: **said by** (the character speaks: "I need exactly three spoons.") and **about** (the sentence
  is about them: "The cat is under the table again.").
- Each character has a fixed id shared by every language; names may differ per language.
- Not every sentence needs a character: maybe one in three comes from the cast; plain sentences stay plain.
- Sentence tags from section 2 (what it does, tense, level, situation, pattern, tone) can sit beside the character
  tags.

What it could open up later: a "who said it?" round (only works because the voices are distinct); themed sets
("the rule chart", "the cat's week"); cameos in activities (the late roommate calls a taxi in Delivery, the waiter at
the Market's restaurant, the cat as a Witness suspect); characters guiding the assessment or welcoming new players.

## 6. Also discussed: an optional assessment (to come back to)

An optional check on the welcome screen, a shortcut past the locks (packs, Market shops, Trains difficulties,
Delivery jobs) for people who already know some of the language. Four ideas:

1. **Quick word sweep** (2–3 min): adaptive picture quiz with an "I don't know" button; known packs open, right words
   count as seen once.
2. **Your first day:** a guided tour through the activities (a café customer, a train sentence, a delivery, a Witness
   suspect) that places the player in each one.
3. **Tell us, then show us:** self-rating per area plus a few spot checks; areas open when confirmed.
4. **The listening ladder:** sentences that get harder, like an eye chart; a level (and CEFR) and a suggested start;
   can be retaken to see progress.

For any of them: always optional, no failing, it only opens things, retake later per language; she liked the idea of
mixing #1's speed with #4's "see how far you've come".

## Next steps (when the discussion resumes)

0. The 40 personality embryos to shortlist from are in `docs/ideas-personalities.md` (Part B, then Part A,
   three sample lines each).

1. Settle the cast for the station café: who stays, who joins (station staff?), names (same or local), the town's name,
   and whether it is the same town as Delivery's maps.
2. Write the character sheets: goals and problems first, voice last.
3. Write the house voice for `GEMINI.md`.
4. Agree the data format for extra sentences and their tags (said by, about, and which section-2 tags), then a
   Gemini recipe; trial it on one Spanish pack before running it everywhere.
