# Products

One engine, two products. Each is deployed on its own (one product per Netlify project) and saves its
progress separately. The design and its reasons: `docs/products-design.md`.

| Product | Config | Its own folder | Site | Saved under |
|---|---|---|---|---|
| `startgrind`: Språkvind, the first steps in a new language | `startgrind.json` | none: its languages are in `languages/` | sprakvind.netlify.app, sprakvind.tech | `palabritas` |
| `hp`: Högskoleprovet, the verbal part (ORD first) | `hp.json` | `hp/` (see its README) | hpsv.netlify.app | `sprakvind-hp` |

`startgrind` and `hp` are technical ids, for code, config and when we need to talk about a product specifically.
Players never see them: they see Språkvind or Språkvind HP.

## How a product is put together

- **Config** (`<id>.json`): `langRoot` (where its languages are), `storageKey` (where progress is saved), and
  optionally `title`, `icons`, `manifest` and `logo` (HP uses all four).
- **Activities:** each game says which products it is in (`products` in its `game()` call, js/games/…; none means
  startgrind only). Study Hall, Run, the Casino and the Garden are in both; the gull is HP only.
- **Running it locally:** `tools/serve.sh`, then `?product=hp` (remembered for the tab). Without it: startgrind.
- **Building:** `PRODUCT=hp node tools/build-dist.js` (the HP Netlify project sets `PRODUCT=hp`); without it:
  startgrind. `node tools/check.js` checks every product's languages and fails when one code is used by two
  different language folders.
- **Deploying:** never automatic (`netlify.toml` cancels production builds from pushes and merges); the owner
  deploys each project by hand in Netlify.
- **Analytics:** one GTM container; a lookup table on the site's address picks each product's GA4 property
  (docs/analytics.md).

