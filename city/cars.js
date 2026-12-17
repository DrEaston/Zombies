// Cars, drawn in centimetres from true proportions. Original drawings: no badges, no names. Front is right, road is y = 0.
(function (root) {
  'use strict';
  const { TAU, sprite } = Art, INK = '#170e1f', S = 0.62, P = d => new Path2D(d);
  function grad(q, y0, y1, stops) { const g = q.createLinearGradient(0, y0, 0, y1); stops.forEach(([a, c]) => g.addColorStop(a, c)); return g; }
  const fill = (q, d, c) => { q.fillStyle = c; q.fill(P(d)); }, ink = (q, d, w, c) => { q.strokeStyle = c || INK; q.lineWidth = w; q.stroke(P(d)); };
  const disc = (q, x, y, r, c) => { q.fillStyle = c; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); };
  function shadow(q, a, b) { q.fillStyle = '#170e1f88'; q.beginPath(); q.ellipse((a + b) / 2 + 8, 0, (b - a) / 2 + 10, 13, 0, 0, TAU); q.fill(); }
  function wheel(q, x, r, rim, kind) {
    disc(q, x, -r, r, '#1c1424'); disc(q, x, -r, r - 2, '#2b2233'); disc(q, x, -r, rim + 1.5, '#0f0a15'); disc(q, x, -r, rim, grad(q, -r - rim, -r + rim, [[0, '#f1eaee'], [1, '#948a9c']])); q.save(); q.translate(x, -r);
    if (kind === 'petal') { disc(q, 0, 0, rim - 2.4, '#191320'); for (let i = 0; i < 5; i++) { q.save(); q.rotate(i / 5 * TAU - Math.PI / 2); fill(q, 'M2 -3 C7 -7.5 13 -7 ' + (rim - 2) + ' -4.6 L' + (rim - 2) + ' 4.6 C13 7 7 7.5 2 3 Z', '#cfc6d0'); ink(q, 'M6 0 L' + (rim - 4) + ' 0', 2.6, '#4b4154'); q.restore(); } disc(q, 0, 0, 5, '#2a2132'); disc(q, 0, 0, 2.6, '#d9d0da'); }
    else if (kind === 'alloy' || kind === 'black') { const b = kind === 'black'; disc(q, 0, 0, rim - 1.6, b ? '#0f0b14' : '#1d1526'); for (let i = 0; i < 5; i++) { q.save(); q.rotate(i / 5 * TAU - Math.PI / 2); ink(q, 'M3 -2 L' + (rim - 2) + ' -6 M3 2 L' + (rim - 2) + ' 6', 3.2, b ? '#4e4658' : '#d3cad6'); q.restore(); } disc(q, 0, 0, 5, b ? '#5a5264' : '#e2dae4'); disc(q, 0, 0, 2.4, '#2a2132'); }
    else if (kind === 'steel') { disc(q, 0, 0, rim - 3, '#8f8698'); for (let i = 0; i < 8; i++) { const t = i / 8 * TAU; disc(q, Math.cos(t) * 12, Math.sin(t) * 12, 2.4, '#2a2132'); } disc(q, 0, 0, 6, '#c9c0cc'); }
    else { for (let i = 0; i < 5; i++) { q.save(); q.rotate((i + 0.5) / 5 * TAU - Math.PI / 2); fill(q, 'M9 -2 C13 -4.6 17 -5 ' + (rim - 2.5) + ' -4.4 C' + (rim - 1) + ' -1 ' + (rim - 1) + ' 1 ' + (rim - 2.5) + ' 4.4 C17 5 13 4.6 9 2 Z', '#241b2c'); q.restore(); } disc(q, 0, 0, 6.4, '#b9afbe'); disc(q, 0, 0, 3.6, '#8c8294'); }
    q.restore();
  }
  function car(w, draw) { return sprite(w, 160, w / 2, 142, q => { q.lineJoin = q.lineCap = 'round'; q.scale(S, S); draw(q); }); }

  // Positions measured from side-on photographs: where the wheels, hoop, screen, doors and lamps really sit.
  const both = (q, d, c, w) => { fill(q, d, c); ink(q, d, w || 2); };
  const targa = car(300, q => {
    const F = 121, R = -106, r = 31; shadow(q, -200, 200);
    // through the open top: seats, wheel, far door
    fill(q, 'M-56 -80 L56 -80 L50 -90 L-54 -91 Z', '#2b1f30'); both(q, 'M-44 -80 C-50 -98 -48 -112 -40 -113 C-31 -113 -27 -100 -24 -80 Z', '#54384a', 1.8); ink(q, 'M22 -82 L14 -98', 3.2);
    const body = 'M-197 -34 C-201 -42 -200 -51 -194 -57 C-176 -70.5 -155.5 -83 -135 -93.75 C-114 -88 -92 -85 -70 -84 L58 -84 C76 -84 98 -82 122 -80 C144 -78 162 -76 174 -71 C183 -64 188 -54 191 -44 C194 -34 191 -24 182 -19 L156 -20 L-150 -21 C-172 -21 -190 -25 -197 -34 Z';
    fill(q, body, grad(q, -92, -19, [[0, '#ffbe74'], [0.2, '#ff8f36'], [0.55, '#ee6c1c'], [0.82, '#c24c16'], [1, '#7f2d18']])); q.save(); q.clip(P(body));
    ink(q, 'M-188 -57 C-156 -72 -124 -78 -82 -76 C-10 -74 70 -76 168 -69', 3.4, '#ffe0ae99'); ink(q, 'M-200 -40 C-120 -42 60 -42 200 -41', 2, '#8f341855');
    ink(q, 'M-146 -30 C-147 -60 -126 -73 -106 -73 C-85 -73 -66 -60 -65 -30', 4, '#ffc98a77'); ink(q, 'M83 -30 C82 -58 102 -71 121 -71 C141 -71 160 -58 159 -30', 4, '#ffc98a77'); [F, R].forEach(x => disc(q, x, -r, 35.5, INK)); q.restore(); ink(q, body, 2.6);
    ink(q, 'M-66 -27 L80 -26', 4, '#4a1d1c'); ink(q, 'M-66 -29 L80 -28', 1.8, '#ddd5de');
    ink(q, 'M-51 -83 C-50 -62 -44 -44 -28 -31 L68 -30 C71 -48 71 -66 69 -83', 1.8, '#7a2a16'); ink(q, 'M-46 -74 L-27 -73', 4); ink(q, 'M-45 -74.6 L-29 -73.8', 1.8, '#f1eaee'); // door
    ink(q, 'M72 -83 C100 -78 140 -70 166 -62', 1.6, '#8f341888'); for (let i = 0; i < 6; i++) ink(q, 'M' + (-174 + i * 6.4) + ' ' + (-67.4 - i * 3.5) + ' l5 -2.7', 1.8, '#5d2217');
    // short wraparound rear glass; its top edge carries straight on into the tail
    const glass = 'M-76 -120 C-94 -113.5 -114.5 -104.5 -135 -93.75 C-114 -88 -92 -85 -69 -84 Z'; fill(q, glass, grad(q, -119, -84, [[0, '#c3d2e2'], [0.55, '#6f7a98'], [1, '#3a3454']])); fill(q, 'M-80 -114 C-94 -109 -108 -102 -121 -95.4 L-111 -93 C-100 -99 -88 -104 -78 -108 Z', '#ffe9d655'); ink(q, glass, 2.6);
    // brushed steel hoop, leaning back
    const hoop = 'M-71 -83 C-73 -96 -76 -110 -79 -119 C-74 -124 -64 -125 -57 -123 C-57 -110 -54 -96 -49 -83 Z', h = q.createLinearGradient(-78, 0, -50, 0); [[0, '#8f8798'], [0.35, '#fffafa'], [0.62, '#c9c0cc'], [1, '#847a90']].forEach(([a, c]) => h.addColorStop(a, c)); fill(q, hoop, h); ink(q, hoop, 2.4); [0, 1, 2].forEach(i => ink(q, 'M' + (-69.5 + i * 4.4) + ' -112 l1.4 11', 1.6, '#4a4054'));
    // screen, quarter window and mirror
    fill(q, 'M14 -121 L56 -84 L24 -84 Z', '#a9c4d866'); ink(q, 'M25 -84 L15 -119', 2); ink(q, 'M13 -122 L57 -84', 4.8); ink(q, 'M13.4 -121.6 L56 -84.8', 2.2, '#f1eaee'); both(q, 'M40 -86 C39 -93 43 -96 49 -95 L52 -86 Z', '#ddd5de', 1.8);
    // headlamp: round, upright, in the end of the fender
    q.save(); q.translate(179.5, -61); q.rotate(-0.36); [[7, 12.6, INK], [5.5, 11, '#f1eaee'], [3.9, 9.2, '#fff3cf']].forEach(([a, b, c], k) => { q.fillStyle = c; q.beginPath(); q.ellipse(k * 0.6, 0, a, b, 0, 0, TAU); q.fill(); }); q.restore();
    both(q, 'M160 -41 L193 -43 C198 -41 198 -34 193 -32 L161 -31 Z', '#ddd5de'); both(q, 'M176 -48.6 L190 -48 L192 -43 L176 -42.4 Z', '#ffb13d', 1.5);
    both(q, 'M-198 -46 L-158 -43 L-158 -33 L-195 -34 C-201 -37 -202 -43 -198 -46 Z', '#ddd5de'); both(q, 'M-195 -57.6 L-176 -58 L-175 -47.6 L-198 -47.6 Z', '#d42f2a', 1.5); fill(q, 'M-182 -57 L-177 -57 L-176 -48.6 L-182 -48.6 Z', '#ffb13d');
    wheel(q, F, r, 21, 'petal'); wheel(q, R, r, 21, 'petal');
  });

  const nsx = car(316, q => {
    const F = 119, R = -134, r = 30.5; shadow(q, -211, 213); q.save(); q.scale(0.95, 1);
    both(q, 'M-221 -80 C-223 -88 -220 -94 -211 -94.6 C-196 -95 -178 -92 -160 -85 L-172 -84 C-184 -88 -198 -89.6 -208 -89 C-212 -88.4 -212 -84 -210 -79 Z', '#e02a30'); ink(q, 'M-212 -92 C-198 -92.6 -186 -90.6 -176 -88', 1.8, '#ff9c8c'); // low wing out of the fenders
    const body = 'M-206 -27 C-215 -32 -221 -44 -222 -56 C-222.5 -66 -222 -74 -219 -80 C-214 -83 -206 -83.6 -196 -84 C-172 -85 -146 -86 -119 -86 C-80 -85 -30 -81 20 -80 C46 -79 66 -79 84 -79.6 C112 -80 146 -75 176 -66 C198 -59 213 -52 219 -45 C223 -38 223 -25 217 -15 L160 -14 L-100 -17 L-176 -20 C-190 -21 -198 -23 -206 -27 Z';
    fill(q, body, grad(q, -87, -13, [[0, '#ff8271'], [0.16, '#f5383a'], [0.5, '#dc1c2c'], [0.78, '#a51127'], [1, '#6a0e24']])); q.save(); q.clip(P(body));
    ink(q, 'M-218 -74 C-170 -80 -100 -80 -40 -74 C30 -69 120 -74 206 -50', 3.2, '#ffc0ac99'); ink(q, 'M-222 -50 C-190 -54 -178 -62 -172 -64', 1.8, '#6f0f2477');  ink(q, 'M-100 -26 L86 -24', 2, '#6f0f24aa');
    ink(q, 'M-173 -30 C-174 -58 -155 -71 -134 -71 C-113 -71 -95 -58 -95 -30', 3.6, '#ff8a7a88'); ink(q, 'M80 -28 C79 -58 99 -70 119 -70 C140 -70 158 -58 158 -28', 3.6, '#ff8a7a88'); fill(q, 'M-104 -15 L230 -13 L230 -6 L-104 -6 Z', INK); [F, R].forEach(x => disc(q, x, -r, 35, INK)); q.restore(); ink(q, body, 2.6);
    // cabin: black roof well forward, glass falling to a point over the rear wheel
    const top = 'M86 -79.6 C66 -93 44 -107 22 -114 C6 -118 -20 -118.6 -40 -115 C-66 -108 -94 -97 -122 -86 C-100 -84 -80 -83 -62 -82 L40 -79 Z'; both(q, top, '#1b1424', 2.4); ink(q, 'M24 -113 C4 -116.6 -20 -117 -38 -113.6', 1.8, '#9a93b4');
    fill(q, 'M81 -80.4 C62 -93 44 -103 27 -109 L60 -80 Z', '#b4cadd'); fill(q, 'M-58 -106 C-78 -99 -98 -92 -114 -86 L-86 -84.6 Z', grad(q, -106, -84, [[0, '#8b93ae'], [1, '#474060']]));
    const win = 'M54 -80 C42 -94 30 -104 18 -110 C2 -113.6 -20 -114 -36 -111 C-46 -104 -56 -94 -62 -83 C-30 -81 20 -80 54 -80 Z'; fill(q, win, grad(q, -113, -80, [[0, '#b7c8dc'], [0.5, '#6b7593'], [1, '#352e4c']])); fill(q, 'M4 -112 L-16 -113 L-44 -82.4 L-24 -81.4 Z', '#ffe9d64d'); ink(q, win, 1.8); ink(q, 'M34 -99 L32 -80.4', 1.6);
    // door, and the scoop cut in just ahead of the rear wheel
    ink(q, 'M-60 -82 C-68 -80 -70 -75 -70 -68 C-69 -52 -62 -38 -54 -28 C-49 -22 -44 -20 -36 -20 L72 -19 C76 -42 75 -64 70 -79', 1.8, '#5f0c22'); ink(q, 'M-69 -69 C-30 -68 30 -66 74 -62', 1.8, '#6f0f2499'); disc(q, -57, -75, 1.8, '#2a1a26'); fill(q, 'M-60 -83 L-53 -92 L-44 -91.6 L-48 -82.6 Z', INK); // the pocket: body colour, sinking toward a thin crescent of slats at its back edge
    const pocket = 'M-95 -70 C-88 -72 -78 -71.6 -71 -71 C-71 -58 -68 -46 -63 -35 C-70 -33.6 -78 -34 -83 -37 C-90 -44 -94 -58 -95 -70 Z', pg = q.createLinearGradient(-94, 0, -62, 0); [[0, '#5c0a1e'], [0.45, '#a81426'], [1, '#e02532']].forEach(([k, c]) => pg.addColorStop(k, c)); fill(q, pocket, pg); ink(q, pocket, 1.5, '#5f0c22'); ink(q, 'M-96.4 -69 C-95 -55 -91 -43 -84 -36 C-79 -32.4 -70 -32.2 -63 -33.4', 1.5, '#ff8a7a');
    const slats = 'M-92.6 -67.6 L-85.4 -67.4 C-85 -58 -82.6 -48 -79.4 -39.6 C-86 -43 -91.4 -55 -92.6 -67.6 Z'; fill(q, slats, '#120b19'); for (let k = 0; k < 6; k++) ink(q, 'M' + (-91 + k * 1.5) + ' ' + (-64 + k * 4.2) + ' l5.4 0.6', 0.9, '#6b5570'); ink(q, 'M-99 -27.5 L-56 -26.5', 1.6, '#6f0f24');
    ink(q, 'M-119 -76 C-119 -79 -117 -80 -113 -80 L-106 -79.6 C-103 -79 -102 -77 -102.6 -73 C-103 -69 -105 -68 -109 -68 L-115 -68.4 C-118 -69 -119.4 -71 -119 -76', 1.1, '#6f0f2488'); // fuel flap
    both(q, 'M50 -80 C47 -88 38 -91 31 -88 C30 -81 38 -78 50 -79 Z', '#f5383a', 1.8);
    // flip-up lamp (shut), side lights, tail lights
    ink(q, 'M146 -73 L178 -64 L172 -61 L142 -69', 1.6, '#6f0f24'); both(q, 'M184 -50 L215 -46.6 L217 -39 L186 -41 Z', '#ffe9c2', 1.6); both(q, 'M160 -49 L172 -48 L172 -42 L160 -42.6 Z', '#ff9a34', 1.5); ink(q, 'M192 -25 L217 -24', 5, '#3d0a1c');
    both(q, 'M-222 -73 L-200 -73 C-198 -67 -198 -63 -200 -59 L-222.4 -58 Z', '#3d0a1c', 1.4); fill(q, 'M-221 -71 L-202 -71 L-201 -66.6 L-221 -66.2 Z', '#ff5a4a'); fill(q, 'M-221.4 -64 L-201 -64 L-201.6 -60.6 L-221.4 -60 Z', '#ff8a4a');
    q.save(); q.translate(70, -90); q.rotate(0.6); q.fillStyle = '#fff6dc'; q.fillRect(-9, -3, 17, 8); q.restore(); // the ticket
    q.restore(); wheel(q, F * 0.95, r, 21, 'five'); wheel(q, R * 0.95, r, 21.5, 'five');
  });
  // ---- Everyday ones ----
  const GLASS = (q, d, y0, y1, shine) => { fill(q, d, grad(q, y0, y1, [[0, '#a3b4cc'], [0.5, '#56607e'], [1, '#2c2640']])); q.save(); q.clip(P(d)); (shine || []).forEach(x => fill(q, 'M' + (x + 16) + ' ' + y0 + ' L' + x + ' ' + y0 + ' L' + (x - 34) + ' ' + y1 + ' L' + (x - 14) + ' ' + y1 + ' Z', '#ffe9d640')); q.restore(); };
  const PAINT = (q, d, y0, c) => { fill(q, d, grad(q, y0, -22, [[0, c[0]], [0.35, c[1]], [0.75, c[2]], [1, c[3]]])); };
  const handle = (q, x, y, c) => { ink(q, 'M' + x + ' ' + y + ' l15 0.6', 4.2, '#170e1f88'); ink(q, 'M' + x + ' ' + (y - 0.6) + ' l14 0.5', 2, c); };

  // the new green one: high waist, floating roof, boomerang lamps, black cladding
  const sportage = car(300, q => {
    const F = 134, R = -134, r = 35; shadow(q, -216, 212);
    const body = 'M-206 -38 C-214 -44 -215 -56 -212 -70 C-210 -88 -208 -102 -204 -115 C-196 -126 -186 -138 -178 -150 L-182 -156 C-164 -160 -140 -163 -112 -165 C-60 -168 -10 -165 22 -156 C48 -147 72 -130 92 -115 C122 -114 154 -108 180 -100 C194 -96 203 -88 206 -78 C210 -64 211 -48 208 -38 C202 -27 192 -22 176 -22 L-176 -25 C-190 -27 -200 -32 -206 -38 Z';
    PAINT(q, body, -166, ['#9fc4a6', '#6f9f80', '#3f6f5a', '#274a40']); q.save(); q.clip(P(body));
    ink(q, 'M-204 -106 C-150 -108 -60 -104 60 -102 C120 -102 170 -98 204 -84', 3, '#d9f0d088'); ink(q, 'M-100 -62 C-60 -74 -20 -74 60 -66', 3, '#d9f0d044');
    fill(q, 'M-220 -44 L-186 -47 C-186 -70 -162 -84 -134 -84 C-106 -84 -86 -66 -84 -42 L84 -40 C86 -66 106 -84 134 -84 C162 -84 184 -68 186 -44 L214 -42 L214 -14 L-220 -14 Z', '#231b2b'); ink(q, 'M-82 -43.5 L82 -41.5', 2.6, '#d8d0dc'); ink(q, 'M-214 -49 L-186 -51', 2.4, '#d8d0dc');
    [F, R].forEach(x => disc(q, x, -r, 41, INK)); q.restore(); ink(q, body, 2.6);
    const win = 'M-131 -130 L-110 -152 C-76 -157 -30 -157 6 -152 C34 -144 60 -128 80 -112 L-24 -112.5 C-64 -114 -100 -121 -131 -130 Z'; GLASS(q, win, -156, -112, [-60, 16]); ink(q, win, 2); ink(q, 'M-31 -155 L-28 -113', 8); ink(q, 'M-103 -152 L-103 -125', 2.6); ink(q, 'M82 -110.6 L-24 -111 C-64 -112.6 -100 -119.6 -133 -129 L-146 -152', 2, '#e2dae4');
    fill(q, 'M40 -147 C58 -137 74 -126 88 -115.6 L82 -113 C66 -126 52 -137 36 -145 Z', '#b4cadd'); fill(q, 'M-177 -149 C-186 -138 -194 -127 -202 -116 L-192 -118 C-178 -126 -164 -138 -154 -151 Z', '#2b2440');
    ink(q, 'M-150 -164 C-100 -170 -20 -169 24 -158', 3); ink(q, 'M-148 -165 C-100 -170.6 -20 -170 22 -159.6', 1.4, '#d8d0dc');
    ink(q, 'M-26 -111 L-25 -44', 1.7, '#1d3a33'); ink(q, 'M86 -112 C90 -90 90 -62 84 -42', 1.7, '#1d3a33'); ink(q, 'M-133 -128 C-146 -112 -134 -96 -112 -80', 1.7, '#1d3a33'); handle(q, -116, -102, '#b9dcbc'); handle(q, -12, -100, '#b9dcbc'); both(q, 'M50 -109 C48 -119 58 -122 70 -118 L72 -109 Z', '#6f9f80', 1.8);
    both(q, 'M-205 -114 L-194 -113 L-172 -99 C-180 -95 -194 -96 -207 -93 Z', '#b02436', 1.6); ink(q, 'M-203 -108 L-182 -99.6', 1.8, '#ff8a7a');
    both(q, 'M178 -100 C190 -96 200 -90 204 -80 L206 -62 L197 -68 L194 -84 L176 -94 Z', '#2b2334', 1.6); ink(q, 'M180 -97.6 L196 -87 L200 -70', 3, '#fff4d6'); ink(q, 'M196 -50 L209 -49', 5); ink(q, 'M188 -28 L206 -31', 2.6, '#d8d0dc');
    disc(q, 20, -126, 2, '#ff4a4a'); wheel(q, F, r, 25, 'alloy'); wheel(q, R, r, 25, 'alloy');
  });

  // the sensible beige saloon
  const passat = car(320, q => {
    const F = 140, R = -140, r = 32; shadow(q, -252, 236);
    const body = 'M-242 -32 C-250 -42 -253 -56 -252 -68 C-250 -80 -249 -94 -246 -104 C-236 -110 -218 -112 -198 -113 C-176 -124 -148 -138 -120 -143 C-84 -149 -30 -149 8 -143 C42 -136 70 -120 94 -104 C130 -102 170 -96 202 -84 C220 -78 230 -68 232 -56 C234 -42 232 -32 226 -26 L176 -22 L-196 -24 C-216 -25 -232 -28 -242 -32 Z';
    PAINT(q, body, -148, ['#fbf0d4', '#e6d6ae', '#bda67c', '#806c56']); q.save(); q.clip(P(body));
    ink(q, 'M-246 -92 C-150 -96 -40 -92 80 -90 C140 -88 190 -80 226 -66', 2.8, '#fffaeacc'); ink(q, 'M-250 -56 L-186 -58 M-94 -44 L96 -42', 1.4, '#7a685466'); fill(q, 'M-260 -30 L240 -27 L240 -14 L-260 -14 Z', '#4a3d48'); [F, R].forEach(x => disc(q, x, -r, 37, INK)); q.restore(); ink(q, body, 2.6);
    const win = 'M-143 -109 C-126 -126 -102 -136 -78 -138 C-50 -140 -18 -140 4 -137 C32 -131 58 -116 78 -101 L-20 -103 C-64 -103 -106 -104 -134 -103 C-141 -104 -145 -106 -143 -109 Z'; GLASS(q, win, -139, -101, [-50, 14]); ink(q, win, 4); ink(q, win, 2, '#e9e2ea'); ink(q, 'M-24 -138 L-20 -103', 8); ink(q, 'M-112 -130 L-108 -104', 2.8);
    fill(q, 'M28 -137.6 C52 -129 72 -116 89 -104 L82 -103 C64 -117 46 -129 22 -136.6 Z', '#b4cadd'); fill(q, 'M-126 -140 C-150 -134 -172 -124 -190 -114 L-176 -113 C-160 -123 -142 -131 -122 -137 Z', '#6f7a98');
    ink(q, 'M-21 -102 L-20 -32', 1.7, '#7a6854'); ink(q, 'M98 -101 C104 -80 104 -54 98 -32', 1.7, '#7a6854'); ink(q, 'M-134 -102 C-138 -84 -118 -70 -102 -50', 1.7, '#7a6854'); handle(q, -112, -90, '#fffaea'); handle(q, -8, -89, '#fffaea'); both(q, 'M52 -101 C50 -110 60 -113 70 -109 L72 -101 Z', '#e6d6ae', 1.8); ink(q, 'M-96 -37 L96 -35', 2.4, '#e9e2ea');
    both(q, 'M-249 -101 C-240 -104 -230 -104 -222 -101 C-224 -92 -232 -86 -251 -84 Z', '#c22c38', 1.6); ink(q, 'M-246 -95 L-230 -96', 2, '#ff9a8a'); ink(q, 'M-251 -54 L-200 -52', 2.2, '#e9e2ea'); both(q, 'M196 -85 C212 -81 224 -74 228 -64 C216 -64 204 -70 196 -85 Z', '#fff4d6', 1.6); ink(q, 'M216 -46 L232 -45', 4);
    wheel(q, F, r, 23, 'alloy'); wheel(q, R, r, 23, 'alloy');
  });

  // your small pickup: square cab, short open bed, a bag of compost in the back
  const maverick = car(332, q => {
    const F = 149, R = -158, r = 36; shadow(q, -252, 256);
    both(q, 'M-196 -108 C-200 -126 -188 -134 -168 -132 C-146 -134 -138 -124 -142 -108 Z', '#8a6a4c', 2.2); ink(q, 'M-184 -124 C-172 -120 -160 -121 -150 -125', 1.8, '#5f4636'); ink(q, 'M-126 -112 L-118 -150', 3.4); ink(q, 'M-126 -112 L-118 -150', 1.6, '#c99a6a'); // compost and a rake
    const body = 'M-244 -42 C-250 -44 -251 -52 -250 -62 L-249 -106 C-249 -113 -246 -117 -240 -117 L-98 -117 C-93 -134 -88 -152 -82 -166 C-78 -172 -70 -174 -58 -175 C-20 -177 24 -176 46 -172 C68 -162 90 -140 108 -120 C146 -120 190 -117 220 -112 C238 -108 248 -102 250 -92 L253 -56 C254 -44 250 -36 242 -32 L196 -28 L-214 -32 C-230 -34 -238 -38 -244 -42 Z';
    PAINT(q, body, -176, ['#d8e8ee', '#a9c6d4', '#7698ae', '#45617a']); q.save(); q.clip(P(body));
    ink(q, 'M-248 -100 C-150 -100 20 -98 100 -100 C160 -102 220 -98 250 -86', 3, '#f4fbff99'); fill(q, 'M-100 -46 L96 -44 L96 -20 L-100 -20 Z', '#2a2234'); fill(q, 'M-256 -64 L-214 -60 L-206 -24 L-256 -24 Z', '#2a2234'); fill(q, 'M198 -26 L206 -52 L258 -56 L258 -20 Z', '#2a2234');
    [F, R].forEach(x => { ink(q, 'M' + (x - 47) + ' -30 C' + (x - 48) + ' -66 ' + (x - 26) + ' -86 ' + x + ' -86 C' + (x + 26) + ' -86 ' + (x + 48) + ' -66 ' + (x + 47) + ' -30', 3.4, '#eef8fc88'); disc(q, x, -r, 43, INK); }); q.restore(); ink(q, body, 2.6); fill(q, 'M-248 -119 L-99 -119 L-97 -113 L-248 -113 Z', INK); ink(q, 'M-100 -117 L-99 -42', 1.8, '#3a536a');
    const w1 = 'M-86 -122 C-82 -138 -78 -152 -72 -164 L-18 -167 L-16 -117 L-84 -116 Z', w2 = 'M-8 -167 L36 -165 C56 -155 72 -138 84 -119 L-6 -117 Z'; [w1, w2].forEach((w, i) => { GLASS(q, w, -167, -116, [i ? 24 : -44]); ink(q, w, 2.2); }); ink(q, 'M-13 -167 L-11 -116', 7);
    fill(q, 'M52 -167 C72 -154 88 -138 102 -121 L94 -120 C80 -138 64 -154 46 -166 Z', '#b4cadd');
    ink(q, 'M-12 -115 L-10 -47', 1.8, '#3a536a'); ink(q, 'M88 -116 C92 -92 92 -66 88 -46', 1.8, '#3a536a'); ink(q, 'M-88 -116 L-92 -84 C-92 -70 -100 -60 -102 -48', 1.8, '#3a536a'); [-78, 2].forEach(x => ink(q, 'M' + x + ' -100 l17 0.5', 4.6)); both(q, 'M54 -116 C52 -130 64 -134 78 -130 L80 -116 Z', '#a9c6d4', 2); fill(q, 'M94 -110 L106 -110 L101 -92 L95 -86 Z', INK);
    both(q, 'M-251 -110 L-239 -110 C-236 -100 -236 -86 -239 -74 L-251 -74 Z', '#c22c38', 1.8); ink(q, 'M-246 -104 L-246 -80', 2.4, '#ff9a8a'); both(q, 'M206 -106 C222 -105 238 -102 248 -96 L251 -72 L212 -74 Z', '#2b2334', 1.8); ink(q, 'M211 -100 L243 -95 M214 -79 L247 -77', 3.2, '#fff4d6'); both(q, 'M222 -93 L240 -91 L241 -83 L223 -84 Z', '#fff4d6', 1.2); both(q, 'M203 -62 L213 -62 L213 -56 L203 -56 Z', '#ff9a34', 1.3);
    wheel(q, F, r, 24.5, 'black'); wheel(q, R, r, 24.5, 'black');
  });

  const van = car(326, (q => {
    const F = 152, R = -138, r = 34; shadow(q, -246, 250);
    const body = 'M-244 -36 L-246 -196 C-246 -206 -240 -210 -230 -210 L52 -212 C84 -211 104 -202 118 -184 L158 -124 C190 -120 222 -112 236 -100 C246 -90 250 -70 249 -44 C248 -34 242 -28 232 -28 L-232 -30 C-240 -30 -244 -32 -244 -36 Z';
    PAINT(q, body, -212, ['#fffaf4', '#ece3e4', '#c3b6c2', '#7f7288']); q.save(); q.clip(P(body)); fill(q, 'M-250 -52 L252 -50 L252 -20 L-250 -20 Z', '#3a3144'); ink(q, 'M-246 -118 L60 -118', 2, '#9a8c9e'); [F, R].forEach(x => disc(q, x, -r, 41, INK)); q.restore(); ink(q, body, 2.6);
    const win = 'M62 -194 L100 -190 C116 -172 130 -150 142 -128 L62 -126 Z'; GLASS(q, win, -194, -126, [100]); ink(q, win, 2.2); fill(q, 'M112 -196 L122 -186 L156 -128 L148 -128 Z', '#b4cadd'); [-84, 48].forEach(x => ink(q, 'M' + x + ' -206 L' + x + ' -54', 1.8, '#6f6276')); ink(q, 'M150 -122 C152 -100 146 -76 116 -60', 1.8, '#6f6276'); handle(q, 66, -108, '#3a3144'); handle(q, 24, -108, '#3a3144'); both(q, 'M124 -124 L124 -150 L136 -150 L138 -124 Z', '#2b2334', 1.8);
    both(q, 'M214 -108 C230 -104 242 -94 245 -80 L222 -82 Z', '#fff4d6', 1.8); both(q, 'M-246 -130 L-238 -130 L-238 -84 L-246 -84 Z', '#c22c38', 1.6); fill(q, 'M-232 -186 L-92 -186 L-92 -136 L-232 -136 Z', '#c4506a'); q.fillStyle = '#fff2e4'; q.font = '800 32px "Trebuchet MS"'; q.fillText('PARCEL', -228, -150);
    wheel(q, F, r, 22, 'steel'); wheel(q, R, r, 22, 'steel');
  }));

  // the packed-up wagon, seen from behind
  const estate = sprite(170, 190, 85, 168, q => {
    q.lineJoin = q.lineCap = 'round'; q.scale(0.68, 0.68); q.fillStyle = '#170e1f88'; q.beginPath(); q.ellipse(10, -4, 102, 16, 0, 0, TAU); q.fill(); [-66, 66].forEach(x => both(q, 'M' + (x - 13) + ' -40 L' + (x + 13) + ' -40 L' + (x + 13) + ' -4 C' + (x + 13) + ' 0 ' + (x - 13) + ' 0 ' + (x - 13) + ' -4 Z', '#241b2c', 2));
    const body = 'M-84 -26 C-90 -44 -92 -72 -88 -94 C-82 -106 -76 -128 -68 -150 C-62 -158 -50 -161 0 -162 C50 -161 62 -158 68 -150 C76 -128 82 -106 88 -94 C92 -72 90 -44 84 -26 Z'; PAINT(q, body, -162, ['#c9aee0', '#9a78b8', '#6b4d8c', '#402c5c']); ink(q, body, 3);
    const win = 'M-58 -146 C-30 -150 30 -150 58 -146 C64 -130 70 -116 74 -104 L-74 -104 C-70 -116 -64 -130 -58 -146 Z'; GLASS(q, win, -148, -104, [-20, 40]); fill(q, 'M-52 -104 L-52 -126 L-16 -126 L-16 -104 Z', '#c8945a'); ink(q, 'M22 -106 C10 -114 34 -124 24 -134 C20 -140 12 -136 14 -130', 5, '#ff8fb4'); q.fillStyle = '#ff8fb4'; q.beginPath(); q.ellipse(26, -109, 15, 8, 0, 0, TAU); q.fill(); ink(q, win, 2.6);
    both(q, 'M-87 -94 L-58 -92 L-60 -70 L-90 -68 Z', '#c22c38', 1.8); both(q, 'M87 -94 L58 -92 L60 -70 L90 -68 Z', '#c22c38', 1.8); ink(q, 'M-84 -82 L-64 -81 M84 -82 L64 -81', 2.4, '#ff9a8a'); both(q, 'M-24 -82 L24 -82 L24 -66 L-24 -66 Z', '#f2e6c8', 1.6); both(q, 'M-88 -48 L88 -48 L86 -28 L-86 -28 Z', '#4b3566', 2); ink(q, 'M-56 -98 L56 -98', 1.6, '#e4d0f4');
    ink(q, 'M-60 -166 L60 -166', 4); both(q, 'M-56 -190 C-58 -170 -58 -170 -54 -168 L56 -168 C60 -172 58 -190 54 -192 Z', '#d8683a', 2.4); both(q, 'M-36 -212 C-42 -206 -42 -196 -36 -192 L38 -192 C44 -198 44 -208 38 -212 Z', '#4f8f86', 2.4); ink(q, 'M-26 -212 L-26 -168 M28 -212 L28 -168', 2, '#f4e0b8');
  });
  root.Cars = { targa, nsx, sportage, passat, maverick, van, estate };
})(window);
