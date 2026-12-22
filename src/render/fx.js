// Little living touches in the world: dust at the heels, leaves, sparkles, splashes, embers and
// whatever drifts in the air of a place. Every bit is one point in a single draw, taken from a
// fixed pool, so a busy moment costs no more than a quiet one.
//
// None of it means anything to the rules. Noise rings and sight cones say what matters.
import * as THREE from 'three';

const POOL = 360;
const KIND = { puff: 0, star: 1, leaf: 2, drop: 3, glow: 4, bird: 5, chip: 6 };
const TAU = Math.PI * 2;

const VERTEX = `
  attribute vec4 aLook; // kind, turn, size, alpha
  attribute vec3 aTint;
  uniform float uPixels;
  varying vec4 vLook;
  varying vec3 vTint;
  void main() {
    vLook = aLook;
    vTint = aTint;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aLook.w > 0.0 ? max(1.0, aLook.z * uPixels) : 0.0;
  }`;
const FRAGMENT = `
  varying vec4 vLook;
  varying vec3 vTint;
  void main() {
    if (vLook.w <= 0.0) discard;
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float c = cos(vLook.y);
    float s = sin(vLook.y);
    vec2 q = vec2(c * p.x - s * p.y, s * p.x + c * p.y);
    float a;
    if (vLook.x < 0.5) a = 0.75 * (1.0 - smoothstep(0.35, 1.0, length(p)));
    else if (vLook.x < 1.5) { vec2 k = abs(q); a = 1.0 - smoothstep(0.42, 0.62, sqrt(k.x) * 0.62 + sqrt(k.y) * 0.62); }
    else if (vLook.x < 2.5) a = 1.0 - smoothstep(0.86, 1.0, length(q * vec2(1.0, 2.3)) + abs(q.x) * 0.2);
    else if (vLook.x < 3.5) a = 1.0 - smoothstep(0.7, 1.0, length(p));
    else if (vLook.x < 4.5) { float d = 1.0 - min(1.0, length(p)); a = d * d + smoothstep(0.72, 0.9, d); }
    else if (vLook.x < 5.5) {
      // A bird seen from above and behind: two wings that beat as "turn" runs on.
      float beat = sin(vLook.y) * 0.45;
      float wing = abs(p.y + 0.1 + beat * abs(p.x) - 0.35 * p.x * p.x);
      a = (1.0 - smoothstep(0.10, 0.18, wing + abs(p.x) * 0.06)) * step(abs(p.x), 0.92);
    } else a = 1.0 - step(0.62, max(abs(q.x), abs(q.y)));
    a *= vLook.w;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vTint, a);
    #include <colorspace_fragment>
  }`;

const GOLD = ['#ffd75a', '#fff0b0', '#ffb52e'];
const LEAVES = ['#8cb844', '#6a9434', '#b9cc5c'];
const DUST = { '.': '#e9d9b8', w: '#d9b98a', ',': '#d8b98c', h: '#cfd6a0' };
// What flies off a chore, by the word for it.
const WORK = [
  [/^(water|draw|scrub|fill|wash|pour)/i, 'drop', ['#9fe0ec', '#d9f7fb', '#6fc3d8']],
  [/^(knead|roll|stir)/i, 'puff', ['#fff6e2']],
  [/^(sweep|rake|dust)/i, 'puff', ['#e2cfa4', '#cdb588']],
  [/^(shake|pick|tie)/i, 'leaf', LEAVES],
  [/^light/i, 'glow', ['#ffb347', '#ffd98a']],
  [/^(spread|hang|lay|tuck|make)/i, 'puff', ['#fff3dc']],
];

export function createFx(scene, { dark = false, light = 'morning', theme = {}, embers = [], water = false } = {}) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const position = new Float32Array(POOL * 3);
  const look = new Float32Array(POOL * 4);
  const tint = new Float32Array(POOL * 3);
  const geometry = new THREE.BufferGeometry();
  const live = [['position', position, 3], ['aLook', look, 4], ['aTint', tint, 3]].map(([name, array, n]) => {
    const a = new THREE.BufferAttribute(array, n).setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute(name, a);
    return a;
  });
  const material = new THREE.ShaderMaterial({ uniforms: { uPixels: { value: 40 } }, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false });
  material.userData.own = true;
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = 9;
  scene.add(points);

  const bits = Array.from({ length: POOL }, () => ({ life: 0, age: 0 }));
  let next = 0;
  const color = new THREE.Color();
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const around = (k) => (Math.random() - 0.5) * 2 * k;

  function add(kind, x, y, z, o = {}) {
    const i = next;
    next = (next + 1) % POOL;
    const b = bits[i];
    Object.assign(b, { x, y, z, vx: 0, vy: 0, vz: 0, fall: 0, drag: 0, turn: Math.random() * TAU, spin: 0, size: 0.2, grow: 0, alpha: 1, life: 0.6, age: 0, sway: 0, soft: 0.15, floor: null }, o);
    look[i * 4] = KIND[kind];
    color.set(o.color || '#ffffff').toArray(tint, i * 3);
    return b;
  }

  function burst(kind, x, y, z, n, colors, { out = 1.2, up = 1.6, size = 0.16, life = 0.7, fall = 4, grow = 0, alpha = 1, drag = 1.5 } = {}) {
    const count = calm ? Math.ceil(n / 3) : n;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU + Math.random();
      const v = out * (0.5 + Math.random() * 0.7);
      add(kind, x + Math.cos(a) * 0.08, y, z + Math.sin(a) * 0.08, {
        vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: up * (0.55 + Math.random() * 0.7), fall, drag, spin: around(5), grow, alpha,
        size: size * (0.7 + Math.random() * 0.6), life: life * (0.75 + Math.random() * 0.5), color: pick(colors), floor: 0.03,
      });
    }
  }

  // ---- What the air of this place carries -------------------------------------------------
  const outdoors = theme.grass || (theme.trees && !dark);
  const air = [];
  if (!calm) {
    if (dark) air.push({ every: 0.5, make: (x, z) => add('glow', x, 0.6 + Math.random() * 1.2, z, { color: '#ffe08a', size: 0.17, life: 4.5, alpha: 0.75, vy: 0.05, sway: 0.5, soft: 0.4, blink: 5 }) });
    else air.push({ every: 0.4, make: (x, z) => add('glow', x, 0.4 + Math.random() * 1.6, z, { color: light === 'evening' ? '#ffd9a0' : '#fffbe6', size: 0.09, life: 5, alpha: 0.6, vx: 0.12, vy: 0.04, sway: 0.25, soft: 0.4 }) });
    if (theme.grass) {
      air.push({ every: 1.1, make: (x, z) => add('leaf', x, 2.4, z, { color: pick(LEAVES), size: 0.17, life: 4.4, vx: 0.4, vy: -0.52, sway: 0.7, spin: 1.8, soft: 0.2 }) });
    }
    if (outdoors && !dark) air.push({ every: 9, make: (x, z) => flock(x, z) });
  }
  const wait = air.map((a) => Math.random() * a.every);
  // A few birds crossing high over the roofs, together.
  function flock(x, z) {
    const n = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      add('bird', x - 13 - i * 0.7 + around(0.3), 4.2, z + 3 + (i % 2 ? i : -i) * 0.5, {
        color: water ? '#ffffff' : '#fff7e6', size: 0.62, life: 11, alpha: 0.95, vx: 2.5, vz: -1.1, spin: 11 + Math.random() * 2, soft: 0.05,
      });
    }
  }
  let ember = 0;

  let foot = 1;
  return {
    // One footfall. dir: the way the child faces.
    step(x, z, dir, surface, heavy = false) {
      foot = -foot;
      const px = x - Math.cos(dir) * 0.12 - Math.sin(dir) * 0.1 * foot;
      const pz = z - Math.sin(dir) * 0.12 + Math.cos(dir) * 0.1 * foot;
      if (surface === '"') { burst('leaf', px, 0.5, pz, 2, LEAVES, { out: 0.6, up: 0.9, size: 0.15, fall: 2.4 }); return; }
      for (let i = 0; i < (heavy ? 3 : 2); i++) {
        add('puff', px + around(0.06), 0.07, pz + around(0.06), {
          color: DUST[surface] || DUST['.'], alpha: dark ? 0.22 : 0.5, size: 0.17, grow: heavy ? 0.6 : 0.42, life: 0.45 + Math.random() * 0.15,
          vx: -Math.cos(dir) * 0.45 + around(0.15), vz: -Math.sin(dir) * 0.45 + around(0.15), vy: 0.25, drag: 2.5,
        });
      }
    },
    land(x, y, z) { burst('puff', x, y + 0.06, z, 7, ['#efe0c0'], { out: 1.1, up: 0.25, size: 0.2, grow: 0.5, life: 0.45, fall: 0, alpha: 0.6, drag: 3 }); },
    dash(x, z, dir) {
      for (let i = 0; i < 2; i++) add('puff', x + around(0.15), 0.25 + Math.random() * 0.6, z + around(0.15), { color: '#fff3d6', alpha: 0.5, size: 0.2, grow: 0.5, life: 0.4, vx: -Math.cos(dir), vz: -Math.sin(dir), drag: 3 });
    },
    // A stroke of work at a chore.
    work(x, y, z, verb = '') {
      const [, kind, colors] = WORK.find(([re]) => re.test(verb)) || [null, 'chip', ['#e6c48a', '#b98a52', '#fff0cf']];
      burst(kind, x, y, z, kind === 'puff' ? 3 : 6, colors, kind === 'puff' ? { out: 0.5, up: 0.5, size: 0.24, grow: 0.5, fall: 0, alpha: 0.65 } : { size: kind === 'chip' ? 0.075 : 0.12, out: 0.9, up: 1.9, fall: 6 });
    },
    lift(x, y, z) { burst('star', x, y + 0.2, z, 6, GOLD, { out: 0.8, up: 1.3, size: 0.26, fall: 1.5, life: 0.55 }); },
    rustle(x, z) { burst('leaf', x, 0.6, z, 9, LEAVES, { out: 1.1, up: 1.4, size: 0.17, fall: 3.2, life: 0.9 }); burst('puff', x, 0.2, z, 5, ['#efe0c0'], { out: 0.9, up: 0.3, size: 0.24, grow: 0.5, fall: 0, alpha: 0.5 }); },
    clack(x, z) { burst('chip', x, 0.12, z, 8, ['#a39d92', '#d8d0c0'], { out: 1.1, up: 1.5, size: 0.08, fall: 7, life: 0.5 }); burst('puff', x, 0.1, z, 4, ['#efe0c0'], { out: 0.6, up: 0.2, size: 0.22, grow: 0.5, fall: 0, alpha: 0.55 }); },
    smoke(x, y, z) { burst('puff', x, y, z, 6, ['#cfcad6', '#a8a2b2'], { out: 0.3, up: 0.8, size: 0.22, grow: 0.5, fall: -0.4, life: 1, alpha: 0.6 }); },
    // Something finished: gold rising round whoever did it.
    cheer(x, y, z, big = false) {
      const n = calm ? 6 : big ? 26 : 10;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU * 2;
        const r = 0.45 + Math.random() * 0.25;
        add('star', x + Math.cos(a) * r, y + 0.1 + (i / n) * 0.5, z + Math.sin(a) * r, {
          color: pick(GOLD), size: 0.2 + Math.random() * 0.2, life: 0.7 + (i / n) * 0.7, vy: 1.1 + Math.random(), vx: -Math.sin(a) * 0.7, vz: Math.cos(a) * 0.7, spin: around(4), drag: 0.8,
        });
      }
    },
    // focus: the middle of the view. pixels: device pixels to one tile.
    update(dt, focus, pixels) {
      material.uniforms.uPixels.value = pixels;
      air.forEach((a, i) => {
        wait[i] -= dt;
        if (wait[i] > 0) return;
        wait[i] = a.every * (0.6 + Math.random() * 0.8);
        const along = around(10);
        const across = around(6);
        a.make(focus.x + along + across, focus.z + along - across);
      });
      ember -= dt;
      if (embers.length && ember <= 0) {
        ember = 0.16;
        const e = pick(embers);
        if (e.on() && Math.hypot(e.x - focus.x, e.z - focus.z) < 14) add('glow', e.x + around(0.12), e.y, e.z + around(0.12), { color: pick(['#ffb347', '#ff8a2a']), size: 0.1, life: 1.3, vy: 0.75, sway: 0.5, alpha: 0.95 });
      }
      for (let i = 0; i < POOL; i++) {
        const b = bits[i];
        if (b.life <= 0) continue;
        b.age += dt;
        if (b.age >= b.life) { b.life = 0; look[i * 4 + 3] = 0; continue; }
        const k = Math.exp(-b.drag * dt);
        b.vx *= k;
        b.vz *= k;
        b.vy = b.vy * k - b.fall * dt;
        b.x += (b.vx + Math.sin(b.age * 2.1 + i) * b.sway) * dt;
        b.z += (b.vz + Math.cos(b.age * 1.7 + i) * b.sway) * dt;
        b.y += b.vy * dt;
        if (b.floor !== null && b.y < b.floor) { b.y = b.floor; b.vy *= -0.3; b.vx *= 0.6; b.vz *= 0.6; }
        b.turn += b.spin * dt;
        const t = b.age / b.life;
        const fade = Math.min(1, t / b.soft) * Math.min(1, (1 - t) / 0.35);
        position[i * 3] = b.x;
        position[i * 3 + 1] = b.y;
        position[i * 3 + 2] = b.z;
        look[i * 4 + 1] = b.turn;
        look[i * 4 + 2] = b.size + b.grow * t;
        look[i * 4 + 3] = b.alpha * fade * (b.blink ? 0.35 + 0.65 * Math.max(0, Math.sin(b.age * b.blink * 0.6 + i)) : 1);
      }
      for (const a of live) a.needsUpdate = true;
    },
  };
}
