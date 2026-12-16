// The neighborhood: tiles, buildings, areas, things to find. Static; anything that changes lives in the sim state.
(function (root) {
  'use strict';
  const W = 100, H = 76;
  const T = { GRASS: 0, ROAD: 1, PATH: 2, DIRT: 3, WATER: 4, BRIDGE: 5, FLOOR: 6, LAB: 7, TALL: 8,
    WALL: 20, FENCE: 21, TREE: 22, RUBBLE: 23, HEDGE: 24 };
  const solidTile = t => t >= 20 || t === T.WATER;
  const opaqueTile = t => t === T.WALL || t === T.TREE || t === T.HEDGE;

  function build() {
    const tiles = new Uint8Array(W * H);
    const set = (x, y, t) => { if (x >= 0 && y >= 0 && x < W && y < H) tiles[y * W + x] = t; };
    const get = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? T.TREE : tiles[y * W + x];
    const rect = (x, y, w, h, t) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, t); };
    const ring = (x, y, w, h, t) => {
      for (let i = x; i < x + w; i++) { set(i, y, t); set(i, y + h - 1, t); }
      for (let j = y; j < y + h; j++) { set(x, j, t); set(x + w - 1, j, t); }
    };
    const buildings = [];
    const building = (name, x, y, w, h, floor, doors, color) => {
      rect(x, y, w, h, floor); ring(x, y, w, h, T.WALL);
      doors.forEach(([dx, dy]) => set(dx, dy, floor));
      buildings.push({ name, x, y, w, h, color, doors });
    };

    // Ground
    rect(0, 0, W, H, T.GRASS);
    const tall = [[18, 20, 8, 3], [46, 12, 8, 6], [50, 40, 6, 9], [63, 25, 12, 7], [84, 25, 9, 7], [24, 54, 7, 8], [62, 48, 10, 5], [4, 50, 10, 5]];
    tall.forEach(r => rect(...r, T.TALL));
    rect(4, 35, 92, 3, T.ROAD);
    rect(29, 6, 3, 64, T.ROAD);
    rect(81, 24, 3, 43, T.ROAD);
    rect(33, 14, 34, 1, T.PATH);
    rect(13, 32, 2, 3, T.PATH);
    rect(32, 61, 34, 1, T.PATH);
    rect(15, 51, 1, 12, T.PATH);
    rect(34, 59, 18, 12, T.ROAD); // car park

    // Creek, then its three crossings. The main road bridge is down.
    const creek = y => 57 + Math.round(2 * Math.sin(y / 8));
    for (let y = 0; y < H; y++) rect(creek(y), y, 4, 1, T.WATER);
    for (let y = 35; y < 38; y++) { set(creek(y), y, T.RUBBLE); set(creek(y) + 3, y, T.RUBBLE); }
    [[14, 2], [48, 1], [61, 2]].forEach(([y, n]) => {
      for (let j = y; j < y + n; j++) for (let x = creek(j) - 2; x < creek(j) + 6; x++) set(x, j, T.BRIDGE);
    });

    // West bank
    building('Your house', 8, 24, 11, 9, T.FLOOR, [[13, 32], [18, 28]], '#7b5a4a');
    building('Blue house', 37, 23, 12, 9, T.FLOOR, [[43, 31], [37, 27]], '#4d6577');
    building('Corner market', 7, 40, 17, 10, T.FLOOR, [[15, 40], [16, 40], [23, 45]], '#8a6a3c');
    building('Brick house', 35, 42, 13, 9, T.FLOOR, [[35, 46], [41, 42]], '#7d4a45');
    ring(36, 4, 17, 8, T.FENCE); rect(37, 5, 15, 6, T.DIRT); // allotments
    [[44, 11], [45, 11], [36, 7], [52, 8]].forEach(([x, y]) => set(x, y, T.DIRT));
    rect(6, 6, 16, 11, T.DIRT); // playground

    // East bank
    building('Clinic', 65, 39, 13, 9, T.FLOOR, [[77, 43], [70, 39]], '#5c7f78');
    building('Depot', 86, 40, 10, 13, T.FLOOR, [[86, 45], [90, 52]], '#6a6a72');
    building('Greenhouse', 64, 8, 9, 11, T.DIRT, [[64, 14]], 'glass');
    building('Halden Institute', 72, 5, 23, 18, T.LAB, [[82, 22], [83, 22], [72, 13]], '#59636b');
    for (let y = 6; y < 22; y++) { set(79, y, T.WALL); set(87, y, T.WALL); }
    set(79, 13, T.LAB); set(79, 18, T.LAB); set(87, 9, T.LAB);
    ring(64, 55, 15, 15, T.HEDGE); // orchard
    [[64, 61], [64, 62], [78, 60], [71, 55], [70, 69]].forEach(([x, y]) => set(x, y, T.GRASS));

    // Scattered trees, never on roads, paths or in buildings. Fixed pattern, so every run has the same map.
    const hash = (x, y) => { let n = (x * 374761393 + y * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
      if (get(x, y) !== T.GRASS) continue;
      const woods = x < 27 && y > 52;
      if (hash(x, y) < (woods ? 0.17 : 0.035) && (x + y) % 2 === 0) set(x, y, T.TREE);
    }
    rect(12, 61, 7, 5, T.DIRT); // campsite clearing
    for (let i = 0; i < W; i++) { for (const y of [0, 1, H - 2, H - 1]) set(i, y, T.TREE); }
    for (let j = 0; j < H; j++) { for (const x of [0, 1, W - 2, W - 1]) set(x, j, T.TREE); }

    const things = [];
    const add = (kind, x, y, more) => things.push(Object.assign({ id: things.length, kind, x, y }, more));
    const plant = (item, list) => list.forEach(([x, y]) => add('plant', x, y, { item }));
    const box = (look, x, y, loot) => add('box', x, y, { look, loot });
    const note = (x, y, title, text) => add('note', x, y, { title, text });

    plant('tomato', [[38, 6], [40, 6], [42, 6], [38, 9], [40, 9], [66, 10], [66, 12], [70, 10], [70, 16]]);
    plant('sunleaf', [[47, 6], [49, 6], [49, 9], [25, 27], [75, 33], [67, 34]]);
    plant('mushroom', [[8, 58], [11, 69], [20, 57], [22, 67], [7, 65], [53, 44], [90, 60], [88, 69]]);
    plant('frostberry', [[20, 18], [52, 20], [53, 66], [88, 33], [74, 51]]);
    plant('apple', [[67, 58], [71, 58], [75, 58], [67, 62], [71, 63], [75, 62], [67, 66], [74, 67], [34, 18]]);

    add('stove', 10, 25, { look: 'stove' });
    add('stove', 15, 63, { look: 'fire' });
    add('stove', 73, 60, { look: 'fire' });
    add('stove', 46, 24, { look: 'stove' });

    box('cupboard', 16, 25, { beans: 1, water: 2, wood: 2 });
    box('crate', 20, 31, { wood: 2, can: 1 });
    box('cupboard', 39, 24, { water: 2, bandage: 1 });
    box('cupboard', 47, 29, { beans: 1, can: 1 });
    box('shelf', 9, 43, { beans: 2 });
    box('shelf', 12, 43, { water: 3 });
    box('shelf', 9, 47, { can: 2, beans: 1 });
    box('shelf', 19, 47, { water: 1, wood: 2 });
    box('cupboard', 46, 44, { bandage: 1, water: 1 });
    box('cupboard', 37, 49, { wood: 3, can: 1 });
    box('crate', 51, 5, { water: 2, wood: 1 });
    box('tent', 13, 62, { keycard: 1, can: 1 });
    box('crate', 18, 64, { wood: 3, beans: 1 });
    box('car', 37, 60, { water: 1 });
    box('car', 42, 60, { battery: 1, can: 1 });
    box('car', 47, 66, { bandage: 1, beans: 1 });
    box('car', 38, 67, { wood: 1 });
    box('car', 24, 36, { water: 1, can: 1 });
    box('car', 81, 55, { beans: 1 });
    box('shelf', 67, 41, { bandage: 2 });
    box('shelf', 74, 46, { bandage: 1, water: 2 });
    box('crate', 94, 42, { crowbar: 1 });
    box('crate', 88, 50, { wood: 3, can: 2 });
    box('shelf', 94, 47, { beans: 2, water: 1 });
    box('cupboard', 74, 7, { bandage: 1, water: 1 });
    box('cupboard', 85, 20, { can: 1, bandage: 1 });

    note(12, 28, 'Note on your own table', 'Day 41. Cupboards nearly bare. The allotments up the north path might still be growing, and there is the market across the road.\n\nWalk, don\'t run. They hear running.');
    note(43, 8, 'Allotment logbook', 'Plot 9: somebody from the Institute keeps asking for cuttings of my odd tomatoes, the ones with the teal flowers. Took a whole tray over the footbridge.\n\nFunny thing. The sick ones never come down that row.');
    note(45, 49, 'Letter under a door', 'Imre, if you get this: we could not stay in the building. The front is boarded and I have the only pass. We are camping in the south-west woods until the roads clear. Please water the plants.');
    note(68, 46, 'Clinic whiteboard', 'INTAKE STOPPED.\nPatients go quiet, then restless, then they wander. Not one has died of it.\nThey are still warm. They are still in there.');
    note(89, 42, 'Depot job sheet', 'Boarded up the Institute\'s front entrance, top of the east road. Left the crowbar in the crate by the back wall in case they change their minds.');
    note(68, 12, 'Greenhouse tag', 'LINE 12, TEAL. Do not prune.\nThey stood at the glass all night and did not knock. They were only looking at the flowers.');
    note(76, 10, 'Reception memo', 'All staff: the plants in the greenhouse are not decoration. Whoever is eating them, please stop.');
    note(39, 46, 'Garage reminder', 'Pulled the good battery before the others could strip it. It is in the boot of the car in the south car park, top row. If we ever get the Institute lights back on, that is how.');
    note(83, 8, 'Torn lab diary', 'It lets go of them near the flowers. Only for a while, and only near. If we could make it last, I think they would wake up.');
    add('bench', 91, 11, {});

    add('gate', 82, 22, { needs: 'crowbar', tiles: [[82, 22], [83, 22]], text: 'The front doors are boarded shut. Something to pry with would do it.' });
    add('gate', 87, 9, { needs: 'battery', hides: { x: 88, y: 6, w: 6, h: 16 }, tiles: [[87, 9]], text: 'A sliding door with no power. The emergency terminals would take a car battery.' });
    add('gate', 72, 13, { needs: 'keycard', tiles: [[72, 13]], text: 'A heavy door with a dead-looking card reader. One green light.' });

    things.forEach(t => { if (get(t.x, t.y) === T.TREE) set(t.x, t.y, T.GRASS); });

    const solids = new Set();
    things.forEach(t => {
      if (t.kind === 'box' || t.kind === 'stove' || t.kind === 'bench') {
        solids.add(t.y * W + t.x);
        if (t.look === 'car' || t.kind === 'bench') solids.add(t.y * W + t.x + 1);
      }
    });

    // Furniture: solid, only for looks. [look, x, y, width, height]
    const props = [['table', 12, 28, 1, 1], ['bed', 9, 30, 2, 1], ['sofa', 40, 29, 2, 1], ['table', 42, 26, 1, 1], ['aisle', 13, 47, 3, 1], ['aisle', 18, 42, 3, 1],
      ['bed', 37, 44, 2, 1], ['table', 39, 46, 1, 1], ['sofa', 43, 48, 2, 1], ['bed', 70, 43, 2, 1], ['bed', 70, 45, 2, 1], ['pallet', 88, 46, 2, 1], ['pallet', 92, 48, 2, 1],
      ['desk', 75, 16, 2, 1], ['desk', 81, 14, 2, 1], ['desk', 83, 18, 2, 1], ['desk', 89, 17, 2, 1], ['desk', 90, 7, 2, 1]
    ].map(([look, x, y, w, h]) => ({ look, x, y, w, h }));
    props.forEach(p => { for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) solids.add((p.y + j) * W + p.x + i); });

    const signs = [[26, 33, ['Allotments ↑', 'Car park ↓']], [18, 38, ['Corner market ↓']], [34, 16, ['Allotments ↑', 'Footbridge →']], [54, 39, ['BRIDGE OUT', 'Crossings ↑ ↓']],
      [33, 58, ['Orchard →', 'Woods ←']], [79, 34, ['Institute ↑', '← Clinic   Depot →', 'Orchard ↓']]].map(([x, y, lines]) => ({ x, y, lines }));
    signs.forEach(s => { if (get(s.x, s.y) === T.TREE) set(s.x, s.y, T.GRASS); });

    const areas = [
      ['Your house', 8, 24, 11, 9], ['The allotments', 36, 4, 17, 8], ['Playground', 6, 6, 16, 11],
      ['Blue house', 37, 23, 12, 9], ['Corner market', 7, 40, 17, 10], ['Brick house', 35, 42, 13, 9],
      ['South-west woods', 2, 53, 25, 21], ['Car park', 34, 59, 18, 12], ['Clinic', 65, 39, 13, 9],
      ['Depot', 86, 40, 10, 13], ['The orchard', 64, 55, 15, 15], ['A greenhouse, still growing', 64, 8, 8, 11],
      ['Halden Institute', 73, 5, 22, 18]
    ].map(([name, x, y, w, h]) => ({ name, x, y, w, h }));

    const infected = [[10, 10], [18, 13], [40, 27], [12, 45], [20, 43], [17, 48], [28, 46], [42, 46], [21, 60], [40, 64], [46, 62], [49, 69],
      [52, 36], [68, 43], [73, 42], [75, 36], [82, 40], [90, 45], [91, 49], [78, 29], [87, 27], [70, 65], [84, 62], [83, 12], [75, 19]];

    return { W, H, T, tiles, get, buildings, things, solids, props, signs, areas, infected, start: { x: 13.5, y: 29.5 },
      bloom: { x: 61, y: 6, w: 12, h: 15 }, solidTile, opaqueTile, hash };
  }
  root.World = { build, T, W, H };
})(typeof globalThis !== 'undefined' ? globalThis : this);
