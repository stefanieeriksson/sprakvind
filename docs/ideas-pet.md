# Ideas: new content for the Pocket pet

A to-do list of ideas, not a plan (Stefanie, 15 Dec 2026). Nothing here is built. Needed: **both more content and more
sentences**. It started with her husband being tired of taking Pixel swimming.

## Why it repeats today

- 40 wishes with 89 sentences per language, 2–3 per wish. Easy has only 9 wishes with 3 sentences each (27 in all).
- On Easy only washing and swimming fill the Clean meter, so a dirty pet keeps asking for those two.
- Nothing stops the same wish from coming twice in a row (`pickNeed` in js/games/pet.js only looks at the meters).
- "What did you do today?" (`did`) has only 8 stories.

## She likes

1. **Pack the bag.** The pet is going somewhere and says what it needs, and what it doesn't: "Vi ska tälta! Jag behöver en
   filt, men inte den som kliar." You pack things from your word packs.
2. **Look what I found!** The pet comes home with something and describes it; you guess what it is. The things come from
   the word packs.

## Maybe

3. **Outings.** Grandma's, camping, the vet, the train: a short visit with its own wishes and background. Could be the
   frame for "Pack the bag".
4. **The pet doesn't say what it means.** "Jag är inte trött. Jag vilar bara ögonen. Sedan i morse." (It wants to sleep.)
   Hidden meaning, for players who are Following or At home (the steps in docs/first-round.md).

## Smaller fixes that came up (not decided)

- No wish comes back until the pet has asked for a few others.
- About 10 sentences per wish instead of 2–3 (about 400 per language): a Gemini job, needs its own recipe.
- More `did` stories, with a twist.
