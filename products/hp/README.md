# HP: Swedish for Högskoleprovet (draft content)

Word packs for the ORD part of Högskoleprovet's verbal section. **Not wired into the game yet**: the products
setup is still a proposal (`docs/products-design.md`, PR #34). Nothing in the engine reads this folder, so it
can't affect Språkvind.

- `languages/sv/`: same format as `languages/<code>/` (`language.json` + one file per pack), with
  `meta.base: "sv"`, so meanings and the whole interface are Swedish. Code `sv-HP` for now, so it can't
  clash with the built-in Swedish while it's loaded as a custom language file.
- **Words:** the ORD headwords of 22 past tests (2012–2026) published by UHR on studera.nu. Test items and
  answer options are not copied.
- **Everything else is written for Språkvind:** the definitions, example sentences (with a plain-Swedish
  rewording as the second item of `x`) and notes on origin. No memory hooks.
- 219 words in 12 themed packs. Wrong answer options come from the same pack and word type, so the themes
  keep them close to the real thing.
- Validated with `node tools/check.js` (in a scratch copy with the folder added as a language).
