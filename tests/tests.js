// Open tests/index.html in a browser. Each test throws when something is wrong.
(function () {
  'use strict';
  const { map, TUNE, ITEMS, RECIPES } = Sim, { W, H } = map, DT = 1 / 60;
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
  function arena(x, y) { // you and one infected, five steps to your right, facing you
    const s = quiet(); s.p.x = x; s.p.y = y;
    s.z = [{ id: 0, x: x + 5, y, hx: x + 5, hy: y, dx: -1, dy: 0, mode: 'wander', t: 9, tx: x + 5, ty: y, stun: 0, cool: 0 }];
    return s;
  }

  const tests = {
    'everything stands somewhere sensible'() {
      const s = quiet(); ok(!Sim.blocked(s, ...start), 'start is blocked');
      map.things.forEach(t => { if (t.kind !== 'gate') ok(!map.solidTile(map.get(t.x, t.y)), t.kind + ' ' + t.id + ' is inside a wall'); });
      map.infected.forEach(([x, y]) => { ok(!Sim.blocked(s, x, y), 'infected in a wall at ' + x + ',' + y); ok(Math.hypot(x - start[0], y - start[1]) > 12, 'infected too close to the start: ' + x + ',' + y); });
    },
    'everything can be reached, but the lab needs a door opened'() {
      const s = quiet(); let f = flood(s, ...start);
      ok(!reaches(f, bench), 'lab open from the start'); ok(reaches(f, boxWith('keycard')), 'no way to the pass'); ['crowbar', 'battery'].forEach(k => ok(reaches(f, boxWith(k)), 'no way to the ' + k));
      openAll(s); f = flood(s, ...start); map.things.forEach(t => ok(reaches(f, t), 'cannot reach ' + t.kind + ' ' + t.id));
    },
    'any one creek crossing can be missed'() {
      const rows = [[14, 15], [48, 48], [61, 62]], s = quiet(), creek = x => x > 53 && x < 64; openAll(s);
      rows.forEach(r => ok(reaches(flood(s, ...start, (x, y) => creek(x) && y >= r[0] && y <= r[1]), bench), 'lab cut off without crossing ' + r[0]));
      ok(!reaches(flood(s, ...start, (x, y) => creek(x) && rows.some(r => y >= r[0] && y <= r[1])), bench), 'creek can be walked through');
    },
    'full route with the pass, through the greenhouse'() {
      const s = quiet(); go(s, boxWith('battery')); go(s, boxWith('keycard')); go(s, gate('keycard')); go(s, gate('battery')); go(s, bench);
      ok(s.won && took(s, 'discovery'), 'no discovery'); note += 'Straight walk to the end: ' + Math.round(s.time) + ' s with the pass';
    },
    'full route with the crowbar, through the front door'() {
      const s = quiet(); go(s, boxWith('battery')); go(s, boxWith('crowbar')); go(s, gate('crowbar')); go(s, gate('battery')); go(s, bench);
      ok(s.won, 'no discovery'); note += ', ' + Math.round(s.time) + ' s with the crowbar. ';
    },
    'every plant, box, note and fire can be used in one long walk'() {
      const s = quiet(); s.bag = { crowbar: 1, keycard: 1, battery: 1 }; map.things.filter(t => t.kind === 'gate').forEach(t => go(s, t));
      map.things.forEach(t => { if (t.kind !== 'gate') { s.p.hunger = 80; go(s, t); if (t.kind === 'box' || t.kind === 'note') ok(s.done[t.id], 'nothing happened at ' + t.kind + ' ' + t.id); } });
      note += 'Visiting everything: ' + Math.round(s.time / 60) + ' min.';
    },
    'locked doors stay shut without the right tool, and are remembered'() { const s = quiet(), t = gate('keycard'); go(s, t); ok(!s.done[t.id] && took(s, 'say'), 'door opened'); ok(Sim.load(Sim.save(s)).tried[t.id], 'forgotten'); },
    'goals start open, always have a hint, and all get ticked by playing'() {
      const s = quiet(), left = () => Sim.goals(s).filter(g => !g.done).length;
      ok(left() === 6, 'some goals start done'); ok(Sim.goals(s).every(g => g.hint), 'a goal has no hint');
      go(s, boxWith('battery')); go(s, map.things.find(t => t.item === 'tomato')); ok(left() === 4, 'search or forage not ticked');
      s.bag = Object.assign(s.bag, RECIPES[0].needs); Sim.cook(s, RECIPES[0].makes); ok(left() === 3, 'cooking not ticked');
      map.things.filter(t => t.kind === 'note').slice(0, 4).forEach(t => go(s, t)); ok(left() === 2, 'notes not ticked');
      go(s, boxWith('keycard')); go(s, gate('keycard')); ok(left() === 1, 'getting in not ticked'); go(s, gate('battery')); go(s, bench); ok(left() === 0, 'ending not ticked');
    },
    'picking a plant pays once, then it regrows'() {
      const s = quiet(), t = map.things.find(x => x.item === 'tomato'); go(s, t);
      ok(Sim.has(s, 'tomato') >= 1, 'nothing picked'); ok(!Sim.usable(s, t), 'still ripe'); s.time += TUNE.regrow + 1; ok(Sim.usable(s, t), 'never regrows');
    },
    'searching only pays once'() { const s = quiet(); go(s, boxWith('crowbar')); run(s, { hold: true }, 2); ok(Sim.has(s, 'crowbar') === 1, 'crowbars: ' + Sim.has(s, 'crowbar')); },
    'cooking uses its ingredients and beats eating raw'() {
      RECIPES.forEach(r => {
        const s = quiet(), it = ITEMS[r.makes], raw = k => Object.keys(r.needs).reduce((a, i) => a + (ITEMS[i][k] || 0) * r.needs[i], 0);
        s.bag = {}; ok(!Sim.cook(s, r.makes), 'cooked from nothing');
        s.bag = Object.assign({}, r.needs); ok(Sim.cook(s, r.makes), 'would not cook'); ok(JSON.stringify(s.bag) === JSON.stringify({ [r.makes]: 1 }), 'ingredients left over');
        ok((it.food || 0) + (it.health || 0) > raw('food') + raw('health'), r.makes + ' is no better than raw');
      });
    },
    'hunger drains, then hurts, then ends the run'() { const s = quiet(); run(s, {}, 60); ok(s.p.hunger < 75 && s.p.health === 100, 'no drain'); s.p.hunger = 0; run(s, {}, 100); ok(s.over && took(s, 'died'), 'cannot starve'); },
    'doorways forgive walking in off-center'() { const s = quiet(); s.p.x = 13.8; s.p.y = 30; run(s, { my: 1 }, 2); ok(s.p.y > 33, 'stuck on the door frame at ' + s.p.y.toFixed(1)); },
    'running out of stamina stops the sprint'() { const s = quiet(); s.p.x = 6; s.p.y = 36.5; s.p.stamina = 10; run(s, { mx: 1, sprint: true }, 1); ok(s.p.tired && !s.p.running, 'still sprinting'); },
    'an infected sees you, chases and hits'() { const s = arena(10, 36.5); run(s, {}, 3); ok(took(s, 'spotted') && s.stats.hits > 0 && s.p.health < 100, 'no attack'); },
    'tall grass hides you while sneaking'() { const s = arena(51.5, 45.5); ok(map.get(51, 45) === map.T.TALL, 'not tall grass'); run(s, { sneak: true }, 2); ok(s.p.hidden && !took(s, 'spotted'), 'spotted anyway'); },
    'a shove stuns and pushes back'() { const s = arena(10, 36.5), z = s.z[0]; z.x = 11; Sim.step(s, { shove: true }, DT); ok(z.stun > 1 && z.x - s.p.x > 1.5 && s.p.stamina < 80, 'no effect'); },
    'sprinting outruns one, walking does not'() {
      const race = sprint => { const s = arena(10, 37.5), z = s.z[0]; z.x = 8; z.dx = 1; run(s, { mx: 1, sprint }, 4); return s; };
      const a = race(true); ok(a.p.x - a.z[0].x > 4 && !a.stats.hits, 'caught while sprinting'); ok(race(false).z[0].mode === 'chase', 'lost you at a walk');
    },
    'a thrown can draws them off'() {
      const s = arena(20, 36.5), z = s.z[0]; s.p.fx = -1; s.p.fy = 0; s.bag.can = 1; Sim.step(s, { throw: true }, DT);
      ok(!Sim.has(s, 'can') && s.noise && s.noise.x < 15, 'not thrown'); ok(z.mode === 'look', 'ignored');
    },
    'the flowers calm them'() { const s = arena(66, 15.5), z = s.z[0]; z.x = 67.5; z.mode = 'chase'; run(s, {}, 4); ok(!s.stats.hits && z.mode !== 'chase', 'still hostile'); },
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
