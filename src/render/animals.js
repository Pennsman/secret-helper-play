// The dogs, which move, and the beasts that are carried or stand about: lamb, hen, goat and fish.
// Everything faces +x.
import { CELL, rng } from './mat.js?v=3951a31';
import { shade } from './geo.js?v=3951a31';
import { figure, tube, mix } from './rig.js?v=3951a31';

const UP = [0, 1, 0];

// ---------------------------------------------------------------------------
// Dogs. Each has its own build: ears, tail, coat and size.
const BREEDS = {
  zuzu: { ears: 'flop', tail: 'curl' },
  shadow: { ears: 'prick', tail: 'brush', muzzle: 1.12, sock: 0 },
  burr: { ears: 'flop', tail: 'brush', shaggy: true, bib: '#f1e6cc', size: 1.08 },
  minnow: { ears: 'prick', tail: 'curl', size: 0.9, legs: 0.9 },
  leo: { ears: 'long', tail: 'whip', muzzle: 1.14, size: 1.06 },
};

export function dogModel(def) {
  const key = Object.keys(BREEDS).find((k) => (def.name || '').toLowerCase().startsWith(k)) || 'zuzu';
  const breed = { size: 1, muzzle: 1, legs: 1, ...BREEDS[key] };
  const c = def.color;
  const pale = mix(c, '#fff0d4', 0.55);
  const dark = shade(c, 0.55);
  const L = breed.legs;
  const lift = (L - 1) * 0.36;
  const hipY = 0.42 + lift;
  // front left, front right, hind left, hind right
  const LEGS = [[0.2, -0.105, false], [0.2, 0.105, false], [-0.25, -0.11, true], [-0.25, 0.11, true]];
  const layout = [
    ['body', null, 0, 0, 0],
    ['head', 'body', 0.24, 0.52 + lift, 0],
    ['eyes', 'head', 0.49, 0.755 + lift, 0],
    ['tail', 'body', -0.36, 0.5 + lift, 0],
    ['tip', 'tail', -0.47, 0.6 + lift, 0],
    ...LEGS.flatMap(([x, z, hind], i) => [[`leg${i}`, 'body', x, hipY - 0.02, z], [`shin${i}`, `leg${i}`, x + (hind ? 0.07 : 0.01), 0.23 * L, z]]),
  ];
  const m = figure(0.95, layout, '#a8401e', (part) => {
    const b = part('body');
    const y = (v) => v + lift;
    // Deep chest, tucked waist, round haunches.
    tube(b, [[-0.36, y(0.45), 0], [-0.27, y(0.455), 0], [-0.1, y(0.45), 0], [0.08, y(0.43), 0], [0.2, y(0.43), 0], [0.29, y(0.46), 0]],
      [0.065, 0.13, 0.108, 0.143, 0.158, 0.095], c, { sides: 12, face: UP });
    tube(b, [[-0.2, y(0.37), 0], [0.08, y(0.325), 0], [0.24, y(0.35), 0], [0.31, y(0.44), 0]], [0.04, 0.09, 0.105, 0.06], breed.bib || pale, { sides: 10, face: UP });
    if (breed.shaggy) {
      const r = rng(23);
      // Tufts, left out of the rim so the coat does not break into rings.
      const tuft = part('body', true);
      for (let i = 0; i < 54; i++) {
        const x = -0.34 + r() * 0.62;
        const a = (r() - 0.5) * 3.6;
        tuft.ball(0.042 + r() * 0.028, i % 4 ? c : shade(c, 1.2), x, y(0.445 + Math.cos(a) * 0.115), Math.sin(a) * 0.12, { sides: 7, sx: 1.25 });
      }
    }
    for (let i = 0; i < 4; i++) {
      const [x, z, hind] = LEGS[i];
      const knee = [x + (hind ? 0.07 : 0.01), 0.23 * L, z];
      const t = part(`leg${i}`);
      if (hind) tube(t, [[x + 0.01, y(0.44), z * 0.85], [x + 0.045, y(0.33), z * 1.05], knee], [0.09, 0.075, 0.038], c, { sides: 9, face: [0, 0, 1], flat: 0.72 });
      else tube(t, [[x, y(0.43), z * 0.85], [x, y(0.31), z], knee], [0.065, 0.046, 0.034], c, { sides: 8 });
      const s = part(`shin${i}`);
      const paw = hind ? [x - 0.005, 0.038, z] : [x + 0.02, 0.038, z];
      const mid = hind ? [x - 0.035, 0.13 * L, z] : [x + 0.008, 0.13 * L, z];
      tube(s, [knee, mid, paw], [0.036, 0.027, 0.027], c, { sides: 8 });
      tube(s, [[paw[0] - 0.012, 0.032, z], [paw[0] + 0.055, 0.03, z]], [0.036, 0.033], breed.sock === 0 ? dark : pale, { sides: 8, flat: 0.72, face: UP });
    }
    // Tail.
    const t0 = part('tail');
    const bush = breed.tail === 'brush' ? 1.5 : breed.tail === 'whip' ? 0.75 : 1;
    tube(t0, [[-0.33, y(0.49), 0], [-0.47, y(0.6), 0]], [0.045, 0.04 * bush], c, { sides: 8 });
    const t1 = part('tip');
    if (breed.tail === 'curl') tube(t1, [[-0.47, y(0.6), 0], [-0.49, y(0.74), 0], [-0.39, y(0.79), 0], [-0.31, y(0.73), 0]], [0.04, 0.038, 0.03, 0.014], c, { sides: 8 });
    else tube(t1, [[-0.47, y(0.6), 0], [-0.58, y(0.64), 0], [-0.68, y(0.62), 0]], [0.04 * bush, 0.035 * bush, 0.012], c, { sides: 8 });
    part('tip', true).ball(0.026 * bush, pale, ...(breed.tail === 'curl' ? [-0.315, y(0.735), 0] : [-0.665, y(0.62), 0]), { sides: 7 });

    // Neck and head.
    const h = part('head');
    tube(h, [[0.2, y(0.47), 0], [0.3, y(0.6), 0], [0.38, y(0.7), 0]], [0.11, 0.085, 0.08], c, { sides: 11 });
    tube(h, [[0.34, y(0.71), 0], [0.42, y(0.735), 0], [0.49, y(0.72), 0]], [0.075, 0.108, 0.078], c, { sides: 12, face: UP });
    const nose = 0.49 + 0.14 * breed.muzzle;
    tube(h, [[0.46, y(0.705), 0], [0.55, y(0.685), 0], [nose, y(0.678), 0]], [0.068, 0.052, 0.038], c, { sides: 10, face: UP });
    tube(h, [[0.44, y(0.66), 0], [0.54, y(0.642), 0], [nose - 0.025, y(0.646), 0]], [0.055, 0.036, 0.022], pale, { sides: 8, face: UP, flat: 0.7 });
    for (const s of [-1, 1]) {
      const root = [0.385, y(0.795), s * 0.07];
      const wide = { sides: 8, flat: 0.42, face: [0.8, 0, s * 0.6] };
      if (breed.ears === 'prick') tube(h, [root, [0.37, y(0.865), s * 0.105], [0.355, y(0.93), s * 0.125]], [0.062, 0.052, 0.008], c, wide);
      else {
        const drop = breed.ears === 'long' ? 0.55 : 0.64;
        tube(h, [[0.39, y(0.79), s * 0.085], [0.38, y(0.74), s * 0.135], [0.39, y(drop), s * 0.135]], [0.045, 0.058, 0.022], dark, { sides: 8, flat: 0.34, face: [0, 0, 1] });
      }
    }
    const f = part('head', true);
    f.ball(0.031, '#1e0e06', nose + 0.022, y(0.695), 0, { sx: 0.85, sy: 0.8, sz: 1.1, sides: 9 });
    tube(f, [[nose - 0.005, y(0.652), -0.025], [0.55, y(0.652), -0.047], [0.5, y(0.668), -0.062]], 0.006, '#3a1c10', { sides: 4 });
    tube(f, [[nose - 0.005, y(0.652), 0.025], [0.55, y(0.652), 0.047], [0.5, y(0.668), 0.062]], 0.006, '#3a1c10', { sides: 4 });
    if (key === 'burr') tube(f, [[0.46, y(0.84), 0], [0.52, y(0.765), 0], [0.6, y(0.725), 0]], [0.022, 0.025, 0.012], '#f1e6cc', { sides: 7, flat: 0.5, face: UP });
    for (const s of [-1, 1]) {
      const e = part('eyes', true);
      e.ball(0.022, '#1a0a04', 0.497, y(0.752), s * 0.058, { sides: 8 });
      e.ball(0.006, '#fff2dc', 0.516, y(0.76), s * 0.063, { sides: 5 });
      tube(part('head', true), [[0.5, y(0.78), s * 0.03], [0.495, y(0.79), s * 0.07]], 0.008, dark, { sides: 4 });
    }
    // Collar and its brass tag.
    const collar = part('head', true);
    collar.torus(0.09, 0.015, '#b8382c', 0.295, y(0.595), 0, { ry: Math.PI / 2, rx: -0.66, order: 'YXZ', sides: 18 });
    collar.ball(0.026, '#f0c24a', 0.375, y(0.535), 0, { sides: 8 });
  });
  m.root.children.forEach((child) => { if (child.isSkinnedMesh) child.boundingSphere.radius = 1.1; });
  m.arms = [];
  m.pose = (s) => poseDog(m, s, lift);
  // A dog's bones are scaled as one.
  m.body.scale.setScalar(breed.size);
  m.size = breed.size;
  m.pose({ clock: 0 });
  return m;
}

function poseDog(m, s, lift) {
  const { named } = m;
  const clock = s.clock || 0;
  const upper = [0, 0, 0, 0];
  const lower = [0, 0, 0, 0];
  let drop = 0;
  let nod = Math.sin(clock * 0.7) * 0.07;
  let turn = Math.sin(clock * 0.43) * 0.22;
  let wag = Math.sin(clock * 6.5) * 0.42;
  let tail = 0;
  let pitch = 0;
  if (s.moving) {
    // A trot: opposite corners step together.
    [0, 1, 1, 0].forEach((half, i) => {
      const q = s.phase + half * Math.PI;
      upper[i] = Math.sin(q) * 0.55;
      lower[i] = -Math.max(0, Math.cos(q)) * 0.95;
    });
    drop = Math.abs(Math.sin(s.phase)) * 0.035;
    nod = Math.sin(s.phase * 2) * 0.05;
    turn = 0;
    wag = Math.sin(s.phase) * 0.25;
    tail = -0.15;
  }
  if (s.eat && !s.moving) { nod = -0.85 + Math.sin(clock * 9) * 0.07; turn = 0; wag = Math.sin(clock * 11) * 0.6; }
  if (s.act && !s.moving && !s.asleep) {
    if (s.act === 'sniff') { nod = -0.8 + Math.sin(clock * 8) * 0.06; turn = Math.sin(clock * 2.3) * 0.35; }
    if (s.act === 'sit' || s.act === 'itch') {
      // Down on the haunches: the body tips back, forelegs straight, hind legs folded under.
      pitch = 0.46;
      upper[0] = upper[1] = -pitch; upper[2] = upper[3] = 1.2; lower[2] = lower[3] = -2.4;
      drop = -0.11; nod = -0.38; tail = 0.9;
      if (s.act === 'itch') { upper[2] = 1.65 + Math.sin(clock * 22) * 0.3; lower[2] = -1.6; turn = 0.5; nod = -0.55; }
    }
    if (s.act === 'look') turn = Math.sin(clock * 1.7) * 0.8;
  }
  if (s.asleep) {
    // Lying down, forelegs out in front, nose low.
    upper.splice(0, 4, 1.42, 1.42, 1.25, 1.25);
    lower.splice(0, 4, 0.12, 0.12, -2.45, -2.45);
    drop = -(0.25 + lift);
    nod = -0.55 + Math.sin(clock * 1.5) * 0.03;
    turn = 0.3;
    wag = 0;
    tail = 0.85;
  }
  for (let i = 0; i < 4; i++) {
    named[`leg${i}`].rotation.z = upper[i];
    named[`shin${i}`].rotation.z = lower[i];
  }
  named.head.rotation.set(0, turn, nod);
  named.tail.rotation.set(wag * 0.6, wag * 0.4, tail);
  named.tip.rotation.x = wag * 0.7;
  named.eyes.scale.y = s.asleep || (clock % 3.7) < 0.1 ? 0.14 : 1;
  m.body.position.y = drop * m.size;
  m.body.rotation.z = pitch;
}

// ---------------------------------------------------------------------------
// A lamb: close tight wool, long ears, a dark face and legs.
export function lamb(b) {
  const wool = '#f4ecdc';
  const dun = '#5e4739';
  tube(b, [[-0.28, 0.34, 0], [-0.15, 0.36, 0], [0.04, 0.34, 0], [0.18, 0.36, 0]], [0.1, 0.165, 0.15, 0.1], wool, { sides: 12, face: UP });
  const r = rng(61);
  for (let i = 0; i < 40; i++) {
    const x = -0.28 + r() * 0.46;
    const a = (r() - 0.5) * 4.2;
    const fat = x < -0.18 || x > 0.1 ? 0.1 : 0.14;
    b.lump(0.052 + r() * 0.022, i % 5 ? wool : '#e6dac4', x, 0.35 + Math.cos(a) * fat, Math.sin(a) * fat, { detail: 1, cell: CELL.cloth, rx: r() * 3 });
  }
  for (const [x, z, bend] of [[0.12, -0.085, 0.015], [0.14, 0.085, 0.015], [-0.2, -0.09, -0.04], [-0.17, 0.09, -0.04]]) {
    tube(b, [[x, 0.27, z], [x + bend, 0.14, z], [x + 0.005, 0.035, z]], [0.043, 0.027, 0.022], dun, { sides: 7 });
    b.stand(0.06, 0.035, 0.05, '#241812', x + 0.015, 0, z, { bevel: 0.012 });
  }
  tube(b, [[0.15, 0.39, 0], [0.24, 0.49, 0]], [0.095, 0.072], wool, { sides: 10 });
  // The head: broad at the brow, narrowing to a soft nose.
  tube(b, [[0.24, 0.555, 0], [0.31, 0.545, 0], [0.39, 0.49, 0], [0.44, 0.455, 0]], [0.06, 0.092, 0.06, 0.042], dun, { sides: 11, face: UP });
  b.ball(0.036, '#d4a994', 0.468, 0.452, 0, { sy: 0.75, sz: 1.15, sides: 8 });
  for (const s of [-1, 1]) {
    tube(b, [[0.27, 0.57, s * 0.07], [0.25, 0.55, s * 0.15], [0.26, 0.5, s * 0.215]], [0.028, 0.038, 0.008], dun, { sides: 7, flat: 0.4, face: [1, 0.3, 0] });
    b.ball(0.017, '#130a05', 0.378, 0.547, s * 0.058, { sides: 6 });
    b.ball(0.005, '#fff6e4', 0.391, 0.554, s * 0.064, { sides: 5 });
  }
  for (const [x, z, k] of [[0.25, 0, 0.062], [0.23, -0.05, 0.047], [0.23, 0.05, 0.047]]) b.lump(k, wool, x, 0.625, z, { detail: 1, cell: CELL.cloth });
  tube(b, [[-0.32, 0.38, 0], [-0.4, 0.29, 0]], [0.055, 0.035], wool, { sides: 8 });
  b.torus(0.083, 0.018, '#c83c34', 0.205, 0.45, 0, { ry: Math.PI / 2, rx: -0.75, order: 'YXZ', sides: 14 });
}

// A hen: round breast, folded wings, a fan of dark tail feathers.
export function hen(b) {
  const brown = '#b45a28';
  const gold = '#dc8c40';
  tube(b, [[-0.21, 0.35, 0], [-0.12, 0.29, 0], [0, 0.265, 0], [0.1, 0.285, 0], [0.16, 0.33, 0]], [0.05, 0.13, 0.165, 0.14, 0.075], brown, { sides: 13, face: UP });
  tube(b, [[0.07, 0.25, 0], [0.15, 0.36, 0], [0.205, 0.47, 0], [0.225, 0.52, 0]], [0.11, 0.082, 0.056, 0.05], gold, { sides: 11 });
  b.ball(0.068, gold, 0.235, 0.525, 0, { sx: 1.05, sides: 11 });
  for (const s of [-1, 1]) {
    for (const [dy, len, c] of [[0.035, 0.23, '#8c3c1c'], [-0.01, 0.25, '#74301a'], [-0.052, 0.2, '#5e2818']]) {
      tube(b, [[0.07, 0.31 + dy * 0.6, s * 0.14], [-0.04, 0.3 + dy, s * 0.17], [-0.04 - len * 0.7, 0.315 + dy * 1.3, s * 0.105]], [0.035, 0.045, 0.008], c, { sides: 7, flat: 0.35, face: [0, 0, 1] });
    }
    tube(b, [[0, 0.15, s * 0.06], [0.015, 0.025, s * 0.068]], [0.018, 0.012], '#e8a428', { sides: 6 });
    for (const [dx, dz] of [[0.075, 0], [0.05, 0.045], [0.05, -0.045], [-0.04, 0]]) tube(b, [[0.015, 0.014, s * 0.068], [0.015 + dx, 0.01, s * 0.068 + dz]], [0.012, 0.007], '#e8a428', { sides: 5 });
    b.ball(0.019, '#f6c23c', 0.272, 0.545, s * 0.052, { sides: 7 });
    b.ball(0.011, '#120804', 0.284, 0.547, s * 0.058, { sides: 5 });
  }
  for (const [a, z, c, len] of [[0.55, 0, '#2c3f34', 0.2], [0.85, 0.035, '#4a2418', 0.22], [0.85, -0.035, '#4a2418', 0.22], [1.15, 0, '#233430', 0.19], [0.32, 0.055, '#74301a', 0.15], [0.32, -0.055, '#74301a', 0.15]]) {
    tube(b, [[-0.17, 0.34, z * 0.5], [-0.17 - Math.cos(a) * len * 0.6, 0.34 + Math.sin(a) * len * 0.75, z], [-0.17 - Math.cos(a) * len * 1.05, 0.34 + Math.sin(a) * len, z * 1.3]],
      [0.035, 0.036, 0.006], c, { sides: 7, flat: 0.32, face: [0, 0, 1] });
  }
  tube(b, [[0.29, 0.525, 0], [0.368, 0.5, 0]], [0.027, 0.003], '#f4b828', { sides: 7 });
  for (const [x, y, k] of [[0.275, 0.598, 0.028], [0.236, 0.614, 0.034], [0.196, 0.598, 0.027]]) b.ball(k, '#d82c24', x, y, 0, { sy: 1.15, sz: 0.5, sides: 8 });
  for (const s of [-1, 1]) b.ball(0.022, '#d82c24', 0.292, 0.468, s * 0.018, { sy: 1.5, sz: 0.55, sides: 7 });
}

// A goat standing about: long face, swept horns, beard and a patched coat.
export function goat(b) {
  const coat = '#e9dcc2';
  const patch = '#9a6c44';
  const hoof = '#3c2a1e';
  tube(b, [[-0.33, 0.47, 0], [-0.24, 0.47, 0], [-0.04, 0.44, 0], [0.14, 0.45, 0], [0.25, 0.48, 0]], [0.07, 0.145, 0.165, 0.15, 0.085], coat, { sides: 13, face: UP, flat: 1.05 });
  tube(b, [[-0.27, 0.54, 0.015], [-0.12, 0.555, 0.02], [0.03, 0.54, 0.01]], [0.05, 0.095, 0.04], patch, { sides: 10, face: UP, flat: 0.7 });
  for (const [x, z, hind] of [[0.16, -0.095, false], [0.18, 0.095, false], [-0.24, -0.1, true], [-0.22, 0.1, true]]) {
    const knee = [x + (hind ? -0.05 : 0.012), 0.2, z];
    tube(b, [[x, 0.42, z * 0.85], [x + (hind ? 0.025 : 0), 0.31, z], knee], hind ? [0.085, 0.055, 0.03] : [0.058, 0.038, 0.027], coat, { sides: 8 });
    tube(b, [knee, [x + (hind ? -0.025 : 0.015), 0.045, z]], [0.028, 0.023], hind ? coat : '#d6c4a2', { sides: 7 });
    b.stand(0.065, 0.045, 0.05, hoof, x + (hind ? -0.015 : 0.028), 0, z, { bevel: 0.012 });
  }
  tube(b, [[0.19, 0.5, 0], [0.31, 0.64, 0], [0.37, 0.72, 0]], [0.1, 0.065, 0.06], coat, { sides: 10 });
  tube(b, [[0.33, 0.755, 0], [0.42, 0.755, 0], [0.52, 0.69, 0], [0.575, 0.65, 0]], [0.055, 0.083, 0.052, 0.036], coat, { sides: 11, face: UP });
  tube(b, [[0.39, 0.82, 0], [0.5, 0.745, 0], [0.585, 0.675, 0]], [0.026, 0.022, 0.014], patch, { sides: 8, flat: 0.6, face: UP });
  b.ball(0.03, '#8c6454', 0.598, 0.648, 0, { sy: 0.75, sz: 1.2, sides: 8 });
  for (const s of [-1, 1]) {
    b.ball(0.019, '#e0b84a', 0.475, 0.766, s * 0.06, { sides: 7 });
    b.ball(0.011, '#1a0c04', 0.49, 0.766, s * 0.067, { sx: 0.7, sides: 5 });
    tube(b, [[0.39, 0.82, s * 0.035], [0.35, 0.94, s * 0.07], [0.26, 0.98, s * 0.105], [0.19, 0.94, s * 0.13]], [0.028, 0.023, 0.015, 0.004], '#8d6c48', { sides: 7 });
    tube(b, [[0.37, 0.77, s * 0.07], [0.34, 0.73, s * 0.15], [0.35, 0.665, s * 0.2]], [0.03, 0.04, 0.008], patch, { sides: 8, flat: 0.35, face: [1, 0.4, 0] });
  }
  tube(b, [[0.5, 0.65, 0], [0.49, 0.57, 0], [0.465, 0.52, 0]], [0.028, 0.02, 0.003], '#cbb48c', { sides: 7 });
  tube(b, [[-0.31, 0.5, 0], [-0.4, 0.58, 0], [-0.43, 0.64, 0]], [0.045, 0.03, 0.006], coat, { sides: 8 });
}

// One fish lying on its side, `turn` radians round from +x.
export function fish(b, x, y, z, turn, s = 1) {
  b.push(x, y, z, turn, s);
  const silver = '#9dbccb';
  const back = '#4f7690';
  tube(b, [[-0.17, 0, 0], [-0.09, 0, 0], [0.02, 0, 0], [0.11, 0, 0], [0.19, 0, 0.004]], [0.016, 0.05, 0.075, 0.058, 0.014], silver, { sides: 11, flat: 0.55, face: UP });
  tube(b, [[-0.14, 0.018, -0.012], [-0.03, 0.034, -0.032], [0.08, 0.028, -0.025], [0.17, 0.008, -0.004]], [0.012, 0.028, 0.024, 0.006], back, { sides: 8, flat: 0.55, face: UP });
  for (const w of [-1, 1]) tube(b, [[-0.16, 0, 0], [-0.215, 0, w * 0.035], [-0.27, 0, w * 0.072]], [0.017, 0.028, 0.004], back, { sides: 7, flat: 0.25, face: UP });
  tube(b, [[0.03, 0.005, -0.062], [-0.02, 0.003, -0.105], [-0.06, 0, -0.098]], [0.02, 0.014, 0.003], back, { sides: 6, flat: 0.3, face: UP });
  tube(b, [[0.095, 0.034, -0.035], [0.075, 0.042, 0], [0.095, 0.03, 0.038]], 0.005, '#5e8498', { sides: 4 });
  b.ball(0.019, '#f6e7c0', 0.13, 0.03, 0.006, { sy: 0.5, sides: 8 });
  b.ball(0.01, '#0e1c28', 0.133, 0.041, 0.006, { sy: 0.6, sides: 6 });
  b.pop();
}
