// Little parties: sparkles when a step is done, a burst and a pop when a chore is ticked off,
// and confetti rain when the whole mission is won. One canvas over everything; it never takes
// a tap except while the big win is playing, when a tap skips ahead.
// All positions are in page (client) pixels.

const COLORS = ['#ffd04a', '#ff8a3d', '#ff5d73', '#7bd389', '#4fb3ff', '#b78cff', '#fff1b8'];
const GOLD = ['#ffd04a', '#ffe58a', '#fff6d0', '#ffb12a'];

export function createCelebrate(root) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.id = 'confetti';
  const glow = document.createElement('div');
  glow.id = 'glow';
  root.append(glow, canvas);
  const ctx = canvas.getContext('2d');
  let parts = [];
  let rainLeft = 0; // seconds of confetti still to fall
  let running = false;
  let last = 0;
  let skipper = null;
  let w = 0;
  let h = 0;
  let box = { left: 0, top: 0 };

  function fit() {
    const r = root.getBoundingClientRect();
    box = r;
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (Math.round(r.width * dpr) !== canvas.width || Math.round(r.height * dpr) !== canvas.height) {
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
    }
    w = r.width;
    h = r.height;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const local = (x, y) => ({ x: x - box.left, y: y - box.top });
  const many = (n) => Math.max(1, Math.round(n * (calm.matches ? 0.3 : 1)));
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  function star(r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const d = i % 2 ? r * 0.45 : r;
      ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    ctx.closePath();
    ctx.fill();
  }

  function draw(p) {
    const t = p.age / p.life;
    const fade = t > 0.7 ? 1 - (t - 0.7) / 0.3 : 1;
    ctx.save();
    if (p.clip) { ctx.beginPath(); ctx.rect(p.clip.x, p.clip.y, p.clip.w, p.clip.h); ctx.clip(); }
    ctx.globalAlpha = Math.max(0, fade);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    if (p.shape === 'star') star(p.size * (p.twinkle ? Math.sin(Math.min(1, t) * Math.PI) : 1));
    else if (p.shape === 'dot') { ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2); ctx.fill(); }
    else {
      // A paper square that flutters: it narrows as it turns over.
      ctx.scale(1, Math.abs(Math.cos(p.flip)) * 0.8 + 0.2);
      ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
    }
    ctx.restore();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    fit();
    if (rainLeft > 0) {
      rainLeft -= dt;
      const n = Math.random() < (calm.matches ? 0.15 : 1) ? (calm.matches ? 1 : 3) : 0;
      for (let i = 0; i < n; i++) {
        parts.push({
          x: Math.random() * w, y: -12, vx: (Math.random() - 0.5) * 40, vy: 70 + Math.random() * 90, g: 30, drag: 0.4,
          rot: Math.random() * 6, vr: (Math.random() - 0.5) * 6, flip: Math.random() * 6, vf: 4 + Math.random() * 6,
          size: 7 + Math.random() * 6, color: pick(COLORS), shape: Math.random() < 0.18 ? 'star' : 'paper',
          age: 0, life: 3.2, sway: Math.random() * 6,
        });
      }
    }
    ctx.clearRect(0, 0, w, h);
    parts = parts.filter((p) => {
      p.age += dt;
      if (p.age >= p.life || p.y > h + 30) return false;
      p.vy += p.g * dt;
      const k = Math.exp(-p.drag * dt);
      p.vx *= k;
      p.vy *= k;
      p.x += (p.vx + (p.sway !== undefined ? Math.sin(p.age * 3 + p.sway) * 30 : 0)) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      if (p.vf) p.flip += p.vf * dt;
      draw(p);
      return true;
    });
    if (parts.length || rainLeft > 0) requestAnimationFrame(frame);
    else running = false;
  }
  function wake() {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }

  // Bits flying out from a point. clip: a page rectangle (DOMRect) to keep them inside.
  function burst(x, y, { count = 14, power = 160, shapes = ['star', 'dot'], colors = GOLD, size = 7, life = 0.9, gravity = 260, clip = null } = {}) {
    fit();
    const at = local(x, y);
    const c = clip ? { x: clip.left - box.left, y: clip.top - box.top, w: clip.width, h: clip.height } : null;
    const n = many(count);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
      const v = power * (0.45 + Math.random() * 0.7);
      parts.push({
        x: at.x, y: at.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * 0.45, g: gravity, drag: 2.2,
        rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10, flip: Math.random() * 6, vf: 8,
        size: size * (0.7 + Math.random() * 0.7), color: pick(colors), shape: pick(shapes), age: 0, life: life * (0.8 + Math.random() * 0.4), clip: c,
      });
    }
    wake();
  }

  // Stars that blink on and off here and there inside a rectangle.
  function twinkle(rect, count = 12) {
    fit();
    const n = many(count);
    for (let i = 0; i < n; i++) {
      parts.push({
        x: rect.left - box.left + Math.random() * rect.width, y: rect.top - box.top + Math.random() * rect.height,
        vx: 0, vy: -10, g: 0, drag: 0, rot: Math.random(), vr: 1, size: 6 + Math.random() * 7, color: pick(GOLD),
        shape: 'star', twinkle: true, age: -Math.random() * 0.35, life: 0.7,
      });
    }
    wake();
  }

  // A warm glow washing over the screen for a moment.
  function flash(strong = false) {
    if (calm.matches) return;
    glow.className = '';
    void glow.offsetWidth; // start the animation over
    glow.className = strong ? 'big' : 'on';
  }

  // Words that float up from a point and fade.
  function pop(x, y, text, host = root) {
    const r = host.getBoundingClientRect();
    const p = document.createElement('div');
    p.className = 'cheer-pop';
    p.textContent = text;
    p.style.left = `${x - r.left}px`;
    p.style.top = `${y - r.top}px`;
    host.append(p);
    setTimeout(() => p.remove(), 1500);
  }

  return {
    burst, twinkle, flash, pop,
    // The mission is won: rain, a ring of stars from the middle, and a glow. onSkip: a tap or key.
    win(seconds, onSkip) {
      fit();
      rainLeft = calm.matches ? Math.min(1, seconds) : seconds;
      const cx = box.left + w / 2;
      const cy = box.top + h * 0.42;
      burst(cx, cy, { count: 40, power: 420, shapes: ['star', 'star', 'paper'], colors: COLORS, size: 11, life: 1.6, gravity: 160 });
      setTimeout(() => burst(cx, cy, { count: 26, power: 300, shapes: ['star'], colors: GOLD, size: 13, life: 1.4, gravity: 120 }), 450);
      flash(true);
      skipper?.remove();
      skipper = document.createElement('div');
      skipper.id = 'skipper';
      skipper.innerHTML = '<span>Tap to go on</span>';
      skipper.addEventListener('pointerdown', (e) => { e.preventDefault(); onSkip(); });
      root.append(skipper);
      wake();
    },
    // The win is over: stop taking taps (the confetti still falls).
    endWin() { skipper?.remove(); skipper = null; },
    // Everything gone at once, for a new mission or a menu.
    clear() {
      parts = [];
      rainLeft = 0;
      skipper?.remove();
      skipper = null;
      glow.className = '';
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    },
  };
}
