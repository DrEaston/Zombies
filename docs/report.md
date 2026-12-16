# Part one report (spoilers)

Built for Dieter Studio #252, project #25, on top of the first prototype. Story direction by Curtis, Dec 16.

## Engine choice

Plain HTML, canvas and JavaScript, with no libraries or build step, so it opens by double-clicking. A much bigger game would probably move to an engine such as Godot. The rules (`src/sim.js`, `src/colony.js`) are separate from the drawing, so the design and numbers can be carried over. This is not a final engine decision.

## The story so far

1. Bring up to four people home, grow three kinds of tomato, and serve supper each night.
2. From the third night, with three people home, the house is attacked. Some of the bitten turn. Some do not.
3. A notebook compares what everyone ate, drank and where they slept. One kind of tomato explains it.
4. The test bench at the Halden Institute confirms it. A wrong guess costs a night.

Someone in a white coat wanders the map from the start. The game never points them out. A sealed room at the Institute opens only to that person's hand. Both are for part two.

## How the mystery stays fair

The protective tomato is not fixed. The game picks it at the attack, from the kinds that separate the safe from the turned in what the player actually served. So the player's own choices cause it, it changes between games, and nobody can look it up. If everyone always eats the same thing, the household swaps plates so there is something to compare. The false leads (tea, rain barrel, sleeping by the door) are always contradicted by someone.

## What was checked

- The tests in `tests/index.html` cover the rules, and play 400 different households to check that the notebook fits exactly one answer.
- A scripted player went from the first morning to the ending in a browser with key presses and buttons. It died once on the way and carried on from the save.
- **No person has played part one yet.** Whether it is fun, fair or the right length is unknown.

## Known limits

- Keyboard and desktop only.
- People stay in the house; they do not work in the garden or walk around.
- People who turn cannot be brought back yet. That is part two.
- The infected steer simply and can get caught on corners.
- Art is drawn in code and sound is simple beeps; no music.

## Open questions

1. Is three days long enough to care about anyone?
2. Does choosing suppers feel like a real decision?
3. Is the notebook too easy, or too much like homework?
4. The player is only ever scratched, never bitten. Should that mean something later?
