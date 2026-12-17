// Keys, menus, conversations, sound and saving. The rules are in sim.js, the pictures in draw.js and rooms.js.
(function () {
  'use strict';
  const $ = id => document.getElementById(id), cv = $('view'), KEY = 'zombies-city-save', { oval, line, poly, C } = Art, INK = C.ink;
  let S = Sim.create(), mode = 'title', clock = 0, last = 0, keys = {}, press = {}, talk = null, panel = null, queue = [], sayLeft = 0, saveIn = 5, after = null, muted = false, near = null;

  // ---------- Sound: a few soft tones ----------
  let ac = null;
  function tone(f, t, d, vol, type) { if (muted || !ac) return; const o = ac.createOscillator(), a = ac.createGain(), n = ac.currentTime + t; o.type = type || 'sine'; o.frequency.value = f; a.gain.setValueAtTime(0, n); a.gain.linearRampToValueAtTime(vol || 0.05, n + 0.02); a.gain.exponentialRampToValueAtTime(0.0001, n + d); o.connect(a); a.connect(ac.destination); o.start(n); o.stop(n + d + 0.05); }
  const tune = (notes, gap, d, vol, type) => notes.forEach((f, i) => tone(f, i * gap, d, vol, type));
  const SOUND = {
    got: () => tune([523, 784], 0.07, 0.25), room: () => tune([196, 147], 0.09, 0.16, 0.06, 'triangle'), touched: () => tune([110, 98], 0.08, 0.4, 0.1, 'triangle'), noticed: () => tune([311, 293], 0.14, 0.5, 0.04),
    alarm: () => { for (let i = 0; i < 12; i++) tone(i % 2 ? 620 : 830, i * 0.22, 0.2, 0.025, 'square'); }, flare: () => tune([900, 1200, 700], 0.03, 0.3, 0.02, 'sawtooth'), can: () => tune([1400, 1100, 1600, 1250], 0.06, 0.07, 0.03, 'square'),
    rustle: () => tune([2300 + Math.random() * 900, 1900], 0.04, 0.06, 0.008, 'triangle'),
    song: () => tune([392, 494, 587, 494, 440, 523, 659, 523, 392, 494, 587, 784], 0.26, 0.6, 0.045, 'triangle'),
    shove: () => tone(130, 0, 0.16, 0.09, 'triangle'), lit: () => tune([262, 330, 392, 523, 659], 0.13, 0.8, 0.05), dawn: () => tune([330, 392, 494], 0.2, 0.8, 0.04), watched: () => tune([392, 587], 0.12, 0.5, 0.04), line: () => tone(440, 0, 0.12, 0.03)
  };
  const play = n => SOUND[n] && SOUND[n]();

  // ---------- Saving ----------
  const store = { get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }, set(t) { try { localStorage.setItem(KEY, t); } catch (e) { /* private window: play on without saving */ } } };
  const save = () => { if (mode !== 'title') store.set(Sim.save(S)); };

  // ---------- Words on screen ----------
  const say = t => { if (queue[queue.length - 1] !== t) queue.push(t); };
  function sayStep(dt) { if (sayLeft > 0) { sayLeft -= dt; if (sayLeft <= 0.4) $('say').className = ''; return; } if (queue.length) { const t = queue.shift(); $('say').textContent = t; $('say').className = 'on'; sayLeft = 2 + t.length * 0.052; } }
  function dialog(lines, then) { talk = { lines, i: 0, then }; mode = 'talk'; keys = {}; $('talk').hidden = false; $('hud').hidden = true; showLine(); }
  function showLine() { const l = talk.lines[talk.i], f = l[0] && People.FACE[l[0]]; $('face').hidden = !f; if (f) { const q = $('face').getContext('2d'); q.setTransform(2, 0, 0, 2, 0, 0); People.portrait(q, f); } $('who').textContent = l[1] || ''; $('line').textContent = l[2]; play('line'); }
  function nextLine() { if (!talk) return; if (++talk.i < talk.lines.length) return showLine(); const then = talk.then; talk = null; $('talk').hidden = true; resume(); if (then === 'sleep') Sim.sleep(S); else if (PANELS[then]) open(then); }
  function resume() { mode = 'play'; $('hud').hidden = false; keys = {}; press = {}; }

  // ---------- Little pictures for the bag ----------
  const TIN = { peach: ['#e9a24a', '#fff0d0'], beans: ['#4f8a8a', '#f4d8a0'], noodles: ['#e8c060', '#c4453e'] }, SOUPS = { soup: ['#e8623c', '#ffb080'], plain: ['#e8a25c', '#fff0c8'], ember: ['#d83a24', '#ffc04a'], broth: ['#58b8b0', '#c8fff4'], two: ['#e0503a', '#ffc83a'] };
  function icon(k) {
    const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = 152; c.style.width = c.style.height = '64px'; q.scale(2, 2); q.translate(38, 62); q.lineJoin = q.lineCap = 'round';
    const block = (x, y, w, h, col) => { q.fillStyle = INK; q.fillRect(x - 3, y - 3, w + 6, h + 6); q.fillStyle = col; q.fillRect(x, y, w, h); }, tin = (a, b) => { block(-13, -38, 26, 37, a); q.fillStyle = b; q.fillRect(-13, -28, 26, 15); oval(q, 0, -39, 14, 4.6, INK); oval(q, 0, -40, 12, 3.4, '#d8ccd4'); };
    if (Finds.art[k]) Finds.art[k](q);
    else if (Sim.ITEMS[k].plant) Draw.plantArt(q, k, 1, 1.2, 1.35);
    else if (TIN[k]) tin(...TIN[k]);
    else if (SOUPS[k]) { oval(q, 0, -22, 29, 11, INK); poly(q, [[-28, -21], [28, -21], [15, 2], [-15, 2]], INK); poly(q, [[-25, -18], [25, -18], [13, -1], [-13, -1]], '#f4e8dc'); oval(q, 0, -23, 25, 8, SOUPS[k][0]); for (let i = 0; i < 4; i++) oval(q, -13 + i * 9, -24 + i % 2 * 3, 6, 2.6, SOUPS[k][1]); }
    else if (k === 'redcoat' || k === 'goldie') { oval(q, 0, -20, 23, 21, INK); oval(q, 0, -20, 20, 18, k === 'goldie' ? '#ffc04a' : '#ee4a36'); oval(q, -7, -27, 6, 4, '#ffffff66'); for (let i = 0; i < 5; i++) line(q, [[0, -38], [Math.cos(i * 1.26) * 12, -37 + Math.sin(i * 1.26) * 5]], '#3f7a5c', 4); }
    else if (k === 'can') { tin('#b9a8b4', '#8f7f90'); [-8, 2, 9].forEach((x, i) => line(q, [[x, -42], [x + 2, -50 - i]], INK, 2.4)); }
    else if (k === 'bandage') { q.rotate(-0.4); q.fillStyle = INK; q.beginPath(); q.roundRect(-26, -34, 52, 20, 9); q.fill(); q.fillStyle = '#e8b890'; q.beginPath(); q.roundRect(-23, -31, 46, 14, 7); q.fill(); q.fillStyle = '#f7dcc0'; q.fillRect(-8, -31, 16, 14); }
    else if (k === 'flare') { line(q, [[-18, 0], [14, -34]], INK, 13); line(q, [[-18, 0], [12, -32]], '#d8433a', 8); oval(q, 18, -39, 8, 8, '#ffd070'); oval(q, 18, -39, 4, 4, '#fff'); }
    else if (k === 'coin') [[-8, -8], [6, -16], [-2, -26]].forEach(([x, y]) => { oval(q, x, y, 15, 11, INK); oval(q, x, y, 12.6, 8.8, '#e8c060'); oval(q, x, y, 7, 4.6, '#c4944a'); });
    else if (k === 'ball') { oval(q, 0, -20, 20, 19, INK); oval(q, 0, -20, 17.4, 16.4, '#d8e26a'); q.strokeStyle = '#fff'; q.lineWidth = 2.4; q.beginPath(); q.arc(-16, -20, 15, -0.9, 0.9); q.stroke(); }
    else if (k === 'pot') { block(-24, -39, 48, 38, '#b8aebc'); q.fillStyle = '#e8e0e8'; q.fillRect(-19, -39, 8, 38); oval(q, 0, -40, 25, 6, '#4b4058'); }
    else if (k === 'battery') { block(-23, -33, 46, 32, '#4b5878'); q.fillStyle = '#e8b04a'; q.fillRect(-23, -22, 46, 9); block(-18, -41, 8, 7, '#d8483e'); block(10, -41, 8, 7, '#8a8094'); }
    else if (k === 'water') { line(q, [[14, -14], [34, -32]], INK, 8); line(q, [[14, -14], [32, -30]], '#5f9aa0', 4); q.strokeStyle = INK; q.lineWidth = 5; q.beginPath(); q.arc(-4, -32, 15, Math.PI, 0); q.stroke(); block(-21, -30, 34, 29, '#5f9aa0'); }
    else if (k === 'bowlkey') { oval(q, -12, -26, 13, 13, INK); oval(q, -12, -26, 10, 10, '#d8a84a'); oval(q, -12, -26, 4.6, 4.6, '#dcc1ba'); line(q, [[-3, -19], [22, 0]], INK, 8); line(q, [[-3, -19], [22, 0]], '#d8a84a', 4.4); line(q, [[16, -4], [22, -11]], '#d8a84a', 4); }
    return c;
  }
  const make = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
  const button = (text, run, cls) => { const b = make('button', text, cls); b.onclick = run; return b; };

  // ---------- Panels ----------
  let tab = 'goals';
  function open(which, o) { if (talk) return; panel = { which, o }; mode = 'panel'; keys = {}; $('hud').hidden = true; $('panel').hidden = false; fillPanel(); $('card').scrollTop = 0; $('card').focus(); }
  function close() { if (!panel) return; if (panel.which === 'intro') S.flags.intro = true; const then = after; after = null; panel = null; $('panel').hidden = true; resume(); if (then) then(); }
  function slots(c, list) { const g = make('div', null, 'grid'); list.forEach(x => g.append(x)); c.append(g); }
  function slot(k, n, small, run, act) { const e = run ? button(null, run, 'slot') : make('div', null, 'slot'); e.append(icon(k), make('b', Sim.ITEMS[k].name + (n > 1 ? ' × ' + n : ''))); if (small) e.append(make('small', small)); if (act) e.append(make('em', act)); return e; }
  const usable = i => i.food || i.heal || i.smoke || i.skip || i.hush || i.wear;
  function keyList(c) { const ul = make('ul', null, 'keys'); [['W A S D', 'walk (or arrow keys)'], ['Shift', 'run'], ['E', 'do the thing shown on screen'], ['C', 'hold to duck; you are hidden behind cars, trees and low walls. Overgrown beds help a little'], ['Space', 'shove one of the lost away'], ['F', 'light a flare: they back off'], ['Q', 'throw a rattle can: they go to it'], ['B', 'bag'], ['N', 'notebook']].forEach(([k, t]) => { const li = make('li'); li.append(make('kbd', k), t); ul.append(li); }); c.append(ul); }
  const PANELS = {
    intro(c) {
      c.append(make('h2', 'Three months ago'));
      ['People got sick, and then they weren’t themselves. They walk the streets now. Everyone calls them the lost, and everyone says there is nobody left inside.',
        'The Halden Institute across the canal was working on a cure. They ran out of time.',
        'You stayed. You have a building to yourself, an empty garden, and somebody keeps leaving chalk drawings on the basketball court.'].forEach(t => c.append(make('p', t)));
      c.append(make('p', 'The box at the top left always says what to do next. The lost are slow: walk away, duck behind a car or a tree, or give them a shove. You never have to hurt anyone.')); keyList(c); c.append(button('Step outside', close));
    },
    bag(c) {
      c.append(make('h2', 'Bag')); const ks = Object.keys(Sim.ITEMS).filter(k => Sim.has(S, k)); if (!ks.length) c.append(make('p', 'Empty. Your kitchen cupboard would be a good start.'));
      slots(c, ks.map(k => { const i = Sim.ITEMS[k]; return slot(k, Sim.has(S, k), i.tip, usable(i) ? () => { if (Sim.use(S, k)) play('got'); drain(); fillPanel(); } : null, i.food ? 'Eat' : i.wear ? (S.flags['wear-' + k] ? 'Take off' : 'Put on') : usable(i) ? 'Use' : ''); })); c.append(button('Close [B]', close));
    },
    notebook(c) { c.append(make('h2', 'Notebook')); const t = make('div', null, 'tabs'); [['goals', 'To do'], ['plants', 'Strange plants'], ['people', 'People'], ['finds', 'Car finds']].forEach(([k, n]) => t.append(button(n, () => { tab = k; fillPanel(); }, k === tab ? 'now' : ''))); c.append(t); NOTES[tab](c); c.append(button('Close [N]', close)); },
    help(c) { c.append(make('h2', 'Paused')); keyList(c); c.append(make('p', '\nThe game saves by itself. If you get worn out you wake up at home, with everything you were carrying.')); c.append(button('Back to the street', close), button(muted ? 'Sound: off' : 'Sound: on', () => { muted = !muted; fillPanel(); })); },
    note(c, o) { if (o.title) c.append(make('h2', o.title)); c.append(make('p', o.text), button('Close [E]', close)); },
    cook(c, o) {
      c.append(make('h2', o.at === 'bowl' ? 'The big stove' : 'Your stove'));
      slots(c, Sim.RECIPES.filter(r => !r.when || r.when(S)).map(r => { const here = r.at === 'any' || o.at === 'bowl', ok = here && Sim.canCook(S, r), need = Object.keys(r.needs).map(k => (r.needs[k] > 1 ? r.needs[k] + ' ' : '') + k + (r.needs[k] > 1 ? 'es' : '') + (Sim.stock(S, k) >= r.needs[k] ? ' ✓' : ' ✗')).join(', '), e = slot(r.k, 1, need, () => { if (Sim.cook(S, r.k)) { play('got'); drain(); fillPanel(); } }, ok ? 'Cook it' : here ? 'Missing something' : 'Needs the big stove at Last Bowl'); e.disabled = !ok; return e; }));
      const made = Object.keys(SOUPS).filter(k => Sim.has(S, k)).map(k => Sim.ITEMS[k].name + (Sim.has(S, k) > 1 ? ' × ' + Sim.has(S, k) : '')); if (made.length) c.append(make('p', '\nIn your bag: ' + made.join(', '))); c.append(button('Done', close));
    },
    plant(c, o) { c.append(make('h2', 'Plant what?'), make('p', 'One tomato fills a bed. Two nights later you pick three.')); slots(c, ['redcoat', 'goldie'].filter(k => Sim.has(S, k)).map(k => slot(k, Sim.has(S, k), '', () => { Sim.plant(S, o.bed, k); S.events.length = 0; play('got'); say('Planted. It should be ready in two nights.'); close(); }, 'Plant'))); c.append(button('Not now', close)); },
    supper(c) {
      const ks = Object.keys(Sim.ITEMS).filter(k => Sim.has(S, k) && Sim.ITEMS[k].food); c.append(make('h2', 'Supper for ' + (S.flags.sent ? 'four' : S.flags.teo ? 'three' : S.flags.june ? 'two' : 'one')), make('p', ks.length ? 'Pick something for the table. After supper you sleep until morning.' : 'There is nothing in your bag to eat. You can still go to bed.'));
      slots(c, ks.map(k => slot(k, Sim.has(S, k), '', () => { after = () => Sim.supper(S, k); close(); }, 'Eat this'))); if (!ks.length) c.append(button('Go to bed hungry', () => { after = () => Sim.sleep(S); close(); })); c.append(button('Not yet', close));
    },
    end(c) {
      const n = Sim.PLANTS.filter(p => !p.north && !p.east && !S.seenPlants[p.id]).length; c.append(make('h2', 'Two'));
      ['They said there was nobody left inside. But the man at the window just corrected your soup.', 'June is already drawing him on the wall, with a ladle.', 'And somebody on your own street is keeping a mug of tea hot. It is in the garage, on the bench. You can see the steam.',
        'Still on this street: ' + (n ? n + (n > 1 ? ' strange plants' : ' strange plant') + ' to find, ' : '') + 'two bowls to cook, and the people out there you have not met properly.'].forEach(t => c.append(make('p', t))); c.append(button('Keep playing', close));
    },
    end2(c) {
      const k = Sim.KEEPS.filter(x => !(S.found || {})[x]).length; c.append(make('h2', 'Ask the doctor'));
      ['Three people, one kettle, and a car that runs on flowers. It was a good supper.', 'Somewhere across the canal a window is blinking. And the doctor at the clinic wants to know what everybody eats.', 'The canal is past the barrier at the east end of Market Street. That one is really bolted. Teo says he knows the idiot who did it.',
        (k ? 'Still out there: ' + k + (k > 1 ? ' things' : ' thing') + ' in people’s cars. ' : '') + 'The shopper, the busker, and whatever is asleep in the gold car would also like to meet you.'].forEach(t => c.append(make('p', t))); c.append(button('Keep playing', close));
    },
    end3(c) {
      c.append(make('h2', 'Nine minutes'));
      ['It was never gone. It was on the menu, every night, for sixty people, with noodles.', 'It wears off. But there is somebody across the water with a laboratory and a spoon, and there is somebody who draws her esses like that.', 'June has put the note under her pillow. She has asked for a bigger piece of chalk.',
        'This is as far as the story goes for now. Next is the train station, and after that, the far gate.'].forEach(t => c.append(make('p', t))); c.append(button('Keep playing', close));
    },
    cards(c, o) {
      c.append(make('h2', 'Eleven people who never got sick'), make('p', 'Six of the cards. What do they all share?')); const g = make('div', null, 'grid'); Sim.CARDS.forEach(([n, t]) => { const e = make('div', null, 'slot'); e.style.textAlign = 'left'; e.append(make('b', n), make('small', t)); g.append(e); }); c.append(g);
      const say = make('p', o.said ? 'Mara: ' + o.said : ''); say.style.minHeight = '3em'; say.style.marginTop = '14px'; say.setAttribute('role', 'status'); c.append(say);
      Sim.THEORIES.forEach(([t], i) => c.append(button(t, () => { const r = Sim.theory(S, i); if (r) { o.said = r; play('line'); const y = $('card').scrollTop; fillPanel(); $('card').scrollTop = y; } else close(); }))); c.append(button('Think about it', close));
    },
    lock(c, o) {
      const d = o.d = o.d || [0, 0, 0]; c.append(make('h2', 'Three number wheels'), make('p', S.flags.sawBlink ? 'You wrote it down at the viewer: blink, blink, blink. Blink. Blink, blink.' : 'After dark, the window across the canal blinks. It blinks the same thing every time.')); const row = make('div'); row.style.cssText = 'display:flex;gap:14px;justify-content:center;margin:18px 0';
      d.forEach((v, i) => { const b = button(String(v), () => { d[i] = (d[i] + 1) % 10; play('line'); fillPanel(); $('card').querySelectorAll('[data-wheel]')[i].focus(); }); b.dataset.wheel = i; b.setAttribute('aria-label', 'Wheel ' + (i + 1) + ', now ' + v); b.style.cssText = 'font:700 46px Georgia,serif;width:84px;height:104px;padding:0'; row.append(b); }); c.append(row, make('p', o.no ? 'It does not move.' : 'Press a wheel to turn it.'));
      c.append(button('Pull', () => { if (Sim.unlock(S, d.join(''))) { play('got'); close(); } else { o.no = true; fillPanel(); } }), button('Leave it', close));
    }
  };
  const NOTES = {
    goals(c) { const ul = make('ul', null, 'todo'); let now = false; Sim.goals(S).forEach(g => { if (!g.done && now) return; const li = make('li', g.text, g.done ? 'done' : 'now'); if (!g.done) { now = true; li.append(make('small', g.hint)); } ul.append(li); }); c.append(ul); if (!now) c.append(make('p', 'That is everything for now. The street is yours.')); },
    plants(c) {
      c.append(make('p', Object.keys(S.seenPlants).length + ' of ' + Sim.PLANTS.filter(p => Sim.open(S, p)).length + ' found. None of these were here before everyone got sick. They grow back in two days.'));
      slots(c, Sim.PLANTS.filter(p => Sim.open(S, p)).map(p => { if (S.seenPlants[p.id]) return slot(p.id, 1, p.note); const e = make('div', null, 'slot'), q = make('div', '?'); q.style.cssText = 'font:54px/64px Georgia,serif;opacity:.4'; e.append(q, make('b', 'Not found yet'), make('small', 'Something grows ' + p.where + (p.night ? ', at night' : '') + '.')); return e; }));
    },
    people(c) {
      const f = make('div', null, 'folk'), NAMES = { rosa: 'Rosa, Route 9', wash: 'Walt', dog: 'Biscuit’s owner', owner: 'The cook at Last Bowl', usher: 'Desmond, head usher', shopper: 'The customer', busker: 'The one who plays', queue: 'Number 43', angler: 'The one who fishes' }; if (S.flags.cookTalk) NAMES.owner = 'Sam, who cooks';
      const add = (face, name, text) => { const d = make('div'), k = make('canvas'), q = k.getContext('2d'), p = make('p'); k.width = 300; k.height = 340; if (face) People.portrait(q, People.FACE[face]); else { q.fillStyle = '#b89aa4'; q.fillRect(0, 0, 300, 340); q.fillStyle = '#35203d88'; q.font = '160px Georgia'; q.textAlign = 'center'; q.fillText('?', 150, 225); } p.append(make('b', name), make('br'), text); d.append(k, p); f.append(d); };
      add('you', 'You', 'Still here. Mostly on purpose.'); if (S.flags.june) add('june', 'June', 'Ten. Draws to mark which streets are hers. Likes peaches, keeps cans on strings, notices everything.'); if (S.flags.teoHeard) add(S.flags.teo ? 'teo' : 'teo0', S.flags.teo ? 'Teo' : 'A voice in the garage', S.flags.teo ? 'Mechanic. Thirties, gentle, easily startled. Will fix anything that stands still. Do not touch the kettle.' : 'Calls himself Teo. Wants brakes, wiring and hope, in that order.'); if (S.flags.maraMet) add('mara', 'Mara', 'The doctor. Forties, tired, very funny when she forgets to be sensible. One of the eleven. Has not sat down since the summer.'); if (S.flags.reply) add(null, 'Imre, fourth floor', 'Blinks a desk lamp. Washes up. Nine minutes.');
      Sim.LOST.forEach(l => { const k = S.seenLost[l.id]; if (!k) return; const known = k > 1 && NAMES[l.id]; add(known ? l.id : l.id === 'rosa' ? 'rosa0' : null, known || l.title, l.watched + (known && l.calmed ? ' ' + l.calmed : '')); }); c.append(f);
      if (Object.keys(S.seenLost).length < Sim.LOST.filter(l => Sim.open(S, l)).length) c.append(make('p', '\nWatch one of the lost from a distance for a few seconds and you will write down what you see.'));
    }
  };
  NOTES.finds = c => { const f = S.found || {}, n = Sim.KEEPS.filter(k => f[k]).length; c.append(make('p', n + ' of ' + Sim.KEEPS.length + ' found. Nearly every parked car has something in it. What you find goes on the shelf above your bed.')); slots(c, Sim.KEEPS.map(k => { if (f[k]) return slot(k, 1, Sim.ITEMS[k].tip); const e = make('div', null, 'slot'), q = make('div', '?'); q.style.cssText = 'font:54px/64px Georgia,serif;opacity:.4'; e.append(q, make('b', 'Not found yet')); return e; })); };
  function fillPanel() { const c = $('card'); c.replaceChildren(); PANELS[panel.which](c, panel.o || {}); }

  // ---------- What just happened ----------
  function drain() {
    const list = S.events.splice(0), got = {};
    list.forEach(e => {
      play(e.type);
      if (e.type === 'say') say(e.text); else if (e.type === 'got') got[e.item] = (got[e.item] || 0) + e.n;
      else if (e.type === 'talk') dialog(e.lines, e.then); else if (e.type === 'note') open('note', e); else if (PANELS[e.type]) open(e.type, e);
      else if (e.type === 'dawn') { say('Day ' + e.day + (e.ripe ? '. Tomatoes are ready in the garden.' : '.')); save(); }
      else if (e.type === 'watched') say('You write it down: ' + e.text.toLowerCase() + '.');
      else if (e.type === 'noticed' && !S.flags.tip) { S.flags.tip = true; dialog([[null, 'One of the lost', 'It has seen you, and it is coming over. It is slow. Get some distance, then hold C to duck behind a car, a tree or a wall, and it will lose you.'], [null, '', 'If it gets close, press Space to shove it. It will be all right. They always are.']]); }
      else if (e.type === 'lostyou') { if (!S.flags.slipped) say('It stops, and looks around, and forgets what it was doing.'); S.flags.slipped = true; }
      else if (e.type === 'touched') { say(S.flags.touched ? 'Cold hands. Get some distance.' : 'Cold hands on your sleeve, and the warmth goes out of you. Get some distance.'); S.flags.touched = true; }
      else if (e.type === 'down') open('note', { title: 'You wake up at home', text: 'The cold got to you. ' + (S.flags.june ? 'June found you and walked you home, very slowly, holding your sleeve.' : 'You don’t remember walking back, but you did.') + '\n\nYou still have everything you were carrying. Eat something, and go around them next time.' });
    });
    const t = Object.keys(got).map(k => Sim.ITEMS[k].name + (got[k] > 1 ? ' × ' + got[k] : '')); if (t.length) say('+ ' + t.join(', '));
  }

  // ---------- Along the edges of the screen ----------
  let hudKey = '';
  function hud() {
    const p = S.p, g = Sim.goals(S).find(q => !q.done), h = S.clock / Sim.DAY, part = h < 0.2 ? 'Morning' : h < 0.45 ? 'Midday' : h < 0.7 ? 'Afternoon' : h < 0.85 ? 'Evening' : 'Night'; near = Sim.act(S); const hunted = !p.room && S.lost.some(l => l.mode === 'come');
    const q = [g && g.text, g && g.hint, part, S.day, Math.round(p.health), Math.round(p.hunger), Math.round(p.stamina), near && near.label, Sim.has(S, 'flare'), Sim.has(S, 'can'), S.flags.north, p.hidden, p.wild, p.run, p.duck, p.cover, hunted, p.hush > 0].join('|'); if (q === hudKey) return; hudKey = q;
    $('goal').children[0].textContent = g ? g.text : 'The street is yours'; $('goal').children[1].textContent = g ? g.hint : 'Rummage through every car, find every strange plant, and look in on people.'; $('day').textContent = 'Day ' + S.day + ' · ' + part;
    [p.health, p.hunger, p.stamina].forEach((v, i) => { const d = $('stats').children[i + 1]; d.querySelector('u').style.width = v + '%'; d.classList.toggle('low', v < 25); });
    const tag = (key, text) => { const s = make('span'); if (key) s.append(make('kbd', key)); s.append(text); return s; };
    $('prompt').replaceChildren(...(near ? [tag('E', near.label)] : [])); const k = []; [['F', 'Flares ', 'flare'], ['Q', 'Cans ', 'can']].forEach(([a, b, c]) => { if (Sim.has(S, c)) k.push(tag(a, b + Sim.has(S, c))); }); if (p.hidden) k.push(tag('', 'Hidden')); else if (p.wild && !p.run && !p.duck) k.push(tag('', 'Half hidden')); else if (p.duck) k.push(tag('', 'Not hidden: get next to something')); else if (hunted) k.push(tag('C', p.cover ? 'Duck down here' : 'Duck behind something')); if (p.hush > 0) k.push(tag('', 'They hardly notice you')); $('quick').replaceChildren(...k);
  }

  // ---------- Running ----------
  function advance(dt) {
    if (mode !== 'play') return; const d = (...c) => c.some(k => keys[k]) ? 1 : 0;
    Sim.step(S, { x: d('KeyD', 'ArrowRight') - d('KeyA', 'ArrowLeft'), y: d('KeyS', 'ArrowDown') - d('KeyW', 'ArrowUp'), run: d('ShiftLeft', 'ShiftRight'), act: press.KeyE, shove: press.Space, flare: press.KeyF, can: press.KeyQ, duck: keys.KeyC }, dt);
    if (press.Space) S.p.pushAt = clock; press = {}; drain(); saveIn -= dt; if (saveIn <= 0) { saveIn = 5; save(); }
  }
  function frame(now) { const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; if (mode !== 'title') { clock += dt; if (mode === 'play') { advance(dt); sayStep(dt); if (mode === 'play') hud(); } Draw.frame(cv, S, clock); } requestAnimationFrame(frame); }
  function begin(state) { S = state; S.p.pushAt = -9; $('title').hidden = true; try { ac = ac || new AudioContext(); } catch (e) { /* no sound here */ } hudKey = ''; queue = []; resume(); if (!S.flags.intro) open('intro'); }
  $('start').onclick = () => { if (store.get() && !$('start').dataset.sure) { $('start').dataset.sure = 1; $('start').textContent = 'Start over? This replaces your saved game'; return; } begin(Sim.create()); };
  $('cont').onclick = () => { let s; try { s = Sim.load(store.get()); } catch (e) { s = Sim.create(); } begin(s); };
  if (store.get()) $('cont').hidden = false;
  $('bagb').onclick = () => open('bag'); $('noteb').onclick = () => open('notebook'); $('pauseb').onclick = () => open('help'); $('talk').onclick = nextLine; $('panel').onclick = e => { if (e.target === $('panel') && panel.which !== 'intro') close(); };
  const TOGGLE = { KeyB: 'bag', KeyN: 'notebook', KeyP: 'help', Escape: 'help' };
  addEventListener('keydown', e => {
    const k = e.code; if (mode === 'title' || e.ctrlKey || e.metaKey || e.altKey) return; if (mode !== 'panel' && (k.startsWith('Arrow') || k === 'Space')) e.preventDefault();
    if (mode === 'talk') { if (['KeyE', 'Enter', 'Space'].includes(k) && !e.repeat) nextLine(); return; }
    if (mode === 'panel') { if (!e.repeat && (k === 'Escape' || TOGGLE[k] === panel.which || k === 'KeyE' && panel.which === 'note')) { e.preventDefault(); close(); } return; }
    if (TOGGLE[k] && !e.repeat) return open(TOGGLE[k]); keys[k] = true; if (!e.repeat) press[k] = true;
  });
  addEventListener('keyup', e => { keys[e.code] = false; }); addEventListener('blur', () => { keys = {}; if (mode === 'play') open('help'); }); addEventListener('pagehide', save);
  Draw.title($('vista')); requestAnimationFrame(frame);
  // for the checks: look at the state, or push time along without waiting
  window.Game = { get s() { return S; }, get mode() { return mode; }, get panel() { return panel && panel.which; }, begin, open, close, nextLine, drain, hud, draw: t => Draw.frame(cv, S, t == null ? clock : t) };
})();
