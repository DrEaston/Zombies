// Open tests/index.html in a browser. Each test throws when something is wrong.
(function () {
  'use strict';
  const { map, TUNE, ITEMS, RECIPES, colony } = Sim, { W, H } = map, DT = 1 / 60;
  const ok = (v, m) => { if (!v) throw new Error(m); };
  const run = (s, input, secs) => { for (let i = 0; i < secs * 60 && !s.over; i++) Sim.step(s, input, DT); };
  const quiet = () => Sim.create({ noInfected: true });
  const took = (s, type) => s.events.some(e => e.type === type);
  const start = [Math.floor(map.start.x), Math.floor(map.start.y)];
  let note = '';

  function flood(s, sx, sy, closed) {
    const prev = new Int32Array(W * H).fill(-1), q = [sy * W + sx];
    prev[q[0]] = q[0];
    for (let i = 0; i < q.length; i++) {
      const x = q[i] % W, y = (q[i] / W) | 0;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const n = (y + b) * W + x + a;
        if (prev[n] < 0 && !Sim.blocked(s, x + a, y + b) && !(closed && closed(x + a, y + b))) { prev[n] = q[i]; q.push(n); }
      }
    }
    return prev;
  }
  function reaches(prev, t) {
    const [cx, cy] = Sim.centre(t); let best = null, bd = TUNE.reach;
    for (let y = t.y - 1; y <= t.y + 1; y++) for (let x = t.x - 1; x <= t.x + 2; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (prev[y * W + x] >= 0 && d < bd) { bd = d; best = [x, y]; }
    }
    return best;
  }
  const openAll = s => map.things.forEach(t => { if (t.kind === 'gate') s.done[t.id] = true; });

  // Walks like a player: follows tiles, then uses whatever it came for.
  function go(s, t) {
    const prev = flood(s, Math.floor(s.p.x), Math.floor(s.p.y)), end = reaches(prev, t);
    ok(end, 'no way to ' + t.kind + ' ' + t.id);
    const path = [];
    for (let n = end[1] * W + end[0]; prev[n] !== n; n = prev[n]) path.unshift([n % W + 0.5, ((n / W) | 0) + 0.5]);
    for (const [x, y] of path) for (let i = 0; Math.hypot(x - s.p.x, y - s.p.y) > 0.08; i++) {
      ok(i < 200, 'stuck near ' + x + ',' + y);
      const dx = x - s.p.x, dy = y - s.p.y;
      Sim.step(s, { mx: Math.abs(dx) > 0.04 ? Math.sign(dx) : 0, my: Math.abs(dy) > 0.04 ? Math.sign(dy) : 0 }, DT);
    }
    Sim.step(s, {}, DT);
    ok(s.target === t.id, 'standing by ' + t.kind + ' ' + t.id + ' selects ' + s.target);
    if (t.kind === 'box') run(s, { hold: true }, 1); else Sim.step(s, { press: true }, DT);
  }
  const boxWith = item => map.things.find(t => t.kind === 'box' && t.loot[item]);
  const gate = needs => map.things.find(t => t.needs === needs), bench = map.things.find(t => t.kind === 'bench');
  const kind = k => map.things.filter(t => t.kind === k), wild = k => map.things.find(t => t.item === k), EAST = { x: 88, y: 6, w: 6, h: 16 };
  const sealed = t => t.needs === 'hand' || (t.x >= EAST.x && t.x < EAST.x + EAST.w && t.y >= EAST.y && t.y < EAST.y + EAST.h);
  function arena(x, y) { // you and one infected, five steps to your right, facing you
    const s = quiet(); s.p.x = x; s.p.y = y;
    s.z = [{ id: 0, x: x + 5, y, hx: x + 5, hy: y, dx: -1, dy: 0, mode: 'wander', t: 9, tx: x + 5, ty: y, stun: 0, cool: 0 }];
    return s;
  }
  // A house with n people in it, on the evening of the third day.
  function household(n, seed) {
    const s = Sim.create({ noInfected: true, seed }); s.day = 3; s.harvests = 1; s.fed = 1;
    for (let i = 0; i < n; i++) Object.assign(s.people[i], { home: true, likes: s.order[i % 3] });
    colony.PLATES.forEach(k => { s.bag[k] = 40; }); s.meals.push({ day: 1, plates: {} });
    return s;
  }
  const favorites = s => Object.fromEntries(colony.home(s).map(i => [i, s.people[i].likes]));
  const night = s => { for (let i = 0; i < 90 * 60 && s.raid; i++) { Sim.step(s, {}, DT); s.p.x = 30.5; s.p.y = 50.5; } ok(!s.raid, 'the attack never ends'); };
  // Every single explanation the notebook offers, as the set of people it covers.
  function explanations(s, ruled) {
    const was = colony.cases(s).filter(i => s.people[i].fate !== 'unbitten'), plates = i => s.lastSuppers.map(m => m[i]);
    const sets = {}; [...colony.PLATES, 'none'].forEach(k => { sets[k] = was.filter(i => plates(i).includes(k)); });
    Object.keys(colony.HABITS).forEach(h => { sets[h] = was.filter(i => colony.habitsOf(s, i).includes(h)); });
    const safe = was.filter(i => s.people[i].fate === 'safe'), same = (a, f) => was.every(i => a.includes(i) === f(i));
    return Object.keys(sets).filter(k => !(ruled && ['tea', 'barrel'].includes(k))).filter(k => same(sets[k], i => safe.includes(i)) || same(sets[k], i => !safe.includes(i)));
  }

  const tests = {
    'everything stands somewhere sensible'() {
      const s = quiet(); ok(!Sim.blocked(s, ...start), 'start is blocked');
      map.things.forEach(t => { if (t.kind !== 'gate') ok(!map.solidTile(map.get(t.x, t.y)), t.kind + ' ' + t.id + ' is inside a wall'); });
      map.infected.forEach(([x, y]) => { ok(!Sim.blocked(s, x, y), 'infected in a wall at ' + x + ',' + y); ok(Math.hypot(x - start[0], y - start[1]) > 12, 'infected too close to the start: ' + x + ',' + y); });
    },
    'everything can be reached, but the lab needs a door opened and one room stays sealed'() {
      const s = quiet(); let f = flood(s, ...start);
      ok(!reaches(f, bench), 'lab open from the start'); ['keycard', 'crowbar', 'battery'].forEach(k => ok(reaches(f, boxWith(k)), 'no way to the ' + k));
      kind('person').concat(kind('bed'), kind('table')).forEach(t => ok(reaches(f, t), 'cannot reach ' + t.kind + ' ' + t.id));
      map.things.forEach(t => { if (t.kind === 'gate' && t.needs !== 'hand') s.done[t.id] = true; }); f = flood(s, ...start);
      map.things.forEach(t => { if (!sealed(t)) ok(reaches(f, t), 'cannot reach ' + t.kind + ' ' + t.id); });
      ok(f[10 * W + 90] < 0, 'the sealed room is open');
    },
    'scenery never blocks a doorway, a sign or a spawn point'() {
      const s = quiet(), f = flood(s, ...start);
      map.buildings.filter(b => !['Greenhouse', 'Halden Institute'].includes(b.name)).forEach(b => b.doors.forEach(([x, y]) => [[x, y], [x + (x === b.x ? -1 : x === b.x + b.w - 1 ? 1 : 0), y + (y === b.y ? -1 : y === b.y + b.h - 1 ? 1 : 0)]].forEach(([a, c]) => ok(f[c * W + a] >= 0, b.name + ' door blocked at ' + a + ',' + c))));
      [[20, 36], [29, 25], [5, 36], [28, 37], [30, 20], [34, 36], [50, 14], [30, 22], [31, 54], [30, 69], [53, 61], [31, 50], [33, 57], [54, 62], [62, 14], [60, 61], [82, 30]].forEach(([x, y]) => ok(f[y * W + x] >= 0, 'cannot arrive at ' + x + ',' + y));
      map.scenery.forEach(p => { if (p.solid) for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) ok(!map.solidTile(map.get(p.x + i, p.y + j)), p.look + ' overlaps a wall or tree at ' + (p.x + i) + ',' + (p.y + j)); });
    },
    'all eight painted stones can be found, and the last one pays'() {
      const s = quiet(), all = map.things.filter(t => t.look === 'stone'); ok(all.length === 8, 'stones: ' + all.length);
      all.forEach((t, i) => { ok(!Sim.has(s, 'can'), 'paid after ' + i); go(s, t); }); ok(Sim.has(s, 'can') === 3 && Sim.has(s, 'bandage') === 1, 'no reward'); go(s, all[0]); ok(Sim.has(s, 'can') === 3, 'paid twice');
    },
    'all six plant labels can be found, and the last one pays'() {
      const s = quiet(), all = map.things.filter(t => t.look === 'label'); ok(all.length === 6, 'labels: ' + all.length);
      all.forEach((t, i) => { ok(!Sim.has(s, 'bandage'), 'paid after ' + i); go(s, t); }); ok(Sim.has(s, 'bandage') === 2 && Sim.has(s, 'sunleaf') === 3, 'no reward');
    },
    'a save from before the east side was filled in still makes sense'() {
      const ids = [['box', 16, 25], ['note', 12, 28], ['bench', 81, 10], ['gate', 72, 13], ['note', 21, 15]].map(([k, x, y]) => map.things.find(t => t.kind === k && t.x === x && t.y === y).id);
      ok(ids.every((v, i) => !i || i === 3 || v > ids[i - 1]), 'order changed: ' + ids); ok(Math.max(...map.things.filter(t => t.look === 'stone').map(t => t.id)) < map.things.find(t => t.title === 'Trial plot diary').id, 'east things came first');
    },
    'any one creek crossing can be missed'() {
      const rows = [[14, 15], [48, 48], [61, 62]], s = quiet(), creek = x => x > 53 && x < 64; openAll(s);
      rows.forEach(r => ok(reaches(flood(s, ...start, (x, y) => creek(x) && y >= r[0] && y <= r[1]), bench), 'lab cut off without crossing ' + r[0]));
      ok(!reaches(flood(s, ...start, (x, y) => creek(x) && rows.some(r => y >= r[0] && y <= r[1])), bench), 'creek can be walked through');
    },
    'both ways into the lab work, and the battery powers the bench'() {
      for (const k of ['keycard', 'crowbar']) {
        const s = quiet(); go(s, boxWith('battery')); go(s, boxWith(k)); go(s, gate(k)); go(s, bench);
        ok(s.powered && !Sim.has(s, 'battery'), 'bench not powered'); note += 'Walk to a working bench by ' + k + ': ' + Math.round(s.time) + ' s. ';
      }
    },
    'the sealed room never opens in part one'() { const s = quiet(); s.bag = { keycard: 1, crowbar: 1, battery: 1 }; go(s, gate('crowbar')); go(s, gate('hand')); ok(!s.done[gate('hand').id] && s.tried[gate('hand').id], 'opened'); },
    'every plant, box, note and fire can be used in one long walk'() {
      const s = quiet(); s.bag = { crowbar: 1, keycard: 1, battery: 1 }; map.things.filter(t => t.kind === 'gate').forEach(t => go(s, t)); s.done[gate('lanyard').id] = true;
      map.things.forEach(t => { if (t.kind !== 'gate' && !sealed(t)) { s.p.hunger = 80; go(s, t); if (t.kind === 'box' || t.kind === 'note') ok(s.done[t.id], 'nothing happened at ' + t.kind + ' ' + t.id); } });
      note += 'Visiting everything: ' + Math.round(s.time / 60) + ' min.';
    },
    'locked doors stay shut without the right tool, and are remembered'() { const s = quiet(), t = gate('keycard'); go(s, t); ok(!s.done[t.id] && took(s, 'say'), 'door opened'); ok(Sim.load(Sim.save(s)).tried[t.id], 'forgotten'); },
    'goals always have a hint and get ticked by playing'() {
      const s = quiet(), open = () => Sim.goals(s).filter(g => !g.done).length;
      ok(open() === 6 && Sim.goals(s).every(g => g.hint), 'wrong at the start');
      go(s, map.things.find(t => t.kind === 'box')); ok(open() === 5, 'search not ticked'); kind('person').slice(0, 3).forEach(t => go(s, t)); ok(open() === 4, 'people not ticked');
      colony.STRAINS.forEach(k => go(s, wild(k))); ok(open() === 3, 'kinds not ticked'); s.bag.redcoat = 3; const b = kind('bed')[0]; colony.plant(s, b.id, 'redcoat'); ok(open() === 3, 'planting alone ticked the harvest'); s.day += 2; go(s, b); ok(open() === 2, 'harvest not ticked');
      s.fed = 2; ok(open() === 1, 'suppers not ticked'); go(s, boxWith('crowbar')); go(s, gate('crowbar')); ok(open() === 0, 'lab not ticked');
    },
    'people can be found, come home and talk'() {
      const s = quiet(); kind('person').forEach(t => go(s, t)); ok(colony.home(s).length === 4, 'not all home');
      ok(new Set(s.people.slice(0, 3).map(q => q.likes)).size === 3, 'first three like the same thing'); kind('mate').forEach(t => { s.events.length = 0; go(s, t); ok(took(s, 'talk'), 'silent'); });
    },
    'the garden turns one tomato into more of the same kind'() {
      const s = quiet(), t = kind('bed')[0]; s.bag = { goldie: 1 }; go(s, t); ok(took(s, 'bed'), 'no planting choice'); ok(colony.plant(s, t.id, 'goldie') && !Sim.has(s, 'goldie'), 'not planted');
      go(s, t); ok(!Sim.has(s, 'goldie'), 'picked too early'); colony.supper(s, {}); colony.supper(s, {}); go(s, t); ok(Sim.has(s, 'goldie') >= 3 && !s.beds[t.id], 'bad harvest');
    },
    'supper uses food, ends the day and pays back in the morning'() {
      const s = household(2); s.day = 1; s.bag = { redcoat: 2 }; ok(!colony.supper(s, { 0: 'goldie' }), 'served food you do not have');
      s.clock = 200; s.people[0].likes = 'redcoat'; ok(colony.supper(s, { 0: 'redcoat', 1: 'none' }) === 'morning', 'no morning'); ok(s.day === 2 && s.clock === 0 && Sim.has(s, 'redcoat') === 1, 'wrong morning');
      ok(Sim.has(s, 'mushroom') === 2 && !Sim.has(s, 'can'), 'wrong presents');
    },
    'the attack waits for three people, a harvest and two full suppers'() {
      let s = household(2); ok(colony.supper(s, favorites(s)) === 'morning', 'came for two'); s = household(3); s.harvests = 0; ok(colony.supper(s, favorites(s)) === 'morning', 'came before a harvest');
      s = household(3); s.fed = 0; ok(colony.supper(s, favorites(s)) === 'morning', 'came after one supper'); ok(colony.supper(s, favorites(s)) === 'raid', 'missed the second supper');
      s = household(3); for (let i = 0; i < 9; i++) ok(colony.supper(s, { 0: 'redcoat', 1: 'goldie' }) === 'morning', 'came while someone was hungry');
      s = household(3); ok(colony.supper(s, favorites(s)) === 'raid', 'never came');
    },
    'the same plate for everyone still leads to an attack that can be solved'() {
      for (const n of [3, 4]) for (const k of colony.PLATES) {
        const s = household(n), all = () => Object.fromEntries(colony.home(s).map(i => [i, k])); let r, i = 0;
        while ((r = colony.supper(s, all())) !== 'raid') ok(++i < 8, 'no attack when all eat ' + k); night(s); ok(explanations(s, true).length === 1, 'cannot be solved when all eat ' + k);
      }
    },
    'home leaves three ideas, and the lab files leave exactly one'() {
      let cases = 0; const opts = colony.PLATES;
      for (let seed = 1; seed <= 400; seed++) {
        const s = household(3 + seed % 2, seed), pick = () => Object.fromEntries(colony.home(s).map((i, n) => [i, opts[(seed * (7 + n * 5) + Math.floor(seed / (n + 2)) + s.meals.length * (n + 1)) % 4]])); let i = 0;
        while (colony.supper(s, pick()) !== 'raid') ok(++i < 9, 'no attack, seed ' + seed);
        s.raid.bitten = colony.home(s); Sim.step(s, {}, DT);
        ok(explanations(s).length === 3, 'seed ' + seed + ' leaves ' + explanations(s) + ' at home'); const e = explanations(s, true); ok(e.length === 1 && e[0] === s.secret, 'seed ' + seed + ' fits ' + e + ', answer ' + s.secret); cases++;
      }
      note += cases + ' mysteries checked. ';
    },
    'attackers get in by themselves, and you can hold them up'() {
      const a = household(4); colony.supper(a, favorites(a)); let t = 0; while (a.raid) { Sim.step(a, {}, DT); a.p.x = 30.5; a.p.y = 50.5; t += DT; ok(t < 60, 'nobody got in'); }
      ok(a.people.filter(q => q.fate === 'safe').length >= 1 && a.people.some(q => q.fate === 'turned'), 'no contrast'); ok(a.z.filter(z => z.who != null).length === a.people.filter(q => q.fate === 'turned').length && !a.z.some(z => z.raid), 'wrong people outside');
      const b = household(4); colony.supper(b, favorites(b)); let u = 0; while (b.raid) { 
        const z = b.z.filter(o => o.raid && !(o.stun > 0) && !(o.wait > 0)).sort((o, q) => Math.hypot(o.x - b.p.x, o.y - b.p.y) - Math.hypot(q.x - b.p.x, q.y - b.p.y))[0], dx = z ? z.x - b.p.x : 0, dy = z ? z.y - b.p.y : 0;
        Sim.step(b, z && Math.hypot(dx, dy) < 1.3 ? { shove: true } : { mx: Math.abs(dx) > 0.2 ? Math.sign(dx) : 0, my: Math.abs(dy) > 0.2 ? Math.sign(dy) : 0 }, DT); u += DT; ok(b.p.health >= 10, 'killed during the attack'); } ok(u > t + 8 && u < 70, 'defended for ' + u); ok(b.people.some(q => q.fate === 'unbitten'), 'a strong defense saved nobody'); note += 'Attack: ' + Math.round(t) + ' s alone, ' + Math.round(u) + ' s defended. ';
    },
    'the bench finds the answer, and a wrong guess costs a night'() {
      const s = household(4); colony.supper(s, favorites(s)); night(s); const wrong = colony.STRAINS.find(k => k !== s.secret);
      ok(!colony.test(s, s.secret), 'worked without power'); s.powered = true; ok(!colony.test(s, s.secret), 'worked without slides'); s.bag.slides = 1; ok(colony.test(s, wrong) && !s.won, 'wrong guess won'); ok(!colony.test(s, s.secret), 'second test the same day');
      colony.supper(s, {}); ok(colony.test(s, s.secret) && s.won && s.phase === 'solved' && took(s, 'discovery'), 'right answer missed');
    },
    'the records room needs the lanyard from the attack and the greenhouse order'() {
      const s = household(4), t = gate('lanyard'); s.bag.crowbar = s.bag.battery = 1; go(s, gate('crowbar')); go(s, t); ok(!s.done[t.id] && !took(s, 'lock'), 'lock awake before the attack');
      s.p.x = map.start.x; s.p.y = map.start.y; colony.supper(s, favorites(s)); night(s); kind('mate').forEach(m => go(s, m)); ok(Sim.has(s, 'lanyard') === 1, 'lanyards: ' + Sim.has(s, 'lanyard'));
      go(s, t); ok(took(s, 'lock') && !s.done[t.id], 'lock did not wake'); ok(!colony.unlock(s, t.id, ['redcoat', 'goldie', 'stripe']), 'wrong order worked');
      const rows = map.things.filter(o => o.kind === 'plant' && o.x > 64 && o.x < 72 && o.y < 19).sort((a, b) => a.x - b.x).map(o => o.item).filter((k, i, a) => k !== a[i - 1]); ok(rows.join() === map.lock.join(), 'greenhouse rows say ' + rows);
      ok(colony.unlock(s, t.id, rows), 'right order refused'); map.things.filter(o => o.rules).forEach(o => go(s, o)); ok(s.out.tea && s.out.barrel && s.out.plate, 'files not noted');
      go(s, boxWith('slides')); go(s, bench); s.events.length = 0; go(s, bench); ok(took(s, 'bench'), 'bench not ready'); ok(colony.test(s, s.secret) && s.won && Sim.goals(s).every(g => g.done), 'not finished: ' + Sim.goals(s).filter(g => !g.done).map(g => g.text));
    },
    'after the attack everyone can be asked, and it all survives saving'() {
      let s = household(4); colony.supper(s, favorites(s)); night(s); s = Sim.load(Sim.save(s)); kind('mate').forEach(t => go(s, t)); ok(Object.keys(s.facts).length === 4 && Sim.goals(s)[0].done, 'facts missing'); ok(s.secret && s.habits && s.lastSuppers.length === 2, 'mystery lost');
    },
    'picking a plant pays once, then it regrows'() {
      const s = quiet(), t = wild('redcoat'); go(s, t);
      ok(Sim.has(s, 'redcoat') >= 1, 'nothing picked'); ok(!Sim.usable(s, t), 'still ripe'); s.time += TUNE.regrow + 1; ok(Sim.usable(s, t), 'never regrows');
    },
    'searching only pays once'() { const s = quiet(); go(s, boxWith('crowbar')); run(s, { hold: true }, 2); ok(Sim.has(s, 'crowbar') === 1, 'crowbars: ' + Sim.has(s, 'crowbar')); },
    'cooking uses its ingredients and beats eating raw'() {
      RECIPES.forEach(r => {
        const s = quiet(), it = ITEMS[r.makes], raw = k => Object.keys(r.needs).reduce((a, i) => a + (ITEMS[i][k] || 0) * r.needs[i], 0);
        s.bag = {}; ok(!Sim.cook(s, r.makes), 'cooked from nothing');
        s.bag = Object.assign({}, r.needs); if (s.bag.tomato) { s.bag.goldie = s.bag.tomato; delete s.bag.tomato; } ok(Sim.cook(s, r.makes), 'would not cook'); ok(JSON.stringify(s.bag) === JSON.stringify({ [r.makes]: 1 }), 'ingredients left over');
        ok((it.food || 0) + (it.health || 0) > raw('food') + raw('health'), r.makes + ' is no better than raw');
      });
    },
    'hunger drains, then hurts, then ends the run'() { const s = quiet(); run(s, {}, 60); ok(s.p.hunger < 75 && s.p.health === 100, 'no drain'); s.p.hunger = 0; run(s, {}, 100); ok(s.over && took(s, 'died'), 'cannot starve'); },
    'doorways forgive walking in off-center'() { const s = quiet(); s.p.x = 13.8; s.p.y = 30; run(s, { my: 1 }, 2); ok(s.p.y > 33, 'stuck on the door frame at ' + s.p.y.toFixed(1)); },
    'running out of stamina stops the sprint'() { const s = quiet(); s.p.x = 6; s.p.y = 36.5; s.p.stamina = 10; run(s, { mx: 1, sprint: true }, 1); ok(s.p.tired && !s.p.running, 'still sprinting'); },
    'an infected sees you, chases and hits'() { const s = arena(10, 36.5); run(s, {}, 1); ok(took(s, 'noticed') && !took(s, 'spotted'), 'no warning'); run(s, {}, 6); ok(took(s, 'spotted') && took(s, 'held') && s.stats.hits > 0 && s.p.health < 100, 'no attack'); },
    'tall grass hides you while sneaking'() { const s = arena(51.5, 45.5); ok(map.get(51, 45) === map.T.TALL, 'not tall grass'); run(s, { sneak: true }, 2); ok(s.p.hidden && !took(s, 'spotted'), 'spotted anyway'); },
    'a shove stuns and pushes back'() { const s = arena(10, 36.5), z = s.z[0]; z.x = 11; Sim.step(s, { shove: true }, DT); ok(z.stun > 1 && z.x - s.p.x > 1.5 && s.p.stamina < 80, 'no effect'); },
    'a grab can always be shoved off before it hurts'() {
      const s = arena(10, 36.5); s.z[0].x = 11; for (let i = 0; i < 300 && !(s.p.held > 0); i++) Sim.step(s, {}, DT); ok(s.p.held > 0, 'never grabbed'); s.p.stamina = 0; Sim.step(s, { shove: true }, DT); ok(s.z[0].stun > 1 && !s.stats.hits && s.p.health === 100, 'could not break free');
    },
    'the battery sets off the alarm, draws a crowd and can be retried'() {
      const s = Sim.create({ seed: 5 }), t = boxWith('battery'); s.p.x = 42.5; s.p.y = 61.5; const n = s.z.length; for (let i = 0; i < 120 && !s.alarm; i++) Sim.step(s, { hold: true }, DT);
      const e = s.events.find(o => o.type === 'alarm'); ok(e && Sim.has(s, 'battery') && s.z.length > n + 3, 'no crowd'); const b = Sim.load(e.before); ok(!Sim.has(b, 'battery') && !b.done[t.id] && !b.alarm, 'cannot retry');
      s.p.x = 13.5; s.p.y = 29.5; for (let i = 0; i < 480; i++) Sim.step(s, {}, DT); ok(s.z.filter(z => Math.hypot(z.x - s.alarm.x, z.y - s.alarm.y) < 4).length >= 4, 'nobody came'); run(s, {}, 20); ok(!s.alarm && !s.z.some(z => z.run), 'it never ends');
    },
    'supper feeds you too, and a day costs less than half the bar'() {
      const s = household(1); s.day = 1; s.p.hunger = 50; colony.supper(s, { 0: 'redcoat' }); ok(s.p.hunger === 85, 'woke at ' + s.p.hunger); ok(TUNE.hungerDrain * colony.DAY < 50, 'too hungry');
    },
    'you can walk away from one, and sprinting loses it'() {
      const race = sprint => { const s = arena(10, 37.5), z = s.z[0]; z.x = 8; z.dx = 1; run(s, { mx: 1, sprint }, 4); return s; };
      const a = race(true); ok(a.p.x - a.z[0].x > 4 && !a.stats.hits, 'caught while sprinting'); const b = race(false); ok(!b.stats.hits && b.p.x - b.z[0].x > 2, 'caught at a walk');
    },
    'a thrown can draws them off'() {
      const s = arena(20, 36.5), z = s.z[0]; s.p.fx = -1; s.p.fy = 0; s.bag.can = 1; Sim.step(s, { throw: true }, DT);
      ok(!Sim.has(s, 'can') && s.noise && s.noise.x < 15, 'not thrown'); ok(z.mode === 'look', 'ignored');
    },
    'saving and loading keeps progress and gives a fair restart'() {
      const s = Sim.create(); s.bag.crowbar = 1; s.p.health = 5; s.p.hunger = 2; const b = Sim.load(Sim.save(s));
      ok(b.bag.crowbar === 1 && b.p.health === 50 && b.p.hunger === 40 && b.z.length === s.z.length, 'save lost something'); Sim.step(b, {}, DT);
    },
    'ten minutes of random play never breaks'() {
      const s = Sim.create({ seed: 3 }); let a = 0;
      for (let i = 0; i < 36000; i++) {
        if (i % 90 === 0) a = Math.sin(i * 12.9898) * 43758;
        s.p.health = 100; s.p.hunger = 50;
        Sim.step(s, { mx: Math.cos(a), my: Math.sin(a), sprint: i % 700 < 200, shove: i % 300 === 0, hold: true, press: i % 60 === 0 }, DT); s.events.length = 0;
        ok(!Sim.blocked(s, Math.floor(s.p.x), Math.floor(s.p.y)), 'you are inside a wall');
        s.z.forEach(z => ok(isFinite(z.x) && !Sim.blocked(s, Math.floor(z.x), Math.floor(z.y)), 'infected inside a wall'));
      }
    }
  };

  let bad = 0; const names = Object.keys(tests);
  names.forEach(name => {
    let msg = 'PASS'; try { tests[name](); } catch (e) { msg = 'FAIL (' + e.message + ')'; bad++; }
    const li = document.createElement('li'); li.textContent = msg + ': ' + name; li.style.color = msg === 'PASS' ? '#256b3f' : '#b3261e'; document.getElementById('out').append(li);
  });
  document.getElementById('sum').textContent = (names.length - bad) + ' of ' + names.length + ' passed. ' + note;
  document.title = bad ? 'Tests failed' : 'Tests passed';
})();
