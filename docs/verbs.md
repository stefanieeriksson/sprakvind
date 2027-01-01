# Verbs

One verb at a time, to sort out who goes with which form (Test mode; tablets and laptops; every language, English and French with Mix only). Stefanie's
design, 17 Dec 2026. Code: `js/games/verbs.js`, `css/37-verbs.css`. Switch it on: Settings → Test mode, then Games in the header.

Why: the first Spanish DNA groups (*ser*, *estar*, having) bring 17 look-alikes that are hard to keep apart one by one.

## The rules

- Four verbs on the start page, and you pick one: *estoy, estaba, soy, tengo*; *bin, war, habe, mache*. No word packs needed.
- The English sentence stands on top. Three columns: who, the verb, the rest. All persons and all forms are there from the
  start, so *está* is there once for each person that shares it. Click one in each column, in any order; the third one checks.
- Right: the words leave the columns, and the sentence goes to its person's fixed spot in the safe place. At the end the whole verb
  stands there. Wrong: the right words are shown, they stay, and the question goes to the back. No holding cell, no refill.
- Player texts say "correct", not "right" (her word). A gives the answer away; that's fine, it counts all the same (her call).
- The arrows ‹ › (keys ← →) go to another sentence, without a sound (her call). A selected word is read aloud, and the whole sentence after the third one; Q repeats whatever was heard last, A reads the sentence of the question that is up.
- The third column is called "?" until it has a good name.
- "More options" on the start page: Gameplay (who is in, for Mix) and Display; under the game only the display, as "Adjust display". Display:
  the theme, the colours (a swatch with a picker, and the hex code to type; `js/games/verbs-picker.js`) and the lit endings. Kept on the
  device. Gone on 1 Jan 2027 (her call): the other shapes, moving the persons' shapes around, and the safe place on the left. The safe
  place's rows stand level with the rows of the who column. The start bar is as plain as Word Hunt's: three pieces, one line, the button.
- No word is cut off (`vbFit`): the columns share the width by what is in them, a word that still doesn't fit gets smaller letters, and a
  phrase two lines before its letters get smaller than 13 px.
- The start bar stands at the bottom of the window all the way, like the Arcade's, also while you scroll through a long Library; the
  picture and the packs stay in view over it (`vbHold`).
- A star left of a person's spot: that sentence was right on the first try. The number of them stands in the safe place.
- The whole set of persons, formal ones and *ihr* / *vosotros* included ("You (formal) are tired"): a verb with a hole in it looks
  finished when it isn't.
- Word progress: only the verb, only forms with a card in the DNA packs. Up one box for right on the first try while 4 or more
  sentences are left; down one for a wrong verb on the first try; each form once a round. The word file may have forms the
  DNA packs don't. No chips for now.

## Themes, to try out (17 Dec 2026)

Buttons on the start page and under a round: Original, Time travel, Fantasy, Heist, Heist 2, Mosaic, Plain (Haunted house and Undercover alien were
taken out on 1 Jan 2027, her call; the haunted house lives on in Word Hunt). They are there to find
out what works, not a choice that has to stay. Same game in all of them: only the pictures, letters, colours and a few names change
(`VB_THEMES` in `js/games/verbs-art.js`, boxes in `css/38-verbs-themes.css`). The verbs are places in a drawn picture; a round has the
theme's room behind it. Places with a padlock or boards are only drawn: nothing unlocks yet. Colours picked in "Adjust display" are
kept for each theme.

### Heist and Mosaic: Mix only (1 Jan 2027, to try out)

Her idea: work only in Mix, without the four fixed verbs. In these two themes the start page has no verbs to pick: the places in the
picture are the sizes of a set (4, 7, 12); Who is in is under More options. Same rules and same boards as Mix.

- **Heist** (`js/games/verbs-heist.js`, `css/45-verbs-heist.css`): the city before dawn, cut open; a jeweller, a museum and a bank
  with 4, 7 and 12 vaults under them. A verb is a vault: the safe place is its door, a correct sentence is a bolt and turns the
  wheel, and the whole verb opens the door (a diamond, a vase or gold, by the place).
- **Heist 2** (`js/games/verbs-heist2.js`, `css/47-verbs-heist2.css`; the same start page and looks, her ask for a second go): every vault
  hides something else (twelve things, `HS2_LOOT`), behind a shutter for each person. A correct sentence is a key that opens its person's
  shutter; the whole verb opens the door and you go in to see what it is (on by itself after 4 s, or a click). A mistake lights the
  lasers once. The set's vaults stand on top instead of a bar; the end screen shows the haul.
- **Mosaic** (`js/games/verbs-mosaic.js`, `css/46-verbs-mosaic.css`): one wall of small stones with three round pictures. A verb is a
  broken picture over the safe place: a correct sentence brings a piece back, and the whole verb shows the whole picture, large, and
  again on the end screen. Twelve pictures, so none comes twice in a set. The stones are laid by the game (`moLay`).

### Plain: another layout, no world (1 Jan 2027, to try out)

`js/games/verbs-plain.js`, `css/48-verbs-plain.css`. Made after a third Heist she didn't like ("all of the gameplay at the bottom was lame";
smaller letters were a step up, dark maybe). First the layout, then a world for it. Same rules, Original's start page and colours.

- The question and its three places run across the middle, from edge to edge; the loose pieces stand over and under, each group by its
  own place, two beside each other (one on a tablet held upright).
- No safe place: a correct sentence snaps together and is gone (her choice; the pieces needn't stay intact after a match), and the pieces
  further out move a step in. The board closes around the middle.
- When the verb is done all its sentences come up as plain text, the endings marked and under each other, until Go on. The last verb's
  are on the end screen, which is text too.
- On top only which verb it is and how many sentences are done.

## The words: `languages/<code>/verbs.json`

- `given` (Swedish): the verb is the same for every person, so it already stands in the middle and only who and the last word are
  picked. One adjective comes twice a round, for one person and for several (*trött, trötta*). No word progress (her call).
- `persons`: `w`, `en`, `k` (the English form: 0 I, 1 you / we / they, 2 he / she), `g` (m, f, p = several, `*` = m or f at random).
- A person's `s` is its shape in Fun: every person its own, and the same one for the same person in every language (*yo, ich, jag,
  わたしは* = wave). The setup in the files is hers (17 Dec 2026).
- `verbLast` (Japanese): the given verb stands last. `(わたしは)` in brackets = people leave it out; the sentence is read without it.
- `verbs`: four, each with its `forms` in the order of the persons, `say` (the English around it, `VB_EN` in verbs.js) and
  `rest` (its list).
- `rest`: `[word, English]`; the word can be `[m, f, plural]`; a third item names another English
  verb from `VB_EN` ("be": *tengo hambre* = I am hungry; "take": *ich mache Pause* = I take a break).
  Every entry must fit every person of every verb that uses the list, and no two may have the same English.
- A new language: add the file and put its code in `VB_LANGS`. A file without the four verbs (`verbs` empty: English and French) plays Mix only,
  in the themes that can (`vbFour`, `vbPlays`). The English pack is played from Swedish: `en` is Swedish there, and the texts are in strings-sv.js.

## Growing the content (plan, her OK, 18 Dec 2026)

Today each verb has one hand-written `rest` list, so rounds repeat. The plan: the third word is **built from the word packs**,
by meaning, so it changes every round and grows with every pack, and adding a verb costs one line of data. Present tense only
(this game isn't built for the past; no German *hat gemacht*). The data comes first (recipes "Verbs data: …" in
`docs/gemini-tasks.md`); the game code comes later. Third words come mostly from unlocked packs, a few locked ones when
needed against repetition (her call).

**Where the data goes** (all Verbs data on a word sits in one field, `vb`, so it never clashes with other fields):

1. **Noun packs** (`cafe`, `ciudad`, `ropa` …): `vb.t` = the meaning tags (below); `vb.mass: 1` = used without an article
   (*bebo té*, *ich trinke Tee*, *jag dricker te*). Places also get the phrases no rule makes: `vb.go` ("to"), `vb.at`
   ("be at"), and in Japanese `vb.in` (where something is done, で). Each phrase is `[the phrase, its English]`.
   ```json
   { "w": "el mercado", "en": "market", "g": "m", …, "vb": { "t": ["place"], "go": ["al mercado", "to the market"], "at": ["en el mercado", "at the market"] } }
   { "w": "der Tee", "en": "tea", "g": "m", …, "vb": { "t": ["drink"], "mass": 1 } }
   ```
   Articles come from `g` by rule (*un/una*, *einen/eine/ein*, *en/ett*); English *a/an* by rule.
   Added after the first English PR (18 Dec 2026, "Verbs data: nouns, part 2"):
   - `vb.my: 1` on family words: the game says *my mum, mi madre, meine Mutter, min mamma, ma mère* (the possessive by rule
     from `g`, and in German from the verb's case). Japanese family words (はは, あに) already mean "my": no `my` there.
   - `vb.play`: `[phrase, English]` on a sport or game, the way it goes after *play*: *["al fútbol", "football"]*,
     *["Fußball", "football"]*, *["au football", "football"]*, *["fotboll", "football"]*, *["サッカーを", "football"]*,
     *["football", "fotboll"]* (en).
   - `vb.inst`: `[phrase, English]` on a musical instrument: *["la guitarra", "the guitar"]* (Spanish says *tocar*, French
     *jouer de*: *["de la guitare", "the guitar"]*; German *["Gitarre", "the guitar"]*; Swedish *["gitarr", "the guitar"]*).
   - `mass` only when the bare noun works after *I eat / drink / buy* ("a loaf of bread" is not mass).
   - For the game code later, not data: Spanish *a* before a person (*llamo **a** mi madre*, *veo **al** médico*), and
     *the* with a vehicle after *take* (*tomo **el** autobús*, *take **the** bus*). In French, a `mass` word takes *du / de la / de l' / des*
     (*je bois **du** café*), not a bare noun; and *je* becomes *j'* before a vowel (*j'achète*).
2. **Adjective packs** (`adj`, `adj2`, `feel`): `vb.t` = `state` (how a person is now: *estar*), `trait` (how a person is:
   *ser*), both, or none (colours, shapes: they don't describe a person). `vb.en2` = the English when it changes with the tag
   (*listo*: trait "clever", state "ready" → `"en2": {"state": "ready"}`). `vb.fm` = the forms, Spanish and French
   `[m, f, m plural, f plural]`, Swedish `[en, ett, plural]` (*stor, stort, stora*). German and English need none.
3. **Verb packs** (`verb`, `verb2`, `verb3`): `vb.t: ["act"]` on a verb that can follow *can* for every person (*puedo nadar,
   ich kann schwimmen, jag kan simma*). The English is the meaning without "to".
4. **`verbs.json`**: the verbs the game plays. The four of today stay as they are; new ones go in a new list, `more`, which
   today's game doesn't read yet:
   ```json
   { "of": "comer", "en": ["eat", "eats"], "forms": ["como", "comes", "come", "come", "come", "comemos", "coméis", "comen", "comen"],
     "parts": ["com|o", "com|es", "com|e", "com|e", "com|e", "com|emos", "com|éis", "com|en", "com|en"], "takes": ["food"] }
   ```
   - `forms`: present tense, in the order of the file's `persons`. Swedish and Japanese (`given`): one form, `["äter"]`, `["たべます"]`.
   - `parts`: the same forms with `|` between the stem and the ending, so the game can show the ending (her idea): a stem change
     shows as another stem (*pued|o … pod|emos*, *fähr|st*); a fully irregular form has no `|` (*voy*, *bin*). Japanese: たべ|ます.
     Swedish: none.
   - `takes`: what the third word can be: meaning tags (food, drink …), `go` / `at` / `in` (a place's phrase), `act` (a verb
     after it), `state` / `trait` (an adjective in the person's form).
   - German `case: "dat"` for a verb with a dative object (*helfen*: *einem/einer*). Japanese `p`: the particle before the
     third word (を, に, で).
   - Leave out what doesn't fit *who + verb + third word*: reflexive verbs (*levantarse*, *sich waschen*), German separable
     verbs (*anrufen*), *gustar*-type verbs.

**The meaning tags** (a fixed list; nothing else is allowed):

| Tag | For | Example verbs |
|---|---|---|
| `food` | something you eat | eat, buy, cook |
| `drink` | something you drink | drink, buy |
| `thing` | an object you can have, carry, buy, need | have, buy, need, take, find |
| `wear` | clothes, shoes, jewellery | wear, buy |
| `read` | something you read | read, write, buy |
| `play` | a sport or game (needs `vb.play`) | play |
| `inst` | a musical instrument (needs `vb.inst`) | play (*tocar*, *jouer de*) |
| `open` | something you open and close | open, close |
| `animal` | an animal | have, see |
| `person` | a person, a family member, a job | call, visit, help, see |
| `vehicle` | something you travel in | take, drive, buy |
| `place` | a place you go to or are at (needs `go` and `at`) | go, come, be, live, work |
| `time` | a time word (*hoy*, *morgen*) | sleep, work, come |
| `act` | (verb packs) a verb that can follow *can* | can, want, must |
| `state`, `trait` | (adjective packs) see above | be (*estar*, *ser*) |

Every tagged word must make sense with every verb that takes its tag, for every person ("I eat a chair" is what the tags
prevent). Tags are about meaning, so English is tagged first and the other languages follow it by meaning.

**Per language:** Spanish and English: as above. German: `case` for dative verbs; places need their phrases (*zum Arzt /
beim Arzt*). Swedish: the verb is given; the last word teaches *en/ett* and adjective endings. Japanese: the verb is given and
last; the third word is a noun plus the verb's particle; places have `go` (に), `at` (に) and `in` (で). French (not in the
game yet): like Spanish, plus *j'* before a vowel in the Who piece.

## Content per verb pack (her OK, 1 Jan 2027; trial: Spanish Verbs 2)

So that any verb pack can be played in Mix, with three kinds of third word: **pack words** by meaning tag (`takes`, as above), **general
endings** that many verbs share (times, how often, how, where, with whom), and the verb's **own endings**. Mix reads it since
1 Jan 2027 (`vbOfPack` and `vbMixRows` in games/verbs-mix.js). Written by the recipe "Verb endings" in `docs/gemini-tasks.md`.

- `languages/<code>/verbs/general.json` (`sprakvind-verbs-general/1`): `ends`: {`when`, `often`, `how`, `where`, `with`: [[ending, translation] …]}.
  An ending that is a word in an adverb or time pack is written exactly as there, so the game can find its card.
- `languages/<code>/verbs/<pack>.json` (`sprakvind-verbs-pack/1`): `verbs`: one per word of the pack:
  ```json
  {"i": 11, "of": "tomar", "en": ["have", "has"], "forms": ["tomo", …], "parts": ["tom|o", …], "takes": ["drink"],
   "own": [["algo caliente", "something hot"], ["el autobús", "the bus", ["take", "takes"]], …]}
  ```
  `i` = the word's place in the pack, `of` = the word. `forms` holds all that changes with the person (*me ducho*); `parts` may have a second
  `|` after the ending (*me cepill|o| los dientes*); `tail` = a German separable part, last in the sentence; a third item in an
  own ending = another English verb for it; `{my}` and `{self}` in a translation = the word for the person (my, your, his …). `skip` = verbs
  that don't fit, and why.
- **Every ending is short: 1 to 3 words, at most 16 characters** (German 18): it is one piece on one line (her OK, 1 Jan 2027).

**In the game (built 1 Jan 2027; `tail` and the Swedish reflexives not played yet, no files have them in the game so far):** pick verb packs like in the other games; read these files for the picked packs; mix the three kinds of
ending in a round; fill `{my}` / `{self}`; `tail`; reflexive forms in Swedish, one per person. Whoever redesigns Verbs: this format stays.

## DNA's Action, the past and polite forms (her OK, 1 Jan 2027)

Action's present forms (*soy, tengo, quiero*) are played with the verb packs' files. Its other half (*era, tenía, quería, podría*) has a file of its own,
`languages/<code>/verbs/dact.json` (`sprakvind-verbs-dna/1`): one board per form, every person, ten short endings, about half of them with DNA's small
words. Written by the recipe "Verb endings: DNA Action" in `docs/gemini-tasks.md`; all five languages have it (1 Jan 2027; not ja).
The game plays them when Action, or one of its groups, is (1 Jan 2027, `vbOfDna`): a word with a board of its own gets that one, the others the verb
behind them. German perfect forms have the participle in `tail`, and count for the word with it (*hat gemacht*).
Like a verb pack's file, with these differences:
- `i`: a list, the places in `dact` of the words on this board (*fue* and *fui*); `of`: the first of them; `verb`: the infinitive.
- `en`, and the third item of an ending: one form for everybody, two (base, he / she) or three by the person's `k` (I, you / we / they, he / she:
  *was, were, was*).

## Mix, the fifth card (her design, 18 Dec 2026)

On the start page in the Original theme, beside the four verbs (which stay as they are). A set of **4, 7 or 12 verbs** (4 at
first), at random from your verb packs (see below). Each verb is
played on **the same board as a verb's round**: every person in order, every sentence about that verb, each with its own third
word built from the word packs' `vb` data (mostly from open packs, now and then a locked one). When a verb is done, the
progress on top ticks ("Verb 2 of 4", % correct so far, a bar) and the next verb comes. **More options**, Gameplay: Who is in: All (default), Singular, Plural, Up to we; always in their order. The end lists every verb with its
sentences. Code: `js/games/verbs-mix.js` (also the rules for the article, "my", the personal *a*, German case and weak nouns,
Japanese particles).
*Be* with an adjective (*estoy cansada*, *jag är trött*) takes the person's form from the adjective's `fm` (I, you, we: either
gender at random, as in a verb's round). A verb with no third word at all is never picked: no empty boards (her rule).

**Which verbs** (her design, 1 Jan 2027): one or more verb packs picked in the Library, the same pick as in the other games. Nothing
picked = every open verb pack that has content in the language; locked packs never. Other packs in the pick (Café, Adjectives) are
skipped here; a pick without any verb pack, or only ones without content, plays everything, and a line says so. The start page shows
the packs as pills (× takes one out, also when everything plays: then the others become the pick; "Use everything"). The endings can still come from any pack. A pack's verbs come from
`languages/<code>/verbs/<pack>.json`; without that file from `more` in verbs.json, and a pack with fewer than 4 verbs isn't listed.
Half of the endings are the verb's own, the rest general ones and pack words. DNA's Action
counts too, whole or by group (her wish): the verbs behind its present-tense words in the open groups (*soy, es* → *ser*), so a new
player can start with *ser, estar, tener*. With fewer verbs than the set, they come again.

**The ending lit**, on every card: a verb's form is shown with its ending in a small pill in the colour of who (*com**o***), from `parts`;
Adjust display → Endings can turn it off (on by default). The four verbs show it once their `parts` are in the file.

## Later, maybe

Several verbs mixed, so that the third word decides between *ser* and *estar*; more verbs; chips.
