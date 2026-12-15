# Shops and services in Palabritas: data schema for language writers

Every shop and service lives in the `shops` array of `languages/<code>/language.json` (one entry per place).
`languages/es/language.json` is the complete example. The shapes below were written for the five newest places,
but the old market shops use the same format. A language that leaves a place out simply doesn't show it.

| id (use these ids) | kind | cat | what you do |
|---|---|---|---|
| `muebles` | `items` (+ `"sizes": true`) | shop | furniture: items + colour + size + quantity |
| `oficina` | `items` | shop | office supplies: items + colour + quantity |
| `farmacia` | `items` | service | chemist's: customer says symptoms, you pick remedies |
| `reservas` | `book` | service | booking desk: day + time (+ people at a restaurant) |
| `billetes` | `ticket` | service | ticket office: country + transport + one-way/return + day + time of day + tickets (+ extras and meal with More options) |

Keep the ids (`muebles`, `oficina`, `farmacia`, `reservas`, `billetes`) in every language so progress,
set-up choices and the merge line up. `name` is the shop sign in your language, `en` the English subtitle.

## The file

```json
{
 "_note": "free text",
 "home": "de",                 // meta.home: ISO code of the language's own country (skipped as a destination)
 "groups": [ {...} ],          // NEW word groups only (e.g. the Countries group); appended after existing groups
 "words": { "<group id>": [ {...word...} ] },  // new words, APPENDED to the end of each group
 "patch": { "<existing word w>": { "col": [...] } },   // small changes to existing words (e.g. add colours)
 "sizes": { "big": "groß", "small": "klein" },  // the words (exact "w") for big and small; recorded when a size is asked for
 "shops": [ {...}, ... ]       // the five shops below
}
```

Rules that keep saved progress safe:
- **Never insert or reorder words in existing groups.** Card ids are group id + position, so new words go at the END
  (that is what `words` does). Don't rename or remove existing words.
- A word's `w` must be unique in the language file. Reuse existing words where they exist (look in the built-in file:
  e.g. de already has a sofa, chair, bed, mirror, plant, candle, pen, pencil, ruler, scissors, folder, envelope, printer…).
- Every new word is a full entry like the built-ins: `w` (with article where the language uses one), `en`, `g` (gender
  code from `meta.genders`), `pl` (plural without article) or `plOnly: 1`, `x: [target sentence, English]`, `hk` (a short
  memory hook in English that contains the exact `[en]` text), optional `nt` note, and for shelf items `e` (one emoji,
  widely supported) and optional `col` (colour keys from the file's `colours`, e.g. `["rojo","azul"]` in es,
  your own keys in your file).
- Country words go in a new group `{"id":"country","t":"n","en":"Countries","native":"<native name>","ex":2,"ic":"country","hue":205,"lv":"A2"}`
  (use exactly this id/ic so the icon and merge work). Country names are written as the language really uses them in
  isolation: es `Francia`, `los Países Bajos`, `el Reino Unido`, `la India`; de `Frankreich`, `die Schweiz`,
  `die Niederlande` (plOnly), `das Vereinigte Königreich`; fr `la France`, `le Portugal`, `les Pays-Bas` (plOnly), `l’Inde`;
  sv `Frankrike`, `Nederländerna`, `Storbritannien`; ja katakana/hiragana: `フランス`, `イギリス`, `ちゅうごく`, `にほん` (skip — home).

## The restaurant (`resto`)

A service with no hand-written orders: `"resto": {"menu": {"main": [...], "side": [...], "dessert": [...], "drink": [...]},
"mods": [...], "say": {...}}`. A dish: `{"k", "w" (the word), "o" (how it is ordered: "una pizza"), "g" (its
translation)}`, a main also `"mods": [keys]`. A change: `{"k", "w", "e" (picture) or "dot" (a sauce's colour), "no",
"ex", "sd" (sauces only: on the side), "gno", "gex", "gsd" (translations)}`. `say.open`: [[start, end, translated
start, translated end] …], `and`, `gand`; optional `sep` (between dishes, default ", "). Japanese: `after`
[start, end, translated start, translated end] puts the changes in their own sentence after the order ("{m}は …で。", `{m}` =
the main's `o`, or its `gn` in the translation), joined with `mand` / `gmand`. Orders are made by js/games/market-resto.js.

## The fix-it service (`fix`)

A service (`"kind":"items","cat":"service"`) with a `shelf` of 16 tools (the Tools pack) and
`"fix": {"rooms": [w…], "things": [w…], "e": {w: "@key" (a drawing in js/games/market-fix-art.js) or an emoji; rooms, things and the shelf's tools}, "when": [{"k": "lunes", "a": "L", "t": "¿Puede venir el lunes?", "en": "Can you come on Monday?"}…]}`: today, tomorrow, then
the 7 days in the language's usual order, `a` = the short form shown on the tile (no pictures). A job's `t` ends with a hint at the tool.
The rooms and things are shown as their pictures (`e`); the word under each follows the shelf-label setting.
Each order: `t`, `en`, `items` (the tools; `alt` = other tools that also do the job), `room` and `thing` (words from
the packs). The room is always said in the sentence. "Ask when" (Advanced options) adds a `when` sentence to the order
and a WHEN row. Code: js/games/market-fix.js. Not in Japanese yet (docs/language-gaps.md).

## A shop with two packs (`groups`)

`{"id":"toys","group":"toys","groups":["toys","sport"], …}`: the shop sells the words of both packs, and the start
screen offers each half or both ("On sale": Toys / Sports / Both, saved as `tg` in the Market set-up). A word with
`"both": 1` shows in either half (the scooter, the sledge, roller skates, a frisbee). Hand-written orders should stay
within one half, so they come up in it. Since Dec 2026: the toys & sports shop.

## Item shops (`kind: "items"`)

```json
{"id":"muebles","name":"La tienda de muebles","en":"Furniture shop","kind":"items","cat":"shop","icon":"🛋️",
 "sizes":true, "aw":["#8a5a2b","#fbf0e1"],
 "shelf":["el sofá","el sillón", "..."],          // exact "w" of nouns WITH an emoji "e"; up to 16 (12 show at a time, always incl. the order's)
 "orders":[ {"t":"Quiero un sofá azul grande, por favor.","en":"I’d like a big blue sofa, please.",
             "items":[{"w":"el sofá","q":1,"col":"azul","size":"big"}],
             "words":["el salón"]} ]}
```
- **Fixed shelf (Dec 2026):** in goods shops (not services, not the mixed market) the game puts out ONE set of 12
  shelf items for the whole shift, sorted by `SHELF_ORDER` in js/games/market.js (keyed by the item's emoji; add new
  emoji there). Only orders whose items are all on those 12 are asked, so every order should be short enough to fit,
  and more short single-item orders ("Un café, por favor.") help shops with many items. `node tools/market-coverage.js`
  shows how many orders fit per language and shop.
- `items[]`: `w` (the item), `q` 1–6, optional `col` (a colour key that the item's `col` list contains), optional
  `size` `"big"|"small"` (only in a shop with `"sizes": true`), optional `alt: [w, ...]` = other shelf items that are also
  accepted (pharmacy: "algo para la tos" → syrup, but throat sweets are fine too).
- `words[]`: other words in the sentence that should count toward their levels (symptoms, rooms, people…). The items,
  colours, sizes and numbers (q ≥ 2) are recorded automatically; don't repeat them here.
- **Level** (`"lv"`, 13 Dec 2026; games/market-harder.js): leave it out for **Basic** (the order and nothing more:
  "Dos plátanos, por favor."; a greeting, "por favor", "quiero" don't count; some Basic orders have 2–3 items, for
  variety). `"chatty"`: small talk, a reason or a little story that can't be mistaken for the order ("Vad kallt det
  är i dag!"; the same number or colour as in the order is fine). `"decoy"`: the talk mentions something they don't
  want, mostly another shelf item ("I'm allergic to…", "not X, Y", "my husband bought X yesterday"), sometimes a
  different number ("my lunch break is five minutes. Two sandwiches, please."). Players add Chatty and/or Decoy
  customers on the start screen; Basic always comes.
- **Colours and numbers vary** (15 Dec 2026; games/market-vary.js): each time a written goods order comes up, its colour
  can be any the item has and a number from 2 to 6 can be another one, in the text and the translation. Write the item
  the plain way (number, colour and noun together) so the game finds it. It leaves the order alone when the rest names
  a colour or a number, or says "each", "both", "a pair"…; add `"keep": 1` to an order that must stay exactly as written.
- 1–3 items per order; ≥ 20 orders per shop, natural A1–A2 phrasing, grammar exact (agreement of colour + size with the
  noun and number, the language's word order). Every order must be checkable from its text alone: if you say
  "a big blue sofa", put `col` and `size`; if the text doesn't say a colour, don't set one.
- Pharmacy (`farmacia`, `"cat":"service"`): shelf = remedies (es: pills 💊, cough syrup 🥄, plasters 🩹, thermometer 🌡️,
  sun cream 🧴, throat sweets 🍬, eye drops 👀, face mask 😷, tissues 🧻, ice pack 🧊). Orders describe a symptom or a
  situation; the items are what a pharmacist would hand over. Use `alt` for sensible alternatives. Body words in `words`.
- Office supplies: paper clips are sold by the box ("una caja de clips" = q 1), paper by the packet.

## Booking desk (`kind: "book"`)

```json
{"id":"reservas","name":"Reservas","en":"Booking desk","kind":"book","cat":"service","icon":"📅","aw":["#7b2d5e","#fbeef5"],
 "venues":{"rest":"El restaurante","hair":"La peluquería","doc":"El centro de salud"},
 "orders":[ {"t":"Hola, quiero reservar una mesa para cuatro el viernes a las ocho de la tarde.",
             "en":"Hello, I’d like to book a table for four on Friday at eight in the evening.",
             "words":["la mesa","el viernes"],
             "f":{"venue":"rest","day":"fri","h":8,"m":0,"ampm":"pm","ppl":4}} ]}
```
The form's choices are fixed English chips drawn by the game, so `f` uses these values only:
- `venue` (required): `rest` (restaurant table), `hair` (hairdresser), `doc` (doctor's surgery). `venues` = the names in your
  language shown on the card.
- `day` (required): `today`, `tomorrow`, `after` (day after tomorrow), `mon` `tue` `wed` `thu` `fri` `sat` `sun`.
- `h` (required) 1–12 and `m` (required) 0 / 15 / 30 / 45 — a 12-hour clock face. "quarter to ten" = `h:9, m:45`.
- `ampm` (optional): `am` / `pm`. Only set it when the text says it (es "de la mañana" = am; "de la tarde/noche" = pm;
  de "morgens/vormittags" = am, "nachmittags/abends" = pm; sv "på förmiddagen/morgonen" = am, "på eftermiddagen/kvällen" = pm;
  ja "ごぜん" = am, "ごご" = pm). Don't use 24-hour times ("20 Uhr") unless you convert: "um 20 Uhr" → `h:8, ampm:"pm"`.
- `ppl` (restaurant only, required there) 1–8.
- Only the keys present are checked. `words`: day words, "tomorrow", the table/doctor/hair words etc. Numbers for `h` and
  `ppl` (≥ 2) are recorded automatically (not for Japanese).
- ≥ 20 orders, mixing the three venues.

## Ticket office (`kind: "ticket"`)

```json
{"id":"billetes","name":"Venta de billetes","en":"Ticket office","kind":"ticket","cat":"service","icon":"🎟️","aw":["#b2452a","#fff1e6"],
 "countries":[{"v":"fr","w":"Francia"}, {"v":"pt","w":"Portugal"}, "..."],
 "orders":[ {"t":"Quiero ir a Portugal en tren, solo ida, el sábado por la mañana.",
             "en":"I want to go to Portugal by train, one-way, on Saturday morning.",
             "words":["el tren","el sábado"],
             "f":{"dest":"pt","mode":"train","trip":"one","day":"sat","tod":"morning","n":1}} ]}
```
- `countries`: `v` = one of the drawn flags: `fr it de es pt se no dk fi ie nl be at gr ch jp cn in ma gb`; `w` = the country
  word (exact `w` from your Countries group). Leave out your own country (es: no `es`; de: no `de`; fr: no `fr`;
  sv: no `se`; ja: no `jp`) — the game also hides `meta.home`. Spain (`es`) IS included for the other languages.
  The chips show the flag + the English country name; the country word is recorded automatically.
- `f`: `dest` (required, a `v`), `mode` (required) `train` / `bus` / `plane` / `ferry` (boat), `trip` `one` / `ret`,
  `day` as above, `tod` `morning` / `afternoon` / `evening` (evening or night), `n` 1–6 (tickets = people). Set every key the
  text says; leave out what it doesn't.
- Transport must make sense from the language's home country: plane only (or plane + ferry where real) for Japan, China,
  India; ferry to Morocco, Ireland, the UK, Finland (from Sweden), Italy/Greece where there is a real route; no trains
  across seas. Prepositions differ, write them naturally: es "a Portugal / a los Países Bajos / al Reino Unido";
  de "nach Frankreich / in die Schweiz / in die Niederlande / ins Vereinigte Königreich (nach Großbritannien)";
  fr "en France / au Portugal / aux Pays-Bas / au Maroc / en Inde"; sv "till Frankrike"; ja "フランス へ / に".
- Time of day: es "por la mañana / por la tarde / por la noche"; de "morgens / am Vormittag" = morning,
  "nachmittags" = afternoon, "abends / in der Nacht" = evening; sv "på morgonen / på förmiddagen" = morning,
  "på eftermiddagen" = afternoon, "på kvällen" = evening; avoid ambiguous words (ja ゆうがた) or map them explicitly.
- ≥ 20 orders.

### Ticket office options: `more` and `hard` (Spanish and German so far)

The set-up screen has two independent toggles for the ticket office, **More options** and **Harder
sentences** (saved in `S.hide.mkt.more` / `.hard`, off by default). For a language without this
content they are greyed out with a tooltip.

```json
{"id":"billetes", "...": "...",
 "orders":[ {"t":"Un billete de tren a Suiza, de ida y vuelta, el lunes por la tarde.", "en":"...", "words":["..."],
             "f":{"dest":"ch","mode":"train","trip":"ret","day":"mon","tod":"afternoon","n":1},
             "hard":{"t":"Hola, buenas tardes. Tengo una reunión muy importante en Ginebra… Un billete de tren a Suiza, de ida y vuelta, el lunes por la tarde. Ah, ¿el tren tiene wifi?",
                     "en":"Hello, good afternoon. I've got a very important meeting in Geneva… A return train ticket to Switzerland, on Monday afternoon. Oh, does the train have wifi?"}} ],
 "more":[ {"t":"Un vuelo a Japón, solo ida, el martes por la noche. Quiero un menú vegetariano y asiento de pasillo.",
           "en":"A one-way flight to Japan, on Tuesday evening. I'd like a vegetarian meal and an aisle seat.",
           "words":["el vuelo","el martes","vegetariano/a","el pasillo"],
           "f":{"dest":"jp","mode":"plane","trip":"one","day":"tue","tod":"evening","n":1,"x":["aisle"],"meal":"veg"},
           "hard":{"t":"…","en":"…"}} ]}
```
- `more`: extra orders used only when More options is on (then the pool is `orders` + `more`). Each may
  set `f.x`, a list of 0–3 different extras, and `f.meal`, one meal for the whole order (however many
  tickets). Not every `more` order needs extras; `orders` must not use `x` or `meal`.
- Extras (`x`): `pet` (travelling with a pet), `quiet` (quiet section), `sleeper` (sleeper car on a
  train, or a cabin on a ferry), `first` (first class), `direct` (direct / non-stop), `express`,
  `luggage` (extra luggage), `bike`, `skis`, `lounge`, `tour` (sightseeing package / guided tour),
  `insure` (insurance), `window` (window seat), `aisle` (aisle seat), `flex` (flexible ticket),
  `car` (car on the ferry), `wheel` (wheelchair assistance), `priority` (priority boarding / board first).
  Keep them realistic for the transport (a car only on a ferry, a lounge for a flight).
- Meals (`meal`): `veg` vegetarian, `vegan`, `child` child meal, `none` no meal, `snack`, `lowsalt`,
  `lowsugar`, `nodairy` (no dairy), `noegg` (no egg).
- Grading with More options on: the extras must be exactly the set the customer asked for (none if
  they asked for none), and the meal exactly the one they named (none if they named none). The other
  details are graded as before (only the keys in `f`).
- `hard` (any order in `orders` or `more`): the same order said with more around it. It must keep every detail of
  `f` and add no conflicting one; only `f` is graded. `"lv"`: `"chatty"` (chit-chat, reasons, irrelevant words; the
  default) or `"decoy"` (a red herring: "my husband wants to fly, but…", "not Italy, we were there last year"). A
  Chatty or Decoy traveller (the customer levels, games/market-harder.js) is shown `hard.t` (read aloud) and
  `hard.en` in the feedback. Write one for every order.
- ≥ 25 `more` orders; cover every extra and every meal at least once. New words (extras, meals) go at
  the END of the right `words` group (`travel`, `cafe`, `adj`, `ani`, `cosas`).

## Checking your file

Edit `languages/<code>/language.json`, then run `node tools/check.js`: it runs the game's own `checkPack` on every
built-in language file and validates shelf words, item words, `alt`, `words`, sizes, and every `f` value
against the form's choices. `python3 tests/smoke.py` then serves every shop and service with correct orders.

## Generated orders (goods shops)

Besides the hand-written `orders`, the game builds orders itself for the goods shops (js/games/market-orders.js), so
every item on the shelf can be asked for, with numbers (1–6, small ones more often), colours (from the item's `col`)
and 1–3 things. It needs each item's article in `w`, its gender `g` (es, de, fr) and its plural `pl` (without one, the
item is only ordered one at a time). Hand-written orders are still worth adding for natural, varied sentences and for
sizes (the generator never asks for a size). After adding shop items, run `python3 tools/make-order-gloss.py`.
