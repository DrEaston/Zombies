// The home street: where everything stands. Positions come from design/home_street.py (one unit = 32 px).
(function (root) {
  'use strict';
  const U = 32, u = n => n * U, W = u(126), H = u(70), TOP = -u(46), EAST = u(190), FAR = -u(72); // Market Street lies north, above y = 0. The canal lies east of it, and runs along the top
  const rect = (x, y, w, h) => [u(x), u(y), u(w), u(h)];
  // buildings: footprint in units, height of the front wall in px
  const BUILD = [
    { id: 'grocer', x: 2, y: 5, w: 16, h: 15, tall: 250 }, { id: 'home', x: 21, y: 5, w: 20, h: 15, tall: 346 },
    { id: 'laundry', x: 57, y: 7, w: 13, h: 13, tall: 190 }, { id: 'flats', x: 73, y: 5, w: 20, h: 15, tall: 346 },
    { id: 'chemist', x: 109, y: 5, w: 15, h: 15, tall: 262 }, { id: 'garage', x: 66, y: 42, w: 26, h: 10, tall: 176 },
    { id: 'bowl', x: 109, y: 42, w: 15, h: 14, tall: 186 },
    { id: 'carpark', x: 3, y: -41, w: 32, h: 15, tall: 330 }, { id: 'hardware', x: 39, y: -41, w: 15, h: 15, tall: 230 }, { id: 'cinema', x: 58, y: -41, w: 26, h: 15, tall: 300 }, { id: 'florist', x: 109, y: -41, w: 15, h: 15, tall: 210 },
    { id: 'clinic', x: 130, y: -41, w: 20, h: 15, tall: 250 }, { id: 'cottage', x: 177, y: -37.6, w: 10, h: 8.6, tall: 128 }];
  const STALLS = [[16, -4.8, '#c4506a'], [29, -5.2, '#3f8f8c'], [43, -4.8, '#e09a3c'], [57, -5.2, '#8a5aa0']];
  const COURT = { x: 32, y: 43, w: 30, h: 17 }, GARDEN = { x: 41, y: 7, w: 16, h: 13 };
  const TREES = [[5.5, 44, 0.84, 'm'], [20, 43.5, 0.8, 'o'], [5.5, 61, 0.9, 'o'], [21.5, 63, 0.86, 'm'], [13, 64.5, 0.72, 'm'], [23.5, 52, 0.7, 'v'],
    [29, 36.4, 0.56, 'o'], [56, 36.4, 0.56, 'm'], [70, 36.4, 0.56, 'o'], [84, 36.4, 0.56, 'm'], [120, 36.4, 0.56, 'v'], [54, 10, 0.42, 'o'],
    [22, -9.6, 0.56, 'v'], [36, -9.6, 0.56, 'm'], [50, -9.6, 0.56, 'o'], [66, -9.6, 0.56, 'm'], [82, -9.6, 0.56, 'v'], [116, -9.6, 0.56, 'o'],
    [132, -5.4, 0.7, 'm'], [146, -4.6, 0.78, 'o'], [164, -5, 0.8, 'v'], [183, -5.6, 0.76, 'm'], [155.6, -30, 0.66, 'o'], [167.4, -28.6, 0.74, 'm']];
  const CARS = [
    { id: 'maverick', x: 33, y: 25.6 }, { id: 'passat', x: 63, y: 25.6 }, { id: 'sportage', x: 62, y: 33.6 }, { id: 'van', x: 78, y: 33.6 },
    { id: 'targa', x: 80, y: 57.5 }, { id: 'nsx', x: 114, y: 25.6 }, { id: 'estate', x: 98.2, y: 47, up: true },
    { id: 'blue', kind: 'sportage', hue: 110, x: 44, y: -20.4 }, { id: 'rose', kind: 'passat', hue: 300, x: 74, y: -12.4 }, { id: 'van2', kind: 'van', hue: 150, x: 12, y: -12.4 },
    { id: 'ambulance', kind: 'van', hue: 'saturate(0.2) brightness(1.06)', x: 133.4, y: -20.2 }, { id: 'staff', kind: 'passat', hue: 32, x: 137, y: -12.5 }, { id: 'pickup', kind: 'maverick', hue: 140, x: 180, y: -18 }];
  const BEDS = [[44, 11.5], [48.4, 11.5], [44, 14.4], [48.4, 14.4], [44, 17.3], [52.4, 17.3]].map(([x, y]) => [u(x) + 48, u(y) + 26]);
  const LAMPS = [[24, 23.2], [52.4, 23.2], [88.4, 23.2], [37, 35.4], [75, 35.4], [108.2, 23.2], [94.5, 44], [12, -22.8], [56, -22.8], [87, -22.8], [29, -10.8], [73, -10.8], [108.2, -22.8], [128.4, -22.8], [152.6, -22.8], [144, -10.8], [152, -37.6], [176, -38.4], [171, -10.8]];
  const POTS = [[110.2, 57.2], [121.6, 57.4]];

  // ---- things you bump into ----
  const solids = [
    [0, 0, u(93), u(5)], [u(109), 0, u(17), u(5)], [u(93), 0, u(2.6), u(1.2)], [-40, TOP, 46, H - TOP], [W - 6, -u(8), 46, H + u(8)], rect(124, -46, 6, 19), rect(96, -72, 30, 25),
    rect(126, -72, 44, 30.4), rect(175.4, -72, 16, 30.4), rect(170, -72, 5.4, 17.6), rect(188.6, -72, 4, 72), rect(126, -1.6, 64, 3), rect(156.2, -18.4, 0.8, 2.6),
    [0, TOP, u(93), u(5)], [u(109), TOP, u(17), u(5)], [u(93), TOP, u(16), u(1.6)], [u(109), -u(8), u(17), u(8)], rect(0, -22, 1.2, 10),
    [u(35), TOP, u(4), u(17)], [u(54), TOP, u(4), u(17)], [u(84), TOP, u(9), u(17)],
    [0, u(69), u(30), 60], [u(30), u(63), u(63), u(7)], [u(93), u(68.8), u(16), 60], [u(109), u(62), u(17), u(8)], [u(64), u(38.2), 8, u(25)],
    rect(0, 24, 1.2, 10), rect(124.8, 24, 1.2, 10)];
  BUILD.forEach(b => solids.push(rect(b.x, b.y, b.w, b.h)));
  const fenceRuns = [ // x0, x1, y: drawn fences. wood for the garden, chain for the court
    ['wood', 41, 57, 7.3], ['wood', 41, 47.4, 20], ['wood', 50.6, 57, 20], ['chain', 32, 45, 43], ['chain', 48, 62, 43], ['chain', 32, 62, 60.4]];
  fenceRuns.forEach(([, a, b, y]) => solids.push([u(a), u(y) - 8, u(b - a), 10]));
  solids.push([u(32) - 5, u(43), 10, u(17.4)], [u(62) - 5, u(43), 10, u(17.4)]); // court sides
  solids.push([u(11), u(37) - 12, u(8), 12], [u(52), u(41.6), u(5), 16], [u(51.5), u(11), u(4), u(2.9)], [u(12), u(38.2) - 6, 0, 0]); // shelter, court bench, shed
  STALLS.forEach(([x, y]) => solids.push([u(x) - 84, u(y) - 26, 168, 26]));
  const HALF = { maverick: 150, passat: 145, sportage: 126, van: 145, targa: 116, nsx: 122, blue: 126, rose: 145, van2: 145, ambulance: 145, staff: 145, pickup: 150 };
  CARS.forEach(c => solids.push(c.up ? [u(c.x) - 52, u(c.y) - 96, 104, 96] : [u(c.x) - HALF[c.id], u(c.y) - 40, HALF[c.id] * 2, 42]));
  BEDS.forEach(([x, y]) => solids.push([x - 48, y - 24, 96, 22]));
  const rounds = [];
  TREES.forEach(([x, y, k]) => rounds.push([u(x), u(y) - 4, 22 * k]));
  LAMPS.forEach(([x, y]) => rounds.push([u(x), u(y) - 2, 7]));
  POTS.forEach(([x, y]) => rounds.push([u(x), u(y) - 3, 13]));
  solids.push(rect(150.4, -8.4, 7, 0.9), rect(158.4, -33.4, 4, 0.7), rect(175.4, -25.4, 4, 0.7)); rounds.push([u(167), u(-40.6), 9]); // a boat on trestles, benches, the viewer
  rounds.push([u(13.5), u(52), 84], [u(42.2), u(11.2), 18], [u(20), u(36.2), 6], [u(33.4), u(51.5), 10], [u(60.6), u(51.5), 10]); // fountain, barrel, bus sign, hoops

  // ---- overgrown beds ---- [x, y, w, h]. They hide you a little, and they are full of bugs
  const bedAt = (x, y) => [u(x - 2.7), u(y - 1.1), u(5.4), u(2)];
  const grass = [rect(1, 47, 6, 7), rect(23.6, 55, 4, 5), rect(1.4, 65, 9, 3), rect(30.2, 60.8, 14, 2), rect(48, 60.8, 14, 2), rect(86, 62.2, 6, 1.4), rect(67, 62.2, 14, 1.4),
    rect(22.2, 20.1, 5, 0.9), rect(34.4, 20.1, 5.6, 0.9), rect(84.4, 20.1, 8, 0.9), rect(93.3, 7, 1.6, 9), rect(107.2, 6, 1.6, 10), rect(107.2, 43, 1.6, 12),
    rect(1.4, -7, 8, 5.6), rect(86, -6.4, 6, 5), rect(40, -25.9, 4.6, 0.9), rect(64, -2.6, 8, 1.6), rect(107.2, -40, 1.6, 10),
    rect(127, -8.6, 4, 5.6), rect(138, -5, 5, 2.4), rect(168, -7.4, 10, 4.4), rect(153, -27.6, 8, 2), rect(170.6, -31, 5, 3.4), rect(131, -25.9, 5, 0.9), rect(177, -28.9, 9, 0.9), rect(184, -10.6, 4, 6)].concat(TREES.filter(t => t[2] === 0.56).map(t => bedAt(t[0], t[1])));
  const wild = (x, y) => grass.some(([a, b, w, h]) => x > a - 8 && x < a + w + 8 && y > b - 4 && y < b + h + 10);

  // ---- things low enough to duck behind ----
  const low = [rect(0, 24, 1.2, 10), rect(124.8, 24, 1.2, 10), [u(93), u(68.8), u(16), 60], [u(93), 0, u(16), u(1.2)], [u(11), u(37) - 12, u(8), 12], [u(52), u(41.6), u(5), 16], [u(51.5), u(11), u(4), u(2.9)], [u(64), u(62.8), u(29), u(1)], [0, -4, u(93), 10], rect(0, -22, 1.2, 10), rect(124.8, -22, 1.2, 10), [u(109), -u(8), u(17), 10]].concat(STALLS.map(([x, y]) => [u(x) - 84, u(y) - 26, 168, 26]));
  CARS.forEach(c => low.push(c.up ? [u(c.x) - 52, u(c.y) - 96, 104, 96] : [u(c.x) - HALF[c.id], u(c.y) - 40, HALF[c.id] * 2, 42]));
  BEDS.forEach(([x, y]) => low.push([x - 48, y - 24, 96, 22])); fenceRuns.filter(f => f[0] === 'wood').forEach(([, a, b, y]) => low.push([u(a), u(y) - 8, u(b - a), 10]));
  const lowRound = [[u(13.5), u(52), 84], [u(42.2), u(11.2), 18]].concat(TREES.map(([x, y, k]) => [u(x), u(y) - 4, 22 * k]), POTS.map(([x, y]) => [u(x), u(y) - 3, 13]));
  low.push(rect(150.4, -8.4, 7, 0.9), rect(158.4, -33.4, 4, 0.7), rect(175.4, -25.4, 4, 0.7), rect(126, -1.6, 62, 0.6)); const cover = (x, y) => low.some(([a, b, w, h]) => Math.hypot(x - Math.max(a, Math.min(x, a + w)), y - Math.max(b, Math.min(y, b + h))) < 36) || lowRound.some(([a, b, r]) => Math.hypot(x - a, (y - b) * 1.35) < r + 36);

  // ---- rooms ---- floor is w by h; the back wall stands above y = 0
  const ROOFBEDS = [[350, 120], [466, 120], [350, 236], [466, 236]];
  const ROOMS = {
    home: { name: 'Home', w: 860, h: 400, solids: [[110, -10, 130, 34], [262, -10, 120, 40], [330, 150, 190, 60], [580, -10, 150, 74], [640, 296, 150, 50], [20, 220, 60, 90]], rounds: [] },
    roof: { name: 'The roof', w: 980, h: 320, sky: true, solids: [[696, 50, 178, 50], [166, 60, 120, 36], [750, 160, 70, 18], [250, 0, 296, 16], [500, 10, 40, 24], [584, 40, 34, 18]].concat(ROOFBEDS.map(([x, y]) => [x - 50, y - 34, 100, 34])), rounds: [] },
    laundry: { name: 'Laundromat', w: 640, h: 330, solids: [[40, -10, 440, 44], [180, 170, 230, 34], [540, 60, 60, 60]], rounds: [] },
    grocer: { name: 'Corner grocer', w: 700, h: 360, dark: true, solids: [[60, -10, 560, 30], [120, 110, 190, 36], [380, 110, 190, 36], [120, 230, 190, 36], [470, 250, 130, 46]], rounds: [] },
    garage: { name: 'Teo’s garage', w: 800, h: 360, solids: [[40, -10, 300, 50], [500, -10, 250, 50], [60, 190, 160, 60], [420, 92, 40, 16]], rounds: [] },
    carpark: { name: 'Parking garage', w: 1080, h: 390, dark: true, solids: [170, 480, 790].map(x => [x - 130, 24, 260, 42]).concat([320, 700].map(x => [x - 130, 230, 260, 42])), rounds: [] },
    deck: { name: 'Top deck', w: 1120, h: 320, sky: true, solids: [420, 780].map(x => [x - 130, 58, 260, 42]), rounds: [] },
    cinema: { name: 'The Starlight', w: 900, h: 360, dark: true, solids: [[40, -10, 240, 46], [120, 206, 90, 46], [430, 120, 400, 26], [430, 200, 400, 26], [430, 280, 400, 26]], rounds: [] },
    clinic: { name: 'Canal Street Clinic', w: 880, h: 360, solids: [[40, -10, 300, 60], [120, 180, 240, 34], [460, 180, 240, 34], [790, 250, 50, 40]], rounds: [] },
    ward: { name: 'Mara’s ward', w: 940, h: 380, solids: [[40, -10, 190, 54], [290, -10, 330, 46], [720, -10, 190, 60], [70, 210, 200, 60], [680, 220, 190, 60]], rounds: [] },
    boat: { name: 'The Second Wind', w: 820, h: 210, solids: [[30, -10, 170, 52], [250, -10, 260, 46], [560, -10, 220, 56]], rounds: [] },
    bowl: { name: 'Last Bowl', w: 780, h: 380, solids: [[60, -10, 660, 36], [60, 100, 560, 46], [60, 26, 40, 80]], rounds: [] }
  };
  const inRect = (x, y, r, [a, b, w, h]) => x > a - r && x < a + w + r && y > b - r * 0.6 && y < b + h + r * 0.6;
  function hits(room, x, y, r) {
    if (room) { const q = ROOMS[room]; return x < r + 4 || x > q.w - r - 4 || y < 14 || y > q.h - 2 || q.solids.some(z => inRect(x, y, r, z)); }
    if (!north && y < u(1.2) + r && y > -u(1)) return true; // the barrier at the top of Quince Street
    if (!east && x > u(124.8) - r && x < u(126.4) && y < 0) return true; // the one at the end of Market Street, bolted for real
    if (!bridge && x > u(169) && x < u(176.4) && y < u(-41.4) + r * 0.6) return true; // the footbridge gate
    return solids.some(z => inRect(x, y, r, z)) || rounds.some(([a, b, q]) => Math.hypot(x - a, (y - b) * 1.35) < q + r);
  }

  // ---- finding a way round things, on a coarse grid ----
  const CELL = 20, GW = Math.ceil(EAST / CELL), GH = Math.ceil((H - FAR) / CELL); let grid = null, north = false, east = false, bridge = false;
  const setNorth = v => { if (!!v !== north) { north = !!v; grid = null; } }, setEast = (a, b) => { if (!!a !== east || !!b !== bridge) { east = !!a; bridge = !!b; grid = null; } };
  const free = (x, y) => { grid = grid || Uint8Array.from({ length: GW * GH }, (_, i) => hits(null, (i % GW + 0.5) * CELL, (Math.floor(i / GW) + 0.5) * CELL + FAR, 13) ? 0 : 1); return x >= 0 && y >= 0 && x < GW && y < GH && grid[y * GW + x]; };
  function near(x, y) { const cx = Math.floor(x / CELL), cy = Math.floor((y - FAR) / CELL); for (let r = 0; r < 6; r++) { let best = null, bd = 1e9; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (free(cx + i, cy + j)) { const d = Math.hypot((cx + i + 0.5) * CELL - x, (cy + j + 0.5) * CELL + FAR - y); if (d < bd) { bd = d; best = (cy + j) * GW + cx + i; } } if (best != null) return best; } return -1; }
  function path(x0, y0, x1, y1) {
    const a = near(x0, y0), b = near(x1, y1); if (a < 0 || b < 0) return null;
    const from = new Int32Array(GW * GH).fill(-1), q = [b]; from[b] = b;
    for (let i = 0; i < q.length && from[a] < 0; i++) { const c = q[i], cx = c % GW, cy = Math.floor(c / GW); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { if (!free(cx + dx, cy + dy) || dx && dy && !(free(cx + dx, cy) && free(cx, cy + dy))) continue; const n = (cy + dy) * GW + cx + dx; if (from[n] < 0) { from[n] = c; q.push(n); } } }
    if (from[a] < 0) return null;
    const out = []; for (let c = a; c !== b; c = from[c]) out.push([(c % GW + 0.5) * CELL, (Math.floor(c / GW) + 0.5) * CELL + FAR]); out.push([(b % GW + 0.5) * CELL, (Math.floor(b / GW) + 0.5) * CELL + FAR]); return out;
  }
  root.City = { ROOFBEDS, U, u, W, H, TOP, EAST, FAR, STALLS, wild, setNorth, setEast, BUILD, COURT, GARDEN, TREES, CARS, BEDS, LAMPS, POTS, ROOMS, fenceRuns, solids, rounds, grass, cover, hits, path };
})(window);
