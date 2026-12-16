// Chapter one: the people you bring home, the garden, supper, the night attack and the question it leaves.
(function (root) {
  'use strict';
  root.Colony = function ({ map, has, give, emit, rnd, blocked, move, dist, ITEMS }) {
    const { W, H, people } = map, DAY = 300, GROW = 2, YIELD = 3;
    const STRAINS = ['redcoat', 'goldie', 'stripe'], PLATES = [...STRAINS, 'beans'];
    const HABITS = { tea: 'Drank the sunleaf tea', barrel: 'Drank from the rain barrel', door: 'Slept by the back door' };
    const TESTS = [...STRAINS, 'sunleaf'];
    const HAUNTS = [[50, 14], [62, 14], [30, 22], [60, 61], [82, 30]]; // where the one in the white coat wanders, a new place each day
    const GIFTS = [['mushroom', 1], ['can', 1], ['wood', 2], ['bandage', 1]];
    const mates = people.map(p => map.things.find(t => t.kind === 'mate' && t.who === p.id));
    const zombie = (id, x, y, more) => Object.assign({ id, x: x + 0.5, y: y + 0.5, hx: x + 0.5, hy: y + 0.5, dx: -1, dy: 0, mode: 'wander', t: 0, tx: x + 0.5, ty: y + 0.5, stun: 0, cool: 0, wait: 0 }, more);

    function setup(s, noInfected) {
      const order = STRAINS.slice();
      for (let i = 2; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      Object.assign(s, {
        quiet: !!noInfected, alarm: null, phase: 'grow', day: 1, clock: 0, order, secret: null, raid: null, powered: false, tested: 0, ruled: [],
        people: people.map(() => ({ home: false, fate: '', likes: null, chats: 0 })),
        beds: {}, kinds: {}, planted: 0, harvests: 0, fed: 0, lanyard: false, out: {}, meals: [], habits: null, facts: {}
      });
      if (!noInfected) s.z.push(zombie(90, ...HAUNTS[0], { coat: true }));
    }

    const home = s => people.map(p => p.id).filter(i => s.people[i].home && s.people[i].fate !== 'turned');

    // Garden. One tomato goes in as seed; more come back two nights later.
    const ripeIn = (s, t) => s.beds[t.id] ? Math.max(0, s.beds[t.id].day + GROW - s.day) : null;
    function plant(s, id, k) {
      const t = map.things[id];
      if (!t || t.kind !== 'bed' || s.beds[id] || !STRAINS.includes(k) || !has(s, k)) return false;
      give(s, k, -1); s.beds[id] = { k, day: s.day }; s.planted++;
      emit(s, 'planted', { text: 'Planted: ' + ITEMS[k].name + '. Ripe in ' + GROW + ' nights.' });
      return true;
    }
    function tend(s, t) {
      const b = s.beds[t.id];
      if (!b) return STRAINS.some(k => has(s, k)) ? emit(s, 'bed', { id: t.id }) : emit(s, 'say', { text: 'An empty bed. Plant a tomato here to grow more of its kind.' });
      const left = ripeIn(s, t);
      if (left) return emit(s, 'say', { text: ITEMS[b.k].name + ', ripe in ' + left + (left > 1 ? ' nights.' : ' night.') });
      const n = YIELD + (s.people[0].home && s.people[0].fate !== 'turned' ? 1 : 0); // Abel knows tomatoes
      give(s, b.k, n); delete s.beds[t.id]; s.harvests++;
      emit(s, 'got', { text: '+' + n + ' ' + ITEMS[b.k].name });
    }

    function meet(s, t) {
      const q = s.people[t.who], p = people[t.who], n = s.people.filter(o => o.home).length;
      q.home = true; q.likes = n < 3 ? s.order[n] : s.order[Math.floor(rnd(s) * 3)]; // the first three to arrive like different kinds
      emit(s, 'talk', { title: p.name, text: p.hello + '\n\n' + p.name + ' will make their own way to your house.' });
    }
    const habitsOf = (s, i) => Object.keys(HABITS).filter(h => s.habits && s.habits[h].includes(i));
    function visit(s, t) {
      const q = s.people[t.who], p = people[t.who];
      if (s.raid) return emit(s, 'say', { text: p.name + ': “Keep them off us!”' });
      if (!q.fate) return emit(s, 'talk', { title: p.name, text: p.chat[q.chats++ % p.chat.length] + '\n\n' + p.name + ' likes ' + ITEMS[q.likes].many + ' best.' });
      s.facts[t.who] = true;
      const own = habitsOf(s, t.who), said = own.length ? own.map(h => HABITS[h]).join('. ') + '.' : 'No tea, nothing from the rain barrel, and slept in the front room.';
      const lead = q.fate === 'turned' ? p.name + '\'s things are still by the bedroll. You work out what you can.' : q.fate === 'safe' ? '“It bit me. I keep waiting to feel it, and I never do. Why me?”' : '“They never got to me. You were in the way.”';
      let found = '';
      if (q.fate === 'safe' && !s.lanyard) { s.lanyard = true; give(s, 'lanyard', 1); found = '\n\n“There was one in a white coat by the garden. All night, just looking at the beds. It dropped this.”\n\nA staff lanyard. It says RECORDS.'; }
      emit(s, 'talk', { title: q.fate === 'turned' ? p.name + '\'s things' : p.name, text: lead + '\n\n' + said + found + '\n\nWritten in your notebook. [J] opens it.' });
    }

    // What someone ate at the last two suppers. Protection lasts about that long.
    const recent = (s, i) => s.meals.slice(-2).map(m => m.plates[i]).filter(Boolean);
    const ate = (s, ids, k) => ids.filter(i => recent(s, i).includes(k));
    const splits = (a, b, all) => { const k = x => all.map(i => x.includes(i) ? 1 : 0).join(''), n = all.map(i => b.includes(i) ? 0 : 1).join(''); return k(a) === k(b) || k(a) === n; };
    // Kinds of tomato that could explain who turned, with no other plate explaining it as well.
    function suspects(s, ids) {
      if (ids.length < 3) return [];
      return STRAINS.filter(k => {
        const e = ate(s, ids, k);
        return e.length && e.length < ids.length && ![...PLATES, 'none'].some(o => o !== k && splits(ate(s, ids, o), e, ids));
      });
    }

    function supper(s, plates) {
      if (s.raid || s.over) return false;
      if (s.alarm) endAlarm(s);
      const ids = home(s), served = {};
      if (PLATES.some(k => ids.filter(i => plates[i] === k).length > has(s, k))) return false;
      ids.forEach(i => { served[i] = PLATES.includes(plates[i]) ? plates[i] : 'none'; if (served[i] !== 'none') give(s, served[i], -1); });
      s.meals.push({ day: s.day, plates: served });
      s.fed = ids.length >= 3 && ids.every(i => served[i] !== 'none') ? s.fed + 1 : 0;
      const ready = s.phase === 'grow' && s.harvests > 0 && s.fed >= 2; // they come for a house that is doing well
      let news = '';
      if (ready && s.fed >= 4 && !suspects(s, ids).length) { // same plates for everyone, night after night: they sort it out themselves
        ids.forEach((i, n) => { served[i] = STRAINS[n % 3]; });
        news = 'Nobody wanted the same plate again, so they opened the last jars and everyone had something different.';
      }
      if (ready && suspects(s, ids).length) { raid(s); return 'raid'; }
      dawn(s, news); return 'morning';
    }

    function dawn(s, news, quiet) {
      const p = s.p, last = s.meals[s.meals.length - 1], lines = news ? [news] : [];
      s.day++; s.clock = 0; s.time += 200;
      Object.assign(p, { x: map.start.x, y: map.start.y, health: Math.min(100, p.health + 40), hunger: Math.min(100, Math.max(40, p.hunger + (last && Object.values(last.plates).some(k => k !== 'none') ? 35 : 5))) /* you eat with them */, stamina: 100, tired: false });
      const h = HAUNTS[(s.day - 1) % HAUNTS.length];
      s.z.forEach(z => { if (z.coat) { z.hx = h[0] + 0.5; z.hy = h[1] + 0.5; } Object.assign(z, { x: z.hx, y: z.hy, tx: z.hx, ty: z.hy, mode: 'wander', t: 0, stun: 0, wait: 0 }); });
      if (quiet) return;
      home(s).forEach(i => {
        const k = last.plates[i], [item, n] = GIFTS[i];
        if (!k || k === 'none') { lines.push(people[i].name + ' went to bed hungry.'); return; }
        const m = n * (k === s.people[i].likes ? 2 : 1); give(s, item, m);
        lines.push(people[i].name + people[i].gift + ' (+' + m + ' ' + ITEMS[item].name + ')' + (m > n ? ' Their favorite supper helped.' : ''));
      });
      const ripe = Object.keys(s.beds).filter(id => !ripeIn(s, map.things[id])).length;
      if (ripe) lines.push(ripe + (ripe > 1 ? ' garden beds are ripe.' : ' garden bed is ripe.'));
      emit(s, 'morning', { lines });
    }

    // The battery run: pulling it sets off the alarm, and everyone nearby comes to look.
    const CROWD = [[31, 54], [30, 69], [53, 61], [31, 50], [36, 57], [54, 62]];
    function alarm(s, t, before) {
      s.alarm = { x: t.x + 1, y: t.y + 1.5, t: 22, honk: 0 };
      if (!s.quiet) CROWD.forEach(([x, y], i) => { if (!blocked(s, x, y)) s.z.push(zombie(400 + i, x, y, { run: true, wait: i * 0.6 })); });
      emit(s, 'alarm', { before });
    }
    function endAlarm(s) { s.alarm = null; s.z = s.z.filter(z => !z.run); }
    function stepAlarm(s, dt) {
      const a = s.alarm; a.t -= dt; a.honk -= dt;
      if (a.t > 0) { if (a.honk <= 0) { a.honk = 0.8; emit(s, 'honk', {}); } return; }
      s.alarm = null; emit(s, 'say', { text: 'The alarm gives up.' });
    }

    // The attack
    const fields = {};
    function field(s, i) { // steps from every tile to where person i sleeps
      if (fields[i]) return fields[i];
      const f = new Int16Array(W * H).fill(-1), q = [mates[i].y * W + mates[i].x]; f[q[0]] = 0;
      for (let a = 0; a < q.length; a++) for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const X = q[a] % W + x, Y = Math.floor(q[a] / W) + y, n = Y * W + X;
        if (X >= 0 && Y >= 0 && X < W && Y < H && f[n] < 0 && !blocked(s, X, Y)) { f[n] = f[q[a]] + 1; q.push(n); }
      }
      return (fields[i] = f);
    }
    function raid(s) {
      s.phase = 'raid'; s.raid = { t: 0, bitten: [], held: {} }; s.clock = DAY;
      Object.assign(s.p, { x: map.start.x, y: map.start.y, health: Math.max(70, s.p.health), stamina: 100, tired: false });
      const f = field(s, 0), from = [[20, 36], [29, 25], [5, 36], [28, 37], [30, 20], [34, 36]].filter(([x, y]) => f[y * W + x] > 0);
      from.forEach(([x, y], i) => s.z.push(zombie(100 + i, x, y, { raid: true, mode: 'look', wait: 2 + i * 5 })));
      s.z.forEach(z => { if (z.coat) Object.assign(z, { x: 27.5, y: 26.5, dx: -1, dy: 0, mode: 'wander', wait: 999 }); }); // only looking at the garden
      emit(s, 'raid', {});
    }
    function stepRaider(s, z, dt) {
      const p = s.p;
      if (dist(p.x, p.y, z.x, z.y) < 0.85) {
        if (z.cool <= 0) { z.cool = 1.5; p.health = Math.max(10, p.health - 8); p.hurt = 0.4; s.stats.hits++; emit(s, 'hurt', {}); }
        return; // standing in the way holds them up
      }
      const at = Math.floor(z.y) * W + Math.floor(z.x), left = home(s).filter(i => !s.raid.bitten.includes(i) && field(s, i)[at] >= 0);
      if (!left.length) return;
      const who = left.reduce((a, b) => field(s, b)[at] < field(s, a)[at] ? b : a), f = field(s, who);
      let next = at;
      if (f[at] > 0) for (const n of [at + 1, at - 1, at + W, at - W]) if (f[n] >= 0 && f[n] < f[next]) next = n;
      const tx = next % W + 0.5, ty = Math.floor(next / W) + 0.5, d = dist(tx, ty, z.x, z.y);
      if (d > 0.02) { z.dx = (tx - z.x) / d; z.dy = (ty - z.y) / d; const v = Math.min(d, 1.9 * dt); move(s, z, z.dx * v, z.dy * v, 0.3); }
      if (dist(mates[who].x + 0.5, mates[who].y + 0.5, z.x, z.y) < 0.75 && z.cool <= 0) { // a struggle first, so there is time to help
        if (!z.grab) emit(s, 'grab', { text: 'They have got hold of ' + people[who].name + '!' });
        z.grab = (z.grab || 0) + dt; s.raid.held[who] = 0.2;
        if (z.grab > 4) { z.grab = 0; z.cool = 5; s.raid.bitten.push(who); emit(s, 'bitten', { text: people[who].name + ' has been bitten!' }); }
      }
    }
    function step(s, dt) {
      s.clock = Math.min(DAY, s.clock + dt);
      if (s.alarm) stepAlarm(s, dt);
      else if (s.z.some(z => z.run)) s.z = s.z.filter(z => !z.run || z.mode === 'chase' || dist(z.x, z.y, s.p.x, s.p.y) < 17); // they drift off once you are gone
      if (!s.raid) return;
      const r = s.raid, ids = home(s); r.t += dt; Object.keys(r.held).forEach(i => { r.held[i] -= dt; });
      if (r.t > 65) for (const i of ids) if (!suspects(s, r.bitten).length && !r.bitten.includes(i)) { r.bitten.push(i); emit(s, 'bitten', { text: people[i].name + ' has been bitten!' }); } // no more than the story needs
      if (ids.every(i => r.bitten.includes(i)) || (r.t > 45 && suspects(s, r.bitten).length)) aftermath(s);
    }
    function aftermath(s) {
      const bitten = s.raid.bitten.slice().sort(), can = suspects(s, bitten);
      s.secret = can[Math.floor(rnd(s) * can.length)];
      const safe = ate(s, bitten, s.secret), lost = bitten.filter(i => !safe.includes(i));
      home(s).forEach(i => { s.people[i].fate = safe.includes(i) ? 'safe' : lost.includes(i) ? 'turned' : 'unbitten'; });
      // False leads. At home, tea and water fit as well as the tomato does; the Institute's records rule those two out.
      s.habits = { tea: safe.slice(), barrel: lost.slice(), door: [lost.length > 1 ? lost[0] : safe[0]] };
      s.z = s.z.filter(z => !z.raid);
      const roam = [[30, 42], [34, 36], [5, 36], [30, 31]];
      lost.forEach((i, n) => s.z.push(zombie(200 + i, ...roam[n], { who: i })));
      if (!s.quiet) [[77, 14], [85, 8], [81, 18]].forEach(([x, y], n) => s.z.push(zombie(300 + n, x, y))); // the Institute is busier now
      s.lastSuppers = s.meals.slice(-2).map(m => m.plates);
      s.raid = null; s.phase = 'mystery'; dawn(s, '', true);
      emit(s, 'aftermath', { safe, lost, unbitten: home(s).filter(i => s.people[i].fate === 'unbitten') });
    }

    // The test bench at the Institute
    function bench(s) {
      if (!s.powered) {
        if (!has(s, 'battery')) { s.tried.bench = true; return emit(s, 'say', { text: 'A test bench, dead. The emergency terminals would take a car battery.' }); }
        give(s, 'battery', -1); s.powered = true; return emit(s, 'open', { text: 'The lamp flickers on. The bench hums.' });
      }
      if (s.phase === 'grow') return emit(s, 'say', { text: 'It tests whether something protects against the sickness. You have nothing to test yet.' });
      if (s.phase === 'solved') return emit(s, 'say', { text: 'The slide is still under the lamp: ' + ITEMS[s.secret].name + '.' });
      if (!has(s, 'slides')) { s.tried.slides = true; return emit(s, 'say', { text: 'The slide tray is empty. A label says: KEPT IN RECORDS.' }); }
      emit(s, 'bench', {});
    }
    function test(s, k) {
      if (s.phase !== 'mystery' || !s.powered || !has(s, 'slides') || s.tested === s.day || !TESTS.includes(k) || !has(s, k)) return false;
      give(s, k, -1);
      if (k === s.secret) { s.phase = 'solved'; s.won = true; s.z.forEach(z => { if (z.coat) Object.assign(z, { x: 62.5, y: 14.5, hx: 62.5, hy: 14.5, tx: 62.5, ty: 14.5, dx: 1, dy: 0, mode: 'wander', t: 5 }); }); emit(s, 'discovery', {}); }
      else { s.tested = s.day; if (!s.ruled.includes(k)) s.ruled.push(k); emit(s, 'tested', { text: ITEMS[k].name + ': no effect. The bench needs the night to clear.' }); }
      return true;
    }

    function unlock(s, id, order) {
      if (map.things[id].needs !== 'lanyard' || !has(s, 'lanyard') || order.join() !== map.lock.join()) return false;
      s.done[id] = true; emit(s, 'open', { text: 'Three green lights. The records room opens.' }); return true;
    }

    const cases = s => people.map(p => p.id).filter(i => s.people[i].home && (!s.habits || s.people[i].fate)); // everyone who was there that night
    return { DAY, STRAINS, PLATES, HABITS, TESTS, setup, home, plant, tend, ripeIn, meet, visit, habitsOf, recent, ate, suspects, supper, unlock, alarm, step, stepRaider, bench, test, cases, mates };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
