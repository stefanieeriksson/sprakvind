# Game tiles: the drawing style

Every activity in the top bar has a full-colour tile instead of a line icon (Dec 2026). When a game gets a tile, or a
tile is redrawn, it is drawn in this style so that it fits with the rest. This page says how to draw one (for a person
or an AI). The Market's shelf pictures have their own page: `docs/market-art.md`.

## Where the tiles live

A tile is the `art` field of the game's `game('<id>', {...})` call, at the end of its own file in `js/games/`
(core/games.js lists the fields). It is the inside of an SVG with `viewBox="0 0 64 64"`, its own background included.
`gameSVG(id)` gives the tile, or the old line icon (`icon`) when a game has no tile yet.

The same drawing shows in three places, so it has to work at all three sizes:

| Where | Size |
|---|---|
| The top bar (`#tabs`) | 34 px, corners 9 px; a white ring when it is the open game |
| The pack picker's "Play now" row (`.pnb`) | 40 px, corners 11 px |
| The welcome screen (`.welj`) | larger |

The top bar is black (`#121212`, css/18-header-black.css), so a tile always sits on black.

## Why the tiles work

- **Each tile is a little place, not a symbol.** The background tells you where you are: sky and grass for Trains,
  a wooden desk for Study Hall, green felt for Casino, a town map for Delivery.
- **One big hero object.** It fills about 60–70% of the square and uses flat colour, with 3–4 colours at most.
  Trains has a dark outline; others have none.
- **One small touch of life**, like the lamp glow on Study Hall, the shine on Verbs, the one amber or coral block in a grid.
- **Every tile has its own colour**, so you can tell them apart at 34 px on the black bar. A new tile picks a
  background colour that no other tile uses (the table below).
- **Nothing thin and no text.** A line icon on grey looks out of place next to the tiles.

## How to draw one

1. **Background first:** `<rect width="64" height="64" fill="…"/>`, a mid-tone or deep colour from the free list. A
   place can add one more band (grass, a road, a desk edge), as Trains does.
2. **The hero object**, centred, about 38–44 units across. Flat fills, no gradients except a quiet one in the
   background.
3. **Outline or not:** pick one for the whole tile. With an outline, use `#1c1830` at stroke width 1.6–2.
4. **The touch of life:** a soft circle of light at `opacity .2–.3` in a corner, or one white shine streak
   (`stroke="#fff"`, round caps, `opacity .6–.85`).
5. **Sizes:** no stroke under 1.2 and no detail smaller than about 3 units: at 34 px one unit is about half a pixel.
6. **Ids:** a gradient or clip path needs an id that starts with the game's id (`dlv-sky`, say), because every
   tile is on the same page.

## Colours

The shared warm colours, used across tiles and the Market: red `#d9452f` / `#e0473a`, yellow `#ffd34d`, blue
`#4c7fd1`, green `#7cc47a`, cream `#fff3dd` / `#fff8ea`, light sky `#bfe6ff`, wood `#8a5a32`, outline `#1c1830`.

Backgrounds already taken:

| Tile | Background |
|---|---|
| Pocket pet | navy `#2b3f70` |
| Arcade | bright blue `#29adff` |
| Casino | teal felt `#1b7d80` |
| El Mercado | cream `#fff3dd` |
| Trains | sky `#7cc7ff` with grass |
| Witness | wood frame `#8a6238` |
| Study Hall | walnut `#5a3820` |
| Garden | moss `#4a6640` |
| Word Hunt | deep plum `#2e2238` (the grid in Lagoon colours, Dec 2026) |
| Verbs | near black `#1d1e24` |
| Pairs (Test mode) | cornflower blue `#5b84dc` with a yellow meadow |
| Delivery (Test mode) | pale town green `#cfe8b0` (Delivery's own map) |
| Preview (Admin) | lavender `#6d5a8c` |
| Coverage (Admin) | ochre `#d99a2b` |

Still free: orange, rose, slate. A very dark background blends into the black bar: the tile's edge disappears and
the drawing seems to float (Verbs, Word Hunt). That works only when the drawing itself is bright.

## Checking a new tile

Look at it at 34 px in the black bar, next to all the others: can you tell what it is, and does it stand out from its
neighbours? Then look at it large: is there anything thin, any text, or more than four colours?
