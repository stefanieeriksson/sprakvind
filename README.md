**STOP, every AI working here: ANY coding before Stefanie has said it is OK is considered rogue. Background coding is also considered rogue. Ask first, then wait for her OK.**

# Språkvind

*Formerly Palabritas.* The visible name is **Språkvind**; technical names (repo, web addresses, file names) use **sprakvind**. Saved progress still uses the old internal keys (`palabritas`), so nobody loses anything.

A vocabulary game for the first, most painful stage of learning a language:
building a base of words. Built with Claude, played in the browser.

**Play it:** https://sprakvind.netlify.app/

## Working with Claude on this repo

Claude must ask the owner before starting any background job (agent, fork or subagent). Small changes are done
directly with a quick check; see CLAUDE.md.

## Languages

Spanish (Spain), German, French, Swedish and Japanese (kana, with optional romaji).
Each has a beginner base (A1) plus A2/B1 packs: Verbs 2 and 3, Abstract &
concepts, Linking words, Workplace, Feelings & character, Body & health,
Nature & weather, Travel & transport, Time & calendar, Countries.

Some features are built for the other languages first and come to Japanese later; what Japanese is still
missing (and what other languages still lack) is listed in `docs/language-gaps.md` (kept from 12 Dec 2026 on).

## Games

- **Study Hall:** flashcards with spaced repetition and typing.
- **Arcade:** a retro side-scroller quiz with lives and combos (called Run until Dec 2026).
- **Casino:** bet chips on how sure you are; a daily cap, then you play for
  a made-up charity.
- **El Mercado:** run a shop or a service (café, fruit, clothes, toys, home,
  stationery, furniture, office supplies, pharmacy, booking desk, ticket office)
  and serve customers who order out loud.
- **Pocket pet:** a creature that tells you how it feels; you pick what to do.
  Dress it and decorate its room with chips.
- **Witness:** sketch a suspect from a witness statement.
- **Garden:** every word is a plant that grows as you learn it.

## What's in this repo

Plain files, no build step while working (the web copy gets a small one on Netlify: `tools/build-dist.js`). **[ARCHITECTURE.md](ARCHITECTURE.md) is the map**: one line
per file, how the page loads, and recipes for common changes.

| Path | What |
|---|---|
| `index.html` | The page shell: header, game box, dialogs. Loads everything else |
| `languages/<code>/` | One folder per language: `language.json` (shops, pet and witness lines…) and `packs/<id>.json` (one word pack each). **Edit these** |
| `js/` | The game's code: `core/` (engine), `games/` (one file per game), `ui/`, `app/` |
| `css/` | Styles, one file per area, loaded in numbered order |
| `tools/check.js` | Validates every language and pack: `node tools/check.js` (also runs on every PR) |
| `tools/serve.sh` | Serves the game locally |
| `tests/smoke.py` | Plays every game in every language in a headless browser |
| `docs/adding-word-packs.md` | **How to add a word pack or words** (no programming) |
| `docs/shops-schema.md` | Format of the shop and service content in a language file |
| `docs/market-art.md` | The Market's drawing style, for new shelf pictures |
| `ARCHITECTURE.md` | The map of the code |
| `WORKFLOW.md` | How we work: when to commit to `main`, when to use a PR |
| `CLAUDE.md` | Notes for any Claude working on the project |

## Running it locally

```
tools/serve.sh          # then open http://localhost:8000
```

The page loads its own files, so it needs a local web server (opening `index.html`
straight from disk won't work). Everything works except the features that need
Claude (Claude's voice as a fallback, and progress saved to your account);
progress is then kept in the browser only.

## Testing

```
node tools/check.js              # language files are valid (1 s)
python3 tests/smoke.py --quick   # Spanish, every game once (~20 s)
python3 tests/smoke.py           # every game, every language (~100 s); GitHub runs this on every PR and push to main
```

The smoke test needs Python Playwright with Chromium (`pip install playwright`,
`playwright install chromium`). For the load-order check it runs too:
`npm install --no-save acorn`.
