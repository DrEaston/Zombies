// The rules: moving, hunger, foraging, cooking, the infected. No drawing here, so tests can run it directly.
(function (root) {
  'use strict';
  const map = root.World.build();
  const { W, H, T } = map;

  const TUNE = {
    walk: 3.6, sprint: 5.5, sneak: 1.9, radius: 0.3,
    staminaUse: 22, staminaBack: 15, shoveCost: 25, shoveRange: 1.5, stun: 1.9,
    hungerDrain: 0.2, starve: 1.2, regen: 0.45, regrow: 170, search: 0.7, reach: 1.45,
    sight: 7.5, hearSprint: 9, hearCan: 13, chase: 4.1, wander: 0.8, hit: 12, hitEvery: 1.2, forget: 4
  };

  // Everything edible or medicinal here is made up for the game.
  const ITEMS = {
    tomato: { name: 'Tomato', food: 7, tip: 'A little food' },
    apple: { name: 'Apple', food: 9, tip: 'A little food' },
    mushroom: { name: 'Mushroom', food: 5, health: -8, tip: 'Hurts raw; fine cooked' },
    frostberry: { name: 'Frostberry', food: 2, stamina: 100, tip: 'Refills stamina' },
    sunleaf: { name: 'Sunleaf', health: 10, tip: 'Heals a little; better as tea' },
    beans: { name: 'Tinned beans', food: 15, tip: 'Some food' },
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
    return {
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
  }

  const emit = (s, type, data) => s.events.push(Object.assign({ type }, data));
  function rnd(s) { s.seed = (s.seed * 1664525 + 1013904223) >>> 0; return s.seed / 4294967296; }
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  const inRect = (r, x, y) => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
  const has = (s, item) => s.bag[item] || 0;
  function give(s, item, n) { s.bag[item] = has(s, item) + n; if (s.bag[item] <= 0) delete s.bag[item]; }

  function blocked(s, tx, ty) {
    if (map.solidTile(map.get(tx, ty)) || map.solids.has(ty * W + tx)) return true;
    for (const g of gates) if (!s.done[g.id] && g.tiles.some(t => t[0] === tx && t[1] === ty)) return true;
    return false;
  }
  const gates = map.things.filter(t => t.kind === 'gate');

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

  const centre = t => [t.x + (t.look === 'car' || t.kind === 'bench' || (t.tiles && t.tiles.length > 1) ? 1 : 0.5), t.y + 0.5];
  function usable(s, t) {
    if (t.kind === 'plant') return !(s.grown[t.id] > s.time);
    if (t.kind === 'box' || t.kind === 'gate') return !s.done[t.id];
    return true;
  }
  function nearest(s) {
    let best = null, bd = TUNE.reach;
    for (const t of map.things) {
      if (!usable(s, t)) continue;
      const [x, y] = centre(t);
      const d = dist(s.p.x, s.p.y, x, y) - (t.look === 'car' || t.kind === 'bench' ? 0.5 : 0);
      if (d < bd) { bd = d; best = t; }
    }
    return best;
  }

  function interact(s, t) {
    if (t.kind === 'plant') {
      const n = 1 + (rnd(s) < 0.45 ? 1 : 0);
      give(s, t.item, n); s.grown[t.id] = s.time + TUNE.regrow; s.stats.picked += n;
      emit(s, 'got', { text: '+' + n + ' ' + ITEMS[t.item].name });
    } else if (t.kind === 'note') {
      if (!s.done[t.id]) { s.done[t.id] = true; s.journal.push(t.id); }
      emit(s, 'note', { title: t.title, text: t.text });
    } else if (t.kind === 'stove') emit(s, 'stove', {});
    else if (t.kind === 'gate') {
      if (has(s, t.needs)) { s.done[t.id] = true; if (t.needs === 'battery') give(s, 'battery', -1); emit(s, 'open', { text: { crowbar: 'The boards come away.', keycard: 'The reader blinks green.', battery: 'The lights flicker on and the door slides back.' }[t.needs] }); if (t.needs === 'crowbar') s.noise = { x: s.p.x, y: s.p.y, r: 8, t: 1 }; }
      else { s.tried[t.id] = true; emit(s, 'say', { text: t.text }); }
    } else if (t.kind === 'bench') { if (!s.won) { s.won = true; emit(s, 'discovery', {}); } else emit(s, 'say', { text: 'The seedlings are still warm under the lamp.' }); }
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
    if (p.stamina < TUNE.shoveCost || p.shove > 0) return;
    p.stamina -= TUNE.shoveCost; p.shove = 0.35; s.stats.shoves++;
    emit(s, 'shove', {});
    for (const z of s.z) {
      const d = dist(p.x, p.y, z.x, z.y);
      if (d > TUNE.shoveRange || !sees(s, p.x, p.y, z.x, z.y)) continue;
      z.stun = TUNE.stun;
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
    const p = s.p, d = dist(p.x, p.y, z.x, z.y);
    z.cool = Math.max(0, z.cool - dt);
    if (z.stun > 0) { z.stun -= dt; return; }
    const calm = inRect(map.bloom, p.x, p.y) || inRect(map.bloom, z.x, z.y);
    let sight = TUNE.sight;
    if (p.sneaking) sight *= 0.55;
    if (p.hidden) sight = 1.3;
    const facing = (p.x - z.x) * z.dx + (p.y - z.y) * z.dy > -0.2 * d;
    const spots = !calm && d < (z.mode === 'chase' ? sight * 1.35 : sight) && (facing || d < 1.6 || z.mode === 'chase') && sees(s, z.x, z.y, p.x, p.y);
    const decoy = s.noise && s.noise.can && dist(s.noise.x, s.noise.y, z.x, z.y) < s.noise.r;
    if (calm) { if (z.mode === 'chase' || z.mode === 'look') emit(s, 'calm', {}); if (z.mode !== 'wander') z.mode = 'calm'; }
    if (spots && !(decoy && d > 2.5)) {
      if (z.mode !== 'chase') emit(s, 'spotted', {});
      z.mode = 'chase'; z.t = TUNE.forget; z.tx = p.x; z.ty = p.y;
    } else if (s.noise && !calm && (decoy || z.mode !== 'chase') && dist(s.noise.x, s.noise.y, z.x, z.y) < s.noise.r) {
      z.mode = 'look'; z.tx = s.noise.x; z.ty = s.noise.y; z.t = 6;
    } else z.t -= dt;

    let speed = TUNE.wander;
    if (z.mode === 'chase') { speed = TUNE.chase; if (z.t <= 0) { z.mode = 'look'; z.t = 3; } }
    else if (z.mode === 'look') { speed = 2; if (z.t <= 0) { z.mode = 'wander'; z.t = 0; } }
    else if (z.mode === 'calm') { speed = 0.3; if (!calm) { z.mode = 'wander'; z.t = 0; } }
    if ((z.mode === 'wander' || z.mode === 'calm') && z.t <= 0) {
      z.t = 2 + rnd(s) * 4;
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
    if (z.mode === 'chase' && d < 0.8 && z.cool <= 0) {
      z.cool = TUNE.hitEvery; p.health -= TUNE.hit; p.hurt = 0.4; s.stats.hits++; s.search = null;
      emit(s, 'hurt', {});
    }
  }

  function step(s, input, dt) {
    if (s.over) return;
    const p = s.p;
    s.time += dt;
    p.hurt = Math.max(0, p.hurt - dt); p.shove = Math.max(0, p.shove - dt); p.full = Math.max(0, p.full - dt);
    let mx = input.mx || 0, my = input.my || 0;
    const len = Math.hypot(mx, my);
    if (len) { mx /= len; my /= len; p.fx = mx; p.fy = my; }
    p.sneaking = !!input.sneak;
    if (p.stamina <= 0) p.tired = true;
    if (p.stamina > 30) p.tired = false;
    const running = len > 0 && input.sprint && !input.sneak && !p.tired;
    const speed = running ? TUNE.sprint : p.sneaking ? TUNE.sneak : TUNE.walk;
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
          s.done[t.id] = true; s.search = null;
          Object.keys(t.loot).forEach(k => give(s, k, t.loot[k]));
          emit(s, 'got', { text: Object.keys(t.loot).map(k => '+' + t.loot[k] + ' ' + ITEMS[k].name).join('   ') });
        }
      } else s.search = null;
    } else { s.search = null; if (t && input.press) interact(s, t); }

    p.hunger = Math.max(0, p.hunger - TUNE.hungerDrain * (p.full > 0 ? 0.4 : 1) * dt);
    if (p.hunger <= 0) p.health -= TUNE.starve * dt;
    else if (p.hunger > 55 && p.health < 100) p.health = Math.min(100, p.health + TUNE.regen * dt);

    for (const z of s.z) stepInfected(s, z, dt);

    const a = map.areas.find(r => inRect(r, p.x, p.y));
    if (a && s.area !== a.name) { emit(s, 'area', { text: a.name, first: !s.seen[a.name] }); s.seen[a.name] = true; }
    s.area = a ? a.name : null;
    if (p.health <= 0) { p.health = 0; s.over = true; emit(s, 'died', { starved: p.hunger <= 0 }); }
  }

  // The goals, in a sensible order. They can be done in any order and nothing is locked behind them.
  const boxes = map.things.filter(t => t.kind === 'box');
  const inner = gates.find(t => t.needs === 'battery'), outer = gates.filter(t => t !== inner);
  const CLUES = 4;
  function goals(s) {
    const searched = boxes.some(t => s.done[t.id]), inside = outer.some(t => s.done[t.id]);
    return [
      { text: 'Search your house for supplies', done: searched, hint: 'Hold [E] next to the cupboard in the corner.' },
      { text: 'Forage something fresh', done: s.stats.picked > 0, hint: 'The allotments are growing. Go right along the road, then up. Follow the signposts.' },
      { text: 'Cook a meal', done: s.stats.cooked > 0, hint: RECIPES.some(r => canCook(s, r)) ? 'You have what you need. Use any stove or campfire; you have a stove at home.' : 'Press [E] at any stove or campfire to see what each recipe needs.' },
      { text: 'Find out what happened here (' + Math.min(CLUES, s.journal.length) + '/' + CLUES + ' notes)', done: s.journal.length >= CLUES || s.won, hint: 'Look for pages of paper, indoors and out. [J] shows the ones you have read.' },
      { text: 'Get into the Halden Institute', done: inside || s.won, hint: outer.some(t => s.tried[t.id]) && !outer.some(t => has(s, t.needs)) ? outer.filter(t => s.tried[t.id]).map(t => t.needs === 'crowbar' ? 'The front is boarded up: find something to pry with.' : 'The greenhouse door needs a pass: who had one?').join(' ')
        : outer.some(t => has(s, t.needs)) ? outer.filter(t => has(s, t.needs)).map(t => t.needs === 'crowbar' ? 'Your crowbar will open the boarded front doors.' : 'Your pass opens the door inside the greenhouse.').join(' ') : 'It is across the creek, to the north-east. There is more than one way in.' },
      { text: 'Discover what they were working on', done: s.won, hint: s.done[inner.id] ? 'The inner room is open. Look inside.' : s.tried[inner.id] ? (has(s, 'battery') ? 'Connect your car battery to the inner door.' : 'The inner door has no power: find a car battery.') : 'Search the Institute.' }
    ];
  }

  function save(s) { const c = JSON.parse(JSON.stringify(s)); c.events = []; return JSON.stringify(c); }
  function load(text) {
    const s = JSON.parse(text);
    if (!s || !s.p || !s.z || !s.bag) throw new Error('bad save');
    s.events = []; s.over = false; s.tried = s.tried || {}; s.tips = s.tips || {};
    s.p.health = Math.max(50, s.p.health); s.p.hunger = Math.max(40, s.p.hunger);
    return s;
  }

  root.Sim = { goals, map, TUNE, ITEMS, RECIPES, create, step, use, cook, canCook, nearest, centre, usable, blocked, sees, save, load, has, give };
})(typeof globalThis !== 'undefined' ? globalThis : this);
