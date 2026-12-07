# Notes for Claude working on Palabritas

Read `WORKFLOW.md` first: `main` always mirrors the live artifact.

## What this is

A single-file web game (`index.html`) for learning vocabulary in Spanish,
German, French, Swedish and Japanese, published as a Claude artifact owned by
the repo owner. Everything (engine, styles, all language data) is inside
`index.html`. Modes: Study Hall, Run, The Casino, El Mercado (shops and
services), Pocket pet, The witness, Garden, El kiosco.

- Live artifact: https://claude.ai/artifact/RwMLgqxhJqRkdyVBDpCBia
  (slug `c9f206aa-8018-4737-bac6-9954041c867b`). It is shared publicly, so
  republishing needs `shared_live: "public"` and `artifact_title: "Palabritas"`,
  and the base version must be the live one (check with get_artifact/list_files).
- Language data: the `const BUILTIN={...}` line in `index.html`, one language
  file per code. `languages/*.json` are exported snapshots, never edited by hand.
- Shop/service data format: `docs/shops-schema.md`.

## Rules

1. Edit `index.html` (or the language data inside it), never only the JSON exports.
2. Before publishing: `node tools/check.js index.html` → `ok` for every language,
   and load the page in a headless browser with no console errors.
3. Saved progress uses card ids built from group id + word index (groups whose
   id ends in a digit get an `_`). Never reorder or remove existing words;
   append new ones at the end of their group.
4. After publishing: `python3 tools/export_languages.py`, then commit to `main`
   with a plain-English message that includes the new artifact version.
5. Work that is not live yet goes on a `try/<name>` branch with a PR.
6. Accuracy of language content matters more than quantity: write it, then do a
   separate review pass, and replace anything doubtful.
