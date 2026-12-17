// The rules of the home street. No drawing and no page here, so tests can play it on their own.
(function (root) {
  'use strict';
  const { u, hits, path, cover, wild, setNorth, setEast, BEDS, ROOFBEDS, ROOMS } = City;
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
    sugarmoth: { name: 'Sugarmoth', plant: true, food: 25, tip: 'Pure sugar' },
    popcornlily: { name: 'Popcorn lily', plant: true, food: 14, tip: 'Lightly salted. Nobody salted it' },
    meterweed: { name: 'Meterweed', plant: true, skip: 20, tip: 'Ticks. Chew it and you do not tire' },
    lanternpod: { name: 'Lanternpod', plant: true, heal: 25, tip: 'Glows when it is dark. Warm in the hand' },
    echomoss: { name: 'Echo moss', plant: true, hush: 60, tip: 'Swallows your footsteps. The lost hardly notice you' },
    gauzeleaf: { name: 'Gauzeleaf', plant: true, heal: 45, tip: 'Soft as a bandage. Works as one' },
    paperlily: { name: 'Paper lily', plant: true, hush: 50, tip: 'Folds itself into a boat. The lost stop to watch, and hardly notice you' },
    dozewort: { name: 'Dozewort', plant: true, heal: 20, food: 12, tip: 'Smells of clean sheets' },
    two: { name: 'The real one', food: 65, heal: 30, warm: 90, tip: 'Red and gold, turning slowly. TWO' },
    reel: { name: 'Fishing reel', tool: true, tip: 'New line and everything. Somebody by the canal could use it' },
    popcorn: { name: 'Stale popcorn', food: 14, tip: 'Three months old. Honestly fine' },
    brakes: { name: 'Brake set', tool: true, tip: 'BRAKES. First on Teo’s list' },
    wiring: { name: 'Roll of wiring', tool: true, tip: 'WIRING. Second on Teo’s list' },
    ticket: { name: 'Cinema ticket', tool: true, tip: 'Starlight, row F. Never torn' },
    // out of people's cars. These stay with you, and go on the shelf at home
    mixtape: { name: 'Mixtape', keep: true, tip: 'SONGS FOR DRIVING NOWHERE' },
    umbrella: { name: 'Sensible umbrella', keep: true, tip: 'Still in its little sleeve' },
    shoes: { name: 'Trail shoes', keep: true, tip: 'You can run much further' },
    shades: { name: 'Mirror shades', keep: true, wear: true, tip: 'You look incredible' },
    book: { name: '“Grow Anything”', keep: true, tip: 'One more tomato from every bed' },
    flamingo: { name: 'Inflatable flamingo', keep: true, tip: 'It lives on your roof now' },
    dice: { name: 'Fuzzy dice', keep: true, tip: 'Both say six. Suspicious' },
    camera: { name: 'Instant camera', keep: true, tip: 'One picture left' },
    ukulele: { name: 'Ukulele', keep: true, tip: 'Somebody is missing this' },
    torch: { name: 'Big torch', keep: true, tip: 'Dark places are less dark' },
    globe: { name: 'Snow globe', keep: true, tip: 'A tiny city. All its lights are on' },
    hula: { name: 'Dashboard dancer', keep: true, tip: 'Nods at everything you say' },
    record: { name: 'Signed record', keep: true, tip: 'To Teo, who fixed the van. Twice' },
    stetho: { name: 'Stethoscope', keep: true, tip: 'You tried it on one of the lost. A perfectly good heart' },
    duck: { name: 'Rubber duck', keep: true, tip: 'Wearing a tiny surgical mask' },
    hat: { name: 'Captain’s hat', keep: true, tip: 'June outranks you now' }
  };
  const PLANTS = [
    { id: 'hushbell', x: u(14.4), y: u(37.5), where: 'under the bus bench', note: 'Hums when it is quiet, and shuts if you run. The lost go still near it. Why would a flower do that?' },
    { id: 'emberleaf', x: u(69.6), y: u(20.5), where: 'by the laundromat dryer vent', note: 'Warm as a mug of tea. It only grows where warm air comes out.' },
    { id: 'moonlace', x: u(16.4), y: u(54.6), where: 'at the edge of the dry fountain', night: true, note: 'Shut all day. At night it opens all at once and the whole fountain glows.' },
    { id: 'draincap', x: u(19.6), y: u(8.4), where: 'at the alley drain', note: 'Puffs out a cloud when squeezed. I could not see my own hand.' },
    { id: 'skipvine', x: u(60.6), y: u(58.6), where: 'in the corner of the court', note: 'Coiled like a spring. It moved two tiles over while I was drawing it.' },
    { id: 'ticklefern', x: u(56), y: u(18.5), where: 'in your compost', note: 'Leans toward whoever is talking. I have started saying good morning to it.' },
    { id: 'slickpetal', x: u(88.6), y: u(61.4), where: 'on the garage oil patch', note: 'Shines like petrol on a puddle. Somebody who knows engines should see this.' },
    { id: 'sugarmoth', x: u(3.4), y: u(21), where: 'on the grocer’s spoiled fruit', note: 'The petals flap. I thought it was three moths having an argument.' },
    { id: 'popcornlily', north: true, x: u(62), y: u(-24.6), where: 'under the cinema marquee', note: 'Smells exactly like a cinema. It grew where the popcorn used to spill, so maybe they copy things.' },
    { id: 'meterweed', north: true, x: u(26), y: u(-23), where: 'up a parking meter on Market Street', note: 'It ticks. When you pick it, the meter next to it says EXPIRED.' },
    { id: 'lanternpod', north: true, x: u(33.2), y: u(-4.4), where: 'beside the green market stall', note: 'A little paper lantern with nobody’s candle in it. Brighter when somebody stands close.' },
    { id: 'echomoss', north: true, x: u(36.9), y: u(-25), where: 'in the gap by the parking garage', note: 'I clapped next to it and heard nothing at all. It leans away from the canal. They all do.' },
    { id: 'gauzeleaf', east: true, x: u(148.6), y: u(-24.4), where: 'against the clinic wall', note: 'Woven, like cloth. Mara says she did not plant it. It grew toward the clinic the week the bandages ran out.' },
    { id: 'paperlily', east: true, x: u(154.4), y: u(-40.4), where: 'on the edge of the canal, by the boat', note: 'The petals fold themselves into little boats and sail off. None of them has reached the other side.' },
    { id: 'dozewort', east: true, x: u(181.6), y: u(-12), where: 'at the top of the canal park', night: true, note: 'Only opens when everybody should be in bed. It yawned. I yawned. We looked at each other.' }];
  const area = q => q.east ? 2 : q.north ? 1 : 0, open = (s, q) => !q.north && !q.east || q.north && s.flags.north || q.east && s.flags.east;

  // ---------- The lost. Each one is a person with a habit. ----------
  const LOST = [
    { id: 'rosa', at: [u(22), u(36.8)], look: 'f', title: 'The one at the bus stop', watched: 'Always the same stop. Keeps checking up the road, then a wrist with no watch on it.', calmed: 'ROSA, the badge says. Route 9. That is her own bus she is waiting for.' },
    { id: 'wash', at: [u(60.4), u(21.4)], beat: [[u(58.4), u(21.4)], [u(61.2), u(21.4)]], title: 'The one at the laundromat', watched: 'Walks up to the window, looks at the machines, walks back. Pajama bottoms and a good jacket.', calmed: 'Stopped the moment the dryer turned. A name is sewn in the jacket on the rail: WALT.' },
    { id: 'dog', at: [u(9), u(57.6)], beat: [[u(9), u(57.4)], [u(18.6), u(57.6)], [u(19.4), u(49)], [u(9), u(48)]], title: 'The one with the lead', watched: 'Round and round the fountain with an empty lead. Stops where a dog would stop.', calmed: 'Held the ball with both hands. The lead has a tag: BISCUIT, and a phone number.' },
    { id: 'rx', at: [u(119.6), u(21.6)], look: 'b', title: 'The one at the chemist', watched: 'Holding a prescription. Reads it, looks at the dark window, folds it up, starts again.', calmed: '' },
    { id: 'owner', at: [u(113), u(57.4)], look: 'b', title: 'The one who wipes the window', watched: 'Same patch of glass, every day. It is the cleanest window in the city.', calmed: 'When the lights came on, the cloth stopped. One hand flat on the glass, the way you would check an oven.' },
    { id: 'usher', north: true, at: [u(73.4), u(-24.9)], look: 'f', title: 'The one at the cinema', watched: 'Stands very straight by the door. Every few minutes, tears a ticket that is not there and points the way in.', calmed: 'Tore it in half, gave you the stub, and stood aside. The badge says DESMOND, HEAD USHER, 31 YEARS.' },
    { id: 'shopper', north: true, at: [u(36), u(-7.6)], beat: [[u(24), u(-7.6)], [u(37), u(-7.6)], [u(50), u(-7.6)], [u(63), u(-7.6)]], title: 'The one with the trolley', watched: 'Stops at every stall, squeezes something that is not there, and moves on. Very hard to please.', calmed: 'Squeezed the tomato, sniffed it, nodded once, and put exact change in your hand.' },
    { id: 'busker', north: true, at: [u(88.6), u(-8.4)], look: 'f', title: 'The one in the square', watched: 'Left hand up, right hand moving. It took you a while to see it. There is no instrument.', calmed: 'The fingers remembered before the face did. It is the same slow song the radio plays.' },
    { id: 'queue', east: true, at: [u(145.2), u(-23.6)], look: 's', title: 'The one in the queue', watched: 'A paper number, held up where somebody will see it. Number 43. Looks at the door, then at the number, very politely.', calmed: 'Heard the number, stood up straighter, and went in to sit down. Never once pushed in.' },
    { id: 'angler', east: true, at: [u(184), u(-41)], look: 'b', title: 'The one by the water', watched: 'Casts, waits, winds in, casts again. There is no line on the rod. Has not caught anything in three months, and does not seem to mind.', calmed: 'Wound the new line on without looking. Those hands have done it ten thousand times.' }];

  const fresh = l => ({ id: l.id, x: l.at[0], y: l.at[1], mode: 'habit', dir: l.look || 'f', flip: false, moving: false, leg: 0, k: 0, fear: 0, stun: 0, lose: 0 });
  function create(seed) {
    return {
      v: 1, day: 1, clock: 20, time: 0, seed: seed || 1, p: { x: u(30), y: u(21.4), room: null, dir: 'f', flip: false, health: 100, hunger: 82, stamina: 100, tired: false, warm: 0, hush: 0, skip: 0, smoke: 0, bump: 0 },
      bag: {}, flags: {}, beds: {}, plants: {}, seenPlants: {}, seenLost: {}, watch: {}, scenes: 0, suppers: 0,
      june: { mode: 'draw', x: u(52.6), y: u(54.5), dir: 'b', flip: false, up: false, k: 0, path: null },
      lost: LOST.map(fresh),
      flares: [], cans: [], alarm: 0, sound: 0, events: []
    };
  }
  const emit = (s, type, o) => s.events.push(Object.assign({ type }, o));
  const say = (s, text) => emit(s, 'say', { text }), has = (s, k) => s.bag[k] || 0;
  function give(s, k, n) { if (ITEMS[k].keep && n > 0) s.found = Object.assign({}, s.found, { [k]: true }); s.bag[k] = has(s, k) + n; if (s.bag[k] <= 0) delete s.bag[k]; if (n > 0) emit(s, 'got', { item: k, n }); }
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
  const TEOSUPPER = [[N, '', 'Two chairs, and June’s bed pulled up to the table for a third. Teo has brought the kettle. It gets its own place.'], ['teo', 'Teo', '“This is a tomato.” He looks at it for a while. “I’d forgotten about tomatoes.”'], ['june', 'June', '“We’ve got LOADS.”'], ['teo', 'Teo', '“I drove past the clinic, the first week. The doctor there was counting who got sick and who didn’t. Said it didn’t make sense. Said she’d started asking people what they eat.”'], ['you', 'You', '“What they EAT?”'], ['teo', 'Teo', '“That’s what I said. Then they shut the bridge.”'], [N, '', 'June writes it on the wall, under TWO. It says: ASK THE DOCTOR.']];
  const FINALE = [[N, '', 'Two bowls on the counter. The radio finds its one station. Steam climbs the window.'], ['june', 'June', '“It’s nearly right. He used to put something else in it.”'], ['you', 'You', '“What?”'], ['june', 'June', '“I don’t know. Ask him.”'], ['owner', '', 'Outside, the cloth has stopped moving. He is looking at the bowls, not at you.'], ['owner', '', 'He lifts one hand and, very slowly, shakes his head. Then he holds two fingers up to the glass.'], ['you', 'You', '“…Two? Two what?”'], [N, '', 'They said nobody was left in there. Everybody said it.'], [N, '', 'You write it down: TWO.']];

  const ju = (s, ...l) => s.flags.june ? l : [];
  const MARASUPPER = s => [[N, '', 'Nobody has enough chairs. Mara has brought one from the waiting room. It still says PLEASE DO NOT REMOVE.'], ['teo', 'Teo', '“Four,” says Teo, counting cups. “Look at that. I’ll need a bigger kettle.”'], ['mara', 'Mara', '“This is the first thing I’ve eaten sitting down since the summer.” She eats the second bowl standing up, out of habit.'], ...ju(s, ['june', 'June', '“Is my mum at the Institute?”'], ['mara', 'Mara', '“She went across to help. She’s a very good nurse. That’s as much as I know, and I won’t pretend it’s more.”'], ['june', 'June', '“Okay.” She thinks about it. “She’ll like the drawing.”']), [N, '', 'You leave the lamp on in the window. Blink, blink, blink. It feels rude not to.']];
  const REPLY = s => [[N, '', 'The basket is back. The bowl inside has been washed, and dried, and wrapped in a clean cloth.'], [N, '', 'Under it, a page torn from a lab book. The handwriting shakes a little.'], ['note', 'The note', '“WHAT IS IN THIS? Nine minutes. NINE. I had only a spoonful of it left to test. Please send the recipe. Please send more. — Imre, 4th floor.”'], ['note', '', '“P.S. I have kept the lights off so as not to worry anybody. I see now that was the wrong way round.”'], ...ju(s, [N, '', 'There is something on the back, in different writing. Smaller, and very fast.'], ['note', '', '“Who drew this? Who drew the sun?”'], ['june', 'June', 'June reads it. She reads it again. She folds it up very small and holds it in both hands.'], ['june', 'June', '“She does her esses like that,” says June.'])];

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
  text('cat', 'home', 566, 268, 46, 'Say hello to the cat', s => ({ text: ['It opens one eye, recognizes the staff, and closes it again.', 'It allows one stroke. Exactly one.', 'It is purring. It stops when it sees you have noticed.'][s.day % 3] }), s => !!s.flags.cat);
  text('bunk', 'home', 715, 360, 58, 'Look at June’s corner', 'Chalk suns on the wall already. Eleven cans on strings. A very serious drawing of you, with huge hands.', s => s.flags.june);
  on('roof-sit', 'roof', 785, 116, 70, 'Sit until evening', s => { s.clock = DAY * 0.86; s.p.stamina = 100; s.p.hunger = clamp(s.p.hunger - 10, 0, 100); say(s, 'You watch the light go. The trees hold on to it longest.'); }, s => s.clock < DAY * 0.8);
  text('roof-view', 'roof', 480, 40, 120, 'Look out', () => ({ title: 'From the roof', text: 'Pink and orange all the way to the hills, and almost no smoke. It has only been three months.\n\nAcross the canal there is a long white building with every window dark. The Halden Institute. They were trying to stop it. They ran out of time.' }));

  // Garden
  const crop = (s, b) => 3 + (b.wet ? 1 : 0) + (has(s, 'book') ? 1 : 0);
  const bed = (i, room, x, y) => on('bed' + i, room, x, y + 4, 62, s => { const b = s.beds[i]; return !b ? 'Plant something' : b.n <= 0 ? 'Pick ' + crop(s, b) + ' tomatoes' : has(s, 'water') && !b.wet ? 'Water it' : ITEMS[b.k].name + ': ' + (b.n > 1 ? 'two nights' : 'one more night'); }, s => {
    const b = s.beds[i]; if (!b) { if (has(s, 'redcoat') || has(s, 'goldie')) return emit(s, 'plant', { bed: i }); return say(s, 'You need a tomato to plant. One tomato fills a bed.'); }
    if (b.n <= 0) { delete s.beds[i]; s.flags.harvest = true; return give(s, b.k, crop(s, b)); }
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
  text('bowl-radio', 'bowl', 600, 46, 50, 'Try the radio', s => ({ text: s.flags.lit ? s.flags.radio ? 'One station. Slow guitar, and every so often, your own voice, saying there is supper.' : 'One station. Slow guitar, no talking. Somebody somewhere is keeping it on.' : 'No power.' }));
  on('bowl-eat', 'bowl', 400, 186, 100, 'Eat here with June', s => { const k = has(s, 'ember') ? 'ember' : 'broth'; give(s, k, -1); s.p.hunger = 100; s.p.health = 100; s.flags.finale = true; talk(s, FINALE, 'end'); }, s => s.flags.june && !s.flags.finale && (has(s, 'ember') || has(s, 'broth')));
  text('bowl-sit', 'bowl', 400, 186, 100, 'Sit at the counter', s => ({ text: s.flags.finale ? 'Third stool from the left. It is yours now.' : !s.flags.june ? 'Six stools. It would be nicer with company.' : 'June has already chosen her stool. She would like a bowl of something made here.' }), s => s.flags.finale || !s.flags.june || !(has(s, 'ember') || has(s, 'broth')));

  // Shut for now
  text('flats', null, u(75.6), u(20.6), 54, 'Try the door', 'Locked, and stacked with chairs on the inside. There is a fire escape, though.');
  text('chemist', null, u(116), u(20.6), 48, 'Try the door', 'A steel shutter, and a good lock. HALDEN, it says, on everything. Somebody would need a key.');
  const TEO = [['brakes', 'brakes'], ['wiring', 'wiring'], ['slickpetal', 'hope']], owed = s => TEO.filter(([k, f]) => !s.flags['teo-' + f]);
  on('garage', null, u(79), u(52.6), 60, s => { const f = s.flags; return f.teo ? 'Go into the garage' : !f.june ? 'Try the door' : !f.teoHeard ? 'Knock' : owed(s).some(([k]) => has(s, k)) ? 'Pass it through the hatch' : 'Talk through the door'; }, s => {
    const f = s.flags; if (f.teo) return enter(s, 'garage', 400, 330);
    if (!f.june) return emit(s, 'note', { text: 'Locked. Through the glass: a workbench, a kettle, and a mug that is still steaming.\n\nYou knock. Nobody comes.' });
    if (!f.teoHeard) { f.teoHeard = true; return talk(s, [[N, '', 'You knock. Nothing. There is a mug on the bench, and it is still steaming.'], ['june', 'June', '“You’re doing it wrong.” She knocks: dum, da-da dum dum.'], [N, '', 'A very long silence.'], ['teo0', 'A voice', '“…Two bits.”'], ['teo0', 'A voice', '“We’re closed. Everything’s closed. Whose kid is that?”'], ['june', 'June', '“I’m June. Is the orange one yours?”'], ['teo0', 'A voice', '“Nobody touches the orange one.” Then, quieter: “Did you read the list?”'], ['you', 'You', '“Brakes. Wiring. Hope.”'], ['teo0', 'A voice', '“I ran out of street to look in. But the barrier at the top of Quince isn’t bolted. Never was. I just like people to think so.”'], ['teo0', 'A voice', '“Bring me all three and I’ll open this door. I’m Teo. Don’t tell anyone I’m nice.”']]); }
    const got = owed(s).filter(([k]) => has(s, k)); if (!got.length) return talk(s, [['teo0', 'Teo', { brakes: '“Brakes. Somebody parked an old coupe on the roof of the parking garage, up on Market. Same brakes as mine. I checked the model twice.”', wiring: '“Wiring. Good thick stuff. The Starlight has a projector older than me. It’s in there somewhere.”', hope: '“Third one’s not a part. I’m out of petrol, the whole city’s out of petrol. So: hope. If you see anything growing that smells like an engine, I want to know about it.”' }[owed(s)[0][1]]]]);
    const SAYS = { brakes: ['teo0', 'Teo', 'A hand comes out of the hatch, takes the brakes, and goes back in. “Oh, these are lovely. Who are you people?”'], wiring: ['teo0', 'Teo', '“That’s cinema wiring. That’s ninety years of kissing in the back row, that is. Perfect.”'], hope: ['teo0', 'Teo', '“What is… that’s a flower.” A long sniff. “That’s a flower, and it burns like petrol. Where did you GET this?”'] };
    const L = got.map(([k, n]) => { give(s, k, -1); f['teo-' + n] = true; return SAYS[n]; }); if (owed(s).length) return talk(s, L);
    f.teo = true; enter(s, 'garage', 400, 330); talk(s, L.concat([[N, '', 'Bolts. A lot of bolts. The shutter goes up about a meter, and you duck under it.'], ['teo', 'Teo', '“Right. Hello. Sorry. I’ve been talking to a kettle since the summer.”'], [N, '', 'Nobody says much for an hour. June holds the lamp. Then, outside, something orange clears its throat.'], ['teo', 'Teo', '“Listen to that.” He wipes his eyes with an oily wrist and makes it worse. “Listen to THAT.”'], ['june', 'June', '“It runs on FLOWERS.”'], ['teo', 'Teo', '“She does about a street per petal. Your truck would want a garden’s worth.” He looks up. “…You’ve got a garden, haven’t you?”'], ['you', 'You', '“We’ve got supper, too. Come tonight.”']]));
  });
  text('mural', null, u(79), u(40.8), 110, 'Look at the mural', 'A whole stretch of pavement covered in chalk. The street, every window of it, with people in all of them. One window has been left blank.');
  text('timetable', null, u(20.2), u(37.2), 44, 'Read the timetable', { title: 'Route 9', text: 'Every twelve minutes, until late.\n\nSomebody has been marking off the days next to it in pen. Ninety-one so far. The pen strokes are very neat.' });

  // Cars. Nobody is coming back for them today, and there is something in every one.
  const CARFINDS = [];
  function car(id, room, x, y, r2, name, look, loot, words, more) {
    const o = more || {}; CARFINDS.push(id); on(id, room, x, y, r2, s => s.flags['rum-' + id] ? 'Look at ' + name : 'Rummage through ' + name, s => {
      if (o.run) o.run(s); if (s.flags['rum-' + id]) return emit(s, 'note', { text: look }); s.flags['rum-' + id] = true; Object.keys(loot).forEach(k => give(s, k, loot[k])); emit(s, 'note', { text: look + '\n\n' + words });
    }, o.when);
  }
  text('targa', null, u(80), u(58.2), 100, s => s.flags.teo ? 'Listen to the orange car' : 'Look at the orange car', s => ({ text: s.flags.teo ? 'Ticking over, very softly, and smelling faintly of flowers. Teo has left the dust sheet folded on the seat.\n\nThe list on the dash has three lines through it.' : 'An old open-top with a steel hoop, orange as a traffic cone, its dust sheet pulled off in a heap. Somebody has been polishing it. There is a list taped to the dash: BRAKES. WIRING. HOPE.\n\nYou do not rummage. It would be like going through somebody’s diary.' }));
  car('nsx', null, u(114), u(26.3), 96, 'the red car', 'Low, red, perfect and very neatly parked. There is a ticket on it anyway, dated the day everything stopped.', { shades: 1, flare: 1 }, 'In the glovebox, in their own velvet pouch: mirror sunglasses. You try them on. Oh no. You look amazing.');
  const batt = s => !!(!s.flags.battery && (s.flags['read-grocer-note'] || s.flags.fuseSeen));
  on('passat', null, u(63), u(26.3), 96, 'Take the battery', s => { s.flags.battery = true; give(s, 'battery', 1); say(s, 'A very sensible car with a very sensible battery. Service book up to date.'); }, batt);
  car('passat-look', null, u(63), u(26.3), 96, 'the beige car', 'The most sensible car you have ever seen. There is a box of tissues on the back shelf, exactly centered.', { umbrella: 1, bandage: 1 }, 'A first-aid kit, in date. And an umbrella, folded, in its little sleeve. You feel judged.', { when: s => !batt(s) });
  car('sportage', null, u(62), u(34.4), 92, 'the green car', 'Nearly new. Mud on the mats, dog hair, a map of hill paths.', { shoes: 1 }, 'The alarm goes off the moment you touch it, but not before you have the trail shoes off the back seat. They fit. You could run for miles.', { run: s => { if (s.alarm <= 0) alarm(s); } });
  car('maverick', null, u(33), u(26.3), 110, 'your truck', 'Yours. The tank is dry. There is still a bag of compost in the bed, from the weekend you were finally going to start a garden.\n\nWell.', { mixtape: 1, can: 1 }, 'Under the seat, in your own handwriting: SONGS FOR DRIVING NOWHERE.');
  car('van', null, u(78), u(34.4), 92, 'the delivery van', 'Parcels, all sorted by street.', { book: 1, noodles: 2 }, 'One has your name on it. A book you ordered three months ago, called “Grow Anything”. It turns out you have been watering wrong.');
  car('estate', null, u(99.4), u(48.2), 80, 'the purple car', 'Packed for a holiday. Tent, buckets, a windbreak. They got as far as the corner.', { flamingo: 1, peach: 1 }, 'An inflatable flamingo, already blown up, taking up the whole back seat. It has the look of somebody who wants to see a roof.');

  // ---------- Market Street ----------
  on('gate', null, u(101), u(1.9), 84, s => s.flags.teoHeard ? 'Push the barrier aside' : 'Look at the barrier', s => { if (!s.flags.teoHeard) return emit(s, 'note', { text: 'ROAD CLOSED, and a chain with a very large bolt. Past it, Quince Street goes on up to the market. You can see the edge of a cinema sign.\n\nSomebody put this here to keep people out. Or in.' }); s.flags.north = true; setNorth(true); emit(s, 'room', {}); say(s, 'The bolt is painted on. The whole thing slides away with one hand.'); }, s => !s.flags.north);
  car('blue', null, u(44), u(-19.6), 96, 'the blue car', 'Parked half on the curb, hazard lights long dead. A learner plate in the back window.', { dice: 1, beans: 1 }, 'Two fuzzy dice, and a tin of beans in the cup holder. Everybody plans differently.');
  car('rose', null, u(74), u(-11.4), 96, 'the pink car', 'JUST MARRIED, in shaving foam that has set like plaster. Cans on strings. June would approve.', { camera: 1, can: 2 }, 'An instant camera, with one picture left in it. The other nine are on the back seat. They look so happy. You leave those.');
  car('van2', null, u(12), u(-11.4), 96, 'the painted van', 'A band van: THE LOW SUNDAYS. Every seat but the driver’s has been taken out for drums.', { ukulele: 1 }, 'No drums. But there is one small ukulele in a sock. Somebody is missing this.');
  door('carpark', u(31), u(-25.4), 'Go into the parking garage', 'carpark', 1000, 356, 'b'); exit('carpark', 1000, 376, u(31), u(-24.8), 'Back to the street');
  on('ramp', 'carpark', 1010, 36, 60, 'Up to the top deck', s => enter(s, 'deck', 70, 70, 'f')); on('ramp-down', 'deck', 70, 34, 60, 'Back down', s => enter(s, 'carpark', 1000, 70, 'f'));
  car('p-white', 'carpark', 170, 90, 90, 'the white car', 'A sun shade shaped like a cartoon cat, and a parking stub: PAY ON EXIT.', { ticket: 1, coin: 2 }, 'In the door pocket: a ticket for the Starlight, row F, never torn. And some parking money.');
  car('p-green', 'carpark', 480, 90, 90, 'the old green car', 'Toolbox, rope, high-vis, four thermos flasks. Somebody took being prepared very personally.', { torch: 1, flare: 2 }, 'A torch the size of your arm. You switch it on. Every shadow in the place takes a step back.');
  car('p-blue', 'carpark', 790, 90, 90, 'the small blue car', 'Both child seats have names on them in glitter glue. The whole floor is raisins.', { globe: 1 }, 'A snow globe in the cup holder. There is a tiny city inside, and all its lights are on. You shake it, very carefully.');
  on('p-cat', 'carpark', 320, 296, 90, s => s.flags.cat ? 'Look at the gold car' : 'Rummage through the gold car', s => { if (s.flags.cat) return say(s, 'The back seat is still warm. There is quite a lot of fur.'); s.flags.cat = true; talk(s, [[N, '', 'You open the back door. Two green eyes open too.'], [N, '', 'It is a cat. It looks at you for some time. You have the feeling you are being interviewed.'], [N, '', 'It gets down, walks past you, and heads off in the direction of your house, as if it has the address.']]); });
  car('p-red', 'carpark', 700, 296, 90, 'the dusty red car', 'Beach towels, a surfboard that does not fit, and sand in everything. The nearest sea is four hours away.', { hula: 1, can: 1 }, 'A dashboard dancer, stuck on with gum. She nods. You nod back. You take her with you, obviously.');
  once('brakes', 'deck', 420, 124, 'Take the brakes off the old coupe', { brakes: 1 }, 'Two hours, four knuckles, one full set of brakes. Sorry, whoever you are.', s => s.flags.teoHeard && !s.flags['teo-brakes']);
  text('coupe', 'deck', 420, 124, 80, 'Look at the old coupe', s => ({ text: s.flags.brakes ? 'Up on bricks now, and looking a bit hurt about it.' : 'The same shape as the orange one, but silver, and nobody has polished it in years. Leaves up to the sills.' }), s => s.flags.brakes || !s.flags.teoHeard);
  car('d-black', 'deck', 780, 124, 90, 'the black car', 'Backed in, facing the view, two folded chairs beside it. Somebody used to come up here for the sunsets.', { record: 1, peach: 1 }, 'A signed record on the passenger seat: TO TEO, WHO FIXED THE VAN. TWICE. He never picked it up.');
  text('deck-view', 'deck', 600, 30, 120, 'Look out', () => ({ title: 'From the top deck', text: 'You can see right across the canal from here, round the back of the Halden Institute.\n\nIt is not completely dark. One window, top floor, left. It blinks. It stops. It blinks again, then waits, like somebody on the other end of a phone.' }));
  on('cinema', null, u(71), u(-25.3), 54, s => s.flags.cine ? 'Go into the Starlight' : 'Try the door', s => { if (!s.flags.cine) { s.flags.cineTried = true; return say(s, 'An arm comes down across the door. Not rough. The other hand is held out, palm up, the way you would wait for a ticket.'); } enter(s, 'cinema', 200, 330); });
  exit('cinema', 200, 346, u(71), u(-24.7), 'Back to the street');
  once('popcorn', 'cinema', 160, 56, 'Look behind the counter', { popcorn: 2, coin: 1 }, 'Two boxes of popcorn. You try some. You have another.');
  once('wiring', 'cinema', 165, 276, 'Take the spare wiring', { wiring: 1 }, 'A whole drum of it under the projector, labeled SPARE, in case the show could not go on.', s => s.flags.teoHeard && !s.flags['teo-wiring']);
  on('film', 'cinema', 165, 276, 72, s => s.flags.film ? 'Stop the film' : 'Start the film', s => { s.flags.film = !s.flags.film; emit(s, 'lit', {}); if (s.flags.film && !s.flags.filmSeen) { s.flags.filmSeen = true; talk(s, [[N, '', 'It clatters, catches, and throws a square of light the size of a house.'], [N, '', 'It is an old one. Two people are walking down a street exactly like yours, arguing about soup.'], ...(s.flags.june ? [['june', 'June', '“Who wins?”'], ['you', 'You', '“Nobody. I think that’s the point.”'], ['june', 'June', '“Can we come back every week?”']] : []), ['usher', '', 'In the doorway the usher is watching too, with his cap held against his chest.']]); } }, s => s.flags.wiring || !s.flags.teoHeard);
  text('poster', null, u(81.6), u(-25.4), 54, 'Look at the poster', { title: 'COMING SOON', text: '“TOMORROW”\n\nSomebody has crossed out SOON and written EVENTUALLY.' });
  text('hardware', null, u(46.4), u(-25.4), 54, 'Try the door', 'BRIGHT & DAUGHTER, HARDWARE. Shuttered, very thoroughly, by people who sell shutters.');
  text('florist', null, u(116), u(-25.4), 54, 'Try the door', 'A flower shop. It is so full of flowers now that the door will not open. None of them are the ones in the catalog.');
  once('stall-fruit', null, u(16), u(-4.2), 'Look over the fruit stall', { redcoat: 2 }, 'Mostly jam by now. But two redcoats have seeded themselves in the awning gutter, and they are perfect.');
  once('stall-tea', null, u(43), u(-4.2), 'Look over the tea stall', { beans: 1, coin: 1 }, 'A price list, a jar of coins nobody took, and one tin of beans behind the urn.');
  text('stall-books', null, u(57), u(-4.6), 64, 'Look at the book stall', { title: 'A flyer, used as a bookmark', text: 'HALDEN INSTITUTE: VOLUNTEERS WANTED\n\n“We think the answer grows. Help us find where.”\n\nIt is dated two weeks before everyone got sick.' });
  text('barrier-west', null, u(2.4), u(-17), 70, 'Look past the barrier', 'More of the city, going on and on. The trees have joined hands over the road.\n\nNot today.');
  text('barrier-east', null, u(123.4), u(-17), 70, 'Look past the barrier', s => ({ text: 'Down the road, the canal, and a footbridge with both gates shut. There is a light on in the clinic this side of it.\n\nThe barrier is chained to a lamp post, and this time the bolt is real. ' + (s.flags.teo ? 'You would need something strong, with a hook on it. Teo might know.' : 'You will need a way through.') }), s => !s.flags.east);

  // Teo's garage
  exit('garage', 400, 346, u(79), u(53.6), 'Go outside'); on('teo-in', 'garage', 440, 134, 78, 'Talk to Teo', s => teoTalk(s), s => night(s) >= 0.5 || !s.flags.teoLamp); on('teo-out', null, u(73.2), u(57.8), 76, 'Talk to Teo', s => teoTalk(s), s => !!s.flags.teoLamp && night(s) < 0.5);
  once('teo-shelf', 'garage', 630, 66, 'Help yourself to the shelf', { flare: 3, can: 2, bandage: 1 }, 'TAKE WHAT YOU WANT, says the label. Under it: NOT THE KETTLE.');
  text('teo-radio', 'garage', 200, 66, 70, 'Look at the workbench', 'Everything is drawn around in marker, so it can be put back. There is an outline for every tool, and one for the mug.\n\nThe radio is on the same station as yours. Slow guitar, no talking.');
  function teoTalk(s) {
    const f = s.flags; if (has(s, 'record') && !f.recordGiven) { f.recordGiven = true; give(s, 'flare', 2); return talk(s, [['you', 'You', '“I think this is yours. It was on the top deck.”'], ['teo', 'Teo', '“That’s… I fixed their van.” He reads it again. “Twice. The second time was my fault.”'], ['teo', 'Teo', '“Hang on to it for me, would you? Put it on your shelf. I’ll come and visit it.”']]); }
    if (f.teoSupper && !f.east) { f.east = true; setEast(true, f.bridge); emit(s, 'lit', {}); return talk(s, [['you', 'You', '“The barrier at the end of Market Street. That one really is bolted.”'], ['teo', 'Teo', '“To a lamp post. I know. I did it. I was in a bit of a state.” He looks at the orange car. “She’s got a tow hook, you know.”'], ['teo', 'Teo', '“Nobody’s ever asked her to tow anything. She’s a lady.” A pause. “Right. Get in.”'], [N, '', 'It takes nine slickpetals, one very long chain, and a noise you will never describe to anybody who loves cars.'], ['teo', 'Teo', '“That’s the road to the canal open. And the lamp post was like that when we got there.”']]); }
    if (!f.teoLamp) { f.teoLamp = true; return talk(s, [['teo', 'Teo', '“I fixed your street lamp, by the way. The one by the court. It’s been bothering me for ninety days.”'], ['you', 'You', '“Was that you, blinking a light up high at night?”'], ['teo', 'Teo', '“No. I thought that was YOU.”'], [N, '', 'You both look across the rooftops, toward the canal, for quite a long time.']]); }
    talk(s, [['teo', 'Teo', !f.teoSupper ? '“Supper tonight, right? I’ll bring the kettle. I don’t go anywhere without the kettle.”' : ['“Your truck drinks like a truck. We’ll want a whole bed of those slickpetals.”', f.cat ? '“That cat came by. It sat in the orange one for an hour. I didn’t like to say anything.”' : '“Something’s living in a gold car in the parking garage. It looked at me. I left.”', '“There’s a light on at the clinic, over by the canal. Somebody’s still working in there.”'][s.day % 3]]]);
  }

  // ---------- The canal ----------
  car('ambulance', null, u(133.4), u(-19.4), 96, 'the ambulance', 'Doors open, blankets folded, everything put back in its place. Whoever drove this expected to need it again.', { stetho: 1, bandage: 2 }, 'A stethoscope on the seat, and two bandages from the back. Mara has left a note: TAKE THEM. I COUNTED.');
  car('staff', null, u(137), u(-11.5), 96, 'the doctor’s car', 'STAFF ONLY. A parking permit, eleven coffee cups, and a child’s seat full of medical journals.', { duck: 1, noodles: 1 }, 'On the dashboard, a rubber duck in a very small surgical mask. Somebody here was funny, before.');
  car('pickup', null, u(180), u(-17), 110, 'the old pickup', 'Waders, a cool box, and a bumper sticker: I’D RATHER BE EXACTLY HERE.', { reel: 1, hat: 1 }, 'A fishing reel, still in its box, and a captain’s hat. There is no sign of a ship.');
  on('clinic', null, u(140), u(-25.4), 54, s => s.flags.mara ? 'Go into the clinic' : 'Press the intercom', s => {
    const f = s.flags; if (f.mara) return enter(s, 'clinic', 440, 342); f.mara = true; enter(s, 'clinic', 440, 342);
    talk(s, [[N, 'The intercom', 'It crackles. Somewhere inside, something metal gets dropped.'], [N, 'The intercom', '“We’re open,” says a voice, and then, as if checking: “Are we open? Yes. Stand on the yellow line, please.”'], [N, 'The intercom', '“Fever? Cough? Any interest in walking in circles?”'], ['you', 'You', '“No. No. Not more than usual.”'], [N, 'The intercom', '“What did you have for breakfast?”'], ['you', 'You', '“…A tomato?”'], [N, '', 'The intercom says nothing for so long that you think it has broken.'], [N, 'The intercom', '“Say that again.”'], [N, '', 'Every bolt on the door opens at once.']]);
  });
  exit('clinic', 440, 352, u(140), u(-24.6), 'Go outside');
  on('ward-in', 'clinic', 760, 26, 62, 'Through to the ward', s => enter(s, 'ward', 470, 350)); on('ward-out', 'ward', 470, 372, 60, 'Back to the waiting room', s => enter(s, 'clinic', 760, 60, 'f'));
  on('caller', 'clinic', 190, 70, 76, s => s.flags.called ? 'Look at the desk' : 'Press NEXT PATIENT', s => {
    if (s.flags.called) return say(s, 'NOW SERVING 43. They are doing very well, considering.'); s.flags.called = true; const l = s.lost.find(q => q.id === 'queue'); calm(s, l); l.x = u(140); l.y = u(-34); emit(s, 'lit', {});
    talk(s, [[N, '', 'Ding. The sign on the wall thinks for a moment, and changes: NOW SERVING 43.'], ['queue', '', 'Outside, a paper number comes slowly down. Someone who has waited ninety days straightens a collar.'], ['queue', 'Number 43', '“…Thank you,” says nobody in particular. “No… no hurry.”'], ...ju(s, ['june', 'June', '“Can we call 44?”'], ['you', 'You', '“Is there a 44?”'], ['june', 'June', '“There might be.”'])]);
  });
  text('clinic-poster', 'clinic', 560, 40, 70, 'Read the posters', { title: 'On the waiting room wall', text: 'WASH YOUR HANDS.\n\nFEELING CONFUSED? ASK FOR MARA.\n\nAnd in marker, lower down: IF YOU CAN READ THIS YOU ARE PROBABLY FINE.' });
  on('mara', 'ward', 470, 100, 84, s => !s.flags.cards && s.flags.maraMet ? 'Look at the cards with Mara' : 'Talk to Mara', s => maraTalk(s));
  text('ward-rota', 'ward', 700, 66, 50, 'Read the rota', s => ({ title: 'Nights, last week of summer', text: 'Seven names. Five are crossed out, gently, with the date each of them got sick.\n\nADA: crossed over the bridge, day 4, with the last ambulance. “They need nurses.”\n\nMARA: every other box.' + (s.flags.june ? '\n\nJune is standing very close to the first name.' : '') }));
  text('ward-window', 'ward', 130, 66, 60, 'Look at the windowsill', 'Eleven jam jars, and something strange growing in every one. They are all leaning the same way: toward the desk, where she works.\n\nA label says DO NOT TALK TO THEM. Under it, in the same handwriting: (they like it.)');
  function maraTalk(s) {
    const f = s.flags, low = ['noodles', 'redcoat', 'goldie'].filter(k => !has(s, k));
    if (!f.maraMet) { f.maraMet = true; return talk(s, [['mara', 'Mara', '“You’re real. Good. I’ve been wrong about that twice.” She shakes your hand, then washes it. “Mara. I’m the doctor. I’m also the receptionist.”'], ['mara', 'Mara', '“Two hundred and fourteen people came through here. Two hundred and three got sick. Eleven didn’t. Same rooms, same air. I sat next to them. I’m one of them.”'], ['you', 'You', '“Why?”'], ['mara', 'Mara', '“That’s the wall.” It is a whole wall of cards, with string. “Ninety days I’ve looked at it. I think I’ve gone too close. You look.”']], 'cards'); }
    if (!f.cards) return emit(s, 'cards', {});
    if (f.cookTalk && !f.told) { f.told = true; return talk(s, [['you', 'You', '“He drank it, and he talked. He knew June. He said it needed salt.”'], ['mara', 'Mara', '“How long?”'], ['you', 'You', '“Four minutes. About.”'], ['mara', 'Mara', 'She sits down on the floor, quite carefully, as if it had been arranged. “Four minutes,” she says. “The best I ever got was a rash.”'], ['mara', 'Mara', '“So it’s food. It’s been SOUP. They’re all still in there, and it’s soup.”'], ['you', 'You', '“It doesn’t last.”'], ['mara', 'Mara', '“No. I can’t make it last, not with a microscope and a kettle. They could.” She nods at the window, at the long dark building over the water. “And somebody’s still in there. Same window, every night. It blinks at me. I’ve got pages of it, and I can’t read it.”'], ...ju(s, ['june', 'June', '“That says Ada.” June is at the rota. “That’s my mum. It says she went over the bridge.”'], [N, '', 'Nobody says anything. Mara holds out a hand, and June takes it, to be polite, and then doesn’t let go.']), ['mara', 'Mara', '“The bridge has a padlock. Three numbers. I don’t know them.” She stops. “…Oh, I am an IDIOT.”']]); }
    if (f.cards && !f.sent && low.length) { low.forEach(k => give(s, k, 1)); return talk(s, [['mara', 'Mara', '“You’re short of something. Here. People used to pay me in vegetables.”']]); }
    talk(s, [['mara', 'Mara', !f.cookTalk ? '“Two. Two what? Ask the man who cooked it. Or cook it yourself, and see what his face does.”' : !f.bridge ? '“Wait until dark, go and stand by the water, and count. I was so busy looking for a code. It’s just a NUMBER.”' : !f.sent ? '“Send them a bowl. If they’ve got one working freezer and half a brain, they’ll know what it is.”' : !f.maraSupper ? '“Supper? With a table? …I’ll bring a chair.”' : !f.reply ? '“Has anything come back? Go and look. I’m not nervous. I’m a doctor.”' : ['“Nine minutes, over there. Four over here. It’s the same soup. What are they doing to it?”', '“I slept six hours. I’ve written it on the chart.”', '“The plants all lean toward people. Had you noticed? I’d stopped noticing.”'][s.day % 3]]]);
  }
  // the cards: [theory, what Mara says]. Only one of them fits everybody
  const CARDS = [['HALIMA, 61', 'Piano teacher. Tap water. “Haven’t been on a bus since 1988.” Same stool, every Tuesday.'], ['OWEN, 29', 'Night porter. Bottled water. Takes the 9. In his pocket: four receipts, all for THE REAL ONE.'], ['SISTER BERNADETTE, 70', 'Tap water. Walks everywhere. Carries her own chopsticks.'], ['MARCUS, 40', 'Courier. Bottled water. Has the key to a restaurant he does not work at.'], ['IFE AND TAYO, 7', 'Twins. Tap water. Take the 9. “Mum says if we’re good we get noodles. We’re always good.”'], ['MARA, 44', 'Coffee. Works late. Only one place on the way home still has a light on.']];
  const THEORIES = [['They drank the same water', '“Half of them drink out of bottles. I tried water first. Everybody tries water first.”'], ['They all took the 9 bus', '“Halima hasn’t been on a bus since 1988. She’s quite firm about it.”'], ['They all ate at Last Bowl', ''], ['They were just lucky', '“Eleven people? I’m not writing LUCK on a medical chart.” She looks tempted.']];
  function theory(s, i) {
    if (i !== 2) return THEORIES[i][1]; s.flags.cards = true; give(s, 'goldie', 2); give(s, 'noodles', 1);
    talk(s, [['mara', 'Mara', 'She looks at the cards. She looks at her own card. “I had that every Thursday,” she says. “I had it on the way HOME.”'], ['mara', 'Mara', '“What did he put in it?”'], ['you', 'You', '“He won’t say. He can’t say. But he did this.” You hold up two fingers.'], ...ju(s, ['june', 'June', '“It’s on the wall in the noodle place! THE REAL ONE. Noodles, tomato, and TW. And then it’s rubbed out.”']), ['you', 'You', '“Two. It isn’t two of something else. It’s two tomatoes. Two KINDS.”'], ['mara', 'Mara', '“A red one and a gold one.” She is already filling your bag from the windowsill. “Go. Cook it on his stove. And give the first one to him.”']]); return null;
  }
  // the towpath
  text('cottage', null, u(182), u(-28.4), 56, 'Try the door', 'LOCK KEEPER. Shut up neatly, with the milk cancelled. A notice: THE FOOTBRIDGE IS CLOSED. I HAVE GIVEN THE NUMBER TO THE INSTITUTE, SINCE IT IS THEM THAT WANTS IT SHUT.');
  on('viewer', null, u(167), u(-39.6), 60, 'Look through the viewer', s => { if (night(s) < 0.5) return emit(s, 'note', { text: 'The Halden Institute, close enough to count the bricks. Every window dark, and the sun on all the glass.\n\nYou would see more at night. There is a bench.' }); s.flags.sawBlink = true; emit(s, 'note', { title: 'Fourth floor, on the left', text: 'A desk lamp, and a hand over it.\n\nBlink, blink, blink.\n\nBlink.\n\nBlink, blink.\n\nThen a long wait. Then the same again, just as patient. Somebody has been doing this every night for three months.' }); });
  on('quay-sit', null, u(160.4), u(-32.4), 66, 'Sit until dark', s => { s.clock = DAY * 0.96; s.p.stamina = 100; s.p.hunger = clamp(s.p.hunger - 8, 0, 100); say(s, 'The water goes pink, then purple, then black. Over the canal, one window wakes up.'); }, s => s.clock < DAY * 0.9);
  text('quay-dark', null, u(160.4), u(-32.4), 66, 'Watch the window', 'Blink, blink, blink. Blink. Blink, blink. And a long wait.\n\nIt is a comfortable bench.', s => s.clock >= DAY * 0.9);
  on('bridge', null, u(172.7), u(-40.4), 70, s => s.flags.told ? 'Try the padlock' : 'Look at the gate', s => s.flags.told ? emit(s, 'lock', {}) : emit(s, 'note', { text: 'A tall iron gate, and a padlock with three number wheels. Past it the footbridge climbs over the water to another gate, just as shut.\n\nOn the other side: the Halden Institute, very white and very quiet.' }), s => !s.flags.bridge);
  function unlock(s, code) { if (code !== '312') return false; s.flags.bridge = true; setEast(s.flags.east, true); emit(s, 'lit', {}); say(s, 'Three. One. Two. The padlock drops open as if it had been waiting.'); return true; }
  on('basket', null, u(172.7), u(-53.2), 80, s => s.flags.reply ? 'Look across' : s.flags.maraSupper ? 'Look in the basket' : s.flags.sent ? 'Look at the rope' : has(s, 'two') ? 'Put the bowl in the basket' : 'Look at the basket', s => {
    const f = s.flags; if (f.reply) return say(s, 'Somebody on the fourth floor waves. You wave back. It goes on for quite a while.');
    if (f.maraSupper) { f.reply = true; return talk(s, REPLY(s), 'end3'); }
    if (f.sent) return say(s, 'The basket is still on the far side. Give them until morning.');
    if (!has(s, 'two')) return emit(s, 'note', { text: 'The far gate is locked from the other side. But there is a pulley, a rope, and a bicycle basket with a label: FOR SAMPLES. PLEASE RING.\n\nThe bell still works. You could send them something. You know exactly what.' });
    give(s, 'two', -1); f.sent = true; emit(s, 'lit', {}); talk(s, [[N, '', 'You wedge the bowl in with your scarf and put the lid on. Red and gold, still turning.'], ...ju(s, ['june', 'June', '“Wait.” June puts a drawing on top. It is the sun, and the cat, and everybody with very big hands.']), [N, '', 'The pulley squeaks all the way across. The basket bumps against the far gate, and you ring the bell.'], [N, '', 'For a moment, nothing. Then, on the fourth floor, the light comes on. It does not blink. It stays on.'], ['you', 'You', '“Somebody’s home.”']]);
  });
  // the narrowboat
  door('boat', u(161), u(-40.7), 'Step aboard', 'boat', 410, 150); exit('boat', 410, 204, u(161), u(-40), 'Back to the towpath');
  text('boat-photo', 'boat', 130, 66, 60, 'Look at the photograph', s => ({ text: 'Four people on the roof of this boat, squinting, with instruments. THE LOW SUNDAYS, it says, and a date two summers ago.\n\nYou know the one in the yellow jacket. ' + (s.seenLost.busker > 1 ? 'You gave back the ukulele.' : 'You have seen that jacket in the square on Market Street, playing nothing at all.') }));
  once('boat-tin', 'boat', 380, 62, 'Look in the galley', { peach: 1, beans: 1, redcoat: 1 }, 'Peaches, beans, and one redcoat growing out of the sink. Boats are damp.');
  on('boat-radio', 'boat', 670, 70, 80, s => s.flags.radio ? 'Listen to the radio' : 'Look at the radio set', s => {
    if (s.flags.radio) return say(s, 'The slow guitar. Then your own voice, saying there is supper. You sound nice, actually.'); s.flags.radio = true; emit(s, 'song', {});
    talk(s, [[N, '', 'A tape machine, a car battery and a tall wire going out of the roof. The tape goes round and round. Slow guitar, no talking.'], [N, '', 'So this is the one station.'], [N, '', 'A note is taped to it: “If it stops, turn it over. Gone to find the others. Somebody should keep something on. — R.”'], ['you', 'You', 'There is a microphone. You press the button before you can think about it. “Hello. Um. There’s supper. The red building, across from the basketball court. Most nights.”'], ...ju(s, ['june', 'June', s.flags.cat ? '“We have a CAT,” June adds, very close to the microphone.' : '“Bring your own CHAIR,” June adds, very close to the microphone.']), [N, '', 'You let go of the button. The guitar comes back. It sounds a bit less lonely, or you do.']]);
  });

  // Small finds
  once('ball', null, u(34), u(58.6), 'Pick up the tennis ball', { ball: 1 }, 'A tennis ball, chewed nearly flat.');
  once('bandages', null, u(12), u(38.9), 'Look in the first-aid box', { bandage: 1 }, 'One bandage left, and a sticker that says YOU WERE BRAVE.');

  // Strange plants
  PLANTS.forEach(q => on('plant-' + q.id, null, q.x, q.y + 6, 60, 'Pick the ' + ITEMS[q.id].name.toLowerCase(), s => {
    s.plants[q.id] = s.day + 2; const first = !s.seenPlants[q.id]; s.seenPlants[q.id] = true; give(s, q.id, 1); if (first) say(s, 'New in your notebook: ' + ITEMS[q.id].name + '.');
    if (first && PLANTS.filter(p => area(p) === area(q)).every(p => s.seenPlants[p.id])) { give(s, 'bandage', 2); give(s, 'flare', 2); say(s, 'That is every strange plant around here. June has drawn you a medal.'); }
  }, s => ready(s, q) && openness(s, q) > 0.6));
  const ready = (s, q) => (s.plants[q.id] || 0) <= s.day;
  function openness(s, q) { if (q.night) return night(s); return q.id === 'hushbell' ? (s.hushOpen == null ? 1 : s.hushOpen) : 1; }

  // June
  const J = u(79.6);
  on('june-food', null, J + 6, u(21.1), 84, 'Leave the peaches on the step', s => { give(s, 'peach', -1); s.flags.food = true; s.june.mode = 'watch'; say(s, 'You put the tin down. Maybe give her some room.'); }, s => s.june.mode === 'perch' && has(s, 'peach'));
  text('june-hungry', null, J + 6, u(21.1), 84, 'Wave', 'She waves back, then rubs her stomach. Something from your cupboard, maybe. Something sweet.', s => s.june.mode === 'perch' && !has(s, 'peach'));
  function juneTalk(s) {
    if (!s.flags.june) { s.flags.june = s.flags.juneMet = true; give(s, 'can', 4); s.june.mode = 'follow'; return talk(s, juneFirst(s)); }
    const f = s.flags, t = !s.seenPlants.hushbell ? '“There’s a flower under the bus bench that hums. It shuts if you run. The bus lady likes it.”' : !s.seenLost.rosa || s.seenLost.rosa < 2 ? '“Give the bus lady the humming flower. Just hold it out.”' : !f.lit ? '“The noodle place just needs a car battery. The boring car has one.”' : !f.potOn ? '“You need a BIG pot. The grocer has one. Go in the side.”' : !f.finale ? '“Can we have noodles? At the counter? I have a stool.”' : !f.teoHeard ? '“Somebody’s in the garage. There’s a mug. Knock, and I’ll show you how to do it properly.”' : !f.north ? '“He said the barrier on Quince isn’t really bolted. Let’s go and PUSH it.”' : !f.brakes ? '“The brakes are on the roof of the parking garage. Can we look in ALL the cars?”' : !f.wiring && !f.cine ? (has(s, 'ticket') ? '“The man at the cinema wants a ticket. You HAVE a ticket.”' : '“The cinema man won’t let you in without a ticket. People leave tickets in cars.”') : !f.wiring ? '“The projector! It’s in the cinema. It’s huge.”' : !f['teo-hope'] && !has(s, 'slickpetal') ? '“There’s a flower next to the garage that smells like a bus. Is that hope?”' : !f.teo ? '“Take it to him! Take it to him!”' : !f.teoSupper ? '“Teo’s coming to supper. He’s bringing a KETTLE.”' : !f.east ? '“Teo’s car has a HOOK on it. I looked.”' : !f.mara ? '“There’s a button on the clinic door. Can I press it? You press it.”' : !f.cards ? '“She’s got string on her wall. I’d like string.”' : !f.cookTalk ? (has(s, 'two') ? '“Give it to him! He’s outside the noodle place. He’s ALWAYS outside the noodle place.”' : '“A red one and a gold one. On the big stove. I’ll count.”') : !f.told ? '“He called me Junebug.” She has said this four times.' : !f.bridge ? '“It’s blinking a NUMBER. We have to go when it’s dark.”' : !f.sent ? '“I’ve done a drawing for the basket. It’s got everybody in.”' : !f.maraSupper ? '“FOUR people. We need more chairs.”' : !f.reply ? '“Can we look in the basket? Can we look NOW?”' : '“She does her esses like that.”';
    talk(s, [['june', 'June', t]]);
  }

  // Meeting the lost with something kind in your hand
  function calm(s, l, secs) { l.mode = 'calm'; l.k = secs || 1e9; l.moving = false; l.fear = 0; s.seenLost[l.id] = 2; }
  function lostAct(s, l) {
    const p = s.p, d = dist(p, l);
    if (l.id === 'owner' && d < 130 && has(s, 'two') && !s.flags.cookTalk) return { label: 'Hold out the bowl', run: () => { give(s, 'two', -1); s.flags.cookTalk = true; calm(s, l); talk(s, [['owner', '', 'He looks into the bowl for a long time. Two colors, turning slowly round each other.'], ['owner', '', 'He takes it in both hands. He drinks it standing up, the way cooks do.'], [N, '', 'The gray goes out of his face like a tide going out.'], ['cook', 'The cook', '“…Needs salt.”'], ...ju(s, ['june', 'June', '“You TALKED.”'], ['cook', 'The cook', '“Junebug.” He looks down at her, and his whole face comes back. “You got tall. Are you eating?”']), ['you', 'You', '“What’s your name?”'], ['cook', 'Sam', '“Sam. It’s on the license.” He looks at his hands. “Two. I kept saying it. Red for the body, gold so it stays. My mother’s. Never use just the one.”'], ['cook', 'Sam', '“It was very… far away, where I was. I could see you all in the window. It was nice. It was like television.”'], [N, '', 'Four minutes. You count them. Then, slowly, the gray comes back in.'], ['owner', '', 'But he keeps hold of the bowl. And when June takes his sleeve, he looks to see who it is.'], ['you', 'You', '“It works. It works, and it doesn’t last.”']]); } };
    if (d > 130 || l.mode === 'calm' && l.k > 1e6) return null;
    if (l.id === 'dog' && has(s, 'ball')) return { label: 'Hold out the tennis ball', run: () => { give(s, 'ball', -1); calm(s, l); talk(s, [['dog', 'The one with the lead', 'The hands come up, and for a second you are ready to run.'], ['dog', '', 'They take the ball. Very gently, with both hands. The lead swings, and you can read the tag: BISCUIT.'], [N, '', 'Far off, past the park, something barks. Once.']]); } };
    if (l.id === 'usher' && has(s, 'ticket')) return { label: 'Hand over the ticket', run: () => { give(s, 'ticket', -1); calm(s, l); s.flags.cine = true; talk(s, [['usher', 'The one at the cinema', 'It looks at the ticket. It looks at you. Very carefully, along the dotted line, it tears it in half.'], ['usher', 'Desmond', '“…Row F,” says a voice like a door that has not been opened in months. “Enjoy… the…”'], [N, '', 'He stands aside and points the way with one white glove. The badge says HEAD USHER, 31 YEARS.']]); } };
    if (l.id === 'shopper' && (has(s, 'redcoat') || has(s, 'goldie'))) return { label: 'Hold out a tomato', run: () => { give(s, has(s, 'redcoat') ? 'redcoat' : 'goldie', -1); calm(s, l); give(s, 'coin', 3); talk(s, [['shopper', 'The one with the trolley', 'It stops. It takes the tomato out of your hand and squeezes it, and sniffs the top, and holds it up to the light.'], ['shopper', '', 'One nod. Then it opens a small purse and counts out exact change.'], [N, '', 'You have just been paid for a tomato. It is the most normal thing that has happened in three months.']]); } };
    if (l.id === 'angler' && has(s, 'reel')) return { label: 'Hold out the fishing reel', run: () => { give(s, 'reel', -1); calm(s, l); give(s, 'coin', 2); give(s, 'beans', 1); talk(s, [['angler', 'The one by the water', 'It turns the reel over once. Then the hands just do it: click, thread, wind, knot. It takes about nine seconds.'], ['angler', '', 'Cast. Wait. And then, for the first time in three months, a bite.'], [N, '', 'It is a tin of beans. It is handed to you with enormous dignity.']]); } };
    if (l.id === 'busker' && has(s, 'ukulele')) return { label: 'Hold out the ukulele', run: () => { give(s, 'ukulele', -1); calm(s, l); emit(s, 'song', {}); talk(s, [['busker', 'The one in the square', 'The hand stops halfway through a chord that was never there.'], ['busker', '', 'It takes the ukulele the way you would take a sleeping cat. Then it plays. Slowly at first. Then not slowly.'], ...(s.flags.june ? [['june', 'June', '“That’s the song on the radio.”'], ['you', 'You', '“Yeah. So who’s playing it on the radio?”']] : [])]); } };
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
    const i = ITEMS[k], p = s.p; if (has(s, k) && i.wear) { s.flags['wear-' + k] = !s.flags['wear-' + k]; return true; } if (!has(s, k) || !i || !(i.food || i.heal || i.smoke || i.skip || i.hush)) return false;
    if (i.heal && !i.food && p.health >= 100) { say(s, 'You are not hurt.'); return false; }
    give(s, k, -1); p.hunger = clamp(p.hunger + (i.food || 0), 0, 100); p.health = clamp(p.health + (i.heal || 0), 0, 100);
    if (i.warm) p.warm = i.warm; if (i.hush) p.hush = i.hush; if (i.skip) { p.skip = i.skip; p.stamina = 100; p.tired = false; } if (i.smoke) p.smoke = i.smoke; return true;
  }
  const RECIPES = [{ k: 'soup', needs: { tomato: 2 }, at: 'any' }, { k: 'plain', needs: { noodles: 1, tomato: 1 }, at: 'any' }, { k: 'ember', needs: { noodles: 1, tomato: 1, emberleaf: 1 }, at: 'bowl' }, { k: 'broth', needs: { noodles: 1, hushbell: 1 }, at: 'bowl' }, { k: 'two', needs: { noodles: 1, redcoat: 1, goldie: 1 }, at: 'bowl', when: s => s.flags.cards }];
  const stock = (s, k) => k === 'tomato' ? has(s, 'redcoat') + has(s, 'goldie') : has(s, k);
  const canCook = (s, r) => Object.keys(r.needs).every(k => stock(s, k) >= r.needs[k]);
  function cook(s, k) { const r = RECIPES.find(q => q.k === k); if (!r || r.when && !r.when(s) || !canCook(s, r)) return false; Object.keys(r.needs).forEach(n => { for (let i = 0; i < r.needs[n]; i++) give(s, n === 'tomato' ? (has(s, 'redcoat') > has(s, 'goldie') ? 'redcoat' : 'goldie') : n, -1); }); give(s, k, 1); s.flags.cooked = true; if (k === 'two') say(s, 'Red, then gold. They turn slowly round each other and do not mix.'); if (r.at === 'bowl') s.flags.bowlCooked = true; return true; }
  function plant(s, bed, k) { if (s.beds[bed] || !has(s, k)) return false; give(s, k, -1); s.beds[bed] = { k, n: 2, wet: false }; s.flags.planted = true; return true; }
  function supper(s, k) { // one dish for the table, then bed
    const i = ITEMS[k]; if (!has(s, k) || !i.food) return false; give(s, k, -1); s.p.hunger = clamp(s.p.hunger + i.food + 15, 0, 100); s.suppers++;
    if (s.flags.sent && !s.flags.maraSupper) { s.flags.maraSupper = true; talk(s, MARASUPPER(s), 'sleep'); return true; }
    if (s.flags.teo && !s.flags.teoSupper) { s.flags.teoSupper = true; talk(s, TEOSUPPER, 'sleep'); return true; }
    if (s.flags.june) { s.flags.juneSupper = true; const lines = SCENES[s.scenes]; if (lines) { s.scenes++; talk(s, lines, 'sleep'); return true; } } sleep(s); return true;
  }
  function sleep(s) {
    s.day++; s.clock = 0; const p = s.p; p.health = clamp(p.health + 45, 0, 100); p.stamina = 100; p.hunger = clamp(p.hunger - 22, 12, 100); p.warm = p.hush = p.skip = p.smoke = 0; s.alarm = 0;
    Object.keys(s.beds).forEach(i => { s.beds[i].n--; }); s.lost.forEach((l, i) => { if (l.mode !== 'calm') { [l.x, l.y] = LOST[i].at; l.mode = 'habit'; l.path = null; } });
    p.room = 'home'; p.x = 600; p.y = 104; p.dir = 'f'; if (s.flags.june) Object.assign(s.june, { room: 'home', x: 716, y: 270, mode: 'follow' }); if (s.flags.teoSupper && !s.flags.told2) { s.flags.told2 = true; emit(s, 'end2', {}); } emit(s, 'dawn', { day: s.day, ripe: Object.values(s.beds).filter(b => b.n <= 0).length });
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
    const p = s.p, dark = night(s); s.time += dt; setNorth(s.flags.north); setEast(s.flags.east, s.flags.bridge); if (!s.flags.finaleOpen) s.clock = Math.min(DAY, s.clock + dt);
    ['warm', 'hush', 'skip', 'smoke', 'bump'].forEach(n => { p[n] = Math.max(0, p[n] - dt); });
    const l = Math.hypot(k.x, k.y) || 1; p.moving = !!(k.x || k.y); p.duck = !!k.duck && !p.room; p.run = p.moving && !!k.run && !p.tired && !p.duck;
    if (p.moving) { const sp = (p.duck ? 58 : p.run ? RUN : WALK) * (p.hunger <= 0 ? 0.82 : 1); face(p, k.x, k.y); walk(p, k.x / l * sp * dt, k.y / l * sp * 0.88 * dt, 11, p.room); }
    if (p.run && !p.warm && !p.skip) { p.stamina -= (has(s, 'shoes') ? 8 : 15) * dt; if (p.stamina <= 0) { p.stamina = 0; p.tired = true; } } else p.stamina = Math.min(100, p.stamina + (p.moving ? 10 : 17) * dt); if (p.tired && p.stamina > 30) p.tired = false;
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
    g(f.teoHeard, 'Find out who is in the garage', 'A steaming mug, and nobody home. Knock on the garage door, south of your street.');
    g(f.north, 'See what is up Quince Street', 'The barrier at the top of Quince Street is not really bolted.');
    g(f.brakes, 'BRAKES: find some for the orange car', 'An old coupe on the top deck of the parking garage, west along Market Street. Rummage through the other cars on the way up.');
    g(f.wiring, 'WIRING: look in the Starlight cinema', f.cine ? 'It is by the projector.' : b.ticket ? 'Hand your ticket to the one at the cinema door.' : 'The one at the door wants a ticket. Somebody left one in a car in the parking garage.');
    g(f['teo-hope'] || b.slickpetal, 'HOPE: find something that smells like an engine', 'A strange plant called slickpetal grows on the oil patch beside the garage.');
    g(f.teo, 'Take Teo his three things', 'Pass them through the garage door.');
    g(f.teoSupper, 'Have Teo to supper', 'Go home this evening and press E at the table.');
    g(f.east, 'Get past the barrier on Market Street', 'The one at the east end is really bolted. Teo has a car with a tow hook. Ask him.');
    g(f.mara, 'Ask the doctor', 'The clinic is past the barrier, at the east end of Market Street. Press the intercom.');
    g(f.cards, 'Work out what the eleven have in common', 'Talk to Mara in the ward, behind the waiting room, and read her cards.');
    g(f.cookTalk, b.two ? 'Take the bowl to the cook' : 'Cook the real one', b.two ? 'He is outside Last Bowl, where he always is.' : 'On the big stove at Last Bowl: noodles, one redcoat, one goldie. Mara gives you anything you are short of.');
    g(f.told, 'Tell Mara it worked', 'For four minutes. She will want to know.');
    g(f.bridge, 'Open the footbridge', 'The padlock wants three numbers. After dark, sit on the bench by the canal and count what the window does.');
    g(f.sent, 'Send a bowl across the canal', b.two ? 'Put it in the basket, in the middle of the footbridge.' : 'Cook one more real one at Last Bowl, then take it out onto the footbridge.');
    g(f.maraSupper, 'Have everyone to supper', 'All four of you. Go home this evening and press E at the table.');
    g(f.reply, 'See if anybody answered', 'Look in the basket on the footbridge.');
    return out;
  }
  const save = s => JSON.stringify(Object.assign({}, s, { events: [], flares: [], cans: [], alarm: 0, lost: s.lost.map(l => Object.assign({}, l, { path: null })), june: Object.assign({}, s.june, { path: null }) }));
  function load(t) { const s = JSON.parse(t); if (!s || s.v !== 1 || !s.p || !s.lost || !Array.isArray(s.lost)) throw new Error('not a save'); s.lost = LOST.map(l => s.lost.find(q => q.id === l.id) || fresh(l)); // older saves know fewer people
    s.lost.forEach(l => { if (l.k == null) l.k = 1e9; }); return s; }
  const KEEPS = Object.keys(ITEMS).filter(k => ITEMS[k].keep);
  root.Sim = { CARDS, THEORIES, theory, unlock, open, CARFINDS, KEEPS, DAY, ITEMS, PLANTS, LOST, THINGS, RECIPES, J, create, step, act, use, cook, canCook, stock, plant, supper, sleep, goals, night, openness, ready, save, load, has, give };
})(window);
