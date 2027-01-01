# Theme ideas, filed away

Themes that were drawn and tried out (17 Dec 2026), to pick up again later, for any game. What Stefanie said about each, and where
it is. A removed one can be read with `git show <commit>:<file>`. New on 1 Jan 2027, in Verbs: Heist and Mosaic (docs/verbs.md).

| Theme | What she said | Where it is |
| --- | --- | --- |
| **Alien**: a strange planet, a crashed ship, a glowing lake, plants with teeth, three stones | "I kind of like the alien theme" | Word Hunt, start page and game: `hpWorld` in js/games/hunt-art.js |
| **Haunted house**: lit windows with a ghost, a cat, a skeleton with tea; the parlour as a room | "I like the haunted house theme as well" | Word Hunt (left Verbs on 1 Jan 2027): `vaManor`, `vaParlour` in js/games/verbs-art.js |
| **Lab v3**: stone wall, window with the moon, flowing glass pipes, a squid in a jar | Her order: v2's room without coils and water heater, v1's flowing liquids, not too many flasks, no buildings outside | Word Hunt, start page; in a game as "Lab v3" in v4's colours (`hpInV4`): `hpNight` in js/games/hunt-art.js |
| **Lab v4**: Lab v2 without the coils and their lightning | Her next step for the lab theme (18 Dec 2026); no tagline (v2 neither) | Word Hunt, start page and game ("Lab v4"): `hpCellar(false)` in js/games/hunt-art.js |
| **Lab v2**: a cellar with electric arcs | A little too dark, "too creepy in a way"; the thing in the jar is cool; not the coils, unsure about the water heater | Word Hunt, start page: `hpCellar` in js/games/hunt-art.js |
| **Lab v1**: things with faces, a rat in goggles | "A little too cute"; liked how the liquids flow | Word Hunt, start page: `hpLab` in js/games/hunt-art.js |
| **Undercover alien**: planets, a doughnut, an alien with a false moustache | Too cute; replaced by Alien in Word Hunt | Removed from Verbs on 1 Jan 2027: `git show 0b5bab0:js/games/verbs-art.js` (`vaGalaxy`, `vaBridge`) |
| **Fantasy**: a treasure map; an inn with a sleeping dragon; blocks of carved stone | Off the short list | Verbs: `vaMap`, `vaInn` in js/games/verbs-art.js. Word Hunt's version with the stone blocks: commit `ac76a4a` |
| **Time travel**: an agency with posters of other centuries; a machine with a clock that runs backwards | Off the list for Word Hunt | Verbs: `vaAgency`, `vaMachine` in js/games/verbs-art.js. Word Hunt's version: commit `caa4fdd` |

## What we learned

- A theme is a place, not colours in boxes and not a mechanism: the choices of a start page are places in one drawn picture.
- In a game the words come first: the picture behind it is dark, faint and still.
- It is for adults and teenagers. Faces on things make it cute; a dark room with sharp lightning makes it creepy.
- Blocks, colours and theme are three separate choices. Block styles: plain, alien (screens), lab (glass), haunted house (wood);
  css/34-three.css. She likes the alien and the lab blocks, and Alien's colours on all of them.

## Word Hunt's icon (18 Dec 2026)

Replaced on 20 Dec 2026 (her pick): a 4 × 4 grid of word blocks in Lagoon colours (white and aqua, one coral block, three just
cleared) on deep plum, in the `art` of Word Hunt's `game()` call in js/games/three.js; how tiles are drawn: docs/tile-art.md.
The flask below was the icon until then.

Lab v2's round flask with blue liquid and a bent glass tube, on the lab's stone wall (`HP_ICON`, removed), drawn
from her crop of Lab v2. Before it, a ringed planet (alien theme) that she dropped when she turned to the lab theme. Turned down on
the way: anything with a letter (a W), eyes, tentacles, a beam, blocks in a row, an object and a block together, a scene behind
the thing, a frame round the tile, gloss and shine. What worked: one thing, drawn like the game's own picture, filling the tile.

## Not drawn yet

Explorers, space, a heist; as a frame round several games: an amusement park, a cinema or B-movie studio.
