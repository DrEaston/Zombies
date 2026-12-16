// Placeholder art, all drawn in code.
(function (root) {
  'use strict';
  const { map, centre, usable, TUNE } = root.Sim, { W, H, T, hash } = map, S = 40;
  const C = {
    [T.GRASS]: '#536b43', [T.ROAD]: '#5a5c5b', [T.PATH]: '#8d7c58', [T.DIRT]: '#75603f', [T.WATER]: '#2f6270', [T.BRIDGE]: '#8b6740',
    [T.FLOOR]: '#97805e', [T.LAB]: '#b5beb9', [T.TALL]: '#5d7a3d', [T.WALL]: '#3c3733', [T.FENCE]: '#75603f', [T.TREE]: '#46603b',
    [T.RUBBLE]: '#575450', [T.HEDGE]: '#33522f'
  };
  let g, base;
  const dot = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const line = (c, x1, y1, x2, y2, w, f) => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  const ring = (x, y, r, w, f, to) => { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, -1.57, to == null ? 4.72 : to); g.stroke(); };

  function drawBase() { // the ground never changes, so it is painted once
    base = document.createElement('canvas'); base.width = W * S; base.height = H * S;
    const c = base.getContext('2d');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const t = map.get(x, y), px = x * S, py = y * S, h = hash(x, y), h2 = hash(y + 200, x);
      c.fillStyle = C[t]; c.fillRect(px, py, S, S);
      c.fillStyle = h > 0.5 ? '#ffffff05' : '#00000007'; c.fillRect(px, py, S, S);
      if (t === T.GRASS && h < 0.35) {
        const a = px + h2 * 30 + 5, b = py + h * 70 + 8;
        line(c, a, b, a - 3, b - 7, 2, '#6d8651'); line(c, a, b, a + 4, b - 6, 2, '#6d8651');
      }
      if (t === T.ROAD && h < 0.16) {
        line(c, px + 6, py + h2 * 36, px + 20, py + 20, 2, '#444746'); line(c, px + 20, py + 20, px + 33, py + 12 + h2 * 20, 2, '#6c8552');
      }
      if (t === T.WATER && h < 0.4) line(c, px + 8, py + 10 + h2 * 20, px + 22, py + 10 + h2 * 20, 2, '#5b919b');
      if (t === T.BRIDGE) for (let i = 0; i < 4; i++) line(c, px + i * 10 + 1, py, px + i * 10 + 1, py + S, 2, '#664a2d');
      if (t === T.FLOOR) { line(c, px, py + 13, px + S, py + 13, 1, '#7f6a4c'); line(c, px, py + 27, px + S, py + 27, 1, '#7f6a4c'); }
      if (t === T.LAB) {
        c.strokeStyle = '#9ea8a3'; c.lineWidth = 1; c.strokeRect(px, py, S, S);
        if (h < 0.07) { dot(c, px + 20, py + 20, 9, '#72906a'); dot(c, px + 28, py + 25, 6, '#82a076'); }
      }
      if (t === T.RUBBLE) for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#858078' : '#6c6861'; c.fillRect(px + (i * 11) % 28, py + (i * 17 + h * 9) % 26, 14, 11); }
      if (t === T.WALL) { c.fillStyle = '#5b534b'; c.fillRect(px, py, S, 9); }
      if (t === T.FENCE) {
        line(c, px, py + 14, px + S, py + 14, 3, '#a58a60'); line(c, px, py + 26, px + S, py + 26, 3, '#a58a60'); line(c, px + 20, py + 6, px + 20, py + 34, 5, '#b99b6c');
      }
      if (t === T.HEDGE) { dot(c, px + 12, py + 14, 13, '#41673b'); dot(c, px + 28, py + 24, 14, '#4a7342'); }
    }
    // Playground swings and sandpit, then parking lines.
    const x = 11 * S, y = 8 * S, red = '#a5563c';
    line(c, x, y, x, y + 60, 6, red); line(c, x + 90, y, x + 90, y + 60, 6, red); line(c, x, y, x + 90, y, 6, red);
    line(c, x + 30, y, x + 30, y + 40, 2, '#ddd'); line(c, x + 60, y, x + 60, y + 30, 2, '#ddd');
    dot(c, 16 * S, 13 * S, 46, '#b79b64');
    for (let i = 0; i < 6; i++) line(c, (36 + i * 2.6) * S, 63 * S, (36 + i * 2.6) * S, 65 * S, 3, '#a9aaa0');
  }

  const FRUIT = { tomato: '#d94f36', apple: '#cf3f3a', frostberry: '#a9cdf0', sunleaf: '#f3c53d', mushroom: '#d8b48c' };
  const BOX = { tent: '#b4703a', crate: '#a17b48', shelf: '#6f6a62', cupboard: '#8a5f3c' };
  function thing(s, t, now) {
    const [cx, cy] = centre(t), x = cx * S, y = cy * S, done = s.done[t.id];
    if (t.kind === 'plant') {
      const big = t.item === 'apple' || t.item === 'frostberry';
      if (t.item !== 'mushroom') { dot(g, x, y, big ? 17 : 11, '#3f6a36'); dot(g, x - 6, y - 6, big ? 10 : 7, '#568447'); }
      if (t.item === 'tomato' && t.x > 60) for (let i = 0; i < 4; i++) dot(g, x + Math.cos(i * 1.6) * 13, y + Math.sin(i * 1.6) * 13, 3.5 + Math.sin(now / 500 + i), '#62e0d0');
      if (usable(s, t)) [[-7, 3], [6, -4], [4, 8]].forEach(([a, b]) => dot(g, x + a, y + b, t.item === 'mushroom' ? 6 : 4.5, FRUIT[t.item]));
    } else if (t.kind === 'box') {
      const car = t.look === 'car', w = car ? 72 : t.look === 'tent' ? 40 : 32, h = car ? 34 : 28;
      g.fillStyle = '#0004'; g.fillRect(x - w / 2 + 3, y - h / 2 + 4, w, h);
      g.fillStyle = car ? ['#8a4f43', '#4f6f86', '#8b8560'][t.id % 3] : BOX[t.look]; g.fillRect(x - w / 2, y - h / 2, w, h);
      if (car) { g.fillStyle = '#26353a'; g.fillRect(x - 16, y - 13, 13, 26); g.fillRect(x + 11, y - 13, 11, 26); }
      else if (t.look === 'tent') line(g, x, y - 14, x, y + 14, 3, '#7d4a24');
      else { g.strokeStyle = '#00000055'; g.lineWidth = 2; g.strokeRect(x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6); }
      if (done) { g.fillStyle = '#1c1915aa'; g.fillRect(x - 10, y - 7, 20, 14); }
    } else if (t.kind === 'stove') {
      if (t.look === 'fire') for (let i = 0; i < 7; i++) dot(g, x + Math.cos(i * 0.9) * 15, y + Math.sin(i * 0.9) * 15, 5, '#77736c');
      else { g.fillStyle = '#d6d2c4'; g.fillRect(x - 17, y - 16, 34, 32); dot(g, x, y, 11, '#4b4a46'); }
      const f = 7 + Math.sin(now / 90) * 2; dot(g, x, y, f, '#f08a2c'); dot(g, x, y + 2, f * 0.5, '#ffe08a');
    } else if (t.kind === 'note') {
      g.save(); g.translate(x, y); g.rotate(0.2); g.fillStyle = done ? '#c9c0a4' : '#fff6d8'; g.fillRect(-8, -10, 16, 20);
      for (let i = 0; i < 3; i++) line(g, -4, -5 + i * 5, 4, -5 + i * 5, 1, '#6b6450');
      g.restore();
    } else if (t.kind === 'gate' && !done) {
      t.tiles.forEach(([a, b]) => {
        const X = a * S, Y = b * S;
        if (t.needs === 'crowbar') { g.fillStyle = '#4b3a29'; g.fillRect(X, Y, S, S); line(g, X + 3, Y + 6, X + 37, Y + 32, 8, '#a27a48'); line(g, X + 3, Y + 32, X + 37, Y + 8, 8, '#b78c55'); }
        else { g.fillStyle = '#5d6c70'; g.fillRect(X, Y, S, S); dot(g, X + 10, Y + 20, 4, t.needs === 'battery' ? '#a33d33' : '#65e08a'); }
      });
    } else if (t.kind === 'bench') {
      g.fillStyle = '#e5ebe6'; g.fillRect(x - 38, y - 16, 76, 32);
      dot(g, x, y, 30 + Math.sin(now / 600) * 4, '#62e0d02b');
      for (let i = -1; i < 2; i++) { dot(g, x + i * 22, y, 8, '#c9f2ec'); dot(g, x + i * 22, y, 4, '#3f8a55'); dot(g, x + i * 22 + 2, y - 3, 2.5, '#62e0d0'); }
    }
  }

  function body(x, y, a, coat, skin, swing) {
    g.save(); g.translate(x, y); dot(g, 2, 4, 13, '#0004'); g.rotate(a);
    line(g, 2, -10, 10 + swing, -10, 6, skin); line(g, 2, 10, 10 - swing, 10, 6, skin);
    g.fillStyle = coat; g.beginPath(); g.ellipse(0, 0, 9, 13, 0, 0, 7); g.fill(); dot(g, 1, 0, 7.5, skin); g.restore();
  }
  function mark(text, x, y, f) { g.fillStyle = f; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText(text, x, y - 18); g.textAlign = 'left'; }

  function roof(b) {
    // Stops short of the walls so doorways stay visible.
    const X = (b.x + 0.8) * S, Y = (b.y + 0.8) * S, w = (b.w - 1.6) * S, h = (b.h - 1.6) * S;
    if (b.color === 'glass') {
      g.fillStyle = '#a9dcd055'; g.fillRect(X, Y, w, h);
      for (let i = 0; i <= w; i += 48) line(g, X + i, Y, X + i, Y + h, 2, '#e3f5ee99');
      return;
    }
    g.fillStyle = b.color; g.fillRect(X, Y, w, h); g.fillStyle = '#00000022'; g.fillRect(X, Y + h / 2, w, h / 2);
    for (let i = 16; i < h; i += 16) line(g, X, Y + i, X + w, Y + i, 2, '#00000022');
    for (let i = 0; i < 4; i++) dot(g, X + 24 + (w - 48) * hash(b.x + i, b.y), Y + 24 + (h - 48) * hash(b.y, b.x + i), 14 + i * 3, '#5f7f4866');
    g.fillStyle = '#f6eedacc'; g.font = '600 20px Georgia, serif'; g.textAlign = 'center'; g.fillText(b.name, X + w / 2, Y + h / 2 + 6); g.textAlign = 'left';
  }

  function frame(canvas, s, now) {
    if (!base) drawBase();
    const r = root.devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * r) || canvas.height !== Math.round(h * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); }
    g = canvas.getContext('2d');
    const z = Math.max(1, Math.min(1.8, w / 1150)), vw = w / z, vh = h / z, p = s.p;
    const cam = (at, v, m) => Math.max(0, Math.min(m - v, at - v / 2));
    const cx = cam(p.x * S, vw, W * S), cy = cam(p.y * S, vh, H * S);
    g.setTransform(r * z, 0, 0, r * z, 0, 0); g.drawImage(base, cx, cy, vw, vh, 0, 0, vw, vh);
    g.translate(-cx, -cy);
    const on = (x, y, m) => x * S > cx - m && x * S < cx + vw + m && y * S > cy - m && y * S < cy + vh + m;

    map.things.forEach(t => { if (on(t.x, t.y, 80)) thing(s, t, now); });
    const t = s.target != null && map.things[s.target];
    if (t) {
      const [a, b] = centre(t); ring(a * S, b * S, 25, 2.5, '#ffe2a0');
      if (s.search) ring(a * S, b * S, 25, 5, '#fff', -1.57 + 6.28 * s.search.t / TUNE.search);
    }

    s.z.forEach(o => {
      if (!on(o.x, o.y, 40)) return;
      const x = o.x * S, y = o.y * S, sway = Math.sin(now / 260 + o.id) * 3;
      body(x, y, Math.atan2(o.dy, o.dx) + sway * 0.04, ['#6b5f6f', '#59666b', '#7b674f'][o.id % 3], '#9fb08f', sway);
      if (o.stun > 0) mark('∗ ∗', x, y, '#fff'); else if (o.mode === 'chase') mark('!', x, y, '#ffb04a'); else if (o.mode === 'look') mark('?', x, y, '#ffe9b0');
    });

    const gait = p.moving > 0.2 ? Math.sin(now / (p.running ? 60 : 110)) * 5 : 0, a = Math.atan2(p.fy, p.fx);
    g.globalAlpha = p.hidden ? 0.6 : 1;
    body(p.x * S, p.y * S, a, p.hurt > 0 ? '#d4533f' : '#d08a3a', '#e6bf98', p.shove > 0 ? 11 : gait);
    dot(g, p.x * S - Math.cos(a) * 10, p.y * S - Math.sin(a) * 10, 7, '#3d5a6c');
    g.globalAlpha = 1;
    if (s.noise && s.noise.can) { dot(g, s.noise.x * S, s.noise.y * S, 5, '#dfe3e0'); ring(s.noise.x * S, s.noise.y * S, 10 + (now / 8) % 60, 2, '#fff8'); }

    // Things taller than you: grass, treetops, roofs.
    const x0 = Math.floor(cx / S) - 1, y0 = Math.floor(cy / S) - 1;
    for (let y = y0; y < y0 + vh / S + 3; y++) for (let x = x0; x < x0 + vw / S + 3; x++) {
      const k = map.get(x, y), q = hash(x, y);
      if (k === T.TALL) for (let i = 0; i < 5; i++) {
        const a1 = x * S + i * 9, b1 = y * S + 34 - (i * 13 * q) % 12;
        line(g, a1, b1, a1 + 2 + Math.sin(now / 900 + x + i) * 3, b1 - 20, 3, i % 2 ? '#86a352' : '#728f48');
      }
      if (k === T.TREE) {
        g.globalAlpha = Math.hypot(x + 0.5 - p.x, y + 0.5 - p.y) < 1.6 ? 0.55 : 1;
        dot(g, x * S + 20, y * S + 20, 25, '#2f4b2d'); dot(g, x * S + 12 + q * 8, y * S + 12, 15, '#3f6138'); dot(g, x * S + 28, y * S + 17 + q * 5, 10, '#517544');
        g.globalAlpha = 1;
      }
    }
    map.things.forEach(t => { if (t.hides && !s.done[t.id]) { const h = t.hides; g.fillStyle = '#1d2422'; g.fillRect(h.x * S, h.y * S, h.w * S, h.h * S); } }); // not seen until opened
    map.buildings.forEach(b => { if (!(p.x > b.x && p.y > b.y && p.x < b.x + b.w && p.y < b.y + b.h)) roof(b); });

    g.setTransform(r, 0, 0, r, 0, 0);
    const v = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.4, w / 2, h / 2, Math.max(w, h) * 0.75);
    v.addColorStop(0, '#0000'); v.addColorStop(1, p.hurt > 0 ? '#7a140caa' : '#0a14128c'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  }
  root.Draw = { frame };
})(globalThis);
