/* Jobs versus tasks: three jobs drawn as bundles of tasks.
   Idea: Garicano, Li and Wu, "Messy Jobs" (2026). Driven by the .step beats of .slide.messy. */
(() => {
  'use strict';
  const slide = document.querySelector('.slide.messy'); if (!slide) return;
  const cv = slide.querySelector('canvas'), ctx = cv.getContext('2d');
  const W = 1920, H = 1080, S = 2; cv.width = W * S; cv.height = H * S;
  const beats = [...slide.querySelectorAll('.frontier-beat')];
  const SKY = [157, 184, 255], AI = [255, 138, 107], CY = 400;
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  function ring(n, r, off = 0) { return Array.from({ length: n }, (_, i) => { const a = off + i / n * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; }); }
  function make(cx, pts, links, R, counts) {
    const order = pts.map((_, i) => i).sort(() => rnd() - .5);
    const nodes = pts.map(([x, y], i) => ({ x, y, ph: rnd() * 6.28, ai: 0, rank: order.indexOf(i) }));
    return { cx, nodes, links, R, counts, scatter: 0, dim: 1, glow: 0, show: 1, zoom: 1 };
  }
  // A: five separate tasks. B: a bundle. C: a dense bundle.
  const A = make(390, ring(5, 92, -1.57), [], 150, [0, 2, 5, 5, 5]);
  const bp = [...ring(7, 128, -1.57), ...ring(3, 48, .5)];
  const bl = []; for (let i = 0; i < 7; i++) bl.push([i, (i + 1) % 7]);
  [[7, 0], [7, 1], [7, 6], [8, 2], [8, 3], [8, 4], [9, 4], [9, 5], [9, 6], [7, 8], [8, 9], [9, 7]].forEach(l => bl.push(l));
  const B = make(960, bp, bl, 185, [0, 2, 4, 5, 5]);
  const cp = [...ring(10, 158, -1.57), ...ring(5, 84, .3), [0, 0]];
  const cl = []; for (let i = 0; i < 10; i++) { cl.push([i, (i + 1) % 10]); cl.push([i, 10 + Math.floor(i / 2)]); cl.push([i, 10 + (Math.floor(i / 2) + 1) % 5]); }
  for (let i = 0; i < 5; i++) { cl.push([10 + i, 10 + (i + 1) % 5]); cl.push([10 + i, 15]); }
  [[0, 5], [2, 7], [3, 8], [1, 6], [4, 9]].forEach(l => cl.push(l));
  const C = make(1530, cp, cl, 215, [0, 3, 5, 7, 7]);
  const jobs = [A, B, C];

  const still = () => document.documentElement.classList.contains('motion-off');
  const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  let stage = 0, raf = 0, t0 = performance.now();

  function targets() {
    // stage 0 shows one job alone, as the basic idea. The tour starts at stage 1.
    const solo = stage === 0, st = Math.max(0, stage - 1);
    A.showT = C.showT = solo ? 0 : 1; B.showT = 1; B.zoomT = solo ? 1.42 : 1; A.zoomT = C.zoomT = 1;
    jobs.forEach(j => {
      const n = j.counts[st];
      j.nodes.forEach(p => p.aiT = p.rank < n ? 1 : 0);
    });
    A.scatterT = st >= 2 ? 1 : 0; B.scatterT = C.scatterT = 0;
    A.dimT = st === 3 ? .3 : 1; B.dimT = C.dimT = st === 2 ? .45 : 1;
    A.glowT = 0; B.glowT = C.glowT = st >= 3 ? 1 : 0;
  }
  function draw(now) {
    const snap = still(), t = snap ? 0 : (now - t0) / 1000, k = snap ? 1 : .07;
    ctx.setTransform(S, 0, 0, S, 0, 0); ctx.clearRect(0, 0, W, H);
    for (const j of jobs) {
      j.scatter += (j.scatterT - j.scatter) * k; j.dim += (j.dimT - j.dim) * k; j.glow += (j.glowT - j.glow) * k;
      j.show += (j.showT - j.show) * k; j.zoom += (j.zoomT - j.zoom) * k;
      if (j.show < .01) continue;
      const Z = j.zoom, R = j.R * Z;
      const P = j.nodes.map(p => {
        p.ai += (p.aiT - p.ai) * (snap ? 1 : .05 + .012 * (5 - Math.min(5, p.rank)));
        const d = Math.hypot(p.x, p.y) || 1, push = j.scatter * 78;
        return [j.cx + p.x * Z + p.x / d * push + Math.sin(t * .7 + p.ph) * 5, CY + p.y * Z + p.y / d * push + Math.cos(t * .6 + p.ph * 1.3) * 5];
      });
      ctx.globalAlpha = j.dim * j.show;
      // the job: one outline around its tasks
      const oa = (1 - j.scatter) * (.5 + .3 * j.glow);
      if (oa > .01) {
        ctx.beginPath(); ctx.arc(j.cx, CY, R, 0, 6.2832);
        ctx.fillStyle = rgba(SKY, .05 * (1 - j.scatter) + .05 * j.glow); ctx.fill();
        ctx.lineWidth = 2 + j.glow * 1.5; ctx.strokeStyle = rgba(SKY, oa); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.setLineDash([6, 14]); ctx.arc(j.cx, CY, R, 0, 6.2832); ctx.lineWidth = 1.5; ctx.strokeStyle = rgba(SKY, .16); ctx.stroke(); ctx.setLineDash([]);
      }
      // the ties between tasks
      j.links.forEach(([a, b], i) => {
        const pulse = j.glow * (.5 + .5 * Math.sin(t * 2.4 - i * .6));
        ctx.beginPath(); ctx.moveTo(P[a][0], P[a][1]); ctx.lineTo(P[b][0], P[b][1]);
        ctx.lineWidth = 1.6 + pulse * 1.6; ctx.strokeStyle = rgba(SKY, .26 + .2 * j.glow + .3 * pulse); ctx.stroke();
      });
      // the tasks
      j.nodes.forEach((p, i) => {
        const c = mix(SKY, AI, p.ai), r = (13 + p.ai * 2) * (.6 + .4 * Z);
        ctx.shadowColor = rgba(c, .8); ctx.shadowBlur = 22;
        ctx.beginPath(); ctx.arc(P[i][0], P[i][1], r, 0, 6.2832); ctx.fillStyle = rgba(c, 1); ctx.fill();
        ctx.shadowBlur = 0;
      });
      ctx.globalAlpha = 1;
    }
    if (slide.classList.contains('on')) raf = requestAnimationFrame(draw);
  }
  function update() {
    const idx = beats.reduce((last, e, i) => e.classList.contains('on') ? i : last, -1);
    stage = idx + 1; targets();
    slide.classList.toggle('has-focus', idx >= 0);
    beats.forEach((e, i) => e.classList.toggle('frontier-active', i === idx));
    slide.dataset.stage = stage;
    cancelAnimationFrame(raf);
    if (slide.classList.contains('on')) raf = requestAnimationFrame(draw); else draw(performance.now());
  }
  const obs = new MutationObserver(update);
  obs.observe(slide, { attributes: true, attributeFilter: ['class'] });
  beats.forEach(e => obs.observe(e, { attributes: true, attributeFilter: ['class'] }));
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  update();
})();
