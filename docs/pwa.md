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
    its words and its small extra files (Three in a row, the first round, Signs, Verbs). Other languages are kept the
    same way the first time they are picked.
  - Voiced sentences and Market orders are big (2–3 MB a language), so they are not fetched ahead: a pack's or shop's
    file is kept once it has been used online, until the next deploy. Without it the ordinary ones are used.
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
