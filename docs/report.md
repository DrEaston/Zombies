# Part one report (spoilers)

Built for Dieter Studio #252, project #25, on top of the first prototype. Story direction by Curtis, Dec 16.

## Engine choice

Plain HTML, canvas and JavaScript, with no libraries or build step, so it opens by double-clicking. A much bigger game would probably move to an engine such as Godot. The rules (`src/sim.js`, `src/colony.js`) are separate from the drawing, so the design and numbers can be carried over. This is not a final engine decision.

## The story so far

1. Bring up to four people home, grow three kinds of tomato, and serve supper each night.
2. Once three people live there, the garden has given a harvest, and everyone has been fed two nights running, the house is attacked. Some of the bitten turn. Some do not.
3. At home, a notebook compares what everyone ate, drank and where they slept. Three explanations fit: a tomato, the tea, the rain barrel.
4. Someone who was spared found a lanyard in the garden. It wakes the lock on the Institute's records room; the order of the greenhouse rows opens it.
5. The files show how far the lab got. They rule out tea and water, and say it was something on the plate that lasts two suppers. They could not tell which tomato, because the canteen mixed them.
6. The test bench confirms the answer. A wrong guess costs a night.

Someone in a white coat wanders the map from the start. The game never points them out. A sealed room at the Institute opens only to that person's hand. Both are for part two.

## How the mystery stays fair

The protective tomato is not fixed. The game picks it at the attack, from the kinds that separate the safe from the turned in what the player actually served. So the player's own choices cause it, it changes between games, and nobody can look it up. If everyone always eats the same thing, the household swaps plates so there is something to compare. The tea and the rain barrel always fit too, until the lab's files rule them out.

## Zombies and pace

After trying it, Curtis found it hard to do anything without being attacked, and hard to get away. So:

- They stop and stare before they come, are slower than a walk by day, and grab before they hurt. Space always breaks a grab. They are quicker and see farther at night.
- Streets are quieter. The market, clinic, car park and Institute are the crowded places, and the Institute fills up more after the attack.
- Pressure comes at chosen moments. Pulling the car battery sets off an alarm that draws a crowd; notes warn about it, and going down returns you to just before it.
- Hunger drains half as fast, and you eat at supper. The game pauses after 30 seconds without input, except during the alarm or the attack.

## What was checked

- The tests in `tests/index.html` cover the rules, and play 400 different households to check that the notebook leaves three ideas at home and exactly one after the lab.
- A scripted player went from the first morning to the ending in a browser with key presses and buttons. An earlier run died once and carried on from the save.
- **No person has played part one yet.** Whether it is fun, fair or the right length is unknown.

## Known limits

- Keyboard and desktop only.
- People stay in the house; they do not work in the garden or walk around.
- People who turn cannot be brought back yet. That is part two.
- The files can be skipped: once the slide tray is found, a lucky guess at the bench still works.
- The infected steer simply and can get caught on corners.
- The west bank has yards, alleys, landmarks, a boathouse, a scrapyard, a pond and a stone circle (`src/west.js`), with scenery and animals drawn by `src/decor.js`. Eight painted stones are hidden there; the last one pays out a few supplies. None of it is needed for the story.
- The east bank (`src/east.js`, `src/decor-east.js`) has the Institute's trial plots and lawn camp, a chapel, a container yard, a fuller orchard and an autumn fair that never opened. Six plant labels written by Imre V. are hidden there, so the player knows something of the person before part two. A trial diary explains why the cure was never finished: crossing the plants by hand does not work.
- Art is drawn in code and sound is simple beeps; no music. The view is tilted: buildings, trees and people have height, and shadows turn and fade as the day passes. Real artwork and a game engine can come later; only `src/draw.js` and `src/decor.js` would need replacing.

## Open questions

1. Is the time before the attack long enough to care about anyone?
2. Does choosing suppers feel like a real decision?
3. Is the notebook too easy, or too much like homework?
4. The player is only ever scratched, never bitten. Should that mean something later?
