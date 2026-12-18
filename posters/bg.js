/* IEMDEV poster backgrounds: one icy pixel scene per event. POSTERBG.draw(slug, canvas)  (canvas 270x338, scaled x4) */
(function () {
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const th = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16;
  const rng = seed => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const css = c => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const C = { night: '#040b24', navy: '#071536', deep: '#0b2152', mid: '#13306f', blue: '#1d4592', ice: '#9cc6ff', frost: '#cfe3ff', snow: '#eef5ff', white: '#ffffff', shade: '#c9dcf8', ink: '#0a1a44' };

  // pixel buffer helpers
  function Buf(W, H) { const d = new Uint8ClampedArray(W * H * 4); return { W, H, d,
    set(x, y, c, a = 1) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4;
      if (a >= 1) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; } else { d[i] += (c[0] - d[i]) * a; d[i + 1] += (c[1] - d[i + 1]) * a; d[i + 2] += (c[2] - d[i + 2]) * a; d[i + 3] = 255; } },
    get(x, y) { const i = ((y | 0) * W + (x | 0)) * 4; return [d[i], d[i + 1], d[i + 2]]; } }; }
  // dithered vertical gradient through palette stops between y0..y1
  function vgrad(b, y0, y1, stops, x0 = 0, x1 = b.W) {
    const S = stops.map(hex);
    for (let y = y0; y < y1; y++) { const t = Math.min(.999, (y - y0) / Math.max(1, y1 - y0)) * (S.length - 1), k = Math.floor(t), f = t - k;
      for (let x = x0; x < x1; x++) b.set(x, y, S[f > th(x, y) ? Math.min(k + 1, S.length - 1) : k]); }
  }
  // dithered radial glow (adds colour with falloff, ordered dither on the edge)
  function glow(b, cx, cy, rx, ry, col, amt = .5) {
    const c = hex(col);
    for (let y = Math.max(0, cy - ry | 0); y < Math.min(b.H, cy + ry); y++) for (let x = Math.max(0, cx - rx | 0); x < Math.min(b.W, cx + rx); x++) {
      const dd = Math.hypot((x - cx) / rx, (y - cy) / ry); if (dd >= 1) continue;
      const a = (1 - dd) * amt; const q = Math.floor(a * 4) / 4 + (a * 4 % 1 > th(x, y) ? .25 : 0); if (q > 0) b.set(x, y, c, Math.min(.85, q));
    }
  }
  function stars(b, r, n, y1, cols = ['#ffffff', '#8fb0e8', '#cfe3ff']) {
    for (let i = 0; i < n; i++) { const x = r() * b.W, y = r() * y1, c = hex(cols[(r() * cols.length) | 0]); b.set(x, y, c);
      if (r() < .05) { b.set(x - 1, y, c, .5); b.set(x + 1, y, c, .5); b.set(x, y - 1, c, .5); b.set(x, y + 1, c, .5); } }
  }
  function peaks(b, r, base, hMin, hMax, gap, light, dark, cap, slope = [.6, 1.1]) {
    const L = hex(light), D = hex(dark), S = hex(cap); const ps = [];
    for (let x = -20; x < b.W + 30; x += gap[0] + r() * gap[1]) ps.push({ x, y: base - (hMin + r() * (hMax - hMin)), s: slope[0] + r() * (slope[1] - slope[0]) });
    for (let x = 0; x < b.W; x++) { let top = 1e9, best; for (const p of ps) { const y = p.y + Math.abs(x - p.x) * p.s; if (y < top) { top = y; best = p; } }
      for (let y = Math.round(top); y < base; y++) b.set(x, y, y < best.y + 4 + ((x * 7) % 3) ? S : (x < best.x ? L : D)); }
  }
  function pine(b, x0, base, h, body = '#1c4196', shade = '#14307a') {
    const B = hex(body), Sh = hex(shade), S = hex(C.snow), tiers = 3, t = Math.ceil(h / tiers);
    for (let k = 0; k < tiers; k++) for (let lr = 0; lr < t + 1; lr++) { const y = base - h + k * (t - 1) + lr, half = Math.floor(lr * .6) + k + 1;
      for (let x = -half; x <= half; x++) b.set(x0 + x, y, (lr === 0 || (x === -half && lr % 2 === 0)) ? S : x < 0 ? B : Sh); }
    b.set(x0, base + 1, hex('#2a1c3a')); b.set(x0, base + 2, hex('#2a1c3a'));
  }
  function ground(b, r, gy, top = C.snow, speck = '#aac4ee') {
    const T = hex(top), W = hex(C.white), Sh = hex(C.shade), Sp = hex(speck); let y = gy;
    for (let x = 0; x < b.W; x++) { y += (r() - .5) * 1.2; y = Math.max(gy - 3, Math.min(gy + 3, y)); const ty = Math.round(y);
      for (let yy = ty; yy < b.H; yy++) b.set(x, yy, yy < ty + 1 ? W : yy < ty + 3 ? Sh : ((x * 13 + yy * 7) % 41 === 0 ? Sp : T)); }
  }
  function line(b, x0, y0, x1, y1, col, a = 1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0, c = hex(col); for (let i = 0; i <= n; i++) b.set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, a); }
  function aurora(b, r, cols, yTop, amp, len, phase = 0) {
    cols.forEach((col, k) => { const c = hex(col);
      for (let x = 0; x < b.W; x++) { const y0 = yTop + k * 9 + Math.sin(x * .035 + phase + k * 1.9) * amp + Math.sin(x * .011 + k) * amp * .6;
        const L = len * (.55 + .45 * Math.sin(x * .09 + k * 2.3 + phase));
        for (let j = 0; j < L; j++) { if (j > 2 && (x + j + k) % 2) continue; b.set(x, y0 + j, c, (1 - j / L) * .55); } } });
  }

  const BG = {};
  const G = .9; // default ground line

  /* 01 NEXVERSE — aurora ridge */
  BG['nexverse'] = (b, A) => {
    const r = rng(11), gy = Math.round(b.H * G);
    vgrad(b, 0, gy, ['#03081c', '#051230', '#08214a', '#0d3466', '#14507a']);
    stars(b, r, 520, gy * .8);
    aurora(b, r, [A, '#9cc6ff', A, '#5ce1ff'], 26, 12, 70, .6);
    glow(b, b.W * .5, b.H * .25, 180, 70, A, .18);
    peaks(b, r, Math.round(b.H * .74), 26, 70, [24, 30], '#2a5aa8', '#1d3f84', C.snow);
    peaks(b, r, Math.round(b.H * .84), 10, 34, [16, 22], '#163a7a', '#10306a', C.frost, [.8, 1.3]);
    [[.05, 26], [.12, 18], [.2, 12], [.82, 14], [.9, 22], [.97, 28]].forEach(([f, h]) => pine(b, Math.round(b.W * f), gy, h));
    ground(b, r, gy);
  };

  /* 02 TECH TRIVIA — frozen lake under a full moon */
  BG['tech-trivia'] = (b, A) => {
    const r = rng(22), sh = Math.round(b.H * .56), gy = Math.round(b.H * G);
    vgrad(b, 0, sh, ['#040a22', '#0a1a48', '#18306e', '#2a4588']);
    stars(b, r, 380, sh * .9);
    const mx = b.W * .5, my = b.H * .105, mr = 17;
    glow(b, mx, my, 70, 70, '#fff2c2', .3); glow(b, mx, my, 40, 40, A, .25);
    for (let y = -mr; y <= mr; y++) for (let x = -mr; x <= mr; x++) { const d = Math.hypot(x, y); if (d > mr) continue;
      const c = d > mr - 1.5 ? hex('#fff6d8') : ((x * 3 + y * 5) % 17 === 0 || Math.hypot(x + 5, y + 3) < 3.5 || Math.hypot(x - 5, y + 6) < 2.5 || Math.hypot(x - 3, y - 7) < 4) ? hex('#f1d98a') : hex('#fff1bd');
      b.set(mx + x, my + y, c); }
    peaks(b, r, sh, 14, 40, [20, 26], '#2b4f98', '#20407f', C.snow);
    // lake: mirror of sky, darker, with moon reflection and cracks
    vgrad(b, sh, gy, ['#173168', '#0f2656', '#0b1d46']);
    for (let y = sh; y < gy; y++) for (let x = 0; x < b.W; x++) if ((y - sh) % 9 === 0 && (x + y) % 5 < 3) b.set(x, y, hex('#2b4b8e'), .6);
    for (let y = sh + 3; y < gy - 2; y += 3) { const f = 1 - (y - sh) / (gy - sh), w = (6 + r() * 14) * (1.2 - f * .5), o = (r() - .5) * 8 * (1 - f);
      for (let x = -w; x < w; x++) b.set(mx + o + x, y, hex(x < -w + 2 || x > w - 3 ? '#fff1bd' : A), .25 + .45 * f); }
    for (let k = 0; k < 7; k++) { let x = r() * b.W, y = sh + 6 + r() * (gy - sh - 12), n = 30 + r() * 50, dx = r() - .5;
      for (let i = 0; i < n; i++) { b.set(x, y, hex(C.frost), .75); x += 1 + (r() - .5); y += dx + (r() - .5) * 1.4; dx += (r() - .5) * .3; if (r() < .05) { let x2 = x, y2 = y; for (let j = 0; j < 12; j++) { b.set(x2, y2, hex(C.ice), .5); x2 += r() - .2; y2 += r() - .5; } } } }
    [[.04, 20], [.11, 14], [.94, 22]].forEach(([f, h]) => pine(b, Math.round(b.W * f), gy, h));
    ground(b, r, gy);
  };

  /* 03 BLOCKCHAIN — crystal glacier cave */
  BG['blockchain-workshop'] = (b, A) => {
    const r = rng(33), gy = Math.round(b.H * G), pts = [];
    for (let i = 0; i < 120; i++) pts.push({ x: r() * b.W, y: r() * gy, v: r() });
    const dark = hex('#06143a'), dk2 = hex('#0b2152'), mid = hex('#143a7a'), hi = hex('#2c66b8'), acc = hex(A);
    for (let y = 0; y < gy; y++) for (let x = 0; x < b.W; x++) {
      let d1 = 1e9, d2 = 1e9, best; for (const p of pts) { const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < d1) { d2 = d1; d1 = d; best = p; } else if (d < d2) d2 = d; }
      const edge = Math.sqrt(d2) - Math.sqrt(d1) < 1.1;
      const cx = Math.hypot((x - b.W / 2) / b.W, (y - gy * .5) / gy); // vignette: centre darker for text
      let c = best.v < .5 ? dk2 : best.v < .85 ? mid : hi; c = mix(c, dark, Math.max(.25, .95 - cx * 1.5));
      if (edge) c = mix(c, best.v > .88 ? acc : hex(C.ice), .4 * Math.min(1, cx * 2 + .15));
      if (!edge && ((x + y) & 3) === 0 && best.v > .9) c = mix(c, acc, .3);
      b.set(x, y, c);
    }
    // hanging icicles
    for (let x = 0; x < b.W; x += 3 + (r() * 5 | 0)) { const L = 8 + r() * (x % 7 === 0 ? 46 : 22), w = 1 + (r() * 3 | 0);
      for (let y = 0; y < L; y++) { const ww = Math.max(0, Math.round(w * (1 - y / L))); for (let k = -ww; k <= ww; k++) b.set(x + k, y, k < 0 ? hex(C.white) : hex(C.ice), .9); } }
    // crystal shards on the floor
    const shard = (x0, h, w, col) => { for (let y = 0; y < h; y++) { const hw = Math.round(w * (y / h)); for (let k = -hw; k <= hw; k++) b.set(x0 + k, gy - h + y, k < 0 ? hex(C.frost) : hex(col)); } };
    ground(b, r, gy, '#dceafc');
    [[.06, 30, 6], [.12, 18, 4], [.2, 10, 3], [.84, 14, 4], [.9, 34, 7], [.96, 20, 4]].forEach(([f, h, w]) => shard(Math.round(b.W * f), h, w, A));
  };

  /* 04 AGENTIC — polar night, star network and halo */
  BG['agentic-ai-workshop'] = (b, A) => {
    const r = rng(44), gy = Math.round(b.H * G);
    vgrad(b, 0, gy, ['#02061a', '#050f2e', '#0a1c48', '#12306a', '#1b4384']);
    stars(b, r, 600, gy * .85);
    const cx = b.W / 2, cy = b.H * .55;
    [62, 78, 96, 118].forEach((R, i) => { const c = hex(i % 2 ? A : C.ice);
      for (let a = 0; a < 6.283; a += 1 / R) { if ((a * R | 0) % (i + 3) === 0) continue; b.set(cx + Math.cos(a) * R, cy + Math.sin(a) * R * .98, c, .28 - i * .04); } });
    glow(b, cx, cy, 120, 120, A, .14);
    // constellation network
    const N = []; for (let i = 0; i < 16; i++) N.push([18 + r() * (b.W - 36), 30 + r() * (b.H * .4)]);
    N.forEach((p, i) => { const q = N.map((o, j) => [Math.hypot(o[0] - p[0], o[1] - p[1]), j]).sort((a, z) => a[0] - z[0]).slice(1, 3);
      q.forEach(([d, j]) => { if (d < 80) line(b, p[0], p[1], N[j][0], N[j][1], i % 3 ? C.ice : A, .35); }); });
    N.forEach(p => { b.set(p[0], p[1], hex(C.white)); b.set(p[0] + 1, p[1], hex(A), .7); b.set(p[0] - 1, p[1], hex(A), .7); b.set(p[0], p[1] + 1, hex(A), .7); b.set(p[0], p[1] - 1, hex(A), .7); });
    peaks(b, r, Math.round(b.H * .86), 8, 26, [26, 30], '#1f4592', '#173a7e', C.frost, [.5, .8]);
    // little observatory dome
    const ox = Math.round(b.W * .14), oy = gy; for (let y = -10; y <= 0; y++) for (let x = -11; x <= 11; x++) if (Math.hypot(x, y * 1.1) < 11) b.set(ox + x, oy - 6 + y, (x === 2 && y < -2) ? hex('#050b1e') : x < 0 ? hex(C.frost) : hex(C.ice));
    for (let y = -6; y < 0; y++) for (let x = -10; x <= 10; x++) b.set(ox + x, oy + y, x < 0 ? hex('#b9d0f2') : hex('#8fb0e8'));
    [[.84, 18], [.92, 24], [.98, 16]].forEach(([f, h]) => pine(b, Math.round(b.W * f), gy, h));
    ground(b, r, gy);
  };

  /* 05 TREASURE HUNT — snow dunes at dawn */
  BG['treasure-hunt'] = (b, A) => {
    const r = rng(55), hz = Math.round(b.H * .47);
    vgrad(b, 0, hz, ['#050c2a', '#0c1f52', '#24387a', '#5a4a8a', '#c06a5a', A]);
    stars(b, r, 220, hz * .45);
    const sx = b.W * .62; glow(b, sx, hz, 170, 70, '#ffb27a', .32);
    peaks(b, r, hz, 6, 18, [26, 30], '#5d5a9a', '#4a4a88', '#f4d9c8', [.5, .9]);
    for (let y = -20; y <= 0; y++) for (let x = -20; x <= 20; x++) if (Math.hypot(x, y) < 20) b.set(sx + x, hz - 2 + y, hex(Math.hypot(x, y) > 18 ? '#ffd2a0' : (y + 20) % 5 === 0 && y > -10 ? '#ffc890' : '#ffe9c8'));
    // dunes: layered sine bands, lit side warm, shade side blue
    const base = hex(C.snow), lit = hex('#fff3e6'), shd = hex('#c3d6f5'), deep = hex('#9fb9e6');
    for (let y = hz; y < b.H; y++) for (let x = 0; x < b.W; x++) b.set(x, y, base);
    for (let k = 0; k < 7; k++) { const y0 = hz + 6 + k * k * 4.2 + k * 6, amp = 3 + k * 2.2, fr = .02 + r() * .02, ph = r() * 6;
      for (let x = 0; x < b.W; x++) { const y = y0 + Math.sin(x * fr + ph) * amp, slope = Math.cos(x * fr + ph);
        for (let j = 0; j < 4 + k; j++) b.set(x, y + j, j === 0 ? hex(C.white) : slope > 0 ? (j < 3 ? shd : deep) : lit, j === 0 ? 1 : .7); } }
    for (let i = 0; i < 260; i++) b.set(r() * b.W, hz + 4 + r() * (b.H - hz), hex('#aac4ee'), .7);
    // distant flag + cabin
    const fx = Math.round(b.W * .86), fy = hz + 10; for (let y = 0; y < 14; y++) b.set(fx, fy - y, hex(C.ink)); for (let y = 0; y < 5; y++) for (let x = 1; x < 9 - y; x++) b.set(fx + x, fy - 14 + y, hex(A));
    pine(b, Math.round(b.W * .06), hz + 4, 16, '#3a4f9a', '#2c3f86'); pine(b, Math.round(b.W * .12), hz + 3, 10, '#3a4f9a', '#2c3f86');
  };

  /* 06 PROMPT VERSE — blizzard with two rival glows */
  BG['prompt-verse'] = (b, A) => {
    const r = rng(66), gy = Math.round(b.H * G);
    vgrad(b, 0, gy, ['#030820', '#071436', '#0c1f4c', '#122a5e']);
    glow(b, b.W * .1, b.H * .55, 190, 230, '#9cc6ff', .34);
    glow(b, b.W * .92, b.H * .62, 190, 230, A, .36);
    stars(b, r, 260, gy * .6);
    // wind-driven snow streaks
    for (let i = 0; i < 520; i++) { const x = r() * b.W, y = r() * gy, L = 2 + r() * 7, a = .25 + r() * .5; for (let j = 0; j < L; j++) b.set(x + j, y + j * .45, hex(r() < .8 ? C.white : C.ice), a * (1 - j / L)); }
    // ice shards rising from both sides
    const shard = (x0, h, w, lean, col) => { for (let y = 0; y < h; y++) { const hw = Math.max(0, Math.round(w * (y / h))); const cx = x0 + lean * (1 - y / h); for (let k = -hw; k <= hw; k++) b.set(cx + k, gy - h + y, k < 0 ? hex(C.frost) : hex(col)); } };
    [[.03, 70, 8, 6], [.1, 44, 6, 4], [.17, 24, 4, 2]].forEach(([f, h, w, l]) => shard(b.W * f, h, w, l, '#9cc6ff'));
    [[.97, 74, 8, -6], [.9, 46, 6, -4], [.83, 26, 4, -2]].forEach(([f, h, w, l]) => shard(b.W * f, h, w, l, A));
    ground(b, r, gy);
  };

  /* 07 MEME-A-THON — ice stage with spotlights */
  BG['meme-a-thon'] = (b, A) => {
    const r = rng(77), gy = Math.round(b.H * .86);
    vgrad(b, 0, gy, ['#05061e', '#0d0b34', '#1c1250', '#2a1a62', '#1a2d6a']);
    stars(b, r, 360, gy * .7, ['#ffffff', '#ffc1e0', '#cfe3ff']);
    aurora(b, r, [A, '#b69bff', A], 18, 10, 56, 2.1);
    // spotlight beams from the stage corners
    const beam = (x0, x1, w1, col) => { const c = hex(col); for (let y = 0; y < gy; y++) { const t = y / gy, cx = x1 + (x0 - x1) * t, w = 3 + w1 * (1 - t);
      for (let x = cx - w; x < cx + w; x++) if (th(x | 0, y) < .22 + .18 * t) b.set(x, y, c, .5); } };
    beam(b.W * .04, b.W * .62, 40, A); beam(b.W * .96, b.W * .38, 40, '#cfe3ff');
    // confetti + snowflakes
    for (let i = 0; i < 140; i++) { const x = r() * b.W, y = r() * gy, c = [A, '#ffffff', '#b69bff', '#9cc6ff'][(r() * 4) | 0]; b.set(x, y, hex(c)); if (r() < .4) b.set(x + 1, y, hex(c)); }
    // ice stage
    for (let y = gy; y < b.H; y++) for (let x = 0; x < b.W; x++) b.set(x, y, hex(y < gy + 2 ? C.white : y < gy + 10 ? (((x >> 4) + (y >> 2)) & 1 ? '#dbe8fb' : '#cfe0f8') : y < gy + 12 ? '#9cc6ff' : (x * 7 + y) % 37 === 0 ? '#aac4ee' : C.snow));
    for (let x = 6; x < b.W; x += 14) { b.set(x, gy + 11, hex(A)); b.set(x + 1, gy + 11, hex(A)); glow(b, x, gy + 11, 6, 4, A, .4); }
  };

  /* LANDSCAPE — panorama for the all-events poster: aurora through every event colour, moon, lake, peaks */
  BG['landscape'] = (b) => {
    const r = rng(99), gy = Math.round(b.H * .86), lk = Math.round(b.H * .7);
    vgrad(b, 0, lk, ['#03081c', '#06112e', '#0a1d48', '#11306a', '#1a4486']);
    stars(b, r, 900, lk * .8);
    const acc = (window.IEMDEV_EVENTS || []).map(e => hex(e.accent)); if (!acc.length) acc.push(hex('#9cc6ff'));
    for (let k = 0; k < 3; k++) for (let x = 0; x < b.W; x++) {
      const f = x / b.W * (acc.length - 1), i = Math.floor(f), c = mix(acc[i], acc[Math.min(i + 1, acc.length - 1)], f - i), col = k === 1 ? mix(c, hex('#cfe3ff'), .45) : c;
      const y0 = 14 + k * 8 + Math.sin(x * .03 + k * 1.9) * 9 + Math.sin(x * .009 + k) * 7, L = 44 * (.5 + .5 * Math.sin(x * .07 + k * 2.3));
      for (let j = 0; j < L; j++) { if (j > 2 && (x + j + k) % 2) continue; b.set(x, y0 + j, col, (1 - j / L) * .5); }
    }
    const mx = b.W * .62, my = b.H * .12, mr = 13;
    glow(b, mx, my, 60, 60, '#fff2c2', .28);
    for (let y = -mr; y <= mr; y++) for (let x = -mr; x <= mr; x++) { const d = Math.hypot(x, y); if (d <= mr) b.set(mx + x, my + y, hex(d > mr - 1.5 ? '#fff6d8' : (Math.hypot(x + 4, y + 2) < 3 || Math.hypot(x - 4, y - 5) < 2.5) ? '#f1d98a' : '#fff1bd')); }
    peaks(b, r, lk, 30, 78, [26, 34], '#2a5aa8', '#1d3f84', C.snow);
    peaks(b, r, lk, 8, 30, [18, 24], '#173a7a', '#11306c', C.frost, [.8, 1.2]);
    vgrad(b, lk, gy, ['#173168', '#10285a', '#0b1d46']);
    for (let y = lk + 2; y < gy; y += 4) for (let x = 0; x < b.W; x++) if ((x + y * 3) % 11 < 5) b.set(x, y, hex('#2b4b8e'), .5);
    for (let y = lk + 3; y < gy - 2; y += 3) { const w = 4 + r() * 9; for (let x = -w; x < w; x++) b.set(mx + x + (r() - .5) * 4, y, hex('#fff1bd'), .4); }
    for (let k = 0; k < 6; k++) { let x = r() * b.W, y = lk + 4 + r() * (gy - lk - 8), dx = r() - .5; for (let i = 0; i < 40 + r() * 40; i++) { b.set(x, y, hex(C.frost), .6); x += 1 + (r() - .5); y += dx * .6 + (r() - .5); dx += (r() - .5) * .3; } }
    [[.015, 30], [.045, 20], [.075, 13], [.93, 16], [.96, 24], [.99, 32]].forEach(([f, h]) => pine(b, Math.round(b.W * f), gy, h));
    ground(b, r, gy);
  };

  function draw(slug, canvas) {
    const W = canvas.width, H = canvas.height, g = canvas.getContext('2d');
    const ev = (window.IEMDEV_EVENTS || []).find(e => e.slug === slug);
    const b = Buf(W, H); (BG[slug] || BG['nexverse'])(b, (ev && ev.accent) || '#9cc6ff');
    g.putImageData(new ImageData(b.d, W, H), 0, 0);
  }
  window.POSTERBG = { draw };
})();
