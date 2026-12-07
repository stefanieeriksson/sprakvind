# New shops in Palabritas: data schema for language writers

Five new places sit next to the old market shops. Each language supplies them in its own file, as
`/home/claude/palabritas/newshops/<lang>.json` (es, de, fr, sv, ja), in exactly the shape of
`newshops/es.json` (the complete Spanish example). `newshops/merge.py` folds every such file into the
built-in language files in `index.html`; a language without a file simply doesn't show the new shops.

| id (use these ids) | kind | cat | what you do |
|---|---|---|---|
| `muebles` | `items` (+ `"sizes": true`) | shop | furniture: items + colour + size + quantity |
| `oficina` | `items` | shop | office supplies: items + colour + quantity |
| `farmacia` | `items` | service | chemist's: customer says symptoms, you pick remedies |
| `reservas` | `book` | service | booking desk: day + time (+ people at a restaurant) |
| `billetes` | `ticket` | service | ticket office: country + transport + one-way/return + day + time of day + tickets |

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

## Item shops (`kind: "items"`)

```json
{"id":"muebles","name":"La tienda de muebles","en":"Furniture shop","kind":"items","cat":"shop","icon":"🛋️",
 "sizes":true, "aw":["#8a5a2b","#fbf0e1"],
 "shelf":["el sofá","el sillón", "..."],          // exact "w" of nouns WITH an emoji "e"; up to 16 (12 show at a time, always incl. the order's)
 "orders":[ {"t":"Quiero un sofá azul grande, por favor.","en":"I’d like a big blue sofa, please.",
             "items":[{"w":"el sofá","q":1,"col":"azul","size":"big"}],
             "words":["el salón"]} ]}
```
- `items[]`: `w` (the item), `q` 1–6, optional `col` (a colour key that the item's `col` list contains), optional
  `size` `"big"|"small"` (only in a shop with `"sizes": true`), optional `alt: [w, ...]` = other shelf items that are also
  accepted (pharmacy: "algo para la tos" → syrup, but throat sweets are fine too).
- `words[]`: other words in the sentence that should count toward their levels (symptoms, rooms, people…). The items,
  colours, sizes and numbers (q ≥ 2) are recorded automatically; don't repeat them here.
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

## Checking your file

Run `python3 /home/claude/palabritas/newshops/merge.py` only when coordinating the final merge (it rebuilds index.html from
`index.pre-shops.html`). To check one file without touching index.html, load it into a copy of the built-in file and run
the page's `checkPack` (`node newshops/validate.js index.html` runs it on every built-in file; adapt it to load your file into a copy): it validates shelf words, item words, `alt`,
`words`, sizes, and every `f` value against the form's choices.
