/* جامع من نقاط: قبة وأسطوانة ومئذنتان وأرض، يدور ببطء ويمرّ عليه مسح ضوئي. */
{
  document.documentElement.classList.add('js');
  const cv = document.getElementById('cloud');
  if (cv) {
    const ctx = cv.getContext('2d');
    const P = [];
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const add = (x, y, z, found) => P.push([x, y, z, found ? 1 : 0]);
    // ground terrain
    for (let i = 0; i < 9000; i++) { const r = Math.sqrt(rnd()) * 3.2, a = rnd() * 6.283; const x = Math.cos(a) * r, z = Math.sin(a) * r; add(x, -1 + Math.sin(x * 1.7) * 0.05 + Math.cos(z * 2.1) * 0.05 + (rnd() - .5) * 0.02, z); }
    // base cube walls
    for (let i = 0; i < 7000; i++) { const s = rnd() * 4 | 0, u = rnd() * 2.2 - 1.1, h = -1 + rnd() * 1.1; const x = s < 2 ? (s ? 1.1 : -1.1) : u, z = s < 2 ? u : (s === 2 ? 1.1 : -1.1); add(x, h, z); }
    // roof
    for (let i = 0; i < 1500; i++) add(rnd() * 2.2 - 1.1, 0.1, rnd() * 2.2 - 1.1);
    // drum + dome
    for (let i = 0; i < 1600; i++) { const a = rnd() * 6.283; add(Math.cos(a) * .7, .1 + rnd() * .25, Math.sin(a) * .7); }
    for (let i = 0; i < 5000; i++) { const a = rnd() * 6.283, t = Math.acos(rnd()); const r = .75; add(Math.cos(a) * Math.sin(t) * r, .35 + Math.cos(t) * r * 1.05, Math.sin(a) * Math.sin(t) * r); }
    // finial + crescent (found)
    for (let i = 0; i < 160; i++) add((rnd() - .5) * .02, 1.15 + rnd() * .2, (rnd() - .5) * .02, 1);
    for (let i = 0; i < 260; i++) { const a = 0.6 + rnd() * 5.1; add(Math.cos(a) * .12 + .02, 1.5 + Math.sin(a) * .12, 0, 1); }
    // minarets
    for (const mx of [-1.6, 1.6]) {
      for (let i = 0; i < 2600; i++) { const a = rnd() * 6.283, h = -1 + rnd() * 2.6; add(mx + Math.cos(a) * .16, h, -1.1 + Math.sin(a) * .16); }
      for (let i = 0; i < 400; i++) { const a = rnd() * 6.283; add(mx + Math.cos(a) * .26, .9 + rnd() * .06, -1.1 + Math.sin(a) * .26); }
      for (let i = 0; i < 500; i++) { const a = rnd() * 6.283, k = rnd(); add(mx + Math.cos(a) * .16 * (1 - k), 1.6 + k * .45, -1.1 + Math.sin(a) * .16 * (1 - k)); }
    }
    // arches on front wall: carve by skipping is complex; add lit arch outlines
    for (let ai = -2; ai <= 2; ai++) for (let i = 0; i < 160; i++) { const a = rnd() * 3.1416; add(ai * .42 + Math.cos(a) * .14, -.55 + Math.sin(a) * .18, 1.11); }
    const css = getComputedStyle(document.documentElement);
    const col = n => css.getPropertyValue(n).trim();
    const lo = col('--point-lo'), mid = col('--point-mid'), hi = col('--point-hi'), acc = col('--color-accent');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, dpr = 1, visible = true, t0 = performance.now();
    const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const draw = now => {
      const t = reduce ? 18 : (now - t0) / 1000;
      const yaw = t * 6.283 / 120 + 0.5, pitch = 0.32;
      const sweep = reduce ? 0.3 : ((t % 7) / 7) * 6 - 3;
      ctx.clearRect(0, 0, W, H);
      const s = Math.min(W * 0.2, H * 0.19), cx = W * 0.5, cy = H * 0.6;
      const cy_ = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      for (const [x, y, z, f] of P) {
        const x1 = x * cy_ - z * sy, z1 = x * sy + z * cy_;
        const y1 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
        const d = 5 / (5 + z2);
        const px = cx + x1 * s * d, py = cy - y1 * s * d;
        const edge = Math.hypot(x, z) / 3.2; const a = Math.max(0, 1 - edge * edge) * (0.35 + 0.65 * d * d * 0.8);
        const lit = Math.max(0, 1 - Math.abs(x1 - sweep) * 3);
        ctx.globalAlpha = Math.min(1, a + lit * 0.5);
        ctx.fillStyle = f ? acc : (lit > .3 ? hi : (y > 0 ? mid : lo));
        const r = (f ? 1.6 : 1.1) * d;
        ctx.fillRect(px, py, r, r);
      }
      ctx.globalAlpha = 1;
      if (!reduce && visible) requestAnimationFrame(draw);
    };
    size(); new ResizeObserver(() => { size(); if (reduce) draw(0); }).observe(cv);
    const io = new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v && !visible && !reduce) { visible = true; requestAnimationFrame(draw); } visible = v; });
    io.observe(cv);
    requestAnimationFrame(draw);
  }
}
