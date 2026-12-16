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
    [T.WATER]: [[34, 88, 104], [52, 118, 128]], [T.FENCE]: [[104, 78, 50], [132, 100, 64]], [T.HEDGE]: [[60, 84, 48], [84, 104, 54]], [T.RUBBLE]: [[72, 74, 76], [98, 94, 88]]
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
      const south = map.get(x, y + 1) !== T.WALL;
      box(c, X, Y, S + 0.5, S + 0.5, '#4d4640'); box(c, X, Y, S + 0.5, 4, '#6b625a');
      if (south) {
        box(c, X, Y + 18, S + 0.5, 22, '#9b8468'); line(c, X, Y + 18, X + S, Y + 18, 2, '#c2ab8a');
        for (let i = 0; i < 2; i++) { line(c, X, Y + 26 + i * 8, X + S, Y + 26 + i * 8, 1, '#6f5c46'); line(c, X + 10 + i * 18, Y + 19 + i * 8, X + 10 + i * 18, Y + 26 + i * 8, 1, '#6f5c46'); }
      }
      return;
    } else return;
    if (map.get(x, y - 1) === T.WALL) { const f = c.createLinearGradient(0, Y, 0, Y + 16); f.addColorStop(0, '#0006'); f.addColorStop(1, '#0000'); c.fillStyle = f; c.fillRect(X, Y, S + 0.5, 16); }
  }

  function prop(c, p) {
    const x = p.x * S, y = p.y * S, w = p.w * S, h = p.h * S;
    box(c, x + 4, y + 7, w - 4, h - 4, '#0004', 4);
    if (p.look === 'bed') { box(c, x + 2, y + 3, w - 4, h - 6, '#6f4c32', 4); box(c, x + 5, y + 6, w - 10, h - 12, '#e9e2d0', 4); box(c, x + 27, y + 6, w - 32, h - 12, '#6f8fa3', 4); box(c, x + 8, y + 10, 15, h - 20, '#fffaf0', 5); line(c, x + 33, y + 7, x + 33, y + h - 7, 3, '#a9c2cf'); }
    else if (p.look === 'sofa') { box(c, x + 2, y + 3, w - 4, h - 5, '#7d4a3f', 8); box(c, x + 9, y + 13, w / 2 - 11, h - 18, '#a3665a', 5); box(c, x + w / 2 + 2, y + 13, w / 2 - 11, h - 18, '#a3665a', 5); }
    else if (p.look === 'table') { box(c, x + 1, y + 2, w - 2, h - 4, '#6d4a2d', 6); box(c, x + 3, y + 3, w - 6, h - 9, '#a3744a', 5); line(c, x + 8, y + 13, x + w - 8, y + 13, 1, '#835a37'); line(c, x + 8, y + 22, x + w - 8, y + 22, 1, '#835a37'); }
    else if (p.look === 'aisle') { box(c, x, y + 6, w, h - 12, '#575c5e', 3); for (let i = 0; i < w / 10 - 1; i++) if (hash(i, p.x) < 0.65) box(c, x + 4 + i * 10, y + 10 + (i % 2) * 9, 7, 8, ['#c65c43', '#d7ae4c', '#5d93a4', '#8fae5c'][i % 4], 1); }
    else if (p.look === 'pallet') { box(c, x + 2, y + 3, w - 4, h - 6, '#8c673f', 2); for (let i = 0; i < 3; i++) { box(c, x + 4 + i * 25, y + 5, 22, h - 12, i % 2 ? '#b88d58' : '#a67c4b', 2); line(c, x + 6 + i * 25, y + 8, x + 23 + i * 25, y + h - 10, 2, '#7d5c37'); } }
    else { box(c, x + 1, y + 3, w - 2, h - 6, '#78868a', 3); box(c, x + 3, y + 5, w - 6, h - 14, '#dbe3df', 2); box(c, x + 10, y + 9, 20, 12, '#2c3d43', 2); box(c, x + 12, y + 11, 16, 8, '#4f7780', 1); dot(c, x + 48, y + 16, 5, '#8ac0a6'); box(c, x + 58, y + 9, 11, 14, '#fffdf2', 1); }
  }

  function shade(c, b) { const d = b.color === 'glass' ? '#0000002b' : '#0000004d'; c.fillStyle = d; c.beginPath(); const x = b.x * S, y = b.y * S, w = b.w * S, h = b.h * S, k = 26; c.moveTo(x, y + h); c.lineTo(x + k, y + h + k); c.lineTo(x + w + k, y + h + k); c.lineTo(x + w + k, y + k); c.lineTo(x + w, y); c.lineTo(x + w, y + h); c.fill(); }

  function playground(c) {
    const x = 11 * S, y = 8 * S, red = '#b65a3f';
    oval(c, 16 * S + 4, 13 * S + 6, 62, 46, '#0003'); oval(c, 16 * S, 13 * S, 62, 46, '#8a6a44'); oval(c, 16 * S, 13 * S, 54, 38, '#d9bf86'); box(c, 16 * S - 14, 13 * S - 6, 16, 12, '#4f86a0', 3); dot(c, 16 * S + 22, 13 * S + 8, 6, '#c9503a');
    line(c, x + 14, y + 74, x + 110, y + 74, 8, '#0003');
    line(c, x, y, x - 8, y + 66, 6, red); line(c, x, y, x + 8, y + 66, 6, red); line(c, x + 96, y, x + 88, y + 66, 6, red); line(c, x + 96, y, x + 104, y + 66, 6, red); line(c, x, y, x + 96, y, 7, '#d4785a');
    [[30, 44], [64, 30]].forEach(([a, b]) => { line(c, x + a - 6, y, x + a - 6, y + b, 1.5, '#ddd'); line(c, x + a + 6, y, x + a + 6, y + b, 1.5, '#ddd'); box(c, x + a - 9, y + b, 18, 5, '#3d4a52', 2); });
  }

  function chunk(ix, iy) {
    const name = ix + ',' + iy; let cv = THEN.get(name);
    if (cv) { THEN.delete(name); THEN.set(name, cv); return cv; }
    cv = document.createElement('canvas'); cv.width = cv.height = Math.round(CH * S * scale);
    const c = cv.getContext('2d'), x0 = ix * CH, y0 = iy * CH;
    c.scale(scale, scale); c.translate(-x0 * S, -y0 * S);
    const each = f => { for (let y = y0 - 2; y < y0 + CH + 2; y++) for (let x = x0 - 2; x < x0 + CH + 2; x++) f(x, y, map.get(x, y)); };
    each((x, y, t) => ground(c, x, y, t)); each((x, y, t) => edges(c, x, y, t, true)); each((x, y, t) => edges(c, x, y, t));
    playground(c);
    for (let i = 0; i < 6; i++) box(c, (36 + i * 2.6) * S, 63 * S, 4, 2 * S, '#e0dccb88');
    each((x, y, t) => { if (t === T.TREE) oval(c, x * S + 34, y * S + 36, 27, 19, '#0000003d', 0.6); });
    map.buildings.forEach(b => shade(c, b));
    each((x, y, t) => indoors(c, x, y, t));
    box(c, 12.1 * S, 26.6 * S, 4 * S, 2.8 * S, '#8c4a3f', 4); box(c, 12.3 * S, 26.8 * S, 3.6 * S, 2.4 * S, '#b06a52', 3); box(c, 12.6 * S, 27.1 * S, 3 * S, 1.8 * S, '#c98d66', 3); // your rug
    map.props.forEach(p => prop(c, p));
    each((x, y, t) => {
      const X = x * S, Y = y * S;
      if (t === T.FENCE) {
        const side = map.get(x, y - 1) === T.FENCE || map.get(x, y + 1) === T.FENCE, flat = map.get(x - 1, y) === T.FENCE || map.get(x + 1, y) === T.FENCE;
        line(c, X + 4, Y + 37, X + 38, Y + 37, 4, '#0003');
        if (flat) { line(c, X, Y + 15, X + S, Y + 15, 4, '#9c8058'); line(c, X, Y + 27, X + S, Y + 27, 4, '#9c8058'); for (let i = 0; i < 3; i++) box(c, X + 4 + i * 13, Y + 6, 7, 28, i % 2 ? '#c2a375' : '#b49566', 2); }
        else if (side) { line(c, X + 20, Y, X + 20, Y + S, 5, '#9c8058'); box(c, X + 16, Y + 10, 8, 18, '#c2a375', 2); }
      }
      if (t === T.HEDGE) { oval(c, X + 24, Y + 28, 22, 17, '#0003'); for (let i = 0; i < 6; i++) dot(c, X + 6 + hash(x * 6 + i, y) * 28, Y + 6 + hash(x, y * 6 + i) * 26, 11, ['#35592f', '#44703a', '#568446'][i % 3]); }
    });
    THEN.set(name, cv);
    if (THEN.size > 60) THEN.delete(THEN.keys().next().value);
    return cv;
  }

  const LEAF = [['#2c4a2c', '#3f6a38', '#5c8a48', '#7ba65a'], ['#3a4f28', '#587235', '#7c9645', '#a3b85a'], ['#5a3f22', '#8d5f2c', '#bd8138', '#dba650'], ['#28463a', '#386350', '#4f8468', '#74a684']];
  function tree(v) {
    const name = 'tree' + v; let cv = THEN.get(name);
    if (cv) return cv;
    cv = document.createElement('canvas'); cv.width = cv.height = Math.round(90 * scale);
    const c = cv.getContext('2d'), L = LEAF[[0, 0, 1, 3, 0, 2, 1, 3][v]]; c.scale(scale, scale); c.translate(45, 45);
    [[0, 31, 0], [1, 27, 1], [2, 19, 2], [3, 10, 3]].forEach(([k, r, n]) => {
      for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + v, d = r * (0.62 + hash(i + v * 13, n) * 0.4); dot(c, Math.cos(a) * d - k * 3, Math.sin(a) * d - k * 3.5, 11 - k * 1.6, L[k]); }
      dot(c, -k * 3, -k * 3.5, r * 0.8, L[k]);
    });
    THEN.set(name, cv); return cv;
  }

  function roof(b) {
    const name = 'roof' + b.x + ',' + b.y; let cv = THEN.get(name); const w = b.w * S, h = b.h * S;
    if (!cv) {
      cv = document.createElement('canvas'); cv.width = Math.round(w * scale); cv.height = Math.round(h * scale);
      const c = cv.getContext('2d'); c.scale(scale, scale);
      if (b.color === 'glass') {
        box(c, 5, 5, w - 10, h - 14, '#a9dcd048', 4); box(c, 5, 5, w / 2 - 5, h - 14, '#e4fff61c', 4);
        for (let i = 5; i < w; i += 43) line(c, i, 5, i, h - 9, 3, '#edf7efbb'); for (let i = 5; i < h; i += 61) line(c, 5, i, w - 5, i, 2, '#edf7ef99');
        line(c, w / 2, 5, w / 2, h - 9, 5, '#f7fff9cc'); for (let i = 0; i < 5; i++) line(c, 20 + hash(i, b.x) * (w - 60), 30 + hash(b.y, i) * (h - 90), 40 + hash(i, b.x) * (w - 60), 14 + hash(b.y, i) * (h - 90), 3, '#ffffff66');
      } else {
        c.beginPath(); c.roundRect(2, 2, w - 4, h - 14, 4); c.clip();
        const rgb = [1, 3, 5].map(i => parseInt(b.color.substr(i, 2), 16)), dark = rgb.map(v => v * 0.68), light = rgb.map(v => Math.min(255, v * 1.22 + 10));
        for (let j = 0; j * 13 < h; j++) for (let i = -1; i * 22 < w; i++) { // shingles, lighter on the side facing the sun
          const lit = j * 13 < h / 2 ? 0.62 : 0.22; box(c, i * 22 + (j % 2) * 11, j * 13, 21.4, 12.6, mix(dark, light, lit + (hash(i + b.x, j + b.y) - 0.5) * 0.3), 2);
        }
        box(c, 0, h / 2 - 7, w, 9, mix(rgb, [255, 240, 210], 0.35)); box(c, 0, h / 2 + 2, w, 4, '#0000003a');
        if (b.w < 14) { box(c, w * 0.72 + 5, h * 0.2 + 6, 28, 26, '#0005'); box(c, w * 0.72, h * 0.2, 28, 24, '#8d5b49', 2); box(c, w * 0.72 + 6, h * 0.2 + 5, 16, 13, '#2f2724', 2); }
        else for (let i = 0; i < 3; i++) { const a = w * (0.16 + i * 0.28), d = h * 0.17; box(c, a + 5, d + 6, 58, 34, '#0005'); box(c, a, d, 58, 34, '#b9c0bd', 3); for (let k = 0; k < 5; k++) line(c, a + 8 + k * 10, d + 6, a + 8 + k * 10, d + 28, 3, '#7d8785'); }
        for (let k = 0; k < 4; k++) { // ivy creeping in from the edges
          const a = hash(b.x + k, b.y) * w, top = k % 2; for (let i = 0; i < 26; i++) { const s = hash(i + k * 31, b.x); oval(c, a + (hash(i, b.y + k) - 0.5) * 100 * (1 - s * 0.6), top ? h - 14 - s * 62 : s * 56, 6.5, 4.5, ['#3f6a38', '#587f43', '#78a054'][i % 3], i); }
        }
      }
      THEN.set(name, cv);
    }
    g.drawImage(cv, b.x * S, b.y * S, w, h);
    if (b.color === 'glass') return;
    const X = b.x * S + w / 2, Y = b.y * S + h / 2 + 34; g.font = '600 19px Georgia, serif'; g.textAlign = 'center';
    const tw = g.measureText(b.name).width; box(g, X - tw / 2 - 11, Y - 19, tw + 22, 27, '#221d18bb', 4); g.fillStyle = '#f8efd9'; g.fillText(b.name, X, Y); g.textAlign = 'left';
  }
  function doorway(b, x, y) {
    const X = x * S, Y = y * S, lab = b.name === 'Halden Institute';
    box(g, X, Y, S, S, lab ? '#c3ccc7' : '#b48a5a'); box(g, X + 7, Y + 11, S - 14, S - 22, lab ? '#7c8c88' : '#7f4f3d', 3);
    if (y === b.y || y === b.y + b.h - 1) { line(g, X + 1, Y, X + 1, Y + S, 4, '#e9dcc0'); line(g, X + S - 1, Y, X + S - 1, Y + S, 4, '#e9dcc0'); } else { line(g, X, Y + 1, X + S, Y + 1, 4, '#e9dcc0'); line(g, X, Y + S - 1, X + S, Y + S - 1, 4, '#e9dcc0'); }
  }
  function gate(t) {
    t.tiles.forEach(([a, b]) => {
      const X = a * S, Y = b * S;
      if (t.needs === 'crowbar') { box(g, X, Y, S, S, '#3e2f22'); [[7, 31], [31, 7], [19, 21]].forEach(([p, q], i) => { line(g, X + 3, Y + p + 2, X + 37, Y + q + 2, 9, '#0005'); line(g, X + 3, Y + p, X + 37, Y + q, 9, ['#a27a48', '#b98f5e', '#93693c'][i]); dot(g, X + 5, Y + p, 1.6, '#444'); dot(g, X + 35, Y + q, 1.6, '#444'); }); }
      else { const on = t.needs !== 'battery'; box(g, X, Y, S, S, '#4c5a5e'); box(g, X + 4, Y + 3, S - 8, S - 6, '#73858a', 3); line(g, X + 20, Y + 4, X + 20, Y + 36, 2, '#3f4b4f'); dot(g, X + 10, Y + 20, 8, on ? '#65e08a33' : '#d0483a33'); dot(g, X + 10, Y + 20, 3.5, on ? '#7df0a0' : '#d0483a'); if (t.needs === 'lanyard') map.lock.slice().sort().forEach((k, i) => { dot(g, X + 28, Y + 10 + i * 10, 4, FRUIT[k][0]); dot(g, X + 27, Y + 9 + i * 10, 2, FRUIT[k][1]); }); }
    });
  }

  const TOMATO = colony.STRAINS, FRUIT = { redcoat: ['#b83826', '#ee6a4c'], goldie: ['#d79a1f', '#ffd863'], stripe: ['#7d3b2c', '#8fae4a'], apple: ['#ad2f2f', '#e8665a'], frostberry: ['#7ba6d6', '#d8ecff'], sunleaf: ['#e0a526', '#ffe07a'], mushroom: ['#a9764e', '#e2b98c'] };
  function garden(s, t, x, y, now) {
    const b = s.beds[t.id]; box(g, x - 25, y - 17, 54, 40, '#0003', 5); box(g, x - 27, y - 20, 54, 40, '#7c5a36', 5); box(g, x - 23, y - 16, 46, 32, '#4f3522', 4);
    for (let i = 0; i < 3; i++) line(g, x - 18, y - 9 + i * 9, x + 18, y - 9 + i * 9, 2.5, '#654529');
    if (!b) return;
    const left = colony.ripeIn(s, t);
    if (!left) return plant({ grown: {}, time: 0 }, { kind: 'plant', id: t.id, item: b.k }, x, y, now);
    const n = left > 1 ? 4 : 8; [[-10, 3], [10, 3], [0, -5]].forEach(([a, c], i) => { const w = Math.sin(now / 800 + i) * 0.8; line(g, x + a, y + c + 5, x + a + w, y + c - n, 2.2, '#5f8a3c'); oval(g, x + a - n * 0.6 + w, y + c - n, n * 0.8, n * 0.45, '#74a552', 0.5); oval(g, x + a + n * 0.6 + w, y + c - n, n * 0.8, n * 0.45, '#8bbd60', -0.5); });
  }
  function friend(s, t, now) {
    const p = map.people[t.who], x = (t.x + 0.5) * S, y = (t.y + 0.5) * S, home = t.kind === 'mate', q = s.people[t.who];
    if (home) { box(g, x - 20, y - 6, 42, 24, '#0003', 5); box(g, x - 21, y - 9, 42, 24, p.coat[1], 5); box(g, x - 19, y - 7, 11, 20, '#efe7d4', 4); }
    if (home && q.fate === 'turned') { box(g, x + 6, y - 6, 13, 14, '#6a4b30', 3); tag(p.name + '’s things', x, y + 32); return; }
    const bit = s.raid && s.raid.bitten.includes(t.who), face = Math.abs(s.p.x * S - x) + Math.abs(s.p.y * S - y) < 180 ? Math.atan2(s.p.y * S - y, s.p.x * S - x) : 1.2 + Math.sin(now / 2600 + t.who * 2) * 0.7;
    person(x, y - 3, face, { coat: p.coat, skin: '#e3b892', hair: p.hair, step: 0, reach: 0 });
    if (bit) mark('✕', x, y, '#ff7a5a'); else if (s.raid && s.raid.held[t.who] > 0) mark('!', x, y, '#ffd24a'); tag(p.name, x, y + 30);
  }
  const SPOTS = [[-8, 3], [7, -5], [4, 9], [-3, -9]];
  function plant(s, t, x, y, now) {
    const ripe = usable(s, t), sway = Math.sin(now / 900 + t.id) * 1.2;
    const berry = (a, b, r) => { const [d, l] = FRUIT[t.item]; dot(g, x + a + sway, y + b, r, d); dot(g, x + a + sway - r * 0.25, y + b - r * 0.3, r * 0.55, l); };
    oval(g, x + 4, y + 8, 17, 10, '#0000003a');
    if (t.item === 'mushroom') { if (ripe) [[-8, 4, 7], [6, -2, 8], [3, 9, 5]].forEach(([a, b, r]) => { box(g, x + a - 2.5, y + b, 5, 8, '#efe0c4', 2); oval(g, x + a, y + b, r, r * 0.72, '#8b5a39'); oval(g, x + a - 1, y + b - 1.5, r * 0.8, r * 0.5, '#c98e5f'); dot(g, x + a - 2, y + b - 2, 1.4, '#fff3dc'); dot(g, x + a + 3, y + b, 1.1, '#fff3dc'); }); else dot(g, x, y, 3, '#8b7a5a'); return; }
    const big = t.item === 'apple' || t.item === 'frostberry', R = big ? 13 : 9, leaf = t.item === 'frostberry' ? ['#35614f', '#4d8268', '#74a98a'] : ['#335a2e', '#4d7f3e', '#74a552'];
    if (TOMATO.includes(t.item)) { line(g, x - 8, y + 14, x - 8, y - 18, 2.5, '#a98456'); line(g, x + 8, y + 14, x + 8, y - 18, 2.5, '#a98456'); }
    for (let k = 0; k < 3; k++) for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + t.id + k; oval(g, x + Math.cos(a) * (R - k * 3.5) + sway * k * 0.5, y + Math.sin(a) * (R - k * 3.5) - k * 2, big ? 8 : 6.5, big ? 6 : 4, leaf[k], a); }
    if (ripe) SPOTS.slice(0, t.item === 'sunleaf' ? 4 : big ? 4 : 3).forEach(([a, b]) => berry(a, b, t.item === 'frostberry' ? 3.8 : 5));
  }

  function car(t, x, y, done) {
    const [a, b] = [['#8f4a3c', '#b5654f'], ['#48697f', '#6b91a6'], ['#8c8253', '#b3a973']][t.id % 3];
    box(g, x - 37, y - 13, 80, 36, '#0005', 9); [[-25, -19], [16, -19], [-25, 14], [16, 14]].forEach(([p, q]) => box(g, x + p, y + q, 13, 6, '#1d1f20', 2));
    box(g, x - 39, y - 17, 78, 34, a, 9); box(g, x - 36, y - 14, 72, 24, b, 7); box(g, x - 19, y - 14, 40, 28, '#22343b', 5); box(g, x - 10, y - 13, 22, 26, a, 4); line(g, x - 15, y - 9, x - 13, y + 8, 2, '#8fb3bd'); line(g, x + 16, y - 9, x + 15, y + 5, 2, '#8fb3bd');
    box(g, x + 35, y - 13, 4, 7, '#f3e9b8', 1); box(g, x + 35, y + 6, 4, 7, '#f3e9b8', 1); box(g, x - 39, y - 13, 3, 7, '#c6402f', 1); box(g, x - 39, y + 6, 3, 7, '#c6402f', 1);
    oval(g, x + 27, y + 6, 6, 4, '#7c4a2a99', 0.5); oval(g, x - 29, y - 8, 7, 3, '#7c4a2a88', 1); if (done) box(g, x - 38, y - 11, 13, 22, '#17191a', 3);
  }
  function storage(t, x, y, done) {
    box(g, x - 14, y - 10, 34, 29, '#0004', 3);
    if (t.look === 'tent') { g.fillStyle = '#a65f2d'; g.beginPath(); g.moveTo(x - 24, y + 17); g.lineTo(x, y - 24); g.lineTo(x + 24, y + 17); g.fill(); g.fillStyle = '#cf8443'; g.beginPath(); g.moveTo(x - 24, y + 17); g.lineTo(x, y - 24); g.lineTo(x, y + 17); g.fill(); g.fillStyle = done ? '#201712' : '#5e3419'; g.beginPath(); g.moveTo(x - 9, y + 17); g.lineTo(x, y - 6); g.lineTo(x + 9, y + 17); g.fill(); return; }
    if (t.look === 'crate') { box(g, x - 17, y - 16, 34, 32, '#7a5631', 2); for (let i = 0; i < 3; i++) box(g, x - 15, y - 14 + i * 10, 30, 8.5, i % 2 ? '#b98e58' : '#a87e4b', 1); line(g, x - 13, y - 12, x + 13, y + 12, 4, '#8c653a'); }
    else if (t.look === 'shelf') { box(g, x - 18, y - 16, 36, 32, '#4b5053', 2); box(g, x - 15, y - 13, 30, 11, '#2d3133', 1); box(g, x - 15, y + 1, 30, 11, '#2d3133', 1); if (!done) for (let i = 0; i < 5; i++) { box(g, x - 13 + i * 6, y - 11, 4.5, 9, ['#c65c43', '#d7ae4c', '#5d93a4'][i % 3], 1); if (i % 2) box(g, x - 13 + i * 6, y + 3, 4.5, 9, '#8fae5c', 1); } return; }
    else { box(g, x - 17, y - 16, 34, 32, '#5c3d26', 3); box(g, x - 15, y - 14, 14, 27, '#936843', 2); box(g, x + 1, y - 14, 14, 27, '#936843', 2); box(g, x - 12, y - 10, 8, 19, '#7a5334', 1); box(g, x + 4, y - 10, 8, 19, '#7a5334', 1); dot(g, x - 3, y, 1.7, '#e3c77c'); dot(g, x + 3, y, 1.7, '#e3c77c'); }
    if (done) box(g, x - 12, y - 10, 24, 20, '#1b1512d9', 2);
  }
  function flame(x, y, now, k) { for (let i = 0; i < 4; i++) { const f = now / 110 + i * 1.7, h = (9 + Math.sin(f) * 3) * k; oval(g, x + (i - 1.5) * 3.2 * k + Math.sin(f) * 1.2, y - h * 0.4, 4 * k, h, ['#d9541e', '#f08a2c', '#f6a93a', '#e8691f'][i]); } oval(g, x, y, 4 * k, 6 * k, '#ffe89a'); }

  function thing(s, t, now) {
    const [cx, cy] = centre(t), x = cx * S, y = cy * S, done = s.done[t.id];
    if (t.kind === 'plant') plant(s, t, x, y, now);
    else if (t.kind === 'bed') garden(s, t, x, y, now);
    else if (t.kind === 'table') {
      box(g, x - 34, y - 13, 76, 34, '#0004', 5); box(g, x - 38, y - 18, 76, 36, '#6d4a2d', 6); box(g, x - 36, y - 17, 72, 30, '#a3744a', 5); line(g, x - 30, y - 7, x + 30, y - 7, 1, '#835a37'); line(g, x - 30, y + 3, x + 30, y + 3, 1, '#835a37');
      for (let i = -1; i < 2; i++) { dot(g, x + i * 22, y - 2, 8.5, '#e9e2d0'); dot(g, x + i * 22, y - 2, 5.5, '#f8f3e6'); }
    } else if (t.kind === 'look') { box(g, x - 14, y - 10, 34, 30, '#0004', 3); box(g, x - 17, y - 16, 34, 32, '#9aa8a5', 3); dot(g, x, y, 11, '#6f7d7a'); dot(g, x, y, 8, '#c9d2cd'); line(g, x - 13, y - 9, x + 13, y + 7, 4, '#b65a3f'); dot(g, x + 13, y + 7, 3.5, '#8c3f2a'); }
    else if (t.kind === 'box') (t.look === 'car' ? car : storage)(t, x, y, done);
    else if (t.kind === 'stove') {
      if (t.look === 'fire') { oval(g, x, y + 3, 22, 17, '#2a211a88'); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; oval(g, x + Math.cos(a) * 17, y + Math.sin(a) * 13 + 2, 5.5, 4.5, i % 2 ? '#8d8a82' : '#6f6c66'); } line(g, x - 9, y + 6, x + 9, y - 1, 5, '#5b3a22'); line(g, x + 9, y + 6, x - 9, y - 1, 5, '#6e482b'); flame(x, y, now, 1); for (let i = 0; i < 3; i++) { const p = (now / 1500 + i / 3) % 1; dot(g, x + Math.sin(p * 6 + i * 2) * 8, y - 14 - p * 44, 1.6, 'rgba(255,190,90,' + (1 - p) + ')'); } }
      else { box(g, x - 15, y - 12, 34, 33, '#0004', 3); box(g, x - 18, y - 18, 36, 36, '#b9b5a7', 4); box(g, x - 16, y - 16, 32, 26, '#e6e2d5', 3); dot(g, x - 7, y - 5, 6.5, '#3e3d3a'); dot(g, x + 8, y - 5, 6.5, '#3e3d3a'); flame(x - 7, y - 4, now, 0.45); dot(g, x + 8, y - 6, 5.5, '#8c4a3f'); dot(g, x + 8, y - 6, 4, '#d58a4d'); for (let i = 0; i < 3; i++) dot(g, x - 9 + i * 9, y + 14, 2, '#57544c'); }
    } else if (t.kind === 'note') {
      const bob = done ? 0 : Math.sin(now / 350) * 1.5; if (!done) dot(g, x, y, 17 + bob, '#fff3b03a');
      g.save(); g.translate(x, y - 2); g.rotate(0.18); box(g, -8, -9, 18, 22, '#0004', 1); box(g, -9, -11, 18, 22, done ? '#cdc3a5' : '#fff8de', 1); for (let i = 0; i < 4; i++) line(g, -5, -6 + i * 4.4, i === 3 ? 1 : 5, -6 + i * 4.4, 1.2, '#7b7159'); g.restore();
    } else if (t.kind === 'bench') {
      box(g, x - 35, y - 12, 78, 36, '#0004', 4); box(g, x - 39, y - 18, 78, 36, '#9aa8a5', 4); box(g, x - 37, y - 16, 74, 28, '#edf3ee', 3); 
      box(g, x - 31, y - 11, 22, 15, '#2c3d43', 2); box(g, x - 29, y - 9, 18, 11, s.powered ? '#8fd0b8' : '#3d4c50', 1);
      line(g, x + 4, y + 6, x + 4, y - 11, 4, '#4b5659'); line(g, x + 4, y - 11, x + 13, y - 4, 5, '#6d7a7d'); box(g, x - 2, y + 4, 18, 4, '#4b5659', 1); dot(g, x + 13, y - 3, 3.5, '#20282a'); if (s.powered) dot(g, x + 11, y + 2, 7, '#fff2b066');
      for (let i = 0; i < 3; i++) box(g, x + 22 + i * 5, y - 10, 3.5, 12, ['#c65c43', '#d7ae4c', '#8fae5c'][i], 1);
    }
  }

  const COATS = [['#6a5a72', '#4e4156'], ['#4f6a72', '#394e55'], ['#84694a', '#614c34'], ['#6f7a52', '#525b3b'], ['#8a5452', '#653b3a']], HAIR = ['#3a3029', '#5b4632', '#8a8378', '#2b2c30'];
  function person(x, y, a, o) { // seen from above, facing right before turning
    g.save(); g.translate(x, y); oval(g, 4, 6, 15, 12, '#00000045'); g.rotate(a);
    oval(g, o.step * 1.3, -5.5, 6.5, 3.8, '#2c2723'); oval(g, -o.step * 1.3, 5.5, 6.5, 3.8, '#2c2723');
    if (o.pack) { box(g, -17, -9, 11, 18, '#2f4a59', 4); box(g, -15, -7, 7, 14, '#47697b', 3); line(g, -16, -8, -16, 8, 4, '#c9a25e'); }
    const L = o.reach, r = o.step;
    line(g, 0, -12, 8 + L + r * 0.7, -10, 7, o.coat[1]); line(g, 0, 12, 8 + L - r * 0.7, 10, 7, o.coat[1]); dot(g, 10 + L + r * 0.7, -10, 3.8, o.skin); dot(g, 10 + L - r * 0.7, 10, 3.8, o.skin);
    oval(g, 0, 0, 9.5, 14, o.coat[1]); oval(g, 0.5, -0.5, 8, 12.5, o.coat[0]);
    if (o.torn) { line(g, -4, 5, 4, 8, 2, o.skin); line(g, -2, -9, 3, -6, 1.5, '#4f6b52'); } else { line(g, -7, -5, 6, -6, 2, '#2f4a59'); line(g, -7, 5, 6, 6, 2, '#2f4a59'); }
    dot(g, 3, 0, 8, o.skin); g.fillStyle = o.hair; g.beginPath(); g.arc(1.5, 0, 8.2, TAU * 0.16, TAU * 0.84); g.fill(); dot(g, 0.5, 0, 6, o.hair);
    if (o.torn) { dot(g, 8.5, -3, 1.4, '#eef3d0'); dot(g, 8.5, 3, 1.4, '#eef3d0'); } else line(g, -3, -5.5, -3, 5.5, 2, '#0002');
    g.restore();
  }
  function mark(text, x, y, f) { dot(g, x, y - 30, 11, '#1b1916cc'); g.fillStyle = f; g.font = 'bold 17px sans-serif'; g.textAlign = 'center'; g.fillText(text, x, y - 24); g.textAlign = 'left'; }
  function tag(text, x, y) { g.font = '600 13px Georgia, serif'; g.textAlign = 'center'; const w = g.measureText(text).width + 12; box(g, x - w / 2, y - 13, w, 18, '#1b1916b0', 4); g.fillStyle = '#f8efd9'; g.fillText(text, x, y); g.textAlign = 'left'; }
  function sign(b) {
    const x = (b.x + 0.5) * S, y = b.y * S; g.font = '600 14px Georgia, serif'; const w = Math.max(...b.lines.map(l => g.measureText(l).width)) + 22, h = b.lines.length * 19 + 9;
    line(g, x + 4, y + 35, x + 20, y + 42, 6, '#0003'); line(g, x, y - 6, x, y + 36, 6, '#5d4229'); box(g, x - w / 2 + 3, y - h + 7, w, h, '#0004', 3); box(g, x - w / 2, y - h + 3, w, h, '#7a5633', 3); box(g, x - w / 2 + 2, y - h + 5, w - 4, h - 4, '#b98c57', 2);
    g.fillStyle = '#2e2013'; g.textAlign = 'center'; b.lines.forEach((l, i) => g.fillText(l, x, y - h + 21 + i * 19)); g.textAlign = 'left';
  }

  // Afternoon light that cools into dusk, with warm pools around fires.
  let dark;
  function light(s, now, w, h, cx, cy, vw, vh) {
    dark = dark || document.createElement('canvas'); const q = 0.25, dw = Math.ceil(vw * q), dh = Math.ceil(vh * q);
    if (dark.width !== dw || dark.height !== dh) { dark.width = dw; dark.height = dh; }
    const c = dark.getContext('2d'), k = Math.min(1, s.clock / colony.DAY);
    const day = k < 0.5 ? mix([255, 246, 222], [255, 214, 168], k * 2) : mix([255, 214, 168], s.raid ? [92, 98, 150] : [146, 146, 190], (k - 0.5) * 2);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.fillStyle = day; c.fillRect(0, 0, dw, dh); c.globalCompositeOperation = 'lighter';
    const glow = (x, y, r, col, a) => { const X = (x * S - cx) * q, Y = (y * S - cy) * q, R = r * S * q; if (X < -R || Y < -R || X > dw + R || Y > dh + R) return; const f = c.createRadialGradient(X, Y, 0, X, Y, R); f.addColorStop(0, 'rgba(' + col + ',' + a + ')'); f.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = f; c.fillRect(X - R, Y - R, 2 * R, 2 * R); };
    glow(s.p.x, s.p.y, 4.5, '255,236,200', 0.12 + k * 0.3);
    map.things.forEach(t => { const [x, y] = centre(t); if (t.kind === 'stove') glow(x, y, 5 + Math.sin(now / 130 + t.id) * 0.2, '255,170,80', 0.25 + k * 0.5); else if (t.kind === 'bench' && s.powered) glow(x, y, 5, '255,240,190', 0.4); });
    g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.drawImage(dark, 0, 0, w, h); g.globalCompositeOperation = 'source-over';
  }

  function frame(canvas, s, now) {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    const zoom = Math.max(1, Math.min(1.8, w / 1150)), r = Math.min(root.devicePixelRatio || 1, 2.2 / zoom);
    const want = Math.round(zoom * r * CH * S) / (CH * S); // whole-pixel chunks, so no seams
    if (want !== scale) { scale = want; THEN.clear(); }
    const pw = Math.round(w * r), ph = Math.round(h * r); if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    g = canvas.getContext('2d');
    const vw = pw / scale, vh = ph / scale, p = s.p, cam = (at, v, m) => Math.round(Math.max(0, Math.min(Math.max(0, m - v), at - v / 2)) * scale) / scale;
    const cx = cam(p.x * S, vw, W * S), cy = cam(p.y * S, vh, H * S), on = (x, y, m) => x * S > cx - m && x * S < cx + vw + m && y * S > cy - m && y * S < cy + vh + m;

    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#1d2b22'; g.fillRect(0, 0, pw, ph);
    const px = CH * S;
    for (let iy = Math.floor(cy / px); iy * px < cy + vh; iy++) for (let ix = Math.floor(cx / px); ix * px < cx + vw; ix++) g.drawImage(chunk(ix, iy), Math.round((ix * px - cx) * scale), Math.round((iy * px - cy) * scale));
    g.setTransform(scale, 0, 0, scale, -cx * scale, -cy * scale);
    const x0 = Math.floor(cx / S) - 1, y0 = Math.floor(cy / S) - 1, x1 = x0 + vw / S + 3, y1 = y0 + vh / S + 3;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (map.get(x, y) === T.WATER) { // ripples drift downstream
      const q = hash(x, y); if (q > 0.55) continue; const f = (now / 2600 + q * 9) % 1; g.globalAlpha = Math.sin(f * Math.PI) * 0.6; line(g, x * S + 6 + q * 22, y * S + f * 40, x * S + 17 + q * 22, y * S + f * 40, 2, '#a5d6d8'); g.globalAlpha = 1;
    }

    map.things.forEach(t => { if (t.kind !== 'gate' && t.kind !== 'person' && t.kind !== 'mate' && on(t.x, t.y, 90)) thing(s, t, now); });
    map.things.forEach(t => { if ((t.kind === 'person' || t.kind === 'mate') && usable(s, t) && on(t.x, t.y, 60)) friend(s, t, now); });
    s.z.forEach(o => {
      if (!on(o.x, o.y, 50)) return;
      const x = o.x * S, y = o.y * S, f = Math.sin(now / (o.mode === 'chase' ? 110 : 280) + o.id * 2) * 4, down = o.stun > 0;
      person(x, y, Math.atan2(o.dy, o.dx) + f * 0.035, { coat: o.coat ? ['#eef0ea', '#c3cac4'] : o.who != null ? map.people[o.who].coat : COATS[o.id % 5], skin: '#a9bd9c', hair: o.coat ? '#7a5a3a' : o.who != null ? map.people[o.who].hair : HAIR[o.id % 4], step: down ? 0 : f, reach: o.mode === 'chase' ? 8 : 1, torn: true });
      if (o.who != null) tag(map.people[o.who].name, x, y + 30);
      if (down) mark('∗', x, y, '#fff'); else if (o.mode === 'chase') mark('!', x, y, '#ffb04a'); else if (o.mode === 'stare') { mark('?', x, y, '#ffe9b0'); ring(g, x, y - 30, 13, 3, '#ffb04a', -TAU / 4 + TAU * Math.min(1, (o.notice || 0) / TUNE.notice)); } else if (o.mode === 'look') mark('?', x, y, '#ffe9b0');
    });
    const a = Math.atan2(p.fy, p.fx), gait = p.moving > 0.2 ? Math.sin(now / (p.running ? 60 : p.sneaking ? 190 : 110)) * 5 : 0;
    if (p.running) for (let i = 1; i < 4; i++) dot(g, p.x * S - p.fx * i * 13 + Math.sin(now / 70 + i * 2) * 5, p.y * S - p.fy * i * 13, 3 + i, 'rgba(214,200,164,' + (0.3 - i * 0.07) + ')');
    g.globalAlpha = p.hidden ? 0.55 : 1; person(p.x * S, p.y * S, a, { coat: p.hurt > 0 ? ['#e05a44', '#a83828'] : ['#e0953c', '#b06a24'], skin: '#ecc7a0', hair: '#4a2f20', step: gait, reach: p.shove > 0 ? 9 : 0, pack: true }); g.globalAlpha = 1;
    if (s.alarm && now % 800 < 400) { const X = s.alarm.x * S, Y = (s.alarm.y - 1) * S; dot(g, X + 37, Y - 10, 13, '#ffb84a88'); dot(g, X + 37, Y + 10, 13, '#ffb84a88'); dot(g, X - 37, Y - 10, 13, '#ff6a4a88'); dot(g, X - 37, Y + 10, 13, '#ff6a4a88'); ring(g, X, Y, 60 + now % 400 / 4, 3, '#ffd98a88'); }
    if (s.noise && s.noise.can) { const X = s.noise.x * S, Y = s.noise.y * S; box(g, X - 4, Y - 6, 8, 12, '#d7dcd9', 2); box(g, X - 4, Y - 2, 8, 4, '#c65c43'); ring(g, X, Y, 10 + (now / 8) % 60, 2, '#fff8'); }

    // Things taller than you: grass, treetops, roofs, signs.
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const k = map.get(x, y), q = hash(x, y);
      if (k === T.TALL) for (let i = 0; i < 9; i++) {
        const X = x * S + i * 4.6 + 1, Y = y * S + 40 - hash(x * 9 + i, y) * 24, b = Math.sin(now / 800 + x * 0.7 + i * 0.4) * 3, L = 19 + hash(i, x + y) * 11;
        line(g, X, Y, X + b, Y - L, 2.6, ['#6b8a40', '#89a552', '#a9bd66'][i % 3]); if (i % 4 === 0) oval(g, X + b, Y - L, 2, 5, '#d8c987');
      }
      if (k === T.TREE) { const near = Math.hypot(x + 0.5 - p.x, y + 0.3 - p.y) < 1.7, sway = Math.sin(now / 1400 + x + y) * 1.2; g.globalAlpha = near ? 0.45 : 1; g.drawImage(tree(Math.floor(q * 997) % 8), x * S - 25 + sway, y * S - 29, 90, 90); g.globalAlpha = 1; }
    }
    map.things.forEach(t => { if (t.hides && !s.done[t.id]) box(g, t.hides.x * S, t.hides.y * S, t.hides.w * S, t.hides.h * S, '#161c1b'); }); // unseen until opened
    map.buildings.forEach(b => {
      const inside = (s.raid && b.name === 'Your house') || p.x > b.x && p.y > b.y && p.x < b.x + b.w && p.y < b.y + b.h;
      if (inside || b.x * S > cx + vw || b.y * S > cy + vh || (b.x + b.w) * S < cx || (b.y + b.h) * S < cy) return;
      roof(b); b.doors.forEach(([x, y]) => doorway(b, x, y));
    });
    map.things.forEach(t => { if (t.kind === 'gate' && !s.done[t.id] && on(t.x, t.y, 90)) { const under = (t.needs === 'hand' || t.needs === 'lanyard') && !(p.x > 72 && p.x < 95 && p.y > 5 && p.y < 23); if (!under) gate(t); } });
    map.signs.forEach(b => { if (on(b.x, b.y, 130)) sign(b); });

    g.setTransform(r, 0, 0, r, 0, 0); light(s, now, w, h, cx, cy, vw, vh);
    for (let i = 0; i < 26; i++) { // drifting pollen, then fireflies at dusk
      const q = hash(i, 5), u = ((q * 1.7 + now / (26000 + i * 900) - cx / 2400) % 1 + 1) % 1, v = ((hash(5, i) + Math.sin(now / 4000 + i) * 0.04 - cy / 1800) % 1 + 1) % 1, dusk = s.clock > colony.DAY * 0.72;
      dot(g, u * w, v * h, dusk ? 2 : 1.5, dusk ? 'rgba(220,255,140,' + (0.35 + 0.35 * Math.sin(now / 400 + i * 2)) + ')' : 'rgba(255,250,215,0.4)');
    }
    g.setTransform(scale, 0, 0, scale, -cx * scale, -cy * scale);
    const t = s.target != null && map.things[s.target];
    if (t) { const [tx, ty] = centre(t), R = map.wide(t) ? 46 : 27; ring(g, tx * S, ty * S, R + Math.sin(now / 250) * 1.5, 3, '#ffe9a8'); if (s.search) ring(g, tx * S, ty * S, R, 6, '#fff', -TAU / 4 + TAU * s.search.t / TUNE.search); }
    g.setTransform(r, 0, 0, r, 0, 0);
    const v = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.45, w / 2, h / 2, Math.max(w, h) * 0.75);
    v.addColorStop(0, '#0000'); v.addColorStop(1, p.hurt > 0 ? '#8a1a10bb' : '#14100c70'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  }
  root.Draw = { frame };
})(globalThis);
