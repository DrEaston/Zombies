# Zombie Game (working title)

A small, original tilted-view survival prototype. Find survivors in a ruined neighborhood, grow food for them, get through the night they come for you, and work out why some people were spared.

## Play

Download or clone this repository and open `index.html` in a desktop browser. Nothing to install, and it works offline. You need a keyboard.

| Key | Does |
| --- | --- |
| WASD or arrows | Move |
| Shift | Run (they hear it) |
| C, held | Sneak; hidden in tall grass |
| E | Talk, pick, plant, read, open, cook; hold to search |
| Space | Shove |
| Q | Throw a rattle can to draw them away |
| Click an item | Eat or use it |
| J / P / M | Goals and notes / pause / sound |

Each day ends when you serve supper at your table. Mornings and cooking fires save your progress in that browser. If you go down, you return to the last save.

## The rebuild: Ninety-One Days

`city/index.html` is a new version in progress, with a new look and its own save. Ready so far: the home street, June, the house, garden and roof, the Last Bowl noodle bar, then Market Street with Teo's garage, a parking garage and the Starlight cinema, then the canal with Mara's clinic, a narrowboat and the footbridge to the Institute. There are fifteen strange plants, and something to find in nearly every parked car. The game above is unchanged.

Its checks are in `city/tests.html`. To run the story through the real menus, open the game, load `playthrough.js` from the browser console and call `playthrough()`; this replaces that browser's save.

## Test

Open `tests/index.html` in a browser. It runs every test and shows the result.

## More

- [Playtest checklist](docs/playtest.md)
- [Prototype report](docs/report.md): engine choice, what works, open questions (spoilers)

All art and sound is placeholder, made in code. The plants and remedies are fictional.
