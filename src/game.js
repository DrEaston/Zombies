// Keys, screens, sound and saving.
(function () {
  'use strict';
  const { ITEMS, RECIPES, map, colony } = Sim, { people } = map, $ = id => document.getElementById(id), KEY = 'zombies-chapter-one-save';
  const canvas = $('view'), panel = $('panel'), card = $('card');
  let s = Sim.create(), playing = false, down = {}, press = {}, last = 0, spare = 0, muted = false, audio = null, bagSeen = '', onClose = null, areaTimer = 0;

  const store = {
    mem: null,
    get() { try { return localStorage.getItem(KEY) || store.mem; } catch (e) { return store.mem; } },
    set(v) { store.mem = v; try { localStorage.setItem(KEY, v); } catch (e) { /* storage blocked: kept until the page closes */ } }
  };

  function beep(f, f2, t, type, vol) {
    if (muted) return;
    try {
      audio = audio || new AudioContext();
      const o = audio.createOscillator(), v = audio.createGain(), n = audio.currentTime;
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(f2, n + t);
      v.gain.setValueAtTime(vol || 0.05, n); v.gain.exponentialRampToValueAtTime(0.0001, n + t);
      o.connect(v).connect(audio.destination); o.start(); o.stop(n + t);
    } catch (e) { /* no sound available */ }
  }

  // Screens
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
  const button = (c, text, fn) => { const b = el('button', text); b.onclick = fn; c.append(b); return b; };
  function show(build, close) {
    playing = false; down = {}; press = {}; onClose = close || null;
    card.replaceChildren(); build(card); panel.hidden = false; card.scrollTop = 0;
    const b = card.querySelector('button:not(:disabled)'); if (b) b.focus({ preventScroll: true });
  }
  function resume() { panel.hidden = true; playing = true; down = {}; press = {}; onClose = null; if (document.activeElement) document.activeElement.blur(); }
  function toast(text) {
    const d = el('div', text), box = $('toasts'); box.append(d);
    while (box.children.length > 4) box.firstChild.remove();
    setTimeout(() => d.remove(), 2800);
  }
  // Text where [X] becomes a drawn key.
  function keyed(e, text) { e.replaceChildren(...text.split(/(\[[^\]]+\])/).filter(Boolean).map(t => t[0] === '[' ? el('kbd', t.slice(1, -1)) : t)); return e; }
  function keys(c) {
    [['Getting around', [['[W] [A] [S] [D]', 'Walk (arrow keys work too)'], ['[E]', 'Use or talk to whatever is circled. Hold it to search']]],
      ['Staying alive', [['Click food in your bag', 'Eat it when Hunger runs low'], ['Your table', 'Serve supper, sleep and save'], ['Any stove or fire', 'Cook better meals, and save']]],
      ['When they see you', [['[Shift]', 'Run. Uses Stamina, and it is loud'], ['[Space]', 'Shove them back'], ['[C]', 'Hold to sneak. In tall grass they cannot see you'], ['[Q]', 'Throw a rattle can to draw them away']]]]
      .forEach(([head, rows]) => {
        const k = el('div', null, 'keys'); c.append(el('h3', head));
        rows.forEach(([a, b]) => k.append(keyed(el('b'), a), el('span', b))); c.append(k);
      });
  }
  function goalList(box, hints) {
    const list = Sim.goals(s), now = list.findIndex(g => !g.done);
    list.forEach((g, i) => {
      const row = el('div', null, 'goal' + (g.done ? ' done' : i === now ? ' now' : ''));
      row.append(el('span', g.done ? '✓' : '○'), el('span', g.text));
      if (hints && i === now) row.append(keyed(el('span', null, 'hint'), g.hint));
      box.append(row);
    });
    return box;
  }
  function start(state) { $('tip').hidden = true; goalSeen = ''; s = state; bagSeen = ''; resume(); }
  const fresh = () => start(Sim.create({ seed: Date.now() % 100000 + 1 }));
  function fromSave() { let c; try { c = Sim.load(store.get()); } catch (e) { toast('That save could not be read, so this is a new game.'); return fresh(); } start(c); }

  function title() {
    show(c => {
      c.append(el('h1', 'Zombie Game'), el('p', 'Day 41. The street is quiet and your cupboards are nearly bare. You have a house, a garden and room to spare. Find the others, grow enough to feed them, and look out for each other.\n\nThe infected are still people. You can shove them, hide, or lead them off, but you cannot kill them.'));
      if (store.get()) button(c, 'Continue', fromSave);
      button(c, 'New game', briefing);
    });
  }
  function briefing() {
    s = Sim.create({ seed: Date.now() % 100000 + 1 });
    show(c => {
      c.append(el('h2', 'Your goals'), goalList(el('div', null, 'goals')),
        el('p', 'This list stays at the top right, with a hint for the next one. Do them in any order, or just wander. Each day ends when you serve supper at your table.'));
      button(c, 'Start', () => start(s));
      c.append(el('h2', 'Controls')); keys(c);
    }, () => start(s));
  }
  function pause(why) {
    show(c => { c.append(el('h2', 'Paused'), el('p', typeof why === 'string' ? why : ''), goalList(el('div', null, 'goals'), true)); keys(c); button(c, 'Back to the game', resume); if (store.get()) button(c, 'Load last save', fromSave); button(c, 'Start over', fresh); }, resume);
  }
  function journal() {
    show(c => {
      c.append(el('h2', 'Goals'), goalList(el('div', null, 'goals'), true), el('h2', 'Notes'));
      if (s.habits) { const t = notebook(); c.insertBefore(t, c.lastChild); c.insertBefore(el('h2', 'What happened to whom'), t); }
      if (!s.journal.length) c.append(el('p', 'Nothing yet. Notes you read are kept here.'));
      s.journal.forEach(id => { const n = map.things[id]; c.append(el('b', n.title), el('p', n.text)); });
      button(c, 'Close', resume);
    }, resume);
  }
  function kitchen(msg) {
    show(c => {
      c.append(el('h2', 'Cook and rest'), el('p', msg || 'Progress saved here. If you go down, you come back to here.'));
      RECIPES.forEach(r => {
        const row = el('div', null, 'recipe'), info = el('div'), needs = el('small');
        info.append(el('b', ITEMS[r.makes].name + ' '), el('span', '(' + ITEMS[r.makes].tip + ')'));
        Object.keys(r.needs).forEach((k, i) => needs.append(i ? ', ' : '', el('span', ITEMS[k].name + ' ' + Sim.has(s, k) + '/' + r.needs[k], Sim.has(s, k) >= r.needs[k] ? '' : 'miss')));
        info.append(needs); row.append(info);
        const b = button(row, 'Cook', () => { Sim.cook(s, r.makes); events(); hud(); store.set(Sim.save(s)); kitchen('Cooked: ' + ITEMS[r.makes].name + '. It is in your bag.'); });
        b.disabled = !Sim.canCook(s, r); c.append(row);
      });
      c.append(el('p')); button(c, 'Back to the game', resume);
    }, resume);
  }
  function died(e) {
    show(c => {
      c.append(el('h2', e.starved ? 'Hunger got you' : 'They got you'),
        el('p', e.starved ? 'Food keeps you going. Cooked meals go much further than raw ones.' : 'Running is loud. Tall grass, rattle cans and a good shove all buy time.'));
      if (store.get()) button(c, 'Back to the last save', fromSave);
      button(c, 'Start over', fresh);
    });
  }
  const names = ids => { const n = ids.map(i => people[i].name); return n.length < 2 ? n[0] || '' : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1]; };
  function bed(e) {
    show(c => {
      c.append(el('h2', 'Plant this bed'), el('p', 'One tomato goes in. In two nights you pick three or more of the same kind.'));
      colony.STRAINS.forEach(k => { if (Sim.has(s, k)) button(c, ITEMS[k].name + ' (you have ' + Sim.has(s, k) + ')', () => { colony.plant(s, e.id, k); events(); resume(); }); });
      button(c, 'Not now', resume);
    }, resume);
  }
  function lock(e, tried) {
    const order = [];
    show(c => {
      c.append(el('h2', 'Records'), el('p', (tried ? 'A short, disappointed beep. The lights go out.\n\n' : 'The lanyard wakes the lock. Three buttons, three pictures.\n\n') + 'Scratched into the frame beside it: “In the order you meet them, coming in from the creek. I.V.”'));
      const so = el('p', 'Pressed: nothing yet');
      ['redcoat', 'stripe', 'goldie'].forEach(k => { const b = button(c, ITEMS[k].name, () => {
        order.push(k); b.disabled = true; beep(400 + order.length * 120, 500 + order.length * 120, 0.1); so.textContent = 'Pressed: ' + order.map(o => ITEMS[o].name).join(', ');
        if (order.length === 3) { if (colony.unlock(s, e.id, order)) { resume(); events(); } else { beep(200, 120, 0.3, 'square'); lock(e, true); } }
      }); });
      c.append(so); button(c, 'Step away', resume);
    }, resume);
  }
  function supper() {
    const ids = colony.home(s), plates = {}, left = k => Sim.has(s, k) - ids.filter(i => plates[i] === k).length;
    ids.forEach(i => { const k = s.people[i].likes; plates[i] = 'none'; if (left(k) > 0) plates[i] = k; });
    ids.forEach(i => { if (plates[i] === 'none') plates[i] = colony.PLATES.slice().sort((a, b) => left(b) - left(a)).find(k => left(k) > 0) || 'none'; });
    const draw = () => show(c => {
      c.append(el('h2', 'Supper'), el('p', ids.length ? 'Choose what goes on each plate. Anyone who gets a favorite works harder tomorrow. You eat with them, then everyone sleeps.' : 'It is only you tonight. You eat a little, and sleep. Bring people home and you can cook for them here.'));
      ids.forEach(i => {
        const row = el('div', null, 'recipe'), info = el('div'), pick = el('div', null, 'pick');
        info.append(el('b', people[i].name), el('small', 'Likes ' + ITEMS[s.people[i].likes].many));
        [...colony.PLATES.filter(k => Sim.has(s, k)), 'none'].forEach(k => {
          const b = button(pick, k === 'none' ? 'Nothing' : ITEMS[k].many + ' (' + left(k) + ')', () => { const at = card.scrollTop; plates[i] = k; draw(); card.scrollTop = at; });
          b.setAttribute('aria-pressed', plates[i] === k); b.disabled = k !== 'none' && plates[i] !== k && left(k) < 1;
        });
        row.append(info, pick); c.append(row);
      });
      c.append(el('p'));
      button(c, ids.length ? 'Serve supper and sleep' : 'Sleep', () => { resume(); colony.supper(s, plates); events(); });
      button(c, 'Not yet', resume);
    }, resume);
    draw();
  }
  function morning(e) {
    store.set(Sim.save(s));
    show(c => { c.append(el('h2', 'Day ' + (40 + s.day)), el('p', e.lines.join('\n') || 'A quiet night.')); button(c, 'Get up', resume); }, resume);
  }
  function raid() {
    beep(90, 40, 1.2, 'sawtooth', 0.1);
    show(c => { c.append(el('h1', 'Glass breaks'), keyed(el('p'), 'Yours is the only house on the road with its lights on, and people laughing in it. It was bound to be noticed.\n\nThey are in the garden. They are at both doors.\n\n[Space] shoves them back. Standing in the way holds them up.')); button(c, 'Get up', resume); }, resume);
  }
  function aftermath(e) {
    store.set(Sim.save(s));
    show(c => {
      c.append(el('h1', 'Morning'), el('p', names(e.lost) + (e.lost.length > 1 ? ' were' : ' was') + ' bitten, and by first light had gone quiet, then restless, and walked out into the road with the rest.\n\n' +
        names(e.safe) + (e.safe.length > 1 ? ' were' : ' was') + ' bitten too. Same room, same night. ' + (e.safe.length > 1 ? 'They are' : people[e.safe[0]].name + ' is') + ' sitting at the table, perfectly well, waiting for it to start. It does not start.' +
        (e.unbitten.length ? '\n\nYou kept them off ' + names(e.unbitten) + ' completely.' : '') + '\n\nYou only got scratches. Nobody bit you.'), el('p', 'Something was different about ' + names(e.safe) + '. You need to know what.'));
      button(c, 'Find out why', resume);
    }, resume);
  }
  function notebook() {
    const wrap = el('div', null, 'wide'), t = el('table'), head = el('tr'), plate = k => !k ? 'Not here yet' : k === 'none' ? 'Nothing' : ITEMS[k].many;
    ['', 'Supper, night before', 'Supper, that night', ...Object.keys(colony.HABITS).map(h => colony.HABITS[h] + (s.out[h] ? ' (ruled out by the lab)' : '')), 'After the bite'].forEach(h => head.append(el('th', h))); t.append(head); wrap.append(t);
    colony.cases(s).forEach(i => {
      const fate = s.people[i].fate, row = el('tr', null, fate), own = colony.habitsOf(s, i);
      row.append(el('th', people[i].name), ...s.lastSuppers.map(m => el('td', plate(m[i]))), ...Object.keys(colony.HABITS).map(h => el('td', !s.facts[i] ? '?' : own.includes(h) ? 'Yes' : 'No')),
        el('td', { safe: 'Safe', turned: 'Turned', unbitten: 'Not bitten' }[fate])); t.append(row);
    });
    return wrap;
  }
  function labBench() {
    show(c => {
      c.append(el('h2', 'Test bench'), el('p', s.tested === s.day ? 'The bench is still clearing the last test. Sleep, then try again.' : 'Put something under the lamp and see whether the sickness can touch it. One test a day, so choose well. Your notebook is below.'));
      colony.TESTS.forEach(k => { const b = button(c, ITEMS[k].name + (s.ruled.includes(k) ? ': no effect' : Sim.has(s, k) ? '' : ' (none with you)'), () => { resume(); colony.test(s, k); events(); }); b.disabled = s.tested === s.day || s.ruled.includes(k) || !Sim.has(s, k); });
      c.append(el('h2', 'What happened to whom'), notebook()); button(c, 'Step away', resume);
    }, resume);
  }
  function discovery() {
    store.set(Sim.save(s));
    const many = ITEMS[s.secret].many, safe = colony.cases(s).filter(i => s.people[i].fate === 'safe');
    show(c => {
      c.append(el('h1', 'It was the ' + many),
        el('p', 'Under the lamp, the sickness comes up to the edge of the juice and stops.\n\nNot the tea. Not the water. You put ' + many + ' on ' + names(safe) + '’s plate without a thought, and it saved them. Imre’s file has a gap in its last line. You write the name in.\n\nIt will not last: two suppers, and then they would need more.\n\nYou look up. Across the road, somebody in a white coat is standing quite still, facing the greenhouse.'),
        el('p', 'End of part one. Day ' + (40 + s.day) + '. People found: ' + colony.cases(s).length + ' of 4. Suppers: ' + s.meals.length + '. Wrong tests: ' + s.ruled.length + '. Notes read: ' + s.journal.length + '.'));
      button(c, 'Keep exploring', resume); button(c, 'Start over', fresh);
    }, resume);
  }

  const on = {
    got(e) { toast(e.text); beep(520, 780, 0.12); },
    cooked(e) { toast(e.text); beep(330, 500, 0.18, 'triangle'); },
    ate(e) { toast('Used: ' + e.text); beep(330, 500, 0.18, 'triangle'); },
    say(e) { toast(e.text); },
    open(e) { toast(e.text); beep(180, 90, 0.3, 'square'); },
    hurt() { beep(160, 60, 0.25, 'sawtooth', 0.09); },
    noticed() { beep(150, 130, 0.3, 'triangle', 0.05); tip('noticed', 'One has stopped to look at you. Back away or get behind something before it makes up its mind.'); },
    spotted() { beep(110, 75, 0.5, 'sawtooth', 0.05); tip('seen', 'It is coming. They are slow: you can walk away from one, as long as nothing is in your way.'); },
    held() { beep(130, 70, 0.4, 'sawtooth', 0.07); tip('held', 'It has hold of you! Press [Space] to shove free before it hurts.'); },
    alarm(e) { store.set(e.before); tip('alarm', 'The alarm! They are all coming to it. Get away from the car.'); },
    honk() { beep(700, 690, 0.35, 'square', 0.05); },
    shove() { beep(240, 120, 0.1, 'triangle', 0.08); },
    can() { beep(1400, 700, 0.35, 'square', 0.04); },
    planted(e) { toast(e.text); beep(260, 420, 0.15, 'triangle'); },
    tested(e) { toast(e.text); beep(300, 140, 0.4, 'triangle'); store.set(Sim.save(s)); },
    talk(e) { show(c => { c.append(el('h2', e.title), keyed(el('p'), e.text)); button(c, 'Close', resume); }, resume); },
    grab(e) { toast(e.text); beep(140, 90, 0.3, 'sawtooth', 0.07); },
    bitten(e) { toast(e.text); beep(200, 50, 0.5, 'sawtooth', 0.08); },
    bed, lock, supper, morning, raid, aftermath, bench: labBench,
    area(e) {
      if (!e.first) return;
      $('area').textContent = e.text; $('area').classList.add('on');
      clearTimeout(areaTimer); areaTimer = setTimeout(() => $('area').classList.remove('on'), 2400);
    },
    note(e) { show(c => { c.append(el('h2', e.title), el('p', e.text)); button(c, 'Close', resume); }, resume); },
    stove() { store.set(Sim.save(s)); kitchen(); },
    discovery, died
  };
  function events() { for (const e of s.events.splice(0)) if (on[e.type]) on[e.type](e); }

  const ASK = { note: t => t.look === 'stone' ? '[E] Pick it up' : t.look === 'label' ? '[E] Read the label' : '[E] Read', stove: () => '[E] Cook and save', gate: t => Sim.has(s, t.needs) ? (t.needs === 'lanyard' ? '[E] Try the lock' : '[E] Use the ' + ITEMS[t.needs].name.toLowerCase()) : '[E] Try the door', bench: () => s.powered ? '[E] Use the test bench' : Sim.has(s, 'battery') ? '[E] Connect the battery' : '[E] Look at the bench',
    table: () => s.raid ? '' : '[E] Serve supper and end the day', person: t => '[E] Talk to ' + people[t.who].name, look: t => '[E] Look at the ' + t.look,
    mate: t => s.people[t.who].fate === 'turned' ? '[E] Look through ' + people[t.who].name + '’s things' : '[E] Talk to ' + people[t.who].name,
    bed: t => { const b = s.beds[t.id], n = colony.ripeIn(s, t); return !b ? '[E] Plant something' : n ? ITEMS[b.k].name + ': ripe in ' + n + (n > 1 ? ' nights' : ' night') : '[E] Pick ' + ITEMS[b.k].many; },
    plant: t => '[E] Pick ' + ITEMS[t.item].name, box: t => t.loot.battery ? 'Hold [E] Pull the battery (the alarm light is blinking)' : 'Hold [E] Search the ' + t.look };

  // Help that turns up once, when it is first useful.
  let tipTimer = 0, goalSeen = '', askSeen = '';
  function tip(id, text) {
    if (s.tips[id]) return;
    s.tips[id] = true; keyed($('tip'), text); $('tip').hidden = false;
    clearTimeout(tipTimer); tipTimer = setTimeout(() => { $('tip').hidden = true; }, 6500);
  }
  function tips() {
    const p = s.p;
    tip('move', 'Walk with [W] [A] [S] [D]. Press [E] to use whatever is circled.');
    if (p.hunger < 50 && Object.keys(s.bag).some(k => ITEMS[k].food)) tip('eat', 'You are getting hungry. Click food in your bag to eat it.');
    if (p.health < 60 && (s.bag.bandage || s.bag.sunleaf || s.bag.tea)) tip('heal', 'You are hurt. Click a bandage, sunleaf or tea in your bag.');
    if (map.get(Math.floor(p.x), Math.floor(p.y)) === map.T.TALL) tip('grass', 'Tall grass. Hold [C] to sneak and they cannot see you.');
    if (s.bag.can && s.time > 8) tip('can', 'You have a rattle can. [Q] throws it the way you face, and they go to the noise.');
    if (colony.STRAINS.some(k => s.bag[k])) tip('seed', 'Keep some tomatoes to plant. Press [E] at a garden bed beside your house.');
    if (s.clock > colony.DAY * 0.75 && !s.raid) tip('dusk', 'It is getting dark, and they see better at night. Head home and press [E] at your table.');
    if (p.tired) tip('tired', 'Out of breath. Walk for a moment to get your stamina back.');
  }
  function showGoals() {
    const now = JSON.stringify(Sim.goals(s));
    if (now === goalSeen) return;
    const before = goalSeen ? JSON.parse(goalSeen) : []; goalSeen = now;
    if (playing) JSON.parse(now).forEach((g, i) => { if (g.done && before[i] && !before[i].done && before.length === JSON.parse(now).length) { toast('✓ ' + g.text); beep(600, 900, 0.25); } });
    const box = $('goals'); box.replaceChildren(el('b', 'Goals')); goalList(box, true);
  }
  function hud() {
    const p = s.p;
    ['health', 'hunger', 'stamina'].forEach(k => { $(k).style.width = p[k] + '%'; $(k).parentNode.classList.toggle('low', p[k] < 25 && k !== 'stamina'); });
    const k = s.clock / colony.DAY;
    $('day').textContent = 'Day ' + (40 + s.day) + ', ' + (s.raid ? 'night' : k < 0.3 ? 'morning' : k < 0.65 ? 'afternoon' : k < 1 ? 'evening' : 'night');
    $('state').textContent = p.hidden ? 'Hidden' : p.sneaking ? 'Sneaking' : p.tired ? 'Out of breath' : p.hunger <= 0 ? 'Starving' : p.full > 0 ? 'Well fed' : '';
    const t = s.target != null && map.things[s.target];
    const ask = p.held > 0 ? '[Space] Shove free!' : t ? ASK[t.kind](t) : '';
    if (ask !== askSeen) keyed($('prompt'), askSeen = ask);
    showGoals();
    const now = JSON.stringify(s.bag);
    if (now === bagSeen) return;
    bagSeen = now;
    $('bag').replaceChildren(...Object.keys(ITEMS).filter(k => s.bag[k]).map(k => {
      const i = ITEMS[k], b = el('button');
      b.append(el('b', i.name + (i.tool ? '' : ' ×' + s.bag[k])), el('small', i.tip));
      b.disabled = !!i.tool || !(i.food || i.health || i.stamina);
      b.onclick = () => { b.blur(); if (playing) { Sim.use(s, k); events(); hud(); } };
      return b;
    }));
  }

  const GAME = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyE', 'KeyQ', 'KeyC'];
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!playing) { if (['Escape', 'KeyP', 'KeyJ'].includes(e.code) && onClose && !e.repeat) onClose(); return; }
    if (GAME.includes(e.code)) e.preventDefault();
    if (!e.repeat) {
      if (e.code === 'KeyJ') return journal();
      if (e.code === 'KeyP' || e.code === 'Escape') return pause();
      if (e.code === 'KeyM') { muted = !muted; toast(muted ? 'Sound off' : 'Sound on'); }
      press[e.code] = true;
    }
    down[e.code] = true;
  });
  addEventListener('keyup', e => { down[e.code] = false; });
  addEventListener('blur', () => { if (playing) pause(); });

  let touched = performance.now(); // stepping away pauses the game, so nobody starves while you make tea
  ['keydown', 'keyup', 'pointermove', 'pointerdown'].forEach(k => addEventListener(k, () => { touched = performance.now(); }));
  const held = (...k) => k.some(c => down[c]);
  function loop(now) {
    if (!playing) touched = now;
    else if (now - touched > 30000 && !s.raid && !s.alarm && !Object.values(down).some(Boolean)) pause('You stepped away, so the game stopped the clock.');
    spare += Math.min(0.1, (now - last) / 1000 || 0); last = now;
    while (spare >= 1 / 60) {
      spare -= 1 / 60;
      if (!playing) continue;
      Sim.step(s, {
        mx: held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'), my: held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp'),
        sprint: held('ShiftLeft', 'ShiftRight'), sneak: held('KeyC'), hold: held('KeyE'), press: press.KeyE, shove: press.Space, throw: press.KeyQ
      }, 1 / 60);
      press = {};
      tips();
      events();
    }
    hud();
    Draw.frame(canvas, s, now);
    requestAnimationFrame(loop);
  }
  keyed($('help'), '[E] use  [Shift] run  [Space] shove  [C] sneak  [Q] throw can  [J] goals and notes  [P] pause');
  title(); requestAnimationFrame(loop);
  window.Game = { get state() { return s; }, get playing() { return playing; } }; // for checking from the console
})();
