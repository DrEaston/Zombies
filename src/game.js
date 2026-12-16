// Keys, screens, sound and saving.
(function () {
  'use strict';
  const { ITEMS, RECIPES, map } = Sim, $ = id => document.getElementById(id), KEY = 'zombies-prototype-save';
  const canvas = $('view'), panel = $('panel'), card = $('card');
  let s = Sim.create(), playing = false, down = {}, press = {}, last = 0, spare = 0, muted = false, audio = null, bagSeen = '', onClose = null, areaTimer = 0, calmSeen = false;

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
    [['Getting around', [['[W] [A] [S] [D]', 'Walk (arrow keys work too)'], ['[E]', 'Pick, read, open or cook whatever is circled. Hold it to search']]],
      ['Staying alive', [['Click food in your bag', 'Eat it when Hunger runs low'], ['Any stove or fire', 'Cook better meals, and save']]],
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
  function start(state) { $('tip').hidden = true; goalSeen = ''; s = state; bagSeen = ''; calmSeen = false; resume(); }
  const fresh = () => start(Sim.create({ seed: Date.now() % 100000 + 1 }));
  function fromSave() { let c; try { c = Sim.load(store.get()); } catch (e) { toast('That save could not be read, so this is a new game.'); return fresh(); } start(c); }

  function title() {
    show(c => {
      c.append(el('h1', 'Zombie Game'), el('p', 'Day 41. The street is quiet and your cupboards are nearly bare. Stay fed, keep clear of the infected, and find out what happened.\n\nThey are still people. You can shove them, hide, or lead them off, but you cannot kill them.'));
      if (store.get()) button(c, 'Continue', fromSave);
      button(c, 'New game', briefing);
    });
  }
  function briefing() {
    s = Sim.create({ seed: Date.now() % 100000 + 1 });
    show(c => {
      c.append(el('h2', 'Your goals'), goalList(el('div', null, 'goals')),
        el('p', 'This list stays at the top right, with a hint for the next one. Do them in any order, or just wander.'));
      button(c, 'Start', () => start(s));
      c.append(el('h2', 'Controls')); keys(c);
    }, () => start(s));
  }
  function pause() {
    show(c => { c.append(el('h2', 'Paused'), goalList(el('div', null, 'goals'), true)); keys(c); button(c, 'Back to the game', resume); if (store.get()) button(c, 'Load last rest', fromSave); button(c, 'Start over', fresh); }, resume);
  }
  function journal() {
    show(c => {
      c.append(el('h2', 'Goals'), goalList(el('div', null, 'goals'), true), el('h2', 'Notes'));
      if (!s.journal.length) c.append(el('p', 'Nothing yet. Notes you read are kept here.'));
      s.journal.forEach(id => { const n = map.things[id]; c.append(el('b', n.title), el('p', n.text)); });
      button(c, 'Close', resume);
    }, resume);
  }
  function kitchen(msg) {
    show(c => {
      c.append(el('h2', 'Cook and rest'), el('p', msg || 'Progress saved here. If you go down, you come back to this fire.'));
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
      if (store.get()) button(c, 'Back to the last fire', fromSave);
      button(c, 'Start over', fresh);
    });
  }
  function discovery() {
    store.set(Sim.save(s));
    show(c => {
      c.append(el('h1', 'Line 12 is alive'),
        el('p', 'Under the lamps, three seedlings with teal flowers. Beside them, a page in careful handwriting:\n\n“It calms them, but it does not last. Someone has to finish this. Not a weapon. A way back.”\n\nThe people outside are not gone. And somebody was close to bringing them home.'),
        el('p', 'End of this prototype. Time: ' + Math.floor(s.time / 60) + ' min ' + Math.floor(s.time % 60) + ' s. Places found: ' + Object.keys(s.seen).length + ' of ' + map.areas.length +
          '. Notes read: ' + s.journal.length + '. Meals cooked: ' + s.stats.cooked + '. Times hit: ' + s.stats.hits + '.'));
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
    spotted() { beep(110, 75, 0.5, 'sawtooth', 0.05); tip('seen', 'It has seen you! [Space] shoves it back. [Shift] runs.'); },
    shove() { beep(240, 120, 0.1, 'triangle', 0.08); },
    can() { beep(1400, 700, 0.35, 'square', 0.04); },
    calm() { if (!calmSeen) { calmSeen = true; toast('They have stopped. They are looking at the flowers.'); } },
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

  const ASK = { note: () => '[E] Read', stove: () => '[E] Cook and save', gate: t => Sim.has(s, t.needs) ? '[E] Use the ' + ITEMS[t.needs].name.toLowerCase() : '[E] Try the door', bench: () => '[E] Look closer',
    plant: t => '[E] Pick ' + ITEMS[t.item].name.toLowerCase(), box: t => 'Hold [E] Search the ' + t.look };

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
    if (p.tired) tip('tired', 'Out of breath. Walk for a moment to get your stamina back.');
  }
  function showGoals() {
    const now = JSON.stringify(Sim.goals(s));
    if (now === goalSeen) return;
    const before = goalSeen ? JSON.parse(goalSeen) : []; goalSeen = now;
    if (playing) JSON.parse(now).forEach((g, i) => { if (g.done && before[i] && !before[i].done) { toast('✓ ' + g.text); beep(600, 900, 0.25); } });
    const box = $('goals'); box.replaceChildren(el('b', 'Goals')); goalList(box, true);
  }
  function hud() {
    const p = s.p;
    ['health', 'hunger', 'stamina'].forEach(k => { $(k).style.width = p[k] + '%'; $(k).parentNode.classList.toggle('low', p[k] < 25 && k !== 'stamina'); });
    $('state').textContent = p.hidden ? 'Hidden' : p.sneaking ? 'Sneaking' : p.tired ? 'Out of breath' : p.hunger <= 0 ? 'Starving' : p.full > 0 ? 'Well fed' : '';
    const t = s.target != null && map.things[s.target];
    const ask = t ? ASK[t.kind](t) : '';
    if (ask !== askSeen) keyed($('prompt'), askSeen = ask);
    showGoals();
    const now = JSON.stringify(s.bag);
    if (now === bagSeen) return;
    bagSeen = now;
    $('bag').replaceChildren(...Object.keys(ITEMS).filter(k => Sim.has(s, k)).map(k => {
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

  const held = (...k) => k.some(c => down[c]);
  function loop(now) {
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
