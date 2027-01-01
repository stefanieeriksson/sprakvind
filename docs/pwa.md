# Språkvind as an installable app (PWA)

The web copy (sprakvind.netlify.app) can be installed like an app, and keeps working offline after the first visit.
The installed app opens **without an address bar** (full screen, standalone), on iPad/iPhone, Android and desktop.

## Install

- **iPad / iPhone (Safari):** open sprakvind.netlify.app → Share button → **Add to Home Screen** → Add.
  The icon opens Språkvind full screen, without Safari's bar.
- **Android (Chrome):** menu ⋮ → **Install app** (or the install banner).
- **Desktop Chrome / Edge:** the install icon at the right end of the address bar, or menu → Install Språkvind.

## How it works

- `manifest.webmanifest` (site root): name, icons, `display: standalone` (+ `display_override`), `scope` and
  `start_url` `/`, theme colour = the black header. Every in-app address (/run, /study-hall …) is under `/`, so the
  app never shows a browser bar; links to other sites open in a new tab (js/boot.js).
- `index.html`: the manifest link, `theme-color`, `apple-mobile-web-app-capable` / `mobile-web-app-capable`,
  the status-bar style, the app title and the icons.
- `icons/`: drawn from the header's logo mark by `tools/make-icons.sh` (rsvg-convert): 192 and 512 px, a maskable
  512 (Android shapes), the 180 px apple-touch-icon and a 32 px favicon. Run it again if the logo changes.
- `sw.js` (site root), the service worker. `tools/build-dist.js` stamps it with the deploy's version and the list
  of that version's js/css files. It is registered only on the built web copy over https (or localhost), never on an
  un-built copy.
  - Pages (/, /run …): network first; offline, the saved copy of the page.
  - `/v/<version>/…` files (never change at their address) and icons: from the cache, else the network.
  - Installed with this deploy's js, css and language list; the page then asks it to keep the language in use:
    its words and its small extra files (Three in a row, the first round, Signs, Verbs, the slot lists). Other languages are kept the
    same way the first time they are picked.
  - Voiced content (voiced Market orders and Trains sentences, the Casino's Subtext / What fits? questions) is not fetched
    ahead: a file is kept once it has been used online. Settings → Language has a button (js/core/kept.js, her design,
    1 Jan 2027) that fetches all of it for the language in use, about 1.3 MB. It sits in a cache of its own
    (`sprakvind-kept`, filled by js/boot.js, not by the service worker) and **stays after a deploy**: only Refresh fetches
    again, and only the files that changed (`languages/<code>/kept.json` in the build has their fingerprints). Until then
    the button's line says "There is newer voiced content." A file that can't be fetched is tried again the next time a
    start screen opens; without it the ordinary sentences and orders are used.
  - Analytics, GTM, Google Fonts and anything from another site: always the network, never cached
    (offline, the fonts fall back to the system font).

## Updates

`sw.js` and the manifest are never long-cached (netlify.toml). After a deploy, the next visit loads the new page
from the network at once (pages are network-first); the new service worker installs in the background, takes over,
and deletes the old version's files.

## Test locally

```
node tools/build-dist.js /tmp/dist && cd /tmp/dist && python3 -m http.server 8765
```
Open http://localhost:8765, then DevTools → Application: Manifest (installable, icons) and Service workers /
Cache storage. Tick "Offline" in the Network tab and reload: the game still loads, /run too.
