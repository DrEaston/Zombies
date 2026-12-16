# Prototype report (spoilers)

Built for Dieter Studio #252, project #25. One exploratory slice, not the start of a production game.

## Engine choice

Plain HTML, canvas and JavaScript, with no libraries or build step. It opens by double-clicking, which makes it quick to try and change. The cost: no editor, animation tools or asset pipeline, so a bigger game would probably move to an engine such as Godot. The rules in `src/sim.js` are separate from the drawing, so the design and numbers can be carried over. This is not a final engine decision.

## What is in it

- One neighborhood with 13 named places, two creek banks and three crossings. Any one crossing can be missed.
- Five plants that regrow, 26 things to search, four recipes, and hunger, health and stamina.
- 25 infected who see, hear, chase and lose track of you. You can run, hide, shove or distract them, never kill them.
- The Halden Institute has two ways in, each needing a different item, then an inner door that needs a car battery. Notes around the map hint at all three.
- A goals checklist with a hint for the next one, tips that appear when first useful, and signposts. Goals can be done in any order.
- The mystery: the infected go calm near the teal-flowered tomatoes.

## What was checked

- The tests in `tests/index.html` cover the rules, that every item can be reached, and both routes to the ending.
- A scripted player finished the game in a browser using key presses, with the infected active.
- **No full playtest yet.** Curtis has tried the first version briefly. Whether it is fun, fair or the right difficulty is unknown.
- **Length is a guess.** Walking to everything takes about 13 minutes in the tests, but someone who already knows the route can finish in a little over a minute. A first run should land somewhere between.

## Changed after first feedback

Curtis said it looked good but a little bland, that the instructions were unclear, and that there was no list of goals at the start. The art was redrawn and the goals, tips and signposts added.

## Known limits

- Keyboard and desktop only.
- The infected steer simply and can get caught on corners.
- Art is drawn in code and sound is simple beeps; no music.
- Time stops while you cook or read.

## Open questions

1. Is wandering and foraging fun by itself, or does it need more surprises?
2. Should the lab take longer to reach, or is a short secret fine?
3. Should hunger push harder?
4. Is "you cannot kill them" satisfying, or does it need the cure in hand sooner?
5. Top-down like this, or a tilted view?
