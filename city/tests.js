// Plays the rules without drawing. Open tests.html to run.
(function () {
  'use strict';
  const { u, hits, path, ROOMS, TREES, BUILD, COURT, BEDS, CARS } = City, out = document.getElementById('out'); let bad = 0, n = 0, notes = [];
  const test = (name, f) => { n++; let e = null; try { f(); } catch (x) { e = x; bad++; } const li = document.createElement('li'); li.className = e ? 'FAIL' : 'PASS'; li.textContent = (e ? 'FAIL ' : 'PASS ') + name + (e ? ': ' + e.message : ''); out.append(li); };
  const ok = (v, m) => { if (!v) throw new Error(m || 'not true'); };
  const spread = k => 190 * k / 32; // how far a crown reaches, in units
  // ---- a player that walks and presses keys ----
  function roomPath(room, x0, y0, x1, y1) {
    const R = ROOMS[room], C = 14, w = Math.ceil(R.w / C), h = Math.ceil(R.h / C), free = i => !hits(room, (i % w + 0.5) * C, (Math.floor(i / w) + 0.5) * C, 12);
    const near = (x, y) => { let b = -1, d = 1e9; for (let i = 0; i < w * h; i++) if (free(i)) { const q = Math.hypot((i % w + 0.5) * C - x, (Math.floor(i / w) + 0.5) * C - y); if (q < d) { d = q; b = i; } } return b; };
    const a = near(x0, y0), b = near(x1, y1), from = { [b]: b }, q = [b]; for (let i = 0; i < q.length; i++) { const c = q[i], cx = c % w, cy = Math.floor(c / w); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const X = cx + dx, Y = cy + dy, k = Y * w + X; if (X >= 0 && Y >= 0 && X < w && Y < h && from[k] == null && free(k)) { from[k] = c; q.push(k); } }); }
    if (from[a] == null) return null; const p = []; for (let c = a; ; c = from[c]) { p.push([(c % w + 0.5) * C, (Math.floor(c / w) + 0.5) * C]); if (c === b) break; } return p;
  }
  function player(s) {
    const dt = 1 / 30, seen = [], quiet = { x: 0, y: 0 };
    const tick = k => { Sim.step(s, k, dt); for (const e of s.events.splice(0)) { seen.push(e); if (e.type === 'talk' && e.then === 'sleep') Sim.sleep(s); if (e.type === 'plant') Sim.plant(s, e.bed, Sim.has(s, 'redcoat') ? 'redcoat' : 'goldie'); } };
    const wait = t => { for (let i = 0; i < t / dt; i++) tick(quiet); };
    function to(x, y, run, lim) {
      const p = s.p, room = p.room, way = room ? roomPath(room, p.x, p.y, x, y) : path(p.x, p.y, x, y); ok(way, 'no way from ' + [room, Math.round(p.x / 32), Math.round(p.y / 32)] + ' to ' + [Math.round(x / 32), Math.round(y / 32)]);
      let i = 1, t = 0; while (i < way.length) { const dx = way[i][0] - p.x, dy = way[i][1] - p.y; if (Math.hypot(dx, dy) < 9) { i++; continue; } const m = Math.hypot(dx, dy); tick({ x: dx / m, y: dy / m, run }); if (p.room !== room) return; if ((t += dt) > (lim || 120)) throw new Error('got stuck at ' + [p.x / 32, p.y / 32] + ' next ' + [way[i][0] / 32, way[i][1] / 32] + ' walking to ' + [x / 32, y / 32]); if (p.bump > 0.95) return to(x, y, run, lim); }
    }
    const T = id => Sim.THINGS.filter(t => t.id === id).find(t => !t.when || t.when(s)) || Sim.THINGS.find(t => t.id === id);
    function press(want) { const a = Sim.act(s); ok(a, 'nothing to use, wanted ' + want); ok(!want || a.label.includes(want), 'wanted "' + want + '" but E says "' + a.label + '"'); tick({ x: 0, y: 0, act: true }); }
    const at = (id, want, run) => { const t = T(id); to(t.x, t.y + (t.room ? 8 : 4), run); press(want); };
    return { tick, wait, to, at, press, seen, saw: w => seen.some(e => JSON.stringify(e).includes(w)) };
  }

  test('No tree reaches over the court, a building or a garden bed', () => TREES.forEach(([x, y, k]) => { const r = spread(k) * 0.55; const over = (X, Y, w, h) => x > X - r && x < X + w + r && y > Y - 1 && y < Y + h + r; ok(!over(COURT.x, COURT.y, COURT.w, COURT.h), 'court ' + [x, y]); BUILD.forEach(b => ok(!(x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h), b.id)); BEDS.forEach(([a, b]) => ok(Math.hypot(a / 32 - x, b / 32 - y) > 2, 'bed')); }));
  test('You can walk to everything outside', () => Sim.THINGS.filter(t => !t.room).forEach(t => { const way = path(u(30), u(21.4), t.x, t.y); ok(way, t.id); const e = way[way.length - 1]; ok(Math.hypot(e[0] - t.x, (e[1] - t.y) * 1.1) < t.r, t.id + ' is out of reach'); }));
  test('You can walk to everything in every room', () => Sim.THINGS.filter(t => t.room).forEach(t => { const R = ROOMS[t.room], way = roomPath(t.room, R.w / 2, R.h - 20, t.x, t.y); ok(way, t.room + ' ' + t.id); const e = way[way.length - 1]; ok(Math.hypot(e[0] - t.x, (e[1] - t.y) * 1.1) < t.r, t.room + ' ' + t.id + ' is out of reach'); }));
  test('Doors never put you inside something', () => { const s = Sim.create(); Sim.THINGS.filter(t => /Go in|outside|Out to|roof|downstairs|side door/.test(typeof t.label === 'string' ? t.label : 'Go in')).forEach(t => { if (!['home', 'home-side', 'laundry', 'grocer', 'stairs', 'roof-down'].includes(t.id) && !t.id.includes('-out-')) return; t.run(s); ok(!hits(s.p.room, s.p.x, s.p.y, 11), t.id); }); });
  test('The lost start in the open and can walk their rounds', () => Sim.LOST.forEach(l => { ok(!hits(null, l.at[0], l.at[1], 10), l.id); (l.beat || []).forEach(b => ok(path(l.at[0], l.at[1], b[0], b[1]), l.id)); }));
  test('Standing at a thing offers that thing', () => { const s = Sim.create(); s.lost.forEach(l => { l.x = l.y = 10; }); Sim.THINGS.filter(t => !t.when).forEach(t => { const w = t.room ? roomPath(t.room, ROOMS[t.room].w / 2, ROOMS[t.room].h - 20, t.x, t.y) : path(u(30), u(21.4), t.x, t.y), e = w[w.length - 1]; s.p.room = t.room; s.p.x = e[0]; s.p.y = e[1]; const a = Sim.act(s), L = typeof t.label === 'function' ? t.label(s) : t.label; ok(a && a.label === L, t.id + ' offers "' + (a && a.label) + '"'); }); });
  test('A grown bed gives three tomatoes, four if watered', () => { [0, 1].forEach(w => { const s = Sim.create(), P = player(s); Sim.give(s, 'redcoat', 1); if (w) Sim.give(s, 'water', 1); Sim.plant(s, 0, 'redcoat'); P.to(...[BEDS[0][0], BEDS[0][1] + 14]); if (w) P.press('Water'); Sim.sleep(s); Sim.sleep(s); s.p.room = null; s.p.x = u(49); s.p.y = u(21.4); P.to(BEDS[0][0], BEDS[0][1] + 14); P.press('Pick'); ok(Sim.has(s, 'redcoat') === 3 + w, 'got ' + Sim.has(s, 'redcoat')); }); });
  test('Walking past the lost by day is fine, and one never ends the game', () => { const s = Sim.create(), P = player(s); s.p.hunger = 90; for (let i = 0; i < 3; i++) { P.to(u(24), u(30)); P.to(u(60), u(30)); } ok(s.p.health > 90, 'health ' + s.p.health); const l = s.lost[0]; for (let i = 0; i < 5400; i++) { l.x = s.p.x + 20; l.y = s.p.y; l.stun = 0; l.mode = 'come'; P.tick({ x: 0, y: 0 }); if (s.p.room) break; } ok(s.p.room === 'home' && s.p.health >= 55, 'you wake up at home'); });
  test('You can always outwalk one, even at night', () => { const s = Sim.create(), P = player(s); s.clock = Sim.DAY; const l = s.lost[0]; l.x = u(40); l.y = u(29); s.p.x = u(43); s.p.y = u(29); l.mode = 'come'; P.to(u(90), u(29)); ok(s.p.health === 100, 'caught'); });
  test('Ducking behind a car loses one, ducking in the open does not', () => {
    const go = (x, y, duck) => { const s = Sim.create(), P = player(s), l = s.lost[0]; s.p.x = x; s.p.y = y; l.x = x + 230; l.y = y; l.mode = 'come'; l.lose = 0; for (let i = 0; i < 80; i++) P.tick({ x: 0, y: 0, duck }); return [l.mode, s.p.hidden]; };
    const c = CARS[0], x = u(c.x), y = u(c.y) + 22; ok(!hits(null, x, y, 11), 'spot is blocked'); let r = go(x, y, true); ok(r[1] && r[0] !== 'come', 'behind the car: ' + r); r = go(x, y, false); ok(r[0] === 'come', 'standing: ' + r); r = go(u(47), u(52), true); ok(!r[1] && r[0] === 'come', 'in the open: ' + r);
  });
  test('A flare drives them back, a can draws them, a shove frees you', () => { const s = Sim.create(), P = player(s), l = s.lost[0]; Sim.give(s, 'flare', 1); Sim.give(s, 'can', 1); s.p.x = u(30); s.p.y = u(30); s.p.dir = 's'; l.x = u(35); l.y = u(30); l.mode = 'come'; P.tick({ x: 0, y: 0, flare: true }); const x = l.x; P.wait(2); ok(l.x > x + 40, 'did not back off'); s.flares = []; l.fear = 0; l.x = u(38); l.y = u(27); l.mode = 'habit'; s.p.x = u(20); s.p.flip = false; P.tick({ x: 0, y: 0, can: true }); P.wait(3); ok(l.mode === 'noise', l.mode); s.cans = []; s.p.x = l.x - 30; s.p.y = l.y; l.mode = 'come'; P.tick({ x: 0, y: 0, shove: true }); ok(l.stun > 1, 'shove'); });
  test('The hushbell shuts if you run', () => { const s = Sim.create(), P = player(s); s.lost[0].x = u(100); P.to(u(18), u(40)); P.wait(2); ok(s.hushOpen > 0.9); P.to(u(14), u(40), true); ok(s.hushOpen < 0.5, 'still open ' + s.hushOpen); });
  test('A save loads back the same', () => { const s = Sim.create(), P = player(s); P.wait(3); Sim.give(s, 'can', 2); const t = Sim.save(s), q = Sim.load(t); ok(Sim.save(q) === t); let e; try { Sim.load('{"v":9}'); } catch (x) { e = x; } ok(e, 'junk should be refused'); });

  test('The whole street can be played from the first minute to the last bowl', () => {
    const s = Sim.create(), P = player(s), next = () => Sim.goals(s).find(g => !g.done), done = i => ok(Sim.goals(s)[i].done, 'goal not done: ' + Sim.goals(s)[i].text);
    P.at('home', 'Go in'); P.at('cupboard', 'cupboard'); done(0); const ex = Sim.THINGS.find(t => t.room === 'home' && t.label === 'Out to the garden'); P.to(ex.x - 14, ex.y); P.press('garden'); P.at('shed', 'shed'); P.at('bed0', 'Plant'); P.at('bed1', 'Plant'); P.at('bed0', 'Water'); done(1);
    P.to(u(46.5), u(48)); P.wait(0.5); done(2); P.wait(9); ok(s.june.mode === 'perch', s.june.mode); P.at('june-food', 'peaches'); P.to(u(72), u(26)); P.wait(5); ok(s.june.mode === 'met', s.june.mode); P.to(s.june.x - 30, s.june.y + 6); P.press('June'); done(3); notes.push('June joins after ' + Math.round(s.time / 60 * 10) / 10 + ' min');
    P.to(u(62), u(21.2)); P.at('laundry', 'Go in'); P.at('laundry-coins', 'change'); P.at('dryer', 'dryer'); P.to(320, 320); P.press('outside');
    while (s.clock < Sim.DAY * 0.5) P.wait(1); P.at('home', 'Go in'); P.at('table', 'Supper'); ok(Sim.supper(s, 'redcoat') || Sim.supper(s, 'peach'), 'supper'); P.wait(0.1); ok(s.day === 2, 'day ' + s.day); done(4);
    P.to(430, 390); P.press('outside'); P.at('grocer', 'side door'); P.at('grocer-noodles', 'shelf'); P.at('grocer-gold', 'crate'); P.at('grocer-pot', 'stockpot'); P.at('grocer-note', 'note'); P.to(684, 180); P.press('alley');
    P.at('plant-emberleaf', 'emberleaf'); P.at('passat', 'battery'); P.at('bowl-note', 'notes'); P.at('bowl-key', 'pot'); P.at('bowl-door', 'Last Bowl'); done(5); P.at('bowl-fuse', 'battery'); done(6); P.at('bowl-stove', 'stockpot'); done(7); P.at('bowl-stove', 'Cook'); ok(Sim.cook(s, 'ember'), 'cook'); done(8); P.wait(1.5); P.at('bowl-eat', 'Eat'); done(9); ok(!next(), 'goals left'); ok(P.saw('"then":"end"'), 'no ending');
    notes.push('Whole story ' + Math.round(s.time / 60) + ' min for a player who never gets lost, health ' + Math.round(s.p.health));
    // and the rest of the plants
    P.to(400, 370); P.press('outside'); ['hushbell', 'draincap', 'skipvine', 'ticklefern', 'slickpetal', 'sugarmoth'].forEach(k => { for (let i = 0; i < 4 && !s.seenPlants[k]; i++) { P.at('plant-' + k); P.wait(0.2); } ok(s.seenPlants[k], k); }); s.clock = Sim.DAY; P.at('plant-moonlace', 'moonlace'); ok(Object.keys(s.seenPlants).length === 8, 'plants');
  });
  test('There is always a next goal with a hint', () => { const s = Sim.create(); Sim.goals(s).forEach(g => ok(g.text && g.hint)); ok(Sim.goals(s).filter(g => !g.done).length === 10); });
  document.getElementById('sum').textContent = (n - bad) + ' of ' + n + ' passed. ' + notes.join('. ') + '.'; document.title = bad ? 'Tests failed' : 'Tests passed';
})();
