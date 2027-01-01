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
**Topic packs hold nouns** (her rule, 20 Dec 2026). Verbs go in a topic verb pack named "Verbs (<topic>)" (P18–P22,
P25–P28), adjectives in Adjectives 4 and adverbs in Adverbs 4. A topic pack may keep a fixed phrase that works like a
noun or a label (in stock, sold out, in my view, it's raining): give it `"t": "h"`. The lists below are already sorted
this way.

"Merged" is the date (yyyy-mm-dd) the pack was merged on `main` in every language (blank = not done yet); Claude fills it in
when merging the last language's PR. "Known gaps" is only for work we know was left unfinished: what's done or
what's missing (blank = nothing known to be missing). Clear it when it's finished.

| Code | Pack id | Name | Level | Words | Merged | Known gaps |
|---|---|---|---|---|---|---|
| P01 | `outdoors` | Landscapes & outdoors | A2 | 38 | 2026-12-18 |  |
| P02 | `hobby` | Free time & hobbies | A2 | 35 | 2027-01-01 |  |
| P03 | `money` | Shopping (was Shopping & money) | A2 | 32 | 2026-12-13 | No own pack icon yet (uses `ciudad`). Split 20 Dec 2026: cash, card, coin, purse, budget moved to `bank`. |
| P04 | `vroutine` | Verbs (Daily routine) | A2 | 25 | 2026-12-31 |  |
| P05 | `enviro` | Climate & environment | B1 | 37 | 2027-01-01 |  |
| P06 | `tech` | Technology & internet | B1 | 40 | 2027-01-01 |  |
| P07 | `relat` | Relationships | B1 | 25 | 2026-12-31 |  |
| P08 | `care` | Health & care | B1 | 40 | 2026-12-18 |  |
| P09 | `society` | Society & community | B2 | 38 | 2026-12-18 |  |
| P10 | `opinion` | Opinions & arguments | B2 | 38 | 2026-12-18 |  |
| P11 | `career` | Work & career | B2 | 30 | 2027-01-01 |  |
| P12 | `housing` | Renting & housing (was Money & housing) | B1 | 41 | 2026-12-18 | Split 20 Dec 2026: the banking words moved to the new pack `bank` (Money & banking, B1, icon `bank`); 24 renting words added. |
| P13 | `culture` | Culture & media | B2 | 39 | 2027-01-01 |  |
| P14 | `prep` | Prepositions | A2 | 40 | 2026-12-13 | No own pack icon yet (uses `link`). |
| P15 | `adj3` | Adjectives 3 | B1 | 47 | 2026-12-18 |  |
| P16 | `adv3` | Adverbs 3 | B1 | 43 | 2026-12-18 |  |
| P17 | `games` | Sports & games | A2 | 24 | 2026-12-18 | No own pack icon yet (uses `sport`). |
| P18 | `vhealth` | Verbs (Health) | B1 | 25 | 2026-12-20 |  |
| P19 | `vmoney` | Verbs (Money) | B1 | 25 | 2026-12-20 |  |
| P20 | `vtalk` | Verbs (Discussion) | B2 | 25 | 2026-12-20 |  |
| P21 | `vsoc` | Verbs (Society) | B2 | 25 | 2026-12-20 |  |
| P22 | `vtravel` | Verbs (Travel & outdoors) | A2 | 25 | 2026-12-20 |  |
| P23 | `adj4` | Adjectives 4 | B2 | 30 | 2026-12-20 |  |
| P24 | `adv4` | Adverbs 4 | B2 | 25 | 2026-12-20 |  |
| P25 | `vrelat` | Verbs (Relationships) | B1 | 25 | 2026-12-31 |  |
| P26 | `vtech` | Verbs (Media & tech) | B1 | 25 | 2026-12-31 |  |
| P27 | `vwork` | Verbs (Work) | B2 | 27 | 2026-12-31 |  |
| P28 | `vfree` | Verbs (Free time) | A2 | 25 | 2026-12-31 |  |
| P29 | `verb4` | Verbs 4 | A2 | 30 | 2026-12-31 |  |
| P30 | `verb5` | Verbs 5 | B1 | 30 | 2026-12-31 |  |
| P31 | `verb6` | Verbs 6 | B2 | 30 | 2026-12-31 |  |
| P32 | `vcook` | Verbs (Kitchen) | A2 | 30 | 2026-12-31 |  |
| P33 | `adj5` | Adjectives 5 | A2 | 30 | 2026-12-31 |  |
| P34 | `adj6` | Adjectives 6 | B1 | 30 | 2026-12-31 |  |
| P35 | `adj7` | Adjectives 7 | B2 | 30 | 2026-12-31 |  |
| P36 | `adv5` | Adverbs 5 | A2 | 31 | 2026-12-31 |  |
| P37 | `adv6` | Adverbs 6 | B1 | 30 | 2026-12-31 |  |
| P38 | `adv7` | Adverbs 7 | B2 | 30 | 2026-12-31 |  |
| P39 | `emotion` | Emotions | B1 | 30 | 2026-12-31 |  |
| P40 | `person` | Personality | B1 | 31 | 2026-12-31 |  |
| P41 | `verb7` | Verbs 7 | B2 | 40 | 2026-12-31 |  |
| P42 | `verb8` | Verbs 8 | B2 | 40 | 2026-12-31 |  |
| P43 | `verb9` | Verbs 9 | B2 | 30 | 2027-01-01 |  |
| P44 | `adj8` | Adjectives 8 | B2 | 30 | 2027-01-01 |  |
| P45 | `expr` | Everyday expressions | B2 | 30 | 2027-01-01 |  |
| P46 | `adv8` | Adverbs 8 | B2 | 30 | 2027-01-01 |  |
| P47 | `mind` | Mind & behaviour | B2 | 30 | 2027-01-01 |  |
| P48 | `news` | News & current affairs | B2 | 30 | 2027-01-01 |  |
| P49 | `business` | Business & economy | B2 | 30 | 2027-01-01 |  |
| P50 | `science` | Science & discovery | B2 | 30 | 2027-01-01 |  |
| X01 | (`nature`) | Additions to Nature & weather | A2 | 10 |  |  |
| X02 | (`vsoc`) | Additions to Verbs (Society) | B1 | 3 |  |  |
| X03 | (`adj4`) | Additions to Adjectives 4 | B1 | 10 |  |  |
| X04 | (`adv4`) | Additions to Adverbs 4 | A2 | 5 |  |  |
| X05 | (`time`) | Additions to Time & calendar | A2 | 6 |  |  |
| X06 | (`feel`) | Additions to Feelings & character | B1 | 3 |  |  |
| X07 | (`verb4`) | Additions to Verbs 4 | A2 | 20 | 2026-12-31 |  |
| X08 | (`verb5`) | Additions to Verbs 5 | B1 | 20 | 2026-12-31 |  |
| X09 | (`verb6`) | Additions to Verbs 6 | B2 | 20 | 2026-12-31 |  |

**The 31 Dec 2026 batch** (agreed with her): P40 first, she reads it, then P04, P07, P25, P26, P28 and P29–P39, one pack at a
time, one AI chat per pack, not Japanese. P27 is the spare. After them, "Pack backfill" for `verb2`, `verb3`, `adj2`,
`adj3`, `adv2` and `adv3`.

Life areas (`area`) for the batch: `core` for the numbered packs, `home` P04, `people` P07, P25, P39 and P40, `work` P26, `free` P28,
`food` P32.

**App work for the batch.** Done on 31 Dec 2026: the unlock rules (js/core/progression.js: the numbered packs in order, PREQ; the
topic verb packs need only Verbs, the first one, Solid once, PSOL; every other new pack is free to pick) and eight icons in
js/core/sets.js, named after their packs (`vcook`, `vroutine`, `relat`, `vrelat`, `person`, `emotion`, `vtech`, `vfree`), set as `ic`
in all five languages (the numbered packs keep `verb`, `adj` and `adv`). Done on 1 Jan 2027: 12 more icons
(`hobby`, `school`, `enviro`, `tech`, `crime`, `career`, `culture`, `expr`, `mind`, `news`, `business`, `science`); (adj) or (adv) after a
word that is both with the same spelling, mostly German, where it stands alone (`twTag`, js/core/questions.js; the quizzes never offer
both, because options are of one kind); Garden plants need nothing per pack (Growing blooms is the only look). Still to do, needs
her OK: Verbs 4–8 in the Verbs game (`VB_PACKS`).

**More verbs** (her call, 31 Dec 2026): X07–X09 bring Verbs 4, 5 and 6 up to about 50 words, close to Verbs, 2 and 3, each with a
second concept, and P41 and P42 are Verbs 7 and 8. One AI chat does X07, X08 and X09 together, one PR per language; P41 and P42 get
a chat each. The lists are full: no 5 extra words. Life area `core`. Verbs 7 opens after Verbs 6 and Verbs 8 after Verbs 7 (PREQ).

**The B2 batch** (her call, 31 Dec 2026): P43–P50. One AI chat per language, all languages side by side, each chat doing the packs one after
another with one PR per pack, not Japanese. Nobody waits for the English pack: the lists below are the lists for every language, in that order, and
they are full: no 5 extra words. A word that is already in another pack of the language, or turns out the same as another word on the
lists, is left out and listed in the PR. Per word 4 for P43–P46, 3 for P47–P50. Sense: no for now; the questions come later. All five
languages merged on 1 Jan 2027, with School & learning (`school`) and Crime & mystery (`crime`), and their app work (PREQ, icons).

C1 and C2 have no packs yet. Ideas for later: past-tense verbs, idioms and fixed expressions.

## P01: Landscapes & outdoors (A2)

Pack id `outdoors`, icon for now `nature`. The land itself, beyond Nature & weather's basics (mountain, river, forest): the shapes of a landscape and a few outdoor verbs, so example sentences can be about walks, camping and views. Very picturable (🏔️ 🌋 🏜️ 🏞️).

landscape, view, hill, valley, coast, shore, desert, jungle, waterfall, cliff, volcano, glacier, meadow, field, stream, pond, harbour, bay, path, bridge, grass, sand, mud, top, slope, peak, dune, swamp, to hike, to climb, to camp, tent, compass, sunrise, sunset, horizon, national park, viewpoint.

## P02: Free time & hobbies (A2)

Pack id `hobby`, icon for now `gente`. What people do when they aren't working: hobbies, clubs and going out. Everyday conversation ("What do you do at the weekend?"). The basic verbs (to read, to sing, to dance, to cook) are already in Verbs; this pack has the hobbies and their places and things. Its verbs are P28, Verbs (Free time).

hobby, free time, concert, match, club, piano, drum kit, choir, band, gym, yoga, photography, collection, museum, theatre, festival, picnic, fan, party, score, crossword, karaoke.

## P03: Shopping & money (A2)

Pack id `money`, icon for now `ciudad`. Paying and shopping in general, the step after the Market's single shops: prices, paying, sizes, returns. Not a Market shop pack: no "sell".

price, discount, sale, receipt, change, cash, card, coin, note, wallet, purse, to cost, to try on, fitting room, size, queue, till, cashier, customer, shop assistant, shopping bag, to return, refund, offer, bargain, shopping centre, market stall, opening hours, to spend, to save money, budget, online shop, delivery, to order, in stock, sold out, to exchange, price tag.

## P04: Verbs (Daily routine) (A2)

Pack id `vroutine`, icon for now `verb`. A day from the alarm to falling asleep: getting ready, commuting, chores. The basic ones (to wake up, to get dressed, to brush your teeth) are in Verbs 2. Was "Daily routine" with nouns mixed in (20 Dec 2026): its nouns are X05 (time), its time phrases X04 (adv4); lunch is in the café pack and on time in Adverbs 3.

to shower, to shave, to put on make-up, to make the bed, to commute, to take the bus, to start work, to finish work, to pick up, to drop off, to do the dishes, to do the laundry, to iron, to vacuum, to take out the rubbish, to water the plants, to walk the dog, to set the table, to tidy up, to fall asleep, to be late, to get ready, to have a lie-in, to oversleep, to set an alarm.

## P05: Climate & environment (B1)

Pack id `enviro`, icon for now `nature`. The weather grown up: climate, extreme weather, energy and what people do about it. Neutral, everyday words (recycling, saving energy), not politics. Its verbs are X02 (Verbs (Society)), its adjectives X03 (adj4); to recycle is already in Verbs (Society), temperature in Body and degree in Nature.

climate, climate change, heatwave, drought, flood, wildfire, pollution, smog, waste, rubbish, plastic, recycling bin, solar power, wind power, energy, electricity, carbon, environment, nature reserve, species, storm warning, sea level, greenhouse, compost, air, soil, global warming, emissions, fossil fuels, landfill, power station, deforestation, wind turbine, solar panel, electric car, ozone layer, heat pump.

## P06: Technology & internet (B1)

Pack id `tech`, icon for now `work`. Phones, computers and the internet as people use them every day: accounts, messages, settings. Its verbs are P26, Verbs (Media & tech), its adjectives (online, offline) X03; tablet is left out (Body has "a tablet", the pill).

internet, website, password, username, email address, app, update, screen, charger, link, file, wifi, network, privacy, account, text message, video call, search engine, social media, post, headphones, smartphone, notification, laptop, browser, router, cable, screenshot, hashtag, follower, profile, virus, attachment, selfie, USB stick, setting, webcam, emoji, group chat, QR code.

## P07: Relationships (B1)

Pack id `relat`, icon for now `feel`. Love, friendship and getting on with people: dating, weddings, keeping in touch. Its verbs are P25, Verbs (Relationships); its adjectives (loyal, close, single) X06 (feel). Already elsewhere: relationship and friendship (abstract), husband and wife (gente).

partner, boyfriend, girlfriend, couple, wedding, jealousy, secret, promise, stranger, best friend, ex, engagement, anniversary, quarrel, crush, bride, groom, honeymoon, proposal, fiancé, first date, love letter, heartbreak, mother-in-law, blind date.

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

Pack id `career`, icon for now `work`. The working life around the job: applying, interviews, contracts, leave, promotion. Workplace (A2) has the office and its things, and already has application, CV, salary, pension, employer, department, overtime, parental leave and interview; abstract has goal. Its verbs are P27, Verbs (Work), its adjectives (part-time, full-time, unemployed) X03.

career, employee, manager, skill, qualification, training, remote work, achievement, job advert, reference, trial period, notice period, workload, bonus, internship, recruiter, pay rise, sick day, performance review, job title, strike, freelancer, business trip, team leader, vacancy, shift, wage, career break, mentor, workplace.

## P12: Money & housing (B2)

Pack id `housing`, icon for now `casa`. Renting, bills and personal money: landlords, deposits, loans, savings, banking. Home (A1) has the rooms; this has the paperwork.

rent, landlord, tenant, deposit, lease, mortgage, loan, bank account, savings, to borrow, to lend, to owe, debt, bill, electricity bill, income, expense, to afford, to invest, to move house, removal van, furnished, utilities, heating, repair, to share a flat, flatmate, estate agent, to sign, to pay back, salary slip, cash machine, transfer, balance, to withdraw, currency, fee, receipt of payment.

## P13: Culture & media (B2)

Pack id `culture`, icon for now `idea`. Art, books, film, music and news: the words for going to an exhibition or talking about a series. Its verbs (to broadcast, to publish, to record) are in P26, Verbs (Media & tech), popular in X03; culture is already in abstract.

art, artist, exhibition, gallery, painting, sculpture, performance, play, actor, audience, stage, novel, author, poem, poet, review, critic, headline, article, journalist, magazine, radio, channel, series, episode, documentary, film director, composer, orchestra, premiere, applause, bestseller, podcast, subtitles, plot, genre, sequel, trailer, character.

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

## P41: Verbs 7 (B2)

Pack id `verb7`, icon for now `verb`. Ideas and results: how people think something through, and what comes of it. Comes after Verbs 6 in order. The list is full: no extra words.

to analyse, to assess, to clarify, to summarise, to distinguish, to consider, to anticipate, to speculate, to perceive, to reflect, to acknowledge, to illustrate, to indicate, to symbolise, to demonstrate, to define, to contribute, to commit to, to compensate, to compromise, to cope with, to devote, to fulfil, to obtain, to maintain, to preserve, to restore, to restrict, to eliminate, to modify, to transform, to evolve, to trigger, to enable, to generate, to expose, to exploit, to impose, to coincide, to originate from.

## P42: Verbs 8 (B2)

Pack id `verb8`, icon for now `verb`. Sounds, light and small movements: what faces, bodies, animals and things do, very picturable. Comes after Verbs 7 in order. The list is full: no extra words. Where one word covers two of these in a language (to blink and to wink, to growl and to roar), keep one.

to stare, to glance, to blink, to wink, to frown, to yawn, to sigh, to snore, to giggle, to mumble, to hum, to hiccup, to cough, to tremble, to crawl, to sneak, to kneel, to stagger, to lean, to float, to sink, to spin, to sway, to bounce, to shine, to sparkle, to fade, to creak, to crackle, to buzz, to bark, to purr, to howl, to roar, to growl, to drip, to splash, to rattle, to overflow, to collapse.

## P43: Verbs 9 (B2)

Pack id `verb9`, icon for now `verb`, life area `core`. How people behave, and what they do when they think nobody notices. Comes after Verbs 8 in order. The list is full: no extra words.

to boast, to sulk, to procrastinate, to nag, to bluff, to back down, to get away with, to improvise, to grumble, to rush, to dread, to cling to, to figure out, to show off, to gloat, to eavesdrop, to snoop, to daydream, to overreact, to hold a grudge, to take sides, to make excuses, to cut corners, to speak up, to patronise, to flatter, to overdo it, to chicken out, to own up, to take revenge.

## P44: Adjectives 8 (B2)

Pack id `adj8`, icon for now `adj`, life area `core`. Sharper descriptions: the exact word for a person, a mood, a job or an idea. Comes after Adjectives 7 in order. The list is full: no extra words.

reluctant, tedious, petty, blunt, cunning, absurd, vivid, overwhelming, vulnerable, sceptical, ruthless, relentless, bleak, obscure, tempting, harsh, stunning, cheeky, eager, inconvenient, thoughtful, witty, smug, gullible, far-fetched, priceless, eerie, clueless, hilarious, notorious.

## P45: Everyday expressions (B2)

Pack id `expr`, icon for now `verb`, life area `core`. Fixed expressions with a verb that people really use every week. They rarely match word for word: use what people say in the language for the same situation, never a word-for-word copy, and leave one out when there is nothing natural. The meaning says what it means, not the literal words (a `nt` may give those). A verb pack (`t` `v`). The list is full: no extra words.

to lose track of time, to make a fuss, to take for granted, to jump the queue, to run errands, to change the subject, to keep an eye on, to get the point, to make up your mind, to take turns, to keep a straight face, to get on someone's nerves, to put your foot in it, to make ends meet, to break the ice, to give someone a hand, to keep your word, to waste your breath, to look on the bright side, to go out of your way, to be fed up, to be on the safe side, to keep your fingers crossed, to lose your temper, to kill time, to hit the nail on the head, to keep a secret, to make a good impression, to be in the way, to catch someone red-handed.

## P46: Adverbs 8 (B2)

Pack id `adv8`, icon for now `adv`, life area `core`. Attitude and manner: how somebody really feels about what they do, plus good fixed phrases. Comes after Adverbs 7 in order. The list is full: no extra words.

reluctantly, allegedly, thoroughly, inevitably, merely, seemingly, eagerly, half-heartedly, wholeheartedly, on the spot, out of the blue, on second thoughts, behind the scenes, under pressure, for no reason, at length, in the nick of time, at random, in good faith, against all odds, just in case, once and for all, in the meantime, on the off chance, off the top of my head, for a change, to make matters worse, as a last resort, in broad daylight, by word of mouth.

## P47: Mind & behaviour (B2)

Pack id `mind`, icon for now `idea`, life area `people`. What goes on in our heads and why we do what we do. Everyday words, not a psychology course. The list is full: no extra words.

instinct, willpower, coincidence, self-esteem, intuition, impulse, awareness, attention span, burnout, imagination, temptation, conscience, weakness, motivation, obsession, illusion, first impression, comfort zone, inner voice, white lie, mindset, reflex, subconscious, distraction, superstition, blind spot, déjà vu, phobia, midlife crisis, role model.

## P48: News & current affairs (B2)

Pack id `news`, icon for now `idea`, life area `work`. The words you need to follow the news. Neutral: no real people, parties, countries at war or opinions, and jokes only about the news itself (the length of a press conference, the front page on a quiet day). The list is full: no extra words.

scandal, crisis, poll, spokesperson, breaking news, press conference, treaty, opposition, ambassador, minister, coalition, fake news, correspondent, front page, columnist, editor, press, summit, ceasefire, state visit, press release, reform, referendum, live broadcast, veto, candidate, ballot box, turnout, corruption, resignation.

## P49: Business & economy (B2)

Pack id `business`, icon for now `work`, life area `work`. How companies and the economy work, as in the news or at a meeting. The office is in Workplace, jobs in Work & career, personal money in Money & banking. The list is full: no extra words.

competitor, profit, loss, supply, investor, bankruptcy, warranty, merger, shareholder, target group, turnover, inflation, stock exchange, share, import, export, manufacturer, supplier, warehouse, factory, consumer, franchise, patent, logo, slogan, advertising, growth, recession, deal, monopoly.

## P50: Science & discovery (B2)

Pack id `science`, icon for now `idea`, life area `nature`. Experiments, space and the small and large things around us: words from a good documentary, not a textbook. The list is full: no extra words.

experiment, gravity, research, invention, laboratory, orbit, discovery, hypothesis, gene, data, scientist, microscope, telescope, molecule, atom, bacteria, fossil, solar system, planet, galaxy, satellite, comet, astronaut, eclipse, black hole, chemical reaction, formula, sample, breakthrough, evolution.

## X01: Additions to Nature & weather (A2)

Not a new pack: append these at the end of the existing `nature` pack in every language (never reorder or remove
its words), each with `x` and `q`. Everyday weather talk that's missing.

it is cold, it is windy, degrees, forecast, frost, hail, drizzle, sunshine, heat, humid.

## P18–P24: the topic verb packs, Adjectives 4 and Adverbs 4 (20 Dec 2026)

Made by Claude in the chat (her OK, 20 Dec 2026), not with the New pack recipe: the verbs, adjectives and adverbs that
were in the topic packs moved into these (a `moves` list in each language file carries saved progress over), each
topped up to its size, and every word moved out of a topic pack was replaced by a noun. Icons: `vhealth`, `vmoney`,
`vtalk`, `vsoc`, `vtravel`, `adj4`, `adv4`. Adjectives 4 comes after Adjectives 3, Adverbs 4 after Adverbs 3 (PREQ);
the verb packs are picked like any other pack. Each language's packs hold that language's own strays, so the words
differ a little per language. The English starting lists:

- **P18 Verbs (Health)** `vhealth`: to recover, to heal, to examine, to breathe, to feel better, to faint, to sneeze, to feel dizzy, to hurt, to ache, to bleed, to be sick, to swallow, to itch, to scratch, to sweat, to shiver, to treat, to cure, to prescribe, to catch a cold, to injure, to limp, to choke, to swell.
- **P19 Verbs (Money)** `vmoney`: to cost, to try on, to return, to save money, to order, to exchange, to owe, to afford, to invest, to share a flat, to sign, to pay back, to withdraw, to earn, to waste, to rip off, to move house, to deliver, to split the bill, to shop around, to browse, to tip, to haggle, to check out, to cancel.
- **P20 Verbs (Discussion)** `vtalk`: to doubt, to disagree, to assume, to point out, to wonder, to be right, to be wrong, to object, to conclude, to exaggerate, to emphasise, to be against, to be in favour of, to contradict, to question, to mention, to criticise, to interrupt, to change your mind, to argue, to discuss, to insist, to complain, to suppose, to imply.
- **P21 Verbs (Society)** `vsoc`: to donate, to vote, to protest, to organise, to integrate, to register, to fill in, to recycle, to elect, to influence, to obey, to break the law, to belong, to campaign, to govern, to emigrate, to settle, to raise money, to take part, to join, to help out, to include, to welcome, to sign up, to share.
- **P22 Verbs (Travel & outdoors)** `vtravel`: to hike, to climb, to camp, to change trains, to land, to take off, to board, to check in, to pack, to unpack, to catch (a train), to get on, to get off, to ride, to cycle, to sail, to explore, to go sightseeing, to get lost, to cross, to set off, to leave, to reach, to turn back, to wander.
- **P23 Adjectives 4** `adj4`: unhealthy, swollen, sore, furnished, broke, false, public, private, local, equal, fair, anxious, confident, convenient, efficient, essential, flexible, guilty, harmful, impressive, independent, pleasant, practical, reliable, responsible, rude, strict, suitable, temporary, permanent.
- **P24 Adverbs 4** `adv4`: certainly, obviously, apparently, frequently, occasionally, constantly, rather, fairly, indeed, at last, in fact, no longer, straight away, nearby, overseas, on average, now and then, every other day, in general, in particular, by now, at the latest, for good, in a hurry, on the way.

## P25: Verbs (Relationships) (B1)

Pack id `vrelat`, icon for now `verb`. The verbs from P07. Already elsewhere: to forgive (Verbs 3), to lie and to miss (Verbs 2).

to fall in love, to date, to divorce, to break up, to get along, to make up, to apologise, to kiss, to care about, to keep in touch, to introduce, to fall out, to cheat, to flirt, to get engaged, to get married, to propose, to fancy, to meet up, to comfort, to tease, to get to know, to move in together, to admire, to rely on.

## P26: Verbs (Media & tech) (B1)

Pack id `vtech`, icon for now `verb`. The verbs from P06 and P13.

to download, to upload, to log in, to log out, to charge, to click, to type, to save, to delete, to search, to like a post, to install, to restart, to scroll, to broadcast, to publish, to record, to print, to copy, to paste, to reply, to swipe, to back up, to connect, to forward.

## P27: Verbs (Work) (B2)

Pack id `vwork`, icon for now `verb`. The verbs from P11. Already in Verbs 3: to succeed, to fail.

to apply, to hire, to fire, to resign, to retire, to negotiate, to manage, to lead, to delegate, to be promoted, to network, to employ, to quit, to take time off, to supervise, to cooperate, to present, to attend, to plan, to multitask, to prioritise, to be in charge, to work from home, to meet a deadline, to get a job.

## P28: Verbs (Free time) (A2)

Pack id `vfree`, icon for now `verb`. The verbs from P02; topped up to 25 on 31 Dec 2026 (to bake is in P32, to cycle is in Verbs (Travel & outdoors), to meet up in P25).

to knit, to fish, to garden, to skate, to ski, to surf, to dive, to row, to play an instrument, to practise, to hang out, to train, to
work out, to sew, to sketch, to collect, to stay in, to go out, to have a barbecue, to throw a party, to do a jigsaw, to binge-watch, to sing
along, to do yoga, to have fun.

## P29: Verbs 4 (A2)

Pack id `verb4`, icon for now `verb`. Hands and movement: what people do with their body and with things. Comes after Verbs 3 in order.

to pull, to push, to throw, to hold, to lift, to turn, to fall, to hit, to kick, to touch, to break, to fix, to cut, to fold, to build, to shake, to press, to knock, to follow, to steal, to count, to whisper, to shout, to hang, to squeeze.

## P30: Verbs 5 (B1)

Pack id `verb5`, icon for now `verb`. Change and thinking: things that happen, grow and turn out, and what goes on in the head. Comes after Verbs 4 in order.

to happen, to change, to grow, to increase, to decrease, to last, to seem, to depend on, to contain, to replace, to repeat, to create, to check, to solve, to mean, to translate, to spell, to imagine, to dream, to receive, to get used to, to look forward to, to turn out, to run out of, to calm down.

## P31: Verbs 6 (B2)

Pack id `verb6`, icon for now `verb`. Precise verbs, the ones that say exactly what somebody did. Comes after Verbs 5 in order.

to ignore, to pretend, to blame, to betray, to confirm, to distract, to estimate, to inherit, to inspire, to justify, to neglect, to overcome, to predict, to reject, to reveal, to struggle, to threaten, to tolerate, to underestimate, to warn, to postpone, to investigate, to observe, to accuse, to interpret.

## P32: Verbs (Kitchen) (A2)

Pack id `vcook`, icon for now `verb`. Life area `food`, which has no verb pack yet: cooking and eating. To cook is already in Verbs, to taste in Verbs 2; to melt is X08.

to boil, to fry, to chop, to stir, to peel, to grate, to slice, to roast, to grill, to simmer, to season, to whisk, to knead, to drain, to serve, to spread, to freeze, to heat up, to bake, to burn, to rinse, to weigh, to sprinkle, to chew, to sip.

## P33: Adjectives 5 (A2)

Pack id `adj5`, icon for now `adj`. Looks and materials: what things are made of and what they look, feel and taste like. Comes after Adjectives 4 in order.

wooden, woollen, curved, flat, hollow, transparent, plain, patterned, colourful, pale, bright, old-fashioned, worn-out, second-hand, homemade, frozen, fried, greasy, creamy, fizzy, stale, smelly, silent, fluffy, wrinkled.

## P34: Adjectives 6 (B1)

Pack id `adj6`, icon for now `adj`. Reactions and situations: how something makes you feel, and what kind of situation it is. Comes after Adjectives 5 in order.

annoying, amazing, ridiculous, embarrassing, exciting, tiring, confusing, disappointing, unfair, unexpected, sudden, urgent, serious, special, typical, unique, successful, pointless, useless, worth it, impossible, unlikely, forbidden, suspicious, mysterious.

## P35: Adjectives 7 (B2)

Pack id `adj7`, icon for now `adj`. Precise words for judging and describing. Comes after Adjectives 6 in order.

accurate, ambiguous, consistent, crucial, current, previous, former, decent, deliberate, demanding, durable, excessive, inevitable, intense, limited, mutual, relevant, remarkable, severe, significant, sufficient, superficial, thorough, vague, unbearable.

## P36: Adverbs 5 (A2)

Pack id `adv5`, icon for now `adv`. How something is done: ordinary adverbs of manner and the best fixed phrases. In German many are spelled like the adjective: that is fine, see the recipe. Comes after Adverbs 4 in order.

well, badly, patiently, politely, gently, calmly, secretly, nervously, proudly, angrily, happily, safely, by hand, in person, in silence, side by side, one by one, step by step, back and forth, word for word, in vain, barefoot, on tiptoe, face to face, inside out, non-stop.

## P37: Adverbs 6 (B1)

Pack id `adv6`, icon for now `adv`. When, how long and how often. Comes after Adverbs 5 in order.

all night, most of the time, last week, next week, all day, every year, overnight, for ages, since then, just now, previously, the other day, one day, in the end, at the same time, at the last minute, around the clock, day after day, in the long run, for the time being, as soon as possible, from now on, at any time, in no time, for the first time.

## P38: Adverbs 7 (B2)

Pack id `adv7`, icon for now `adv`. Viewpoint and degree: how sure, how much, and seen from where. The sentence connectors stay in Linking words. Comes after Adverbs 6 in order.

basically, technically, in theory, in practice, strictly speaking, admittedly, supposedly, presumably, undoubtedly, ideally, strangely enough, roughly, barely, entirely, partly, considerably, increasingly, relatively, above all, after all, to some extent, if possible, by no means, as far as I know, on the whole.

## P39: Emotions (B1)

Pack id `emotion`, icon for now `feel`. Life area `people`. The nouns for what people feel, and what it looks like. Feelings & character has the adjectives; happiness, hope, fear, grief and anxiety are in Abstract words, jealousy in P07.

joy, anger, sadness, envy, shame, guilt, pride, relief, disappointment, loneliness, boredom, curiosity, disgust, gratitude, sympathy, longing, homesickness, panic, a mood, a tear, laughter, a sigh, affection, passion, enthusiasm.

## P40: Personality (B1)

Pack id `person`, icon for now `feel`. Life area `people`. Adjectives (`t` `a`) for what somebody is like, beyond Feelings & character (stubborn, honest, generous… are there; loyal is X06). **The first one to make** (31 Dec 2026): it suits the voices, and she reads it before the next pack starts.

ambitious, arrogant, cheerful, childish, clumsy, creative, down-to-earth, easy-going, eccentric, forgetful, greedy, impatient, impulsive, moody, naive, nosy, optimistic, pessimistic, organised, reserved, sarcastic, spontaneous, stingy, superstitious, vain, bossy.

## X02: Additions to Verbs (Society) (B1)

Append to `vsoc` in every language: the verbs from P05.

to reduce, to save energy, to become extinct. (To protect and to melt are in X08, Verbs 5.)

## X03: Additions to Adjectives 4 (B1)

Append to `adj4` in every language: the adjectives from P05, P06, P11 and P13.

renewable, humid, organic, sustainable, online, offline, part-time, full-time, unemployed, popular.

## X04: Additions to Adverbs 4 (A2)

Append to `adv4` in every language: the time phrases from P04.

in the morning, in the evening, at night, once a week, twice a day.

## X05: Additions to Time & calendar (A2)

Append to `time` in every language: the nouns from P04.

alarm, rush hour, nap, routine, chore, weekday.

## X06: Additions to Feelings & character (B1)

Append to `feel` in every language: the adjectives from P07.

loyal, close, single.

## X07: Additions to Verbs 4 (A2)

Append to `verb4` in every language but Japanese. Hands and movement goes on, plus a second concept: small accidents.

to bring, to fill, to empty, to wrap, to measure, to dig, to bite, to lick, to blow, to drag, to roll, to spill, to wipe, to point, to nod, to bend over, to chase, to trip, to bump into, to glue.

## X08: Additions to Verbs 5 (B1)

Append to `verb5` in every language but Japanese. Change and thinking goes on, plus a second concept: promises, and keeping things going.

to exist, to consist of, to cause, to prevent, to protect, to keep, to finish, to promise, to remind, to recommend, to surprise, to disturb, to separate, to combine, to match, to explode, to melt, to remain, to react, to interest.

## X09: Additions to Verbs 6 (B2)

Append to `verb6` in every language but Japanese. Precise verbs go on, with a second concept: danger and defence. Leave out a word that is the same as an easier one in the language (to seek and to look for).

to attack, to defend, to escape, to insult, to provoke, to punish, to reward, to resist, to surrender, to sacrifice, to tempt, to pursue, to capture, to interfere, to conceal, to reassure, to respect, to swear, to obstruct, to seek.
