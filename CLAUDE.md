# Notes for Claude working on Språkvind

Read `WORKFLOW.md` first: `main` always mirrors the live artifact.
Read `ARCHITECTURE.md` next: it is the map of every file and has recipes.

## What this is

A web game for learning vocabulary in Spanish, German, French, Swedish and
Japanese, published as a Claude artifact owned by the repo owner. Plain files,
no build step: `index.html` (shell), `js/` (32 classic scripts loaded in order
by `js/boot.js`), `css/` (23 files), `languages/` (one JSON file per language).
Modes: Study Hall, Run, The Casino, El Mercado (shops and services), Pocket pet,
The witness, Garden, El kiosco.

- Live artifact: https://claude.ai/artifact/RwMLgqxhJqRkdyVBDpCBia
  (slug `c9f206aa-8018-4737-bac6-9954041c867b`). It is shared publicly, so
  republishing needs `shared_live: "public"` and `artifact_title: "Språkvind"`,
  and the base version must be the live one (check with list_files).
- Language data: `languages/<code>.json`, listed in `languages/index.json`.
  These are the source; edit them directly.
- Shop/service data format: `docs/shops-schema.md`.

## Naming

The game is called **Språkvind** (shown to players) / **sprakvind** (repo, URLs, file names). It was called Palabritas: the internal storage keys (`palabritas` localStorage key and db doc, `palabritas-pack:`) and the language file format id `palabritas-language/1` keep the old name on purpose. (The GitHub repo itself is now `stefanieeriksson/sprakvind`.) Never rename those, or saved progress and custom language files stop loading.

## Rules

1. Keep the split: a game's code goes in its own `js/games/` file, shared code in
   `js/core/` or `js/ui/`, styles in the matching `css/` file. Start every new
   file with a one-line `// path: what it holds` comment and add it to
   ARCHITECTURE.md. A new script goes in `SCRIPTS` in `js/boot.js`.
2. Before every publish: `node tools/check.js` and `python3 tests/smoke.py`
   must both pass (the smoke test also runs `tests/load_order.js`; install
   acorn with `npm install --no-save acorn` so it isn't skipped).
3. Saved progress uses card ids built from group id + word index (groups whose
   id ends in a digit get an `_`). Never reorder or remove existing words;
   append new ones at the end of their group, then run
   `python3 tests/smoke.py --update-ids`. Don't change the localStorage key
   `palabritas` or the shape of the saved state without a migration.
4. Publishing is multi-file: `publish_files` with every served file
   (`index.html`, `js/**`, `css/**`, `languages/**`), each with `as` = its path
   in the repo. Use `mode: "replace"` when a file was removed or renamed.
5. After publishing: commit to `main` with a plain-English message that
   includes the new artifact version.
6. Work that is not live yet goes on a `try/<name>` branch with a PR.
7. Accuracy of language content matters more than quantity: write it, then do a
   separate review pass, and replace anything doubtful.
8. Don't make screenshots or before/after pictures for the owner unless she asks
   for them; check visuals yourself as needed.
