// The five children and the grown-ups. Everyone faces +x.
//
// Proportions are those of a storybook: a child is a little under three heads tall and a grown-up
// under four, so faces read on a phone. The children match their painted portraits (assets/art).
import { rng } from './mat.js?v=5e51009';
import { shade } from './geo.js?v=5e51009';
import { figure, loft, sheet, tube, slice, ringAt, mix } from './rig.js?v=5e51009';

const GOLD = '#e2ad42';
const LEATHER = '#7a4524';
const LINEN = '#efe2c2';
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// A value given at a few places and straight between them: [[at, value], ...], rising.
const curve = (stops) => (x) => {
  if (x <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    const [b, v] = stops[i];
    const [a, u] = stops[i - 1];
    if (x <= b) return u + ((v - u) * (x - a)) / (b - a);
  }
  return stops[stops.length - 1][1];
};

// ---------------------------------------------------------------------------
// The head, as ovals from chin to crown in units of its own size: [y, rx, rz, x].
// Round cheeks and a soft chin.
const SKULL = [
  [-0.97, 0.04, 0.04, 0.2], [-0.92, 0.3, 0.29, 0.2], [-0.8, 0.52, 0.52, 0.16], [-0.6, 0.72, 0.73, 0.09], [-0.36, 0.84, 0.86, 0.04],
  [-0.08, 0.9, 0.91, 0.01], [0.24, 0.91, 0.9, 0], [0.56, 0.82, 0.82, -0.02], [0.82, 0.59, 0.6, -0.04], [0.95, 0.33, 0.34, -0.05], [1, 0.03, 0.03, -0.05],
];

// Shapes round the head: scaled and moved to sit on this figure's neck.
function headKit(d) {
  const { R, headX, headY, part, skull = SKULL } = d;
  const place = (rings) => rings.map(([y, rx, rz, x = 0, z = 0]) => [headY + y * R, rx * R, rz * R, headX + x * R, z * R]);
  const at = (x, y, z) => [headX + x * R, headY + y * R, z * R];
  // How far forward the face lies at height y and distance z from the middle.
  const front = (y, z = 0) => {
    const [, rx, rz, x] = ringAt(skull, y);
    return x + rx * Math.sqrt(Math.max(0, 1 - (z / rz) ** 2));
  };
  const on = (y, z, out = 0) => at(front(y, z) + out, y, z);
  return { R, skull, place, at, on, front, solid: () => part('head'), fine: () => part('head', true), eyes: () => part('eyes', true) };
}

function face(d, look) {
  const k = headKit(d);
  const { R } = k;
  const { skin, brow = '#3a2012', age = 'child', gender = 'f' } = look;
  const head = k.solid();
  const child = age === 'child';
  loft(head, k.place(k.skull), skin, { sides: 22 });
  for (const s of [-1, 1]) head.ball(R * 0.19, skin, ...k.at(-0.02, -0.12, s * 0.92), { sx: 0.62, sy: 1.12, sz: 0.55, sides: 9 });

  // Large bright eyes: seen from high up and far off they carry the whole face.
  const e = k.eyes();
  const lid = shade(skin, 0.36);
  const wide = child ? 0.19 : 0.155;
  for (const s of [-1, 1]) {
    const z = s * 0.35;
    const turn = { ry: -s * 0.36 };
    e.ball(R, '#fffaf0', ...k.on(-0.05, z, -0.05), { sx: 0.075, sy: wide * 1.08, sz: wide, sides: 14, ...turn });
    e.ball(R, '#24120a', ...k.on(-0.055, z - s * 0.01, -0.012), { sx: 0.068, sy: wide * 0.8, sz: wide * 0.68, sides: 14, ...turn });
    e.ball(R * 0.04, '#ffffff', ...k.on(0.015, z + 0.045, 0.045), { sides: 7 });
    // The upper lid, an arch from corner to corner; girls have a lash at the end of it.
    const arch = [-1, -0.5, 0, 0.5, 1].map((u) => k.on(-0.02 + 0.155 * (1 - u * u), z + u * wide * 1.06, 0.018));
    tube(e, arch, [R * 0.014, R * 0.024, R * 0.028, R * 0.024, R * 0.014], lid, { sides: 5 });
    if (gender === 'f') tube(e, [k.on(0.03, z + s * wide * 0.95, 0.01), k.on(0.09, z + s * wide * 1.35, 0.015)], [R * 0.022, R * 0.008], lid, { sides: 4 });
  }
  const f = k.fine();
  // Brows arch high and rise toward the middle, or the high camera makes everybody frown.
  for (const s of [-1, 1]) {
    const lift = age === 'elder' ? 0.33 : 0.35;
    const thick = gender === 'm' ? 0.042 : 0.03;
    tube(f, [k.on(lift, s * 0.17, 0.012), k.on(lift + 0.035, s * 0.3, 0.018), k.on(lift + 0.015, s * 0.43, 0.014), k.on(lift - 0.06, s * 0.56, 0.004)],
      [R * thick * 0.75, R * thick, R * thick * 0.9, R * thick * 0.4], brow, { sides: 5 });
  }
  // Warm cheeks and a button nose.
  const blush = mix(skin, '#e0563a', child ? 0.34 : 0.18);
  for (const s of [-1, 1]) f.ball(R, blush, ...k.on(-0.33, s * 0.5, -0.03), { sx: 0.036, sy: 0.13, sz: 0.2, ry: -s * 0.62, sides: 18 });
  const nose = look.nose || 1;
  f.ball(R * 0.1 * nose, mix(skin, '#d8603c', 0.24 * nose), ...k.on(-0.23, 0, 0.02), { sx: 0.9, sy: 0.85, sides: 10 });
  if (!child) tube(f, [k.on(0.02, 0, -0.03), k.on(-0.2, 0, 0.03)], [R * 0.025, R * 0.06], mix(skin, '#d8603c', 0.1), { sides: 6 });
  const lip = mix(shade(skin, 0.5), '#a03028', gender === 'f' ? 0.5 : 0.25);
  const smile = child ? 0.1 : 0.055;
  const broad = child ? 0.27 : 0.22;
  tube(f, [-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((u) => k.on(-0.535 + smile * u * u, u * broad, 0.004)),
    [0.012, 0.022, 0.028, 0.03, 0.028, 0.022, 0.012].map((r) => r * R), lip, { sides: 5 });
  if (age === 'elder') {
    for (const s of [-1, 1]) tube(f, [k.on(-0.27, s * 0.2, -0.005), k.on(-0.46, s * 0.33, -0.005)], R * 0.014, shade(skin, 0.74), { sides: 4 });
  }
}

// Hair lying close over the head, open round the face. `line` is how high the forehead shows.
function hair(d, color, { low = -0.35, line = 0.62, grow = 1.08, sides = 18, open = 1.45 } = {}) {
  const k = headKit(d);
  const rings = k.place([
    [low, 0.8 * grow, 0.8 * grow, -0.12], [-0.12, 0.88 * grow, 0.87 * grow, -0.03], [0.22, 0.9 * grow, 0.88 * grow, 0],
    [0.45, 0.87 * grow, 0.85 * grow, 0], [line, 0.8 * grow, 0.78 * grow, -0.01], [0.84, 0.6 * grow, 0.6 * grow, -0.03],
    [grow + 0.01, 0.03, 0.03, -0.05],
  ]);
  const y = (v) => d.headY + v * d.R;
  const gap = curve([[y(low), open * 1.15], [y(0.2), open * 0.8], [y(line - 0.12), open * 0.68], [y(line + 0.12), 0], [y(2), 0]]);
  loft(k.solid(), rings, color, { sides, gap, lining: 0.7 });
}

// Cloth over the head, falling behind and beside the face, with a band along its front edge.
function veil(d, color, band, { drop = -2.1, spread = 1, high = 0.8 } = {}) {
  const k = headKit(d);
  const low = drop;
  const shape = [
    [low, 0.86 * spread, 1.36 * spread, -0.42], [low * 0.62, 0.86, 1.16 * spread, -0.3], [-0.55, 1.0, 1.07, -0.14],
    [0.05, 1.07, 1.07, -0.07], [0.45, 1.04, 1.03, -0.07], [high, 0.9, 0.9, -0.08], [1.02, 0.68, 0.7, -0.1], [1.19, 0.03, 0.03, -0.14],
  ];
  const rings = k.place(shape);
  const y = (v) => d.headY + v * d.R;
  const gap = curve([[y(low), 1.9], [y(low * 0.62), 1.38], [y(-0.55), 1.04], [y(0.05), 0.98], [y(0.45), 0.9], [y(high), 0.66], [y(1.02), 0], [y(2), 0]]);
  loft(k.solid(), rings, color, { sides: 22, gap, lining: 0.62, folds: { n: 9, depth: 0.05, shade: 0.1 } });
  // Follow the rim of the opening: up one side, over the brow and down the other.
  const rim = (s) => rings.slice(0, -1).map(([ry, rx, rz, x]) => {
    const a = gap(ry);
    return [x + Math.cos(a) * rx * 1.01, ry, s * Math.sin(a) * rz * 1.01];
  });
  const over = rim(1);
  const edge = [...over, ...rim(-1).reverse().slice(1)];
  tube(k.fine(), edge, d.R * 0.065, band, { sides: 6 });
}

function beard(d, color, { long = 1.3, mustache = true } = {}) {
  const k = headKit(d);
  const rings = k.place([
    [-long, 0.12, 0.14, 0.5], [-long + 0.18, 0.42, 0.42, 0.36], [-0.86, 0.66, 0.64, 0.2], [-0.66, 0.74, 0.76, 0.15], [-0.52, 0.8, 0.83, 0.09],
  ]);
  const half = curve([[d.headY - long * d.R, 0.9], [d.headY - 0.86 * d.R, 1.35], [d.headY - 0.52 * d.R, 1.5]]);
  loft(k.solid(), rings, color, { sides: 14, span: half, folds: { n: 13, depth: 0.05, shade: 0.14 } });
  const f = k.fine();
  for (const s of [-1, 1]) {
    // Whiskers running up to the ears.
    tube(f, [k.on(-0.6, s * 0.7, -0.03), k.on(-0.34, s * 0.77, 0), k.on(0.06, s * 0.8, -0.03)], [d.R * 0.12, d.R * 0.1, d.R * 0.05], color, { sides: 5, flat: 0.5 });
    if (mustache) tube(f, [k.on(-0.39, s * 0.02, 0.05), k.on(-0.43, s * 0.19, 0.045), k.on(-0.55, s * 0.31, 0.02)], [d.R * 0.05, d.R * 0.045, d.R * 0.015], color, { sides: 5 });
  }
}

// Small round curls scattered over the head: [count, lowest, size].
function curls(d, colors, { count = 60, low = -0.4, size = 0.2, out = 1.05, seed = 41, clear = 1.05 } = {}) {
  const k = headKit(d);
  const b = k.solid();
  const random = rng(seed);
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / count) * (1 - low) + (random() - 0.5) * 0.12;
    // Angle from the front; the face is left clear below the hairline.
    const edge = y > 0.72 ? 0 : clear;
    const a = edge + random() * (TAU - edge * 2);
    const flat = Math.sqrt(Math.max(0.08, 1 - Math.min(1, y * y) * 0.86)) * out * (y < -0.2 ? 1.02 + random() * 0.14 : 1);
    b.ball(d.R * size * (0.8 + random() * 0.45), colors[i % colors.length], ...k.at(Math.cos(a) * flat * 0.9 - 0.05, y * 1.02, Math.sin(a) * flat * 0.88),
      { sides: 11 });
  }
}

// A springy ringlet hanging from a point, `long` in head sizes.
function ringlet(d, from, long, color, { r = 0.06, coil = 0.075, turns = 2.4, turn = 0 } = {}) {
  const path = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const a = turn + t * turns * TAU;
    path.push([from[0] + Math.cos(a) * coil * d.R * (0.4 + t), from[1] - t * long * d.R, from[2] + Math.sin(a) * coil * d.R * (0.4 + t)]);
  }
  tube(d.part('head'), path, path.map((_, i) => d.R * r * (1 - (i / 12) * 0.5)), color, { sides: 5 });
}

// A braid of overlapping beads from beside the face down to the chest.
function braid(d, path, color, tie) {
  const b = d.part('head');
  const dark = shade(color, 0.72);
  const steps = 7;
  const along = (t) => {
    const n = path.length - 1;
    const i = Math.min(n - 1, Math.floor(t * n));
    const f = t * n - i;
    return path[i].map((v, c) => v + (path[i + 1][c] - v) * f);
  };
  for (let i = 0; i < steps; i++) {
    const [x, y, z] = along(i / steps);
    b.ball(d.R * (0.17 - i * 0.011), i % 2 ? color : dark, x + (i % 2 ? 0.1 : -0.1) * d.R * 0.2, y, z + (i % 2 ? 0.16 : -0.16) * d.R * 0.2,
      { sy: 1.3, rx: i % 2 ? 0.5 : -0.5, sides: 8 });
  }
  const f = d.part('head', true);
  const end = along(1);
  f.ball(d.R * 0.1, tie, ...end, { sides: 7 });
  tube(f, [end, [end[0] + d.R * 0.02, end[1] - d.R * 0.28, end[2]]], [d.R * 0.07, d.R * 0.02], color, { sides: 5 });
}

// ---------------------------------------------------------------------------
// Body shape: widths are fractions of height, [depth, width].
function skeleton(look) {
  const H = look.height;
  const R = H * look.head;
  const headY = H - R * 1.04;
  const neck = headY - R * 0.86;
  const hip = H * look.hip;
  const knee = hip * 0.53;
  const shoulder = neck - H * 0.05;
  const upper = H * 0.17 * (look.arms || 1);
  const fore = H * 0.155 * (look.arms || 1);
  // A rounder face carries more cheek below the eyes.
  const skull = look.jowl ? SKULL.map(([y, rx, rz, x]) => [y, rx * (y < 0 && y > -0.95 ? look.jowl : 1), rz * (y < 0 && y > -0.95 ? look.jowl : 1), x]) : SKULL;
  return { H, R, headY, neck, hip, knee, shoulder, upper, fore, sw: H * look.shoulder, legW: H * (look.legs || 0.05), skull, headX: look.stoop ? H * 0.015 : 0, skin: look.skin };
}

// The garment over chest and belly, from the hips to the collar.
function torso(d, color, { girth = 1, belly = 0 } = {}) {
  const { H, hip, neck, sw } = d;
  const mid = hip + (neck - hip) * 0.34;
  const chest = hip + (neck - hip) * 0.68;
  const rings = [
    [hip - H * 0.025, H * 0.07 * girth, H * 0.088 * girth, 0],
    [hip + H * 0.04, H * (0.072 + belly) * girth, H * (0.09 + belly * 0.7) * girth, H * belly * 0.35],
    [mid, H * (0.064 + belly) * girth, H * (0.082 + belly * 0.8) * girth, H * belly * 0.45],
    [chest, H * 0.078 * girth, sw * 0.98, H * 0.006],
    [neck - H * 0.045, H * 0.068 * girth, sw * 1.08, 0],
    [neck - H * 0.008, H * 0.05, sw * 0.7, 0],
    [neck + H * 0.012, H * 0.028, H * 0.035, 0],
  ];
  loft(d.part('torso'), rings, color, { sides: 18 });
  tube(d.part('torso'), [[0, neck - H * 0.02, 0], [d.headX * 0.7, neck + d.R * 0.3, 0]], d.R * 0.3, d.skin, { sides: 9, ends: 0 });
  return rings;
}

// A point on a profile at height y and angle a (0 is the front), standing `grow` proud of it.
const onRings = (rings, y, a, grow = 1.05) => {
  const [, rx, rz, x] = ringAt(rings, y);
  return [x + Math.cos(a) * rx * grow, y, Math.sin(a) * rz * grow];
};

// Cloth below the waist. It hangs from the hips and swings with the legs.
function skirt(d, color, { low, width, depth, folds = 9, waist = 1, hem = null, open = null, top = null, back = 0 } = {}) {
  const { H, hip } = d;
  d.hem = Math.min(d.hem ?? hip, low);
  const y1 = top ?? hip + H * 0.055;
  const rings = [0, 0.18, 0.42, 0.68, 0.88, 1].map((t) => {
    const y = y1 + (low - y1) * t;
    const flare = Math.min(1, t * 1.7);
    return [y, H * (0.075 * waist + (depth - 0.075 * waist) * flare * (0.55 + t * 0.45)), H * (0.092 * waist + (width - 0.092 * waist) * (0.35 * flare + 0.65 * t)), -back * H * t * t];
  }).reverse();
  const swing = (x, y, z) => {
    if (y > hip) return ['torso', clamp((y - hip) / (H * 0.05), 0, 1)];
    const down = clamp((hip - y) / (hip - low), 0, 1);
    const side = clamp(Math.abs(z) / (d.legW * 1.1), 0, 1);
    return [z < 0 ? 'legL' : 'legR', Math.pow(down, 0.6) * (0.35 + 0.5 * side)];
  };
  const wave = { n: folds, depth: 0.075, shade: 0.15 };
  const b = d.part('skirt');
  const from = b.count;
  loft(b, rings, color, { sides: Math.max(22, folds * 4), folds: wave, gap: open ? () => open : null, lining: 0.6 });
  d.soft(b, from, swing);
  const f = d.part('skirt', true);
  const start = f.count;
  if (hem) {
    const h = (y1 - low) * 0.11;
    loft(f, slice(rings, low + h * 0.12, low + h, 1.06), hem, {
      sides: Math.max(22, folds * 4), folds: { ...wave, depth: wave.depth * 0.95 }, gap: open ? () => open : null,
    });
  }
  d.soft(f, start, swing);
  return { rings, swing };
}

// A band round the waist, with an optional buckle or knot.
function belt(d, rings, color, { at = 0.17, tall = 0.04, buckle = GOLD, grow = 1.1, tails = null } = {}) {
  const { H, hip, neck } = d;
  const y = hip + (neck - hip) * at;
  const f = d.part('torso', true);
  loft(f, slice(rings, y - (H * tall) / 2, y + (H * tall) / 2, grow), color, { sides: 18 });
  const front = onRings(rings, y, 0, grow + 0.03);
  if (buckle) f.block(H * 0.016, H * tall * 0.86, H * 0.038, buckle, ...front, { bevel: 0.006 });
  if (tails) {
    const knot = onRings(rings, y, tails.at || 0.5, grow + 0.06);
    f.ball(H * 0.028, color, ...knot, { sides: 8 });
    for (const [dz, len] of [[-0.012, 0.13], [0.026, 0.1]]) {
      tube(f, [knot, [knot[0] + H * 0.018, knot[1] - H * len * 0.55, knot[2] + H * dz], [knot[0] + H * 0.012, knot[1] - H * len, knot[2] + H * dz * 1.5]],
        [H * 0.018, H * 0.02, H * 0.016], color, { sides: 5, flat: 0.45 });
    }
  }
}

// A strap or sash lying across the body from one shoulder to the other hip, front and back.
function sash(d, rings, color, { side = 1, wide = 0.022, from = 0.86, to = 0.2, front = true, back = true, grow = 1.09, thin = 0.4 } = {}) {
  const { H, hip, neck } = d;
  const f = d.part('torso', true);
  for (const half of [front && 0, back && Math.PI]) {
    if (half === false) continue;
    const points = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      const y = hip + (neck - hip) * (from + (to - from) * t);
      const across = side * (0.95 - 1.9 * t);
      points.push(onRings(rings, y, half === 0 ? across : Math.PI - across, grow));
    }
    tube(f, points, H * wide, color, { sides: 6, flat: thin, face: [1, 0, 0] });
  }
}

// A mantle wrapped round the body, high on one shoulder and low on the other hip, in soft folds.
function drape(d, rings, color, { side = 1, high = 0.84, low = 0.3, deep = 0.3, trim = null, grow = 1.08 } = {}) {
  const { hip, neck } = d;
  const y = (t) => hip + (neck - hip) * Math.min(0.97, t);
  const band = (from, to, out) => Array.from({ length: 5 }, (_, i) => Array.from({ length: 29 }, (_, j) => {
    const a = (j / 28) * TAU;
    // How far round toward the high shoulder.
    const up = 0.5 + 0.5 * Math.sin(a) * side;
    const mid = low + (high - low) * up;
    const wide = deep * (1.15 - 0.6 * up);
    const k = from + (to - from) * (i / 4);
    const fold = i % 2 ? 0.035 : 0;
    return onRings(rings, y(mid + (k - 0.5) * wide), a, out + fold + Math.sin((k) * Math.PI) * 0.03);
  }));
  const f = d.part('torso', true);
  sheet(f, band(0, 1, grow), color, (i) => (i % 2 ? 1.08 : 0.86));
  if (trim) sheet(f, band(0.08, 0.2, grow + 0.052), trim);
}

// Shoulders, elbows and hands.
function arms(d, { sleeve, cuff = null, length = 'short', puff = 1, bare = d.skin, bands = null }) {
  const { H, shoulder, upper, fore, sw } = d;
  for (const [s, up, low] of [[-1, 'armL', 'foreL'], [1, 'armR', 'foreR']]) {
    const z = s * (sw + H * 0.012);
    const elbow = shoulder - upper;
    const wrist = elbow - fore;
    const a = d.part(up);
    tube(a, [[0, shoulder - H * 0.005, z - s * H * 0.012], [0, shoulder - upper * 0.35, z + s * H * 0.006], [0, elbow, z + s * H * 0.006]],
      [H * 0.038 * puff, H * 0.037 * puff, H * 0.029 * puff], sleeve, { sides: 9 });
    const f = d.part(low);
    const fz = z + s * H * 0.006;
    if (length === 'long') {
      tube(f, [[0, elbow, fz], [0, elbow - fore * 0.55, fz], [0, wrist + fore * 0.1, fz]], [H * 0.03 * puff, H * 0.032 * puff, H * 0.038 * puff], sleeve, { sides: 9, ends: 0.35 });
    } else {
      f.ball(H * 0.026, bare, 0, elbow, fz, { sides: 8 });
    }
    tube(f, [[0, elbow, fz], [0, elbow - fore * 0.35, fz], [0, wrist, fz]], [H * 0.024, H * 0.025, H * 0.0165], bare, { sides: 8 });
    // A hand: a flat palm and a thumb forward of it.
    f.ball(H * 0.03, bare, H * 0.004, wrist - H * 0.026, fz, { sx: 1.0, sy: 1.35, sz: 0.62, sides: 9 });
    tube(f, [[H * 0.012, wrist - H * 0.008, fz - s * H * 0.006], [H * 0.032, wrist - H * 0.033, fz - s * H * 0.008]], [H * 0.011, H * 0.009], bare, { sides: 5 });
    const detail = d.part(up, true);
    if (cuff && length === 'short') tube(detail, [[0, elbow + H * 0.026, fz], [0, elbow + H * 0.004, fz]], H * 0.034 * puff, cuff, { sides: 9, ends: 0.15 });
    if (cuff && length === 'long') tube(d.part(low, true), [[0, wrist + fore * 0.2, fz], [0, wrist + fore * 0.09, fz]], H * 0.042 * puff, cuff, { sides: 9, ends: 0.15 });
    if (bands) tube(d.part(low, true), [[0, wrist + H * 0.03, fz], [0, wrist + H * 0.006, fz]], H * 0.022, bands, { sides: 8, ends: 0.2 });
  }
}

// Legs with knees, feet in sandals.
function legs(d, { trousers = null, sandal = '#6d4122', wraps = false } = {}) {
  const { H, hip, knee, legW, skin } = d;
  const ankle = H * 0.045;
  for (const [s, up, low] of [[-1, 'legL', 'shinL'], [1, 'legR', 'shinR']]) {
    const z = s * legW;
    const foot = low.replace('shin', 'foot');
    const t = d.part(up);
    if (trousers) {
      tube(t, [[0, hip, z], [0, (hip + knee) / 2, z + s * H * 0.012], [0, knee, z + s * H * 0.006]], [H * 0.06, H * 0.062, H * 0.048], trousers, { sides: 10 });
      const sh = d.part(low);
      tube(sh, [[0, knee, z + s * H * 0.006], [-H * 0.004, knee * 0.55, z + s * H * 0.004], [0, ankle + H * 0.045, z]], [H * 0.048, H * 0.048, H * 0.024], trousers, { sides: 10 });
    } else {
      tube(t, [[0, hip, z], [0, knee, z]], [H * 0.043, H * 0.028], skin, { sides: 9 });
    }
    const sh = d.part(low);
    tube(sh, [[0, knee, z], [-H * 0.008, knee * 0.66, z], [0, ankle, z]], [H * 0.027, H * 0.031, H * 0.0165], skin, { sides: 9 });
    // Foot and sole.
    d.part(foot);
    tube(sh, [[-H * 0.012, ankle * 0.64, z], [H * 0.025, ankle * 0.48, z], [H * 0.062, ankle * 0.32, z]], [H * 0.022, H * 0.021, H * 0.014], skin, { sides: 8, flat: 0.72, face: [0, 1, 0] });
    tube(sh, [[-H * 0.02, H * 0.01, z], [H * 0.025, H * 0.01, z], [H * 0.068, H * 0.01, z]], [H * 0.022, H * 0.028, H * 0.02], sandal, { sides: 8, flat: 0.36, face: [0, 1, 0], ends: 0.6 });
    const f = d.part(foot, true);
    tube(f, [[H * 0.027, H * 0.02, z - H * 0.025], [H * 0.032, ankle * 0.9, z], [H * 0.027, H * 0.02, z + H * 0.025]], H * 0.0075, sandal, { sides: 5 });
    f.torus(H * 0.02, H * 0.007, sandal, -H * 0.002, ankle + H * 0.012, z, { rx: Math.PI / 2, sides: 9 });
    const up2 = d.part(low, true);
    if (wraps) for (const i of [0, 1]) up2.torus(H * (0.022 + i * 0.002), H * 0.007, wraps, 0, ankle + H * (0.04 + i * 0.028), z, { rx: Math.PI / 2, sides: 9 });
  }
}

// ---------------------------------------------------------------------------
// Standing, walking, creeping, working: how every person holds themself, moment to moment.
function pose(m, s) {
  const { named, rest, shape: d, manner } = m;
  const clock = s.clock || 0;
  const t = clock + m.seed;
  let lean = -(manner.stoop || 0);
  // Chins a little up, so faces are seen from the high camera.
  let nod = (manner.nod ?? 0.22) + (manner.stoop || 0) * 0.7;
  let turn = 0;
  let twist = 0;
  let lift = 0;
  let cape = 0;
  const thigh = [0, 0];
  const knee = [-0.03, -0.03];
  const arm = [0.04, 0.04];
  const elbow = [0.2, 0.2];
  const splay = [manner.splay, manner.splay];
  // Used by the victory dances: upper arms rolled outward, and the whole body flipped, spun or swayed.
  const roll = [0, 0];
  const whole = { flip: 0, spin: 0, side: 0 };

  if (s.moving) {
    const p = s.phase;
    // A child upright and on the move is at a slight jog, never a stroll: sneaking is the slow one.
    const jog = !!s.jog && !s.run && !s.crouch;
    const stride = (s.run ? 0.85 : s.crouch ? 0.34 : jog ? 0.64 : 0.52) * manner.stride;
    for (const i of [0, 1]) {
      const q = p + i * Math.PI;
      thigh[i] = Math.sin(q) * stride;
      knee[i] = -0.1 - Math.max(0, Math.cos(q)) * stride * (s.run ? 1.7 : jog ? 1.6 : 1.25);
      arm[i] = -Math.sin(q) * stride * (s.run ? 1.15 : jog ? 0.95 : 0.85);
      elbow[i] = s.run ? 1.35 : jog ? 0.95 + Math.max(0, -Math.sin(q)) * 0.25 : 0.28 + Math.max(0, -Math.sin(q)) * 0.4;
    }
    twist = Math.sin(p) * (jog ? 0.14 : 0.11);
    lean -= s.run ? 0.24 : jog ? 0.14 : 0.06;
    lift = s.run ? Math.abs(Math.cos(p)) * d.H * 0.035 : jog ? Math.abs(Math.cos(p)) * d.H * 0.02 : 0;
    cape = s.run ? 0.95 : jog ? 0.68 + Math.sin(p * 2) * 0.1 : 0.42 + Math.sin(p * 2) * 0.08;
  } else {
    // Breathing, and now and then a look to one side.
    lift = 0;
    twist = Math.sin(t * 0.37) * 0.04;
    turn = clamp(Math.sin(t * 0.53) * 1.8, -1, 1) * 0.22;
    for (const i of [0, 1]) {
      arm[i] += Math.sin(t * 1.4 + i * 2) * 0.035;
      elbow[i] += Math.sin(t * 1.4 + i * 2 + 1) * 0.05;
    }
  }
  // What they are busy with while standing.
  if (s.act && !s.moving && !s.asleep) {
    const a = clock + m.seed;
    const set = (i, shoulder, bend, out = null) => { arm[i] = shoulder; elbow[i] = bend; if (out !== null) splay[i] = out; };
    // The free hand: an elder's other hand stays on the stick.
    const hand = manner.staff ? 0 : 1;
    switch (s.act) {
      case 'tend':
        for (const i of [0, 1]) set(i, 0.75 + Math.sin(a * 6 + i * Math.PI) * 0.28, 0.75 + Math.cos(a * 6 + i * Math.PI) * 0.25);
        lean -= 0.22; nod -= 0.28; turn = Math.sin(a * 0.9) * 0.18;
        break;
      case 'stoop':
        for (const i of [0, 1]) { set(i, 1.05 + Math.sin(a * 3.4 + i * 2) * 0.2, 0.3); thigh[i] = 0.42; knee[i] = -0.7; }
        lean -= 0.7; nod -= 0.05; turn = Math.sin(a * 1.1) * 0.25;
        break;
      case 'reach':
        set(hand, 2.65 + Math.sin(a * 3) * 0.2, 0.15, 0.05); set(1 - hand, 0.5, 1.0);
        nod += 0.28; turn = Math.sin(a * 0.8) * 0.2;
        break;
      case 'ponder':
        // A hand to the chin, the other arm across; the head tips this way and that.
        set(hand, 0.85, 2.15, -0.14); set(1 - hand, 0.45, 1.35, -0.1);
        nod = 0.1 + Math.sin(a * 1.2) * 0.2; turn = Math.sin(a * 0.75) * 0.3; lean -= 0.04;
        break;
      case 'talk':
        set(hand, 0.8 + Math.sin(a * 4.3) * 0.35, 1.2 + Math.sin(a * 3.1) * 0.4, 0.3);
        set(1 - hand, 0.35 + Math.max(0, Math.sin(a * 2.1)) * 0.5, 0.9, 0.22);
        nod = 0.22 + Math.sin(a * 5.2) * 0.07; turn = Math.sin(a * 1.4) * 0.14; lean -= 0.05;
        break;
      case 'listen':
        set(hand, 0.3, 1.5, -0.1); set(1 - hand, 0.3, 1.5, -0.1);
        nod = 0.16 - Math.max(0, Math.sin(a * 3.6)) * 0.2; turn = Math.sin(a * 0.9) * 0.12;
        break;
      case 'pet':
        set(hand, 0.95 + Math.sin(a * 9) * 0.12, 0.2); set(1 - hand, 0.35, 0.8);
        for (const i of [0, 1]) { thigh[i] = 0.75; knee[i] = -1.35; }
        lean -= 0.5; nod -= 0.15; turn = 0;
        break;
      case 'scratch':
        set(hand, 2.55 + Math.sin(a * 13) * 0.07, 1.9 + Math.sin(a * 13) * 0.12, 0.42); set(1 - hand, 0.15, 0.5, 0.35);
        nod = 0.04; turn = Math.sin(a * 1.5) * 0.7;
        break;
      case 'call':
        // Hands to the mouth, calling this way and that.
        set(hand, 1.25, 1.95, 0.05); if (!manner.staff) set(1 - hand, 1.25, 1.95, 0.05);
        nod = 0.34; turn = Math.sin(a * 1.9) * 0.6; lean -= 0.08 + Math.max(0, Math.sin(a * 4)) * 0.06;
        break;
      case 'look':
        // Shading the eyes to see far off.
        set(hand, 1.75, 1.65, 0.3);
        nod = 0.26; turn = Math.sin(a * 1.6) * 0.75; twist = Math.sin(a * 1.6) * 0.18;
        break;
      case 'stretch':
        for (const i of [0, 1]) set(i, 2.7 + Math.sin(a * 2) * 0.18, 0.35, 0.5);
        lean += 0.12; nod += 0.3;
        break;
      case 'hips':
        for (const i of [0, 1]) set(i, -0.12, 1.55, 0.62);
        turn = Math.sin(a * 1.1) * 0.5;
        break;
      default:
    }
  }
  if (s.crouch) {
    lean -= 0.52;
    // Creeping: head dipped to peer out from under the brow, arms held quite still, out from the sides.
    nod = 0.04;
    twist *= 0.35;
    for (const i of [0, 1]) {
      thigh[i] += 0.82;
      knee[i] -= 1.45;
      arm[i] = 0.2;
      elbow[i] = 0.32;
      splay[i] = manner.splay + 0.5;
    }
  }
  if (s.air) {
    for (const i of [0, 1]) { arm[i] = 2.1; elbow[i] = 0.5; thigh[i] = i ? 0.85 : 0.3; knee[i] = -1.1; splay[i] += 0.25; }
  } else if (s.reach) {
    // Stretching up to the high thing, hand over hand, on tiptoe.
    for (const i of [0, 1]) { arm[i] = 2.65 + Math.sin(clock * 11 + i * Math.PI) * 0.3; elbow[i] = 0.18 - Math.sin(clock * 11 + i * Math.PI) * 0.16; splay[i] = -0.36; }
    lift = Math.abs(Math.sin(clock * 5.5)) * 0.07;
    nod += 0.25;
    turn = 0;
  } else if (s.work) {
    for (const i of [0, 1]) { arm[i] = 0.72 + Math.sin(clock * 14 + i * Math.PI) * 0.34; elbow[i] = 0.75 + Math.cos(clock * 14 + i * Math.PI) * 0.3; splay[i] = manner.splay * 0.6; }
    lean -= 0.24;
    nod -= 0.1;
    turn = 0;
  } else if (s.carry) {
    for (const i of [0, 1]) { arm[i] = 0.42 + (s.moving ? Math.sin(s.phase * 2) * 0.04 : 0); elbow[i] = 1.12; splay[i] = 0.07; }
    lean += 0.04;
  }
  if (s.cheer) {
    // Both arms thrown up, bouncing on the toes.
    for (const i of [0, 1]) { arm[i] = 2.75 + Math.sin(clock * 9 + i) * 0.22; elbow[i] = 0.25; splay[i] = 0.8; }
    lift = Math.abs(Math.sin(clock * 7.5 + m.seed)) * d.H * 0.11;
    nod += 0.12;
    twist = Math.sin(clock * 7.5) * 0.1;
    turn = 0;
  }
  if (s.win !== undefined && m.victory) {
    const v = { arm, elbow, splay, roll, thigh, knee, lean: 0, nod: 0.26, turn: 0, twist: 0, lift: 0, flip: 0, spin: 0, side: 0 };
    for (const i of [0, 1]) { arm[i] = 0.1; elbow[i] = 0.3; splay[i] = manner.splay; thigh[i] = 0; knee[i] = -0.03; }
    m.victory(v, Math.max(0, s.win));
    ({ lean, nod, turn, twist } = v);
    lift = v.lift * d.H;
    cape = 0.25 + clamp(v.lift * 3, 0, 0.8);
    Object.assign(whole, { flip: v.flip, spin: v.spin, side: v.side });
  }
  // An elder's stick hand keeps the stick planted, moving it only a little.
  if (manner.staff && !s.asleep && !s.eat) {
    arm[1] = manner.staff.arm + (s.moving ? Math.sin(s.phase) * 0.14 : 0);
    elbow[1] = manner.staff.elbow;
  }
  if (s.lamp) {
    const i = s.lamp > 0 ? 1 : 0;
    arm[i] = 0.78;
    elbow[i] = 0.72;
    splay[i] = 0.42;
  }
  if (s.eat && !s.moving) {
    arm[0] = 0.55 + Math.sin(t * 3) * 0.12;
    elbow[0] = 1.85 + Math.sin(t * 3) * 0.2;
    nod -= 0.3;
    turn = 0;
  }
  if (s.asleep) {
    nod = -0.5 + Math.sin(clock * 1.6) * 0.05;
    turn = 0.12;
    lean -= 0.05;
    for (const i of [0, 1]) { arm[i] = 0.2; elbow[i] = 0.5; }
  }

  for (const [i, leg, shin, upper, low] of [[0, 'legL', 'shinL', 'armL', 'foreL'], [1, 'legR', 'shinR', 'armR', 'foreR']]) {
    named[leg].rotation.set(0, 0, thigh[i]);
    named[shin].rotation.set(0, 0, knee[i]);
    named[upper].rotation.set((i ? -1 : 1) * splay[i], (i ? -1 : 1) * roll[i], arm[i] - lean * 0.6);
    named[low].rotation.set(0, 0, elbow[i]);
  }
  named.torso.rotation.set(0, twist, lean);
  named.torso.position.y = rest.torso.y + (s.moving ? 0 : Math.sin(t * 2.2) * d.H * 0.004);
  named.head.rotation.set(0, turn - twist, nod - lean * 0.45);
  named.cape.rotation.z = -cape;
  const blink = !s.moving && (t % 4.3) < 0.12;
  named.eyes.scale.y = s.asleep || blink ? 0.14 : 1;
  // Lower the whole figure until the lower foot is on the ground.
  const thighLen = d.hip - d.knee;
  const reach = (i) => thighLen * Math.cos(thigh[i]) + d.knee * Math.cos(thigh[i] + knee[i]);
  const drop = s.air ? 0 : Math.max(reach(0), reach(1)) - d.hip;
  // A flip turns about the middle of the body, not the feet.
  const middle = d.H * 0.45;
  m.body.position.set(Math.sin(whole.flip) * middle, drop + lift + middle * (1 - Math.cos(whole.flip)), whole.side * d.H);
  for (const [i, foot] of [[0, 'footL'], [1, 'footR']]) named[foot].rotation.z = s.air ? 0 : -(thigh[i] + knee[i]) * (s.moving ? 0.7 : 1);
  // As the hips come down the cloth gathers and spreads, so a long hem never sinks into the floor.
  const room = (d.hip + drop - d.H * 0.035) / Math.max(0.01, d.hip - m.hem);
  const gather = clamp(room, 0.45, 1);
  named.skirt.scale.set(1 + (1 - gather) * 0.45, gather, 1 + (1 - gather) * 0.3);
  m.body.rotation.set(0, whole.spin, whole.flip + (s.asleep ? -0.12 : 0));
}

// ---------------------------------------------------------------------------
// How each child celebrates when everything is done and nobody knows. `t` is seconds since the win;
// lifts and sways are fractions of the child's own height. Every dance loops, and stays on its spot.
const smooth = (t, a, b) => { const k = clamp((t - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const bump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin(((t - a) / (b - a)) * Math.PI));
const both = (list, v) => { list[0] = v; list[1] = v; };
// Knees bent by k, 0 to 1.
const squat = (v, k) => { for (const i of [0, 1]) { v.thigh[i] += k * 0.8; v.knee[i] -= k * 1.5; } v.lean -= k * 0.28; };
const VICTORY = {
  // The climber: a great spinning star jump, then arms high.
  dalia(v, time) {
    const t = time % 2;
    squat(v, bump(t, 0, 0.36) + bump(t, 0.98, 1.3) * 0.7);
    const up = bump(t, 0.28, 1.02);
    v.lift = up * 0.46;
    v.spin = smooth(t, 0.26, 1.0) * TAU;
    const open = smooth(t, 0.25, 0.5);
    for (const i of [0, 1]) {
      v.arm[i] = -0.5 + open * 0.6 + smooth(t, 1.0, 1.25) * 0.1;
      v.splay[i] = 0.2 + open * 2.1 + smooth(t, 1.05, 1.3) * 0.35 + (t > 1.3 ? Math.sin((t - 1.3) * 18) * 0.14 : 0);
      v.elbow[i] = 0.2;
      v.thigh[i] += up * (i ? 0.55 : -0.45);
      v.knee[i] -= up * 0.35;
    }
    const back = smooth(t, 1.75, 2);
    for (const i of [0, 1]) { v.arm[i] += (-0.5 - v.arm[i]) * back; v.splay[i] += (0.2 - v.splay[i]) * back; }
  },
  // The little one: hands to her mouth, giggling, hopping from foot to foot, then a twirl.
  neri(v, time) {
    const t = time % 2.4;
    const beat = (time * 3.33) % 2;
    const foot = beat < 1 ? 0 : 1;
    const twirl = bump(t, 1.55, 2.4);
    v.lift = Math.abs(Math.sin(beat * Math.PI)) * 0.1;
    v.side = Math.sin(beat * Math.PI) * 0.09 * (1 - twirl);
    v.thigh[foot] = Math.abs(Math.sin(beat * Math.PI)) * 0.8;
    v.knee[foot] = -Math.abs(Math.sin(beat * Math.PI)) * 1.3;
    v.spin = smooth(t, 1.5, 2.35) * TAU;
    v.turn = Math.sin(beat * Math.PI) * 0.25;
    v.nod = 0.2 + Math.sin(time * 21) * 0.05;
    for (const i of [0, 1]) {
      v.arm[i] = 1.2 * (1 - twirl) + 0.1;
      v.elbow[i] = 1.95 * (1 - twirl) + 0.25;
      v.splay[i] = -0.12 + twirl * 1.6;
    }
  },
  // The strong one: shows both arms, one then the other, then laughs till his belly shakes.
  tobiah(v, time) {
    const t = time % 2.8;
    const laugh = smooth(t, 1.5, 1.72) * (1 - smooth(t, 2.6, 2.8));
    const pump = Math.max(0, Math.sin(t * 8.4));
    const lead = t < 0.75 ? 0 : 1;
    for (const i of [0, 1]) {
      const mine = i === lead ? pump : 0;
      v.splay[i] = 1.45 + mine * 0.12 + (0.72 - 1.45) * laugh;
      v.roll[i] = 1.5 * (1 - laugh);
      v.elbow[i] = 1.75 + mine * 0.5 - 0.15 * laugh;
      v.arm[i] = -0.12 * laugh;
      v.thigh[i] = i === lead ? 0.1 : 0;
    }
    squat(v, 0.16 + pump * 0.1 * (1 - laugh));
    v.twist = (lead ? -0.24 : 0.24) * (1 - laugh);
    v.turn = (lead ? 0.3 : -0.3) * (1 - laugh);
    v.lift = laugh * Math.abs(Math.sin(t * 17)) * 0.022;
    v.lean += laugh * (0.24 + Math.sin(t * 34) * 0.025);
    v.nod += laugh * 0.2;
  },
  // The tinkerer: claps, faster and faster, then leaps with a fist to the sky.
  tirzah(v, time) {
    const t = time % 2.2;
    const leap = bump(t, 1.2, 1.75);
    const eureka = smooth(t, 1.1, 1.28) * (1 - smooth(t, 2.02, 2.2));
    const clap = Math.abs(Math.sin(t * (7 + t * 2)));
    squat(v, bump(t, 0.98, 1.26) * 0.8 + bump(t, 1.72, 1.95) * 0.4);
    v.lift = leap * 0.34 + (1 - eureka) * clap * 0.03;
    for (const i of [0, 1]) {
      const high = i === 1;
      v.arm[i] = 1.15 + ((high ? 0.15 : -0.12) - 1.15) * eureka;
      v.elbow[i] = 0.75 + ((high ? 0.05 : 1.55) - 0.75) * eureka;
      v.splay[i] = (-0.22 + clap * 1.05) * (1 - eureka) + (high ? 2.55 : 0.62) * eureka;
    }
    v.thigh[0] += leap * 1.1;
    v.knee[0] -= leap * 1.6;
    v.knee[1] -= leap * 0.25;
    v.nod += eureka * 0.16;
    v.side = Math.sin(t * 7) * 0.02 * (1 - eureka);
  },
  // The swift one: a backflip, and then a bow.
  lucius(v, time) {
    const t = time % 2.7;
    squat(v, bump(t, 0, 0.42) + bump(t, 1.0, 1.36) * 0.8);
    const air = bump(t, 0.32, 1.04);
    v.lift = air * 0.62;
    v.flip = smooth(t, 0.34, 1.0) * TAU;
    const swing = smooth(t, 0.2, 0.42) * (1 - smooth(t, 0.5, 0.7));
    const tuck = bump(t, 0.42, 0.98);
    const bow = bump(t, 1.5, 2.55);
    for (const i of [0, 1]) {
      v.arm[i] = -0.6 * bump(t, 0, 0.34) + swing * 2.7 + tuck * 0.6;
      v.elbow[i] = 0.3 + tuck * 0.5;
      v.thigh[i] += tuck * 1.5;
      v.knee[i] -= tuck * 1.9;
      const land = bump(t, 0.98, 1.65);
      v.splay[i] += land * 2.3 * (1 - bow);
    }
    // One arm across his middle, the other swept out behind.
    v.arm[1] += bow * 0.55; v.elbow[1] += bow * 1.35; v.splay[1] += bow * -0.2;
    v.arm[0] += bow * -0.5; v.splay[0] += bow * 0.9;
    v.lean -= bow * 0.75;
    v.nod -= bow * 0.1;
  },
};

// Poses melt into one another: when what someone is doing changes, the limbs travel from where
// they were instead of snapping. While the same thing goes on, the pose is followed exactly.
const JOINTS = ['torso', 'head', 'cape', 'armL', 'armR', 'foreL', 'foreR', 'legL', 'legR', 'shinL', 'shinR', 'footL', 'footR'];
const BLEND = 0.17; // seconds
function blended(m) {
  const joints = JOINTS.map((name) => m.named[name]);
  const from = joints.map(() => [0, 0, 0]);
  let sink = 0;
  let key = null;
  let since = BLEND;
  let last = 0;
  return (s) => {
    const next = `${!!s.moving}${!!s.run}${!!s.crouch}${!!s.air}${!!s.reach}${!!s.work}${!!s.carry}${!!s.asleep}${!!s.eat}${!!s.cheer}${s.win !== undefined}${s.act || ''}`;
    const clock = s.clock || 0;
    if (key !== null && next !== key) {
      joints.forEach((j, i) => { from[i][0] = j.rotation.x; from[i][1] = j.rotation.y; from[i][2] = j.rotation.z; });
      sink = m.body.position.y;
      since = 0;
    }
    key = next;
    since += Math.max(0, Math.min(0.05, clock - last));
    last = clock;
    pose(m, s);
    if (since >= BLEND) return;
    const t = since / BLEND;
    const k = t * t * (3 - 2 * t);
    joints.forEach((j, i) => {
      const r = j.rotation;
      const [x, y, z] = from[i];
      r.set(x + (r.x - x) * k, y + (r.y - y) * k, z + (r.z - z) * k);
    });
    m.body.position.y = sink + (m.body.position.y - sink) * k;
  };
}

// Put a person together. look: {height, head, hip, shoulder, skin}; dress(d) clothes them.
function person(look, ghostColor, dress, seed = 0) {
  const shape = skeleton(look);
  const { R, headY, neck, hip, knee, shoulder, upper, sw, legW, headX, H } = shape;
  const z = sw + H * 0.012;
  const layout = [
    ['body', null, 0, 0, 0],
    ['torso', 'body', 0, hip, 0],
    ['head', 'torso', headX, neck + R * 0.12, 0],
    ['eyes', 'head', headX + R * 0.84, headY - R * 0.07, 0],
    ['cape', 'torso', -H * 0.055, neck - H * 0.04, 0],
    ...[[-1, 'L'], [1, 'R']].flatMap(([s, n]) => [
      [`arm${n}`, 'torso', 0, shoulder, s * z],
      [`fore${n}`, `arm${n}`, 0, shoulder - upper, s * (z + H * 0.006)],
      [`leg${n}`, 'body', 0, hip, s * legW],
      [`shin${n}`, `leg${n}`, 0, knee, s * legW],
      [`foot${n}`, `shin${n}`, 0, H * 0.045, s * legW],
    ]),
    ['skirt', 'body', 0, hip, 0],
  ];
  let manner = {};
  let hem = shape.hip;
  const m = figure(H, layout, ghostColor, (part, soft) => {
    const d = { ...shape, part, soft };
    manner = { splay: 0.13, stride: 1, ...dress(d) };
    face(d, look);
    hem = d.hem ?? hem;
  });
  Object.assign(m, { shape, manner, seed, hem, arms: [m.named.armL, m.named.armR] });
  m.pose = blended(m);
  // Where a hand is, in the world: for whatever is held up in it.
  m.hand = (i, out) => {
    const fore = m.named[i ? 'foreR' : 'foreL'];
    fore.updateWorldMatrix(true, false);
    return out.set(m.shape.H * 0.01, -m.shape.fore - m.shape.H * 0.03, 0).applyMatrix4(fore.matrixWorld);
  };
  m.pose({ clock: 0 });
  return m;
}

// ---------------------------------------------------------------------------
const KIDS = {
  // Dalia: a blue patterned kerchief and dress, a cream apron, two dark braids, a satchel strap.
  dalia: () => ({
    look: { height: 1.25, head: 0.178, hip: 0.385, shoulder: 0.1, arms: 0.9, skin: '#e8ab78', brow: '#3a2010' },
    ghost: '#5fb0ff',
    dress(d) {
      const { H, R, hip, neck } = d;
      const blue = '#3f7cc6';
      const cream = '#f2e4c2';
      const t = torso(d, blue);
      arms(d, { sleeve: blue, cuff: '#a9cdf0', puff: 1.08 });
      legs(d, { sandal: '#7a4a28' });
      const s0 = skirt(d, blue, { low: hip * 0.46, width: 0.155, depth: 0.12, folds: 8, hem: '#a9cdf0' });
      const a = d.part('skirt', true);
      const from = a.count;
      loft(a, slice(s0.rings, hip * 0.56, hip + H * 0.045, 1.09), cream, { sides: 12, span: () => 0.82 });
      d.soft(a, from, s0.swing);
      const f = d.part('torso', true);
      // The bib of the apron.
      loft(f, slice(t, hip + H * 0.02, neck - H * 0.085, 1.07), cream, { sides: 12, span: () => 0.72 });
      belt(d, t, cream, { at: 0.16, tall: 0.03, buckle: null });
      sash(d, t, LEATHER, { side: 1, wide: 0.021, grow: 1.13 });
      f.block(H * 0.014, H * 0.045, H * 0.04, GOLD, ...onRings(t, hip + (neck - hip) * 0.52, 0.05, 1.2), { rx: 0.7, bevel: 0.006 });
      d.part('torso').block(H * 0.07, H * 0.1, H * 0.065, '#8a542c', -H * 0.02, hip + H * 0.03, -H * 0.125, { bevel: 0.025 });
      d.part('torso', true).block(H * 0.074, H * 0.035, H * 0.07, '#a5682f', -H * 0.02, hip + H * 0.062, -H * 0.126, { bevel: 0.01 });
      hair(d, '#3a2114', { line: 0.6, grow: 1.06 });
      veil(d, '#3a78c4', '#8fc0f0', { drop: -0.98, spread: 0.86, high: 0.84 });
      const k = headKit(d);
      // Pale diamonds printed on the kerchief.
      for (const [y, a0] of [[0.96, 0], [0.8, 0.62], [0.8, -0.62], [0.72, 1.25], [0.72, -1.25], [0.3, 1.3], [0.3, -1.3], [0.62, 2.1], [0.62, -2.1], [0.1, 1.9], [0.1, -1.9], [0.3, 2.7], [0.3, -2.7], [0.85, Math.PI], [-0.3, 1.75], [-0.3, -1.75]]) {
        const w = y > 0.9 ? 0.74 : y > 0.75 ? 0.94 : y > 0.55 ? 1.0 : 1.07;
        k.fine().ball(R * 0.1, '#bfe0fb', ...k.at(Math.cos(a0) * w * 0.99 - 0.08, y, Math.sin(a0) * w * 0.99), { sx: 0.22, ry: -a0, rz: y > 0.7 ? 0.7 : 0.15, order: 'YXZ', sides: 6 });
      }
      // Its knot, tied behind.
      const knot = k.solid();
      knot.ball(R * 0.17, '#3a78c4', ...k.at(-1.08, -0.42, 0), { sides: 8 });
      for (const s of [-1, 1]) tube(knot, [k.at(-1.08, -0.42, 0), k.at(-1.22, -0.75, s * 0.2), k.at(-1.18, -1.1, s * 0.3)], [R * 0.08, R * 0.13, R * 0.04], '#3f7cc6', { sides: 6, flat: 0.5 });
      for (const s of [-1, 1]) {
        braid(d, [k.at(0.22, -0.42, s * 0.9), k.at(0.42, -0.95, s * 0.95), k.at(0.56, -1.4, s * 0.84), k.at(0.64, -1.9, s * 0.74)], '#54301a', '#8fc0f0');
      }
      return { splay: 0.16 };
    },
  }),
  // Neri: the smallest, a cloud of dark ringlets, a purple dress with a gold neckline and beads.
  neri: () => ({
    look: { height: 1.07, head: 0.186, hip: 0.375, shoulder: 0.095, arms: 0.88, skin: '#b87548', brow: '#1e0e08' },
    ghost: '#d478e8',
    dress(d) {
      const { H, R, hip, neck } = d;
      const purple = '#7d4596';
      const gold = '#edb846';
      const t = torso(d, purple);
      arms(d, { sleeve: purple, cuff: gold, length: 'long', puff: 1.12 });
      legs(d, { sandal: '#5a3218', wraps: '#c08a38' });
      skirt(d, purple, { low: hip * 0.42, width: 0.175, depth: 0.14, folds: 7, hem: gold });
      const f = d.part('torso', true);
      loft(f, slice(t, neck - H * 0.07, neck - H * 0.012, 1.07), gold, { sides: 18 });
      loft(f, slice(t, neck - H * 0.057, neck - H * 0.036, 1.1), '#a8452f', { sides: 18 });
      f.block(H * 0.02, H * 0.13, H * 0.05, gold, ...onRings(t, neck - H * 0.1, 0, 1.02), { bevel: 0.008 });
      belt(d, t, gold, { at: 0.18, tall: 0.04, buckle: '#a8452f', tails: { at: -0.35 } });
      for (let i = -4; i <= 4; i++) f.ball(H * 0.017, i % 2 ? '#c8553a' : '#7a3420', ...onRings(t, neck - H * 0.012 - (1 - (i / 4) ** 2) * H * 0.03, i * 0.27, 1.22), { sides: 7 });
      const dark = ['#2f1b12', '#452818', '#3a2115'];
      hair(d, dark[0], { low: -0.5, line: 0.6, grow: 1.1 });
      curls(d, dark, { count: 46, low: 0.3, size: 0.2, out: 1.04, seed: 23, clear: 0.78 });
      const k = headKit(d);
      const random = rng(17);
      for (let i = 0; i < 26; i++) {
        // Ringlets all round, leaving the face clear; angle from the front.
        const a = 1.12 + (i / 25) * (TAU - 2.24);
        const y = 0.28 - (i % 2) * 0.32;
        ringlet(d, k.at(Math.cos(a) * 1.06 - 0.05, y, Math.sin(a) * 1.08), 0.95 + random() * 0.35 - (i % 2) * 0.1, dark[i % 3], { r: 0.13, coil: 0.09, turns: 1.8, turn: random() * TAU });
      }
      for (const s of [-1, 1]) k.fine().ball(R * 0.075, gold, ...k.at(0.12, -0.42, s * 0.95), { sides: 7 });
      return { splay: 0.17 };
    },
  }),
  // Tobiah: big and round in every way, short chestnut curls, an orange tunic laced at the neck, a great backpack.
  tobiah: () => ({
    look: { height: 1.38, head: 0.172, hip: 0.345, shoulder: 0.135, legs: 0.07, arms: 0.92, jowl: 1.1, nose: 1.35, skin: '#f2b68a', brow: '#4a240e', gender: 'm' },
    ghost: '#ffa040',
    dress(d) {
      const { H, hip, neck } = d;
      const orange = '#e07f22';
      const t = torso(d, orange, { girth: 1.26, belly: 0.045 });
      arms(d, { sleeve: orange, cuff: '#f4b455', puff: 1.38, bands: '#6a3c1e' });
      legs(d, { trousers: '#7a5a34', sandal: '#5a3418' });
      skirt(d, orange, { low: hip * 0.66, width: 0.205, depth: 0.175, folds: 6, waist: 1.55, hem: '#f4b455' });
      belt(d, t, '#71401f', { at: 0.16, tall: 0.06, grow: 1.09 });
      sash(d, t, '#6a3c1e', { side: 1, wide: 0.032, from: 0.9, to: 0.22, grow: 1.07 });
      // The backpack, with a bedroll on top.
      const p = d.part('torso');
      const mid = hip + (neck - hip) * 0.5;
      const x = -H * 0.185;
      loft(p, [
        [mid - H * 0.15, H * 0.04, H * 0.08, x], [mid - H * 0.12, H * 0.085, H * 0.13, x - H * 0.01], [mid - H * 0.02, H * 0.1, H * 0.145, x - H * 0.02],
        [mid + H * 0.075, H * 0.085, H * 0.13, x], [mid + H * 0.115, H * 0.045, H * 0.09, x + H * 0.01],
      ], '#92582c', { sides: 16, cap: true });
      const roll = mid + H * 0.145;
      tube(p, [[x - H * 0.02, roll, -H * 0.15], [x - H * 0.02, roll, H * 0.15]], H * 0.042, '#d8bd84', { sides: 10, ends: 0.35 });
      const f = d.part('torso', true);
      for (const s of [-1, 1]) {
        f.torus(H * 0.045, H * 0.009, '#5a3016', x - H * 0.02, roll, s * H * 0.085, { sides: 12 });
        tube(f, [[x - H * 0.1, mid + H * 0.05, s * H * 0.065], [x - H * 0.126, mid - H * 0.05, s * H * 0.065]], H * 0.018, '#5a3016', { sides: 6, flat: 0.4 });
        f.block(H * 0.012, H * 0.026, H * 0.032, '#f0c24a', x - H * 0.131, mid - H * 0.02, s * H * 0.065, { bevel: 0.004 });
        // Laces at the open neck.
        tube(f, [onRings(t, neck - H * 0.03, s * 0.2, 1.16), onRings(t, neck - H * 0.075, -s * 0.16, 1.1)], H * 0.008, '#6a3418', { sides: 5 });
      }
      f.block(H * 0.016, H * 0.05, H * 0.055, GOLD, ...onRings(t, hip + (neck - hip) * 0.56, 0.02, 1.15), { rx: 0.75, bevel: 0.008 });
      const brown = ['#7a4020', '#93522a', '#663317'];
      hair(d, brown[2], { low: -0.2, line: 0.58, grow: 1.08 });
      curls(d, brown, { count: 84, low: -0.12, size: 0.24, out: 1.08, clear: 0.98 });
      return { splay: 0.26 };
    },
  }),
  // Tirzah: skinny, a tumbling bun of brown curls, big brass goggles, a green tunic and a cog on a cord.
  tirzah: () => ({
    look: { height: 1.21, head: 0.176, hip: 0.4, shoulder: 0.086, legs: 0.04, arms: 0.92, skin: '#f2bd92', brow: '#5a3218' },
    ghost: '#a9d646',
    dress(d) {
      const { H, R, hip, neck } = d;
      const green = '#739a3c';
      const t = torso(d, green, { girth: 0.88 });
      arms(d, { sleeve: green, cuff: '#cfe39a', bands: LEATHER, puff: 0.98 });
      legs(d, { sandal: '#6a3c20', wraps: '#8a5a30' });
      const s0 = skirt(d, green, { low: hip * 0.54, width: 0.13, depth: 0.1, folds: 8, waist: 0.9, hem: '#cfe39a' });
      // A leather work apron hanging before her.
      const apron = d.part('skirt', true);
      const from = apron.count;
      loft(apron, slice(s0.rings, hip * 0.66, hip + H * 0.045, 1.1), '#a5672f', { sides: 10, span: () => 0.75 });
      d.soft(apron, from, s0.swing);
      const f = d.part('torso', true);
      belt(d, t, '#8a5028', { at: 0.15 });
      const bag = d.part('torso');
      bag.block(H * 0.08, H * 0.095, H * 0.065, '#9a5f2a', -H * 0.015, hip + H * 0.02, -H * 0.115, { bevel: 0.025 });
      f.block(H * 0.085, H * 0.033, H * 0.07, '#bd7c3a', -H * 0.015, hip + H * 0.055, -H * 0.116, { bevel: 0.01 });
      for (const [dx, c] of [[-0.03, '#b9c0c8'], [0.012, '#dcae52']]) {
        tube(f, [[H * dx, hip + H * 0.06, -H * 0.125], [H * (dx - 0.02), hip + H * 0.13, -H * 0.135]], H * 0.008, c, { sides: 5 });
        f.torus(H * 0.015, H * 0.007, c, H * (dx - 0.023), hip + H * 0.143, -H * 0.136, { sides: 8 });
      }
      // The cog, on its cord.
      const cog = onRings(t, neck - H * 0.105, 0, 1.12);
      for (const s of [-1, 1]) tube(f, [onRings(t, neck - H * 0.012, s * 1.0, 1.1), cog], H * 0.007, '#5a3016', { sides: 4 });
      f.torus(H * 0.023, H * 0.011, '#e8b23c', ...cog, { ry: Math.PI / 2, sides: 10 });
      for (let i = 0; i < 6; i++) f.ball(H * 0.01, '#e8b23c', cog[0], cog[1] + Math.cos((i / 6) * TAU) * H * 0.036, cog[2] + Math.sin((i / 6) * TAU) * H * 0.036, { sides: 5 });

      const brown = ['#6d4122', '#8a582e', '#553018'];
      hair(d, brown[2], { low: -0.3, line: 0.56, grow: 1.07 });
      curls(d, brown, { count: 48, low: 0.05, size: 0.18, out: 1.03, seed: 5, clear: 1.0 });
      const k = headKit(d);
      const b = k.solid();
      const random = rng(9);
      for (let i = 0; i < 24; i++) {
        const y = 1 - (i / 23) * 2;
        const a = i * 2.4;
        const w = Math.sqrt(1 - y * y);
        b.ball(R * (0.19 + random() * 0.07), brown[i % 3], ...k.at(-0.3 + Math.cos(a) * w * 0.33, 1.27 + y * 0.28, 0.12 + Math.sin(a) * w * 0.38), { sides: 11 });
      }
      // Wisps that never stay up.
      for (const s of [-1, 1]) {
        ringlet(d, k.at(0.5, 0.2, s * 0.86), 1.0, brown[1], { r: 0.065, coil: 0.08, turns: 2.2, turn: s });
        ringlet(d, k.at(-0.2, -0.1, s * 1.0), 0.85, brown[0], { r: 0.07, coil: 0.08, turns: 2, turn: 2 + s });
      }
      const g = k.fine();
      const strap = [];
      for (let i = 0; i <= 18; i++) { const a = (i / 18) * TAU; strap.push(k.at(Math.cos(a) * 1.0 - 0.03, 0.56 - Math.cos(a) * -0.04, Math.sin(a) * 1.0)); }
      tube(g, strap, R * 0.06, '#5a3218', { sides: 5 });
      for (const s of [-1, 1]) {
        g.torus(R * 0.25, R * 0.075, '#d9a032', ...k.at(0.96, 0.66, s * 0.33), { ry: Math.PI / 2 + s * 0.3, rx: -0.45, order: 'YXZ', sides: 14 });
        g.ball(R * 0.22, '#b9ecf2', ...k.at(0.93, 0.66, s * 0.33), { sx: 0.4, rz: 0.45, sides: 11 });
        g.ball(R * 0.05, '#ffffff', ...k.at(1.02, 0.76, s * 0.33 + 0.07), { sides: 6 });
      }
      return { splay: 0.15 };
    },
  }),
  // Lucius: a Roman boy, black windswept hair, red tunic, a white sash pinned with an olive sprig, a red cloak.
  lucius: () => ({
    look: { height: 1.27, head: 0.172, hip: 0.415, shoulder: 0.1, legs: 0.046, arms: 0.92, skin: '#e8a56e', brow: '#1c1210', gender: 'm' },
    ghost: '#ff5a48',
    dress(d) {
      const { H, R, hip, neck, sw, skin } = d;
      const red = '#cf342a';
      const t = torso(d, red);
      arms(d, { sleeve: skin, puff: 0.86, bands: '#8a4a26' });
      // The tunic has no sleeves, only its edge over each shoulder.
      for (const s of [-1, 1]) d.part('torso').ball(H * 0.043, red, 0, d.shoulder + H * 0.012, s * sw * 0.98, { sy: 0.8, sides: 9 });
      legs(d, { sandal: '#8a3a22', wraps: '#8a3a22' });
      skirt(d, red, { low: hip * 0.62, width: 0.14, depth: 0.11, folds: 8, hem: '#f2c65a' });
      belt(d, t, '#7a3a1e', { at: 0.14 });
      sash(d, t, '#fbf3e0', { side: 1, wide: 0.036, from: 0.92, to: 0.2, grow: 1.08 });
      // The cloak, which flies out when he runs.
      const c = d.part('cape');
      const top = neck - H * 0.012;
      const low = hip * 0.7;
      const cloak = [
        [low, H * 0.19, H * 0.2, -H * 0.03], [low + (top - low) * 0.3, H * 0.155, H * 0.18, -H * 0.012], [low + (top - low) * 0.62, H * 0.12, H * 0.165, 0],
        [top - H * 0.05, H * 0.095, sw * 1.34, 0], [top, H * 0.058, sw * 0.85, 0],
      ];
      const behind = (y) => (y > top - H * 0.04 ? 2.05 : 1.75);
      loft(c, cloak, '#a82a24', { sides: 20, gap: behind, lining: 0.6, folds: { n: 11, depth: 0.08, shade: 0.18 } });
      loft(d.part('cape', true), slice(cloak, low + H * 0.006, low + H * 0.035, 1.03), '#f2c65a', { sides: 20, gap: behind, folds: { n: 11, depth: 0.075 } });
      const f = d.part('torso', true);
      const pin = onRings(t, neck - H * 0.06, 0.85, 1.18);
      for (const [dy, dz, tilt] of [[0.035, 0.012, 0.5], [0.012, -0.022, -0.7], [-0.012, 0.026, 0.9], [-0.034, -0.012, -0.5]]) {
        f.ball(H * 0.026, '#6f9c3c', pin[0] + H * 0.006, pin[1] + H * dy, pin[2] + H * dz, { sx: 0.4, sz: 0.5, rx: tilt, sides: 7 });
      }
      f.ball(H * 0.015, '#f5c646', pin[0] + H * 0.012, pin[1], pin[2], { sides: 7 });
      const black = ['#241a1a', '#3a2c2c', '#1b1313'];
      hair(d, black[0], { low: -0.28, line: 0.62, grow: 1.08 });
      const k = headKit(d);
      const b = k.solid();
      // Locks swept over from one side to the other, flicking up at their tips.
      const lock = (from, mid, to, r, c2) => tube(b, [k.at(...from), k.at(...mid), k.at(...to)], [R * r, R * r * 0.95, R * 0.03], black[c2], { sides: 6 });
      lock([0.55, 0.92, -0.35], [0.86, 0.78, 0.05], [0.96, 0.6, 0.42], 0.2, 0);
      lock([0.5, 0.95, -0.5], [0.9, 0.7, -0.35], [1.02, 0.47, -0.08], 0.17, 1);
      lock([0.45, 1.0, -0.1], [0.72, 0.92, 0.4], [0.7, 0.72, 0.86], 0.22, 1);
      lock([0.2, 1.05, 0.0], [0.42, 1.06, 0.55], [0.3, 0.98, 1.14], 0.23, 0);
      lock([-0.1, 1.05, -0.2], [0.0, 1.17, 0.35], [-0.05, 1.22, 0.92], 0.24, 1);
      lock([-0.4, 0.98, 0.1], [-0.5, 1.0, 0.6], [-0.5, 0.88, 1.12], 0.24, 0);
      lock([0.4, 0.75, -0.72], [0.55, 0.38, -0.9], [0.52, -0.02, -0.96], 0.15, 0);
      lock([0.3, 0.7, 0.78], [0.45, 0.35, 0.94], [0.44, -0.04, 0.98], 0.15, 0);
      for (const [z, l] of [[-0.6, 0], [-0.2, 1], [0.2, 0], [0.6, 1]]) lock([-0.8, 0.2, z], [-0.98, -0.3, z * 1.02], [-1.06, -0.68, z * 1.05], 0.2, l);
      return { splay: 0.16 };
    },
  }),
};

export function kidModel(def) {
  const id = KIDS[def.id] ? def.id : 'dalia';
  const kid = KIDS[id](def);
  const m = person(kid.look, kid.ghost, kid.dress, Object.keys(KIDS).indexOf(id) * 1.7);
  m.victory = VICTORY[id];
  return m;
}

// ---------------------------------------------------------------------------
const SKINS = ['#d69a6e', '#c4875a', '#dfa87c', '#b67a50'];
const MANTLES = ['#e8d8b0', '#c9a05a', '#8fa6ab', '#b9a87a', '#d7c3a6'];
const HAIR = ['#2e1708', '#3c2210', '#241008', '#4c2c14'];
const FEMALE = /savta|widow|tamar|aunt|imma|mother|cousin chloe|lady|sister|grandmother/i;
const pick = (list, n) => list[Math.abs(n) % list.length];

// Each grown-up gets their own mix of cloth, headwear and hair, settled by their name.
const FOLK = {
  woman: ({ color: c, seed, name }) => ({
    look: { height: 1.66, head: 0.142, arms: 0.94, hip: 0.47, shoulder: 0.103, brow: '#2c1608' },
    dress(d) {
      const { H, hip, neck } = d;
      const rich = /lady|claudia|junia/i.test(name);
      const style = seed % 3;
      const mantle = rich ? '#e9dcc4' : pick(MANTLES, seed >> 1);
      const trim = rich ? '#e8b640' : shade(c, 0.6);
      const t = torso(d, c);
      arms(d, { sleeve: c, cuff: rich ? '#e8b640' : mantle, length: style === 1 ? 'short' : 'long', puff: 1.05 });
      legs(d, {});
      const s0 = skirt(d, c, { low: H * 0.045, width: 0.15, depth: 0.12, folds: 9, hem: trim });
      if (style === 1) {
        // A working apron.
        const a = d.part('skirt', true);
        const from = a.count;
        loft(a, slice(s0.rings, hip * 0.24, hip + H * 0.03, 1.09), '#e6d6ae', { sides: 10, span: () => 0.68 });
        d.soft(a, from, s0.swing);
        belt(d, t, '#c9ad72', { at: 0.14, buckle: null, tails: { at: -0.4 } });
      } else {
        belt(d, t, rich ? '#e8b640' : '#d8c08a', { at: 0.3, tall: 0.028, buckle: null });
        // A mantle drawn across the body and over one shoulder.
        const side = seed % 2 ? 1 : -1;
        drape(d, t, mantle, { side, high: 0.82, low: 0.2, deep: 0.34, trim });
      }
      if (rich) d.part('torso', true).ball(H * 0.018, '#f4c24a', ...onRings(t, neck - H * 0.05, 0, 1.15), { sides: 8 });
      hair(d, pick(HAIR, seed), { line: 0.64, grow: 1.07 });
      const cloth = style === 2 ? mix(c, '#f4e6c4', 0.45) : mantle;
      veil(d, cloth, trim, { drop: style === 1 ? -1.35 : -2.5, spread: style === 1 ? 0.86 : 1.02 });
      return { stride: 0.7, splay: 0.11 };
    },
  }),
  man: ({ color: c, seed, name }) => ({
    look: { height: 1.78, head: 0.136, arms: 0.95, hip: 0.47, shoulder: 0.128, legs: 0.052, brow: '#241004', gender: 'm' },
    dress(d) {
      const { H, R, hip, neck, skin } = d;
      const style = seed % 4;
      const grey = /uncle|steward|scribe/i.test(name);
      const hairColor = grey ? '#6e645a' : pick(HAIR, seed);
      const soldier = /legionary|centurion|soldier|sentry|praetorian/i.test(name);
      const guard = /watchman|jailer|warder/i.test(name) || soldier;
      const mantle = pick(MANTLES, seed);
      const t = torso(d, c, { girth: 1.08, belly: /baker|potter/i.test(name) ? 0.025 : 0 });
      arms(d, { sleeve: c, cuff: '#e5cf98', puff: 1.2, bands: guard ? '#5a3418' : null });
      legs(d, { sandal: '#5a3418', wraps: guard ? '#5a3418' : false });
      const s0 = skirt(d, c, { low: hip * (guard ? 0.62 : 0.3), width: 0.14, depth: 0.11, folds: 8, waist: 1.08, hem: '#e5cf98' });
      belt(d, t, '#6e4222', { at: 0.14, tall: 0.045 });
      if (guard) {
        // A watchman: leather straps over the chest and a stout club at the belt.
        for (const side of [-1, 1]) sash(d, t, '#5a3418', { side, wide: 0.022, from: 0.84, to: 0.2 });
        const b = d.part('torso');
        if (soldier) {
          // A Roman soldier: bronze breastplate, red sash, short sword and an upright spear.
          loft(d.part('torso', true), slice(t, hip + (neck - hip) * 0.12, neck - H * 0.075, 1.07), '#a9a28e', { sides: 18 });
          sash(d, t, '#b83a2c', { side: -1, wide: 0.026, from: 0.9, to: 0.15 });
          tube(b, [[0, hip + H * 0.06, -H * 0.13], [-H * 0.04, hip - H * 0.12, -H * 0.15]], [H * 0.014, H * 0.02], '#cfd2d6', { sides: 6 });
          tube(b, [[H * 0.02, 0, -H * 0.2], [H * 0.02, H * 1.16, -H * 0.2]], H * 0.012, '#7a4a24', { sides: 6 });
          b.cone ? b.cone(H * 0.03, H * 0.1, '#cfd2d6', H * 0.02, H * 1.2, -H * 0.2) : b.ball(H * 0.025, '#cfd2d6', H * 0.02, H * 1.19, -H * 0.2, { sides: 7 });
        } else {
          tube(b, [[0, hip + H * 0.08, -H * 0.13], [-H * 0.05, hip - H * 0.14, -H * 0.155]], [H * 0.018, H * 0.03], '#7a4a24', { sides: 7 });
        }
      } else if (/baker|cook|potter|miller/i.test(name)) {
        const a = d.part('skirt', true);
        const from = a.count;
        loft(a, slice(s0.rings, hip * 0.5, hip + H * 0.03, 1.1), '#ddcca4', { sides: 10, span: () => 0.7 });
        d.soft(a, from, s0.swing);
      } else {
        const side = seed % 2 ? 1 : -1;
        drape(d, t, mantle, { side, high: 0.86, low: 0.22, deep: 0.4, trim: shade(c, 0.6) });
        tube(d.part('torso', true), [[-H * 0.045, neck - H * 0.035, side * H * 0.1], [-H * 0.11, neck - H * 0.14, side * H * 0.095], [-H * 0.12, hip - H * 0.06, side * H * 0.085]],
          [H * 0.04, H * 0.055, H * 0.042], mantle, { sides: 7, flat: 0.35 });
      }
      const k = headKit(d);
      if (style === 0) {
        // A cloth wound about the head.
        hair(d, hairColor, { low: -0.3, line: 0.62, grow: 1.05 });
        const wrap = pick(['#e6d2a4', '#d8c7a0', '#b8493a', '#8a9a90'], seed >> 2);
        loft(k.solid(), k.place([
          [0.4, 0.97, 0.95, -0.04], [0.62, 1.05, 1.03, -0.06], [0.86, 0.9, 0.9, -0.1], [1.12, 0.62, 0.64, -0.14], [1.24, 0.04, 0.04, -0.17],
        ]), wrap, { sides: 18, folds: { n: 7, depth: 0.05, shade: 0.14 } });
        const ring = [];
        for (let i = 0; i <= 14; i++) {
          const a = (i / 14) * TAU;
          ring.push(k.at(Math.cos(a) * 0.98 - 0.04, 0.47 + Math.cos(a) * 0.08, Math.sin(a) * 0.97));
        }
        tube(k.fine(), ring, R * 0.09, shade(wrap, 0.75), { sides: 6 });
      } else if (style === 1 || guard) {
        hair(d, hairColor, { low: -0.45, line: 0.66, grow: 1.09 });
        if (guard) {
          loft(k.solid(), k.place([[0.38, 1.02, 1.0, -0.03], [0.74, 0.92, 0.9, -0.05], [1.06, 0.58, 0.58, -0.07], [1.2, 0.04, 0.04, -0.08]]), soldier ? '#b8893a' : '#9a6c3a', { sides: 18 });
          k.fine().torus(R * 1.02, R * 0.07, '#d8a642', ...k.at(-0.03, 0.4, 0), { rx: Math.PI / 2, sides: 20 });
          // The crest of a soldier's helmet runs front to back in red horsehair.
          if (soldier) k.solid().block(R * 1.5, R * 0.34, R * 0.16, '#b83a2c', ...k.at(1.22, 0, 0), { bevel: 0.01 });
        }
      } else if (style === 2) {
        hair(d, hairColor, { low: -0.35, line: 0.74, grow: 1.07 });
        curls(d, [hairColor, shade(hairColor, 1.35)], { count: 32, low: 0.15, size: 0.18, out: 0.98, seed: seed + 3 });
      } else {
        // A headcloth falling to the neck, held by a cord.
        hair(d, hairColor, { low: -0.3, line: 0.64, grow: 1.04 });
        veil(d, mantle, shade(c, 0.7), { drop: -1.2, spread: 0.84 });
        const cord = [];
        for (let i = 0; i <= 14; i++) {
          const a = (i / 14) * TAU;
          cord.push(k.at(Math.cos(a) * 1.04 - 0.08, 0.7 + Math.cos(a) * 0.1, Math.sin(a) * 1.02));
        }
        tube(k.fine(), cord, R * 0.07, '#5a3418', { sides: 5 });
      }
      if (!guard || seed % 2) beard(d, hairColor, { long: [1.45, 1.15, 1.25, 1.3][style], mustache: true });
      return { splay: 0.15, stride: 0.95, skin };
    },
  }),
  youth: ({ color: c, seed, name }) => {
    const girl = FEMALE.test(name);
    return {
      look: { height: 1.52, head: 0.152, arms: 0.93, hip: 0.46, shoulder: girl ? 0.1 : 0.108, legs: 0.046, brow: '#2e1608', gender: girl ? 'f' : 'm' },
      dress(d) {
        const { H, R, hip } = d;
        const hairColor = pick(HAIR, seed + 1);
        const t = torso(d, c);
        arms(d, { sleeve: c, cuff: '#e8d49c', bands: seed % 2 ? '#7a3e20' : null });
        legs(d, { sandal: '#6a3c20', wraps: !girl && '#7a4a2a' });
        skirt(d, c, { low: hip * (girl ? 0.3 : 0.6), width: girl ? 0.14 : 0.125, depth: 0.1, folds: 8, hem: '#e8d49c' });
        sash(d, t, girl ? '#d8a23a' : '#e8d49c', { side: seed % 2 ? 1 : -1, wide: 0.024, grow: 1.09 });
        belt(d, t, '#7a3e20', { at: 0.15, tails: girl ? { at: 0.45 } : null });
        const k = headKit(d);
        hair(d, hairColor, { low: girl ? -0.55 : -0.3, line: 0.64, grow: 1.1 });
        if (girl) {
          // Hair tied back, with a long tail down the back.
          tube(k.solid(), [k.at(-0.8, 0.45, 0), k.at(-1.28, -0.1, 0), k.at(-1.2, -0.9, 0), k.at(-1.02, -1.55, 0)], [R * 0.3, R * 0.42, R * 0.28, R * 0.08], hairColor, { sides: 9 });
          k.fine().torus(R * 0.3, R * 0.09, '#d8a23a', ...k.at(-0.98, 0.27, 0), { rx: Math.PI / 2, rz: -0.8, order: 'ZYX', sides: 12 });
        } else {
          curls(d, [hairColor, shade(hairColor, 1.4)], { count: 38, low: 0.05, size: 0.2, out: 1.02, seed: seed + 9, clear: 0.85 });
        }
        const band = [];
        for (let i = 0; i <= 14; i++) {
          const a = (i / 14) * TAU;
          band.push(k.at(Math.cos(a) * 1.04 - 0.03, 0.5 + Math.cos(a) * 0.1, Math.sin(a) * 1.02));
        }
        tube(k.fine(), band, R * 0.075, girl ? '#e8d49c' : '#b83c30', { sides: 5 });
        return { stride: girl ? 0.85 : 1 };
      },
    };
  },
  elder: ({ color: c, seed, name }) => {
    const woman = FEMALE.test(name);
    return {
      look: { height: woman ? 1.5 : 1.58, head: 0.148, arms: 0.93, hip: 0.43, shoulder: 0.11, legs: 0.05, brow: '#c4beb4', age: 'elder', gender: woman ? 'f' : 'm', stoop: true },
      dress(d) {
        const { H, R, neck } = d;
        const white = seed % 2 ? '#d9d5cd' : '#bdb6ac';
        const t = torso(d, c, { girth: 1.05 });
        arms(d, { sleeve: c, cuff: '#d9cfe0', length: 'long', puff: 1.12 });
        legs(d, { sandal: '#5a3a24' });
        skirt(d, c, { low: H * 0.06, width: 0.15, depth: 0.12, folds: 8, hem: woman ? '#d9cfe0' : '#cdbb8e' });
        belt(d, t, shade(c, 0.62), { at: 0.14, buckle: null, tails: { at: -0.35 } });
        // A fringed shawl about the shoulders.
        const shawl = woman ? '#d8ccb4' : pick(['#e0d3b0', '#a9b0a4', '#c7ab86'], seed);
        const cape = [
          [neck - H * 0.19, H * 0.12, H * 0.165, -H * 0.01], [neck - H * 0.1, H * 0.108, H * 0.158, -H * 0.006],
          [neck - H * 0.035, H * 0.082, H * 0.13, 0], [neck + H * 0.004, H * 0.04, H * 0.055, 0],
        ];
        const open = (y) => (y < neck - H * 0.14 ? 0.7 : y < neck - H * 0.05 ? 0.42 : 0.16);
        loft(d.part('torso'), cape, shawl, { sides: 22, gap: open, lining: 0.65, folds: { n: 9, depth: 0.07, shade: 0.14 } });
        loft(d.part('torso', true), slice(cape, neck - H * 0.186, neck - H * 0.168, 1.03), shade(c, 0.75), { sides: 22, gap: () => 0.69, folds: { n: 9, depth: 0.065 } });
        const k = headKit(d);
        if (woman) {
          hair(d, white, { line: 0.6, grow: 1.07 });
          veil(d, seed % 3 ? '#a99f94' : mix(c, '#e8dcc4', 0.4), '#ece4d4', { drop: -1.7, spread: 0.94 });
        } else {
          hair(d, white, { low: -0.55, line: 0.68, grow: 1.06 });
          if (seed % 2) {
            loft(k.solid(), k.place([[0.5, 0.95, 0.93, -0.06], [0.78, 0.86, 0.86, -0.09], [1.04, 0.6, 0.6, -0.1], [1.2, 0.04, 0.04, -0.12]]), shawl, { sides: 18 });
            k.fine().torus(R * 0.95, R * 0.075, shade(c, 0.75), ...k.at(-0.06, 0.52, 0), { rx: Math.PI / 2, sides: 20 });
          }
          beard(d, white, { long: 1.75 });
        }
        // Leaning on a stick: drawn so that it stands upright when the arm is held for it.
        const hold = { arm: 0.32, elbow: 0.55 };
        const stoop = 0.2;
        const z = d.sw + H * 0.018;
        const handY = d.shoulder - d.upper - d.fore - H * 0.028;
        const tilt = -(hold.arm + hold.elbow - stoop * 0.4);
        // The hand's height once the arm is posed, so the stick just reaches the ground.
        const up = d.shoulder - d.upper * Math.cos(hold.arm) - (d.fore + H * 0.028) * Math.cos(hold.arm + hold.elbow) - H * 0.03;
        const along = (s) => [H * 0.012 - Math.sin(tilt) * s, handY + Math.cos(tilt) * s, z];
        const arm = d.part('foreR');
        tube(arm, [along(-up * 0.98), along(0.04), along(H * 0.1)], [H * 0.012, H * 0.015, H * 0.017], '#7a4a24', { sides: 7 });
        d.part('foreR', true).ball(H * 0.028, '#6a3c1a', ...along(H * 0.11), { sides: 9 });
        return { stoop, stride: 0.55, splay: 0.12, staff: hold, nod: 0.18 };
      },
    };
  },
};

export function folkModel(def) {
  const name = def.name || '';
  let seed = 0;
  for (const ch of name) seed = (seed * 31 + ch.charCodeAt(0)) % 9973;
  const make = FOLK[def.kind] || FOLK.man;
  const folk = make({ color: def.color, seed, name });
  return person({ skin: pick(SKINS, seed >> 3), ...folk.look }, '#7a2a52', folk.dress, (seed % 97) * 0.31);
}
