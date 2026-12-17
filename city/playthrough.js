// Plays the story through the real page: keys, menus and conversations. Jumps between places; walking is covered by tests.js.
window.playthrough = async function () {
  const log = [], wait = ms => new Promise(r => setTimeout(r, ms)), errors = []; addEventListener('error', e => errors.push(e.message));
  const key = c => { dispatchEvent(new KeyboardEvent('keydown', { code: c, cancelable: true })); dispatchEvent(new KeyboardEvent('keyup', { code: c })); };
  const until = async (f, what, ms) => { for (let t = 0; t < (ms || 8000); t += 50) { if (f()) return true; await wait(50); } throw new Error('stuck: ' + what + ' | mode ' + Game.mode + ' ' + Game.panel + ' | prompt: ' + document.getElementById('prompt').textContent); };
  const talkOut = async () => { while (Game.mode === 'talk') { key('KeyE'); await wait(40); } };
  const click = async t => { const b = [...document.querySelectorAll('#card button:not(:disabled)')].find(q => q.textContent.includes(t)); if (!b) throw new Error('no button: ' + t + ' in ' + Game.panel); b.click(); await wait(40); };
  const click2 = async () => { if (Game.mode !== 'play') { key('KeyE'); await wait(80); } };
  const prompt = () => document.getElementById('prompt').textContent, goal = () => document.querySelector('#goal b').textContent;
  const go = (id, dx, dy) => { const t = Sim.THINGS.find(q => q.id === id && (!q.when || q.when(Game.s))), p = Game.s.p; p.room = t.room; p.x = t.x + (dx || 0); p.y = t.y + (dy || 0); p.health = 100; };
  const use = async (id, label, dx, dy) => { await until(() => Game.mode === 'play', 'play before ' + id); go(id, dx, dy); await until(() => prompt().includes(label), id + ' prompt "' + label + '"', 3000); key('KeyE'); await wait(120); };
  try {
    Game.begin(Sim.create()); Game.s.flags.tip = true; if (Game.panel !== 'intro') throw new Error('no opening'); await click('Step outside');
    log.push('goal: ' + goal()); await use('home', 'Go in'); await use('cupboard', 'cupboard', 0, 20); key('KeyB'); await wait(60); if (Game.panel !== 'bag') throw new Error('bag did not open'); log.push('bag: ' + document.querySelectorAll('.slot').length + ' things'); key('KeyB'); await wait(60);
    await use('bed0', 'Plant', 0, 20); await click('Redcoat'); await wait(80); log.push('goal: ' + goal());
    Game.s.p.x = 1560; Game.s.p.y = 1620; await until(() => Game.s.june.mode === 'perch', 'June climbs', 25000); log.push('goal: ' + goal()); await use('june-food', 'Leave the peaches'); Game.s.p.x -= 400; await until(() => Game.s.june.mode === 'met', 'June comes down', 9000);
    Game.s.p.x = Game.s.june.x - 50; Game.s.p.y = Game.s.june.y + 10; await until(() => prompt().includes('June'), 'talk prompt'); key('KeyE'); await wait(100); await talkOut(); log.push('June joined, goal: ' + goal());
    Game.s.clock = Sim.DAY * 0.7; await use('table', 'Supper', 0, 40); await click('Redcoat'); await wait(80); await talkOut(); await until(() => Game.s.day === 2, 'morning'); log.push('day 2, goal: ' + goal());
    await use('bowl-note', 'Read the notes'); key('KeyE'); await wait(80); await use('bowl-key', 'Lift'); await use('bowl-door', 'Go into'); log.push('in: ' + Game.s.p.room); await use('bowl-fuse', 'fuse');
    await use('passat', 'battery'); await use('bowl-fuse', 'Wire in'); await talkOut(); log.push('lit, goal: ' + goal()); await use('grocer-pot', 'stockpot', 0, -30); await use('grocer-noodles', 'shelf', 0, 40); await use('bowl-stove', 'Put'); await use('plant-emberleaf', 'Pick'); await use('bowl-stove', 'Cook');
    await click('Ember bowl'); await click('Done'); log.push('goal: ' + goal()); await use('bowl-eat', 'Eat here'); await talkOut(); if (Game.panel !== 'end') throw new Error('no ending card'); await click('Keep playing'); await wait(100); log.push('goal: ' + goal());
    await use('garage', 'Knock'); await talkOut(); log.push('goal: ' + goal()); await use('gate', 'Push', 0, 40); await use('carpark', 'parking'); await use('p-white', 'Rummage'); await click2(); await use('ramp', 'top deck'); await use('brakes', 'brakes', 0, 20); Sim.give(Game.s, 'ticket', -1); Game.s.flags.cine = true; await use('wiring', 'wiring', 30, 10); Sim.give(Game.s, 'slickpetal', 1); await use('garage', 'Pass'); await talkOut(); log.push('in: ' + Game.s.p.room + ', goal: ' + goal());
    Game.s.clock = Sim.DAY * 0.7; Sim.give(Game.s, 'redcoat', 1); await use('table', 'Supper', 0, 40); await click('Redcoat'); await wait(80); await talkOut(); await until(() => Game.panel === 'end2', 'second ending'); await click('Keep playing'); await wait(100);
    const back = Sim.load(Sim.save(Game.s)); log.push('save ok: ' + !!back.flags.finale); for (const n of ['notebook', 'help']) { Game.open(n); await wait(40); if (n === 'notebook') for (const t of ['plants', 'People', 'Car finds', 'To do']) await click(t); Game.close(); }
    return { ok: !errors.length, log, errors };
  } catch (e) { return { ok: false, why: e.message, log, errors }; }
};
