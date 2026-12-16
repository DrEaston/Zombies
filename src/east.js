// The east bank, filled in: the Institute's grounds, a chapel, the clinic camp, a container yard, the orchard and a fair that never opened.
// Runs after west.js, so its things also come after every older one.
(function (root) {
  'use strict';
  root.East = function ({ T, set, rect, ring, building, add, box, note, put, flat, soft, clear, gaps, look }) {
    const areas = [];

    // Trial plots, north of the greenhouse
    clear(63, 2, 9, 6); put('frames', 64, 5, 3, 1); put('frames', 68, 5, 3, 1); flat('sprouts', 64, 3, 3, 1); flat('sprouts', 68, 3, 3, 1); put('weather', 71, 6); put('butt', 63, 7);
    note(67, 4, 'Trial plot diary', 'Crossed all three kinds, forty times, with a paintbrush and a great deal of patience.\n\nForty seedlings. Not one of them kept what we wanted. You cannot do this by hand. You would need to go in and write it.\n\nAsked again for the far room. Told again: not ready.');
    areas.push(['Trial plots', 63, 2, 9, 6]);

    // The Institute's front lawn, and the camp that was set up on it
    clear(72, 23, 25, 11); rect(73, 26, 5, 5, T.GRASS); rect(84, 29, 7, 2, T.GRASS); rect(90, 31, 4, 2, T.GRASS); rect(79, 23, 7, 1, T.PAVE); rect(73, 24, 5, 1, T.HEDGE); rect(87, 24, 7, 1, T.HEDGE); put('statue', 79, 25); put('flag', 85, 24); put('planter', 80, 23); put('planter', 85, 23);
    look(79, 25, 'A bronze hand holding up a seedling. Underneath: WHAT WE GROW, WE SHARE.');
    put('marquee', 74, 26, 3, 2); put('marquee', 87, 27, 3, 2); put('cot', 74, 29, 2, 1); put('cot', 86, 30, 2, 1); soft('cone', 80, 28); soft('cone', 84, 28); soft('cone', 80, 32); flat('papers', 79, 27, 2, 1); flat('papers', 86, 32, 2, 1);
    put('van', 91, 31, 2, 1); put('booth', 84, 33); put('gatepost', 80, 30); put('gatepost', 84, 30); look(84, 33, 'A clipboard: name, time in, time out. The last eleven have no time out.');
    note(77, 27, 'Camp notice', 'IF YOU HAVE BEEN BITTEN, WAIT HERE. A DOCTOR WILL SEE YOU.\n\n(In pen, underneath:) We waited. They were kind. Then it got dark.');
    areas.push(['The Institute lawn', 73, 23, 22, 10]);

    // A chapel in the long grass
    building('Chapel', 64, 25, 7, 7, T.FLOOR, [[67, 31], [70, 28]], '#59606b'); clear(61, 19, 12, 15); rect(67, 32, 1, 2, T.PATH);
    put('pew', 65, 28, 2, 1); put('pew', 68, 30); put('pew', 65, 30, 2, 1); put('altar', 66, 26, 2, 1); box('crate', 69, 26, { water: 2, wood: 1 });
    note(68, 28, 'The visitors\' book', 'For my wife, who is out there somewhere in her good green coat.\n\nFor the bus driver.\n\nFor Minister, if cats count. (They do.)\n\nFor whoever is still bringing flowers. Thank you. I thought I was the only one left.');
    [[65, 33], [69, 33], [71, 32], [72, 30]].forEach(([x, y]) => put('grave', x, y)); flat('flowers', 65, 34, 2, 1); put('willow', 64, 21); put('bench', 62, 23, 2, 1);
    look(64, 21, 'You could stand inside this and nobody would ever know.'); areas.push(['Chapel', 64, 25, 7, 7], ['The willow', 62, 19, 5, 5]);

    // Clinic: an ambulance bay, and a place people left things
    clear(62, 38, 19, 1); clear(72, 48, 9, 6); put('cot', 79, 40, 2, 1); put('wheelchair', 79, 45); put('bins', 64, 41); put('ambulance', 78, 47, 3, 2); box('bag', 79, 46, { bandage: 1, water: 1 });
    look(80, 48, 'The back doors are open and the bed is made.');
    put('memorial', 75, 49, 2, 1); flat('flowers', 74, 50, 3, 1); look(75, 49, 'Photographs, candles, a child\'s drawing of a dog. Somebody has been replacing the candles.'); put('bench', 73, 53, 2, 1);
    soft('curtain', 72, 43); soft('curtain', 72, 45); put('scales', 66, 46);

    // Depot: racks inside, and a yard of containers behind
    put('racks', 91, 43, 2, 1); clear(84, 53, 14, 7); rect(85, 53, 12, 7, T.PAVE); ring(85, 53, 12, 7, T.FENCE); rect(86, 53, 10, 1, T.PAVE); gaps([[85, 56], [92, 59]], T.PAVE);
    put('container', 87, 54, 3, 2, { paint: 0 }); put('container', 92, 55, 3, 2, { paint: 1 }); put('container', 87, 57, 3, 1, { paint: 2 }); put('forklift', 91, 57); put('crane', 95, 54); flat('oil', 90, 55, 2, 1); flat('puddle', 90, 58, 2, 1); put('pallets', 94, 58);
    box('crate', 86, 58, { wood: 2, can: 1 }); look(95, 54, 'The hook swings a little. There is no wind.');
    clear(84, 38, 13, 2); put('bins', 85, 42); put('drums', 84, 50, 2, 1); put('tyres', 85, 48); areas.push(['Container yard', 85, 53, 12, 7]);

    // The orchard
    clear(64, 55, 15, 15); put('ladder', 70, 58); put('baskets', 68, 59); put('baskets', 76, 63); put('picnic', 66, 64, 2, 1); put('hives', 76, 57, 2, 1); put('barrow', 73, 65); flat('leaves', 69, 64, 2, 1); flat('leaves', 72, 58, 2, 1); soft('laundry', 66, 56, 3, 1);
    note(68, 64, 'Left on the picnic table', 'Help yourselves. We took what we could carry.\n\nThe one by the fire is the sweetest. The one by the gate is for the wasps.');

    // The autumn fair
    clear(84, 61, 14, 13); rect(85, 63, 12, 1, T.PATH); rect(89, 63, 1, 9, T.PATH); put('wheel', 92, 67, 2, 1); put('carousel', 85, 70, 3, 2); put('stall', 86, 65, 2, 1, { paint: 0 }); put('stall', 95, 65, 2, 1, { paint: 1 }); put('stall', 91, 71, 2, 1, { paint: 2 }); put('fortune', 92, 62);
    soft('bunting', 85, 62, 4, 1); soft('bunting', 93, 62, 4, 1); flat('papers', 90, 69, 2, 1); flat('leaves', 94, 69, 2, 1); put('bench', 94, 72, 2, 1);
    look(92, 62, 'You still have a coin. The glass hand writes: YOU HAVE MORE FRIENDS THAN YOU THINK.'); look(92, 67, 'The top car is the only one with a blanket in it.'); look(86, 71, 'A horse, a swan, a pig in a waistcoat. All of them look as if they were about to say something.');
    box('tin', 94, 66, { beans: 1, can: 1 }); areas.push(['The autumn fair', 84, 61, 13, 12]);
    note(88, 65, 'Fair poster', 'LARKFIELD AUTUMN FAIR\nSATURDAY. WHEEL! HORSES! PRIZE VEGETABLES!\n\nVegetables to be judged by Imre V. of the Institute, who has asked us to say that there are no losers.');

    // Inside the Institute
    put('mugs', 77, 20, 2, 1); look(77, 20, 'Eleven mugs on eleven hooks. One says PLANT PERSON.'); put('gurney', 80, 20, 2, 1); put('pot', 74, 14); put('pot', 86, 11); put('pot', 86, 21); put('pot', 73, 21);

    // Six zinc plant labels, all in the same small handwriting.
    [['a weed', 62, 20, 'Not a weed. I looked it up. Please mow around.'], ['a rose', 72, 33, 'For nobody I knew. It seemed wrong that it had nothing.'], ['the hawthorn', 80, 53, 'Full of sparrows at six each morning. I come in early for the sparrows and tell people it is for the work.'],
      ['an apple', 77, 68, 'Planted the week I started here. It has done better than I have.'], ['a marrow', 96, 70, 'Third prize. I gave third prize to every one of them. The hall went very quiet, and then everybody laughed.'], ['nothing yet', 71, 3, 'Keep this bed empty. If it ever works, the first one goes here, where people can see it.']
    ].forEach(([name, x, y, text]) => add('note', x, y, { look: 'label', title: 'A plant label: ' + name, text: text + '\n\nI.V.' }));
    clear(62, 20, 1, 1); clear(80, 53, 1, 1);

    return areas;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
