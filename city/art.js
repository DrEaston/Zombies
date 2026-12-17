// Basic drawn pieces: trees, buildings, light. Everything is made here from shapes; nothing is copied or loaded.
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, RES = 2;
  const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const C = { ink: '#170e1f', plum: '#35203d', gold: '#ffd49a', teal: '#58f0d8' };
  const CRIMSON = ['#4a0d2c', '#7d1237', '#b51a4a', '#dc3a66', '#ff7f93'], ORANGE = ['#5a1a22', '#96301f', '#cf4f24', '#f07c35', '#ffb866'], VIOLET = ['#38154a', '#5e2170', '#8f3396', '#c356b4', '#f09ad0'];

  function poly(g, pts, fill) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } }
  function oval(g, x, y, a, b, fill, rot) { g.beginPath(); g.ellipse(x, y, a, b, rot || 0, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } }
  function line(g, pts, col, w) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
  function glow(g, x, y, r, col, a) { const k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, col); k.addColorStop(1, col.slice(0, 7) + '00'); g.save(); g.globalAlpha *= a == null ? 1 : a; g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
  const fade = (g, x0, y0, x1, y1, ...cs) => { const k = g.createLinearGradient(x0, y0, x1, y1); cs.forEach((c, i) => k.addColorStop(i / (cs.length - 1), c)); return k; };
  // A picture painted once and reused. (ox, oy) is the point that stands on the ground.
  function sprite(w, h, ox, oy, paint) {
    const cv = document.createElement('canvas'); cv.width = w * RES; cv.height = h * RES;
    const g = cv.getContext('2d'); g.scale(RES, RES); g.translate(ox, oy); paint(g);
    return (to, x, y) => to.drawImage(cv, x - ox, y - oy, w, h);
  }

  // ---- Trees: a twisted black trunk, and a wind-swept crown built from clumps of leaves ----
  function tree(seed, pal, size, sweep) {
    const r = rng(seed), K = size, w = 520 * K, h = 430 * K;
    return sprite(w, h, w / 2, h - 34 * K, g => {
      g.scale(K, K);
      const clumps = [];
      for (let i = 0; i < 62; i++) {
        const a = Math.PI + r() * Math.PI, d = Math.sqrt(r()), x = Math.cos(a) * 190 * d, under = 26 * r();
        const droop = Math.max(0, x * sweep) * 0.34; // the crown trails down on the side the wind blows to
        clumps.push({ x: x + sweep * 34, y: -205 + Math.sin(a) * 118 * d + under + droop, r: 24 + r() * 22 });
      }
      clumps.sort((a, b) => a.y - b.y);
      const leaves = (c, n, lo, hi) => {
        for (let i = 0; i < n; i++) {
          const a = r() * TAU, d = Math.pow(r(), 0.55) * c.r, x = Math.cos(a) * d * 1.25, y = Math.sin(a) * d * 0.8;
          const lit = (-x * 0.5 - y) / c.r * 0.5 + 0.5 + (-(c.y + 235) / 190) * 0.35 + (r() - 0.5) * 0.35;
          g.fillStyle = pal[Math.max(lo, Math.min(hi, Math.floor(lit * 5)))];
          g.beginPath(); g.ellipse(c.x + x, c.y + y, 3 + r() * 3.4, 1.7 + r() * 1.5, r() * TAU, 0, TAU); g.fill();
        }
      };
      clumps.forEach(c => leaves({ x: c.x + 8, y: c.y + 16, r: c.r * 1.05 }, 46, 0, 1));
      const limb = (x, y, a, len, wd, depth) => {
        const curl = (r() - 0.5) * 0.16, n = Math.max(5, Math.round(len / 7));
        for (let i = 0; i < n; i++) {
          const nx = x + Math.cos(a) * 7, ny = y + Math.sin(a) * 7, t = wd * (1 - i / n * 0.45);
          line(g, [[x, y], [nx, ny]], C.ink, t);
          if (depth < 2) line(g, [[x - t * 0.3, y], [nx - t * 0.3, ny]], '#4a2740', t * 0.18);
          x = nx; y = ny; if (depth > 1 && (y > -128 || Math.abs(x - sweep * 34) > 205)) return; a += curl + (r() - 0.5) * 0.28;
          if (depth > 1) a -= (Math.cos(a) > 0 ? 0.035 : -0.035);
        }
        if (depth > 4 || wd < 1.4) return;
        const kids = depth === 0 ? 4 : 2 + (r() < 0.35);
        for (let k = 0; k < kids; k++) limb(x, y, depth === 0 ? -Math.PI / 2 + (k - 1.5) * 0.58 + sweep * 0.12 : a + (k - (kids - 1) / 2) * (0.55 + r() * 0.3), len * (depth === 0 ? 0.66 : 0.72), wd * (depth === 0 ? 0.5 : 0.6), depth + 1);
      };
      // roots, then the trunk in an S
      [-1, -0.45, 0.4, 1].forEach(k => { g.fillStyle = C.ink; g.beginPath(); g.moveTo(-9, -22); g.quadraticCurveTo(k * 16, -2, k * 46, 6 + Math.abs(k) * 4); g.quadraticCurveTo(k * 12, 8, 9, -22); g.fill(); });
      limb(0, 0, -Math.PI / 2 - sweep * 0.34, 96, 24, 0);
      clumps.forEach((c, i) => { if (i % 6 !== 2) leaves(c, 44, 1, 4); });
    });
  }
  // the shadow a tree throws, with holes where light comes through
  function treeShade(g, x, y, size, seed) {
    const r = rng(seed); g.save(); g.translate(x, y); g.scale(size, size); g.fillStyle = '#1d0f2e';
    g.globalAlpha = 0.5; line(g, [[0, 0], [70, 22], [120, 46]], '#1d0f2e', 13);
    g.globalAlpha = 0.17; for (let i = 0; i < 46; i++) { const a = r() * TAU, d = Math.sqrt(r()); oval(g, 185 + Math.cos(a) * 170 * d, 74 + Math.sin(a) * 52 * d, 26 + r() * 22, 11 + r() * 9, '#1d0f2e', 0.2); }
    g.restore();
  }

  // ---- Buildings ----
  function building(o) { // o: w, tall, deep, seed, wall, trim, kind
    const r = rng(o.seed), H = o.tall, P = 60;
    return sprite(o.w + 40, H + o.deep + P + 30, 20, H + o.deep + P, g => {
      const W = o.w;
      // roof
      g.fillStyle = fade(g, 0, -H - o.deep, W, -H, '#6d5470', '#3d2b4b'); g.fillRect(0, -H - o.deep, W, o.deep);
      for (let i = 0; i < W * o.deep / 900; i++) oval(g, r() * W, -H - r() * o.deep, 4 + r() * 22, 2 + r() * 7, r() < 0.5 ? '#2c1d3a33' : '#c9a0b022');
      g.fillStyle = '#2a1a38'; g.fillRect(0, -H - o.deep, W, 5); g.fillRect(0, -H - o.deep, 6, o.deep); g.fillRect(W - 6, -H - o.deep, 6, o.deep);
      if (o.deep > 60) { // roof clutter
        g.fillStyle = '#241632aa'; g.fillRect(W * 0.62 + 10, -H - o.deep * 0.5, 74, 26);
        g.fillStyle = '#80697f'; g.fillRect(W * 0.62, -H - o.deep * 0.5 - 24, 62, 24); g.fillStyle = '#57425f'; g.fillRect(W * 0.62, -H - o.deep * 0.5, 62, 16);
        for (let i = 0; i < 5; i++) line(g, [[W * 0.62 + 8 + i * 11, -H - o.deep * 0.5 + 3], [W * 0.62 + 8 + i * 11, -H - o.deep * 0.5 + 12]], '#2c1d3a', 3);
      }
      // wall, with brick courses and stains
      g.fillStyle = fade(g, 0, -H, W * 0.8, 0, o.wall[0], o.wall[1], o.wall[2]); g.fillRect(0, -H, W, H);
      for (let y = -H + 6, row = 0; y < 0; y += 7, row++) for (let x = (row % 2) * 8; x < W - 4; x += 16) { const k = r(); if (k < 0.5) { g.fillStyle = k < 0.22 ? '#00000022' : k < 0.36 ? '#ffd0a01c' : '#2a103022'; g.fillRect(x, y, 15, 6); } }
      for (let i = 0; i < W / 42; i++) { const x = r() * W, l = 30 + r() * H * 0.5; g.fillStyle = fade(g, 0, -H, 0, -H + l, '#170e1f66', '#170e1f00'); g.fillRect(x, -H, 5 + r() * 20, l); }
      for (let i = 0; i < 1; i++) { const x = 20 + r() * (W - 80), y = -H * (0.25 + r() * 0.6); poly(g, [[x, y], [x + 18, y - 8], [x + 44, y - 3], [x + 50, y + 13], [x + 26, y + 20], [x + 6, y + 14]], '#8f6b78'); }
      g.fillStyle = o.trim; g.fillRect(-5, -H - 8, W + 10, 14); g.fillStyle = '#ffd7a055'; g.fillRect(-5, -H - 8, W + 10, 3); g.fillStyle = '#170e1f55'; g.fillRect(0, -H + 6, W, 7);
      const win = (x, y, w, h) => {
        g.fillStyle = '#170e1f'; g.fillRect(x - 4, y - 4, w + 8, h + 8);
        const k = r(); g.fillStyle = k < 0.4 ? fade(g, x, y, x + w, y + h, '#ffc98a', '#b0486a', '#3a1d48') : fade(g, x, y, x + w, y + h, '#5d4a75', '#261838'); g.fillRect(x, y, w, h);
        if (k > 0.9) { for (let i = 0; i < 3; i++) { g.save(); g.translate(x + w / 2, y + h * (0.22 + i * 0.28)); g.rotate((r() - 0.5) * 0.3); g.fillStyle = ['#6d4a48', '#80584e', '#5a3c44'][i]; g.fillRect(-w / 2 - 6, -5, w + 12, 10); g.restore(); } }
        else if (k > 0.66) { g.fillStyle = ['#d8a08a', '#8fb0b0', '#e6cfae'][Math.floor(k * 30) % 3]; g.fillRect(x, y, w * 0.28, h); g.fillRect(x + w * 0.72, y, w * 0.28, h); g.fillStyle = '#170e1f33'; g.fillRect(x + w * 0.2, y, 3, h); g.fillRect(x + w * 0.84, y, 3, h); g.fillStyle = '#170e1f'; g.fillRect(x, y + h / 2 - 1.5, w, 3); }
        else { g.fillStyle = '#170e1f'; g.fillRect(x + w / 2 - 1.5, y, 3, h); g.fillRect(x, y + h / 2 - 1.5, w, 3); }
        g.fillStyle = o.trim; g.fillRect(x - 7, y + h + 4, w + 14, 6); g.fillStyle = '#170e1f44'; g.fillRect(x - 7, y + h + 10, w + 14, 5);
      };
      if (o.kind === 'flats') {
        const n = Math.floor(W / 82), gap = W / n;
        for (let fl = 1; fl * 92 + 70 < H + 20; fl++) for (let i = 0; i < n; i++) win(i * gap + gap / 2 - 17, -fl * 92 - 62, 34, 50);
        for (let i = 0; i < n; i++) if (Math.abs(i * gap + gap / 2 - (o.doorAt == null ? o.door * gap + gap / 2 : o.doorAt)) > 52) win(i * gap + gap / 2 - 17, -68, 34, 44);
        const dx = o.doorAt == null ? o.door * gap + gap / 2 : o.doorAt;
        g.fillStyle = '#170e1f'; g.fillRect(dx - 25, -92, 50, 92); g.fillStyle = fade(g, 0, -88, 0, 0, '#5b2542', '#2f1430'); g.fillRect(dx - 20, -87, 40, 87); g.fillStyle = '#170e1f66'; g.fillRect(dx - 14, -78, 28, 30); g.fillRect(dx - 14, -40, 28, 28); oval(g, dx + 14, -42, 2.4, 2.4, '#ffd49a');
        g.fillStyle = '#8d7590'; g.fillRect(dx - 38, -8, 76, 10); g.fillStyle = '#b79aa8'; g.fillRect(dx - 38, -8, 76, 3); g.fillStyle = '#6c5672'; g.fillRect(dx - 46, 2, 92, 9);
      } else { // a shop: awning, big glass, sign
        g.fillStyle = '#170e1f'; g.fillRect(22, -104, W - 44, 92);
        g.fillStyle = fade(g, 0, -104, W * 0.6, 0, '#6b4d7a', '#2b1a3c', '#1b1028'); g.fillRect(28, -98, W - 56, 80);
        for (let i = 0; i < 3; i++) poly(g, [[60 + i * 130, -98], [96 + i * 130, -98], [58 + i * 130, -18], [22 + i * 130, -18]].map(([x, y]) => [Math.max(28, Math.min(W - 28, x)), y]), '#ffd3b01c');
        if (o.kind === 'laundry') for (let i = 0; i < 4; i++) { const x = 60 + i * 52; g.fillStyle = '#8f7f9c'; g.fillRect(x, -62, 42, 44); oval(g, x + 21, -38, 14, 14, '#241632'); oval(g, x + 17, -42, 5, 4, '#ffffff22'); g.fillStyle = '#58425f'; g.fillRect(x, -62, 42, 7); }
        else for (let i = 0; i < 3; i++) { g.fillStyle = '#43304f'; g.fillRect(44, -86 + i * 22, W * 0.5, 3); for (let k = 0; k < 9; k++) if (r() < 0.55) { g.fillStyle = ['#8f3e58', '#4d8b86', '#b98a5a', '#70598a'][Math.floor(r() * 4)]; g.fillRect(50 + k * W * 0.052, -86 + i * 22 - 11 - r() * 4, 8, 11); } }
        g.fillStyle = '#170e1f'; for (let x = 28 + (W - 56) / 4; x < W - 40; x += (W - 56) / 4) g.fillRect(x, -98, 5, 80);
        const D = o.doorAt == null ? W - 65 : o.doorAt; g.fillStyle = '#170e1f'; g.fillRect(D - 29, -98, 58, 98); g.fillStyle = o.doorCol || '#8a3550'; g.fillRect(D - 24, -92, 48, 90); g.fillStyle = '#a08bb0'; g.fillRect(D - 17, -84, 34, 48); g.fillStyle = '#ffe7d033'; g.fillRect(D - 12, -84, 9, 48); line(g, [[D + 17, -30], [D + 17, -20]], '#ffd49a', 3);
        const n = Math.round(W / 26); for (let i = 0; i < n; i++) { const x = 12 + i * (W - 24) / n, b = (W - 24) / n, torn = r() < 0.05 ? 8 : 0; poly(g, [[x, -128], [x + b, -128], [x + b + 1, -98 - torn], [x + b / 2, -92 - torn * 1.4], [x - 1, -98 - torn]], i % 2 ? o.awning[0] : o.awning[1]); }
        g.fillStyle = '#170e1f55'; g.fillRect(12, -100, W - 24, 5); g.fillStyle = '#ffe0b044'; g.fillRect(12, -128, W - 24, 4);
        for (let i = 0; i < Math.floor(W / 100); i++) if (H > 200) win(40 + i * 96, -H + 24, 36, 34);
      }
      // creeper in the new colors
      (o.ivy || []).forEach(([x, top, n]) => { const p = r() < 0.5 ? CRIMSON : ORANGE; for (let i = 0; i < n; i++) { const t = r(), y = -t * top, sp = 14 + (1 - t) * 34; oval(g, x + (r() - 0.5) * sp * 2, y, 4 + r() * 4, 2.6 + r() * 2, p[Math.min(4, Math.floor(r() * 3.2 + t * 1.8))], r() * 3); } });
      if (o.extra) o.extra(g, W, H);
      g.fillStyle = fade(g, 0, -46, 0, 0, '#170e1f00', '#170e1f77'); g.fillRect(0, -46, W, 46);
    });
  }
  const spray = (g, x, y, text, size, col, rot) => { g.save(); g.translate(x, y); g.rotate(rot || 0); g.font = '900 italic ' + size + 'px "Trebuchet MS", sans-serif'; g.lineJoin = 'round'; g.strokeStyle = '#170e1faa'; g.lineWidth = size * 0.22; g.strokeText(text, 0, 0); g.fillStyle = col; g.fillText(text, 0, 0); g.globalAlpha = 0.6; g.fillRect(size * 0.3, 2, 2, size * 0.5); g.fillRect(size * 1.5, 2, 2, size * 0.8); g.restore(); };

  // ---- The strange flower ----
  function bell(g, open, clock, s) {
    g.save(); g.scale(s || 1, s || 1);
    [[-9, 0, -13, -20], [2, 0, 3, -32], [11, 0, 17, -18]].forEach(([x, y, a, b], i) => {
      const w = Math.sin(clock * 1.6 + i) * 1.6; g.strokeStyle = '#2b4a52'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x, b * 0.7, a + w, b); g.stroke();
      g.save(); g.translate(a + w, b); const k = 2 + open * 5; glow(g, 0, 4, 10 + open * 18, C.teal, 0.25 + open * 0.5);
      g.beginPath(); g.moveTo(-3, -1); g.quadraticCurveTo(-k, 7, -k - open * 2, 11); g.lineTo(-k * 0.4, 8); g.lineTo(0, 12.5); g.lineTo(k * 0.4, 8); g.lineTo(k + open * 2, 11); g.quadraticCurveTo(k, 7, 3, -1); g.closePath(); g.fillStyle = fade(g, 0, 0, 0, 12, '#3c7f9c', '#b9fff0'); g.fill(); if (open > 0.5) oval(g, 0, 11, 1.8, 2.4, '#fff3c4'); g.restore();
    });
    poly(g, [[-6, 0], [-22, -8], [-12, 1]], '#274650'); poly(g, [[6, 0], [24, -7], [14, 2]], '#1f3a46'); g.restore();
  }

  root.Art = { TAU, rng, C, CRIMSON, ORANGE, VIOLET, poly, oval, line, glow, fade, sprite, tree, treeShade, building, spray, bell };
})(window);
