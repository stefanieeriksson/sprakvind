# Market pictures: the drawing style

Every picture in El Mercado is drawn in one style: the goods shops' shelves, the restaurant, the fix-it service and
the exotic animals. Since Dec 2026 no shop shows emoji on its shelf. When a shop gets a new item, room, thing, tool or
dish, it gets a drawing in this style too. This page says how to draw one so that it fits with the rest (for a person or
an AI).

## Where the drawings live

| File | What |
|---|---|
| `js/games/market-art.js` | The café, fruit & veg, pets & farm, household, stationer's; `goodsPic()` picks a drawing |
| `js/games/market-art-shops.js` | Furniture, office supplies, chemist's, clothes, toys & sports, the restaurant |
| `js/games/market-art-wild.js` | The exotic animal shop |
| `js/games/market-fix-art.js` | The fix-it service's rooms, things and tools (`FIX_ART`); defines the outline `FXO` |

A drawing is the inside of an SVG with `viewBox="0 0 64 64"`, kept as a string in `GOODS_ART` under a plain English
key (`'wall clock'`, `drumstick`). The code finds it like this, so the language files don't change:

- **Goods shops:** by the item's emoji, through `GOODS_EMO` (emoji → key, written without the U+FE0F variation
  selector).
  - `GOODS_LANG` overrides the emoji for one language, when that language's word for an emoji is a different thing
    (ja 🍊 is a mandarin).
  - `GOODS_PACK` overrides it for one pack (the furniture shop's lamp uses 💡, the light bulb's emoji).
- **The restaurant:** by the dish's or the change's key (`k` in the language file). `RESTO_ART` maps a key whose
  drawing has another name (`fish` → `'fish dish'`).
- **The fix-it service:** `"@key"` in the shop's `fix.e`, looked up in `FIX_ART`.

The small pictures on each shop's card on the start screen are picked by hand in `SHOP_ICONS`
(games/market-art-shops.js): the five drawings that show the shop best.

An item with no drawing falls back to its emoji. That still works, but it is now a gap to fill.

## The style

- **Canvas:** 64 × 64. Keep the object about 4 px clear of the edges (2 px at most for wide things), with no
  background. The shelf supplies the white card.
- **Outline:** every shape is outlined with `${FXO}`: a 2 px dark brown `#4a3b35` stroke, round joins, round caps.
  Inner detail lines are thinner (1.2–1.8 px), in the same brown or a darker shade of the fill.
- **Fills:** flat colours only, with no gradients, shadows, blur, filters, opacity or patterns. Shading is at most one
  lighter or darker shape of the same colour (a cheek, a belly, a fold), and the shine is a short white line.
- **Palette:** warm, friendly and fairly saturated, on a light game.
  - Reds: red `#e8636b`, deep red `#d64037`.
  - Yellows and oranges: yellow `#ffd34d`, gold `#ffcf4d`, orange `#ff9f45` / `#f08a3a`.
  - Greens and blues: green `#7cc46a`, dark green `#5aa469`, blue `#4c7fd1`, light blue `#7fc8ef`, pale blue
    `#cfeaf7`.
  - Pinks and purples: pink `#f28cb1`, purple `#9b7fd1`.
  - Browns: tan `#d9a35b`, wood `#b5773f` / `#c98a4f`, brown `#8a5a32`.
  - Neutrals: grey `#9aa3ad`, steel `#c8ccd4`, dark grey `#5b6472`, near-black `#3d3a3a`, white `#fff`, cream
    `#fff8ea`.
  - Reuse these before adding new colours.
- **Shapes:** simple and chunky, like a sticker or a children's picture book: rounded rectangles, ellipses and smooth
  curves. Draw only as much detail as it takes to recognise the thing at 26 px (the order list) and at 58 px (the
  shelf).
- **One object, no scene:** draw the thing itself. Add a small prop only when it is what tells look-alikes apart (the
  egg next to the hen, the shell the otter holds, the plate under a dish). Fix-it rooms are the exception: they are
  framed scenes made with `fxRoom(wall, floor, scene)`, so a bathroom never looks like a bath.
- **View:**
  - Objects: side or front on, or a gentle three-quarter (boxes, dice).
  - Long thin things (pens, tools, rackets, skis): tilted about 30–45° with `<g transform="rotate(…)">`.
  - Animals: whole and side on, or just the face where the face is how people know the animal (lion, bear, panda,
    koala, monkey, wolf, fox).
  - Food: in its dish or cup, side on.
- **Faces:** dot eyes (a small dark circle, sometimes with a white glint), a simple smile line, an optional pink
  cheek. Keep them friendly, never scary: no bared teeth or blood.
- **No text, letters, numbers or logos** in a drawing (it must work in every language), and no real brands or known
  characters.
- **One fixed colour per thing:** orders can name a colour ("a red sofa"), but the colour buttons do that job, so the
  drawing keeps one colour.

## Tell look-alikes apart

Players pick from a shelf of 12, so a drawing has to differ from its neighbours at a glance, by shape first and colour
second. Before drawing, list the items that could be confused with it, in the same shop and in the Mixed market. Then
give each one a clear difference: tea is a low cup, coffee a tall mug; the T-shirt is blue with short sleeves, the
shirt pale with a collar and buttons; the wolf is grey, the fox orange with white cheeks. Write the pair into the
file's header comment, where the other pairs are listed.

## Adding one

1. Draw it in the right file (above) and add its key to `GOODS_EMO` (or `RESTO_ART` / `fix.e`).
2. Look at it next to its neighbours: render the keys to a contact sheet with a few lines of Playwright, each key's
   `GOODS_ART` string inside a 72 px `<svg viewBox="0 0 64 64">` on the shelf's cream background.
3. Check that no shelf item falls back to its emoji: in every language, `goodsPic()` for each card in
   `shopItems(id)` should start with `<svg`.
4. Run `npx prettier --write` on the file and `node tools/check.js`.
