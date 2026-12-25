// 3D toys that turn with the finger. Every angle was photographed beforehand, so the phone only shows pictures and never draws 3D itself.
window.Toys = (() => {
  const N = 36, KEEP = 14, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, all = [], clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const html = (id, w = 960, h = 560) => `<span class="toy" data-toy="${id}"><img src="3d/${id}.webp" alt="" width="${w}" height="${h}" decoding="async" draggable="false"><canvas width="${w}" height="${h}" aria-hidden="true"></canvas></span>`;
  const load = id => new Promise((ok, no) => { const s = document.createElement('script'); s.src = `3d/${id}.js`; s.onload = () => { const L = self.__T[id]; delete self.__T[id]; s.remove(); ok(L); }; s.onerror = () => { s.remove(); no(new Error(id)); }; document.head.append(s); });
  const blob = b => { const t = atob(b), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return new Blob([a], { type: 'image/webp' }); };

  function make(el) {
    const t = { el, cv: el.querySelector('canvas'), p: 17.5, drag: 0, v: 0, held: false, near: false, seen: false, src: null, bm: new Map(), busy: new Set(), ph: all.length * 1.3, last: '' };
    t.x = t.cv.getContext('2d');
    // one finger: sideways turns the toy, up and down still scrolls the page
    let x0 = 0, d0 = 0, lx = 0, moved = false;
    el.addEventListener('pointerdown', e => { if (e.button) return; t.held = true; moved = false; x0 = lx = e.clientX; d0 = t.drag; t.v = 0; });
    const move = e => { if (!t.held) return; if (Math.abs(e.clientX - x0) > 7) moved = true; const k = N * 1.15 / el.clientWidth; t.drag = clamp(d0 - (e.clientX - x0) * k, -N, N); t.v = -(e.clientX - lx) * k; lx = e.clientX; };
    const up = () => { t.held = false; }; addEventListener('pointermove', move, { passive: true }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    el.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    el.addEventListener('dragstart', e => e.preventDefault());
    all.push(t); near.observe(el); seen.observe(el); return t;
  }
  const byEl = e => all.find(t => t.el === e);
  const near = new IntersectionObserver(es => es.forEach(async e => { const t = byEl(e.target); t.near = e.isIntersecting; if (!t.near) { t.bm.forEach(b => b.close()); t.bm.clear(); return; } if (!t.src && !t.wait) { t.wait = true; try { t.src = await load(t.el.dataset.toy); } catch { /* the still picture stays */ } t.wait = false; } }), { rootMargin: '60% 0px' });
  const seen = new IntersectionObserver(es => es.forEach(e => { byEl(e.target).seen = e.isIntersecting; if (e.isIntersecting) wake(); }));

  // open only the angles around the current one, so the phone's memory stays small
  function want(t) {
    const c = Math.round(t.p), ahead = Math.sign(t.p - (t.p1 ?? t.p)); 
    const most = fast ? 1 : 2; for (let k = 0; k <= (fast ? 1 : 4) && t.busy.size < most; k++) for (const i of [c + k * (ahead || 1), c - k * (ahead || 1)]) if (i >= 0 && i < N && !t.bm.has(i) && !t.busy.has(i) && t.busy.size < most) { t.busy.add(i); if (typeof t.src[i] === 'string') t.src[i] = blob(t.src[i]); createImageBitmap(t.src[i]).then(b => { t.busy.delete(i); if (t.near) { t.bm.set(i, b); } else b.close(); }, () => t.busy.delete(i)); }
    if (t.bm.size > KEEP) for (const i of [...t.bm.keys()].sort((a, b) => Math.abs(b - t.p) - Math.abs(a - t.p)).slice(0, t.bm.size - KEEP)) { t.bm.get(i).close(); t.bm.delete(i); }
  }
  function draw(t) {
    let a = Math.floor(t.p), f = t.p - a; const b = Math.min(N - 1, a + 1); if (f < .04) f = 0; if (f > .96) { a = b; f = 0; }
    if (!t.bm.has(a) || (f && !t.bm.has(b))) { let best = -1; for (const i of t.bm.keys()) if (best < 0 || Math.abs(i - t.p) < Math.abs(best - t.p)) best = i; if (best < 0 || (t.last && Math.abs(best - t.p) > 4)) return; a = best; f = 0; }
    const key = a + ':' + f.toFixed(2); if (key === t.last) return; const { x, cv } = t; x.globalCompositeOperation = 'copy'; x.globalAlpha = 1 - f; x.drawImage(t.bm.get(a), 0, 0); if (f) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = f; x.drawImage(t.bm.get(b), 0, 0); }
    if (!t.last) t.el.classList.add('on'); t.last = key; void cv;
  }
  // while the page is moving fast, scrolling comes first and the toys do less
  let on = false, last = 0, T = 0, fast = false, y0 = 0, odd = 0;
  function wake() { if (!on) { on = true; last = performance.now(); requestAnimationFrame(tick); } }
  function tick(now) {
    const live = all.filter(t => t.seen); if (!live.length || document.hidden || Toys.stop) { on = false; return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now; T += dt; const y = scrollY; fast = Math.abs(y - y0) > 260 * dt; y0 = y; odd ^= 1;
    for (const t of live) {
      if (!t.src) continue; const r = t.el.getBoundingClientRect(), where = clamp((r.top + r.height / 2) / innerHeight - .5, -.7, .7);
      if (!t.held) { t.drag += t.v; t.v *= Math.exp(-dt * 5); t.drag *= Math.exp(-dt * .9); }
      const go = clamp(17.5 + where * 16 + t.drag + (calm ? 0 : Math.sin(T * .8 + t.ph) * 8), 0, N - 1); t.p1 = t.p; t.p += (go - t.p) * (1 - Math.exp(-dt * (t.held ? 22 : 7))); if (!fast || odd) { want(t); draw(t); }
    }
    requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  return { html, start: () => document.querySelectorAll('.toy').forEach(make), wake, stop: false, all };
})();
