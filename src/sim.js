// The rules: moving, hunger, foraging, cooking, the infected. No drawing here, so tests can run it directly.
(function (root) {
  'use strict';
  const map = root.World.build();
  const { W, H, T } = map;

  const TUNE = {
    walk: 3.6, sprint: 5.5, sneak: 1.9, radius: 0.3,
    staminaUse: 17, staminaBack: 15, shoveCost: 25, raidShove: 14, shoveRange: 1.5, stun: 2.6, raidStun: 7,
    hungerDrain: 0.1, starve: 1.2, regen: 0.45, regrow: 170, search: 0.7, reach: 1.45,
    sight: 6.5, nightSight: 1.25, notice: 1.5, hearSprint: 6.5, hearCan: 13, chase: 3.1, nightChase: 3.7, wander: 0.6, hit: 14, grab: 1.4, hitEvery: 2.5, forget: 2.5, alarm: 22
  };

  // Everything edible or medicinal here is made up for the game.
  const ITEMS = {
    tomato: { name: 'Tomato (any kind)', food: 7, tip: 'A little food' }, // recipes only; what you carry is one of the next three
    redcoat: { name: 'Redcoat tomato', many: 'Redcoats', food: 7, tip: 'Eat, plant or serve' },
    goldie: { name: 'Goldie tomato', many: 'Goldies', food: 7, tip: 'Eat, plant or serve' },
    stripe: { name: 'Stripeling tomato', many: 'Stripelings', food: 7, tip: 'Eat, plant or serve' },
    apple: { name: 'Apple', food: 9, tip: 'A little food' },
    mushroom: { name: 'Mushroom', food: 5, health: -8, tip: 'Hurts raw; fine cooked' },
    frostberry: { name: 'Frostberry', food: 2, stamina: 100, tip: 'Refills stamina' },
    sunleaf: { name: 'Sunleaf', health: 10, tip: 'Heals a little; better as tea' },
    beans: { name: 'Tinned beans', many: 'Tinned beans', food: 15, tip: 'Some food' },
    water: { name: 'Water', tip: 'For cooking' },
    wood: { name: 'Firewood', tip: 'For cooking' },
    can: { name: 'Rattle can', tip: 'Throw it (Q) to draw them away' },
    bandage: { name: 'Bandage', health: 35, tip: 'Heals' },
    stew: { name: 'Garden stew', food: 45, health: 12, tip: 'A proper meal' },
    chili: { name: 'Bean chili', food: 55, full: 90, tip: 'Big meal; hunger slows for a while' },
    baked: { name: 'Baked apples', food: 30, stamina: 60, tip: 'Food and stamina' },
    tea: { name: 'Sunleaf tea', health: 45, tip: 'Heals a lot' },
    crowbar: { name: 'Crowbar', tool: true, tip: 'Pries boards off' },
    keycard: { name: 'Institute pass', tool: true, tip: 'Opens a card door' },
    lanyard: { name: 'Staff lanyard', tool: true, tip: 'It says RECORDS' },
    slides: { name: 'Slide tray', tool: true, tip: 'For the test bench' },
    battery: { name: 'Car battery', tool: true, tip: 'Heavy, but still charged' }
  };
  const RECIPES = [
    { makes: 'stew', needs: { tomato: 2, mushroom: 1, water: 1, wood: 1 } },
    { makes: 'chili', needs: { beans: 1, tomato: 1, water: 1, wood: 1 } },
    { makes: 'baked', needs: { apple: 2, wood: 1 } },
    { makes: 'tea', needs: { sunleaf: 2, water: 1, wood: 1 } }
  ];

  function create(opts) {
    opts = opts || {};
    const s = {
      time: 0, seed: opts.seed || 7, over: false, won: false,
      p: { x: map.start.x, y: map.start.y, fx: 0, fy: 1, health: 100, hunger: 75, stamina: 100, full: 0, tired: false, hidden: false, moving: 0, hurt: 0, shove: 0 },
      bag: { apple: 1, water: 1 },
      done: {},      // searched boxes, read notes, opened gates
      grown: {},     // plant id -> time it is ripe again
      seen: {},      // areas visited
      tried: {},     // locked doors found
      tips: {},      // help already shown
      journal: [],
      search: null,
      noise: null,
      stats: { picked: 0, cooked: 0, hits: 0, shoves: 0 },
      z: (opts.noInfected ? [] : map.infected).map(([x, y], i) => ({ id: i, x: x + 0.5, y: y + 0.5, hx: x + 0.5, hy: y + 0.5, dx: 0, dy: 1, mode: 'wander', t: i % 3, tx: x + 0.5, ty: y + 0.5, stun: 0, cool: 0 })),
      events: []
    };
    colony.setup(s, opts.noInfected);
    return s;
  }

  const emit = (s, type, data) => s.events.push(Object.assign({ type }, data));
  function rnd(s) { s.seed = (s.seed * 1664525 + 1013904223) >>> 0; return s.seed / 4294967296; }
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  const inRect = (r, x, y) => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
  const KINDS = ['redcoat', 'goldie', 'stripe'];
  const has = (s, item) => item === 'tomato' ? KINDS.reduce((a, k) => a + (s.bag[k] || 0), 0) : s.bag[item] || 0;
  function give(s, item, n) {
    if (item === 'tomato') { for (; n < 0; n++) give(s, KINDS.reduce((a, k) => has(s, k) > has(s, a) ? k : a), -1); return; } // uses up the kind you have most of
    s.bag[item] = has(s, item) + n; if (s.bag[item] <= 0) delete s.bag[item]; }

  function blocked(s, tx, ty) {
    if (map.solidTile(map.get(tx, ty)) || map.solids.has(ty * W + tx)) return true;
    for (const g of gates) if (!s.done[g.id] && g.tiles.some(t => t[0] === tx && t[1] === ty)) return true;
    return false;
  }
  const gates = map.things.filter(t => t.kind === 'gate');
  const colony = root.Colony({ map, has, give, emit, rnd, blocked, move, dist, ITEMS });

  function fits(s, x, y, r) {
    for (let ty = Math.floor(y - r); ty <= Math.floor(y + r); ty++)
      for (let tx = Math.floor(x - r); tx <= Math.floor(x + r); tx++) if (blocked(s, tx, ty)) return false;
    return true;
  }
  function move(s, o, dx, dy, r) {
    let moved = false;
    if (dx && fits(s, o.x + dx, o.y, r)) { o.x += dx; moved = true; }
    if (dy && fits(s, o.x, o.y + dy, r)) { o.y += dy; moved = true; }
    return moved;
  }
  function sees(s, x0, y0, x1, y1) {
    const n = Math.ceil(dist(x0, y0, x1, y1) * 4);
    for (let i = 1; i < n; i++) {
      const x = Math.floor(x0 + (x1 - x0) * i / n), y = Math.floor(y0 + (y1 - y0) * i / n);
      if (map.opaqueTile(map.get(x, y))) return false;
      for (const g of gates) if (!s.done[g.id] && g.tiles.some(t => t[0] === x && t[1] === y)) return false;
    }
    return true;
  }

  const centre = t => [t.x + (map.wide(t) || (t.tiles && t.tiles.length > 1) ? 1 : 0.5), t.y + 0.5];
  function usable(s, t) {
    if (t.kind === 'plant') return !(s.grown[t.id] > s.time);
    if (t.kind === 'box' || t.kind === 'gate') return !s.done[t.id];
    if (t.kind === 'person') return !s.people[t.who].home;
    if (t.kind === 'mate') return s.people[t.who].home;
    return true;
  }
  function nearest(s) {
    let best = null, bd = TUNE.reach;
    for (const t of map.things) {
      if (!usable(s, t)) continue;
      const [x, y] = centre(t);
      const d = dist(s.p.x, s.p.y, x, y) - (map.wide(t) ? 0.5 : 0);
      if (d < bd) { bd = d; best = t; }
    }
    return best;
  }

  // Hidden sets. Finding the last one of a set pays a little.
  const SETS = {
    stone: { name: 'Painted stones', gift: { can: 3, bandage: 1, beans: 2 }, end: 'Under the last one is a bag, and a note: IF YOU FOUND THEM ALL YOU ARE MY FRIEND. JUNE.' },
    label: { name: 'Plant labels', gift: { sunleaf: 3, bandage: 2 }, end: 'Behind the last one is a paper packet, sealed with wax. On it, in the same small hand: FOR WHOEVER READS LABELS.' }
  };
  Object.keys(SETS).forEach(k => { SETS[k].all = map.things.filter(t => t.kind === 'note' && t.look === k); });
  const found = (s, set) => set.all.filter(t => s.done[t.id]).length;
  function interact(s, t) {
    if (t.kind === 'plant') {
      const n = 1 + (rnd(s) < 0.45 ? 1 : 0);
      give(s, t.item, n); s.grown[t.id] = s.time + TUNE.regrow; s.stats.picked += n;
      if (KINDS.includes(t.item)) s.kinds[t.item] = true;
      emit(s, 'got', { text: '+' + n + ' ' + ITEMS[t.item].name });
    } else if (t.kind === 'note') {
      if (!s.done[t.id]) { s.done[t.id] = true; s.journal.push(t.id); if (t.rules) s.out[t.rules] = true;
        if (SETS[t.look] && found(s, SETS[t.look]) === SETS[t.look].all.length) { const gift = SETS[t.look].gift; Object.keys(gift).forEach(k => give(s, k, gift[k])); emit(s, 'got', { text: 'The whole set! ' + Object.keys(gift).map(k => '+' + gift[k] + ' ' + ITEMS[k].name).join(', ') }); }
      }
      const set = SETS[t.look], n = set && found(s, set);
      emit(s, 'note', { title: t.title, text: t.text + (!set ? '' : '\n\n' + (n < set.all.length ? set.name + ' found: ' + n + ' of ' + set.all.length + '.' : 'That is all ' + n + '. ' + set.end)) });
    } else if (s.raid && t.kind !== 'mate') emit(s, 'say', { text: 'Not now!' });
    else if (t.kind === 'stove') emit(s, 'stove', {});
    else if (t.kind === 'table') emit(s, 'supper', {});
    else if (t.kind === 'bed') colony.tend(s, t);
    else if (t.kind === 'person') colony.meet(s, t);
    else if (t.kind === 'mate') colony.visit(s, t);
    else if (t.kind === 'look') emit(s, 'say', { text: t.text });
    else if (t.kind === 'bench') colony.bench(s);
    else if (t.kind === 'gate') {
      if (t.needs === 'lanyard' && has(s, 'lanyard')) emit(s, 'lock', { id: t.id });
      else if (has(s, t.needs)) { s.done[t.id] = true; emit(s, 'open', { text: { crowbar: 'The boards come away.', keycard: 'The reader blinks green.' }[t.needs] }); if (t.needs === 'crowbar') s.noise = { x: s.p.x, y: s.p.y, r: 8, t: 1 }; }
      else { s.tried[t.id] = true; emit(s, 'say', { text: t.text }); }
    }
  }

  function use(s, item) {
    const it = ITEMS[item], p = s.p;
    if (!it || !has(s, item) || it.tool || s.over) return false;
    if (!it.food && !it.health && !it.stamina) return false;
    if (!it.food && it.health && !it.stamina && p.health >= 100) { emit(s, 'say', { text: 'You are not hurt.' }); return false; }
    give(s, item, -1);
    p.hunger = Math.min(100, p.hunger + (it.food || 0));
    p.health = Math.max(1, Math.min(100, p.health + (it.health || 0)));
    p.stamina = Math.min(100, p.stamina + (it.stamina || 0));
    if (it.stamina) p.tired = false;
    if (it.full) p.full = it.full;
    emit(s, 'ate', { text: it.name });
    return true;
  }
  const canCook = (s, r) => Object.keys(r.needs).every(k => has(s, k) >= r.needs[k]);
  function cook(s, makes) {
    const r = RECIPES.find(x => x.makes === makes);
    if (!r || !canCook(s, r)) return false;
    Object.keys(r.needs).forEach(k => give(s, k, -r.needs[k]));
    give(s, makes, 1); s.stats.cooked++;
    emit(s, 'cooked', { text: 'Cooked: ' + ITEMS[makes].name });
    return true;
  }

  function shove(s) {
    const p = s.p;
    const cost = p.held > 0 ? Math.min(p.stamina, TUNE.raidShove) : s.raid ? TUNE.raidShove : TUNE.shoveCost; // you can always break a grab
    if (p.stamina < cost || p.shove > 0) return;
    p.stamina -= cost; p.shove = 0.35; s.stats.shoves++;
    p.held = 0; emit(s, 'shove', {});
    for (const z of s.z) {
      const d = dist(p.x, p.y, z.x, z.y);
      if (d > TUNE.shoveRange || !sees(s, p.x, p.y, z.x, z.y)) continue;
      z.stun = z.raid ? Math.max(1.5, TUNE.raidStun - s.raid.t / 8) : TUNE.stun; z.grab = 0;
      const ux = (z.x - p.x) / (d || 1), uy = (z.y - p.y) / (d || 1);
      for (let i = 0; i < 6; i++) move(s, z, ux * 0.2, uy * 0.2, TUNE.radius);
    }
  }
  function throwCan(s) {
    if (!has(s, 'can')) { emit(s, 'say', { text: 'Nothing to throw.' }); return; }
    give(s, 'can', -1);
    const c = { x: s.p.x, y: s.p.y };
    for (let i = 0; i < 28; i++) if (!move(s, c, s.p.fx * 0.25, s.p.fy * 0.25, 0.1)) break;
    s.noise = { x: c.x, y: c.y, r: TUNE.hearCan, t: 3.5, can: true };
    emit(s, 'can', {});
  }

  function stepInfected(s, z, dt) {
    const p = s.p, d = dist(p.x, p.y, z.x, z.y), night = s.clock >= colony.DAY;
    z.cool = Math.max(0, z.cool - dt);
    if (z.stun > 0) { z.stun -= dt; return; }
    if (z.wait > 0) { z.wait -= dt; return; }
    if (z.raid) return colony.stepRaider(s, z, dt);
    let sight = TUNE.sight * (night ? TUNE.nightSight : 1);
    if (p.sneaking) sight *= 0.55;
    if (p.hidden) sight = 1.3;
    const facing = (p.x - z.x) * z.dx + (p.y - z.y) * z.dy > -0.2 * d;
    const spots = d < (z.mode === 'chase' ? sight * 1.35 : sight) && (facing || d < 1.6 || z.mode === 'chase') && sees(s, z.x, z.y, p.x, p.y);
    const decoy = s.noise && s.noise.can && dist(s.noise.x, s.noise.y, z.x, z.y) < s.noise.r;
    if (spots && !(decoy && d > 2.5)) {
      if (z.mode !== 'chase') { // it stops and stares first
        if (!z.notice) emit(s, 'noticed', {});
        z.notice = (z.notice || 0) + dt * (d < 2 ? 3 : 1) * (night ? 1.5 : 1); z.dx = (p.x - z.x) / (d || 1); z.dy = (p.y - z.y) / (d || 1);
        if (z.notice < TUNE.notice) { z.mode = 'stare'; z.t = 1.2; return; }
        emit(s, 'spotted', {});
      }
      z.mode = 'chase'; z.t = TUNE.forget; z.tx = p.x; z.ty = p.y;
    } else if (s.noise && (decoy || z.mode !== 'chase') && dist(s.noise.x, s.noise.y, z.x, z.y) < s.noise.r) {
      z.mode = 'look'; z.tx = s.noise.x; z.ty = s.noise.y; z.t = 5;
    } else if (s.alarm && z.mode !== 'chase' && dist(s.alarm.x, s.alarm.y, z.x, z.y) < TUNE.alarm) {
      z.mode = 'look'; z.tx = s.alarm.x; z.ty = s.alarm.y; z.t = 2;
    } else z.t -= dt;
    if (!spots) z.notice = Math.max(0, (z.notice || 0) - dt * 0.5);

    let speed = TUNE.wander;
    if (z.mode === 'chase') { speed = night ? TUNE.nightChase : TUNE.chase; if (z.t <= 0) { z.mode = 'look'; z.t = 3; } }
    else if (z.mode === 'look') { speed = s.alarm ? 2.7 : 1.8; if (z.t <= 0) { z.mode = 'wander'; z.t = 0; } }
    else if (z.mode === 'stare') { if (z.t > 0) return; z.mode = 'wander'; z.t = 0; }
    if (z.mode === 'wander' && z.t <= 0) {
      z.t = 4 + rnd(s) * 7;
      const a = rnd(s) * Math.PI * 2, r = rnd(s) * 4;
      z.tx = z.hx + Math.cos(a) * r; z.ty = z.hy + Math.sin(a) * r;
    }
    const td = dist(z.tx, z.ty, z.x, z.y);
    const hold = z.mode === 'chase' && d < 0.65;
    if (td > 0.25 && !hold) {
      const ux = (z.tx - z.x) / td, uy = (z.ty - z.y) / td;
      z.dx = ux; z.dy = uy;
      const ox = z.x, oy = z.y, step = Math.min(speed * dt, td);
      move(s, z, ux * step, uy * step, TUNE.radius);
      if (z.mode !== 'wander' && dist(ox, oy, z.x, z.y) < step * 0.35) { // sliding along a wall
        const side = (z.id % 2 ? 1 : -1);
        move(s, z, -uy * step * side, ux * step * side, TUNE.radius);
      }
    }
    for (const o of s.z) if (o.id < z.id) {
      const g = dist(o.x, o.y, z.x, z.y);
      if (g > 0.001 && g < 0.6) move(s, z, (z.x - o.x) / g * dt, (z.y - o.y) / g * dt, TUNE.radius);
    }
    if (z.mode !== 'chase' || d > 0.95) z.grab = 0;
    else if (z.cool <= 0 && d < 0.95) { // a grab first: shove free before it hurts
      if (!z.grab) emit(s, 'held', {});
      z.grab = (z.grab || 0) + dt; p.held = 0.15;
      if (z.grab < TUNE.grab) return;
      z.grab = 0; p.held = 0; z.cool = TUNE.hitEvery; p.health -= TUNE.hit; p.hurt = 0.4; s.stats.hits++; s.search = null;
      emit(s, 'hurt', {});
    }
  }

  function step(s, input, dt) {
    if (s.over) return;
    const p = s.p;
    s.time += dt;
    p.hurt = Math.max(0, p.hurt - dt); p.shove = Math.max(0, p.shove - dt); p.full = Math.max(0, p.full - dt); p.held = Math.max(0, (p.held || 0) - dt);
    let mx = input.mx || 0, my = input.my || 0;
    const len = Math.hypot(mx, my);
    if (len) { mx /= len; my /= len; p.fx = mx; p.fy = my; }
    p.sneaking = !!input.sneak;
    if (p.stamina <= 0) p.tired = true;
    if (p.stamina > 30) p.tired = false;
    const running = len > 0 && input.sprint && !input.sneak && !p.tired;
    const speed = (p.held > 0 ? 0.3 : 1) * (running ? TUNE.sprint : p.sneaking ? TUNE.sneak : TUNE.walk);
    p.stamina = Math.max(0, Math.min(100, p.stamina + (running ? -TUNE.staminaUse : TUNE.staminaBack) * dt));
    const ox = p.x, oy = p.y;
    if (len) move(s, p, mx * speed * dt, my * speed * dt, TUNE.radius);
    if (len && dist(ox, oy, p.x, p.y) < 0.001 && (!mx || !my)) { // clipped a door frame: slide toward the opening
      const tx = Math.floor(p.x), ty = Math.floor(p.y), slide = v => Math.max(-speed * dt, Math.min(speed * dt, v));
      if (!blocked(s, tx + Math.sign(mx), ty + Math.sign(my))) move(s, p, my ? slide(tx + 0.5 - p.x) : 0, mx ? slide(ty + 0.5 - p.y) : 0, TUNE.radius);
    }
    p.moving = dist(ox, oy, p.x, p.y) / dt;
    p.running = running;
    p.hidden = p.sneaking && map.get(Math.floor(p.x), Math.floor(p.y)) === T.TALL;

    if (s.noise) { s.noise.t -= dt; if (s.noise.t <= 0) s.noise = null; }
    if (running && !s.noise) s.noise = { x: p.x, y: p.y, r: TUNE.hearSprint, t: 0.2 };
    if (input.shove) shove(s);
    if (input.throw) throwCan(s);

    const t = nearest(s);
    s.target = t ? t.id : null;
    if (t && t.kind === 'box') {
      if (input.hold) {
        if (!s.search || s.search.id !== t.id) s.search = { id: t.id, t: 0 };
        s.search.t += dt;
        if (s.search.t >= TUNE.search) {
          s.search = null; const before = t.loot.battery ? save(s) : null;
          s.done[t.id] = true;
          Object.keys(t.loot).forEach(k => give(s, k, t.loot[k]));
          emit(s, 'got', { text: Object.keys(t.loot).map(k => '+' + t.loot[k] + ' ' + ITEMS[k].name).join('   ') });
          if (before) colony.alarm(s, t, before);
        }
      } else s.search = null;
    } else { s.search = null; if (t && input.press) interact(s, t); }

    p.hunger = Math.max(0, p.hunger - TUNE.hungerDrain * (p.full > 0 ? 0.4 : 1) * dt);
    if (p.hunger <= 0) p.health -= TUNE.starve * dt;
    else if (p.hunger > 55 && p.health < 100) p.health = Math.min(100, p.health + TUNE.regen * dt);

    for (const z of s.z) stepInfected(s, z, dt);
    colony.step(s, dt);

    const a = map.areas.find(r => inRect(r, p.x, p.y));
    if (a && s.area !== a.name) { emit(s, 'area', { text: a.name, first: !s.seen[a.name] }); s.seen[a.name] = true; }
    s.area = a ? a.name : null;
    if (s.raid) p.health = Math.max(10, p.health);
    if (p.health <= 0) { p.health = 0; s.over = true; emit(s, 'died', { starved: p.hunger <= 0 }); }
  }

  // The goals for this part of the story, in a sensible order. Nothing is locked behind them except the story itself.
  const ownBox = map.things.find(t => t.kind === 'box'), outer = gates.filter(t => t.needs === 'crowbar' || t.needs === 'keycard'), records = gates.find(t => t.needs === 'lanyard');
  const WHERE = ['There is smoke at the allotments: right along the road, then up.', 'Somebody small is on the climbing frame, north of your house.', 'Someone is stuck in the Brick house, south of the road.', 'There is a light in the Clinic, across the creek.'];
  function goals(s) {
    if (s.alarm) return [{ text: 'Get away from the car park', done: false, hint: 'They are coming to the noise, not to you. Run, hide, or throw a can [Q] the other way.' }];
    const inside = outer.some(t => s.done[t.id]), got = outer.filter(t => has(s, t.needs)), locked = outer.filter(t => s.tried[t.id]);
    const enter = { text: 'Find a way into the Halden Institute', done: inside, hint: got.length ? got.map(t => t.needs === 'crowbar' ? 'Your crowbar will open the boarded front doors.' : 'Your pass opens the door inside the greenhouse.').join(' ')
      : locked.length ? locked.map(t => t.needs === 'crowbar' ? 'The front is boarded up: find something to pry with.' : 'The greenhouse door needs a pass: who had one?').join(' ') : 'It is across the creek, to the north-east. There is more than one way in.' };
    if (s.phase === 'raid') return [{ text: 'Protect your people', done: false, hint: '[Space] shoves them back. Standing in the way holds them up.' }];
    if (s.phase === 'grow') {
      const n = s.people.filter(q => q.home).length, kinds = Object.keys(s.kinds).length, missing = KINDS.filter(k => !s.kinds[k]);
      return [
        { text: 'Search your house for supplies', done: !!s.done[ownBox.id], hint: 'Hold [E] next to the cupboard in the corner.' },
        { text: 'Bring at least three people home (' + n + ')', done: n >= 3, hint: WHERE.find((w, i) => !s.people[i].home) || 'Everyone is home.' },
        { text: 'Find three kinds of tomato (' + kinds + '/3)', done: kinds >= 3, hint: { redcoat: 'Redcoats grow at the allotments.', goldie: 'Goldies grow behind the Blue house.', stripe: 'Stripelings grow in the greenhouse across the footbridge.' }[missing[0]] || 'You have all three.' },
        { text: 'Pick your first harvest', done: s.harvests > 0, hint: Object.keys(s.beds).length ? 'Your beds are ripe two nights after planting. Supper at your table ends the day.' : 'Press [E] at an empty bed beside your house to plant a tomato. It grows into several.' },
        { text: 'Feed three or more people, two nights running (' + Math.min(2, s.fed) + '/2)', done: s.fed >= 2, hint: 'Press [E] at your table. Everyone needs something on their plate, and they help more when they get a favorite.' },
        enter
      ];
    }
    const read = ['tea', 'barrel', 'plate'].filter(k => s.out[k]).length, open = s.done[records.id];
    const all = colony.cases(s), known = all.filter(i => s.facts[i]).length;
    return [
      { text: 'Ask around at home (' + known + '/' + all.length + ')', done: known === all.length, hint: 'Talk to whoever is left, and look through the others\' things.' },
      enter,
      { text: 'Open the records room', done: !!open, hint: has(s, 'lanyard') ? 'It is at the west end of the Institute. The lock wants three tomatoes in order, and there is a note beside it.' : 'Somebody at home may have seen something. Talk to whoever was spared.' },
      { text: 'Read what the lab had worked out (' + read + '/3)', done: read >= 3, hint: 'There are three files in the records room. Take the slide tray too.' },
      { text: 'Get power to the test bench', done: s.powered, hint: has(s, 'battery') ? 'Connect your car battery to the bench in the Institute\'s front room.' : 'The bench is in the Institute\'s front room. It would run off a car battery.' },
      { text: 'Work out what kept them safe, and test it', done: s.phase === 'solved', hint: !has(s, 'slides') ? 'The bench needs its slide tray, from the cupboard in the records room.' : s.tested === s.day ? 'That was not it. Check your notebook [J], and sleep before the next test.' : '[J] opens your notebook. The files ruled some ideas out. What is left?' }
    ];
  }

  function save(s) { const c = JSON.parse(JSON.stringify(s)); c.events = []; return JSON.stringify(c); }
  function load(text) {
    const s = JSON.parse(text);
    if (!s || !s.p || !s.z || !s.bag || !s.people) throw new Error('bad save');
    s.events = []; s.over = false; s.alarm = s.alarm || null;
    s.z = s.z.filter(z => z.id >= 90 || map.infected.some(([x, y]) => z.hx === x + 0.5 && z.hy === y + 0.5)); // the streets are quieter than they were
    s.out = s.out || {}; s.fed = s.fed || 0; s.harvests = s.harvests || 0; // saves from before the records room
    s.p.health = Math.max(50, s.p.health); s.p.hunger = Math.max(40, s.p.hunger);
    return s;
  }

  root.Sim = { colony, goals, map, TUNE, ITEMS, RECIPES, create, step, use, cook, canCook, nearest, centre, usable, blocked, sees, save, load, has, give };
})(typeof globalThis !== 'undefined' ? globalThis : this);
