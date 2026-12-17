// The rules of the home street. No drawing and no page here, so tests can play it on their own.
(function (root) {
  'use strict';
  const { u, hits, path, cover, wild, setNorth, BEDS, ROOFBEDS, ROOMS } = City;
  const DAY = 330, WALK = 172, RUN = 292;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  // ---------- Things you can carry ----------
  const ITEMS = {
    redcoat: { name: 'Redcoat tomato', food: 9, seed: true, tip: 'Eat it or plant it' },
    goldie: { name: 'Goldie tomato', food: 9, seed: true, tip: 'Eat it or plant it' },
    peach: { name: 'Tinned peaches', food: 18, tip: 'Sweet. Worth sharing' },
    beans: { name: 'Tinned beans', food: 20, tip: 'Dependable' },
    noodles: { name: 'Dry noodles', tip: 'Cook them on a stove' },
    soup: { name: 'Tomato soup', food: 40, heal: 10, tip: 'A proper meal' },
    plain: { name: 'Tomato noodles', food: 48, heal: 10, tip: 'A proper meal' },
    ember: { name: 'Ember bowl', food: 60, heal: 15, warm: 120, tip: 'Spicy. You do not tire for a while' },
    broth: { name: 'Hushbell broth', food: 45, heal: 15, hush: 100, tip: 'The lost hardly notice you for a while' },
    bandage: { name: 'Bandage', heal: 40, tip: 'Heals' },
    flare: { name: 'Road flare', tip: 'F lights one. The lost back away' },
    can: { name: 'Rattle can', tip: 'Q throws it. They go to the noise' },
    coin: { name: 'Coins', tip: 'Somebody will want these. A machine, maybe' },
    ball: { name: 'Chewed tennis ball', tip: 'A dog loved this' },
    pot: { name: 'Big stockpot', tool: true, tip: 'Far too big for your kitchen' },
    battery: { name: 'Car battery', tool: true, tip: 'Heavy, but still charged' },
    water: { name: 'Watering can', tool: true, tip: 'Water a bed for one extra tomato' },
    bowlkey: { name: 'Brass key', tool: true, tip: 'The tag says BOWL' },
    hushbell: { name: 'Hushbell', plant: true, tip: 'Hold it out to one of the lost, or cook it' },
    emberleaf: { name: 'Emberleaf', plant: true, tip: 'Warm to touch. Cook it' },
    moonlace: { name: 'Moonlace', plant: true, heal: 60, tip: 'Cool and bitter. Heals a lot' },
    draincap: { name: 'Draincap', plant: true, smoke: 9, tip: 'Squeeze it: a cloud hides you' },
    skipvine: { name: 'Skipvine', plant: true, skip: 14, tip: 'Chew it: your legs feel new' },
    slickpetal: { name: 'Slickpetal', plant: true, tip: 'Smells like an engine. A mechanic might want it' },
    ticklefern: { name: 'Ticklefern', plant: true, heal: 15, food: 5, tip: 'Tastes of lemon' },
    sugarmoth: { name: 'Sugarmoth', plant: true, food: 25, tip: 'Pure sugar' }
  };
  const PLANTS = [
    { id: 'hushbell', x: u(14.4), y: u(37.5), where: 'under the bus bench', note: 'Hums when it is quiet, and shuts if you run. The lost go still near it. Why would a flower do that?' },
    { id: 'emberleaf', x: u(69.6), y: u(20.5), where: 'by the laundromat dryer vent', note: 'Warm as a mug of tea. It only grows where warm air comes out.' },
    { id: 'moonlace', x: u(16.4), y: u(54.6), where: 'at the edge of the dry fountain', night: true, note: 'Shut all day. At night it opens all at once and the whole fountain glows.' },
    { id: 'draincap', x: u(19.6), y: u(8.4), where: 'at the alley drain', note: 'Puffs out a cloud when squeezed. I could not see my own hand.' },
    { id: 'skipvine', x: u(60.6), y: u(58.6), where: 'in the corner of the court', note: 'Coiled like a spring. It moved two tiles over while I was drawing it.' },
    { id: 'ticklefern', x: u(56), y: u(18.5), where: 'in your compost', note: 'Leans toward whoever is talking. I have started saying good morning to it.' },
    { id: 'slickpetal', x: u(88.6), y: u(61.4), where: 'on the garage oil patch', note: 'Shines like petrol on a puddle. Somebody who knows engines should see this.' },
    { id: 'sugarmoth', x: u(3.4), y: u(21), where: 'on the grocer’s spoiled fruit', note: 'The petals flap. I thought it was three moths having an argument.' }];

  // ---------- The lost. Each one is a person with a habit. ----------
  const LOST = [
    { id: 'rosa', at: [u(22), u(36.8)], look: 'f', title: 'The one at the bus stop', watched: 'Always the same stop. Keeps checking up the road, then a wrist with no watch on it.', calmed: 'ROSA, the badge says. Route 9. That is her own bus she is waiting for.' },
    { id: 'wash', at: [u(60.4), u(21.4)], beat: [[u(58.4), u(21.4)], [u(61.2), u(21.4)]], title: 'The one at the laundromat', watched: 'Walks up to the window, looks at the machines, walks back. Pajama bottoms and a good jacket.', calmed: 'Stopped the moment the dryer turned. A name is sewn in the jacket on the rail: WALT.' },
    { id: 'dog', at: [u(9), u(57.6)], beat: [[u(9), u(57.4)], [u(18.6), u(57.6)], [u(19.4), u(49)], [u(9), u(48)]], title: 'The one with the lead', watched: 'Round and round the fountain with an empty lead. Stops where a dog would stop.', calmed: 'Held the ball with both hands. The lead has a tag: BISCUIT, and a phone number.' },
    { id: 'rx', at: [u(119.6), u(21.6)], look: 'b', title: 'The one at the chemist', watched: 'Holding a prescription. Reads it, looks at the dark window, folds it up, starts again.', calmed: '' },
    { id: 'owner', at: [u(113), u(57.4)], look: 'b', title: 'The one who wipes the window', watched: 'Same patch of glass, every day. It is the cleanest window in the city.', calmed: 'When the lights came on, the cloth stopped. One hand flat on the glass, the way you would check an oven.' }];

  function create(seed) {
    return {
      v: 1, day: 1, clock: 20, time: 0, seed: seed || 1, p: { x: u(30), y: u(21.4), room: null, dir: 'f', flip: false, health: 100, hunger: 82, stamina: 100, tired: false, warm: 0, hush: 0, skip: 0, smoke: 0, bump: 0 },
      bag: {}, flags: {}, beds: {}, plants: {}, seenPlants: {}, seenLost: {}, watch: {}, scenes: 0, suppers: 0,
      june: { mode: 'draw', x: u(52.6), y: u(54.5), dir: 'b', flip: false, up: false, k: 0, path: null },
      lost: LOST.map(l => ({ id: l.id, x: l.at[0], y: l.at[1], mode: 'habit', dir: l.look || 'f', flip: false, moving: false, leg: 0, k: 0, fear: 0, stun: 0, lose: 0 })),
      flares: [], cans: [], alarm: 0, sound: 0, events: []
    };
  }
  const emit = (s, type, o) => s.events.push(Object.assign({ type }, o));
  const say = (s, text) => emit(s, 'say', { text }), has = (s, k) => s.bag[k] || 0;
  function give(s, k, n) { s.bag[k] = has(s, k) + n; if (s.bag[k] <= 0) delete s.bag[k]; if (n > 0) emit(s, 'got', { item: k, n }); }
  const night = s => { const k = clamp((s.clock / DAY - 0.74) / 0.2, 0, 1); return k * k * (3 - 2 * k); };
  const talk = (s, lines, then) => emit(s, 'talk', { lines, then });
  const N = null;

  // ---------- What June says ----------
  const juneFirst = s => [['june', 'June', '“You stepped back. People don’t usually step back.”'], ['you', 'You', '“Did you draw all of that? The sun, and the cat?”'], ['june', 'June', '“It’s so I know which streets are mine. They can’t climb, so I live up there. It’s just loud when it rains.”'], ['you', 'You', '“There’s a dry room at mine. And tomatoes, if I don’t kill them.”'], ['june', 'June', '“…Do I have to wash my hands?”'], [N, '', 'June is coming to live with you. She gave you four rattle cans. She says everyone should have some.']];
  const SCENES = [
    [['june', 'June', '“My mum said it’d be two weeks. She was at the hospital, so she’d know.”'], ['you', 'You', '“How long ago was that?”'], ['june', 'June', '“Before the trees went pink.”'], [N, '', 'You both look at the window for a while. The tree outside really is very pink.']],
    [['june', 'June', '“The people at the Institute were making medicine. They had the lights on every night. Then one night they didn’t.”'], ['you', 'You', '“You think they were close?”'], ['june', 'June', '“They had a LOT of lights on.”']],
    [['june', 'June', '“You know the one who wipes the window? He used to give me the broken dumplings.”'], ['you', 'You', '“You knew him?”'], ['june', 'June', '“I know him. He’s right there.”']],
    [['june', 'June', '“I saw a light by the garage last night. High up. It blinked.”'], ['you', 'You', '“Blinked how?”'], ['june', 'June', '“Like it was being polite.”']]];
  const FINALE = [[N, '', 'Two bowls on the counter. The radio finds its one station. Steam climbs the window.'], ['june', 'June', '“It’s nearly right. He used to put something else in it.”'], ['you', 'You', '“What?”'], ['june', 'June', '“I don’t know. Ask him.”'], ['owner', '', 'Outside, the cloth has stopped moving. He is looking at the bowls, not at you.'], ['owner', '', 'He lifts one hand and, very slowly, shakes his head. Then he holds two fingers up to the glass.'], ['you', 'You', '“…Two? Two what?”'], [N, '', 'They said nobody was left in there. Everybody said it.'], [N, '', 'You write it down: TWO.']];

  // ---------- Places you can use. Each is { id, x, y, r, room, when, label, run } ----------
  const THINGS = [], on = (id, room, x, y, r, label, run, when) => THINGS.push({ id, room, x, y, r, label, run, when });
  function enter(s, room, x, y, dir) { const p = s.p; p.room = room; p.x = x; p.y = y; p.dir = dir || 'b'; s.flags['in-' + room] = true; s.lost.forEach(l => { if (l.mode === 'come') { l.mode = 'home'; l.path = null; } }); emit(s, 'room', { room }); }
  const door = (id, x, y, label, room, rx, ry, dir) => on(id, null, x, y, 52, label, s => enter(s, room, rx, ry, dir));
  const exit = (room, x, y, ox, oy, label, dir) => on(room + '-out-' + Math.round(ox), room, x, y, 56, label || 'Go outside', s => enter(s, null, ox, oy, dir || 'f'));
  const text = (id, room, x, y, r, label, t, when) => on(id, room, x, y, r, label, s => { s.flags['read-' + id] = true; emit(s, 'note', typeof t === 'function' ? t(s) : { text: t }); }, when);
  const once = (id, room, x, y, label, loot, words, when) => on(id, room, x, y, 58, label, s => { s.flags[id] = true; Object.keys(loot).forEach(k => give(s, k, loot[k])); if (words) say(s, words); }, s => !s.flags[id] && (!when || when(s)));

  // Home
  door('home', u(30), u(20.6), 'Go in', 'home', 430, 384); door('home-side', u(41.9), u(14), 'Go in', 'home', 826, 200, 's');
  exit('home', 430, 398, u(30), u(21.3), 'Go outside'); exit('home', 852, 200, u(42.3), u(14.1), 'Out to the garden', 's');
  on('stairs', 'home', 60, 22, 56, 'Up to the roof', s => enter(s, 'roof', 90, 44, 'f')); on('roof-down', 'roof', 90, 24, 56, 'Back downstairs', s => enter(s, 'home', 70, 46, 'f'));
  once('cupboard', 'home', 170, 40, 'Look in the cupboard', { redcoat: 3, peach: 2, flare: 2, bandage: 1 }, 'Three good tomatoes, two tins of peaches, two road flares. It could be worse.');
  on('stove', 'home', 322, 50, 58, 'Cook', s => emit(s, 'cook', { at: 'home' }));
  on('table', 'home', 426, 224, 92, 'Supper, then sleep', s => emit(s, 'supper', {}), s => s.clock > DAY * 0.45);
  text('table-day', 'home', 426, 224, 92, 'Look at the table', 'Four chairs. You only ever pull out one.\n\nCome back in the evening to eat and sleep.', s => s.clock <= DAY * 0.45);
  on('bed', 'home', 655, 82, 70, 'Go to sleep', s => sleep(s), s => s.clock > DAY * 0.45);
  text('bunk', 'home', 715, 360, 58, 'Look at June’s corner', 'Chalk suns on the wall already. Eleven cans on strings. A very serious drawing of you, with huge hands.', s => s.flags.june);
  on('roof-sit', 'roof', 785, 116, 70, 'Sit until evening', s => { s.clock = DAY * 0.86; s.p.stamina = 100; s.p.hunger = clamp(s.p.hunger - 10, 0, 100); say(s, 'You watch the light go. The trees hold on to it longest.'); }, s => s.clock < DAY * 0.8);
  text('roof-view', 'roof', 480, 40, 120, 'Look out', () => ({ title: 'From the roof', text: 'Pink and orange all the way to the hills, and almost no smoke. It has only been three months.\n\nAcross the canal there is a long white building with every window dark. The Halden Institute. They were trying to stop it. They ran out of time.' }));

  // Garden
  const bed = (i, room, x, y) => on('bed' + i, room, x, y + 4, 62, s => { const b = s.beds[i]; return !b ? 'Plant something' : b.n <= 0 ? 'Pick ' + (3 + (b.wet ? 1 : 0)) + ' tomatoes' : has(s, 'water') && !b.wet ? 'Water it' : ITEMS[b.k].name + ': ' + (b.n > 1 ? 'two nights' : 'one more night'); }, s => {
    const b = s.beds[i]; if (!b) { if (has(s, 'redcoat') || has(s, 'goldie')) return emit(s, 'plant', { bed: i }); return say(s, 'You need a tomato to plant. One tomato fills a bed.'); }
    if (b.n <= 0) { delete s.beds[i]; s.flags.harvest = true; return give(s, b.k, 3 + (b.wet ? 1 : 0)); }
    if (has(s, 'water') && !b.wet) { b.wet = true; say(s, 'Watered. That should give you one extra.'); }
  });
  BEDS.forEach(([x, y], i) => bed(i, null, x, y)); ROOFBEDS.forEach(([x, y], i) => bed('r' + i, 'roof', x, y));
  once('greenhouse', 'roof', 225, 106, 'Look in the greenhouse', { goldie: 2 }, 'Somebody on this roof grew these before you ever moved in. Two goldies, still on the vine.');
  text('roof-trellis', 'roof', 395, 26, 60, 'Look at the climbers', 'Beans, sweet peas and something blue that nobody planted. They have tied themselves to the trellis. Neat little knots.');
  once('shed', null, u(53.6), u(14.2), 'Look in the shed', { water: 1, can: 2 }, 'A watering can, and two cans full of nails. Somebody was prepared for something.');

  // Laundromat
  door('laundry', u(63), u(20.6), 'Go in', 'laundry', 320, 312); exit('laundry', 320, 330, u(63), u(21.4));
  once('laundry-coins', 'laundry', 570, 134, 'Check the change machine', { coin: 1, flare: 2 }, 'A handful of coins. Two road flares on top, for some reason.');
  on('dryer', 'laundry', 200, 52, 72, 'Start the dryer', s => { give(s, 'coin', -1); s.flags.dryer = true; const l = s.lost.find(q => q.id === 'wash'); calm(s, l); talk(s, [[N, '', 'The dryer thumps into life. Warm air, and the smell of soap.'], ['wash', '', 'Outside, the pacing stops. He comes right up to the glass and watches the clothes go round.'], ['wash', '', 'On the rail behind you hangs the jacket that goes with his. WALT, says the label, in somebody else’s neat stitching.']]); }, s => has(s, 'coin') && !s.flags.dryer);
  text('dryer-look', 'laundry', 200, 52, 72, 'Look at the dryer', s => ({ text: s.flags.dryer ? 'Still warm. Still going round.' : 'One load inside, dry for months. It wants coins.' }), s => !has(s, 'coin') || s.flags.dryer);

  // Grocer: boarded in front, open on the alley
  text('grocer-front', null, u(10), u(20.5), 70, 'Try the door', 'Boarded up, and somebody has written SIDE DOOR with an arrow. Helpful.');
  door('grocer', u(18.8), u(15), 'Go in by the side door', 'grocer', 660, 180, 's'); exit('grocer', 696, 180, u(19.2), u(15), 'Out to the alley', 'f');
  once('grocer-noodles', 'grocer', 215, 126, 'Search the dry shelf', { noodles: 4, beans: 1 }, 'Four packs of noodles and one tin of beans.'); once('grocer-gold', 'grocer', 475, 126, 'Look in the crate', { goldie: 3 }, 'Yellow tomatoes, still good. That makes no sense after three months.');
  once('grocer-pot', 'grocer', 535, 306, 'Take the big stockpot', { pot: 1 }, 'It is enormous. You could take a bath in it.', s => !s.flags.juneMet); once('grocer-pot', 'grocer', 535, 306, 'Take the big stockpot', { pot: 1 }, 'It is enormous. June could sit in it.', s => s.flags.juneMet);
  text('grocer-note', 'grocer', 215, 276, 60, 'Read the counter note', { title: 'Taped to the till', text: 'TAKE WHAT YOU NEED. Leave what you don’t.\n\nIf you can cook, Last Bowl has a proper stove. The power is off, but any car battery will run it.' }, undefined);

  // Last Bowl
  text('bowl-note', null, u(120.6), u(56.7), 56, 'Read the notes on the glass', { title: 'Taped inside the window', text: 'BACK SOON. Key’s where it always is.\n\nUnder that, in different pens:\n“Where IS it always?”\n“Under the plant, Marcus.”\n“WHICH PLANT”' });
  once('bowl-key', null, u(121.6), u(58), 'Lift the plant pot', { bowlkey: 1 }, 'There it is. Where it always is.', s => s.flags['read-bowl-note'] || s.flags.bowlTried);
  on('bowl-door', null, u(117), u(56.7), 52, s => has(s, 'bowlkey') || s.flags.bowlOpen ? 'Go into Last Bowl' : 'Try the door', s => { if (!has(s, 'bowlkey') && !s.flags.bowlOpen) { s.flags.bowlTried = true; return say(s, 'Locked. There are notes stuck to the glass beside it.'); } if (!s.flags.bowlOpen) { s.flags.bowlOpen = true; give(s, 'bowlkey', -1); } enter(s, 'bowl', 400, 362); });
  exit('bowl', 400, 380, u(117), u(57.4));
  on('bowl-fuse', 'bowl', 690, 46, 64, s => has(s, 'battery') ? 'Wire in the battery' : 'Look at the fuse box', s => {
    if (!has(s, 'battery')) { s.flags.fuseSeen = true; return say(s, 'Two bare clips and a drawing of a car battery. The beige car on your street might still have one.'); }
    give(s, 'battery', -1); s.flags.lit = true; emit(s, 'lit', {}); calm(s, s.lost.find(q => q.id === 'owner')); talk(s, [[N, '', 'The sign buzzes, thinks about it, and comes on. LAST BOWL, in red, all over the pavement.'], ['owner', '', 'Outside, the cloth stops. He puts one hand flat on the glass, the way you would check an oven.']]);
  }, s => !s.flags.lit);
  on('bowl-stove', 'bowl', 250, 52, 70, s => !s.flags.lit ? 'Look at the stove' : s.flags.potOn ? 'Cook' : has(s, 'pot') ? 'Put the stockpot on' : 'Look at the stove', s => { if (!s.flags.lit) return say(s, 'Six burners, all dead. It needs power first.'); if (s.flags.potOn) return emit(s, 'cook', { at: 'bowl' }); if (!has(s, 'pot')) return say(s, 'It works! But there is no pot anywhere near big enough. A shop might have one.'); give(s, 'pot', -1); s.flags.potOn = true; say(s, 'It fits perfectly. Of course it does.'); });
  text('bowl-recipe', 'bowl', 470, 46, 60, 'Read the recipe wall', { title: 'Painted straight onto the tiles', text: 'EMBER BOWL: noodles, a tomato, something hot.\n\nHUSH BROTH: noodles, the flower that hums. Do NOT boil it. (This is underlined four times.)\n\nAnd below, rubbed half away:\nTHE REAL ONE: noodles, tomato, and tw' });
  text('bowl-radio', 'bowl', 600, 46, 50, 'Try the radio', s => ({ text: s.flags.lit ? 'One station. Slow guitar, no talking. Somebody somewhere is keeping it on.' : 'No power.' }));
  on('bowl-eat', 'bowl', 400, 186, 100, 'Eat here with June', s => { const k = has(s, 'ember') ? 'ember' : 'broth'; give(s, k, -1); s.p.hunger = 100; s.p.health = 100; s.flags.finale = true; talk(s, FINALE, 'end'); }, s => s.flags.june && !s.flags.finale && (has(s, 'ember') || has(s, 'broth')));
  text('bowl-sit', 'bowl', 400, 186, 100, 'Sit at the counter', s => ({ text: s.flags.finale ? 'Third stool from the left. It is yours now.' : !s.flags.june ? 'Six stools. It would be nicer with company.' : 'June has already chosen her stool. She would like a bowl of something made here.' }), s => s.flags.finale || !s.flags.june || !(has(s, 'ember') || has(s, 'broth')));

  // Shut for now
  text('flats', null, u(75.6), u(20.6), 54, 'Try the door', 'Locked, and stacked with chairs on the inside. There is a fire escape, though.');
  text('chemist', null, u(116), u(20.6), 48, 'Try the door', 'A steel shutter, and a good lock. HALDEN, it says, on everything. Somebody would need a key.');
  text('garage', null, u(79), u(52.6), 60, 'Try the door', 'Locked. Through the glass: a workbench, a kettle, and a mug that is still steaming.\n\nYou knock. Nobody comes.');
  text('mural', null, u(79), u(40.8), 110, 'Look at the mural', 'A whole stretch of pavement covered in chalk. The street, every window of it, with people in all of them. One window has been left blank.');
  text('timetable', null, u(20.2), u(37.2), 44, 'Read the timetable', { title: 'Route 9', text: 'Every twelve minutes, until late.\n\nSomebody has been marking off the days next to it in pen. Ninety-one so far. The pen strokes are very neat.' });

  // Cars
  text('targa', null, u(80), u(58.2), 100, 'Look at the orange car', 'An old open-top with a steel hoop, orange as a traffic cone, its dust sheet pulled off in a heap. Somebody has been polishing it. There is a list taped to the dash: BRAKES. WIRING. HOPE.');
  text('nsx', null, u(114), u(26.3), 96, 'Look at the red car', 'Low, red, perfect and very neatly parked. There is a ticket on it anyway, dated the day everything stopped.\n\nSomebody left the radio on a traffic report.');
  on('passat', null, u(63), u(26.3), 96, s => s.flags.battery ? 'Look at the beige car' : 'Take the battery', s => { if (s.flags.battery) return emit(s, 'note', { text: 'It looks the same without a battery. It may even look better.' }); s.flags.battery = true; give(s, 'battery', 1); say(s, 'A very sensible car with a very sensible battery. Service book up to date.'); }, s => s.flags.battery || s.flags['read-grocer-note'] || s.flags.fuseSeen);
  text('passat-look', null, u(63), u(26.3), 96, 'Look at the beige car', 'The most sensible car you have ever seen. There is a box of tissues on the back shelf, exactly centered.', s => !(s.flags.battery || s.flags['read-grocer-note'] || s.flags.fuseSeen));
  on('sportage', null, u(62), u(34.4), 92, 'Look at the green car', s => { if (s.alarm > 0) return; alarm(s); say(s, 'You only looked at it.'); });
  text('maverick', null, u(33), u(26.3), 110, 'Look at your truck', 'Yours. The tank is dry. There is still a bag of compost in the bed, from the weekend you were finally going to start a garden.\n\nWell.'); text('van', null, u(78), u(34.4), 92, 'Look in the van', 'Parcels, all sorted by street. One has your name on it: a book you ordered three months ago, called “Grow Anything”.');
  text('estate', null, u(99.4), u(48.2), 80, 'Look at the purple car', 'Packed for a holiday. Tent, buckets, an inflatable flamingo. They got as far as the corner.');

  // Small finds
  once('ball', null, u(34), u(58.6), 'Pick up the tennis ball', { ball: 1 }, 'A tennis ball, chewed nearly flat.');
  once('bandages', null, u(12), u(38.9), 'Look in the first-aid box', { bandage: 1 }, 'One bandage left, and a sticker that says YOU WERE BRAVE.');

  // Strange plants
  PLANTS.forEach(q => on('plant-' + q.id, null, q.x, q.y + 6, 60, 'Pick the ' + ITEMS[q.id].name.toLowerCase(), s => {
    s.plants[q.id] = s.day + 2; const first = !s.seenPlants[q.id]; s.seenPlants[q.id] = true; give(s, q.id, 1); if (first) say(s, 'New in your notebook: ' + ITEMS[q.id].name + '.');
    if (first && Object.keys(s.seenPlants).length === PLANTS.length) { give(s, 'bandage', 2); give(s, 'flare', 2); say(s, 'That is every strange plant on this street. June has drawn you a medal.'); }
  }, s => ready(s, q) && openness(s, q) > 0.6));
  const ready = (s, q) => (s.plants[q.id] || 0) <= s.day;
  function openness(s, q) { if (q.night) return night(s); return q.id === 'hushbell' ? (s.hushOpen == null ? 1 : s.hushOpen) : 1; }

  // June
  const J = u(79.6);
  on('june-food', null, J + 6, u(21.1), 84, 'Leave the peaches on the step', s => { give(s, 'peach', -1); s.flags.food = true; s.june.mode = 'watch'; say(s, 'You put the tin down. Maybe give her some room.'); }, s => s.june.mode === 'perch' && has(s, 'peach'));
  text('june-hungry', null, J + 6, u(21.1), 84, 'Wave', 'She waves back, then rubs her stomach. Something from your cupboard, maybe. Something sweet.', s => s.june.mode === 'perch' && !has(s, 'peach'));
  function juneTalk(s) {
    if (!s.flags.june) { s.flags.june = s.flags.juneMet = true; give(s, 'can', 4); s.june.mode = 'follow'; return talk(s, juneFirst(s)); }
    const f = s.flags, t = !s.seenPlants.hushbell ? '“There’s a flower under the bus bench that hums. It shuts if you run. The bus lady likes it.”' : !s.seenLost.rosa || s.seenLost.rosa < 2 ? '“Give the bus lady the humming flower. Just hold it out.”' : !f.lit ? '“The noodle place just needs a car battery. The boring car has one.”' : !f.potOn ? '“You need a BIG pot. The grocer has one. Go in the side.”' : !f.finale ? '“Can we have noodles? At the counter? I have a stool.”' : '“Two what, do you think?”';
    talk(s, [['june', 'June', t]]);
  }

  // Meeting the lost with something kind in your hand
  function calm(s, l, secs) { l.mode = 'calm'; l.k = secs || 1e9; l.moving = false; l.fear = 0; s.seenLost[l.id] = 2; }
  function lostAct(s, l) {
    const p = s.p, d = dist(p, l); if (d > 130 || l.mode === 'calm' && l.k > 1e6) return null;
    if (l.id === 'dog' && has(s, 'ball')) return { label: 'Hold out the tennis ball', run: () => { give(s, 'ball', -1); calm(s, l); talk(s, [['dog', 'The one with the lead', 'The hands come up, and for a second you are ready to run.'], ['dog', '', 'They take the ball. Very gently, with both hands. The lead swings, and you can read the tag: BISCUIT.'], [N, '', 'Far off, past the park, something barks. Once.']]); } };
    if (has(s, 'hushbell') && l.mode !== 'calm') return { label: 'Hold out the hushbell', run: () => {
      give(s, 'hushbell', -1); const first = (s.seenLost[l.id] || 0) < 2;
      if (l.id === 'rosa') { calm(s, l); if (first) talk(s, [['rosa0', 'The one at the bus stop', 'It stops. The flower in your hand hums, and it leans toward the sound.'], ['rosa', '', 'For a moment its eyes are just eyes. Brown. There is a badge on the jacket: ROSA. Route 9.'], ['rosa', 'Rosa', '“…is it… running late?”'], ['you', 'You', 'They don’t talk. Everybody knows they don’t talk.'], [N, '', 'She turns back to the road and waits. It is her own bus she is waiting for.']]); }
      else { const was = s.seenLost[l.id]; calm(s, l, 70); if (was) s.seenLost[l.id] = was; else s.seenLost[l.id] = 1; say(s, 'The humming settles it. The shoulders drop. You have a minute or so.'); }
    } };
    return null;
  }

  // ---------- Finding what E would do ----------
  function act(s) {
    const p = s.p; let best = null, bd = 1e9;
    const offer = (d, label, run) => { if (d < bd) { bd = d; best = { label, run }; } };
    if (!p.room) {
      s.lost.forEach(l => { const a = lostAct(s, l); if (a) offer(dist(p, l) * 0.5, a.label, a.run); });
      const j = s.june; if ((j.mode === 'met' || j.mode === 'follow' || j.mode === 'stay') && !j.room && dist(p, j) < 70) offer(dist(p, j) + 14, 'Talk to June', () => juneTalk(s));
    } else if (s.june.room === p.room && dist(p, s.june) < 74) offer(dist(p, s.june) + 30, 'Talk to June', () => juneTalk(s));
    for (const t of THINGS) { if (t.room !== p.room && !(t.room == null && p.room == null)) continue; const d = Math.hypot(p.x - t.x, (p.y - t.y) * 1.1); if (d < t.r && d < bd && (!t.when || t.when(s))) offer(d, typeof t.label === 'function' ? t.label(s) : t.label, () => t.run(s)); }
    return best;
  }
  function use(s, k) {
    const i = ITEMS[k], p = s.p; if (!has(s, k) || !i || !(i.food || i.heal || i.smoke || i.skip)) return false;
    if (i.heal && !i.food && p.health >= 100) { say(s, 'You are not hurt.'); return false; }
    give(s, k, -1); p.hunger = clamp(p.hunger + (i.food || 0), 0, 100); p.health = clamp(p.health + (i.heal || 0), 0, 100);
    if (i.warm) p.warm = i.warm; if (i.hush) p.hush = i.hush; if (i.skip) { p.skip = i.skip; p.stamina = 100; p.tired = false; } if (i.smoke) p.smoke = i.smoke; return true;
  }
  const RECIPES = [{ k: 'soup', needs: { tomato: 2 }, at: 'any' }, { k: 'plain', needs: { noodles: 1, tomato: 1 }, at: 'any' }, { k: 'ember', needs: { noodles: 1, tomato: 1, emberleaf: 1 }, at: 'bowl' }, { k: 'broth', needs: { noodles: 1, hushbell: 1 }, at: 'bowl' }];
  const stock = (s, k) => k === 'tomato' ? has(s, 'redcoat') + has(s, 'goldie') : has(s, k);
  const canCook = (s, r) => Object.keys(r.needs).every(k => stock(s, k) >= r.needs[k]);
  function cook(s, k) { const r = RECIPES.find(q => q.k === k); if (!r || !canCook(s, r)) return false; Object.keys(r.needs).forEach(n => { for (let i = 0; i < r.needs[n]; i++) give(s, n === 'tomato' ? (has(s, 'redcoat') > has(s, 'goldie') ? 'redcoat' : 'goldie') : n, -1); }); give(s, k, 1); s.flags.cooked = true; if (r.at === 'bowl') s.flags.bowlCooked = true; return true; }
  function plant(s, bed, k) { if (s.beds[bed] || !has(s, k)) return false; give(s, k, -1); s.beds[bed] = { k, n: 2, wet: false }; s.flags.planted = true; return true; }
  function supper(s, k) { // one dish for the table, then bed
    const i = ITEMS[k]; if (!has(s, k) || !i.food) return false; give(s, k, -1); s.p.hunger = clamp(s.p.hunger + i.food + 15, 0, 100); s.suppers++;
    if (s.flags.june) { s.flags.juneSupper = true; const lines = SCENES[s.scenes]; if (lines) { s.scenes++; talk(s, lines, 'sleep'); return true; } } sleep(s); return true;
  }
  function sleep(s) {
    s.day++; s.clock = 0; const p = s.p; p.health = clamp(p.health + 45, 0, 100); p.stamina = 100; p.hunger = clamp(p.hunger - 22, 12, 100); p.warm = p.hush = p.skip = p.smoke = 0; s.alarm = 0;
    Object.keys(s.beds).forEach(i => { s.beds[i].n--; }); s.lost.forEach((l, i) => { if (l.mode !== 'calm') { [l.x, l.y] = LOST[i].at; l.mode = 'habit'; l.path = null; } });
    p.room = 'home'; p.x = 600; p.y = 104; p.dir = 'f'; if (s.flags.june) Object.assign(s.june, { room: 'home', x: 716, y: 270, mode: 'follow' }); emit(s, 'dawn', { day: s.day, ripe: Object.values(s.beds).filter(b => b.n <= 0).length });
  }
  function alarm(s) { s.alarm = 11; emit(s, 'alarm', {}); }

  // ---------- Each moment ----------
  function walk(o, dx, dy, r, room) { if (dx && !hits(room, o.x + dx, o.y, r)) o.x += dx; if (dy && !hits(room, o.x, o.y + dy, r)) o.y += dy; }
  const face = (o, dx, dy) => { if (Math.abs(dx) > Math.abs(dy) * 0.9) { o.dir = 's'; o.flip = dx < 0; } else o.dir = dy < 0 ? 'b' : 'f'; };
  function go(o, x, y, sp, dt) { const dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy); if (d < 4) { o.moving = false; return true; } o.moving = true; face(o, dx, dy); const m = Math.min(d, sp * dt); o.x += dx / d * m; o.y += dy / d * m; return false; }
  function follow(o, x, y, sp, dt) { // walk there round the buildings
    if (!o.path || o.px !== Math.round(x / 40) || o.py !== Math.round(y / 40)) { o.path = path(o.x, o.y, x, y) || []; o.px = Math.round(x / 40); o.py = Math.round(y / 40); o.pi = 1; }
    while (o.pi < o.path.length - 1 && Math.hypot(o.path[o.pi][0] - o.x, o.path[o.pi][1] - o.y) < 9) o.pi++;
    if (o.pi >= o.path.length - 1) return go(o, x, y, sp, dt); go(o, o.path[o.pi][0], o.path[o.pi][1], sp, dt); return false;
  }
  function step(s, k, dt) {
    const p = s.p, dark = night(s); s.time += dt; setNorth(s.flags.north); if (!s.flags.finaleOpen) s.clock = Math.min(DAY, s.clock + dt);
    ['warm', 'hush', 'skip', 'smoke', 'bump'].forEach(n => { p[n] = Math.max(0, p[n] - dt); });
    const l = Math.hypot(k.x, k.y) || 1; p.moving = !!(k.x || k.y); p.duck = !!k.duck && !p.room; p.run = p.moving && !!k.run && !p.tired && !p.duck;
    if (p.moving) { const sp = (p.duck ? 58 : p.run ? RUN : WALK) * (p.hunger <= 0 ? 0.82 : 1); face(p, k.x, k.y); walk(p, k.x / l * sp * dt, k.y / l * sp * 0.88 * dt, 11, p.room); }
    if (p.run && !p.warm && !p.skip) { p.stamina -= 15 * dt; if (p.stamina <= 0) { p.stamina = 0; p.tired = true; } } else p.stamina = Math.min(100, p.stamina + (p.moving ? 10 : 17) * dt); if (p.tired && p.stamina > 30) p.tired = false;
    p.hunger = Math.max(0, p.hunger - 100 / 780 * dt); p.wild = !p.room && wild(p.x, p.y); p.cover = !p.room && (p.wild || cover(p.x, p.y)); p.hidden = !p.room && (p.duck && p.cover || p.smoke > 0);
    p.rustle = Math.max(0, (p.rustle || 0) - dt); if (p.wild && p.moving && !p.rustle) { p.rustle = p.run ? 0.25 : 0.5; emit(s, 'rustle', {}); }
    if (k.shove) shove(s); if (k.flare) flare(s); if (k.can) throwCan(s); if (k.act) { const a = act(s); if (a) a.run(); }
    if (s.p.room !== p.room) return;
    june(s, dt);
    s.flares.forEach(f => { f.t -= dt; }); s.flares = s.flares.filter(f => f.t > 0); s.cans.forEach(c => { c.t -= dt; c.fly = Math.max(0, c.fly - dt * 2.2); }); s.cans = s.cans.filter(c => c.t > 0);
    if (s.alarm > 0) s.alarm -= dt; else if (!p.room && p.run && Math.hypot(p.x - u(62), (p.y - u(33.6)) * 1.2) < 150) { alarm(s); say(s, 'The green car did not like that.'); }
    const hb = PLANTS[0], near = Math.hypot(p.x - hb.x, p.y - hb.y) < 270 && !p.room; s.hushOpen = clamp((s.hushOpen == null ? 1 : s.hushOpen) + (near && p.run ? -5 : 0.7) * dt, 0, 1);
    s.lost.forEach((o, i) => lost(s, o, LOST[i], dt, dark));
    if (p.health <= 0) { p.health = 55; p.hunger = Math.max(30, p.hunger); p.room = 'home'; p.x = 600; p.y = 104; p.dir = 'f'; s.lost.forEach((o, i) => { if (o.mode !== 'calm') { [o.x, o.y] = LOST[i].at; o.mode = 'habit'; } }); s.clock = Math.min(DAY * 0.5, s.clock); emit(s, 'down', {}); }
  }
  function june(s, dt) {
    const j = s.june, p = s.p, f = s.flags;
    if (j.mode === 'draw') { j.moving = false; if (!p.room && Math.hypot(p.x - j.x, p.y - j.y) < 300) { j.mode = 'run'; j.route = [[u(46.5), u(44.5)], [u(46.5), u(41)], [u(46.5), u(23)], [u(72), u(22.6)], [J - 40, u(20.7)]]; say(s, 'Somebody small drops their chalk and bolts.'); } }
    else if (j.mode === 'run') { if (go(j, ...j.route[0], 330, dt)) { j.route.shift(); if (!j.route.length) { j.mode = 'climb'; j.k = 0; j.moving = false; } } }
    else if (j.mode === 'climb') { j.k += dt; j.dir = 'b'; j.y = u(20.7) - j.k * 130; if (j.k > 1.15) { j.mode = 'perch'; j.up = true; j.dir = 'f'; } }
    else if (j.mode === 'perch') { if (!p.room && Math.hypot(p.x - J, p.y - u(21)) < 190 && !f.perched) { f.perched = true; say(s, 'She is watching from the fire escape. She looks hungry.'); } }
    else if (j.mode === 'watch') { if (p.room || Math.hypot(p.x - J, p.y - u(21)) > 165) { j.mode = 'down'; j.up = false; j.x = J - 40; j.y = u(16.4); j.k = 0; } }
    else if (j.mode === 'down') { j.k += dt; if (j.k <= 1.35) { j.dir = 'b'; j.y = u(16.4) + j.k * 100; } else if (go(j, J + 8, u(21.2), 90, dt)) { f.food = false; f.juneMet = true; j.mode = 'met'; j.dir = 'f'; say(s, 'She is sitting on the step with the peaches. She does not run.'); } }
    else if (j.mode === 'met') { if (dist(p, j) < 220 && !p.room) face(j, p.x - j.x, p.y - j.y); }
    else if (j.mode === 'follow') { // she keeps near you, and goes in and out with you
      if ((j.room || null) !== p.room) { j.lag = (j.lag || 0) + dt; if (j.lag > 0.8) { j.lag = 0; j.room = p.room; const far = p.room ? 46 : 0; j.x = p.x + far; j.y = p.y + (p.room ? -4 : 14); j.path = null; } return; }
      const d = dist(p, j); j.moving = false;
      if (j.room) { if (d > 110) { const dx = p.x - j.x, dy = p.y - j.y; face(j, dx, dy); j.moving = true; walk(j, dx / d * 150 * dt, dy / d * 150 * dt, 9, j.room); } else face(j, p.x - j.x, p.y - j.y); }
      else if (d > 900) { const q = path(p.x, p.y, j.x, j.y); if (q && q.length > 12) { [j.x, j.y] = q[12]; j.path = null; } } else if (d > 96) follow(j, p.x, p.y, d > 260 ? 300 : 178, dt); else face(j, p.x - j.x, p.y - j.y);
    }
  }
  function lost(s, o, L, dt, dark) {
    const p = s.p, d = p.room ? 1e9 : dist(p, o), sp = 1 + dark * 0.45; o.moving = false; if (o.stun > 0) { o.stun -= dt; return; } o.puzzled = false;
    if (o.mode === 'calm') { o.k -= dt; if (o.k > 1e6) { if (o.id === 'wash') go(o, u(61), u(20.6), 40, dt) && (o.dir = 'b'); if (o.id === 'owner') o.dir = 'b'; if (o.id === 'dog') o.dir = 'f'; if (o.id === 'rosa') o.dir = 'f'; } else if (o.k <= 0) o.mode = 'home'; return; }
    // writing down what you see, if you watch without being noticed
    if (d < 330 && !(o.mode === 'come') && !s.seenLost[o.id]) { s.watch[o.id] = (s.watch[o.id] || 0) + dt; if (s.watch[o.id] > 4.5) { s.seenLost[o.id] = 1; emit(s, 'watched', { text: L.title }); } }
    const f = s.flares.find(q => dist(q, o) < 250);
    if (f || o.fear > 0) { o.fear = f ? 1.8 : o.fear - dt; const a = f || p, ax = o.x - a.x, ay = o.y - a.y, m = Math.hypot(ax, ay) || 1; o.moving = true; face(o, ax, ay); walk(o, ax / m * 92 * dt, ay / m * 74 * dt, 11); o.mode = 'home'; o.path = null; return; }
    const noise = s.cans.find(c => dist(c, o) < 460) || s.alarm > 0 && Math.hypot(o.x - u(62), o.y - u(35)) < 1500 && { x: u(62) + (o.id.length * 17 % 60), y: u(35.2) };
    if (noise) { if (dist(noise, o) > 46) follow(o, noise.x, noise.y, 74 * sp, dt); o.mode = 'noise'; return; } if (o.mode === 'noise') { o.mode = 'home'; o.path = null; }
    const see = (p.hush > 0 ? 46 : p.run ? 235 : 128) * (1 + dark * 0.55) * (p.hidden ? 0.25 : p.wild && !p.run ? 0.55 : 1), safe = p.x > u(41) && p.x < u(57) && p.y > u(7) && p.y < u(20);
    if (o.mode === 'come') {
      if (d > 430 || p.hidden && d > 60 || p.wild && !p.run && d > 170 || safe || p.room) { o.lose += dt; if (o.lose > 0.8 || p.room) { o.mode = 'home'; o.path = null; if (p.hidden || p.wild) { o.puzzled = true; o.stun = 1.8; emit(s, 'lostyou', {}); return; } } } else o.lose = 0;
      if (o.mode === 'come') { if (d > 25) follow(o, p.x, p.y, (has(s, 'hushbell') ? 40 : 66) * sp, dt); else { p.health = Math.max(0, p.health - 14); p.bump = 1; emit(s, 'touched', {}); const ax = (p.x - o.x) / (d || 1), ay = (p.y - o.y) / (d || 1); for (let i = 0; i < 14; i++) walk(p, ax * 7, ay * 7, 11, null); o.stun = 2.4; o.mode = 'home'; o.path = null; } return; }
    } else if (d < see && !safe && o.mode !== 'push') { o.mode = 'come'; o.lose = 0; o.path = null; emit(s, 'noticed', { id: o.id }); return; }
    if (o.mode === 'home') { const b = L.beat ? L.beat[o.leg] : L.at; if (Math.hypot(o.x - L.at[0], o.y - L.at[1]) > 1100 && d > 1000) { [o.x, o.y] = L.at; } if (follow(o, b[0], b[1], 52, dt)) { o.mode = 'habit'; o.k = 0; } return; }
    if (L.beat) { o.k -= dt; if (o.k <= 0 && go(o, ...L.beat[o.leg], 44, dt)) { o.leg = (o.leg + 1) % L.beat.length; o.k = 1.6 + (o.leg % 2) * 1.4; } } else { o.k += dt; o.dir = o.id === 'rosa' && o.k % 7 > 5 ? 's' : L.look; o.flip = o.id === 'rosa'; }
  }
  function flare(s) { const p = s.p; if (p.room) return; if (!has(s, 'flare')) return say(s, 'No flares left. The laundromat might have some.'); give(s, 'flare', -1); const [a, b] = ahead(p, 62); s.flares.push({ x: a, y: b, t: 10 }); emit(s, 'flare', {}); }
  const ahead = (p, n) => { const [x, y] = p.dir === 's' ? [p.flip ? -n : n, 6] : p.dir === 'b' ? [0, -n] : [0, n]; for (let k = 1; k > 0; k -= 0.2) if (!hits(null, p.x + x * k, p.y + y * k, 6)) return [p.x + x * k, p.y + y * k]; return [p.x, p.y]; };
  function throwCan(s) { const p = s.p; if (p.room) return; if (!has(s, 'can')) return say(s, 'No rattle cans left.'); give(s, 'can', -1); const [x, y] = ahead(p, 260); s.cans.push({ x, y, x0: p.x, y0: p.y, t: 8, fly: 1 }); emit(s, 'can', {}); }
  function shove(s) { const p = s.p; if (p.room || p.stamina < 18) return; p.stamina -= 18; p.push = s.time; emit(s, 'shove', {}); s.lost.forEach(o => { const d = dist(p, o); if (d > 74 || o.mode === 'calm') return; const ax = (o.x - p.x) / (d || 1), ay = (o.y - p.y) / (d || 1); for (let i = 0; i < 14; i++) walk(o, ax * 7, ay * 7, 11); o.stun = 2.2; o.mode = 'home'; o.path = null; }); }

  // ---------- What to do next. There is always something. ----------
  function goals(s) {
    const f = s.flags, b = s.bag, j = s.june.mode, out = [];
    const g = (done, t, hint) => out.push({ done: !!done, text: t, hint });
    g(f.cupboard, 'See what you have left at home', 'Go in your front door. Try the kitchen cupboard.');
    g(f.planted, 'Plant a tomato', 'The garden is through your side door, or the gate beside your building. Press E at a bed.');
    g(j !== 'draw', 'Find out who is drawing on the court', 'Cross at the crosswalk by the garden. The court gate is open.');
    g(f.june, 'Win over the kid with the chalk', j === 'perch' || j === 'run' || j === 'climb' ? (b.peach ? 'Follow the chalk arrows to the fire escape. Leave something sweet on the step.' : 'She is on the fire escape, and hungry. Something sweet might help.') : j === 'watch' ? 'Step back. Give her some room.' : 'Talk to her by the fire escape.');
    g(f.juneSupper, 'Have supper with June', s.clock > DAY * 0.45 ? 'Go home and press E at the table.' : 'Come home this evening and press E at the table. Until then, the street is yours.');
    g(f.bowlOpen, 'Get into Last Bowl', f['read-bowl-note'] || f.bowlTried ? 'The key is under a plant. There are two plants.' : 'The noodle bar is at the far south-east corner, down Quince Street.');
    g(f.lit, 'Get the power on', b.battery ? 'Take the battery to the fuse box in Last Bowl.' : 'It needs a car battery. Try the beige car outside the laundromat.');
    g(f.potOn, 'Find a pot big enough', b.pot ? 'Put it on the stove in Last Bowl.' : 'The corner grocer, by its side door in the alley.');
    g(f.bowlCooked, 'Cook a real bowl', (b.noodles ? '' : 'Noodles are at the grocer. ') + 'You need an emberleaf or a hushbell. Your notebook [N] says where strange plants grow.');
    g(f.finale, 'Eat at the counter with June', 'Sit down at Last Bowl.');
    return out;
  }
  const save = s => JSON.stringify(Object.assign({}, s, { events: [], flares: [], cans: [], alarm: 0, lost: s.lost.map(l => Object.assign({}, l, { path: null })), june: Object.assign({}, s.june, { path: null }) }));
  function load(t) { const s = JSON.parse(t); if (!s || s.v !== 1 || !s.p || !s.lost || s.lost.length !== LOST.length) throw new Error('not a save'); s.lost.forEach(l => { if (l.k == null) l.k = 1e9; }); return s; }
  root.Sim = { DAY, ITEMS, PLANTS, LOST, THINGS, RECIPES, J, create, step, act, use, cook, canCook, stock, plant, supper, sleep, goals, night, openness, ready, save, load, has, give };
})(window);
