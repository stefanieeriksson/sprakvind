# Delivery: the plan, the first draft and the ideas backlog

A driving game, a sister of the Market: you work as a driver, hear an order in the language you are learning, and tap
the answer on a map. Brainstormed with the owner on 13 Dec 2026. Name: **Delivery** (for now).

## Decisions so far

- **Jobs × maps.** Each job can be played on every map (5 maps × 6 jobs = 30 set-ups in the end).
- **Progression goes through jobs first.** In the first job the maps open one by one; later jobs have every map open,
  since the player already knows them. Order of the jobs, easiest first: Food delivery → Package courier → Taxi →
  School bus → Ambulance.
- **Shifts like the Market and Trains:** 4, 7, 12 and maybe 20 orders. A perfect shift of each size on a map opens
  the next map. "Unlock all maps" and "Unlock all jobs" (Settings → Delivery, also on the start screen;
  one setting for every language) let a player play anything; while one is on, shifts don't count toward unlocking
  (her choice, 13 Dec 2026, as in Trains).
- **A timer**, as in the Market. It doesn't need to be fast.
- **Maps are their own places** (not the Market's town), and should look like real maps.
- **One fixed town per map** (13 Dec 2026, her choice): every building stays what it is in every job; each job uses
  only the buildings it needs (Food: restaurants + houses; Courier: shops + houses; Taxi: anything; Ambulance: houses,
  park, beach → hospital; School bus: bus stops + schools), and the rest are scenery or places people mention. Each new
  job adds its buildings to every map (some houses become shops, a school, a hospital, bus stops).
- **Orders are generated** from frames per language (like games/market-orders.js). Gemini can add hand-written orders
  later if the concept works.
- **The car drives itself** along the roads; the player's job is the language.
- **Phones:** a small fixed map to start with; see how it feels.
- **Test mode only** for the first draft, with its own tab. **Three looks** (drawing only), picked before the shift
  under Advanced options: Illustrated town, Paper map, Satnav. (Toy town was tried and dropped.)

## What is built (Test mode)

- Five jobs on five maps, opened in this order in the first job: The village, The town by the sea, The countryside
  (fields, a winding road), The old town (a square with a fountain and a ring road), By the lake (roads round a lake).
  Each has 4–5 restaurants, 3–4 shops, 3 schools, 2 bus stops, a hospital, the garage and houses with numbers.
  - **Food delivery:** a restaurant named by its cuisine (the map shows flags) → 1–2 dishes (1–3 of each) → an address.
  - **Package courier:** a shop named in the order (its sign shows one of the Market's drawings for that shop; the
    chemist's a green cross) → 1–2 things → an address.
- **Taxi** and **Ambulance:** see "The jobs" below. Jobs open in order: Food → Courier → Taxi → School bus →
  Ambulance. Each
  map has a hospital (the ambulance's destination; not tapped).
- Spanish only. Address = street + house number in words (1–30). Slots: pick-up, the things (the place's 4 open
  below), Deliver to; then Drive. The result lists each slot ✓ / ✗ with the right answer and the English.
- Progress per job and map: in Food the maps open one by one (a perfect shift of 4, 7, 12 and 20 on a map opens the
  next); Food done on every map opens the courier, with every map open. "Unlock all maps" / "Unlock all jobs" (nothing counts while on).
- Words that count: the dishes and goods, the numbers, `la calle`, `la farmacia`.
- Keys: Q hears the order again, Enter drives, then the next order. The result card shows each part as the Market's
  chips. Colour lab: a Delivery group (dv-* slots) for the panel and start screen; the map drawings keep their own colours.
- Tests: `python3 tests/smoke.py --only delivery` (about a minute). Swedish interface text in strings-sv.js ("Föraren").
- Phones: the order card comes first; the map is wider than the screen and scrolls sideways in its box.
- Code: games/delivery.js (the engine; jobs list DV_JOBS), games/delivery-goods.js (Food, Courier), -taxi.js, -bus.js,
  -amb.js (each job's hooks: order, cur, tap, upd, stops, check), games/delivery-maps.js (maps), the language part in each language file (below), games/delivery-art.js (the
  looks), css/30-delivery.css. Saved: S.dlv (per language: done['job:map'], open, openJ), the look in
  S.hide.dlv.look, the job in S.setup.dlv.j.

## The language part (`delivery` in language.json)

Each language's Delivery material is in its `languages/<code>/language.json`, under `"delivery"`
(`languages/es/language.json` is the complete example). A language without it has no Delivery orders yet. A
language only offers the maps whose every street has a name in `streets`, and the jobs whose part it has (`frames`,
`cframes` + `goods`, `taxi`, `bus`, `amb`); the rest show as "later".

| Key | What |
|---|---|
| `streets` | A street name for every road id on the maps: `mayor`, `sol`, `luna`, `rio` (The village); `real`, `est`, `nueva`, `mar`, `larga` (The town by the sea); `campo`, `iglesia`, `fuente`, `molino` (The countryside); `castillo`, `rosas`, `torre`, `cate`, `olivo`, `muralla`, `jardin` (The old town); `lago`, `norte`, `oeste`, `este`, `sur`, `pinos` (By the lake). The Spanish names say what each is about (es `de la Catedral`, `de los Pinos`) |
| `street` | How a street is written on its sign and in orders, `{n}` = the name: es `"calle {n}"`; a language whose street names already hold the word for street (sv `Storgatan`, de `Hauptstraße`) uses `"{n}"` |
| `restName` | A restaurant's name in the answers, `{c}` = the cuisine's first form: es `"restaurante {c}"` |
| `num` | How many of a thing: `["", "<one>", "<two>", "<three>"]` (2 and 3 as in the Numbers pack) |
| `cu` | The cuisines `it`, `mx`, `cn`, `es`, `us`: `[form, English]`, or `[{"<form name>": form, …}, English]` when frames need different forms (German cases) |
| `menu` | Per cuisine, 4 dishes: `{"w", "s", "p", "es", "ep"}`: `w` the word exactly as in a pack (it counts and gives the picture), `s` one as ordered ("una pizza"), `p` more than one without the number ("pizzas"; `null` = only one at a time), `es` / `ep` the English |
| `shops` | The shops `fruta`, `ropa`, `toys`, `ciudad`, `farmacia`: like `cu` |
| `goods` | Per shop, 4 things, like `menu` |
| `frames` | Food orders: `[text, English]`. In the text: `{I}` the food, `{C}` the cuisine (or `{C:<form name>}`), `{S}` the street, `{N}` the house number in words. In the English: `{i}`, `{c}`, `{s}`, `{n}` (digits) |
| `cframes` | Courier orders, like `frames` (`{C}` = the shop); a third item `"many"` = only when more than one thing comes (es "llévalo todo") |
| `and` | The word between the last two things: es `" y "` |
| `words` | Words said in every order that should count (exact `w` from a pack): es `["la calle"]` |
| `bus` | The school bus's part: `schools` (`colegio`, `musica`, `piscina`: like `shops`), `stop` (a bus stop, `{S}` its street: es `"la parada de la {S}"`), `go` (one line per child: `{k}` the child, definite: es `"{k} va {to}."`), `frames` (`{P}` at the stop, `{L}` the lines; the English `{p}` `{l}`), `words`, `gloss` (`go` with `{k}` `{to}`, `stop` with `{s}`, `school` with `{x}`). Children and places use `taxi` (`people[...].w` is the definite form) |
| `amb` | The ambulance's part: `parts` (`head`, `neck`, `shoulder`, `arm`, `hand`, `belly`, `leg`, `knee`, `foot`: as said, with article: es `"la cabeza"`), `frames` (`{P}` the place where they are, `{T}` the place to come to, `{W}` the patient, `{B}` the part; the English `{p}` `{t}` `{w}` `{b}` `{his}` `{he}`), `gloss` (`parts`, `his` and `he` as `[male, female]`). People and places come from `taxi` |
| `gloss` | Only where the translation side isn't English (the English pack's is Swedish): `num` (`["", "<one>", "<two>", "<three>"]`) and `and`. The taxi, bus and ambulance parts can have their own `gloss` too (below); without one the game writes English |
| `taxi` | The taxi's part: `people` (`man`, `woman`, `boy`, `girl`: `w` the word, `s` as said, `g` its gender), `wear` (`glasses`, `beard`, `moustache`, `coat`, `tshirt`, `hat`, `cap`, `scarf`, `dress`: `w`, `s` with `{c}` for the colour, `g` the gender the colour agrees with), `cols` (`red`, `blue`, `green`, `yellow`: `w` the word as in the Colours pack, plus a form per gender), `rest` (a restaurant as a place, `{c}` the cuisine), `addr` (an address, `{S}` `{N}`), `at` / `to` (`{x}` a place: es `"en {x}"`, `"a {x}"`), `fix` (pairs to replace after: es `["a el ", "al "]`), `n` (one passenger / two: `be`, `go`, `me`, `who` with `{a}` `{b}`), `seq` (one stop / two: `{a}` `{b}`), `frames` (`{be}` `{P}` `{who}` `{go}` `{D}` `{me}`; the translation side with `{p}` `{d}`). `people[...].d` = a definite form when `w` isn't one (the school bus says "the girl with …"). `gloss` (translation side, default English): `people`, `def`, `wear` (string or `{s, g}`), `cols` (string or a form per `g`), `rest` (`{c}`), `shop` (`{x}` = the shop's translation), `addr` (`{s}` `{n}`), `at`, `to` (`{x}`), `n`, `seq` |

Every frame must take `{I}`, `{C}`, `{S}` and `{N}` in a form that is right for every dish, shop and street: the things
are written once (`s`, `p`), so all frames use them in the same case. House numbers 1–30 come from the Numbers pack.

## The jobs (planned)

- **Food delivery** (built): restaurant by cuisine/flag → dishes → one address.
- **Package courier** (built): goods from a shop → one address; later several parcels to different houses.
- **Taxi** (built): a pick-up place (restaurant, shop or address) → the right 1–2 people from a group of 5 drawn
  people (a man, woman, boy or girl with one thing: glasses, beard, moustache, or a coloured coat, T-shirt, hat, cap,
  scarf or dress; the others differ in one thing) → 1–2 stops in order ("first … then …"). Later: 3 stops.
- **School bus** (built): a sorting puzzle. The order names a bus stop and says which child goes to which school
  (2–3 children, as in the Taxi but children only): "La niña con un vestido rojo va a la piscina." Tap the stop, then
  each child (in a group of 5) and their school on the map; the bus drives the round. Each map has three schools
  (primary school, music school, swimming pool; signs: blackboard, note, waves) and two bus stops on different streets.
- **Ambulance** (built): a call names WHERE (restaurant, shop or address), WHO (one person in a group of 5, as in
  the Taxi) and WHAT HURTS (head, neck, shoulder, arm, hand, tummy, leg, knee, foot: tap it on a drawn body); the
  ambulance drives there and on to the hospital (one per map). Light tone, nothing shown. Body pack. Later maybe:
  1–2 items from an ambulance shelf (the chemist's drawings).

## Ideas backlog

- **"GPS is broken" level** (after the basic engine): the passenger gives directions ("turn left at the traffic
  lights, then straight on") and you tap the turns. Directions as their own vocabulary.
- **Harder ways to name a place**, per job or as a setting: by name ("the bank") → by address ("calle Mayor 12") →
  by position ("the house opposite the park", "between the school and the church": prepositions of place).
- **Moving van:** furniture from one house's rooms to another house's rooms (furniture art, home packs).
- **Postal worker:** pure addresses and numbers.
- **Tour bus:** tourists ask for sights (travel pack: guided tour…).
- **Driving instructor:** the directions-only job.
- More maps: a travel hub (airport, platform, car park, petrol station).
- Other languages: the "Delivery" recipe in docs/gemini-tasks.md (Gemini writes the language part).
- Decoys and small talk in orders, like the Market's "Harder sentences".
