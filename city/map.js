// The home street: where everything stands. Positions come from design/home_street.py (one unit = 32 px).
(function (root) {
  'use strict';
  const U = 32, u = n => n * U, W = u(126), H = u(70);
  const rect = (x, y, w, h) => [u(x), u(y), u(w), u(h)];
  // buildings: footprint in units, height of the front wall in px
  const BUILD = [
    { id: 'grocer', x: 2, y: 5, w: 16, h: 15, tall: 250 }, { id: 'home', x: 21, y: 5, w: 20, h: 15, tall: 346 },
    { id: 'laundry', x: 57, y: 7, w: 13, h: 13, tall: 190 }, { id: 'flats', x: 73, y: 5, w: 20, h: 15, tall: 346 },
    { id: 'chemist', x: 109, y: 5, w: 15, h: 15, tall: 262 }, { id: 'garage', x: 66, y: 42, w: 26, h: 10, tall: 176 },
    { id: 'bowl', x: 109, y: 42, w: 15, h: 14, tall: 186 }];
  const COURT = { x: 32, y: 43, w: 30, h: 17 }, GARDEN = { x: 41, y: 7, w: 16, h: 13 };
  const TREES = [[5.5, 44, 0.84, 'm'], [20, 43.5, 0.8, 'o'], [5.5, 61, 0.9, 'o'], [21.5, 63, 0.86, 'm'], [13, 64.5, 0.72, 'm'], [23.5, 52, 0.7, 'v'],
    [29, 36.4, 0.56, 'o'], [56, 36.4, 0.56, 'm'], [70, 36.4, 0.56, 'o'], [84, 36.4, 0.56, 'm'], [120, 36.4, 0.56, 'v'], [54, 10, 0.42, 'o']];
  const CARS = [
    { id: 'maverick', x: 33, y: 25.6 }, { id: 'passat', x: 63, y: 25.6 }, { id: 'sportage', x: 62, y: 33.6 }, { id: 'van', x: 78, y: 33.6 },
    { id: 'targa', x: 80, y: 57.5 }, { id: 'nsx', x: 114, y: 25.6 }, { id: 'estate', x: 98.2, y: 47, up: true }];
  const BEDS = [[44, 11.5], [48.4, 11.5], [44, 14.4], [48.4, 14.4], [44, 17.3], [52.4, 17.3]].map(([x, y]) => [u(x) + 48, u(y) + 26]);
  const LAMPS = [[24, 23.2], [52.4, 23.2], [88.4, 23.2], [37, 35.4], [75, 35.4], [108.2, 23.2], [94.5, 44]];
  const POTS = [[110.2, 57.2], [121.6, 57.4]];

  // ---- things you bump into ----
  const solids = [
    [0, 0, u(93), u(5)], [u(109), 0, u(17), u(5)], [u(93), 0, u(16), u(1.2)], [-40, 0, 46, H], [W - 6, 0, 46, H],
    [0, u(69), u(30), 60], [u(30), u(63), u(63), u(7)], [u(93), u(68.8), u(16), 60], [u(109), u(62), u(17), u(8)], [u(64), u(38.2), 8, u(25)],
    rect(0, 24, 1.2, 10), rect(124.8, 24, 1.2, 10)];
  BUILD.forEach(b => solids.push(rect(b.x, b.y, b.w, b.h)));
  const fenceRuns = [ // x0, x1, y: drawn fences. wood for the garden, chain for the court
    ['wood', 41, 57, 7.3], ['wood', 41, 47.4, 20], ['wood', 50.6, 57, 20], ['chain', 32, 45, 43], ['chain', 48, 62, 43], ['chain', 32, 62, 60.4]];
  fenceRuns.forEach(([, a, b, y]) => solids.push([u(a), u(y) - 8, u(b - a), 10]));
  solids.push([u(32) - 5, u(43), 10, u(17.4)], [u(62) - 5, u(43), 10, u(17.4)]); // court sides
  solids.push([u(11), u(37) - 12, u(8), 12], [u(52), u(41.6), u(5), 16], [u(51.5), u(11), u(4), u(2.9)], [u(12), u(38.2) - 6, 0, 0]); // shelter, court bench, shed
  const HALF = { maverick: 150, passat: 145, sportage: 126, van: 145, targa: 116, nsx: 122 };
  CARS.forEach(c => solids.push(c.up ? [u(c.x) - 52, u(c.y) - 96, 104, 96] : [u(c.x) - HALF[c.id], u(c.y) - 40, HALF[c.id] * 2, 42]));
  BEDS.forEach(([x, y]) => solids.push([x - 48, y - 24, 96, 22]));
  const rounds = [];
  TREES.forEach(([x, y, k]) => rounds.push([u(x), u(y) - 4, 22 * k]));
  LAMPS.forEach(([x, y]) => rounds.push([u(x), u(y) - 2, 7]));
  POTS.forEach(([x, y]) => rounds.push([u(x), u(y) - 3, 13]));
  rounds.push([u(13.5), u(52), 84], [u(42.2), u(11.2), 18], [u(20), u(36.2), 6], [u(33.4), u(51.5), 10], [u(60.6), u(51.5), 10]); // fountain, barrel, bus sign, hoops

  const grass = []; // [x, y, w, h] patches of tall grass. None in the city: it belongs to the suburbs and the countryside, where it will hide you

  // ---- things low enough to duck behind ----
  const low = [rect(0, 24, 1.2, 10), rect(124.8, 24, 1.2, 10), [u(93), u(68.8), u(16), 60], [u(93), 0, u(16), u(1.2)], [u(11), u(37) - 12, u(8), 12], [u(52), u(41.6), u(5), 16], [u(51.5), u(11), u(4), u(2.9)], [u(64), u(62.8), u(29), u(1)]];
  CARS.forEach(c => low.push(c.up ? [u(c.x) - 52, u(c.y) - 96, 104, 96] : [u(c.x) - HALF[c.id], u(c.y) - 40, HALF[c.id] * 2, 42]));
  BEDS.forEach(([x, y]) => low.push([x - 48, y - 24, 96, 22])); fenceRuns.filter(f => f[0] === 'wood').forEach(([, a, b, y]) => low.push([u(a), u(y) - 8, u(b - a), 10]));
  const lowRound = [[u(13.5), u(52), 84], [u(42.2), u(11.2), 18]].concat(TREES.map(([x, y, k]) => [u(x), u(y) - 4, 22 * k]), POTS.map(([x, y]) => [u(x), u(y) - 3, 13]));
  const cover = (x, y) => low.some(([a, b, w, h]) => Math.hypot(x - Math.max(a, Math.min(x, a + w)), y - Math.max(b, Math.min(y, b + h))) < 36) || lowRound.some(([a, b, r]) => Math.hypot(x - a, (y - b) * 1.35) < r + 36);

  // ---- rooms ---- floor is w by h; the back wall stands above y = 0
  const ROOMS = {
    home: { name: 'Home', w: 860, h: 400, solids: [[110, -10, 130, 34], [262, -10, 120, 40], [330, 150, 190, 60], [580, -10, 150, 74], [640, 296, 150, 50], [20, 220, 60, 90]], rounds: [] },
    roof: { name: 'The roof', w: 980, h: 320, sky: true, solids: [[700, 40, 170, 60], [180, 60, 120, 40]], rounds: [] },
    laundry: { name: 'Laundromat', w: 640, h: 330, solids: [[40, -10, 440, 44], [180, 170, 230, 34], [540, 60, 60, 60]], rounds: [] },
    grocer: { name: 'Corner grocer', w: 700, h: 360, dark: true, solids: [[60, -10, 560, 30], [120, 110, 190, 36], [380, 110, 190, 36], [120, 230, 190, 36], [470, 250, 130, 46]], rounds: [] },
    bowl: { name: 'Last Bowl', w: 780, h: 380, solids: [[60, -10, 660, 36], [60, 100, 560, 46], [60, 26, 40, 80]], rounds: [] }
  };
  const inRect = (x, y, r, [a, b, w, h]) => x > a - r && x < a + w + r && y > b - r * 0.6 && y < b + h + r * 0.6;
  function hits(room, x, y, r) {
    if (room) { const q = ROOMS[room]; return x < r + 4 || x > q.w - r - 4 || y < 14 || y > q.h - 2 || q.solids.some(z => inRect(x, y, r, z)); }
    return solids.some(z => inRect(x, y, r, z)) || rounds.some(([a, b, q]) => Math.hypot(x - a, (y - b) * 1.35) < q + r);
  }

  // ---- finding a way round things, on a coarse grid ----
  const CELL = 20, GW = Math.ceil(W / CELL), GH = Math.ceil(H / CELL); let grid = null;
  const free = (x, y) => { grid = grid || Uint8Array.from({ length: GW * GH }, (_, i) => hits(null, (i % GW + 0.5) * CELL, (Math.floor(i / GW) + 0.5) * CELL, 13) ? 0 : 1); return x >= 0 && y >= 0 && x < GW && y < GH && grid[y * GW + x]; };
  function near(x, y) { const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL); for (let r = 0; r < 6; r++) { let best = null, bd = 1e9; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (free(cx + i, cy + j)) { const d = Math.hypot((cx + i + 0.5) * CELL - x, (cy + j + 0.5) * CELL - y); if (d < bd) { bd = d; best = (cy + j) * GW + cx + i; } } if (best != null) return best; } return -1; }
  function path(x0, y0, x1, y1) {
    const a = near(x0, y0), b = near(x1, y1); if (a < 0 || b < 0) return null;
    const from = new Int32Array(GW * GH).fill(-1), q = [b]; from[b] = b;
    for (let i = 0; i < q.length && from[a] < 0; i++) { const c = q[i], cx = c % GW, cy = Math.floor(c / GW); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { if (!free(cx + dx, cy + dy) || dx && dy && !(free(cx + dx, cy) && free(cx, cy + dy))) continue; const n = (cy + dy) * GW + cx + dx; if (from[n] < 0) { from[n] = c; q.push(n); } } }
    if (from[a] < 0) return null;
    const out = []; for (let c = a; c !== b; c = from[c]) out.push([(c % GW + 0.5) * CELL, (Math.floor(c / GW) + 0.5) * CELL]); out.push([(b % GW + 0.5) * CELL, (Math.floor(b / GW) + 0.5) * CELL]); return out;
  }
  root.City = { U, u, W, H, BUILD, COURT, GARDEN, TREES, CARS, BEDS, LAMPS, POTS, ROOMS, fenceRuns, solids, rounds, grass, cover, hits, path };
})(window);
