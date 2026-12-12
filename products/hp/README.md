# HP: Swedish for Högskoleprovet (draft content)

Word packs for the ORD part of Högskoleprovet's verbal section. **Not wired into the game yet**: the products
setup is still a proposal (`docs/products-design.md`, PR #34). Nothing in the engine reads this folder, so it
can't affect Språkvind.

- `languages/sv-hp/`: same format as `languages/<code>/` (`language.json` + one file per pack), with
  `meta.base: "sv"`, so meanings and the whole interface are Swedish. Code `sv-hp`, its own code so it can
  never mix with startgrind's `sv` (the checker only accepts codes like "it" or "pt-BR").
- **Words:** the ORD headwords of 22 past tests (2012–2026) published by UHR on studera.nu. Test items and
  answer options are not copied.
- **Everything else is written for Språkvind:** the definitions, example sentences (with a plain-Swedish
  rewording as the second item of `x`) and notes on origin. No memory hooks.
- **`wo` (wrong options):** each word has four hand-picked near-misses, written in the same style and length
  as the definition so the right answer doesn't stand out. Not read by the engine yet (step 6 in the design);
  the gull's tutor mode uses them too. The checker ignores the field.
- 219 words in 12 themed packs. Wrong answer options come from the same pack and word type, so the themes
  keep them close to the real thing.
- `gull/`: the HP gull's lines and spec (see its README).
- Validated with `node tools/check.js` (in a scratch copy with the folder added as a language).
