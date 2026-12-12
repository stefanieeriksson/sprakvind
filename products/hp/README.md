# HP: Swedish for Högskoleprovet

Product `hp` (config: `products/hp.json`, site: hpsv.netlify.app). Practice for the verbal part of
Högskoleprovet, starting with **ORD** (what does this word mean, five options, about 18 seconds per word). The
whole interface is Swedish. The verbal part also has MEK (fill in the missing word), LÄS (Swedish reading) and
ELF (English reading); those come later.

## What's here

- `languages/sv-hp/`: HP's Swedish, same format as `languages/<code>/` (`meta.base: "sv"`). 219 words in 12
  themed packs: the ORD headwords of 22 past tests (2012–2026, published by UHR on studera.nu). Definitions,
  examples (second item of `x`: a plain-Swedish rewording) and origin notes are written for Språkvind; test items
  and answer options are not copied. No memory hooks. Each word has `wo`: four hand-picked near-miss wrong
  options in the same style and length as the definition.
- `languages/sv-hp/language.json` → `gull`: the gull's lines by event.
- `gull/`: the gull's spec (see its README). Code: `js/games/gull.js`, `js/games/gull-art.js`, `css/29-gull.css`.
- `icons/` (made by `tools/make-hp-icons.sh` from the gull) and `manifest.webmanifest`.

**Built:** Study Hall, Run, the Casino and the Garden with HP's words; the gull (first tab) with its three
activities: stolen words, the duel, tutor mode; HP's own icon, name, saved progress and GA4 property.

## Not good enough to use yet: what's missing, most important first

1. **Near-miss options in the word games.** Study Hall, Run and the Casino take wrong options from the same pack
   and skip near-synonyms; they should use each word's `wo` (only the gull does now). Design step 6.
2. **Five options**, as on the test. Run and the Casino are built for four (2 × 2 grid, keys 1–4): a change to
   shared game screens, its own PR. Design step 5.
3. **HP wording.** Study Hall's texts use the language name ("Nya ord går Högskoleprovet → svenska", "skriver du
   dem på Högskoleprovet") and the header chip shows "SV-HP Svenska". HP needs its own wording there.
4. **Content review.** The definitions and wrong options need a Swedish speaker's review pass; replace anything
   doubtful (CLAUDE.md rule 7). Check that no `wo` option is arguably right.
5. **More words.** studera.nu has many more past tests than the 22 used; aim for 500+ words, in the same themes or
   new ones. Same rules: headwords only, own definitions and wrong options.
6. **Time pressure.** An optional ORD pace (about 18 s per word), in Run or as its own setting.
7. **A start for HP.** Welcome text that explains HP; HP has no starter packs, so all 12 packs are open from the
   start: decide on a progression (moving the starter packs into the product config is design step 2).

## Later

- **The gull:** shop and room (gear ideas in `gull/README.md`: student cap, monocle, dictionary, exam-hall
  clock…), more lines (general and Stockholm humour), maybe reacting in the other activities.
- **"Only seen words are due"** (both products): unseen words stop counting as due, with another way to bring new
  words in (e.g. a share of unseen words per set). Check every caller of `due()`/`dueAll()`.
- **Daily goal and test-date countdown.**
- **MEK:** fill in the missing word, its own activity (signal words, two-gap items).
- **LÄS and ELF:** one reading activity for both (text, questions, "find the sentence that proves it", why a wrong
  option is wrong); ELF also needs an English course with a Swedish base at B2–C1.
- **Tests:** an HP smoke suite and HP card ids (`tests/card_ids/hp/`).
