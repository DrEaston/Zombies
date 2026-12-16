// The west bank, filled in: yards, alleys, landmarks and small finds. Runs near the end of World.build.
// New things are added after all the older ones, because saves remember things by number.
(function (root) {
  'use strict';
  // Shared by west.js and east.js: what the two banks use to place scenery.
  root.Kit = function (tools) {
    const { T, get, set, add } = tools, scenery = [];
    const put = (look, x, y, w, h, more) => scenery.push(Object.assign({ look, x, y, w: w || 1, h: h || 1, solid: true }, more));
    const flat = (look, x, y, w, h) => put(look, x, y, w, h, { solid: false, flat: true });
    const soft = (look, x, y, w, h) => put(look, x, y, w, h, { solid: false });
    const clear = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (get(i, j) === T.TREE) set(i, j, T.GRASS); };
    const gaps = (list, t) => list.forEach(([x, y]) => set(x, y, t === undefined ? T.GRASS : t));
    const look = (x, y, text) => add('look', x, y, { look: 'spot', text }); // something in the scenery worth a closer look
    return Object.assign({ scenery, put, flat, soft, clear, gaps, look }, tools);
  };

  root.West = function ({ T, set, rect, ring, building, add, box, note, put, flat, soft, clear, gaps, look }) {
    const areas = [];

    // Playground: grass again, with worn ground only where children ran.
    rect(6, 6, 16, 11, T.GRASS); rect(10, 8, 6, 4, T.DIRT);
    ring(5, 5, 18, 13, T.FENCE); gaps([[13, 17], [14, 17], [22, 11], [9, 5]]);
    rect(13, 12, 1, 8, T.PATH); rect(13, 19, 16, 1, T.PATH); clear(12, 18, 18, 3);
    put('slide', 7, 8, 2, 1); put('seesaw', 17, 10, 2, 1); put('roundabout', 18, 14, 2, 2); put('bench', 7, 12, 2, 1); put('springer', 10, 14);
    put('oak', 20, 7); look(20, 7, 'A treehouse, with a rope pulled up out of reach. A sign says NO GROWN-UPS. Under it, newer: EXCEPT NICE ONES.');

    // Water tower
    clear(23, 6, 6, 8); ring(23, 7, 6, 6, T.FENCE); gaps([[28, 9], [23, 8], [23, 9], [23, 10], [23, 11]]);
    put('tower', 25, 9, 2, 2); look(25, 10, 'LARKFIELD, in letters taller than you are. Somebody has climbed up and added: STILL HERE.');
    box('crate', 24, 8, { beans: 1, can: 1 }); areas.push(['Water tower', 23, 7, 6, 6]);

    // The school bus that never got past the corner
    clear(26, 15, 8, 5); put('bus', 28, 16, 4, 2); box('bag', 27, 18, { bandage: 1, water: 1 }); flat('papers', 32, 18, 2, 1);
    look(31, 17, 'Route 4. The sign inside says PLEASE STAY SEATED. All the windows on the far side are open, and nobody is hurt, and nobody is here.');

    // Your house
    clear(2, 23, 6, 12); put('shed', 3, 24, 2, 2); soft('laundry', 4, 28, 3, 1); put('woodpile', 6, 31); put('barrel', 19, 31); put('mailbox', 16, 34); put('scarecrow', 23, 23);
    rect(8, 34, 4, 1, T.FENCE); flat('flowers', 9, 33, 3, 1); flat('flowers', 16, 33, 2, 1); put('birdbath', 5, 33);

    // The street
    put('barricade', 4, 35, 1, 3); [[21, 34], [35, 34], [51, 38], [12, 38], [33, 39]].forEach(([x, y]) => { set(x, y, T.GRASS); put('lamp', x, y); });
    put('hydrant', 24, 34); flat('puddle', 17, 36, 2, 1); flat('puddle', 39, 35, 2, 1); flat('manhole', 23, 37); flat('papers', 44, 37, 2, 1); flat('leaves', 32, 33, 2, 1); flat('leaves', 26, 38, 2, 1);

    // Corner market: a forecourt and a back alley
    rect(4, 38, 3, 12, T.PAVE); rect(7, 38, 17, 2, T.PAVE); clear(2, 38, 2, 12);
    put('dumpster', 4, 43, 2, 1); put('pallets', 4, 47); put('bins', 6, 40); put('crates', 6, 45); flat('puddle', 5, 45); flat('papers', 5, 41);
    put('vending', 24, 46); put('carts', 4, 39, 2, 1); put('cart', 11, 38); set(24, 38, T.PAVE); put('phone', 24, 38);
    look(24, 38, 'You pick it up without thinking. It hums. There is nobody there, but it hums.');
    areas.push(['Market alley', 4, 40, 3, 10]);

    // Larkfield Square
    rect(24, 39, 5, 11, T.PAVE); put('fountain', 26, 43, 2, 2); put('bench', 25, 40, 2, 1); put('bench', 26, 48, 2, 1); put('planter', 28, 41); put('planter', 28, 46); put('planter', 24, 49); put('board', 28, 39);
    flat('chalk', 24, 41, 1, 3); flat('leaves', 25, 46, 2, 1);
    note(27, 39, 'Notices in the square', 'LOST: gray cat, answers to Minister. Does not answer, really.\n\nCHOIR is cancelled. CHESS is cancelled. JAM is not cancelled.\n\nINSTITUTE OPEN DAY. Come and see what we are growing! Children welcome. (Somebody has drawn a tomato with a smile, and somebody else has given it glasses.)');
    look(26, 44, 'Dry, and full of wishes. You leave the coins where they are.');
    areas.push(['Larkfield Square', 24, 39, 5, 11]);

    // Blue house: a back garden round the Goldies, and hedges in front
    clear(36, 17, 14, 6); rect(37, 18, 12, 4, T.GRASS); ring(36, 17, 14, 6, T.FENCE); gaps([[42, 17], [43, 17], [36, 20], [49, 19]]); rect(38, 20, 9, 1, T.DIRT);
    put('hives', 47, 18, 2, 1); put('birdbath', 40, 18); soft('laundry', 37, 22, 3, 1); rect(36, 22, 14, 1, T.GRASS); put('shed', 45, 21, 2, 1); flat('flowers', 38, 18, 2, 1); flat('flowers', 44, 18, 2, 1);
    look(47, 18, 'The bees are fine. The bees have not noticed anything.');
    clear(36, 32, 13, 3); rect(37, 33, 5, 1, T.HEDGE); rect(45, 33, 4, 1, T.HEDGE); rect(43, 32, 1, 3, T.PATH); flat('flowers', 38, 32, 3, 1); flat('flowers', 45, 32, 3, 1); put('bins', 35, 24); put('trike', 41, 32);

    // Riverside: the boathouse and its jetty
    building('Boathouse', 50, 24, 5, 5, T.FLOOR, [[52, 28], [50, 26]], '#5e6f63'); clear(49, 23, 7, 13); for (let x = 54; x < 58; x++) set(x, 31, T.BRIDGE); rect(52, 29, 1, 2, T.PATH); rect(52, 31, 2, 1, T.PATH);
    box('cupboard', 53, 25, { can: 1, wood: 2 }); put('netting', 54, 33); flat('boat', 56, 32, 2, 1); put('bench', 50, 32, 2, 1);
    look(57, 31, 'A rowing boat, tied with a very good knot. Both oars are gone.');
    note(51, 27, 'Boat hire ledger', 'Tuesday: nobody. Wednesday: nobody.\n\nThursday: one, in a white coat, both ways, with a crate of seedlings under a wet cloth. Paid for a whole day. Talked to the seedlings.\n\nFriday: the same again. I have stopped charging.');
    areas.push(['Boathouse', 50, 24, 5, 5], ['The jetty', 52, 29, 6, 4]);

    // Brick house: a front path, a side alley and a scrapyard behind
    clear(32, 38, 17, 20); rect(41, 38, 1, 4, T.PATH); rect(35, 39, 5, 1, T.FENCE); rect(43, 39, 5, 1, T.FENCE); flat('flowers', 36, 41, 3, 1); put('kennel', 45, 41); put('trike', 38, 40);
    rect(32, 41, 3, 11, T.PAVE); put('bins', 34, 43); put('crates', 34, 49); flat('puddle', 33, 45); flat('papers', 33, 50);
    rect(36, 53, 11, 4, T.DIRT); ring(35, 52, 13, 6, T.FENCE); gaps([[35, 55], [41, 52], [47, 54]], T.DIRT);
    put('tyres', 37, 53); put('tyres', 38, 53); put('wreck', 43, 55, 2, 1); put('drums', 39, 56, 2, 1); put('hoist', 45, 53); flat('oil', 41, 54, 2, 1); box('crate', 36, 53, { wood: 2, can: 1 });
    look(45, 53, 'An engine on a chain, half mended. A label on it says DO NOT GIVE UP ON THIS ONE. TEO.');
    areas.push(['The scrapyard', 35, 52, 13, 6]);

    // Allotments and the field behind them
    put('butt', 37, 10); put('barrow', 46, 9); flat('sprouts', 39, 7, 4, 1); flat('sprouts', 46, 7, 4, 1); flat('sprouts', 38, 10, 5, 1); put('poles', 47, 10, 2, 1);
    clear(32, 8, 4, 5); put('windpump', 34, 11); put('scarecrow', 48, 13); put('tractor', 33, 5, 2, 1); clear(32, 3, 4, 5);
    look(34, 11, 'It still turns. It still pumps. Nobody has told it.');

    // South-west woods
    clear(3, 57, 7, 8); [[5, 59, 2], [4, 60, 5], [4, 61, 5], [5, 62, 3]].forEach(([x, y, n]) => rect(x, y, n, 1, T.WATER));
    soft('reeds', 3, 60); soft('reeds', 8, 62); soft('reeds', 7, 59); put('log', 22, 62, 2, 1); put('log', 9, 67, 2, 1); put('well', 22, 65); put('log', 5, 64, 2, 1);
    look(22, 65, 'You drop a pebble and count. You get to four.');
    clear(13, 66, 9, 6); [[17, 66], [19, 67], [20, 69], [15, 67], [14, 69], [16, 70], [18, 70]].forEach(([x, y]) => put('stone', x, y));
    clear(3, 68, 5, 4); put('den', 4, 69, 2, 1); box('tin', 6, 70, { beans: 1, can: 1 }); flat('leaves', 4, 71, 2, 1);
    areas.unshift(['The stone circle', 14, 66, 7, 5], ['The pond', 3, 58, 7, 6]);

    // Car park
    put('kiosk', 50, 69); look(50, 69, 'YOUR TICKET HAS EXPIRED. You check your pockets anyway.'); flat('puddle', 40, 63, 2, 1); flat('papers', 46, 60, 2, 1); put('cart', 44, 69); soft('cone', 36, 63); soft('cone', 41, 68); put('lamp', 43, 64);

    // Eight painted stones. June left a trail.
    [['fox', 21, 15, 'This one means: you found the good place.'], ['snail', 4, 41, 'This one means: go slow here.'], ['crow', 27, 11, 'This one means: look up.'], ['bee', 48, 21, 'This one means: be polite.'],
      ['duck', 54, 30, 'This one means: you can stop and sit.'], ['owl', 17, 68, 'This one means: it is only dark, that is all it is.'], ['dog', 36, 56, 'This one means: somebody here is kind.'], ['mole', 51, 10, 'This one means: there is food if you dig.']
    ].forEach(([animal, x, y, text]) => add('note', x, y, { look: 'stone', animal, title: 'A painted ' + animal, text: 'A smooth stone with a ' + animal + ' on it, done in nail varnish. On the back, in a child\'s writing:\n\n' + text }));

    return areas;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
