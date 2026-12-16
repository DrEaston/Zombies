// All the art, drawn in code. The ground is painted once in square chunks; things that move or change are drawn each frame.
(function (root) {
  'use strict';
  const { map, centre, usable, colony, TUNE } = root.Sim, { W, H, T, hash } = map, S = 40, CH = 10, TAU = Math.PI * 2;
  const THEN = new Map(); // painted chunks and sprites, by name
  let g, scale = 0;

  // Small drawing helpers
  const dot = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const oval = (c, x, y, a, b, f, rot) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, rot || 0, 0, TAU); c.fill(); };
  const box = (c, x, y, w, h, f, r) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r || 0); c.fill(); };
  const line = (c, x1, y1, x2, y2, w, f) => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  const ring = (c, x, y, r, w, f, to) => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, -TAU / 4, to == null ? TAU * 0.75 : to); c.stroke(); };
  const mix = (a, b, t) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',') + ')';
  function noise(x, y) { // smooth 0..1 patches
    const i = Math.floor(x), j = Math.floor(y), f = x - i, k = y - j, u = f * f * (3 - 2 * f), v = k * k * (3 - 2 * k);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const GROUND = {
    [T.GRASS]: [[66, 92, 52], [128, 142, 72]], [T.TREE]: [[60, 84, 48], [108, 124, 62]], [T.TALL]: [[82, 104, 50], [116, 132, 60]],
    [T.ROAD]: [[82, 84, 88], [108, 106, 102]], [T.PATH]: [[146, 122, 82], [172, 148, 104]], [T.DIRT]: [[104, 78, 50], [132, 100, 64]],
    [T.WATER]: [[34, 88, 104], [52, 118, 128]], [T.FENCE]: [[66, 92, 52], [128, 142, 72]], [T.PAVE]: [[124, 120, 112], [152, 147, 136]], [T.HEDGE]: [[60, 84, 48], [84, 104, 54]], [T.RUBBLE]: [[72, 74, 76], [98, 94, 88]]
  };
  const green = t => t === T.GRASS || t === T.TREE || t === T.TALL || t === T.HEDGE;
  const FLOWERS = ['#f2e3a0', '#e8a0a8', '#c9b6ec', '#f0f0e4'];

  function ground(c, x, y, t) {
    const X = x * S, Y = y * S, h = hash(x, y), q = hash(y + 200, x);
    if (t === T.BRIDGE) {
      box(c, X, Y, S, S, '#2a5c69');
      for (let i = 0; i < 4; i++) { box(c, X + i * 10, Y, 9, S, mix([134, 98, 60], [168, 128, 82], hash(x * 4 + i, y))); dot(c, X + i * 10 + 4.5, Y + 5, 1.2, '#4d3721'); dot(c, X + i * 10 + 4.5, Y + 35, 1.2, '#4d3721'); }
      return;
    }
    const G = GROUND[t]; if (!G) return;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { // quarter tiles, so patches are soft
      const u = x + i / 4, v = y + j / 4;
      c.fillStyle = mix(G[0], G[1], noise(u / 4, v / 4) * 0.75 + noise(u * 1.7, v * 1.7) * 0.25); c.fillRect(X + i * 10, Y + j * 10, 10.5, 10.5);
    }
    if (t === T.GRASS || t === T.TREE) {
      for (let i = 0; i < 3; i++) {
        const a = X + hash(x * 7 + i, y) * 38, b = Y + 6 + hash(x, y * 7 + i) * 33, col = i % 2 ? '#8ea45a' : '#4c6d3c';
        if (hash(x + i, y * 3) < 0.6) { line(c, a, b, a - 3, b - 6, 1.6, col); line(c, a, b, a + 1, b - 8, 1.6, col); line(c, a, b, a + 4, b - 5, 1.6, col); }
      }
      if (h < 0.11 && t === T.GRASS) for (let i = 0; i < 4; i++) { const a = X + 6 + hash(x + i, y + 9) * 28, b = Y + 6 + hash(x + 9, y + i) * 28; dot(c, a, b, 2.8, FLOWERS[(x * 3 + y) % 4]); dot(c, a, b, 1.1, '#d69a35'); }
      if (h > 0.97) { oval(c, X + 20, Y + 23, 8, 6, '#0003'); oval(c, X + 19, Y + 20, 8, 6, '#9a9a90'); oval(c, X + 17, Y + 18, 4, 2.5, '#b9b8ac'); }
    } else if (t === T.ROAD) {
      for (let i = 0; i < 5; i++) dot(c, X + hash(x * 5 + i, y) * 40, Y + hash(x, y * 5 + i) * 40, 1, i % 2 ? '#ffffff22' : '#00000033');
      if ((y === 36 && x % 4 < 2 && x < 55) || (y === 36 && x % 4 < 2 && x > 63)) box(c, X, Y + 17, S + 1, 5, q < 0.25 ? '#d9cc9455' : '#d9cc94aa');
      if ((x === 30 || x === 82) && y % 4 < 2 && y !== 36 && map.get(x - 1, y) === T.ROAD) box(c, X + 17, Y, 5, S + 1, q < 0.25 ? '#d9cc9455' : '#d9cc94aa');
      if (h < 0.13) { // cracks with weeds in them
        line(c, X + 4, Y + q * 36, X + 18, Y + 20, 1.6, '#3a3c3e'); line(c, X + 18, Y + 20, X + 26, Y + 32 * q, 1.6, '#3a3c3e'); line(c, X + 26, Y + 32 * q, X + 38, Y + 14 + q * 20, 1.6, '#3a3c3e');
        for (let i = 0; i < 3; i++) line(c, X + 17 + i * 3, Y + 21, X + 14 + i * 5, Y + 12, 1.8, '#7f9a50');
      }
    } else if (t === T.PATH) { for (let i = 0; i < 4; i++) oval(c, X + hash(x * 5 + i, y) * 38, Y + hash(x, y * 5 + i) * 38, 2.6, 1.9, i % 2 ? '#c9b082' : '#7d6641'); }
    else if (t === T.DIRT) for (let i = 0; i < 4; i++) line(c, X, Y + 6 + i * 10, X + S, Y + 6 + i * 10 + (q - 0.5) * 3, 2, '#00000016');
    else if (t === T.PAVE) { // slabs, with grass in the joints
      const o = y % 2 ? 20 : 0; line(c, X, Y + 1, X + S, Y + 1, 2, '#0000002e'); line(c, X + o + 1, Y, X + o + 1, Y + S, 2, '#0000002e'); line(c, X, Y + 3, X + S, Y + 3, 1, '#ffffff1c'); if (h < 0.3) box(c, X + 2, Y + 3, S - 3, S - 4, h < 0.15 ? '#00000012' : '#ffffff12');
      if (q < 0.3) for (let i = 0; i < 5; i++) { const a = X + o + 1 + (hash(i, x) - 0.5) * 8, b = Y + hash(y, i) * 38; line(c, a, b + 4, a + (i % 3 - 1) * 3, b - 4, 1.8, i % 2 ? '#7f9a50' : '#5d7a40'); }
    }
    else if (t === T.RUBBLE) for (let i = 0; i < 6; i++) { const a = X + hash(x * 9 + i, y) * 26, b = Y + hash(x, y * 9 + i) * 28; box(c, a + 2, b + 3, 14, 10, '#0004', 2); box(c, a, b, 14, 10, i % 2 ? '#a09a8e' : '#837e76', 2); }
  }

  function edges(c, x, y, t, mud) { // ragged grass over roads and paths, muddy banks along the creek
    if (green(t) || !GROUND[t] || t === T.FENCE || (mud && t !== T.WATER)) return;
    const X = x * S, Y = y * S;
    [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([a, b]) => {
      const n = map.get(x + a, y + b);
      if (!green(n)) return;
      for (let i = 0; i < 8; i++) {
        const r = hash(x * 11 + i + a, y * 13 + b), along = i * 5 + 2;
        const px = a ? X + (a > 0 ? S : 0) : X + along, py = b ? Y + (b > 0 ? S : 0) : Y + along;
        dot(c, px, py, (mud ? 12 : 6) * (0.7 + r * 0.6), mud ? '#6d5b3c' : mix(GROUND[T.GRASS][0], GROUND[T.GRASS][1], noise(x / 4, y / 4) * 0.75 + r * 0.2));
      }
    });
  }

  function indoors(c, x, y, t) {
    const X = x * S, Y = y * S, h = hash(x, y);
    if (t === T.FLOOR) for (let i = 0; i < 4; i++) { // boards
      box(c, X, Y + i * 10, S + 0.5, 10.5, mix([138, 104, 68], [172, 136, 94], hash(Math.floor((x + i) / 3), y * 4 + i)));
      line(c, X, Y + i * 10, X + S, Y + i * 10, 1, '#5d432a77'); if ((x + i) % 3 === 0) line(c, X, Y + i * 10, X, Y + i * 10 + 10, 1, '#5d432a99');
    } else if (t === T.LAB) {
      box(c, X, Y, S + 0.5, S + 0.5, mix([168, 180, 176], [202, 210, 204], noise(x / 2, y / 2)));
      c.strokeStyle = '#8c999499'; c.lineWidth = 1; c.strokeRect(X + 0.5, Y + 0.5, S, S);
      if (h < 0.1) for (let i = 0; i < 7; i++) oval(c, X + 8 + hash(x + i, y) * 26, Y + 8 + hash(x, y + i) * 26, 6, 3.5, i % 2 ? '#5f8a56' : '#7da868', i);
    } else if (t === T.WALL) {
      box(c, X, Y, S + 0.5, S + 0.5, '#4d4640'); return;
    } else return;
    if (map.get(x, y - 1) === T.WALL) { const f = c.createLinearGradient(0, Y, 0, Y + 16); f.addColorStop(0, '#0006'); f.addColorStop(1, '#0000'); c.fillStyle = f; c.fillRect(X, Y, S + 0.5, 16); }
  }

  // ---- Everything below stands up from the ground. (x, y) is always where it touches the ground.
  const WALL_H = 62, BACK_H = 54, MID_H = 26, LOW_H = 12;
  function cached(name, w, h, paint) {
    let cv = THEN.get(name);
    if (!cv) { cv = document.createElement('canvas'); cv.width = Math.ceil(w * scale); cv.height = Math.ceil(h * scale); const c = cv.getContext('2d'); c.scale(scale, scale); paint(c); THEN.set(name, cv); }
    return cv;
  }
  const put = (cv, x, y, w, h) => g.drawImage(cv, x, y, w, h);
  const poly = (c, f, ...p) => { c.fillStyle = f; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
  const slab = (c, x, y, w, h, top, front, tall, r) => { box(c, x, y - tall, w, h + tall, front, r); box(c, x, y - tall, w, h, top, r); }; // a block: footprint x,y,w,h raised by tall
  const foot = (x, y, a) => oval(g, x, y, a, a * 0.42, '#0b102038');

  function playground(c) { oval(c, 16 * S + 4, 13 * S + 4, 62, 44, '#0003'); oval(c, 16 * S, 13 * S, 62, 44, '#8a6a44'); oval(c, 16 * S, 13 * S - 2, 54, 37, '#d9bf86'); for (let i = 0; i < 14; i++) dot(c, 16 * S + (hash(i, 2) - 0.5) * 80, 13 * S + (hash(2, i) - 0.5) * 50, 1.5, '#b89a62'); }

  const chunks = new Map();
  function chunk(ix, iy) {
    const name = ix + ',' + iy; let cv = chunks.get(name);
    if (cv) { chunks.delete(name); chunks.set(name, cv); return cv; }
    cv = document.createElement('canvas'); cv.width = cv.height = Math.round(CH * S * scale);
    const c = cv.getContext('2d'), x0 = ix * CH, y0 = iy * CH;
    c.scale(scale, scale); c.translate(-x0 * S, -y0 * S);
    const each = f => { for (let y = y0 - 2; y < y0 + CH + 2; y++) for (let x = x0 - 2; x < x0 + CH + 2; x++) f(x, y, map.get(x, y)); };
    each((x, y, t) => ground(c, x, y, t)); each((x, y, t) => edges(c, x, y, t, true)); each((x, y, t) => edges(c, x, y, t));
    each((x, y, t) => { // the creek sits below its banks
      if (t === T.WATER && map.get(x, y - 1) !== T.WATER && map.get(x, y - 1) !== T.BRIDGE) { box(c, x * S, y * S, S + 1, 12, '#4d3d27'); box(c, x * S, y * S + 12, S + 1, 8, '#12333c66'); }
      if (t === T.WATER && map.get(x, y - 1) === T.BRIDGE) box(c, x * S, y * S, S + 1, 16, '#0a1c2299');
    });
    playground(c);
    for (let i = 0; i < 6; i++) box(c, (36 + i * 2.6) * S, 63 * S, 4, 2 * S, '#e0dccb88');
    each((x, y, t) => { if (t === T.HEDGE || t === T.FENCE) oval(c, x * S + 20, y * S + 36, 24, 8, '#00000026'); indoors(c, x, y, t); });
    box(c, 12.1 * S, 26.6 * S, 4 * S, 2.8 * S, '#8c4a3f', 4); box(c, 12.3 * S, 26.8 * S, 3.6 * S, 2.4 * S, '#b06a52', 3); box(c, 12.6 * S, 27.1 * S, 3 * S, 1.8 * S, '#c98d66', 3); // your rug
    chunks.set(name, cv);
    if (chunks.size > 60) chunks.delete(chunks.keys().next().value);
    return cv;
  }

  // ---- Trees, hedges, grass
  const LEAF = [['#26452a', '#3a6636', '#578a46', '#86b05c'], ['#34491f', '#547031', '#7c9645', '#b0c263'], ['#59361c', '#945c29', '#c68838', '#e8b65a'], ['#1f4038', '#2f5e4e', '#4b8467', '#7db08c']];
  function tree(v) {
    return cached('tree' + v, 116, 140, c => {
      const kind = [0, 0, 1, 3, 0, 2, 1, 3][v], L = LEAF[kind]; c.translate(58, 126);
      poly(c, '#4a3322', -7, 4, -5, -44, 5, -44, 8, 4); poly(c, '#6f4f34', -6, 3, -4, -44, 0, -44, 0, 3); line(c, -5, 2, -12, 6, 4, '#4a3322'); line(c, 5, 2, 12, 5, 4, '#4a3322');
      if (kind === 3) { // pine
        for (let k = 0; k < 4; k++) { const w = 40 - k * 8, y = -24 - k * 23; poly(c, L[0], -w, y + 4, 0, y - 42, w, y + 4); for (let i = -2; i < 3; i++) oval(c, i * w / 2.6, y + 2, w / 4, 7, L[0]); poly(c, L[1], -w * 0.82, y - 2, -2, y - 40, w * 0.4, y - 2); poly(c, L[2], -w * 0.6, y - 7, -4, y - 36, -w * 0.02, y - 8); }
        return;
      }
      const blob = [[-26, -52, 22], [26, -50, 22], [0, -44, 22], [-18, -76, 23], [20, -76, 22], [0, -92, 24], [0, -66, 27]];
      blob.forEach(([x, y, r], i) => dot(c, x + hash(v, i) * 5, y + 5, r + 2, L[0]));
      blob.forEach(([x, y, r], i) => { const X = x + hash(v, i) * 5; dot(c, X - 1, y, r, L[1]); dot(c, X - 5, y - 6, r * 0.72, L[2]); });
      for (let i = 0; i < 46; i++) { const b = blob[i % 7], a = hash(i, v) * TAU, d = Math.sqrt(hash(v, i * 3)) * b[2]; const X = b[0] + Math.cos(a) * d, Y = b[1] + Math.sin(a) * d; oval(c, X - 3, Y - 4, 4.5, 3, Y < b[1] && X < b[0] + 8 ? L[3] : Y > b[1] + 6 ? L[0] : L[2], a); }
    });
  }
  function hedge(x, y) { put(cached('hedge' + (x * 3 + y) % 4, 52, 78, c => { const v = (x * 3 + y) % 4; box(c, 5, 22, 42, 52, '#28451f', 10); for (let i = 0; i < 60; i++) { const X = 7 + hash(i, v) * 38, Y = 18 + hash(v, i) * 52; oval(c, X, Y, 6, 4.5, Y < 36 ? (i % 3 ? '#6d9a4c' : '#8ab45e') : i % 2 ? '#2f5226' : '#40692f', i); } }), x * S - 6, y * S - 34, 52, 78); }
  function fence(x, y) {
    const X = x * S, Y = y * S + 26, F = (a, b) => map.get(x + a, y + b) === T.FENCE;
    const picket = (a, b) => { box(g, a + 2, b - 28, 7, 30, '#8b7148', 1); box(g, a, b - 29, 7, 30, '#c9ad7d', 1); poly(g, '#dcc498', a, b - 28, a + 3.5, b - 34, a + 7, b - 28); };
    if (F(-1, 0) || F(1, 0)) { box(g, X, Y - 22, S, 4, '#a38758'); box(g, X, Y - 10, S, 4, '#a38758'); for (let i = 0; i < 3; i++) picket(X + 4 + i * 13, Y + (hash(x, i + y) - 0.5) * 2); }
    else if (F(0, -1) || F(0, 1)) { picket(X + 16, Y - 14); picket(X + 16, Y + 2); box(g, X + 18, Y - 36, 4, 30, '#a38758'); }
  }
  function tall(x, y, now, p) {
    const v = (x * 5 + y * 3) % 5, cv = cached('tall' + v, 64, 66, c => { for (let i = 0; i < 26; i++) { const X = 12 + hash(i, v) * 40, Y = 40 + (i / 26) * 24, L = 20 + hash(v, i) * 17, b = (hash(i, i + v) - 0.5) * 12; c.strokeStyle = ['#56793a', '#7a9a4a', '#a3b862', '#8fa850'][i % 4]; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X, Y - L * 0.6, X + b, Y - L); c.stroke(); if (i % 5 === 0) oval(c, X + b, Y - L, 2.2, 5.5, '#e0cf92', b / 12); } });
    const X = x * S + 20, Y = (y + 1) * S, d = Math.hypot(X - p.x * S, Y - 14 - p.y * S), part = d < 44 ? (X - p.x * S > 0 ? 1 : -1) * (1 - d / 44) * 0.55 : 0; // parts around you
    g.save(); g.translate(X, Y); g.transform(1, 0, -(Math.sin(now / 900 + x * 0.6 + y * 0.3) * 0.1 + part), 1 - Math.abs(part) * 0.4, 0, 0); g.drawImage(cv, -32, -62, 64, 66); g.restore();
  }

  // ---- Buildings from outside
  const LOOKS = { 'Your house': { wall: '#cdb591', roof: 'tile', trim: '#f2e6cc', door: '#7c3f30' }, 'Blue house': { wall: '#a9bdc6', roof: 'tile', trim: '#eef2ee', door: '#3f5a6c' }, 'Brick house': { wall: '#a8644f', roof: 'tile', trim: '#e6d3ba', door: '#49392c', brick: true },
    'Corner market': { wall: '#c9a867', roof: 'flat', trim: '#f0dfb4', door: '#5c432a', awning: '#b5483a' }, Clinic: { wall: '#d5ddd5', roof: 'flat', trim: '#7fa79c', door: '#5c7f78', cross: true }, Chapel: { wall: '#b3aea2', roof: 'tile', trim: '#dcd7c9', door: '#5c3d26', steeple: true }, Boathouse: { wall: '#8fa39a', roof: 'tile', trim: '#eef0e4', door: '#8f3428' }, Depot: { wall: '#8d939b', roof: 'metal', trim: '#c2c6ca', door: '#5a5f68' }, 'Halden Institute': { wall: '#9ba7a8', roof: 'flat', trim: '#dfe6e2', door: '#48565a', glass: true } };
  function outside(b) {
    const w = b.w * S, h = b.h * S, O = 18, P = LOOKS[b.name] && LOOKS[b.name].steeple ? 170 : 44; // room for eaves and chimneys
    const cv = cached('out' + b.x + ',' + b.y, w + O * 2, h + WALL_H + P, c => {
      c.translate(O, P + WALL_H); // now (0,0) is the footprint's back left corner
      const top = -WALL_H, eave = h - WALL_H, rgb = [1, 3, 5].map(i => parseInt((b.color === 'glass' ? '#8fc4b8' : b.color).substr(i, 2), 16));
      if (b.color === 'glass') {
        box(c, 0, eave, w, WALL_H, '#cfeee42e'); poly(c, '#d7f5ea3a', -4, eave + 4, w / 2, top + 10, w + 4, eave + 4); box(c, 0, top + 14, w, h - 14, '#bfe8dc24');
        for (let i = 0; i <= w; i += 40) { line(c, i, top + 14, i, h, 2.5, '#f2fbf4b8'); } for (let i = top + 14; i < h; i += 58) line(c, 0, i, w, i, 2, '#f2fbf488'); line(c, 0, eave, w, eave, 5, '#ffffffcc'); line(c, 0, h - 2, w, h - 2, 5, '#e2e8da');
        for (let i = 0; i < 6; i++) { const X = 20 + hash(i, 3) * (w - 90), Y = top + 40 + hash(3, i) * (h - 90); line(c, X, Y + 26, X + 26, Y, 4, '#ffffff55'); } return;
      }
      const K = LOOKS[b.name];
      // Front wall
      box(c, 0, eave, w, WALL_H, K.wall); const f = c.createLinearGradient(0, eave, 0, h); f.addColorStop(0, '#0007'); f.addColorStop(0.28, '#0000'); f.addColorStop(1, '#0003'); c.fillStyle = f; c.fillRect(0, eave, w, WALL_H);
      if (K.brick) for (let j = 0; j < 8; j++) for (let i = 0; i < w / 18; i++) if (hash(i, j) < 0.5) box(c, i * 18 + (j % 2) * 9, eave + j * 8, 16, 6.5, hash(j, i) < 0.5 ? '#00000018' : '#ffffff16', 1);
      if (!K.brick) for (let j = 1; j < 7; j++) line(c, 0, eave + j * 9, w, eave + j * 9, 1, '#0000001c');
      box(c, 0, h - 9, w, 9, '#6d655c'); line(c, 0, h - 9, w, h - 9, 1.5, '#ffffff33'); box(c, 0, eave, 6, WALL_H, K.trim); box(c, w - 6, eave, 6, WALL_H, K.trim);
      const doors = b.doors.filter(d => d[1] === b.y + b.h - 1).map(d => (d[0] - b.x) * S);
      for (let X = 22; X < w - 40; X += K.glass ? 52 : 74) {
        if (doors.some(d => X + 40 > d - 8 && X < d + 48)) continue;
        const broke = hash(X, b.x) < 0.3, Y = h - 47; box(c, X - 4, Y - 4, 42, 32, K.trim, 2); box(c, X, Y, 34, 24, '#22333c', 1); poly(c, '#7fa0a855', X + 2, Y + 22, X + 14, Y + 2, X + 24, Y + 2, X + 10, Y + 22);
        if (broke) { line(c, X - 4, Y + 6, X + 38, Y + 16, 7, '#8f6b42'); line(c, X - 3, Y + 20, X + 37, Y + 8, 7, '#a98253'); } else { line(c, X + 17, Y, X + 17, Y + 24, 2.5, K.trim); line(c, X, Y + 12, X + 34, Y + 12, 2, K.trim); }
        box(c, X - 6, Y + 27, 46, 5, K.trim, 1); if (K.roof === 'tile') for (let i = 0; i < 6; i++) { dot(c, X + i * 7, Y + 25, 4.5, '#4d7a3c'); if (i % 2) dot(c, X + i * 7, Y + 22, 2.4, FLOWERS[i % 4]); }
      }
      doors.forEach(X => { box(c, X - 4, h - 56, 48, 56, K.trim, 2); box(c, X, h - 52, 40, 52, K.door, 1); box(c, X + 5, h - 47, 30, 18, '#ffffff1c', 1); box(c, X + 5, h - 24, 30, 18, '#0000002a', 1); dot(c, X + 33, h - 25, 2.4, '#e8c872'); box(c, X - 5, h - 4, 50, 6, '#a39b8e', 1); });
      // Roof
      const shadeC = k => 'rgb(' + rgb.map(v => Math.max(0, Math.min(255, Math.round(v * k)))).join(',') + ')';
      if (K.roof === 'tile') {
        const ridge = top + (eave - top) * 0.3; poly(c, shadeC(0.62), -12, ridge, 8, top - 8, w - 8, top - 8, w + 12, ridge); poly(c, shadeC(1), -12, ridge, w + 12, ridge, w + 14, eave + 10, -14, eave + 10);
        c.save(); c.beginPath(); c.rect(-14, ridge, w + 28, eave + 10 - ridge); c.clip();
        for (let j = 0; j * 14 < eave - ridge + 14; j++) for (let i = -2; i * 22 < w + 30; i++) { const X = i * 22 + (j % 2) * 11, Y = ridge + j * 14; box(c, X, Y, 21, 15, shadeC(0.92 + hash(i + b.x, j + b.y) * 0.34 - j * 0.006), 4); box(c, X, Y + 12, 21, 2.5, '#0000002e'); }
        c.restore(); box(c, -13, ridge - 5, w + 26, 9, shadeC(1.45), 3); box(c, -14, eave + 6, w + 28, 6, K.trim, 2); box(c, -14, eave + 12, w + 28, 5, '#0004');
        if (K.steeple) { // bell tower, over the front door
          const X = w / 2 - 30, Y = eave + 12; box(c, X + 60, Y - 100, 16, 100, '#0003'); box(c, X, Y - 130, 60, 130, K.wall, 1); box(c, X + 46, Y - 130, 14, 130, '#0000002a'); for (let j = 0; j < 14; j++) for (let i = 0; i < 4; i++) if (hash(i + j, j) < 0.4) box(c, X + 3 + i * 14, Y - 126 + j * 9, 12, 7, '#0000001a', 1);
          c.fillStyle = '#2b2a2c'; c.beginPath(); c.arc(X + 30, Y - 92, 14, Math.PI, TAU); c.rect(X + 16, Y - 92, 28, 24); c.fill(); poly(c, '#c9a25e', X + 22, Y - 74, X + 25, Y - 92, X + 35, Y - 92, X + 38, Y - 74); dot(c, X + 30, Y - 72, 3, '#8a6a3c'); box(c, X - 5, Y - 136, 70, 9, K.trim, 1); dot(c, X + 30, Y - 42, 13, K.trim); dot(c, X + 30, Y - 42, 10, '#5d93a4'); for (let i = 0; i < 4; i++) line(c, X + 30 - Math.cos(i * 0.785) * 10, Y - 42 - Math.sin(i * 0.785) * 10, X + 30 + Math.cos(i * 0.785) * 10, Y - 42 + Math.sin(i * 0.785) * 10, 1.6, K.trim);
          poly(c, shadeC(0.8), X - 6, Y - 136, X + 30, Y - 202, X + 66, Y - 136); poly(c, shadeC(1.25), X - 6, Y - 136, X + 30, Y - 202, X + 30, Y - 136); line(c, X + 30, Y - 202, X + 30, Y - 222, 3, '#e3c77c'); line(c, X + 23, Y - 214, X + 37, Y - 214, 3, '#e3c77c');
        }
        const X = w * (K.steeple ? 9 : 0.74), Y = ridge + 4; box(c, X, Y - 42, 28, 46, '#8d5b49', 1); box(c, X + 20, Y - 42, 8, 46, '#0003'); box(c, X - 4, Y - 48, 36, 9, '#a9745d', 2); box(c, X + 4, Y - 47, 20, 4, '#2f2724'); for (let j = 0; j < 4; j++) line(c, X, Y - 32 + j * 9, X + 28, Y - 32 + j * 9, 1, '#0003');
      } else {
        box(c, -6, top - 6, w + 12, eave - top + 14, shadeC(0.8), 3); box(c, 4, top + 4, w - 8, eave - top - 12, shadeC(1.12), 2);
        if (K.roof === 'metal') for (let i = 8; i < w - 8; i += 13) { line(c, i, top + 6, i, eave - 10, 3, '#ffffff1a'); line(c, i + 4, top + 6, i + 4, eave - 10, 2, '#0000001f'); }
        else for (let i = 0; i < 40; i++) oval(c, 12 + hash(i, b.x) * (w - 24), top + 14 + hash(b.x, i) * (eave - top - 34), 4 + hash(i, i) * 16, 3 + hash(i, 2) * 8, i % 2 ? '#0000000d' : '#ffffff0c');
        box(c, -6, eave - 4, w + 12, 12, K.trim, 2); box(c, -6, eave + 8, w + 12, 5, '#0004');
        for (let i = 0; i < Math.floor(w / 200); i++) { const X = 50 + i * 190, Y = top + (eave - top) * 0.42; box(c, X + 6, Y + 8, 66, 34, '#0003', 3); slab(c, X, Y, 60, 26, '#c9cfcb', '#8b9492', 18, 3); for (let k = 0; k < 5; k++) line(c, X + 8 + k * 11, Y - 12, X + 8 + k * 11, Y + 2, 3, '#808a87'); }
        const n = Math.floor(w * (eave - top) / 60000);
        for (let i = 0; i < n; i++) { // skylights, pipes and weeds
          const X = 30 + (i + hash(i, b.w) * 0.4) / n * (w - 110), Y = top + (eave - top) * (i % 2 ? 0.14 : 0.62) + hash(b.w, i) * (eave - top) * (i % 2 ? 0.06 : 0.18), k = i % 3;
          if (k === 0) { slab(c, X, Y, 70, 40, '#e3e9e4', '#8b9492', 7, 2); box(c, X + 5, Y - 2, 60, 30, '#4b7480', 1); poly(c, '#a9d0d4aa', X + 8, Y + 26, X + 30, Y, X + 44, Y, X + 22, Y + 26); line(c, X + 35, Y - 2, X + 35, Y + 28, 3, '#e3e9e4'); }
          else if (k === 1) { oval(c, X + 10, Y + 8, 14, 6, '#0003'); box(c, X, Y - 20, 14, 28, '#9aa4a2', 2); oval(c, X + 7, Y - 20, 11, 5, '#c9d1ce'); oval(c, X + 7, Y - 21, 6, 2.5, '#4b5557'); line(c, X + 14, Y + 4, X + 70, Y + 4, 5, '#8b9593'); line(c, X + 14, Y + 2.5, X + 70, Y + 2.5, 1.5, '#d0d8d5'); }
          else { for (let j = 0; j < 30; j++) oval(c, X + hash(j, i) * 70, Y + hash(i, j) * 34, 6, 4, ['#4b6b3a', '#678748', '#7f9c55'][j % 3], j); for (let j = 0; j < 5; j++) dot(c, X + 8 + j * 13, Y + hash(j, 9) * 28, 2, FLOWERS[j % 4]); }
        }
        if (K.awning) for (let i = 0; i < w / 20; i++) poly(c, i % 2 ? '#f0e4c8' : K.awning, i * 20, eave + 8, i * 20 + 20, eave + 8, i * 20 + 22, eave + 24, i * 20 - 2 + 2, eave + 24);
        if (K.cross) { box(c, w / 2 - 22, eave - 44, 44, 40, '#eef2ec', 3); box(c, w / 2 - 5, eave - 40, 10, 32, '#b8443a'); box(c, w / 2 - 16, eave - 29, 32, 10, '#b8443a'); }
      }
      for (let k = 0; k < 4; k++) { const a = hash(b.x + k, b.y) * (w - 40) + 20; for (let i = 0; i < 34; i++) { const t = hash(i + k * 31, b.x); oval(c, a + (hash(i, b.y + k) - 0.5) * 56 * (1 - t * 0.5), h - 8 - t * (WALL_H + 26) * (0.6 + hash(k, 5) * 0.5), 6, 4.2, ['#335c30', '#4b7a3c', '#739b50'][i % 3], i); } }
      const lift = K.awning ? 34 : b.name === 'Halden Institute' ? 30 : 0; c.font = '600 17px Georgia, serif'; c.textAlign = 'center'; const tw = c.measureText(b.name).width, mid = doors.length ? Math.max(tw / 2 + 14, Math.min(w - tw / 2 - 14, doors[0] + doors.length * 20)) : w / 2; box(c, mid - tw / 2 - 10, eave + 6 - lift, tw + 20, 24, '#2a231dee', 3); c.strokeStyle = '#d9c08c'; c.lineWidth = 1; c.strokeRect(mid - tw / 2 - 7.5, eave + 8.5 - lift, tw + 15, 19); c.fillStyle = '#f8efd9'; c.fillText(b.name, mid, eave + 24 - lift);
    });
    put(cv, b.x * S - O, b.y * S - WALL_H - P, w + O * 2, h + WALL_H + P);
  }
  function sideDoors(b) { // doors that do not face you get a step and a little roof
    b.doors.forEach(([x, y]) => { if (y === b.y || y === b.y + b.h - 1 || map.buildings.some(o => o !== b && x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h)) return; const left = x === b.x, X = left ? x * S : (x + 1) * S, d = left ? -1 : 1, Y = (y + 1) * S; box(g, left ? X - 30 : X, Y - 34, 30, 32, '#a39b8e', 2); box(g, left ? X - 3 : X - 1, Y - 62, 5, 58, '#5c3d2c'); poly(g, '#8a5a3c', X, Y - 76, X + d * 34, Y - 60, X + d * 34, Y - 26, X, Y - 42); poly(g, '#b07a50', X, Y - 78, X + d * 34, Y - 62, X + d * 34, Y - 56, X, Y - 72); });
  }
  // Inside: walls cut low so you can see the room, tall only along the back.
  function wallTile(b, x, y) {
    const X = x * S, Y = y * S, lab = b.name === 'Halden Institute', back = y === b.y, front = y === b.y + b.h - 1, up = back ? BACK_H : front ? LOW_H : MID_H, face = lab ? '#c3cdc8' : LOOKS[b.name].wall, open = map.get(x, y + 1) !== T.WALL;
    if (open) { box(g, X, Y + S - up, S + 0.5, up, face); box(g, X, Y + S - up, S + 0.5, up, back ? '#0000000c' : '#00000022'); if (back) { box(g, X, Y + S - 8, S + 0.5, 8, lab ? '#8c9995' : '#80613f'); if (hash(x, b.x) < 0.22) { box(g, X + 6, Y + S - 44, 28, 24, '#f1e7cf', 1); box(g, X + 9, Y + S - 41, 22, 18, '#9cc6d2'); line(g, X + 20, Y + S - 41, X + 20, Y + S - 23, 2, '#f1e7cf'); } else if (hash(b.x, x) < 0.16) { box(g, X + 11, Y + S - 40, 18, 15, '#6d4a2d'); box(g, X + 13, Y + S - 38, 14, 11, ['#b98a5a', '#7f9f78', '#a96a5c'][x % 3]); } } }
    box(g, X, Y - up, S + 0.5, S + 0.5, lab ? '#66716f' : '#5a4c40'); if (map.get(x, y - 1) !== T.WALL || back) box(g, X, Y - up, S + 0.5, 3, '#ffffff22');
  }

  function prop(p) {
    const x = p.x * S, y = p.y * S, w = p.w * S, b = y + S;
    oval(g, x + w / 2, b - 5, w / 2 + 2, 8, '#0003');
    if (p.look === 'bed') { slab(g, x + 2, y + 8, w - 4, 28, '#e9e2d0', '#6f4c32', 12, 4); box(g, x + 26, y - 4, w - 28, 28, '#6f8fa3', 4); box(g, x + 26, y + 18, w - 28, 10, '#557487', 3); box(g, x + 6, y, 17, 18, '#fffaf0', 5); box(g, x, y - 14, 5, 44, '#7d573a', 2); line(g, x + 33, y - 2, x + 33, y + 22, 3, '#a9c2cf'); }
    else if (p.look === 'sofa') { box(g, x + 2, y - 12, w - 4, 30, '#7d4a3f', 8); box(g, x + 4, y - 9, w - 8, 22, '#935a4c', 6); box(g, x + 8, y + 10, w / 2 - 9, 14, '#b57565', 4); box(g, x + w / 2 + 1, y + 10, w / 2 - 9, 14, '#b57565', 4); box(g, x + 8, y + 22, w - 16, 12, '#7d4a3f', 3); box(g, x, y + 2, 11, 32, '#8a5347', 5); box(g, x + w - 11, y + 2, 11, 32, '#8a5347', 5); }
    else if (p.look === 'table') { box(g, x + 5, y + 16, 5, 20, '#5a3c24'); box(g, x + w - 10, y + 16, 5, 20, '#5a3c24'); slab(g, x, y + 2, w, 22, '#a3744a', '#744e2f', 6, 3); line(g, x + 4, y + 5, x + w - 4, y + 5, 1, '#c2925f'); }
    else if (p.look === 'aisle') { slab(g, x, y + 8, w, 24, '#7a8083', '#3b4042', 34, 2); for (let j = 0; j < 2; j++) { box(g, x + 3, y + j * 17, w - 6, 14, '#24282a'); for (let i = 0; i < w / 10 - 1; i++) if (hash(i + j * 9, p.x) < 0.6) box(g, x + 5 + i * 10, y + 3 + j * 17, 7, 11, ['#c65c43', '#d7ae4c', '#5d93a4', '#8fae5c'][(i + j) % 4], 1); } }
    else if (p.look === 'pallet') { for (let i = 0; i < 2; i++) { slab(g, x + 3 + i * 38, y + 14, 34, 20, '#c69a63', '#8c673f', 26, 2); box(g, x + 17 + i * 38, y - 12, 6, 46, '#d9bf8d'); } }
    else { box(g, x + 4, y + 18, 6, 18, '#5c686c'); box(g, x + w - 10, y + 18, 6, 18, '#5c686c'); slab(g, x, y + 6, w, 20, '#dbe3df', '#96a3a2', 6, 2); box(g, x + 10, y - 16, 28, 20, '#2c3d43', 2); box(g, x + 12, y - 14, 24, 14, '#4f8b90', 1); box(g, x + 22, y + 4, 5, 5, '#2c3d43'); poly(g, '#8ac0a6aa', x + 50, y + 12, x + 54, y - 4, x + 58, y - 4, x + 62, y + 12); box(g, x + 64, y + 4, 12, 9, '#fffdf2', 1); }
  }
  function climbing() { const x = 11 * S, y = 10 * S, R = '#c0604a', D = '#8e4433'; [[0, 0], [96, 0]].forEach(([a]) => { line(g, x + a, y - 78, x + a - 12, y, 6, D); line(g, x + a, y - 78, x + a + 12, y + 6, 6, R); }); line(g, x, y - 78, x + 96, y - 78, 7, '#e08a6c'); const t = performance.now() / 900; [[30, 0], [66, 1.4]].forEach(([a, o]) => { const s = Math.sin(t + o) * 5; line(g, x + a - 7, y - 76, x + a - 7 + s, y - 20, 1.6, '#ddd'); line(g, x + a + 7, y - 76, x + a + 7 + s, y - 20, 1.6, '#ddd'); box(g, x + a - 10 + s, y - 21, 20, 5, '#3d4a52', 2); }); }

  // ---- Things to find
  const TOMATO = colony.STRAINS, FRUIT = { redcoat: ['#b83826', '#ff8a68'], goldie: ['#d79a1f', '#ffe28a'], stripe: ['#7d3b2c', '#9cc055'], apple: ['#ad2f2f', '#f28a78'], frostberry: ['#7ba6d6', '#e6f3ff'], sunleaf: ['#e0a526', '#ffe58a'] };
  function plant(s, t, x, y, now) {
    const ripe = usable(s, t), sway = Math.sin(now / 900 + t.id) * 1.6;
    const berry = (a, b, r) => { const [d, l] = FRUIT[t.item]; dot(g, x + a, y + b, r, d); dot(g, x + a - r * 0.3, y + b - r * 0.35, r * 0.42, l); if (t.item === 'stripe') line(g, x + a + 1, y + b - r + 1, x + a + 1, y + b + r - 1, 1.6, '#9cc055'); };
    if (t.item === 'mushroom') { foot(x, y + 7, 12); if (ripe) [[-8, 4, 8], [7, 2, 10], [1, 9, 6]].forEach(([a, b, r]) => { box(g, x + a - 3, y + b - 5, 6, 9, '#efe0c4', 2); g.fillStyle = '#9c5638'; g.beginPath(); g.ellipse(x + a, y + b - 5, r, r * 0.85, 0, Math.PI, TAU); g.fill(); oval(g, x + a, y + b - 5, r, 2.6, '#7c4029'); dot(g, x + a - 3, y + b - 9, 1.6, '#fff3dc'); dot(g, x + a + 3, y + b - 8, 1.3, '#fff3dc'); }); else dot(g, x, y + 4, 3, '#8b7a5a'); return; }
    if (t.item === 'apple') { foot(x, y + 10, 22); poly(g, '#5a3f2a', x - 5, y + 12, x - 3, y - 20, x + 4, y - 20, x + 6, y + 12); [[-14, -30, 16], [14, -30, 16], [0, -24, 15], [0, -46, 18]].forEach(([a, b, r], i) => { dot(g, x + a + sway * 0.4, y + b + 3, r + 1, '#2c4f29'); dot(g, x + a + sway * 0.4 - 2, y + b - 2, r * 0.86, i === 3 ? '#68994a' : '#4c7c3a'); dot(g, x + a + sway * 0.4 - 5, y + b - 6, r * 0.4, '#8db960'); }); if (ripe) [[-16, -24], [12, -20], [2, -36], [18, -36], [-8, -44]].forEach(([a, b]) => berry(a + sway * 0.4, b, 4.4)); return; }
    foot(x, y + 11, 15);
    if (TOMATO.includes(t.item)) {
      line(g, x, y + 11, x, y - 34, 3, '#a98456'); [[0, 6, 13], [-6, -4, 11], [7, -8, 11], [-2, -18, 10], [2, -27, 7]].forEach(([a, b, r], k) => { const w = sway * (0.2 + k * 0.2); for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + k; oval(g, x + a + w + Math.cos(q) * r * 0.6, y + b + Math.sin(q) * r * 0.45, 6.5, 4, ['#2f5a2b', '#4a7d3a', '#6ea24e'][(i + k) % 3], q); } });
      if (ripe) [[-9, 3], [8, 4], [-5, -9], [8, -12], [0, -22]].forEach(([a, b], k) => berry(a + sway * (0.2 + k * 0.15), b, 5.2)); return;
    }
    if (t.item === 'sunleaf') { [-9, 0, 9].forEach((a, i) => { const h = 22 + i % 2 * 9; line(g, x + a * 0.5, y + 10, x + a + sway, y + 8 - h, 2.6, '#4d7f3e'); oval(g, x + a * 0.8 - 5, y - 4, 6, 3, '#6ea24e', 0.5); if (ripe) { for (let k = 0; k < 8; k++) oval(g, x + a + sway + Math.cos(k * 0.785) * 5, y + 8 - h + Math.sin(k * 0.785) * 4.4, 3.8, 2.4, '#ffd45c', k * 0.785); dot(g, x + a + sway, y + 8 - h, 3, '#a86a1c'); } }); return; }
    [[-9, 0, 11], [9, 0, 11], [0, -9, 13], [0, 3, 11]].forEach(([a, b, r], i) => { dot(g, x + a, y + b + 2, r, '#24493c'); dot(g, x + a - 1 + sway * 0.3, y + b - 2, r * 0.85, i % 2 ? '#4d8268' : '#3f6f58'); }); if (ripe) [[-10, -2], [8, 0], [0, -12], [-3, 4], [12, -8]].forEach(([a, b]) => berry(a, b, 3.9));
  }
  function garden(s, t, x, y, now) {
    const b = s.beds[t.id]; box(g, x - 27, y - 16, 54, 36, '#6b4c2d', 4); box(g, x - 27, y + 14, 54, 7, '#8f6a40', 2); box(g, x - 23, y - 13, 46, 27, '#4a3120', 3); for (let i = 0; i < 3; i++) line(g, x - 18, y - 7 + i * 8, x + 18, y - 7 + i * 8, 3, '#62432a'); line(g, x - 27, y - 16, x + 27, y - 16, 3, '#a98253');
    if (!b) return; const left = colony.ripeIn(s, t);
    if (!left) return plant({ grown: {}, time: 0 }, { kind: 'plant', id: t.id, item: b.k }, x, y, now);
    const n = left > 1 ? 9 : 19; [[-13, 2], [13, 2], [0, 6]].forEach(([a, c], i) => { const w = Math.sin(now / 800 + i) * 1.2; line(g, x + a, y + c + 4, x + a + w, y + c - n, 2.4, '#5f8a3c'); for (let k = 0; k < (left > 1 ? 1 : 3); k++) { const Y = y + c - n + k * 6; oval(g, x + a - 5 + w, Y, 5.5, 2.8, '#74a552', 0.5); oval(g, x + a + 5 + w, Y, 5.5, 2.8, '#93c067', -0.5); } });
  }
  function car(t, x, y, done) { // side on
    const [a, b, d] = [['#a34f3d', '#c97457', '#6f3226'], ['#4c7188', '#7da3b5', '#324c5d'], ['#93884f', '#bdb277', '#615931']][t.id % 3];
    oval(g, x, y + 15, 46, 9, '#0005'); box(g, x - 42, y - 14, 84, 25, a, 7); poly(g, b, x - 26, y - 14, x - 17, y - 34, x + 14, y - 34, x + 27, y - 14); poly(g, '#26383f', x - 21, y - 15, x - 14, y - 30, x - 3, y - 30, x - 3, y - 15); poly(g, '#26383f', x + 1, y - 15, x + 1, y - 30, x + 12, y - 30, x + 21, y - 15); line(g, x - 15, y - 18, x - 10, y - 28, 2.5, '#8fb3bd'); line(g, x + 5, y - 18, x + 10, y - 28, 2.5, '#8fb3bd');
    box(g, x - 41, y - 13, 82, 5, b, 3); box(g, x - 42, y + 3, 84, 8, d, 4); line(g, x - 1, y - 13, x - 1, y + 4, 1.5, '#0004'); box(g, x + 5, y - 5, 8, 2.5, '#e6dcc8'); box(g, x + 36, y - 8, 6, 8, '#f6ecb8', 2); box(g, x - 42, y - 8, 5, 8, '#c6402f', 1); [-25, 25].forEach(o => { dot(g, x + o, y + 10, 9.5, '#191b1c'); dot(g, x + o, y + 10, 4.5, '#8d9294'); }); oval(g, x + 26, y - 3, 8, 4, '#7c4a2a88', 0.4); oval(g, x - 14, y + 2, 9, 3, '#7c4a2a77'); if (done) { box(g, x - 47, y - 32, 10, 20, d, 2); box(g, x - 40, y - 13, 10, 9, '#16181a', 1); }
  }
  function storage(t, x, y, done) {
    oval(g, x, y + 15, 21, 7, '#0004');
    if (t.look === 'tent') { poly(g, '#7d4520', x - 30, y + 16, x - 8, y - 38, x + 10, y - 38, x + 30, y + 16); poly(g, '#d68a46', x - 30, y + 16, x - 4, y - 38, x + 18, y + 16); poly(g, done ? '#1d1510' : '#5e3419', x - 14, y + 16, x - 5, y - 14, x + 4, y + 16); line(g, x - 4, y - 38, x + 10, y - 38, 3, '#f0b070'); line(g, x - 30, y + 16, x - 38, y + 20, 1.5, '#ddd'); line(g, x + 30, y + 16, x + 38, y + 20, 1.5, '#ddd'); return; }
    if (t.look === 'crate') { slab(g, x - 17, y - 6, 34, 22, '#c69a63', '#94703f', 18, 2); line(g, x - 17, y + 4, x + 17, y + 4, 1.5, '#6b4c2a'); line(g, x - 14, y + 1, x + 14, y + 13, 3, '#b18750'); if (done) box(g, x - 13, y - 21, 26, 14, '#2a1d12', 1); return; }
    if (t.look === 'shelf') { box(g, x - 19, y - 42, 38, 58, '#4b5053', 2); for (let j = 0; j < 3; j++) { box(g, x - 16, y - 39 + j * 18, 32, 15, '#24282a'); if (!done) for (let i = 0; i < 5; i++) if (hash(i + t.id, j) < 0.75) box(g, x - 14 + i * 6, y - 35 + j * 18, 5, 11, ['#c65c43', '#d7ae4c', '#5d93a4', '#8fae5c'][(i + j) % 4], 1); } return; }
    box(g, x - 18, y - 46, 36, 62, '#5c3d26', 2); box(g, x - 20, y - 49, 40, 6, '#a3744a', 2); if (done) { box(g, x - 15, y - 41, 30, 52, '#1b1512'); line(g, x - 15, y - 16, x + 15, y - 16, 2.5, '#5c3d26'); box(g, x - 24, y - 40, 7, 50, '#936843', 1); box(g, x + 17, y - 40, 7, 50, '#936843', 1); return; }
    [-15, 1].forEach(a => { box(g, x + a, y - 41, 14, 52, '#936843', 1); box(g, x + a + 3, y - 37, 8, 20, '#7a5334', 1); box(g, x + a + 3, y - 13, 8, 20, '#7a5334', 1); }); dot(g, x - 3, y - 15, 1.8, '#e3c77c'); dot(g, x + 3, y - 15, 1.8, '#e3c77c');
  }
  function flame(x, y, now, k) { for (let i = 0; i < 4; i++) { const f = now / 110 + i * 1.7, h = (12 + Math.sin(f) * 4) * k, X = x + (i - 1.5) * 4 * k; g.fillStyle = ['#d9541e', '#f08a2c', '#f6a93a', '#e8691f'][i]; g.beginPath(); g.moveTo(X - 5 * k, y); g.quadraticCurveTo(X - 6 * k, y - h, X + Math.sin(f) * 3 * k, y - h * 2); g.quadraticCurveTo(X + 6 * k, y - h, X + 5 * k, y); g.fill(); } oval(g, x, y - 4 * k, 4.5 * k, 7 * k, '#ffe89a'); }
  function thing(s, t, now) {
    const [cx, cy] = centre(t), x = cx * S, y = cy * S, done = s.done[t.id];
    if (t.kind === 'plant') plant(s, t, x, y, now);
    else if (t.kind === 'bed') garden(s, t, x, y, now);
    else if (t.look === 'spot') return;
    else if (t.look === 'stone') decor.stone(x, y, t, done);
    else if (t.look === 'label') decor.label(x, y, done);
    else if (t.look === 'bag' || t.look === 'tin') decor.find(x, y, t, done);
    else if (t.kind === 'box') (t.look === 'car' ? car : storage)(t, x, y, done);
    else if (t.kind === 'table') { [-32, 28].forEach(a => box(g, x + a, y - 2, 5, 20, '#5a3c24')); slab(g, x - 38, y - 14, 76, 26, '#a3744a', '#744e2f', 8, 3); line(g, x - 34, y - 19, x + 34, y - 19, 1, '#c2925f'); for (let i = -1; i < 2; i++) { oval(g, x + i * 23, y - 9, 9, 5.5, '#cfc6b0'); oval(g, x + i * 23, y - 10, 9, 5.5, '#f8f3e6'); } box(g, x + 9, y - 24, 4, 12, '#f2ead2'); flame(x + 11, y - 23, now, 0.22); }
    else if (t.kind === 'look') { oval(g, x, y + 14, 18, 6, '#0004'); slab(g, x - 16, y + 2, 32, 14, '#aab7b3', '#6f7d7a', 12, 2); box(g, x - 9, y - 26, 18, 20, '#c9d2cd', 4); box(g, x - 3, y - 40, 6, 16, '#6f7d7a'); line(g, x - 18, y - 40, x + 18, y - 40, 4, '#b65a3f'); dot(g, x - 18, y - 40, 3.5, '#8c3f2a'); dot(g, x + 18, y - 40, 3.5, '#8c3f2a'); }
    else if (t.kind === 'stove') {
      if (t.look === 'fire') { oval(g, x, y + 4, 24, 13, '#2a211a88'); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; if (Math.sin(a) < 0.1) box(g, x + Math.cos(a) * 19 - 5, y + Math.sin(a) * 11 - 1, 11, 9, i % 2 ? '#8d8a82' : '#6f6c66', 4); } line(g, x - 11, y + 6, x + 9, y - 3, 6, '#5b3a22'); line(g, x + 11, y + 6, x - 9, y - 3, 6, '#6e482b'); flame(x, y + 3, now, 1.15); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; if (Math.sin(a) >= 0.1) box(g, x + Math.cos(a) * 19 - 5, y + Math.sin(a) * 11 - 1, 11, 9, i % 2 ? '#9d9a92' : '#7f7c76', 4); } for (let i = 0; i < 5; i++) { const p = (now / 1500 + i / 5) % 1; dot(g, x + Math.sin(p * 6 + i * 2) * 10, y - 18 - p * 60, 1.7, 'rgba(255,190,90,' + (1 - p) + ')'); } }
      else { slab(g, x - 18, y - 8, 36, 22, '#ece8dc', '#c9c4b4', 24, 3); oval(g, x - 8, y - 22, 7, 4.5, '#3e3d3a'); oval(g, x + 8, y - 22, 7, 4.5, '#3e3d3a'); flame(x - 8, y - 20, now, 0.35); box(g, x + 1, y - 34, 14, 12, '#a3523f', 3); oval(g, x + 8, y - 34, 7, 3, '#d58a4d'); box(g, x - 13, y - 4, 26, 15, '#4b4a45', 2); box(g, x - 10, y - 1, 20, 8, '#e88a3a88', 1); }
    } else if (t.kind === 'note') { const bob = done ? 0 : Math.sin(now / 350) * 2 + 5; if (!done) { dot(g, x, y - 6, 19 + Math.sin(now / 350) * 2, '#fff3b030'); dot(g, x, y - 6, 12, '#fff3b040'); } oval(g, x, y + 5, 9, 4, '#0003'); g.save(); g.translate(x, y - 3 - bob); g.rotate(0.14); box(g, -9, -9, 18, 20, done ? '#cdc3a5' : '#fff8de', 1); for (let i = 0; i < 4; i++) line(g, -5, -5 + i * 4, i === 3 ? 1 : 5, -5 + i * 4, 1.2, '#7b7159'); g.restore(); }
    else if (t.kind === 'bench') { oval(g, x, y + 14, 42, 9, '#0004'); slab(g, x - 39, y - 12, 78, 26, '#edf3ee', '#8d9b98', 14, 3); box(g, x - 31, y - 44, 26, 20, '#2c3d43', 2); box(g, x - 29, y - 42, 22, 15, s.powered ? '#8fd0b8' : '#3d4c50', 1); line(g, x + 6, y - 12, x + 6, y - 36, 4, '#4b5659'); line(g, x + 6, y - 36, x + 16, y - 26, 6, '#6d7a7d'); box(g, x - 1, y - 14, 20, 4, '#4b5659', 1); if (s.powered) { dot(g, x + 13, y - 16, 9, '#fff2b077'); } for (let i = 0; i < 3; i++) box(g, x + 23 + i * 5, y - 24, 3.5, 12, ['#c65c43', '#d7ae4c', '#8fae5c'][i], 1); }
  }
  function gate(t) {
    t.tiles.forEach(([a, b]) => {
      const X = a * S, Y = (b + 1) * S;
      if (t.needs === 'crowbar') { box(g, X, Y - 54, S, 54, '#2d2219'); [[10, 24], [26, 12], [38, 44]].forEach(([p, q], i) => { line(g, X + 2, Y - 54 + p + 3, X + 38, Y - 54 + q + 3, 9, '#0005'); line(g, X + 2, Y - 54 + p, X + 38, Y - 54 + q, 9, ['#a27a48', '#b98f5e', '#93693c'][i]); dot(g, X + 5, Y - 54 + p, 1.6, '#333'); dot(g, X + 35, Y - 54 + q, 1.6, '#333'); }); }
      else { box(g, X, Y - 58, S, 58, '#4c5a5e', 2); box(g, X + 3, Y - 55, S - 6, 55, '#7f9196', 2); line(g, X + 20, Y - 54, X + 20, Y, 2, '#3f4b4f'); box(g, X + 5, Y - 34, 11, 15, '#2a3438', 2); dot(g, X + 10.5, Y - 29, 7, '#65e08a33'); dot(g, X + 10.5, Y - 29, 3, '#7df0a0'); if (t.needs === 'lanyard') map.lock.slice().sort().forEach((k, i) => { dot(g, X + 29, Y - 42 + i * 11, 4.4, FRUIT[k][0]); dot(g, X + 28, Y - 43 + i * 11, 1.8, FRUIT[k][1]); }); }
    });
  }
  function sign(b) {
    const x = (b.x + 0.5) * S, y = (b.y + 0.8) * S; g.font = '600 14px Georgia, serif'; const w = Math.max(...b.lines.map(l => g.measureText(l).width)) + 22, h = b.lines.length * 19 + 9;
    foot(x, y + 2, 10); box(g, x - 3.5, y - 50, 7, 52, '#5d4229', 1); box(g, x - 3.5, y - 50, 3, 52, '#7d5a3a', 1); box(g, x - w / 2, y - 48 - h / 2 + 3, w, h, '#6a4a2b', 3); box(g, x - w / 2, y - 48 - h / 2, w, h, '#c0935c', 3); line(g, x - w / 2 + 3, y - 48 - h / 2 + 2, x + w / 2 - 3, y - 48 - h / 2 + 2, 1.5, '#e3bd85');
    g.fillStyle = '#2e2013'; g.textAlign = 'center'; b.lines.forEach((l, i) => g.fillText(l, x, y - 48 - h / 2 + 18 + i * 19)); g.textAlign = 'left';
  }

  // ---- People. Seen from the front, the side or the back, depending on which way they face.
  const COATS = [['#74637d', '#4e4156'], ['#567580', '#394e55'], ['#94764f', '#614c34'], ['#7c8a5b', '#525b3b'], ['#9a5c5a', '#653b3a']], HAIR = ['#3a3029', '#5b4632', '#8a8378', '#2b2c30'], EXTRA = ['beard', 'tail', 'cap', 'bun'];
  function person(x, y, a, o) {
    const cos = Math.cos(a), sin = Math.sin(a), side = Math.abs(cos) > Math.abs(sin) * 0.9, backward = !side && sin < 0, flip = side && cos < 0 ? -1 : 1, w = o.step || 0, sw = Math.sin(o.phase || 0) * w, bob = Math.abs(Math.cos(o.phase || 0)) * w * 2.2, [coat, dark] = o.coat;
    foot(x, y + 1, 13);
    g.save(); g.translate(x, y); g.scale(flip * 1.06, (o.crouch ? 0.76 : 1) * 1.06); g.rotate((o.lean || 0) * (side ? 1 : 0.35) + (o.sway || 0));
    const leg = (X, s) => { const fx = side ? s * 8 : 0, up = side ? Math.max(0, -s) * 2 : Math.max(0, s) * 5; line(g, X, -16, X + fx, -3 - up, 6.5, o.trousers || '#3d4250'); oval(g, X + fx + (side ? 2 : 0), -1.5 - up, side ? 5.5 : 4.2, 3, '#26211e'); };
    leg(side ? -1 : -4.5, sw); leg(side ? 1 : 4.5, -sw);
    const pack = () => { box(g, side ? -16 : -9, -36 - bob, side ? 9 : 18, 19, '#2f4a59', 4); box(g, side ? -15 : -7, -34 - bob, side ? 6 : 14, 13, '#4d7287', 3); if (!side) box(g, -9, -38 - bob, 18, 5, '#c9a25e', 2); };
    const arm = (X, s, back) => { const sh = -33 - bob; if (o.reach) { const r = o.reach; side ? line(g, 0, sh + 2, 12 + r, sh + 3 + s * 2, 5.5, back ? dark : coat) : line(g, X, sh + 2, X * 0.75, sh + 10 + r * 0.4, 6, back ? dark : coat); side ? dot(g, 14 + r, sh + 3 + s * 2, 3.4, o.skin) : dot(g, X * 0.72, sh + 13 + r * 0.4, 4, o.skin); } else { const ex = side ? s * 8 : X * 1.08, ey = sh + 15 - (side ? Math.abs(s) * 2 : s * 2); line(g, side ? 0 : X, sh + 2, ex, ey, 5.5, back ? dark : coat); dot(g, ex, ey + 2, 3.2, o.skin); } };
    if (side) { if (o.pack) pack(); arm(0, sw, true); }
    const long = o.look === 'coat' ? 9 : 0, half = side ? 7 : 9.5; box(g, -half, -37 - bob, half * 2, 22 + long, coat, 5); box(g, side ? -half : half - 5, -35 - bob, 5, 19 + long, dark + '88', 3); box(g, -half, -18 - bob + long, half * 2, 3, dark, 1);
    if (!side && !backward) { if (o.look === 'coat') { line(g, 0, -36 - bob, 0, -8 - bob, 1.5, '#8d9894'); box(g, 3, -30 - bob, 4, 5, '#4f7f9a', 1); } else line(g, 0, -35 - bob, 0, -19 - bob, 1.2, dark); if (o.pack) { line(g, -6, -35 - bob, -6, -22 - bob, 2.4, '#2f4a59'); line(g, 6, -35 - bob, 6, -22 - bob, 2.4, '#2f4a59'); } }
    if (o.torn) { poly(g, o.skin, -half + 2, -24 - bob, -half + 8, -27 - bob, -half + 6, -20 - bob); line(g, 1, -22 - bob, 6, -20 - bob, 1.6, '#0005'); }
    if (side) arm(0, -sw, false); else { arm(-11, sw, backward); arm(11, -sw, backward); if (backward && o.pack) pack(); }
    // Head
    const hy = -46 - bob, tilt = o.torn ? 0.16 : 0; g.translate(side ? 1.5 : 0, hy); g.rotate(tilt + (o.nod || 0));
    if (o.look === 'tail') { g.strokeStyle = o.hair; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); if (side) { g.moveTo(-7, -4); g.quadraticCurveTo(-16, -2, -14 - sw * 2, 9); } else { g.moveTo(backward ? 0 : 8, -4); g.quadraticCurveTo(backward ? 2 + sw * 3 : 14, 4, backward ? sw * 4 : 12, 12); } g.stroke(); }
    box(g, -3, 6, 6, 6, o.skin); dot(g, 0, 0, 10, o.hair);
    if (!backward) {
      side ? oval(g, 3, 1.5, 7.6, 8.4, o.skin) : oval(g, 0, 2, 8.8, 8, o.skin); g.fillStyle = o.hair; g.beginPath(); side ? g.ellipse(0, -4.5, 10, 6, -0.12, Math.PI, TAU) : g.ellipse(0, -3, 9.8, 7.4, 0, Math.PI, TAU); g.fill(); if (!side) { oval(g, -5, -3.4, 5, 2.6, o.hair, -0.4); oval(g, 4.5, -3.6, 5, 2.4, o.hair, 0.35); } else oval(g, 4, -4.6, 5.5, 2.4, o.hair, 0.15);
      const blink = !o.torn && Math.sin((o.t || 0) / 900 + x) > 0.985, E = side ? [6] : [-3.4, 3.4];
      E.forEach(e => { if (o.torn) { dot(g, e, 1.6, 2.5, '#e9efc8'); dot(g, e, 1.6, 1, '#6f7a3c'); } else if (blink) line(g, e - 1.5, 2, e + 1.5, 2, 1.2, '#3a2a20'); else { oval(g, e, 1.8, 1.5, 2.1, '#2b211c'); dot(g, e - 0.5, 1, 0.6, '#fff'); } });
      if (o.torn) { oval(g, side ? 5 : 0, 6.4, 2.4, 1.6, '#4b2f2c'); line(g, side ? 2 : -6, 4, side ? 4 : -3, 6, 1.3, '#6d8a66'); } else { if (!side) { dot(g, -5.6, 4.4, 1.7, '#e8907a66'); dot(g, 5.6, 4.4, 1.7, '#e8907a66'); } line(g, side ? 5 : -1.6, 6, side ? 7.4 : 1.6, 6, 1.1, '#8c4a3c'); }
      if (o.look === 'beard') { g.fillStyle = o.hair; g.beginPath(); g.ellipse(side ? 3.5 : 0, 5, side ? 6.5 : 8, 6.5, 0, 0.1, Math.PI - 0.1); g.fill(); line(g, side ? 4.5 : -1.5, 6, side ? 7 : 1.5, 6, 1.2, '#8c4a3c'); }
      if (o.look === 'coat') { E.forEach(e => ring(g, e, 1.8, 2.9, 1.1, '#3b4347')); if (!side) line(g, -0.8, 1.6, 0.8, 1.6, 1, '#3b4347'); }
    }
    if (o.look === 'cap') { g.fillStyle = '#b5483a'; g.beginPath(); g.ellipse(0, -3, 10.6, 8.6, 0, Math.PI, TAU); g.fill(); if (!backward) oval(g, side ? 9 : 0, -3, side ? 6 : 9, 2.5, '#8f3428'); }
    if (o.look === 'bun') { dot(g, side ? -6 : 0, -10, 4.8, o.hair); if (!backward) box(g, side ? -6 : -8, -6.5, side ? 13 : 16, 3, '#eef2ec', 1); }
    if (o.pack) { box(g, -9, 7, 18, 5, '#c94f3d', 2); if (!backward) line(g, side ? -7 : 5, 10, side ? -12 - w * 3 : 7, 16 + sw, 4, '#a83d2e'); } // your scarf
    g.restore();
  }
  const decor = root.Decor({ S, TAU, hash, dot, oval, box, line, ring, poly, slab, cached, tree, pen: () => g });
  let over = [];
  const mark = (text, x, y, f) => over.push(() => { dot(g, x, y - 72, 11, '#1b1916cc'); g.fillStyle = f; g.font = 'bold 17px sans-serif'; g.textAlign = 'center'; g.fillText(text, x, y - 66); g.textAlign = 'left'; });
  const tag = (text, x, y) => over.push(() => { g.font = '600 13px Georgia, serif'; g.textAlign = 'center'; const w = g.measureText(text).width + 12; box(g, x - w / 2, y + 5, w, 18, '#1b1916b0', 4); g.fillStyle = '#f8efd9'; g.fillText(text, x, y + 18); g.textAlign = 'left'; });
  function friend(s, t, now) {
    const p = map.people[t.who], x = (t.x + 0.5) * S, y = (t.y + 0.5) * S, home = t.kind === 'mate', q = s.people[t.who];
    if (home) { box(g, x - 22, y + 1, 44, 13, p.coat[1], 5); box(g, x - 20, y - 1, 40, 11, p.coat[0], 5); box(g, x - 20, y - 2, 11, 11, '#efe7d4', 4); }
    if (home && q.fate === 'turned') { box(g, x + 4, y - 14, 15, 18, '#6a4b30', 4); box(g, x + 6, y - 8, 11, 7, '#8a6644', 2); tag(p.name + '’s things', x, y + 8); return; }
    const dx = s.p.x * S - x, dy = s.p.y * S - y, near = Math.abs(dx) + Math.abs(dy) < 170, held = s.raid && s.raid.held[t.who] > 0;
    person(x, y, near ? Math.atan2(dy, dx) : [1.57, 0.2, 1.57, 2.9][Math.floor(now / 4200 + t.who * 1.7) % 4], { coat: p.coat, skin: '#e8bd97', hair: p.hair, look: EXTRA[t.who], step: held ? 0.8 : 0, phase: now / 70, sway: held ? Math.sin(now / 60) * 0.1 : 0, nod: Math.sin(now / 1500 + t.who) * 0.05, t: now });
    if (s.raid && s.raid.bitten.includes(t.who)) mark('✕', x, y, '#ff7a5a'); else if (held) mark('!', x, y, '#ffd24a'); tag(p.name, x, y);
  }

  // ---- Sun and lamps
  const sun = s => { const k = Math.min(1, s.clock / colony.DAY); return { k, dx: -1.15 + k * 2.6, dy: 0.34, a: 0.34 * Math.min(1, (1 - k) * 5) }; };
  function shadows(s, trees, people, w0) {
    const { dx, dy, a } = sun(s); if (a < 0.01) return;
    g.fillStyle = 'rgba(18,24,58,' + a + ')'; g.beginPath(); // one path, so overlaps do not darken twice
    map.buildings.forEach(b => { const x0 = b.x * S, y0 = b.y * S, x1 = x0 + b.w * S, y1 = y0 + b.h * S, h = b.color === 'glass' ? 26 : WALL_H + 14, X = dx * h, Y = dy * h; const p = X >= 0 ? [x0, y0, x1, y0, x1 + X, y0 + Y, x1 + X, y1 + Y, x0 + X, y1 + Y, x0, y1] : [x0, y0, x1, y0, x1, y1, x1 + X, y1 + Y, x0 + X, y1 + Y, x0 + X, y0 + Y]; g.moveTo(p[0], p[1]); for (let i = 2; i < 12; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); });
    const blob = (x, y, r, b, rot) => { g.moveTo(x + r * Math.cos(rot), y + r * Math.sin(rot)); g.ellipse(x, y, r, b, rot, 0, TAU); };
    const ang = Math.atan2(dy, dx), len = Math.hypot(dx, dy);
    trees.forEach(([x, y]) => { blob(x + dx * 22, y + dy * 22, 22 * len, 5, ang); blob(x + dx * 62, y + dy * 62, 24 + 18 * len, 25, ang); });
    people.forEach(([x, y, h]) => blob(x + dx * h / 2, y + dy * h / 2, h * len / 2 + 4, 8, ang)); g.fill();
  }
  let dark;
  function light(s, now, w, h, cx, cy, vw, vh) {
    dark = dark || document.createElement('canvas'); const q = 0.25, dw = Math.ceil(vw * q), dh = Math.ceil(vh * q);
    if (dark.width !== dw || dark.height !== dh) { dark.width = dw; dark.height = dh; }
    const c = dark.getContext('2d'), k = sun(s).k, day = k < 0.2 ? mix([255, 232, 208], [255, 252, 240], k * 5) : k < 0.6 ? mix([255, 252, 240], [255, 220, 172], (k - 0.2) * 2.5) : k < 0.82 ? mix([255, 220, 172], [226, 172, 156], (k - 0.6) / 0.22) : mix([226, 172, 156], s.raid ? [84, 92, 150] : [112, 118, 176], (k - 0.82) / 0.18);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.fillStyle = day; c.fillRect(0, 0, dw, dh);
    for (let i = 0; i < 4; i++) { const X = ((i * 900 + now / 60) % 3600 - 300 - cx * 0.9 % 3600 + 3600) % 3600 * q, Y = ((i * 640 + 200) - cy * 0.9 % 2400 + 2400) % 2400 * q, R = 420 * q, f = c.createRadialGradient(X, Y, 0, X, Y, R); f.addColorStop(0, 'rgba(60,80,130,' + 0.2 * (1 - k) + ')'); f.addColorStop(1, 'rgba(60,80,130,0)'); c.fillStyle = f; c.fillRect(X - R, Y - R, R * 2, R * 2); } // cloud shadows
    c.globalCompositeOperation = 'lighter';
    const glow = (x, y, r, col, a) => { const X = (x * S - cx) * q, Y = (y * S - cy) * q, R = r * S * q; if (a <= 0 || X < -R || Y < -R || X > dw + R || Y > dh + R) return; const f = c.createRadialGradient(X, Y, 0, X, Y, R); f.addColorStop(0, 'rgba(' + col + ',' + a + ')'); f.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = f; c.fillRect(X - R, Y - R, 2 * R, 2 * R); };
    const eve = Math.max(0, (k - 0.55) / 0.45); glow(s.p.x, s.p.y - 0.5, 4.5, '255,236,200', 0.08 + eve * 0.3);
    map.things.forEach(t => { const [x, y] = centre(t); if (t.kind === 'stove') glow(x, y - 0.4, 5 + Math.sin(now / 130 + t.id) * 0.2, '255,170,80', 0.15 + eve * 0.6); else if (t.kind === 'bench' && s.powered) glow(x, y - 0.5, 5, '255,240,190', 0.4); else if (t.kind === 'table') glow(x, y, 4, '255,190,110', 0.1 + eve * 0.4); });
    if (colony.home(s).length) [[10, 33.2], [16.5, 33.2]].forEach(([x, y]) => glow(x, y, 2.6, '255,196,110', eve * 0.7));
    g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.drawImage(dark, 0, 0, w, h); g.globalCompositeOperation = 'source-over';
  }

  function frame(canvas, s, now) {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    const zoom = Math.max(1, Math.min(1.8, w / 1150)), r = Math.min(root.devicePixelRatio || 1, 2.2 / zoom);
    const want = Math.round(zoom * r * CH * S) / (CH * S); // whole-pixel chunks, so no seams
    if (want !== scale) { scale = want; THEN.clear(); chunks.clear(); }
    const pw = Math.round(w * r), ph = Math.round(h * r); if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    g = canvas.getContext('2d'); over = [];
    const vw = pw / scale, vh = ph / scale, p = s.p, cam = (at, v, m) => Math.round(Math.max(0, Math.min(Math.max(0, m - v), at - v / 2)) * scale) / scale;
    const cx = cam(p.x * S, vw, W * S), cy = cam(p.y * S - 14, vh, H * S), on = (x, y, m) => x * S > cx - m && x * S < cx + vw + m && y * S > cy - m && y * S < cy + vh + m;
    const within = (b, x, y) => x > b.x && y > b.y && x < b.x + b.w && y < b.y + b.h, open = b => b.color === 'glass' || within(b, p.x, p.y) || (s.raid && b.name === 'Your house');
    const shut = map.buildings.filter(b => !open(b)), covered = (x, y) => shut.some(b => within(b, x, y)), px = CH * S;
    const floor = () => { g.setTransform(1, 0, 0, 1, 0, 0); for (let iy = Math.floor(cy / px); iy * px < cy + vh; iy++) for (let ix = Math.floor(cx / px); ix * px < cx + vw; ix++) if (ix >= 0 && iy >= 0) g.drawImage(chunk(ix, iy), Math.round((ix * px - cx) * scale), Math.round((iy * px - cy) * scale)); g.setTransform(scale, 0, 0, scale, -cx * scale, -cy * scale); };

    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#1d2b22'; g.fillRect(0, 0, pw, ph); floor();
    const x0 = Math.floor(cx / S) - 2, y0 = Math.floor(cy / S) - 1, x1 = x0 + vw / S + 5, y1 = y0 + vh / S + 5, trees = [], list = [], add = (y, f) => list.push([y, f]);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const k = map.get(x, y), q = hash(x, y); if (x < 0 || y < 0 || x >= W || y >= H) continue;
      if (k === T.WATER && q < 0.6) { const f = (now / 2600 + q * 9) % 1; g.globalAlpha = Math.sin(f * Math.PI) * 0.6; line(g, x * S + 6 + q * 22, y * S + f * 40, x * S + 18 + q * 22, y * S + f * 40, 2, '#b5e0e0'); if (q < 0.12) dot(g, x * S + 30, y * S + 14, 1.6, '#fff'); g.globalAlpha = 1; }
      else if (k === T.TREE) trees.push([x * S + 20, y * S + 30, x, y, q]);
      else if (k === T.TALL) add(y + 1, () => tall(x, y, now, p));
      else if (k === T.HEDGE) add(y + 1, () => hedge(x, y));
      else if (k === T.FENCE) add(y + 0.7, () => fence(x, y));
      else if (k === T.BRIDGE) { if (map.get(x, y - 1) !== T.BRIDGE) add(y + 0.1, () => { line(g, x * S, y * S - 16, x * S + S, y * S - 16, 4, '#9a7448'); if (x % 2) box(g, x * S + 16, y * S - 20, 6, 24, '#7a5835', 1); }); if (map.get(x, y + 1) !== T.BRIDGE) add(y + 1, () => { line(g, x * S, y * S + 26, x * S + S, y * S + 26, 4, '#b58a58'); if (x % 2) box(g, x * S + 16, y * S + 22, 6, 22, '#8f683f', 1); }); }
    }
    const folk = [[p.x * S, p.y * S, 48]]; s.z.forEach(o => { if (on(o.x, o.y, 90) && !covered(o.x, o.y)) folk.push([o.x * S, o.y * S, 50]); });
    map.things.forEach(t => { if (!on(t.x, t.y, 90) || !usable(s, t) && t.kind !== 'box' && t.kind !== 'plant') return; const [a, b] = centre(t); if (t.kind === 'person') folk.push([a * S, b * S, 48]); else if (t.look === 'car') { folk.push([a * S - 18, b * S + 10, 40], [a * S + 18, b * S + 10, 40]); } else if (t.kind === 'plant' && t.item !== 'mushroom') folk.push([a * S, b * S + 8, t.item === 'apple' ? 56 : 30]); });
    map.signs.forEach(b => { if (on(b.x, b.y, 90)) folk.push([(b.x + 0.5) * S, (b.y + 0.8) * S, 60]); });
    map.scenery.forEach(q => { const u = decor.rise(q); if (u > 9 && q.look !== 'bunting' && on(q.x + q.w / 2, q.y, 260)) for (let i = 0; i < q.w; i++) folk.push([(q.x + i + 0.5) * S, (q.y + q.h - 0.35) * S, Math.min(150, u + 20)]); });
    shadows(s, trees, folk.filter(([x, y]) => !map.buildings.some(b => within(b, x / S, y / S))));
    map.buildings.forEach(b => { if (!open(b) || !on(b.x + b.w / 2, b.y + b.h / 2, b.w * 25 + 400)) return; g.save(); g.beginPath(); g.rect(b.x * S, b.y * S, b.w * S, b.h * S); g.clip(); floor(); g.restore(); });
    map.scenery.forEach(q => { if (q.flat && on(q.x + 1, q.y, 130)) decor.draw(q, now); });
    const t = s.target != null && map.things[s.target];
    if (t) { const [tx, ty] = centre(t), R = map.wide(t) ? 47 : 25; g.strokeStyle = '#ffe9a8'; g.lineWidth = 3; g.beginPath(); g.ellipse(tx * S, ty * S + 7, R + Math.sin(now / 250) * 1.5, R * 0.52, 0, 0, TAU); g.stroke(); }

    trees.forEach(([x, y, i, j, q]) => add(y / S, () => { const under = o => Math.abs(o.x * S - x) < 46 && o.y * S < y + 2 && o.y * S > y - 108, hide = under(p) || s.z.some(under); g.globalAlpha = hide ? 0.38 : 1; g.save(); g.translate(x, y); g.transform(1, 0, Math.sin(now / 1500 + i + j * 0.5) * 0.018, 1, 0, 0); g.drawImage(tree(Math.floor(q * 997) % 8), -58, -126, 116, 140); g.restore(); g.globalAlpha = 1; }));
    map.things.forEach(o => {
      if (!on(o.x, o.y, 100) || covered(o.x + 0.5, o.y + 0.5) && o.kind !== 'gate') return;
      if (o.kind === 'person' || o.kind === 'mate') { if (usable(s, o)) add(o.y + 0.5, () => friend(s, o, now)); }
      else if (o.kind === 'gate') { if (s.done[o.id] || (o.needs === 'hand' || o.needs === 'lanyard') && covered(o.x + 0.5, o.y + 0.5)) return; add(o.y + 1.02, () => gate(o)); }
      else add(o.y + (o.kind === 'bed' ? 0.15 : 0.6), () => thing(s, o, now));
    });
    map.things.forEach(o => { if (o.hides && !s.done[o.id] && !covered(o.hides.x + 1, o.hides.y + 1)) add(o.hides.y + o.hides.h + 0.01, () => box(g, o.hides.x * S, o.hides.y * S - MID_H, o.hides.w * S, o.hides.h * S + MID_H, '#161c1b')); }); // unseen until opened
    map.props.forEach(o => { if (on(o.x, o.y, 120) && !covered(o.x + 0.5, o.y + 0.5)) add(o.y + 0.7, () => prop(o)); });
    map.scenery.forEach(q => {
      const u = decor.rise(q); if (q.flat || covered(q.x + 0.5, q.y + 0.5) || !on(q.x + q.w / 2, q.y + q.h / 2 - u / 80, q.w * 20 + u / 2 + 60)) return;
      add(q.y + q.h - 0.2, () => { const m = decor.reach(q) / S, under = o => u > 60 && o.x > q.x - m && o.x < q.x + q.w + m && o.y < q.y + q.h - 0.2 && o.y > q.y - u / S; g.globalAlpha = under(p) || s.z.some(under) ? 0.42 : 1; decor.draw(q, now); g.globalAlpha = 1; });
    });
    decor.animals(s, now, on, add);
    map.signs.forEach(b => { if (on(b.x, b.y, 130)) add(b.y + 0.8, () => sign(b)); });
    if (on(12, 9, 160)) add(10, climbing);
    map.buildings.forEach(b => {
      if ((b.x + b.w) * S < cx - 30 || b.x * S > cx + vw + 30 || (b.y + b.h) * S < cy || b.y * S - WALL_H - 180 > cy + vh) return;
      if (b.color === 'glass') { add(b.y + b.h, () => { g.globalAlpha = within(b, p.x, p.y) ? 0.45 : 1; outside(b); g.globalAlpha = 1; }); return; }
      if (open(b)) { for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) if (map.get(x, y) === T.WALL) add(y + (y === b.y ? 0.9 : 1), () => wallTile(b, x, y)); return; }
      const behind = p.x > b.x - 0.6 && p.x < b.x + b.w + 0.6 && p.y <= b.y + 0.2 && p.y > b.y - 2.6;
      add(b.y + b.h, () => { g.globalAlpha = behind ? 0.4 : 1; outside(b); sideDoors(b); g.globalAlpha = 1; if (b.name === 'Your house') for (let i = 0; i < 5; i++) { const f = (now / 4200 + i / 5) % 1; dot(g, b.x * S + b.w * S * 0.74 + 14 + f * 26 + Math.sin(f * 7 + i) * 4, b.y * S - 30 - f * 78, 5 + f * 10, 'rgba(235,232,224,' + 0.34 * Math.sin(f * Math.PI) + ')'); } });
      b.doors.forEach(([x, y]) => { if (y === b.y && !b.doors.some(d => d[1] === y && d[0] === x - 1) && Math.hypot(x - p.x, y - p.y) < 8) over.push(() => { const X = (x + 0.5) * S, Y = b.y * S - WALL_H - 22 + Math.sin(now / 300) * 2; box(g, X - 24, Y - 14, 48, 19, '#f2e6cc', 4); poly(g, '#f2e6cc', X - 6, Y + 4, X + 6, Y + 4, X, Y + 12); g.fillStyle = '#4a3322'; g.font = '600 13px Georgia, serif'; g.textAlign = 'center'; g.fillText('Door', X, Y); g.textAlign = 'left'; }); });
    });
    s.z.forEach(o => {
      if (!on(o.x, o.y, 80)) return; const x = o.x * S, y = o.y * S, down = o.stun > 0, hid = covered(o.x, o.y), chase = o.mode === 'chase', busy = chase || o.raid, named = o.who != null && map.people[o.who], rest = Math.hypot(o.tx - o.x, o.ty - o.y) < 0.3 || o.mode === 'stare' || o.wait > 0;
      if (!hid) { add(o.y, () => person(x, y, Math.atan2(o.dy, o.dx), { coat: o.coat ? ['#eef0ea', '#b9c2bb'] : named ? named.coat : COATS[o.id % 5], skin: '#a9bd9c', hair: o.coat ? '#7a5a3a' : named ? named.hair : HAIR[o.id % 4], look: o.coat ? 'coat' : named ? EXTRA[o.who] : '', torn: true, trousers: ['#4a4a45', '#3f4650', '#55483b'][o.id % 3], step: down || rest ? 0.12 : busy ? 0.9 : 0.6, phase: now / (busy ? 130 : 260) + o.id * 2, lean: busy ? 0.12 : 0.05, sway: down ? Math.sin(now / 70) * 0.16 : Math.sin(now / (busy ? 260 : 620) + o.id) * 0.07, reach: busy && !down ? 7 : 0 })); if (named) tag(named.name, x, y); }
      if (hid && !chase) return;
      if (down) mark('∗', x, y, '#fff'); else if (chase) mark('!', x, y, '#ffb04a'); else if (o.mode === 'stare') { mark('?', x, y, '#ffe9b0'); over.push(() => ring(g, x, y - 72, 13, 3, '#ffb04a', -TAU / 4 + TAU * Math.min(1, (o.notice || 0) / TUNE.notice))); } else if (o.mode === 'look') mark('?', x, y, '#ffe9b0');
    });
    const go = p.moving > 0.2;
    add(p.y + 0.01, () => {
      if (p.running) for (let i = 1; i < 5; i++) { const f = (now / 320 + i / 4) % 1; oval(g, p.x * S - p.fx * (6 + f * 26), p.y * S - p.fy * (6 + f * 20) - f * 8, 4 + f * 6, 3 + f * 4, 'rgba(214,200,164,' + 0.4 * (1 - f) + ')'); }
      g.globalAlpha = p.hidden ? 0.62 : 1; person(p.x * S, p.y * S, Math.atan2(p.fy, p.fx), { coat: p.hurt > 0 ? ['#f0705a', '#a83828'] : ['#e39a42', '#a8641f'], skin: '#efcaa4', hair: '#4a2f20', pack: true, step: go ? (p.running ? 1.15 : p.sneaking ? 0.55 : 0.85) : 0, phase: now / (p.running ? 62 : p.sneaking ? 170 : 95), lean: p.running ? 0.16 : 0, crouch: p.sneaking, reach: p.shove > 0 ? 9 : 0, sway: p.held > 0 ? Math.sin(now / 45) * 0.1 : go ? 0 : Math.sin(now / 1300) * 0.012, t: now }); g.globalAlpha = 1;
    });
    if (s.noise && s.noise.can) add(s.noise.y, () => { const X = s.noise.x * S, Y = s.noise.y * S; foot(X, Y + 5, 7); box(g, X - 4, Y - 8, 8, 12, '#d7dcd9', 2); box(g, X - 4, Y - 4, 8, 4, '#c65c43'); g.strokeStyle = '#fff8'; g.lineWidth = 2; const R = 10 + (now / 8) % 60; g.beginPath(); g.ellipse(X, Y, R, R * 0.5, 0, 0, TAU); g.stroke(); });
    list.sort((a, b) => a[0] - b[0]).forEach(i => i[1]());
    if (s.alarm && now % 800 < 400) { const X = s.alarm.x * S, Y = (s.alarm.y - 1) * S; dot(g, X + 38, Y - 4, 15, '#ffd98a99'); dot(g, X - 38, Y - 4, 15, '#ff6a4a99'); g.strokeStyle = '#ffd98a88'; g.lineWidth = 3; g.beginPath(); g.ellipse(X, Y, 60 + now % 400 / 4, 32 + now % 400 / 8, 0, 0, TAU); g.stroke(); }

    g.setTransform(r, 0, 0, r, 0, 0); light(s, now, w, h, cx, cy, vw, vh);
    const late = s.clock > colony.DAY * 0.72;
    for (let i = 0; i < 30; i++) { // pollen and falling leaves, then fireflies
      const q = hash(i, 5), leaf = i < 9 && !late, u = ((q * 1.7 + now / (26000 + i * 900) - cx / 2400) % 1 + 1) % 1, v = ((hash(5, i) + (leaf ? now / 21000 : Math.sin(now / 4000 + i) * 0.04) - cy / 1800) % 1 + 1) % 1;
      if (leaf) oval(g, u * w + Math.sin(now / 700 + i) * 14, v * h, 4.4, 2.2, ['#d99a4acc', '#b9c263cc', '#c9763fcc'][i % 3], now / 500 + i); else dot(g, u * w, v * h, late ? 2 : 1.5, late ? 'rgba(220,255,140,' + (0.35 + 0.35 * Math.sin(now / 400 + i * 2)) + ')' : 'rgba(255,250,215,0.4)');
    }
    g.setTransform(scale, 0, 0, scale, -cx * scale, -cy * scale); over.forEach(f => f());
    if (t && s.search) { const [tx, ty] = centre(t); g.strokeStyle = '#fff'; g.lineWidth = 6; const R = map.wide(t) ? 47 : 27; g.beginPath(); g.ellipse(tx * S, ty * S + 7, R, R * 0.52, 0, -TAU / 4, -TAU / 4 + TAU * s.search.t / TUNE.search); g.stroke(); }
    g.setTransform(r, 0, 0, r, 0, 0);
    const v = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.45, w / 2, h / 2, Math.max(w, h) * 0.75);
    v.addColorStop(0, '#0000'); v.addColorStop(1, p.hurt > 0 ? '#8a1a10bb' : '#14100c70'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  }
  root.Draw = { frame };
})(globalThis);
