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

## What the first draft has (try/delivery)

- Food delivery on two maps: The village (4 restaurants) and The town by the sea (5 restaurants, a diagonal street).
- Spanish only. An order names the restaurant by cuisine (the map shows flags), 1–2 dishes (1–3 of each) and an
  address (street + house number in words, 1–30). Slots: Restaurant, Food (its 4-dish menu opens), Deliver to; then
  Drive. The result lists each slot ✓ / ✗ with the right answer and the English.
- Words that count: the dishes, the numbers, `la calle`.
- Code: games/delivery.js, games/delivery-maps.js (maps and DLV_LANG), games/delivery-art.js (the looks),
  css/30-delivery.css. Saved: S.dlv (per language), the look in S.hide.dlv.look.

## The jobs (planned)

- **Food delivery** (in the draft): restaurant by cuisine/flag → dishes → one address.
- **Package courier:** pick up goods at shops (by kind of shop), deliver to houses; later several parcels to
  different houses.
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
