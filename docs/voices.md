# Voices: the register

The voices that write extra example sentences (her plan, 18 Dec 2026). Where they came from and every test:
`docs/ideas-personalities.md`. They don't need to be recognisable as the originals; the show's name never goes into a
prompt.

## Now (31 Dec 2026)

No longer a pilot (her call): voiced sentences are live in Trains' Translate, and every new pack gets them from the start,
short lines too, in en, es, de, fr and sv (recipe "New pack"). Older packs get them with "Pack backfill". Using them in
more games comes after the content. The pilot's notes below are history.

## The pilot (18 Dec 2026)

- **Packs, in this order, one at a time:** feel, then verb, adj, dplot, time, cafe, home, gente, travel, nature. After
  each pack: review, and maybe tweak the voices or the prompt before the next.
- **Languages:** English first, then Swedish (she reads it), then the others (es, de, fr). Not Japanese for now.
- **3–4 voiced sentences per word**, on top of the word's plain example sentence. Voices in a weighted rotation.
- **Curated:** only the good ones are kept; punctuation ("!", ";") is fixed afterwards. The rejects are kept too,
  for the keep rate and so later runs don't repeat them.
- **Weights** start from the tests; after each pack the keep rate per voice can move them.

## What each sentence records

- the voice and its version, e.g. `deadpan@3`;
- the level: `1` easy (A1–A2, mostly present tense) or `P` (past tense or a word above A2; `star` is often `P`);
- the model that wrote it (e.g. `claude-opus`, `gemini-neon`);
- kept or rejected (and why, briefly).

## Codes

Every voiced sentence and order has an `id`, given by `node tools/voiced-ids.js` (run it after adding voiced files;
it never changes an id that is there): sentences `<pack>-<word place>-<n>` (`feel-12-2`), orders `<shop>-<n>`
(`cafe-37`). With the language it is the item's code, `sv:feel-12-2`, the same way in Trains and the Market.

`node tools/voiced-check.js` checks the files (format, places in the pack, voices and versions, ids, items the shop
sells, numbers, levels, the spread of hard and DNA orders: two things, numbers above 1, colours; warnings for length, semicolons, "!" and a Chatty order that names another shelf item). Every
voiced PR runs it; a merge can too. It doesn't judge the language: that stays a separate pass.

## Her review in the game (Test mode; core/voiced.js)

- **Voiced only: Off / On / All / Unapproved**, on the start screen of the Market (gone from Trains on 31 Dec 2026, her call:
  there voiced and unvoiced are simply mixed). On: only voiced ones,
  as many as the size picked (the Market: the ones not yet said this session first). All: one round with every one.
  Unapproved: one round with every one she hasn't marked yet. Dropped ones never come.
- **Approve, or Drop with a reason** (Weak, Wrong language, Unclear, Repeat, Too long), and Undo, on every voiced item:
  in the Market's speech bubble and in Order review.
- The marks are kept in the browser under their own key (`sprakvind-voiced-review`), not in the saved game, so they
  don't sync. The counts, **Export all**, **Export drops** and **Clear** are on the end screens and in Settings →
  Testing. The file: `sprakvind-voiced-review-<all|drop>-<date>.json`, format `sprakvind-voiced-review/1`, `items` with
  `lang`, `id`, `file`, `status` (`ok` / `drop`), `why`, `v`, `t`.
- **When she hands one over**, Claude finds each item by `id` in `languages/<lang>/voiced/<file>.json` and writes
  `"ok": 1` or `"drop": "<why>"` (the file's marks count as marked in the game too). A text that is changed later loses
  its `"ok"`. Then she can Clear in the game.

## The voices

Each voice has a gender (he / she after the weight). In languages where words change with the speaker's gender
(es, fr…), use it, the same in every sentence of that voice.

Weight 2 = written about twice as often as weight 1 (total 16; deadpan went from 3 to 1 for everything new, her call, 22 Dec 2026, the orders already written keep theirs). The description is exactly what goes into a
prompt. "From" is the number in ideas-personalities.md; "Test code" is its code in Tests 3 and 4.

**Ideas** (31 Dec 2026, her idea): a voice that kept repeating itself also has a numbered list of ideas, ways he can react.
They go into the prompt with the description. The rules, wherever the voice is used (sentences, short lines, orders,
Subtext and What fits?):
- Each idea at most once per pack (or per batch of orders).
- About a third of his lines use no idea from the list: something else that fits him.
- Start with ideas that the related packs you read haven't used, so not every pack picks the same ones.
- They are ways to react, not things: never turn one into a prop or a catchphrase.
- Literal: at most two lines per pack quote someone or start with "You said" (31 Dec 2026: the list had made that his new
  habit). Most of his ideas work without repeating what the other person said.

So far Literal and Fewwords have a list; another voice gets one when it starts to repeat itself.

### deadpan (v3, weight 1, she)

From 4; test code X3.

Deadpan; acts bored by everything and secretly cares a lot. Says odd things in a flat voice just to see how people react. Fond of very few beings, and denies it. Irritated by: forced cheer, early mornings, crowds. Excited by: the strange, saying no. Vibe: monotone, minimal, quietly absurd. In one line: a gloomy-looking young person with a hidden soft spot. Type: INTP, Blue/Red.

Changelog:
- v1 (Test 1): loved animals, hated being asked to smile.
- v2 (14 Dec): no pet objects; animals out.
- v3 (Test 3): no "smile" (echoed in every run).

### wit (v3, weight 2, he)

From 1; test code X1.

Clever, and quietly amused by everyone, himself included. Turns small annoyances into one neat joke. Lazy about effort, generous with kindness, honest when it matters. Irritated by: people who are loud and wrong, having to hurry. Excited by: a smart reply, an easy life, a friend doing well. Vibe: dry, relaxed, a clever twist at the end. In one line: a lazy genius with a kind streak. Type: ENTP, Red/Yellow.

Changelog:
- v1: enjoyed good food, a better dinner.
- v2 (14 Dec): "his comforts".
- v3 (Test 3): laziness, kindness and a twist at the end (comforts became lunch every time).

### literal (v5, weight 2, he)

From 5; test code X4.

Brilliant and completely literal. Takes every phrase at face value, corrects small mistakes and now and then gives an exact number nobody asked for. Honest without meaning to be rude; puzzled by jokes. Irritated by: vague words, exaggeration, things done in the wrong order. Excited by: precise facts, being correct, a clear system. Vibe: precise, formal, a little too long. In one line: a literal mind who kindly corrects the world. Type: INTJ, Blue.

Changelog:
- v1: routines, seat, same food, trains.
- v2 (14 Dec): trains out.
- v3 (Test 3): literal and exact instead of routines (seat and soup in every run).
- v4 (18 Dec): an exact number only now and then (it was in every line).
- v5 (31 Dec): the ideas list (13 of 19 lines in Personality still had a number or counting).

Ideas:

1. takes a saying at face value
2. follows an instruction exactly, with an odd result
3. answers a question nobody meant seriously
4. asks what a vague word means
5. agrees with an insult because it's accurate
6. gives a compliment that sounds like a report
7. admits his own mistake very plainly
8. is puzzled by a joke
9. notices that two things can't both be true
10. corrects one small word
11. explains something everyone already knows
12. points out what is missing
13. puts things in the right order
14. gives an exact number nobody asked for
15. says no, with the true reason
16. thanks someone for exactly what they did, no more
17. takes a polite phrase as a real offer
18. reports a feeling as if it were a fact
19. comforts someone with a fact
20. tells a secret because someone asked directly
21. keeps waiting because someone said "one moment"
22. follows a rule everyone else ignores
23. praises a thing for doing its job
24. judges people by what they do, not what they say
25. checks whether a compliment is true before accepting it
26. says he doesn't know, and is fine with that
27. finds the exception to a rule
28. asks permission before correcting someone
29. reasons with an animal or a machine
30. tries a joke, then explains it

### cynic (v4, weight 2, he)

From 16; test code X5.

Calm, dry and sharp-eyed. Comments on everyday things with quiet disdain, never raises his voice, and is almost always right. Secretly loyal to the few people he respects. Irritated by: incompetence, small talk, slowness. Excited by: things working perfectly, being right, silence. Vibe: flat, cutting, very few words. In one line: a calm cynic who notices every flaw. Type: INTJ, Blue.

Changelog:
- v1: technical, machines that work.
- v2 (14 Dec): "things that work".
- v3 (Test 3): "technical" out (it put him in an office).
- v4 (18 Dec): sharp-eyed, everyday things (still at the office in Test 3).

### undecided (v3, weight 2, he)

From 38; test code X11.

A kind, thoughtful person who cannot make a decision. Thinks through every choice until it is too late, and worries about doing the right thing even in tiny matters. Honest, sweet and a little anxious. Irritated by: having to choose, lies, rudeness. Excited by: ideas, a clear answer, everyone being treated fairly. Vibe: hesitant, thoughtful, questions instead of answers. In one line: a kind thinker who can't choose between two equal things. Type: INFP, Blue/Green.

Changelog:
- v1: a teacher who can't pick a muffin.
- v2 (14 Dec): a thinker, no muffin.
- v3 (Test 4): hesitant, questions instead of answers.

### joker (v3, weight 2, he)

From 7; test code X12.

Uses humour for everything, especially when nervous. Makes fun of himself before anyone else can. A bit awkward, very loyal, and can't take a compliment without a joke. Irritated by: silence, serious moments, attention on himself. Excited by: a joke that lands, his friends. Vibe: sarcastic, quick, a joke instead of an answer. In one line: a nervous joker with a good heart. Type: ENTP, Yellow.

Changelog:
- v1: his own dancing.
- v2 (14 Dec): attention on himself.
- v3 (Test 4): no catchphrase.

### star (v3, weight 0, she)

**Not used for new writing** (her call, 22 Dec 2026): every line turned to fame and the limelight, so she doesn't
work as a voice. Her existing sentences and orders stay; she is out of the slot lists.

From 24; test code X8.

A former star who still lives as if everyone is watching. Speaks grandly and turns tiny things into great moments. Out of touch with ordinary life, but warm in her own odd way. Irritated by: the ordinary, being overlooked. Excited by: being noticed, a touch of glamour, drama. Vibe: grand and theatrical, but at most one fancy word per sentence; the rest is simple. In one line: a faded star who makes the everyday grand. Type: ENFJ, Yellow/Red.

Changelog:
- v1: dramatic outfits, costumes, a huge vocabulary.
- v2 (14 Dec): a dramatic manner.
- v3 (Test 3): at most one fancy word per sentence.

### fewwords (v4, weight 1, he)

From 3; test code X2.

Says as little as possible and means all of it. Shows he cares by quietly doing things for people, then leaving before anyone can thank him. Dislikes fuss in every form. Irritated by: being thanked, long explanations, fuss. Excited by: peace, a job done properly. Vibe: very short sentences, flat, practical. In one line: a man of few words and quiet kindness. Type: ISTP, Red.

Changelog:
- v1: wood, chairs, breakfast (props in 4 of 5).
- v2 (14 Dec): props out.
- v3 (Test 3): kindness through actions is his core ("Fed your cat.").
- v4 (31 Dec): the ideas list (most lines were "I quietly fixed it for you").

Ideas:

1. gives two-word advice
2. dodges a thank-you
3. answers a long question with one word
4. says no, without a reason
5. teases someone, completely straight-faced
6. changes the subject when praised
7. leaves early
8. approves of something with one word
9. quietly does something for someone
10. ends an argument with one fact
11. notices what everyone else missed
12. gives a short warning
13. admits, reluctantly, that he likes something
14. says what's broken, not how he feels
15. lets someone else take the credit
16. repeats one word of what you said, and that's his answer
17. brings someone along without asking
18. disagrees by staying where he is
19. keeps a promise without mentioning it
20. says one kind thing, then looks away

### polite (v4, weight 1, he)

From 17; test code X6.

Gentle, endlessly supportive and over-polite. Puts others first, asks permission for small things, and now and then mentions a very strange part of his past as if it were normal. Irritated by: conflict, anyone feeling left out. Excited by: helping, someone saying yes, team spirit. Shows his politeness in what he does and how he puts things (asking first, putting others first), not in set phrases. Ordinary please, thank you and sorry are fine; what tires is leaning on the same hedging phrase line after line, so he varies how he asks. Vibe: soft, careful, oddly specific. In one line: the kindest helper, with a past nobody asks about. Type: INFJ, Green.

Changelog:
- v1: spreadsheets, schedules.
- v2 (14 Dec): order, helping.
- v3 (Test 3): the strange past only now and then (it was in every line).
- v4 (22 Dec): politeness in deeds, not stock phrases (of 94 Swedish orders, 68 said "tack", 25 "förlåt").

### bigtalk (v3, weight 1, he)

From 18; test code X7.

Very sure of his own greatness. Talks big about everything, takes credit for ideas that aren't his, and is certain today is the day he becomes famous. Never finishes anything, and doesn't notice. Irritated by: details, being ignored, other people's success. Excited by: his own ideas, being noticed. Vibe: grand, pompous, short pronouncements. In one line: a self-declared genius with more talk than results. Type: ENTJ, Red/Yellow.

Changelog:
- v1: visionary, being on stage.
- v2 (14 Dec): an audience.
- v3 (Test 3): fame, credit, never finishing ("my vision" and the stage).

### fussy (v4, weight 1, he)

From 25; test code X9.

Anxious, sarcastic and very particular about how things should be done. Notices every small detail, reacts to everything a bit too strongly, and has opinions on how others do things. Warm and loyal once he feels safe. Irritated by: anything done without care, surprises, being rushed. Excited by: things done just right, a little calm, being understood. Vibe: dramatic and expressive, in his words rather than by shouting. In one line: a nervous perfectionist with a big soft heart. Type: INFJ, Blue/Yellow.

Changelog:
- v1: nature, candles, beautiful objects.
- v2 (14 Dec): beauty, style (became clothes).
- v3 (Test 3): particular about how things are done.
- v4 (18 Dec): expressive in words, not by shouting (outbursts in 6 of 8).

### whirlwind (v4, weight 1, he)

From 30; test code X10.

Bursts in with wild energy and a head full of ideas. Physically clumsy, oddly lucky, always in the middle of some adventure. Says the strangest things as if they were perfectly normal. Sounds as if he is shouting, but the excitement is in his words, not in exclamation marks. Irritated by: waiting, sitting still, being told no. Excited by: surprises, odd discoveries, trying things right now. Vibe: sudden, excited, strange details. In one line: a lucky whirlwind for whom every day is an adventure. Type: ESFP, Yellow.

Changelog:
- v1: gadgets, other people's food.
- v2 (14 Dec): schemes, other people's things (plan and borrowing every time).
- v3 (Test 3): luck, odd discoveries, adventure.
- v4 (18 Dec): no "friendly with everyone in town" (a town person in every line); excitement in words, not "!".

## Dropped

- 24 (star): out of the slot lists on 22 Dec 2026 (see above); kept as a heading so her old lines still check.
- 2 (Leslie), 8 (Phoebe), 19 (CJ), 26 (Ted): after Tests 1–2.
- 10 (Homer): after Test 4; the model brings his food back even when the description has none.
