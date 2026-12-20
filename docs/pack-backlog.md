# Language pack backlog

New word packs to make, each with a code. A Gemini prompt names a code (recipe "New pack" in `docs/gemini-tasks.md`)
and Gemini builds the pack from it: **English first** (`languages/en`, the pack for Swedish speakers: meanings in
Swedish), where Gemini also adds the **5 best extra words** it can think of; then the other languages follow the
English pack, one language at a time, one PR per language, all six from one prompt.

**To start one**, paste this into Antigravity with the code (a code that is done in some languages, like P15, does the
missing ones and skips the rest):

```
Do the "New pack" task in docs/gemini-tasks.md. Code: P01.
```

The words below are in English and are a starting list, not a word-for-word order: drop any that sound unnatural, are
too rare, or are already in another pack of the language (the lists were checked against the Spanish packs on
13 Dec 2026). Every word gets an example sentence (`x`) and a Trains question (`q`), so the packs work in Study Hall,
the Casino, the Arcade, the Garden and Trains. They don't appear in the Market, the Pet, the Witness or Delivery.

The level is the pack's `lv`. Each pack reuses an existing icon (`ic`) until Claude draws its own (app work).
**Topic packs hold nouns: no verbs, no adjectives** (her rule, 20 Dec 2026). A theme's verbs go in a verb pack: a numbered
Verbs pack, or a topic verb pack named **Verbs (<topic>)**, for example Verbs (Health), which holds only verbs; adjectives
go in an Adjectives pack. In a topic pack the pack's `t` is `n`; a fixed phrase that belongs to the theme may stay with
its own `"t": "h"` (it's raining, sold out). Some packs made before this rule still have verbs and adjectives; they are
being sorted out.

"Merged" is the date (yyyy-mm-dd) the pack was merged on `main` in every language (blank = not done yet); Claude fills it in
when merging the last language's PR. "Known gaps" is only for work we know was left unfinished: what's done or
what's missing (blank = nothing known to be missing). Clear it when it's finished.

| Code | Pack id | Name | Level | Words | Merged | Known gaps |
|---|---|---|---|---|---|---|
| P01 | `outdoors` | Landscapes & outdoors | A2 | 38 | 2026-12-18 |  |
| P02 | `hobby` | Free time & hobbies | A2 | 35 |  |  |
| P03 | `money` | Shopping & money | A2 | 38 | 2026-12-13 | No own pack icon yet (uses `ciudad`). |
| P04 | `routine` | Verbs (Daily routine) | A2 | 25 |  |  |
| P05 | `enviro` | Climate & environment | B1 | 38 |  |  |
| P06 | `tech` | Technology & internet | B1 | 40 |  |  |
| P07 | `relat` | Relationships | B1 | 30 |  |  |
| P08 | `care` | Health & care | B1 | 40 | 2026-12-18 |  |
| P09 | `society` | Society & community | B2 | 38 | 2026-12-18 |  |
| P10 | `opinion` | Opinions & arguments | B2 | 38 | 2026-12-18 |  |
| P11 | `career` | Work & career | B2 | 40 |  |  |
| P12 | `housing` | Money & housing | B2 | 38 | 2026-12-18 | Card ids not recorded (smoke.py is switched off). |
| P13 | `culture` | Culture & media | B2 | 39 |  |  |
| P14 | `prep` | Prepositions | A2 | 40 | 2026-12-13 | No own pack icon yet (uses `link`). |
| P15 | `adj3` | Adjectives 3 | B1 | 47 | 2026-12-18 |  |
| P16 | `adv3` | Adverbs 3 | B1 | 43 | 2026-12-18 |  |
| P17 | `games` | Sports & games | A2 | 24 | 2026-12-18 | No own pack icon yet (uses `sport`). |
| P18 | `vrelat` | Verbs (Relationships) | B1 | 25 |  |  |
| X01 | (`nature`) | Additions to Nature & weather | A2 | 10 |  |  |

C1 and C2 have no packs yet. Ideas for later: past-tense verbs, idioms and fixed expressions.

## P01: Landscapes & outdoors (A2)

Pack id `outdoors`, icon for now `nature`. The land itself, beyond Nature & weather's basics (mountain, river, forest): the shapes of a landscape and a few outdoor verbs, so example sentences can be about walks, camping and views. Very picturable (🏔️ 🌋 🏜️ 🏞️).

landscape, view, hill, valley, coast, shore, desert, jungle, waterfall, cliff, volcano, glacier, meadow, field, stream, pond, harbour, bay, path, bridge, grass, sand, mud, top, slope, peak, dune, swamp, to hike, to climb, to camp, tent, compass, sunrise, sunset, horizon, national park, viewpoint.

## P02: Free time & hobbies (A2)

Pack id `hobby`, icon for now `gente`. What people do when they aren't working: hobbies, clubs and going out. Everyday conversation ("What do you do at the weekend?"). The basic verbs (to read, to sing, to dance, to cook) are already in Verbs, so this pack has the hobbies and their places and things.

hobby, free time, concert, match, club, to bake, to knit, to fish, to garden, to cycle, to skate, to play an instrument, piano, drum kit, choir, band, gym, yoga, photography, collection, museum, theatre, festival, picnic, to meet up, to practise, fan, party, to hang out, to train, score, to sew, crossword, karaoke, to collect.

## P03: Shopping & money (A2)

Pack id `money`, icon for now `ciudad`. Paying and shopping in general, the step after the Market's single shops: prices, paying, sizes, returns. Not a Market shop pack: no "sell".

price, discount, sale, receipt, change, cash, card, coin, note, wallet, purse, to cost, to try on, fitting room, size, queue, till, cashier, customer, shop assistant, shopping bag, to return, refund, offer, bargain, shopping centre, market stall, opening hours, to spend, to save money, budget, online shop, delivery, to order, in stock, sold out, to exchange, price tag.

## P04: Verbs (Daily routine) (A2)

Pack id `routine`, icon for now `time`. A topic verb pack (resorted 20 Dec 2026: topic packs hold nouns, so this one holds
only verbs): a day from the alarm to falling asleep, getting ready, commuting and chores. The basic ones (to wake up, to
get dressed) are in Verbs 2, so this pack has the rest of the day. About 25: the list below plus a few more that fit.

to shower, to shave, to put on make-up, to make the bed, to commute, to take the bus, to start work, to finish work, to
pick up, to drop off, to do the dishes, to do the laundry, to iron, to vacuum, to take out the rubbish, to water the
plants, to walk the dog, to set the table, to tidy up, to fall asleep, to be late, to get ready, to have a lie-in.

## P05: Climate & environment (B1)

Pack id `enviro`, icon for now `nature`. The weather grown up: climate, extreme weather, energy and what people do about it. Neutral, everyday words (recycling, saving energy), not politics.

climate, climate change, temperature, degree, heatwave, drought, flood, wildfire, pollution, smog, waste, rubbish, plastic, to recycle, recycling bin, renewable, solar power, wind power, energy, electricity, carbon, to reduce, to protect, to save energy, environment, nature reserve, species, to become extinct, humid, storm warning, sea level, to melt, greenhouse, organic, sustainable, compost, air, soil.

## P06: Technology & internet (B1)

Pack id `tech`, icon for now `work`. Phones, computers and the internet as people use them every day: logging in, downloading, messages, settings.

internet, website, password, username, email address, to download, to upload, to log in, to log out, app, update, screen, charger, to charge, to click, to type, to save, to delete, link, file, wifi, network, privacy, account, text message, video call, to search, search engine, social media, post, to like a post, online, offline, to install, to restart, headphones, tablet, smartphone, to scroll, notification.

## P07: Relationships (B1)

Pack id `relat`, icon for now `feel`. Love, friendship and getting on with people: the people, the events and the things
around them. Nouns only (resorted 20 Dec 2026): the verbs are in P18, Verbs (Relationships); Feelings & character has the
adjectives. Husband and wife are already in `gente`. About 30: the list below plus a few more that fit.

relationship, partner, boyfriend, girlfriend, couple, wedding, divorce, break-up, jealousy, secret, promise, stranger,
best friend, ex, engagement, anniversary, quarrel, date (an evening out), apology, kiss, trust.

## P08: Health & care (B1)

Pack id `care`, icon for now `body`. The visit to the doctor: appointments, treatments, symptoms beyond Body & health's basics (pain, fever, cough, pill are there).

appointment, doctor’s surgery, waiting room, pharmacist, treatment, check-up, symptom, allergy, infection, injury, bruise, sprain, bandage, plaster cast, injection, vaccine, dose, side effect, to recover, to heal, to examine, to breathe, blood, pulse, stress, sleep, diet, exercise, unhealthy, to feel better, emergency, ambulance, nurse, surgery, x-ray, to faint, to sneeze, headache, sore throat, to feel dizzy.

## P09: Society & community (B2)

Pack id `society`, icon for now `gente`. Living in a town as a citizen: rules, services, volunteering, forms and local life. Neutral words, no political opinions.

society, community, citizen, neighbourhood, resident, volunteer, charity, to donate, rule, law, duty, to vote, election, mayor, town hall, public, private, local, tax, service, library card, to protest, to organise, event, tradition, population, immigrant, language course, to integrate, equal, fair, police officer, fire brigade, fine, permit, queue number, form, to fill in.

## P10: Opinions & arguments (B2)

Pack id `opinion`, icon for now `link`. The language of discussing: claiming, doubting, agreeing, concluding. Pairs with Linking words (however, although, therefore are there) and Abstract & concepts (opinion, reason, fact are there).

argument, example, evidence, to claim, to doubt, to agree, to disagree, to assume, to admit, to point out, to wonder, to prefer, disadvantage, in my view, instead, certainly, obviously, apparently, to be right, to be wrong, compromise, to decide, to persuade, to object, point, conclusion, to conclude, to prove, false, to exaggerate, to emphasise, debate, pros and cons, to be against, to be in favour, statement, to contradict, to question.

## P11: Work & career (B2)

Pack id `career`, icon for now `work`. The working life around the job: applying, interviews, contracts, leave, promotion. Workplace (A2) has the office and its things.

career, job interview, application, CV, salary, to apply, to hire, to fire, to resign, to retire, pension, employee, employer, department, manager, skill, qualification, training, to negotiate, to manage, to lead, to delegate, overtime, part-time, full-time, remote work, to succeed, to fail, goal, achievement, to be promoted, unemployed, job advert, reference, trial period, notice period, parental leave, workload, to network, bonus.

## P12: Money & housing (B2)

Pack id `housing`, icon for now `casa`. Renting, bills and personal money: landlords, deposits, loans, savings, banking. Home (A1) has the rooms; this has the paperwork.

rent, landlord, tenant, deposit, lease, mortgage, loan, bank account, savings, to borrow, to lend, to owe, debt, bill, electricity bill, income, expense, to afford, to invest, to move house, removal van, furnished, utilities, heating, repair, to share a flat, flatmate, estate agent, to sign, to pay back, salary slip, cash machine, transfer, balance, to withdraw, currency, fee, receipt of payment.

## P13: Culture & media (B2)

Pack id `culture`, icon for now `idea`. Art, books, film, music and news: the words for going to an exhibition or talking about a series.

culture, art, artist, exhibition, gallery, painting, sculpture, performance, play, actor, audience, stage, novel, author, poem, poet, review, critic, headline, article, journalist, magazine, radio, to broadcast, channel, series, episode, documentary, film director, to publish, to record, composer, orchestra, premiere, applause, popular, bestseller, podcast, subtitles.

## P14: Prepositions (A2)

Pack id `prep`, icon for now `link`. A trial: we'll see how it plays and decide what to do with it. Small words for
place, direction and time. They rarely match one to one (Swedish *på* can be on, at or in), so each word's meaning
gets a short hint in brackets, as in Linking words: "on (on top of)", "at (a place)". German adds the case: "mit
(+ dative)". Japanese has no prepositions: make a place-words pack instead (上 above, 下 under, 前 in front of,
後ろ behind, 隣 next to, 中 inside, 外 outside, 間 between…, plus the particles に, で, へ, から, まで where they fit) and add
a line to `docs/language-gaps.md`. The example sentences matter most here: a preposition only makes sense in a
sentence, so every `x` and `q` should show the word in a typical use.

in, on, under, above, below, behind, in front of, next to, between, among, opposite, around, inside, outside, near, far from, with, without, for, from, to, at, by, through, across, along, past, towards, into, out of, during, before, after, until, since, against, about, instead of, except, like.

## P15: Adjectives 3 (B1)

Pack id `adj3`, icon `adj`. The next step after Adjectives (A1) and Adjectives 2 (A2): textures, tastes, states and
judgements, the words that make descriptions precise. Feelings & character already has the personality adjectives
(kind, shy, brave, honest…). Comes after Adjectives 2 in order: "Needs app work: `adj3` after `adj2` in PREQ".

loud, sharp, smooth, rough, sour, bitter, salty, spicy, raw, ripe, rotten, fragile, steep, shallow, huge, tiny, crowded, tidy, messy, broken, sticky, slippery, delicious, disgusting, wise, normal, rare, common, complicated, necessary, obvious, similar, whole, alive, awake, asleep, familiar, available, ancient, perfect, terrible, excellent, cosy, careful, loose, tight, valuable.

## P16: Adverbs 3 (B1)

Pack id `adv3`, icon `adv`. After Adverbs (A1) and Adverbs 2 (A2): degree (nearly, slightly, completely), attitude
(hopefully, honestly, definitely), time (lately, nowadays, so far) and manner, plus common adverb phrases (on purpose,
by heart, little by little). Linking words and Opinions & arguments have the sentence connectors (however, actually,
obviously…). Comes after Adverbs 2 in order: "Needs app work: `adv3` after `adv2` in PREQ".

eventually, lately, nowadays, gradually, hardly, nearly, extremely, completely, slightly, mainly, mostly, simply, clearly, definitely, possibly, hopefully, honestly, seriously, ahead, backwards, forwards, anywhere, elsewhere, regularly, enough, on purpose, by chance, by heart, little by little, on foot, aloud, quietly, loudly, easily, properly, by accident, at first, in time, so far, at the moment, all the time, from time to time, sooner or later.

## P17: Sports & games (A2)

Pack id `games`, icon for now `sport`. The sports and games people **play** (the `sport` pack only has the things: balls,
bats, skates; `toys` has the chess set and the pack of cards). Made for the Verbs game's "play" (docs/verbs.md): every
sport or game gets the `play` tag and its `vb.play` phrase, the way it goes after *play* in the language (*jugar al
fútbol*, *Fußball spielen*, *jouer au football*, *spela fotboll*, *サッカーを します*). Chess, board games and card games
moved here from P02 (18 Dec 2026).

football, tennis, basketball, volleyball, handball, ice hockey, golf, badminton, table tennis, rugby, baseball, bowling,
darts, pool (billiards), chess, cards, board game, dominoes, hide-and-seek, tag (the chasing game), marbles, team, player,
referee.

## X01: Additions to Nature & weather (A2)

Not a new pack: append these at the end of the existing `nature` pack in every language (never reorder or remove
its words), each with `x` and `q`. Everyday weather talk that's missing.

it is cold, it is windy, degrees, forecast, frost, hail, drizzle, sunshine, heat, humid.

## P18: Verbs (Relationships) (B1)

Pack id `vrelat`, icon for now `feel`. The verbs that go with P07 (split from it 20 Dec 2026): falling in love, dating,
arguing, making up, keeping in touch. About 25: the list below plus a few more that fit.

to fall in love, to date, to divorce, to break up, to get along, to make up, to apologise, to forgive, to miss someone,
to kiss, to care about, to lie, to keep in touch, to introduce, to fall out, to cheat, to flirt, to get engaged.
