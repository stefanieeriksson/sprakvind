# Delivery: the plan, the first draft and the ideas backlog

A driving game, a sister of the Market: you work as a driver, hear an order in the language you are learning, and tap
the answer on a map. Brainstormed with the owner on 13 Dec 2026. Name: **Delivery** (for now).

## Decisions so far

- **Jobs × maps.** Each job can be played on every map (5 maps × 6 jobs = 30 set-ups in the end).
- **Progression goes through jobs first.** In the first job the maps open one by one; later jobs have every map open,
  since the player already knows them. Order of the jobs, easiest first: Food delivery → Package courier → Taxi →
  School bus → Ambulance.
- **Shifts like the Market and Trains:** 4, 7, 12 and maybe 20 orders. A perfect shift of each size on a map opens
  the next map. "Open all maps" (and later "Open all jobs") lets a player play anything; progress still counts.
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

- Two jobs on two maps: The village and The town by the sea (each: 4–5 restaurants, 4 shops, houses with numbers).
  - **Food delivery:** a restaurant named by its cuisine (the map shows flags) → 1–2 dishes (1–3 of each) → an address.
  - **Package courier:** a shop named in the order (its sign shows one of the Market's drawings for that shop; the
    chemist's a green cross) → 1–2 things → an address.
- Spanish only. Address = street + house number in words (1–30). Slots: pick-up, the things (the place's 4 open
  below), Deliver to; then Drive. The result lists each slot ✓ / ✗ with the right answer and the English.
- Progress per job and map: in Food the maps open one by one (a perfect shift of 4, 7, 12 and 20 on a map opens the
  next); Food done on every map opens the courier, with every map open. "Open all maps" / "Open all jobs".
- Words that count: the dishes and goods, the numbers, `la calle`, `la farmacia`.
- Phones: the order card comes first; the map is wider than the screen and scrolls sideways in its box.
- Code: games/delivery.js (jobs: DV_JOBS), games/delivery-maps.js (maps and DLV_LANG), games/delivery-art.js (the
  looks), css/30-delivery.css. Saved: S.dlv (per language: done['job:map'], open, openJ), the look in
  S.hide.dlv.look, the job in S.setup.dlv.j.

## The jobs (planned)

- **Food delivery** (built): restaurant by cuisine/flag → dishes → one address.
- **Package courier** (built): goods from a shop → one address; later several parcels to different houses.
- **Taxi:** a pick-up place → the right people from a small crowd (described by clothes, hair, age; gente pack,
  colours, maybe Witness' descriptions) → 1–3 stops in order (first, then, last: the linking-words pack).
- **School bus:** a sorting puzzle. Kids wait at a stop; the school's message says who goes where ("the boy in the
  green cap goes to the music school"); tap each kid, then their school. Clothes and colours.
- **Ambulance:** a dispatcher call ("A man has hurt his leg in the park"): WHERE, WHO (from the people there), WHAT
  HURTS (tap a body part on a figure), then 1–2 items from the ambulance shelf (the chemist's drawings). Light tone,
  no injuries shown. Body pack.

## Ideas backlog

- **"GPS is broken" level** (after the basic engine): the passenger gives directions ("turn left at the traffic
  lights, then straight on") and you tap the turns. Directions as their own vocabulary.
- **Harder ways to name a place**, per job or as a setting: by name ("the bank") → by address ("calle Mayor 12") →
  by position ("the house opposite the park", "between the school and the church": prepositions of place).
- **Moving van:** furniture from one house's rooms to another house's rooms (furniture art, home packs).
- **Postal worker:** pure addresses and numbers.
- **Tour bus:** tourists ask for sights (travel pack: guided tour…).
- **Driving instructor:** the directions-only job.
- More maps (5 in all): a travel hub (airport, platform, car park, petrol station), the countryside (farm, animals,
  nature), an old town or coast.
- Other languages (their part of DLV_LANG), then Gemini hand-written orders (a task recipe in docs/gemini-tasks.md).
- Decoys and small talk in orders, like the Market's "Harder sentences".
