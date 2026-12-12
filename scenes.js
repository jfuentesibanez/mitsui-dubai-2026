// Five procedural scenes for the time machine, painted on canvas. No photos needed.
// Each painter draws in 1280x720 units; pass a scale for sharper output.
(function () {
  const W = 1280, H = 720;
  function rng(seed) { let s = seed >>> 0; return () => ((s = (1664525 * s + 1013904223) >>> 0) / 4294967296); }
  function mk(scale) { const c = document.createElement('canvas'); c.width = W * scale; c.height = H * scale; const x = c.getContext('2d'); x.scale(scale, scale); return [c, x]; }
  function sky(x, stops) { const g = x.createLinearGradient(0, 0, 0, H); stops.forEach(([p, c]) => g.addColorStop(p, c)); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  function stars(x, r, n, maxY, a) { for (let i = 0; i < n; i++) { const px = r() * W, py = r() * maxY, s = r() * 1.5 + .3; x.fillStyle = 'rgba(255,255,255,' + ((.25 + r() * .7) * a) + ')'; x.beginPath(); x.arc(px, py, s, 0, 7); x.fill(); } }
  function glow(x, cx, cy, rad, rgb, a) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, rad); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); x.fillStyle = g; x.fillRect(cx - rad, cy - rad, rad * 2, rad * 2); }
  function ridge(x, r, base, amp, col, step) { x.fillStyle = col; x.beginPath(); x.moveTo(0, H); for (let px = 0; px <= W + step; px += step) x.lineTo(px, base + (r() - .5) * amp); x.lineTo(W, H); x.fill(); }

  function person(x, px, py, s, fireX) {
    const d = px < fireX ? 1 : -1;
    x.fillStyle = '#040405';
    x.beginPath(); x.ellipse(px, py - 34 * s, 30 * s, 44 * s, 0, 0, 7); x.fill();
    x.beginPath(); x.arc(px + 10 * d * s, py - 92 * s, 17 * s, 0, 7); x.fill();
    x.beginPath(); x.ellipse(px, py, 54 * s, 16 * s, 0, 0, 7); x.fill();
    x.strokeStyle = 'rgba(255,165,80,.6)'; x.lineWidth = 2.5;
    x.beginPath(); x.arc(px + 10 * d * s, py - 92 * s, 17 * s, d > 0 ? -1.1 : Math.PI - 1.1, d > 0 ? 1.1 : Math.PI + 1.1); x.stroke();
    x.beginPath(); x.ellipse(px, py - 34 * s, 30 * s, 44 * s, 0, d > 0 ? -1 : Math.PI - 1, d > 0 ? .9 : Math.PI + .9); x.stroke();
  }

  function fire(scale) {
    const [c, x] = mk(scale || 1), r = rng(11);
    sky(x, [[0, '#04060c'], [.6, '#0d1424'], [1, '#1a1410']]); stars(x, r, 280, 430, 1);
    ridge(x, r, 430, 90, '#0a0f1a', 80); ridge(x, r, 505, 50, '#070a11', 60);
    x.fillStyle = '#050608'; x.fillRect(0, 565, W, 160);
    glow(x, 640, 565, 540, '255,140,50', .5); glow(x, 640, 580, 210, '255,205,120', .9);
    for (let i = 0; i < 8; i++) {
      const fx = 640 + (r() - .5) * 74, h = 60 + r() * 100, g = x.createLinearGradient(0, 594, 0, 594 - h);
      g.addColorStop(0, '#ffd98a'); g.addColorStop(.5, '#ff8a2a'); g.addColorStop(1, 'rgba(255,80,20,0)'); x.fillStyle = g;
      x.beginPath(); x.moveTo(fx - 22, 596); x.quadraticCurveTo(fx - 32, 596 - h * .5, fx, 596 - h); x.quadraticCurveTo(fx + 32, 596 - h * .5, fx + 22, 596); x.fill();
    }
    x.strokeStyle = '#1a0f08'; x.lineWidth = 12; x.lineCap = 'round';
    [[588, 604, 692, 588], [598, 588, 696, 606]].forEach(l => { x.beginPath(); x.moveTo(l[0], l[1]); x.lineTo(l[2], l[3]); x.stroke(); });
    for (let i = 0; i < 46; i++) { x.fillStyle = 'rgba(255,' + (160 + r() * 80 | 0) + ',80,' + (r() * .9) + ')'; x.beginPath(); x.arc(640 + (r() - .5) * 220, 560 - r() * 340, r() * 2 + .5, 0, 7); x.fill(); }
    [[430, 1.06], [520, .9], [772, .95], [856, 1.1]].forEach(p => person(x, p[0], 616, p[1], 640));
    return c;
  }

  function wheat(scale) {
    const [c, x] = mk(scale || 1), r = rng(23);
    sky(x, [[0, '#274a78'], [.45, '#e9a56a'], [.62, '#f6d9a0'], [1, '#f6d9a0']]);
    glow(x, 880, 402, 320, '255,240,200', .9); x.fillStyle = '#fff4d6'; x.beginPath(); x.arc(880, 404, 46, 0, 7); x.fill();
    ridge(x, r, 412, 60, '#6f6a7d', 90); ridge(x, r, 446, 36, '#4d5a4a', 70);
    const g = x.createLinearGradient(0, 468, 0, H); g.addColorStop(0, '#c9a544'); g.addColorStop(1, '#6b5318'); x.fillStyle = g; x.fillRect(0, 468, W, 260);
    [[250, 480, 70], [362, 488, 52], [1030, 482, 60]].forEach(([hx, hy, s]) => {
      x.fillStyle = '#2b2217'; x.beginPath(); x.moveTo(hx - s, hy); x.quadraticCurveTo(hx, hy - s * 1.55, hx + s, hy); x.fill(); x.fillRect(hx - s * .8, hy - 2, s * 1.6, s * .36);
      x.fillStyle = '#120d08'; x.fillRect(hx - s * .14, hy - s * .25, s * .28, s * .6);
    });
    x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 10; x.lineCap = 'round'; x.beginPath(); x.moveTo(250, 380); x.bezierCurveTo(228, 330, 292, 300, 262, 236); x.stroke();
    [[560, 500, .5], [600, 504, .56], [760, 498, .46]].forEach(([px, py, s]) => { x.fillStyle = '#231a10'; x.beginPath(); x.ellipse(px, py - 30 * s, 14 * s, 34 * s, 0, 0, 7); x.fill(); x.beginPath(); x.arc(px, py - 74 * s, 12 * s, 0, 7); x.fill(); });
    for (let i = 0; i < 560; i++) {
      const px = r() * W, base = H - r() * 40, h = 90 + r() * 200, lean = (r() - .5) * 44;
      x.strokeStyle = 'rgba(' + (190 + r() * 50 | 0) + ',' + (150 + r() * 40 | 0) + ',' + (50 + r() * 30 | 0) + ',' + (.55 + r() * .45) + ')'; x.lineWidth = 1.6 + r() * 1.6;
      x.beginPath(); x.moveTo(px, base); x.quadraticCurveTo(px + lean * .3, base - h * .6, px + lean, base - h); x.stroke();
      x.fillStyle = x.strokeStyle; x.beginPath(); x.ellipse(px + lean, base - h - 10, 4.5, 16, lean / 120, 0, 7); x.fill();
    }
    return c;
  }

  function drawShip(x, cx, wy, s) {
    x.save(); x.translate(cx, wy); x.scale(s, s); x.fillStyle = '#0a0d17'; x.strokeStyle = '#0a0d17';
    x.beginPath(); x.moveTo(-150, -12); x.quadraticCurveTo(-124, 30, -92, 34); x.lineTo(112, 34); x.quadraticCurveTo(152, 24, 172, -24); x.lineTo(122, -13); x.lineTo(-112, -13); x.closePath(); x.fill();
    x.lineWidth = 4; x.beginPath(); x.moveTo(150, -20); x.lineTo(238, -60); x.stroke();
    [[-80, 232], [10, 284], [95, 222]].forEach(([mx, mh]) => {
      x.lineWidth = 5; x.beginPath(); x.moveTo(mx, -10); x.lineTo(mx, -mh); x.stroke();
      let y = -mh + 14;
      [.5, .72, .95].forEach(wf => {
        const sw = mh * .42 * wf, sh = mh * .24; x.fillStyle = '#10141f';
        x.beginPath(); x.moveTo(mx - sw * .82, y); x.lineTo(mx + sw * .82, y); x.quadraticCurveTo(mx + sw * 1.12, y + sh * .55, mx + sw, y + sh); x.lineTo(mx - sw, y + sh); x.quadraticCurveTo(mx - sw * .86, y + sh * .5, mx - sw * .82, y); x.fill();
        y += sh + 7;
      });
    });
    x.fillStyle = '#10141f'; x.beginPath(); x.moveTo(100, -200); x.lineTo(230, -58); x.lineTo(112, -42); x.fill();
    x.fillRect(10, -300, 28, 12); x.restore();
  }

  function ship(scale) {
    const [c, x] = mk(scale || 1), r = rng(37), hz = H * .625;
    sky(x, [[0, '#1e2f5c'], [.35, '#a2567a'], [.55, '#f29a52'], [.622, '#ffd28a'], [.626, '#22324f'], [1, '#0b1424']]);
    glow(x, 400, hz - 10, 340, '255,220,150', .85); x.fillStyle = '#ffe9b8'; x.beginPath(); x.arc(400, hz - 4, 52, Math.PI, 0); x.fill();
    for (let i = 0; i < 10; i++) { x.fillStyle = 'rgba(255,' + (170 + r() * 50 | 0) + ',' + (130 + r() * 60 | 0) + ',' + (.16 + r() * .2) + ')'; x.beginPath(); x.ellipse(r() * W, 80 + r() * 270, 120 + r() * 210, 9 + r() * 18, 0, 0, 7); x.fill(); }
    for (let i = 0; i < 80; i++) { const y = hz + 6 + r() * (H - hz - 10), w = 30 + r() * 230; x.fillStyle = 'rgba(255,' + (190 + r() * 40 | 0) + ',120,' + (.08 + r() * .34) + ')'; x.fillRect(400 - w / 2 + (r() - .5) * 100, y, w, 2 + r() * 2); }
    x.fillStyle = '#141c33'; x.beginPath(); x.moveTo(840, hz); x.lineTo(910, hz - 24); x.lineTo(1050, hz - 40); x.lineTo(1280, hz - 20); x.lineTo(1280, hz); x.fill();
    drawShip(x, 770, hz + 28, 1.25); drawShip(x, 1100, hz + 4, .36); drawShip(x, 150, hz + 2, .22);
    return c;
  }

  function city(scale) {
    const [c, x] = mk(scale || 1), r = rng(51), hz = H * .685;
    sky(x, [[0, '#0a1a3f'], [.42, '#3b4f8c'], [.6, '#e9a27a'], [.682, '#f7cf9d'], [.686, '#0e1830'], [1, '#070b16']]);
    stars(x, r, 90, 220, .6); glow(x, 300, hz, 380, '255,215,160', .6);
    function towers(n, minH, maxH, col, win) {
      for (let i = 0; i < n; i++) {
        const w = 26 + r() * 52, px = r() * W, h = minH + r() * (maxH - minH); x.fillStyle = col; x.fillRect(px, hz - h, w, h);
        if (r() < .4) x.fillRect(px + w * .3, hz - h - 14, w * .4, 14);
        if (win) for (let wy = hz - h + 8; wy < hz - 6; wy += 9) for (let wx = px + 4; wx < px + w - 4; wx += 7) if (r() < .32) { x.fillStyle = 'rgba(255,' + (200 + r() * 40 | 0) + ',' + (120 + r() * 60 | 0) + ',' + (.5 + r() * .5) + ')'; x.fillRect(wx, wy, 3, 4); }
      }
    }
    towers(36, 60, 170, '#27345f', false); towers(28, 90, 260, '#131b36', true);
    const bx = 700; let w = 64, y = hz; const steps = [];
    x.fillStyle = '#0c1228'; for (let k = 0; k < 9; k++) { const h = 40 + k * 4; x.fillRect(bx - w / 2, y - h, w, h); steps.push([y - h, y, w]); y -= h; w *= .8; }
    x.fillRect(bx - 2, y - 112, 4, 112);
    steps.forEach(([y0, y1, sw]) => { for (let yy = y0 + 6; yy < y1 - 4; yy += 10) for (let xx = bx - sw / 2 + 4; xx < bx + sw / 2 - 5; xx += 7) if (r() < .42) { x.fillStyle = 'rgba(255,225,160,' + (.4 + r() * .6) + ')'; x.fillRect(xx, yy, 3, 4); } });
    x.fillStyle = 'rgba(255,90,90,.95)'; x.beginPath(); x.arc(bx, y - 112, 3, 0, 7); x.fill();
    for (let i = 0; i < 280; i++) { const px = r() * W, py = hz + 4 + r() * (H - hz - 6); x.fillStyle = 'rgba(255,' + (200 + r() * 40 | 0) + ',' + (130 + r() * 60 | 0) + ',' + (r() * .28) + ')'; x.fillRect(px, py, 10 + r() * 50, 1.5); }
    return c;
  }

  function future(scale) {
    const [c, x] = mk(scale || 1), r = rng(77), hz = H * .7;
    sky(x, [[0, '#050818'], [.5, '#10224d'], [.698, '#2a5fa8'], [.702, '#06091a'], [1, '#03040c']]); stars(x, r, 220, 330, 1);
    x.beginPath(); x.ellipse(640, 330, 770, 150, -.18, Math.PI * 1.02, Math.PI * 1.98);
    x.strokeStyle = 'rgba(157,184,255,.16)'; x.lineWidth = 14; x.stroke(); x.strokeStyle = 'rgba(190,210,255,.7)'; x.lineWidth = 2.5; x.stroke();
    glow(x, 640, hz, 580, '90,150,255', .55);
    for (let i = 0; i < 32; i++) {
      const w = 24 + r() * 60, px = r() * W, h = 80 + r() * 340, top = hz - h; x.fillStyle = '#070b1c';
      x.beginPath(); x.moveTo(px, hz); x.lineTo(px + w * .12, top); x.lineTo(px + w * .88, top); x.lineTo(px + w, hz); x.fill();
      x.strokeStyle = 'rgba(' + (120 + r() * 60 | 0) + ',' + (180 + r() * 60 | 0) + ',255,' + (.35 + r() * .5) + ')'; x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(px + w * .12, top); x.lineTo(px + w * .88, top); x.moveTo(px + w * .5, top); x.lineTo(px + w * .5, top - 20 - r() * 60); x.stroke();
      for (let wy = top + 10; wy < hz - 6; wy += 12) if (r() < .5) { x.fillStyle = 'rgba(140,200,255,' + (.15 + r() * .5) + ')'; x.fillRect(px + w * .2, wy, w * .6, 2); }
    }
    for (let i = 0; i < 14; i++) {
      const y = 140 + r() * 330, x0 = r() * W, len = 120 + r() * 380, g = x.createLinearGradient(x0, 0, x0 + len, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(' + (r() < .5 ? '255,190,120' : '150,210,255') + ',.85)'); x.strokeStyle = g; x.lineWidth = 2;
      x.beginPath(); x.moveTo(x0, y); x.quadraticCurveTo(x0 + len * .5, y - 20 + r() * 40, x0 + len, y + (r() - .5) * 30); x.stroke();
    }
    x.strokeStyle = 'rgba(120,170,255,.25)'; x.lineWidth = 1;
    for (let i = -20; i <= 20; i++) { x.beginPath(); x.moveTo(640 + i * 30, hz + 2); x.lineTo(640 + i * 190, H); x.stroke(); }
    for (let k = 0; k < 8; k++) { const y = hz + 6 + Math.pow(k / 8, 2) * (H - hz); x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
    return c;
  }

  window.VIAJE_SCENES = { fire, wheat, ship, city, future };
})();
