/* IEMDEV pixel art: one animated winter scene per event. IEMART.draw(slug, canvas, t) */
(function () {
  const P = { night:'#061233', deep:'#0b1f52', mid:'#13306f', blue:'#1f4aa8', ice:'#9cc6ff', frost:'#cfe3ff', snow:'#eef5ff', ink:'#0a1a44', white:'#ffffff', shade:'#c9dcf8', dark:'#050b1e' };
  const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  const rng = seed => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const spr = (g, rows, x, y, map, s = 1) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = map[r[i]]; if (c) R(g, x + i * s, y + j * s, s, s, c); } });

  // crisp pixel text: render once, threshold the alpha, cache
  let tcache = {};
  function textPx(g, str, x, y, size, color, align = 'left') {
    const key = str + '|' + size + '|' + color;
    let c = tcache[key];
    if (!c) {
      c = document.createElement('canvas');
      const m = c.getContext('2d'); m.font = `${size}px Silkscreen, monospace`;
      c.width = Math.ceil(m.measureText(str).width) + 2; c.height = Math.ceil(size * 1.25) + 2;
      const k = c.getContext('2d'); k.font = `${size}px Silkscreen, monospace`; k.textBaseline = 'top'; k.fillStyle = color; k.fillText(str, 1, 1);
      const d = k.getImageData(0, 0, c.width, c.height); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 100 ? 255 : 0; k.putImageData(d, 0, 0);
      tcache[key] = c;
    }
    g.drawImage(c, Math.round(align === 'center' ? x - c.width / 2 : align === 'right' ? x - c.width : x), Math.round(y));
    return c.width;
  }

  // ---------- cached background: dithered sky, stars, far peaks, snow ground ----------
  const bgCache = {};
  function background(W, H, seed, groundAt) {
    const key = [W, H, seed, groundAt].join('x'); if (bgCache[key]) return bgCache[key];
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); const r = rng(seed);
    const stops = ['#040b24', '#071536', '#0b2152', '#13306f', '#1d4592'];
    const gy = Math.round(H * groundAt);
    for (let y = 0; y < gy; y++) {
      const t = Math.min(.999, y / gy) * (stops.length - 1), k = Math.floor(t), f = t - k;
      for (let x = 0; x < W; x++) { const th = (BAYER[(y % 4) * 4 + (x % 4)] + .5) / 16; g.fillStyle = stops[f > th ? Math.min(k + 1, stops.length - 1) : k]; g.fillRect(x, y, 1, 1); }
    }
    for (let i = 0; i < W * gy / 70; i++) { const x = Math.floor(r() * W), y = Math.floor(r() * gy * .7); R(g, x, y, 1, 1, r() < .3 ? P.white : '#8fb0e8'); }
    // far peaks
    let peaks = []; for (let x = -10; x < W + 30; x += 18 + r() * 26) peaks.push({ x, y: gy - H * (.12 + r() * .16), s: .7 + r() * .5 });
    for (let x = 0; x < W; x++) {
      let top = 1e9, best; for (const p of peaks) { const y = p.y + Math.abs(x - p.x) * p.s; if (y < top) { top = y; best = p; } }
      for (let y = Math.round(top); y < gy; y++) R(g, x, y, 1, 1, y < best.y + 5 ? (x < best.x ? '#b9d4fa' : '#93b5ea') : (x < best.x ? '#284f9e' : '#20438a'));
    }
    // ground
    let y = gy; for (let x = 0; x < W; x++) { y += (r() - .5) * 1.1; y = Math.max(gy - 3, Math.min(gy + 3, y)); const ty = Math.round(y);
      for (let yy = ty; yy < H; yy++) R(g, x, yy, 1, 1, yy < ty + 1 ? P.white : yy < ty + 3 ? P.shade : ((x * 13 + yy * 7) % 41 === 0 ? '#aac4ee' : P.snow)); }
    bgCache[key] = c; return c;
  }
  function pine(g, x0, base, h, light = false) {
    const body = light ? '#2b58b8' : '#1c4196', shade = light ? '#1f4aa8' : '#14307a', snow = P.snow;
    const tiers = 3, th = Math.ceil(h / tiers);
    for (let t = 0; t < tiers; t++) for (let lr = 0; lr < th + 1; lr++) {
      const y = base - h + t * (th - 1) + lr, half = Math.floor(lr * .6) + t + 1;
      for (let x = -half; x <= half; x++) R(g, x0 + x, y, 1, 1, (lr === 0 || (x === -half && lr % 2 === 0)) ? snow : x < 0 ? body : shade);
    }
    R(g, x0, base + 1, 1, 2, '#2a1c3a');
  }
  const PENGUIN = ['..kkkkk..', '.kkkkkkk.', '.kwkkkwk.', '.kkkyykk.', 'rrrrrrrrr', '.kwwwwwk.', 'kkwwwwwkk', 'kkwwwwwkk', '.kwwwwwk.', '..kwwwk..', '.yy...yy.'];
  const PMAP = { k:'#0a1a44', w:'#f4f8ff', y:'#ffc21a', r:'#8a1538' };
  const HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];

  // ---------- scenes ----------
  const S = {};

  S['nexverse'] = (g, W, H, t, A) => {
    const gy = Math.round(H * .8); g.drawImage(background(W, H, 1, .8), 0, 0);
    // aurora
    for (let b = 0; b < 3; b++) for (let x = 0; x < W; x++) {
      const yc = H * .1 + b * 7 + Math.sin(x * .045 + t * .9 + b * 1.7) * 6 + Math.sin(x * .013 - t * .4) * 4;
      for (let k = 0; k < 12; k++) { if (k > 3 && (x + k + b) % 2) continue; g.globalAlpha = (1 - k / 12) * .5; R(g, x, yc + k, 1, 1, b === 1 ? P.ice : A); }
    }
    g.globalAlpha = 1;
    pine(g, Math.round(W * .06), gy, 20); pine(g, Math.round(W * .13), gy + 2, 14, true); pine(g, Math.round(W * .9), gy, 22); pine(g, Math.round(W * .97), gy + 1, 15, true);
    // laptop
    const lw = Math.round(W * .36), lh = Math.round(lw * .6), lx = Math.round(W / 2 - lw / 2), ly = gy - lh - 7;
    R(g, lx - 2, ly - 2, lw + 4, lh + 4, P.frost); R(g, lx, ly, lw, lh, P.dark);
    const r = rng(9), rows = Math.floor((lh - 6) / 4), shown = Math.floor(t * 2.2) % (rows + 4);
    const cols = [A, P.ice, P.frost, '#ffc21a', A, P.ice];
    let lastX = lx + 4, lastY = ly + 4;
    for (let i = 0; i < rows; i++) {
      const ind = Math.floor(r() * 3) * 4, len = 6 + Math.floor(r() * (lw * .55)); if (i >= shown) continue;
      R(g, lx + 4 + ind, ly + 4 + i * 4, Math.min(len, lw - 8 - ind), 2, cols[i % cols.length]); lastX = lx + 6 + ind + Math.min(len, lw - 8 - ind); lastY = ly + 4 + i * 4;
    }
    if (Math.floor(t * 2.5) % 2 === 0) R(g, Math.min(lastX, lx + lw - 6), lastY - 1, 3, 4, P.white);
    R(g, lx - 9, ly + lh + 2, lw + 18, 4, P.frost); R(g, lx - 9, ly + lh + 6, lw + 18, 2, '#93b5ea');
    // 8 hour blocks
    const n = 1 + Math.floor(t * .8) % 8, bw = Math.round(W * .035), gap = 2, total = 8 * bw + 7 * gap, bx = W / 2 - total / 2;
    for (let i = 0; i < 8; i++) R(g, bx + i * (bw + gap), gy + 9, bw, 4, i < n ? A : '#aac4ee');
  };

  S['tech-trivia'] = (g, W, H, t, A) => {
    const gy = Math.round(H * .8); g.drawImage(background(W, H, 2, .8), 0, 0);
    pine(g, Math.round(W * .05), gy, 18); pine(g, Math.round(W * .95), gy, 20);
    const s = Math.round(H * .2), fs = s >= 28 ? 16 : 8;
    [.24, .5, .76].forEach((fx, i) => {
      const bounce = Math.max(0, Math.sin(t * 3 - i * 1.1)) * 5, x = Math.round(W * fx - s / 2), y = Math.round(H * .22 - bounce + (i === 1 ? -4 : 4));
      R(g, x, y, s, s, '#8a5a00'); R(g, x + 1, y + 1, s - 2, s - 2, A); R(g, x + 1, y + 1, s - 2, 2, '#ffe08a'); R(g, x + 1, y + s - 3, s - 2, 2, '#c98f00');
      R(g, x + 2, y + 3, 1, 1, '#8a5a00'); R(g, x + s - 3, y + 3, 1, 1, '#8a5a00'); R(g, x + 2, y + s - 4, 1, 1, '#8a5a00'); R(g, x + s - 3, y + s - 4, 1, 1, '#8a5a00');
      textPx(g, '?', x + s / 2 + 1, y + s / 2 - fs * .62 + 1, fs, '#8a5a00', 'center'); textPx(g, '?', x + s / 2, y + s / 2 - fs * .62, fs, P.white, 'center');
    });
    const tw = Math.round((W * .66 - 18) / 4), th = 12, ty = gy - 18, hl = Math.floor(t * 1.4) % 4;
    'ABCD'.split('').forEach((L, i) => { const x = Math.round(W * .17 + i * (tw + 6));
      R(g, x, ty, tw, th, i === hl ? A : P.snow); R(g, x, ty + th, tw, 2, i === hl ? '#c98f00' : P.shade); textPx(g, L, x + tw / 2, ty + 2, 8, P.ink, 'center'); });
  };

  S['blockchain-workshop'] = (g, W, H, t, A) => {
    const gy = Math.round(H * .8); g.drawImage(background(W, H, 3, .8), 0, 0);
    const n = 4, c = Math.round(W * .12), k = Math.floor(c / 3), span = W * .66, step = span / (n - 1);
    const cubes = [];
    for (let i = 0; i < n; i++) { const x = Math.round(W * .15 + i * step - c / 2), y = Math.round(gy - c - 10 + Math.sin(t * 1.6 + i) * 2); cubes.push({ x, y }); }
    // chain links
    const pts = [];
    for (let i = 0; i < n - 1; i++) {
      const a = cubes[i], b = cubes[i + 1], ax = a.x + c + k, ay = a.y + c / 2 - k / 2, bx = b.x, by = b.y + c / 2;
      const len = Math.hypot(bx - ax, by - ay);
      for (let d = 0; d < len; d += 5) { const px = ax + (bx - ax) * d / len, py = ay + (by - ay) * d / len; const o = (d / 5) % 2 === 0;
        R(g, px, py - 1, 4, 1, P.frost); R(g, px, py + 1, 4, 1, P.frost); if (o) { R(g, px, py - 1, 1, 3, P.frost); R(g, px + 3, py - 1, 1, 3, P.frost); } pts.push([px + 2, py]); }
    }
    cubes.forEach(({ x, y }, i) => {
      for (let r = 0; r < k; r++) R(g, x + (k - r), y - k + r, c, 1, r === 0 ? P.white : P.frost);
      for (let j = 0; j < k; j++) R(g, x + c + j, y - j, 1, c, j === k - 1 ? '#13306f' : P.blue);
      R(g, x, y, c, c, P.ice); R(g, x, y, 1, c, P.white);
      const r = rng(40 + i); for (let q = 0; q < 10; q++) R(g, x + 2 + Math.floor(r() * (c - 5)), y + 2 + Math.floor(r() * (c - 5)), 2, 1, '#5d8ce0');
      textPx(g, '#' + (i + 1), x + c / 2, y + c / 2 - 5, 8, P.ink, 'center');
    });
    if (pts.length) { const idx = Math.floor((t * 26) % pts.length), [px, py] = pts[idx];
      g.globalAlpha = .35; R(g, px - 3, py - 3, 7, 7, A); g.globalAlpha = 1; R(g, px - 1, py - 1, 3, 3, A); }
    textPx(g, '0x' + ((Math.floor(t * 3) * 2654435761) >>> 0).toString(16).slice(0, 6), W / 2, H * .12, 8, A, 'center');
  };

  const ROBOT = ['......a.......', '......i.......', '..ffffffffff..', '..fiiiiiiiif..', '..fieiiiieif..', '..fiiiiiiiif..', '..fiieeeeiif..', '..ffffffffff..', '....iiiiii....', '.ffffffffffff.', '.fiffiiiiffif.', '.fiffieeiffif.', '.ffffffffffff.', '..ii......ii..'];
  S['agentic-ai-workshop'] = (g, W, H, t, A) => {
    const gy = Math.round(H * .8); g.drawImage(background(W, H, 4, .8), 0, 0);
    pine(g, Math.round(W * .04), gy, 16); pine(g, Math.round(W * .96), gy, 18);
    const sc = Math.max(2, Math.round(H / 55)), rw = 14 * sc, rx = Math.round(W / 2 - rw / 2), ry = gy - 14 * sc - 1;
    const blink = (t % 3) < .15;
    spr(g, ROBOT, rx, ry, { a: A, i: P.ink, f: P.frost, e: blink ? P.ink : A }, sc);
    const head = [W / 2, ry + 4 * sc];
    const nodes = [[W * .17, H * .28, '</>'], [W * .5, H * .12, 'WEB'], [W * .83, H * .28, 'API']];
    nodes.forEach(([nx, ny, glyph], i) => {
      const len = Math.hypot(nx - head[0], ny - head[1]);
      for (let d = 0; d < len; d += 4) R(g, head[0] + (nx - head[0]) * d / len, head[1] + (ny - head[1]) * d / len, 1, 1, '#5d8ce0');
      const ph = ((t * .6 + i / 3) % 1), back = ph > .5, q = back ? (1 - ph) * 2 : ph * 2;
      R(g, head[0] + (nx - head[0]) * q - 1, head[1] + (ny - head[1]) * q - 1, 3, 3, back ? P.white : A);
      const s = 18, sw = 28; R(g, nx - sw / 2 - 1, ny - s / 2 - 1, sw + 2, s + 2, A); R(g, nx - sw / 2, ny - s / 2, sw, s, P.ink);
      textPx(g, glyph, nx, ny - 5, 8, P.frost, 'center');
    });
    const words = ['PLAN', 'ACT', 'OBSERVE'], cur = Math.floor(t * .9) % 3; let x = W / 2 - 52;
    words.forEach((w, i) => { const ww = textPx(g, w, x, gy + 8, 8, i === cur ? P.ink : '#8aa6d6'); x += ww + 6; });
  };

  const CHEST = ['..bbbbbbbb..', '.boooooooob.', 'bbbbbbbbbbbb', 'boooogggooob', 'boooogbgooob', 'bbbbbbbbbbbb', 'boooooooooob', 'boooooooooob', 'bbbbbbbbbbbb'];
  S['treasure-hunt'] = (g, W, H, t, A) => {
    const gy = Math.round(H * .5); g.drawImage(background(W, H, 5, .5), 0, 0);
    pine(g, Math.round(W * .05), gy + 4, 22); pine(g, Math.round(W * .12), gy + 8, 16, true); pine(g, Math.round(W * .93), gy + 3, 24); pine(g, Math.round(W * .62), gy + 2, 12, true);
    const path = [[W * .06, H * .95], [W * .2, H * .82], [W * .36, H * .9], [W * .5, H * .74], [W * .42, H * .64], [W * .58, H * .6], [W * .74, H * .7]];
    const seg = []; let total = 0;
    for (let i = 0; i < path.length - 1; i++) { const [ax, ay] = path[i], [bx, by] = path[i + 1], l = Math.hypot(bx - ax, by - ay); seg.push([ax, ay, bx, by, l, total]); total += l; }
    const at = d => { for (const [ax, ay, bx, by, l, s0] of seg) if (d <= s0 + l) { const q = (d - s0) / l; return [ax + (bx - ax) * q, ay + (by - ay) * q]; } return path[path.length - 1]; };
    for (let d = 0; d < total; d += 2) if (((d + t * 10) % 8) < 4) { const [x, y] = at(d); R(g, x, y, 2, 2, P.ink); }
    const [xx, xy] = path[path.length - 1];
    for (let i = -4; i <= 4; i++) { R(g, xx + i, xy + i, 2, 2, A); R(g, xx + i, xy - i, 2, 2, A); }
    spr(g, CHEST, Math.round(xx + 9), Math.round(xy - 12), { b: '#5a3a22', o: '#c9772f', g: '#ffc21a' }, 2);
    const glint = Math.floor(t * 2) % 3 === 0; if (glint) { R(g, xx + 21, xy - 17, 1, 5, P.white); R(g, xx + 19, xy - 15, 5, 1, P.white); }
    const f = (t * .05) % 1, [px, py] = at(f * total), bob = Math.floor(t * 6) % 2;
    spr(g, PENGUIN, Math.round(px - 4), Math.round(py - 12 - bob), PMAP, 1);
    // compass
    const cx = Math.round(W * .86), cy = Math.round(H * .16);
    R(g, cx - 7, cy - 7, 15, 15, P.frost); R(g, cx - 6, cy - 6, 13, 13, P.ink);
    const a = Math.sin(t * 1.3) * .5; for (let i = 0; i < 6; i++) R(g, cx + Math.sin(a) * i, cy - Math.cos(a) * i, 1, 1, A);
    textPx(g, 'N', cx, cy - 18, 8, P.frost, 'center');
  };

  S['prompt-verse'] = (g, W, H, t, A) => {
    const gy = Math.round(H * .84); g.drawImage(background(W, H, 6, .84), 0, 0);
    const bw = Math.round(W * .36), bh = Math.round(H * .3);
    const bubble = (x, y, col, txt, right, prog) => {
      R(g, x, y, bw, bh, col); R(g, x + 2, y + bh, bw - 4, 2, col);
      const tx = right ? x + bw - 10 : x + 6; for (let i = 0; i < 4; i++) R(g, tx + (right ? i : -i) + (right ? 0 : 4), y + bh + 2 + i, 4 - i, 1, col);
      const lines = 4, full = bw - 14; let p = prog;
      for (let i = 0; i < lines; i++) { const want = full * (i === lines - 1 ? .55 : .9 - i * .08), w = Math.max(0, Math.min(want, p)); p -= want; if (w > 0) R(g, x + 7, y + 7 + i * 6, w, 2, txt); }
    };
    const cyc = (t * 60) % 520;
    bubble(Math.round(W * .05), Math.round(H * .14), P.ice, P.ink, false, cyc);
    bubble(Math.round(W * .59), Math.round(H * .4), A, P.ink, true, Math.max(0, cyc - 120));
    textPx(g, '>_', Math.round(W * .05) + 7, Math.round(H * .14) + bh - 11, 8, P.ink);
    const vx = W / 2, vy = H * .34;
    const r = rng(Math.floor(t * 8)); for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = 12 + r() * 14; R(g, vx + Math.cos(a) * d, vy + 6 + Math.sin(a) * d * .7, 1, 1, r() < .5 ? A : P.white); }
    textPx(g, 'VS', vx + 2, vy + 2, 16, P.ink, 'center'); textPx(g, 'VS', vx + 1, vy + 1, 16, A, 'center'); textPx(g, 'VS', vx, vy, 16, P.white, 'center');
  };

  S['meme-a-thon'] = (g, W, H, t, A) => {
    const gy = Math.round(H * .86); g.drawImage(background(W, H, 7, .86), 0, 0);
    const phone = (cx, w, glow, k) => {
      const h = Math.round(w * 1.8), x = Math.round(cx - w / 2), y = gy - h + 2;
      R(g, x - 2, y - 2, w + 4, h + 4, glow ? A : P.frost); R(g, x - 1, y - 1, w + 2, h + 2, P.ink);
      // screen: dithered accent backdrop
      for (let yy = 0; yy < h - 6; yy++) for (let xx = 0; xx < w - 4; xx++) if (BAYER[(yy % 4) * 4 + (xx % 4)] < 4 + yy / (h - 6) * 9) R(g, x + 2 + xx, y + 3 + yy, 1, 1, k === 1 ? '#2a1640' : P.deep);
      if (k === 1) { const bob = Math.floor(t * 5) % 2; spr(g, PENGUIN, Math.round(cx - 9), Math.round(y + h * .45 - bob * 2), PMAP, 2); textPx(g, 'LOL', cx, y + 6, 8, A, 'center'); }
      else { const px = cx - 3, py = y + h / 2 - 5; for (let i = 0; i < 7; i++) R(g, px + i * .6, py + i * .7, 1, 10 - i * 1.4, P.white); }
      const prog = ((t * .25 + k * .3) % 1) * (w - 6); R(g, x + 3, y + h - 4, w - 6, 1, '#3b4f88'); R(g, x + 3, y + h - 4, prog, 1, A);
      return { x, y, w, h };
    };
    const w = Math.round(W * .17);
    phone(W * .27, Math.round(w * .85), false, 0); phone(W * .73, Math.round(w * .85), false, 2); const mid = phone(W * .5, w, true, 1);
    for (let i = 0; i < 5; i++) { const age = ((t * .5 + i * .2) % 1), x = mid.x + mid.w + 6 + Math.sin(age * 6 + i) * 4, y = mid.y + mid.h * .7 - age * mid.h * .8;
      g.globalAlpha = 1 - age; spr(g, HEART, Math.round(x), Math.round(y), { '#': i % 2 ? A : P.white }, 1); }
    g.globalAlpha = 1;
  };


  S['reel'] = (g, W, H, t, A) => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) R(g, x, y, 1, 1, BAYER[(y % 4) * 4 + (x % 4)] < 3 + (y / H) * 10 ? '#2a1640' : '#140b2b');
    for (let i = 0; i < 18; i++) { const r = rng(i * 7), x = r() * W, y = (r() * H + t * 30 * (r() + .3)) % H; R(g, x, y, 1, 1, P.frost); }
    R(g, 0, H * .72, W, H * .28, P.snow); R(g, 0, H * .72, W, 2, P.white);
    const beat = Math.floor(t * 4) % 4, dx = [0, 6, 0, -6][beat], dy = beat % 2 ? -6 : 0, sc = Math.max(3, Math.floor(W / 30));
    spr(g, PENGUIN, Math.round(W / 2 - 4.5 * sc + dx), Math.round(H * .72 - 11 * sc + 2 + dy), PMAP, sc);
    textPx(g, 'POV:', 8, 12, 8, A);
    for (let i = 0; i < 4; i++) { const age = ((t * .45 + i * .25) % 1); g.globalAlpha = 1 - age; spr(g, HEART, Math.round(W * .78 + Math.sin(age * 7 + i) * 6), Math.round(H * .66 - age * H * .5), { '#': i % 2 ? A : P.white }, 2); }
    g.globalAlpha = 1;
  };

  // full-bleed icy backdrop for posters: aurora sky, ice peaks, pines, snow field (ground from canvas.dataset.ground)
  S['ice'] = (g, W, H, t, A) => {
    const ga = +(g.canvas.dataset.ground || .88), gy = Math.round(H * ga);
    g.drawImage(background(W, H, +(g.canvas.dataset.seed || 5), ga), 0, 0);
    for (let b = 0; b < 3; b++) for (let x = 0; x < W; x++) {
      const yc = H * .07 + b * 8 + Math.sin(x * .04 + t * .9 + b * 1.7) * 7 + Math.sin(x * .012 - t * .4) * 5;
      for (let k = 0; k < 14; k++) { if (k > 3 && (x + k + b) % 2) continue; g.globalAlpha = (1 - k / 14) * .42; R(g, x, yc + k, 1, 1, b === 1 ? P.ice : A); }
    }
    g.globalAlpha = 1;
    const r = rng(31);
    [[.04, 22], [.1, 15, 1], [.92, 24], [.98, 16, 1]].forEach(([fx, h, l]) => pine(g, Math.round(W * fx), gy + 1, h, !!l));
    for (let i = 0; i < W * (H - gy) / 260; i++) R(g, Math.floor(r() * W), gy + 4 + Math.floor(r() * (H - gy - 4)), 1, 1, '#b9d0f2');
  };

  function draw(slug, canvas, t, accent) {
    const W = canvas.width, H = canvas.height, g = canvas.getContext('2d'); g.imageSmoothingEnabled = false;
    const ev = (window.IEMDEV_EVENTS || []).find(e => e.slug === slug);
    (S[slug] || S['nexverse'])(g, W, H, t, accent || (ev && ev.accent) || (slug === 'reel' ? '#ff6fb5' : '#9cc6ff'));
  }
  // animate every [data-art] canvas that is on screen, at a pixel-art cadence
  function animateAll(root = document, fps = 12) {
    const items = [...root.querySelectorAll('canvas[data-art]')].map(c => ({ c, vis: false }));
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const size = it => { const lw = +it.c.dataset.w || 240, lh = +it.c.dataset.h || 150; if (it.c.width !== lw) { it.c.width = lw; it.c.height = lh; } };
    const io = new IntersectionObserver(es => es.forEach(e => { const it = items.find(i => i.c === e.target); if (it) it.vis = e.isIntersecting; }), { rootMargin: '100px' });
    items.forEach(it => { size(it); io.observe(it.c); draw(it.c.dataset.art, it.c, 1.2); });
    if (reduce) return;
    let last = 0;
    (function f(now) {
      if (now - last > 1000 / fps && !document.hidden) { last = now; const t = now / 1000; items.forEach(it => { if (it.vis) draw(it.c.dataset.art, it.c, t); }); }
      requestAnimationFrame(f);
    })(0);
  }
  window.IEMART = { draw, animateAll, P, ready: (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { tcache = {}; }) };
})();
