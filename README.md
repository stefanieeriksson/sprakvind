# Palabritas

A vocabulary game for the first, most painful stage of learning a language:
building a base of words. Built with Claude, played in the browser.

**Play it:** https://claude.ai/artifact/RwMLgqxhJqRkdyVBDpCBia

## Languages

Spanish (Spain), German, French, Swedish and Japanese (kana, with optional romaji).
Each has a beginner base (A1) plus A2/B1 packs: Verbs 2 and 3, Abstract &
concepts, Linking words, Workplace, Feelings & character, Body & health,
Nature & weather, Travel & transport, Time & calendar, Countries.

## Games

- **Study Hall:** flashcards with spaced repetition and typing.
- **Run:** a retro side-scroller quiz with lives and combos.
- **The Casino:** bet chips on how sure you are; a daily cap, then you play for
  a made-up charity.
- **El Mercado:** run a shop or a service (café, fruit, clothes, toys, home,
  stationery, furniture, office supplies, pharmacy, booking desk, ticket office)
  and serve customers who order out loud.
- **Pocket pet:** a creature that tells you how it feels; you pick what to do.
  Dress it and decorate its room with chips.
- **The witness:** sketch a suspect from a witness statement.
- **Garden:** every word is a plant that grows as you learn it.

## What's in this repo

| Path | What |
|---|---|
| `index.html` | The whole game, exactly as published. **The source of truth.** |
| `languages/*.json` | Readable exports of each language, regenerated on every change |
| `tools/export_languages.py` | Regenerates `languages/` from `index.html` |
| `tools/check.js` | Runs the game's own language-file checker: `node tools/check.js index.html` |
| `docs/shops-schema.md` | Format of the shop and service content in a language file |
| `WORKFLOW.md` | How we work: when to commit to `main`, when to use a PR |
| `CLAUDE.md` | Notes for any Claude working on the project |

## Running it locally

Open `index.html` in a browser. Everything works except the features that need
Claude (Claude's voice as a fallback, and progress saved to your account);
progress is then kept in the browser only.
