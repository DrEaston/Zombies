// Everyone on the street: small figures for walking about, and larger faces for talking.
(function (root) {
  'use strict';
  const { TAU, C, poly, oval, line, glow, fade } = Art, INK = '#170e1f';
  const blobs = (g, list, a, b) => { list.forEach(([x, y, r]) => oval(g, x, y, r + 1.2, r + 1.2, INK)); list.forEach(([x, y, r]) => oval(g, x, y, r, r, x > 3 ? b : a)); list.forEach(([x, y, r]) => { if (x < 3) oval(g, x - r * 0.3, y - r * 0.35, r * 0.35, r * 0.28, '#ffffff22'); }); };

  // ---- Small figure. Feet at (0, 0), about 95 px tall ----
  function person(g, o) {
    const ck = o.clock || 0, mv = o.moving ? 1 : 0, st = Math.sin((o.t || 0) * 9) * mv, side = o.dir === 's', back = o.dir === 'b', ill = o.ill, w = o.wide || 1, br = Math.sin(ck * 2.2) * 0.6, K = (o.size || 1) * 1.16, D = o.duck ? 15 : 0;
    g.save(); g.scale(K * (o.flip ? -1 : 1), K);
    const leg = (x, k, c) => { const fx = x * w + (side ? k * 9 : 0), fy = side ? -Math.max(0, -k) * 2 : -Math.max(0, k) * 5, mid = [x * w + (side ? k * 4 + D * 0.6 : Math.sign(x) * D * 0.4), -20 + D * 0.4]; line(g, [[x * w * 0.8, -38 + D], mid, [fx, fy - 4]], INK, 8.6 * Math.sqrt(w)); line(g, [[x * w * 0.8, -38 + D], mid, [fx, fy - 5]], c, 6 * Math.sqrt(w)); poly(g, [[fx - 4.4, fy - 7], [fx + 4, fy - 7], [fx + (side ? 8.4 : 5), fy], [fx - 5, fy]], o.shoes || INK); };
    leg(side ? -1 : -4.4, -st, o.legs[1]); leg(side ? 1 : 4.4, st, o.legs[0]);
    g.save(); g.translate(0, -38 + D); g.rotate((side && D ? 0.2 : 0) + (ill ? 0.15 : 0.02) * (side ? 1 : 0.2) + (mv && side ? 0.06 : 0)); g.translate(0, 38 - br * 0.5);
    const tail = () => { if (!o.scarf) return; const t = ck * 4, d = side ? -1 : 0.75, L = 25 + mv * 11; g.lineCap = 'round'; [[8.6, INK], [5.8, o.scarf]].forEach(([wd, c]) => { g.strokeStyle = c; g.lineWidth = wd; g.beginPath(); g.moveTo(d * 4, -64); g.bezierCurveTo(d * 14, -62 + Math.sin(t) * 3, d * 20, -50 + Math.sin(t + 1) * 5, d * L, -50 + mv * -8 + Math.sin(t + 2) * 6); g.stroke(); }); };
    if (!back) tail();
    const arm = (x, k, c) => { const ex = x + (side ? k * 6 : Math.sign(x) * 2.5), up = o.wipe ? Math.sin(ck * 2.4) * 5 : 0, hx = ex + (side ? k * 6 + 2 : 0) + up, hy = o.wipe && x > 0 ? -66 : -35; line(g, [[x, -59], [ex, o.wipe && x > 0 ? -56 : -47], [hx, hy]], INK, 8.6); line(g, [[x, -59], [ex, o.wipe && x > 0 ? -56 : -47], [hx, hy - 1.5]], c, 5.8); oval(g, hx, hy + 1.5, 3, 3.2, o.skin); return [hx, hy + 1.5]; };
    let hand = null; if (side) arm(1, -st, o.coat[1]); else { hand = arm(10.4 * w, 0, o.coat[1]); arm(-10.4 * w, 0, o.coat[0]); }
    const hem = o.hem || -22, sw = mv * 2.4 + Math.sin(ck * 3), A = (side ? 8.4 : 10.6) * w, B = (side ? 10.4 : 12.6) * w;
    g.beginPath(); g.moveTo(-A, -62); g.quadraticCurveTo(-A - 1.5 * w, -46, -B - sw, hem); g.quadraticCurveTo(0, hem + 4, B - sw * 0.5, hem); g.quadraticCurveTo(A + 0.5 * w, -46, A, -62); g.quadraticCurveTo(0, -68, -A, -62); g.closePath(); g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke(); g.fillStyle = o.coat[0]; g.fill();
    g.save(); g.clip(); poly(g, [[2, -70], [40, -70], [40, 0], [2, 0], [4, -34]], o.coat[1]); g.fillStyle = ill ? '#58f0d82c' : '#ffd49a77'; g.fillRect(-A - 7, -70, 4.6, 60);
    if (o.apron && !back) { poly(g, [[-7 * w, -58], [7 * w, -58], [9 * w, hem + 6], [-9 * w, hem + 6]], o.apron); } if (o.apron && back) { line(g, [[-14, -44], [14, -44]], o.apron, 3); oval(g, 0, -43, 4, 3, o.apron); }
    if (!back && !side && !o.apron) line(g, [[0, -60], [0.6, hem]], INK, 1.2); if (o.stripe) for (let y = -54; y < hem; y += 8) line(g, [[-20, y], [20, y]], o.stripe, 2.4); g.restore();
    if (o.pack && !side) { if (back) { g.fillStyle = INK; g.fillRect(-9.5, -61, 19, 25); g.fillStyle = o.pack; g.fillRect(-8, -59.5, 16, 22); g.fillStyle = '#170e1f55'; g.fillRect(-8, -51, 16, 2); } else { line(g, [[-6, -63], [-7, -46]], o.pack, 2.6); line(g, [[6, -63], [7, -46]], o.pack, 2.6); } }
    if (side) hand = arm(-1, st, o.coat[0]);
    if (o.scarf) { oval(g, 0, -64, side ? 8 : 9.2, 4.6, INK); oval(g, 0, -64.3, side ? 6.6 : 7.8, 3.4, o.scarf); } if (back) tail();
    g.translate(ill ? (side ? 5 : 1) : 0, (ill ? 4 : 0) - br * 0.3);
    const [h1, h2] = o.hair, H = o.style;
    if (H === 'long' || H === 'scarf') { const k = Math.sin(ck * 2) * 1.2; g.beginPath(); g.moveTo(-10.5, -84); g.quadraticCurveTo(-14, -62, -10 + k, H === 'scarf' ? -56 : -50); g.lineTo(10 + k, H === 'scarf' ? -56 : -50); g.quadraticCurveTo(14, -64, 10.5, -84); g.closePath(); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke(); g.fillStyle = h2; g.fill(); }
    if (H === 'puffs') blobs(g, side ? [[-9, -91, 6.4], [-12, -87, 4]] : [[-11.5, -91, 6.4], [-15, -87, 4], [11.5, -91, 6.4], [15, -87, 4]], h1, h2);
    if (side) oval(g, -3, -76, 2, 2.6, o.skin);
    // head: rounder jaw, small features
    g.beginPath(); if (side) { g.moveTo(-8, -85); g.lineTo(8, -85); g.quadraticCurveTo(8.4, -79, 10, -76.4); g.lineTo(8.4, -74.8); g.quadraticCurveTo(8.6, -69, 4, -67.4); g.quadraticCurveTo(-5, -67, -8, -75); } else { g.moveTo(-9.2, -85); g.lineTo(9.2, -85); g.lineTo(9, -75); g.quadraticCurveTo(7.6, -67, 0, -66.4); g.quadraticCurveTo(-7.6, -67, -9, -75); } g.closePath(); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke(); g.fillStyle = o.skin; g.fill();
    if (!back) {
      const eye = x => { if (ill) { oval(g, x, -77, 1.9, 2, '#d6fff7'); glow(g, x, -77, 10, C.teal, 0.8); } else if (o.blink) line(g, [[x - 1.6, -76.6], [x + 1.6, -76.6]], INK, 1.3); else { oval(g, x, -77, 1.5, 2.1, INK); oval(g, x - 0.5, -77.8, 0.6, 0.7, '#fff'); } };
      if (side) eye(5.4); else { eye(-3.9); eye(3.9); line(g, [[-0.6, -73.4], [0.9, -73.2]], '#170e1f55', 1.2); if (!ill) line(g, [[-2, -70.4], [0, -69.9], [2, -70.4]], '#170e1f88', 1.1); }
      if (o.beard) { g.beginPath(); if (side) { g.moveTo(9, -73); g.quadraticCurveTo(8, -64, 1, -65); g.quadraticCurveTo(-5, -67, -6, -76); g.lineTo(2, -72); } else { g.moveTo(-9, -77); g.quadraticCurveTo(-8, -64, 0, -63.4); g.quadraticCurveTo(8, -64, 9, -77); g.quadraticCurveTo(5, -72.6, 0, -72.6); g.quadraticCurveTo(-5, -72.6, -9, -77); } g.closePath(); g.fillStyle = o.beard; g.fill(); }
    }
    const cap = (f, s2, b) => { const p = back ? b : side ? s2 : f; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke(); g.fillStyle = h1; g.fill(); g.save(); g.clip(); g.fillStyle = h2; g.fillRect(3.5, -104, 20, 60); line(g, [[-8, -88], [-3, -91.4], [3, -91]], '#ffffff2e', 2); g.restore(); };
    if (H === 'curl') blobs(g, back ? [[-9, -84, 5], [-6, -92, 5.6], [0, -95, 6], [6, -92, 5.6], [9, -84, 5], [-7, -76, 5], [7, -76, 5], [0, -86, 8], [-3, -74, 5], [3, -74, 5]] : side ? [[-9, -80, 4.6], [-10, -87, 5.2], [-6, -93, 5.4], [0, -95.5, 5.6], [6, -92, 4.8], [-4, -85, 5.6], [2, -89, 5], [-6.5, -75, 3.8]] : [[-10, -83, 3.6], [-10.4, -89, 4.6], [-6, -93.6, 5.2], [0, -95.6, 5.6], [6, -93.6, 5.2], [10.4, -89, 4.6], [10, -83, 3.6], [-4.4, -88.4, 4], [0.6, -89, 4.2], [5, -88.4, 4]], h1, h2);
    else if (H === 'puffs') cap([[-9.8, -77], [-10.8, -86], [-6, -92.6], [0, -94], [6, -92.6], [10.8, -86], [9.8, -77], [8, -83.6], [0, -88], [-8, -83.6]], [[-8, -74], [-10.6, -84], [-7, -92], [0, -94], [7, -91.6], [9.4, -85], [4, -87], [-1, -83], [-3, -76]], [[-10, -74], [-11, -86], [-6, -92.6], [0, -94], [6, -92.6], [11, -86], [10, -74], [0, -68]]);
    else if (H === 'short') cap([[-9.8, -78], [-10.6, -87], [-6, -93], [0, -94.6], [6, -93.4], [10.6, -87], [9.8, -78], [8, -85], [-6, -86.4]], [[-7, -72], [-10.4, -82], [-8, -91], [0, -94.6], [7, -92.6], [9.6, -86], [2, -86.4], [-2, -79], [-5, -75]], [[-9.6, -73], [-11, -86], [-6, -93], [0, -94.6], [6, -93], [11, -86], [9.6, -73], [0, -69]]);
    else if (H === 'long') cap([[-10.6, -68], [-12, -84], [-7, -93], [0, -95], [7, -93], [12, -84], [10.6, -68], [8.6, -80], [0, -88.5], [-8.6, -80]], [[-9, -60], [-12.4, -80], [-8, -92], [0, -95], [8, -92], [10, -85], [3, -86], [-2, -76], [-4, -62]], [[-11, -60], [-12.4, -82], [-7, -93], [0, -95], [7, -93], [12.4, -82], [11, -60], [0, -54]]);
    else if (H === 'scarf') cap([[-10.6, -68], [-12, -84], [-7, -93.6], [0, -95], [7, -93.6], [12, -84], [10.6, -68], [7.6, -71], [8.4, -82], [0, -87.4], [-8.4, -82], [-7.6, -71]], [[-9, -62], [-12, -80], [-8, -92], [0, -95], [7.6, -92], [9.4, -84], [4, -84.6], [2.6, -70], [4, -64]], [[-11, -62], [-12.4, -82], [-7, -93], [0, -95], [7, -93], [12.4, -82], [11, -62], [0, -57]]);
    else if (H === 'bald' && !back) { blobs(g, side ? [[-8, -79, 3]] : [[-9.6, -80, 2.6], [9.6, -80, 2.6]], h1, h2); oval(g, -3, -84, 3, 1.6, '#ffffff33', -0.4); } else if (H === 'bald') { poly(g, [[-9, -86], [-6, -93], [0, -95], [6, -93], [9, -86]], o.skin); blobs(g, [[-8, -78, 4], [0, -76, 5], [8, -78, 4]], h1, h2); }
    if (o.band) { line(g, back || !side ? [[-10.6, -86], [10.6, -86]] : [[-10, -85], [9, -87]], INK, 6); line(g, back || !side ? [[-10.4, -86], [10.4, -86]] : [[-9.8, -85], [8.8, -87]], o.band, 3.8); }
    if (o.hood) { g.beginPath(); g.moveTo(-12, -66); g.quadraticCurveTo(-15, -98, 0, -98); g.quadraticCurveTo(15, -98, 12, -66); if (!back) { g.quadraticCurveTo(9, -90, side ? 5 : 0, -90); g.quadraticCurveTo(-9, -90, -12, -66); } g.closePath(); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke(); g.fillStyle = o.hood; g.fill(); }
    if (o.cap) { poly(g, [[-11.6, -87], [-11, -95.6], [0, -98.6], [11, -95.6], [11.6, -87]]); g.strokeStyle = INK; g.stroke(); g.fillStyle = o.cap; g.fill(); if (!back) poly(g, side ? [[2, -88], [16, -85.4], [11, -89]] : [[-9.4, -88], [9.4, -88], [7, -84.4], [-7, -84.4]], INK); oval(g, side ? 8 : 0, -92.4, 1.9, 1.9, '#d8b26a'); }
    g.restore(); if (o.holds && hand) o.holds(g, hand[0], hand[1]); g.restore();
  }

  // ---- Face for talking, 300 x 340: flat shapes, strong shadow, ordinary-sized eyes ----
  function portrait(g, o) {
    const [s1, s2] = o.skin, ill = o.ill || 0, w = 300, h = 340, [h1, h2, h3] = o.hair; g.clearRect(0, 0, w, h); g.lineJoin = g.lineCap = 'round';
    g.save(); g.beginPath(); g.roundRect(0, 0, w, h, 10); g.clip(); g.fillStyle = fade(g, 0, 0, w * 0.6, h, ...o.sky); g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) poly(g, [[40 + i * 75, 0], [78 + i * 75, 0], [-40 + i * 75, h], [-110 + i * 75, h]], '#ffe7c018');
    g.translate(150, 178); const k = o.child ? 0.94 : 1; g.scale(k, k);
    const shape = (fn, fill, wd) => { g.beginPath(); fn(); g.strokeStyle = INK; g.lineWidth = wd || 3.4; g.stroke(); g.fillStyle = fill; g.fill(); };
    const many = list => blobs(g, list.map(([x, y, r]) => [x, y, r]), h1, h2);
    if (o.style === 'puffs') many([[-84, -86, 30], [-104, -66, 19], [-66, -108, 20], [-98, -104, 18], [84, -86, 30], [104, -66, 19], [66, -108, 20], [98, -104, 18]]);
    if (o.style === 'curl') many([[-64, -40, 26], [-70, -74, 28], [-44, -104, 30], [0, -116, 34], [44, -104, 30], [70, -74, 28], [64, -40, 26], [-60, -8, 18], [60, -8, 18]]);
    if (o.style === 'long') shape(() => { g.moveTo(-74, -70); g.bezierCurveTo(-104, 20, -82, 90, -92, 170); g.lineTo(92, 170); g.bezierCurveTo(82, 90, 104, 10, 74, -70); g.quadraticCurveTo(0, -140, -74, -70); }, h2);
    const wide = o.wide || 1;
    shape(() => { g.moveTo(-128 * wide, 170); g.quadraticCurveTo(-116 * wide, 104, -42, 90); g.lineTo(42, 90); g.quadraticCurveTo(116 * wide, 104, 128 * wide, 170); }, o.coat[0]); poly(g, [[26, 92], [42, 91], [84 * wide, 101], [114 * wide, 124], [127 * wide, 170], [40, 170]], o.coat[1]);
    if (o.stripe) for (let i = 0; i < 4; i++) line(g, [[-118 + i * 6, 118 + i * 15], [116 - i * 5, 118 + i * 15]], o.stripe, 4);
    shape(() => { g.moveTo(-23, 40); g.lineTo(-27, 94); g.quadraticCurveTo(0, 118, 27, 94); g.lineTo(23, 40); }, s2);
    if (o.apron) { poly(g, [[-46, 122], [46, 122], [58, 170], [-58, 170]], o.apron); line(g, [[-40, 124], [-26, 92]], o.apron, 8); line(g, [[40, 124], [26, 92]], o.apron, 8); }
    if (o.scarf) { shape(() => { g.moveTo(-60, 88); g.quadraticCurveTo(0, 70, 60, 88); g.quadraticCurveTo(70, 112, 44, 126); g.quadraticCurveTo(0, 138, -46, 124); g.quadraticCurveTo(-72, 110, -60, 88); }, o.scarf[0]); line(g, [[-40, 98], [0, 111], [42, 100]], o.scarf[1], 5); } else if (o.coat[2]) shape(() => { g.moveTo(-26, 86); g.lineTo(-56, 95); g.lineTo(-30, 136); g.lineTo(0, 110); g.lineTo(30, 136); g.lineTo(56, 95); g.lineTo(26, 86); g.lineTo(0, 108); }, o.coat[2]);
    if (o.badge) { g.save(); g.translate(62, 142); g.rotate(0.12); g.fillStyle = INK; g.fillRect(-27, -13, 54, 27); g.fillStyle = '#e9dcc4'; g.fillRect(-24, -10, 48, 21); g.fillStyle = '#4a2b50'; g.font = '700 13px "Trebuchet MS"'; g.textAlign = 'center'; g.fillText(o.badge, 0, 5); g.restore(); }
    if (o.style !== 'scarf' && o.style !== 'long') [-1, 1].forEach(e => shape(() => g.ellipse(e * 60, 0, 9, 15, e * 0.15, 0, TAU), e < 0 ? s1 : s2, 3));
    const head = () => { g.moveTo(-58, -46); g.bezierCurveTo(-62, 10, -56 * (o.jaw || 1), 40, -26 * (o.jaw || 1), 58); g.quadraticCurveTo(0, 70, 26 * (o.jaw || 1), 58); g.bezierCurveTo(56 * (o.jaw || 1), 40, 62, 10, 58, -46); g.quadraticCurveTo(0, -104, -58, -46); };
    shape(head, s1); g.save(); g.beginPath(); head(); g.clip(); poly(g, [[30, -90], [80, -90], [80, 80], [2, 80], [34, 34], [42, 4]], s2); g.fillStyle = s2; g.fillRect(-70, -90, 140, 40);
    if (!ill) { glow(g, -36, 26, 18, '#ff6a5a', 0.28); glow(g, 34, 26, 18, '#ff6a5a', 0.22); }
    if (o.lines) { line(g, [[-46, 16], [-36, 22]], s2, 2.4); line(g, [[-26, 36], [-31, 48]], s2, 2.6); line(g, [[26, 36], [31, 48]], '#170e1f33', 2.6); line(g, [[-22, -54], [14, -55]], s2, 2.2); }
    if (o.beard) { g.beginPath(); g.moveTo(-64, -10); g.bezierCurveTo(-58, 14, -40, 26, -24, 30); g.quadraticCurveTo(0, 22, 24, 30); g.bezierCurveTo(40, 26, 58, 14, 64, -10); g.lineTo(70, 80); g.lineTo(-70, 80); g.closePath(); g.fillStyle = o.beard[0]; g.fill(); poly(g, [[34, 24], [70, -10], [70, 80], [10, 80]], o.beard[1]); }
    if (ill) for (let i = 0; i < 5; i++) line(g, [[58 - i * 3, 36 - i * 18], [42 - i * 2, 28 - i * 16], [38, 16 - i * 12]], '#58f0d8' + Math.round(50 + ill * 100).toString(16), 1.8); g.restore();
    [-1, 1].forEach(e => {
      const x = e * 26; g.save(); g.translate(x, -4); g.scale(-e, 1);
      g.beginPath(); g.moveTo(-14, 3); g.quadraticCurveTo(-3, -10 * o.open, 13, 0); g.quadraticCurveTo(2, 10, -14, 3); g.closePath(); g.fillStyle = ill ? '#26323c' : '#fff6ea'; g.fill(); g.save(); g.clip(); oval(g, 0, 0, 7, 7.6, o.eyes); oval(g, 0, 0, 3.4, 3.8, ill > 0.5 ? '#d6fff7' : INK); g.fillStyle = '#170e1f33'; g.fillRect(-16, -12, 32, 6); g.restore(); oval(g, 2.6, -2.6, 1.9, 2, '#fff');
      g.strokeStyle = INK; g.lineWidth = 3.6; g.beginPath(); g.moveTo(-16, 4); g.quadraticCurveTo(-3, -11 * o.open, 14, 0); g.stroke(); g.lineWidth = 1.4; g.globalAlpha = 0.5; g.beginPath(); g.moveTo(-11, 7.5); g.quadraticCurveTo(0, 11, 10, 5); g.stroke(); g.globalAlpha = 1;
      g.strokeStyle = o.brows || h2; g.lineWidth = o.child ? 4 : 5.6; g.beginPath(); g.moveTo(-17, -15 + (o.brow || 0)); g.quadraticCurveTo(-2, -23, 14, -18 - (o.brow || 0) * 0.6); g.stroke(); g.restore(); if (ill > 0.5) glow(g, x, -4, 34, C.teal, 0.5);
    });
    g.strokeStyle = s2 === s1 ? INK : '#170e1f88'; g.lineWidth = 2.6; g.beginPath(); const n = o.nose || 9; g.moveTo(-n, 21); g.quadraticCurveTo(-n * 0.4, 27, 0, 25.5); g.quadraticCurveTo(n * 0.4, 27, n, 21); g.stroke();
    const m = o.smile * 6; g.fillStyle = o.lips || '#170e1f30'; g.beginPath(); g.moveTo(-15, 40 - m * 0.4); g.quadraticCurveTo(-5, 36, 0, 38); g.quadraticCurveTo(5, 36, 15, 40 - m * 0.4); g.quadraticCurveTo(0, 52 + m * 0.4, -15, 40 - m * 0.4); g.fill(); g.strokeStyle = '#170e1fbb'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-16, 40 - m * 0.5); g.quadraticCurveTo(0, 41 + m, 16, 40 - m * 0.5); g.stroke();
    if (o.mole) oval(g, -18, 34, 1.8, 1.8, '#170e1f99'); if (o.freckles) for (let i = 0; i < 9; i++) oval(g, (i < 5 ? -42 : 26) + (i * 7 % 20), 14 + (i * 5 % 9), 1.5, 1.5, '#170e1f44');
    const hairline = (pts, hi) => { g.beginPath(); pts.forEach(([x, y], i) => { if (!i) return g.moveTo(x, y); const [a, b] = pts[i - 1]; g.quadraticCurveTo((a + x) / 2 + (y - b) * 0.07, (b + y) / 2 - (x - a) * 0.02, x, y); }); g.closePath(); g.strokeStyle = INK; g.lineWidth = 3.4; g.stroke(); g.fillStyle = h1; g.fill(); g.save(); g.clip(); poly(g, [[34, -140], [100, -110], [100, 110], [52, 110], [52, -40]], h2); if (hi) { g.strokeStyle = h3; g.lineWidth = 7; g.beginPath(); g.moveTo(-54, -64); g.quadraticCurveTo(-20, -94, 30, -86); g.stroke(); } g.restore(); };
    if (o.style === 'curl') many([[-54, -56, 17], [-36, -72, 20], [-10, -80, 21], [18, -78, 21], [42, -68, 19], [57, -52, 15]]);
    if (o.style === 'puffs') { hairline([[-62, -8], [-66, -52], [-40, -94], [0, -104], [40, -94], [66, -52], [62, -8], [52, -44], [4, -68], [0, -70], [-4, -68], [-52, -44]], true); line(g, [[0, -70], [0, -102]], s2, 2.6); [-1, 1].forEach(e => { oval(g, e * 64, -84, 9, 9, INK); oval(g, e * 64, -84, 6.6, 6.6, o.tie); }); }
    if (o.style === 'short') hairline([[-60, 0], [-68, -50], [-44, -100], [4, -114], [50, -98], [68, -50], [60, 0], [54, -40], [34, -62], [-14, -58], [-50, -42]], true);
    if (o.style === 'long') hairline([[-66, 70], [-76, -30], [-56, -92], [0, -114], [56, -92], [76, -30], [66, 70], [58, 0], [44, -52], [6, -78], [-30, -58], [-56, -6]], true);
    if (o.style === 'scarf') { hairline([[-58, 78], [-80, -10], [-62, -88], [0, -114], [62, -88], [80, -10], [58, 78], [30, 66], [54, 20], [52, -44], [0, -72], [-52, -44], [-54, 20], [-30, 66]], true); }
    if (o.style === 'bald') { many([[-60, -26, 10], [-62, -10, 8], [60, -26, 10], [62, -10, 8]]); oval(g, -18, -72, 16, 6, '#ffffff30', -0.3); }
    if (o.band) { line(g, [[-62, -54], [0, -66], [62, -54]], INK, 22); line(g, [[-61, -54], [0, -66], [61, -54]], o.band, 16); line(g, [[24, -62], [61, -54]], '#170e1f33', 16); }
    if (o.hood) { g.beginPath(); g.moveTo(-100, 110); g.bezierCurveTo(-112, -70, -70, -140, 0, -140); g.bezierCurveTo(70, -140, 112, -70, 100, 110); g.lineTo(62, 84); g.bezierCurveTo(80, 0, 62, -84, 0, -92); g.bezierCurveTo(-62, -84, -80, 0, -62, 84); g.closePath(); g.strokeStyle = INK; g.lineWidth = 3.4; g.stroke(); g.fillStyle = o.hood; g.fill(); }
    if (o.cap) { shape(() => { g.moveTo(-74, -62); g.quadraticCurveTo(-78, -132, 0, -140); g.quadraticCurveTo(78, -132, 74, -62); g.quadraticCurveTo(0, -90, -74, -62); }, o.cap[0]); shape(() => { g.moveTo(-72, -64); g.quadraticCurveTo(0, -92, 72, -64); g.quadraticCurveTo(0, -44, -72, -64); }, o.cap[1]); shape(() => g.arc(0, -106, 10, 0, TAU), '#d8b26a', 3); }
    if (o.chalk) [['#ffe08a', -42, 22], ['#8fe0ff', -36, 30], ['#ff9cc0', 42, 18]].forEach(([c, x, y]) => { g.globalAlpha = 0.8; line(g, [[x - 7, y], [x + 6, y - 5]], c, 5); g.globalAlpha = 1; });
    g.restore(); g.strokeStyle = '#ffd49a'; g.lineWidth = 2; g.beginPath(); g.roundRect(1, 1, w - 2, h - 2, 10); g.stroke();
  }

  // ---- Who they are ----
  const held = { bag: (q, x, y) => { q.fillStyle = INK; q.fillRect(x - 8, y, 17, 17); q.fillStyle = '#d8a25c'; q.fillRect(x - 6, y + 2, 13, 13); }, lead: (q, x, y) => { q.strokeStyle = '#d8604a'; q.lineWidth = 2.4; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + 8, y + 26, x + 22, y + 31); q.stroke(); oval(q, x + 25, y + 31, 4, 3); q.strokeStyle = '#d8604a'; q.stroke(); }, paper: (q, x, y) => { q.save(); q.translate(x, y); q.rotate(-0.2); q.fillStyle = INK; q.fillRect(-7, -13, 15, 18); q.fillStyle = '#f4e8d4'; q.fillRect(-5.4, -11.4, 12, 15); q.fillStyle = '#5f8f8a'; q.fillRect(-3, -8, 7, 2); q.fillRect(-3, -4, 7, 1.4); q.restore(); }, cloth: (q, x, y) => { oval(q, x, y - 1, 7, 5, INK); oval(q, x, y - 1, 5.4, 3.6, '#f4e8d4'); } };
  const FIG = {
    you: { coat: ['#5d6a96', '#3d4669'], legs: ['#3a3550', '#2a263c'], scarf: '#f08a3c', style: 'curl', hair: ['#3a2430', '#261722'], skin: '#a86a48', pack: '#b0574a', hem: -20 },
    june: { coat: ['#f4bd3f', '#c9852c'], legs: ['#5d7fa6', '#40597c'], style: 'puffs', hair: ['#2c1a24', '#1c1018'], skin: '#774630', size: 0.76, hem: -26, shoes: '#c4453e' },
    rosa: { coat: ['#4a5c86', '#313d60'], legs: ['#313d60', '#262f4c'], style: 'long', hair: ['#4a3a40', '#33272e'], skin: '#bd8560', cap: '#3c4c74', wide: 1.12, hem: -24, holds: held.bag },
    wash: { coat: ['#6f5a4a', '#4d3d36'], legs: ['#9fb6cf', '#7a90ac'], style: 'bald', hair: ['#e6ddd6', '#bfb4b4'], skin: '#e0b194', beard: '#e6ddd6', wide: 1.06, hem: -27 },
    dog: { coat: ['#3f7a6c', '#2b564e'], legs: ['#4a4458', '#342f42'], style: 'short', hair: ['#1f1a26', '#15111b'], skin: '#d6a67c', hood: '#357064', hem: -27, holds: held.lead },
    rx: { coat: ['#a0607a', '#74445c'], legs: ['#4d3b58', '#382b42'], style: 'scarf', hair: ['#d9a648', '#a97a34'], skin: '#c08a62', hem: -14, holds: held.paper },
    owner: { coat: ['#b5423c', '#822c30'], legs: ['#3a3344', '#2a2532'], style: 'short', hair: ['#3a3238', '#282228'], skin: '#8a5638', beard: '#5a4a4c', apron: '#eadfce', band: '#eadfce', wide: 1.22, hem: -24, holds: held.cloth }
  };
  const lostSkin = { rosa: '#86827c', wash: '#a09c98', dog: '#948c80', rx: '#8a8076', owner: '#665c58' };
  const DAWN = ['#ffd9a0', '#e0708a', '#5d3670'], COLD = ['#4a8f92', '#3b3d68', '#1d1432'], SOFT = ['#9fe8d8', '#6a6a9c', '#2b2048'];
  const FACE = {
    you: { style: 'curl', hair: ['#3a2430', '#261722', '#7a5060'], skin: ['#b0714d', '#86503a'], eyes: '#5a3420', open: 0.95, smile: 0.35, brow: 1, nose: 11, lips: '#8a4038', coat: ['#5d6a96', '#3d4669'], scarf: ['#f08a3c', '#b8542c'], sky: ['#ffc9a0', '#b85a7c', '#3d2a58'] },
    june: { style: 'puffs', hair: ['#2c1a24', '#1c1018', '#6a4658'], skin: ['#7d4a33', '#5a3226'], eyes: '#3a1e14', open: 1.2, smile: 1.1, nose: 9, lips: '#5f2c2a', tie: '#58d0c0', child: true, chalk: true, jaw: 0.94, coat: ['#f4bd3f', '#c9852c', '#ffe2a0'], sky: DAWN },
    rosa: { style: 'long', hair: ['#4a3a40', '#33272e', '#a89aa0'], skin: ['#c08a66', '#93644e'], eyes: '#6a3c20', open: 0.75, smile: 0.15, brow: -3, nose: 10, lips: '#8a4a44', lines: true, mole: true, wide: 1.05, coat: ['#4a5c86', '#313d60', '#7c8fba'], cap: ['#4a5c86', '#26304c'], badge: 'ROSA', ill: 0.3, sky: SOFT },
    rosa0: { style: 'long', hair: ['#4a3a40', '#33272e', '#6f7486'], skin: ['#8b8984', '#63646c'], eyes: '#3fd0bc', open: 1, smile: -0.3, nose: 10, lines: true, wide: 1.05, coat: ['#3f4e72', '#2a3452', '#5f7098'], cap: ['#3f4e72', '#202841'], ill: 1, sky: COLD },
    wash: { style: 'bald', hair: ['#e6ddd6', '#bfb4b4', '#fff'], brows: '#d2c6c2', skin: ['#c4a594', '#94807c'], eyes: '#5f8fa0', open: 0.7, smile: 0.4, brow: -4, nose: 12, lines: true, beard: ['#e6ddd6', '#bfb4b4'], coat: ['#6f5a4a', '#4d3d36', '#cfe0ee'], ill: 0.3, sky: SOFT },
    dog: { style: 'short', hair: ['#1f1a26', '#15111b', '#4a4a60'], skin: ['#b8977a', '#87705f'], eyes: '#3a2a20', open: 0.72, smile: 0.1, brow: -4, nose: 9, jaw: 0.92, coat: ['#3f7a6c', '#2b564e'], hood: '#357064', ill: 0.35, sky: SOFT },
    owner: { style: 'short', hair: ['#3a3238', '#282228', '#7a6a70'], skin: ['#86593f', '#5f3e32'], eyes: '#3a2016', open: 0.75, smile: 0, brow: -2, nose: 14, jaw: 1.14, lines: true, wide: 1.1, beard: ['#5a4a4c', '#40343a'], apron: '#eadfce', band: '#eadfce', coat: ['#b5423c', '#822c30'], ill: 0.35, sky: ['#ff9a7a', '#7a3a5c', '#2b1638'] }
  };
  const figure = (g, who, o) => { const b = FIG[who], calmed = o.ill === false; person(g, Object.assign({}, b, lostSkin[who] && !calmed ? { ill: true, skin: lostSkin[who] } : null, o)); };
  root.People = { person, portrait, figure, FIG, FACE };
})(window);
