/* Новогодний фон анкеты: звёзды, снег, золотая пыль за упряжкой и салют на последнем экране.
   Анкета работает и без этого файла. Состояние приходит из chas/index.html: window.ngState = {p: 0..1, done: true|false}, событие 'ng'. */
(() => {
  const cv = document.getElementById('ngSky'), box = document.getElementById('ngRide'), sl = document.getElementById('ngSl');
  if (!cv || !box || !sl) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const g = cv.getContext('2d'), R = Math.random, TAU = Math.PI * 2;
  let W = 0, H = 0, stars = [], snow = [], dust = [], sparks = [], shot = null, nextShot = 4;
  // мягкая снежинка один раз рисуется в маленький холст
  const dot = document.createElement('canvas'); dot.width = dot.height = 32;
  { const d = dot.getContext('2d'), q = d.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.35, 'rgba(255,255,255,.75)'); q.addColorStop(1, 'rgba(255,255,255,0)'); d.fillStyle = q; d.fillRect(0, 0, 32, 32); }
  function size() {
    const w = innerWidth, h = innerHeight;
    if (w === W && h <= H) return; // клавиатура на телефоне меняет высоту: небо не перерисовываем
    W = w; H = h; const k = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * k; cv.height = H * k; cv.style.height = H + 'px'; g.setTransform(k, 0, 0, k, 0, 0);
    const n = Math.min(130, Math.round(W * H / 5200));
    const side = (W - 672) / 2; // крупные звёзды - сверху и по бокам, чтобы не спорить с текстом
    stars = Array.from({ length: n }, () => { const x = R() * W, y = Math.pow(R(), 1.5) * H * .85, free = y < 105 || x < side || x > W - side; return { x, y, r: .5 + R() * 1.1, f: R() * TAU, s: .5 + R() * 1.6, big: free && R() < .28, a: free ? 1 : .5 }; });
    snow = Array.from({ length: Math.min(90, Math.round(W * H / 6500)) }, () => { const z = R(); return { x: R() * W, y: R() * H, z, r: 1.2 + z * z * 4, v: 14 + z * 38, f: R() * TAU }; });
  }
  function sky(t) {
    g.clearRect(0, 0, W, H);
    for (const s of stars) {
      const a = .35 + .65 * Math.pow(.5 + .5 * Math.sin(t * s.s + s.f), 2);
      g.globalAlpha = a * s.a; g.fillStyle = s.big ? '#ffe2ae' : '#fff';
      g.beginPath(); g.arc(s.x, s.y, s.r, 0, TAU); g.fill();
      if (s.big) { const l = 3 + a * 5; g.strokeStyle = '#ffe2ae'; g.lineWidth = .7; g.beginPath(); g.moveTo(s.x - l, s.y); g.lineTo(s.x + l, s.y); g.moveTo(s.x, s.y - l); g.lineTo(s.x, s.y + l); g.stroke(); }
    }
  }
  function fall(dt, t) {
    for (const s of snow) {
      s.y += s.v * dt; s.x += Math.sin(t * .7 + s.f) * (4 + s.z * 10) * dt;
      if (s.y > H + 8) { s.y = -8; s.x = R() * W; }
      g.globalAlpha = .22 + s.z * .5; g.drawImage(dot, s.x - s.r, s.y - s.r, s.r * 2, s.r * 2);
    }
  }
  function comet(dt, t) {
    if (!shot && t > nextShot) { shot = { x: W * (.3 + R() * .7), y: H * (.04 + R() * .2), l: 0 }; nextShot = t + 9 + R() * 9; }
    if (!shot) return;
    shot.l += dt; const k = shot.l / .9; if (k > 1) { shot = null; return; }
    const x = shot.x - k * 220, y = shot.y + k * 90, q = g.createLinearGradient(x, y, x + 70, y - 29);
    q.addColorStop(0, 'rgba(255,240,210,.95)'); q.addColorStop(1, 'rgba(255,240,210,0)');
    g.globalAlpha = Math.sin(k * Math.PI); g.strokeStyle = q; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 70, y - 29); g.stroke();
  }
  const COL = ['#ffd58a', '#ff9a5a', '#fff3dc', '#ff6f61', '#9fd0ff'];
  function burst(x, y, big) {
    const c = COL[R() * COL.length | 0], c2 = COL[R() * COL.length | 0], n = big ? 90 : 60, v = big ? 260 : 190;
    for (let i = 0; i < n; i++) { const a = i / n * TAU + R() * .1, k = v * (.55 + R() * .5); sparks.push({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k, l: 0, m: 1.1 + R() * .8, c: R() < .7 ? c : c2 }); }
  }
  let queue = [];
  function salute(n) { for (let i = 0; i < n; i++) queue.push({ at: now + .25 + i * .55 + R() * .25, x: W * (.15 + R() * .7), y: H * (.08 + R() * .26), big: i % 3 === 0 }); }
  function fire(dt) {
    queue = queue.filter((q) => { if (q.at > now) return true; burst(q.x, q.y, q.big); return false; });
    if (!sparks.length) return;
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; const dr = Math.pow(.25, dt);
    sparks = sparks.filter((s) => (s.l += dt) < s.m);
    for (const s of sparks) {
      const px = s.x, py = s.y; s.vx *= dr; s.vy = s.vy * dr + 60 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      g.globalAlpha = Math.pow(1 - s.l / s.m, 1.4); g.strokeStyle = s.c; g.lineWidth = 2.4; g.beginPath(); g.moveTo(px - s.vx * .07, py - s.vy * .07); g.lineTo(s.x, s.y); g.stroke();
    }
    g.globalCompositeOperation = 'source-over';
  }
  // золотая пыль за санями, пока упряжка едет к следующему шагу
  let goUntil = 0;
  function trail(dt) {
    if (now < goUntil) { const b = sl.getBoundingClientRect(); if (b.bottom > 0) for (let i = 0; i < 2; i++) dust.push({ x: b.left + R() * 14, y: b.top + b.height * (.55 + R() * .4), l: 0, m: .7 + R() * .9, r: 1.5 + R() * 2.5 }); }
    dust = dust.filter((d) => (d.l += dt) < d.m);
    g.fillStyle = '#ffd58a';
    for (const d of dust) { g.globalAlpha = (1 - d.l / d.m) * (.5 + .5 * Math.sin(d.l * 22)); g.beginPath(); g.arc(d.x - d.l * 14, d.y + d.l * 16, d.r * (1 - d.l / d.m), 0, TAU); g.fill(); }
  }
  let now = 0, last = 0, raf = 0;
  function frame(ms) {
    raf = requestAnimationFrame(frame);
    const t = ms / 1000; if (t - last < .03) return; // около 30 кадров в секунду: бережём батарею
    const dt = Math.min(.06, t - last); last = t; now += dt;
    sky(now); comet(dt, now); fall(dt, now); trail(dt); fire(dt); g.globalAlpha = 1;
  }
  // упряжка: место на полосе по шагу анкеты, на последнем экране улетает вправо
  let was = null, first = true;
  function ride() {
    const s = window.ngState || { p: 0, done: false }, key = s.p + '|' + s.done + '|' + (s.paid ? 1 : 0);
    if (key === was) return;
    was = key;
    box.style.setProperty('--p', s.p); box.classList.toggle('away', !!s.done);
    if (!first && !calm) { box.classList.add('go'); goUntil = now + 1.7; clearTimeout(ride.t); ride.t = setTimeout(() => box.classList.remove('go'), 1700); }
    if (s.done && !calm) salute(s.paid ? 12 : 9);
    first = false;
  }
  size(); addEventListener('resize', () => { size(); if (calm) { sky(1); } });
  addEventListener('ng', ride); ride();
  if (calm) { sky(1); return; }
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame((m) => { last = m / 1000; frame(m); }); });
  raf = requestAnimationFrame((m) => { last = m / 1000; frame(m); });
})();
