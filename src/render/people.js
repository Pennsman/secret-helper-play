// The five children and the grown-ups. Everyone faces +x.
//
// Proportions are those of a storybook, not a doll: a child is about three and a half heads
// tall and a grown-up four and a half, with elbows and knees that bend.
import { rng } from './mat.js?v=2af3a41';
import { shade } from './geo.js?v=2af3a41';
import { figure, loft, sheet, tube, slice, ringAt, mix } from './rig.js?v=2af3a41';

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
const SKULL = [
  [-0.99, 0.04, 0.04, 0.36], [-0.93, 0.28, 0.25, 0.34], [-0.76, 0.54, 0.5, 0.2], [-0.5, 0.73, 0.7, 0.1],
  [-0.18, 0.84, 0.82, 0.03], [0.22, 0.9, 0.87, 0], [0.56, 0.83, 0.81, -0.02], [0.84, 0.6, 0.6, -0.04], [1, 0.03, 0.03, -0.05],
];

// Shapes round the head: scaled and moved to sit on this figure's neck.
function headKit(d) {
  const { R, headX, headY, part } = d;
  const place = (rings) => rings.map(([y, rx, rz, x = 0, z = 0]) => [headY + y * R, rx * R, rz * R, headX + x * R, z * R]);
  const at = (x, y, z) => [headX + x * R, headY + y * R, z * R];
  // How far forward the face lies at height y and distance z from the middle.
  const front = (y, z = 0) => {
    const [, rx, rz, x] = ringAt(SKULL, y);
    return x + rx * Math.sqrt(Math.max(0, 1 - (z / rz) ** 2));
  };
  const on = (y, z, out = 0) => at(front(y, z) + out, y, z);
  return { R, place, at, on, front, solid: () => part('head'), fine: () => part('head', true), eyes: () => part('eyes', true) };
}

function face(d, look) {
  const k = headKit(d);
  const { R } = k;
  const { skin, brow = '#3a2012', age = 'child', gender = 'f' } = look;
  const head = k.solid();
  loft(head, k.place(SKULL), skin, { sides: 18 });
  for (const s of [-1, 1]) head.ball(R * 0.16, skin, ...k.at(-0.04, -0.12, s * 0.84), { sx: 0.7, sy: 1.15, sz: 0.55, sides: 7 });

  const e = k.eyes();
  const lid = shade(skin, 0.42);
  const wide = age === 'child' ? 0.135 : 0.125;
  for (const s of [-1, 1]) {
    const z = s * 0.33;
    e.ball(R, '#fbf0e2', ...k.on(-0.07, z, -0.06), { sx: 0.08, sy: wide * 0.95, sz: wide * 1.3, sides: 12 });
    e.ball(R, '#2a1408', ...k.on(-0.075, z, -0.022), { sx: 0.07, sy: wide * 0.92, sz: wide * 0.84, sides: 12 });
    e.ball(R * 0.026, '#ffffff', ...k.on(-0.04, z + 0.035, 0.05), { sides: 5 });
    // The upper lid, a soft dark line from corner to corner.
    tube(e, [k.on(-0.04, z - s * 0.18, 0.0), k.on(0.08, z, 0.03), k.on(-0.02, z + s * 0.19, -0.01)], R * 0.022, lid, { sides: 5 });
  }
  const f = k.fine();
  for (const s of [-1, 1]) {
    const lift = age === 'elder' ? 0.22 : 0.27;
    tube(f, [k.on(lift, s * 0.14, 0.012), k.on(lift + 0.045, s * 0.35, 0.022), k.on(lift - 0.005, s * 0.53, 0.004)],
      [R * 0.026, R * (gender === 'm' ? 0.045 : 0.03), R * 0.016], brow, { sides: 5 });
  }
  tube(f, [k.on(0.03, 0, -0.02), k.on(-0.18, 0, 0.055), k.on(-0.27, 0, 0.045)], [R * 0.035, R * 0.065, R * 0.07], mix(skin, '#ffd9b8', 0.1), { sides: 7 });
  const lip = mix(shade(skin, 0.8), '#b3433c', gender === 'f' ? 0.55 : 0.3);
  const smile = age === 'child' ? 0.075 : 0.04;
  tube(f, [k.on(-0.5 + smile, -0.22, 0), k.on(-0.535, 0, 0.012), k.on(-0.5 + smile, 0.22, 0)], [R * 0.016, R * 0.042, R * 0.016], lip, { sides: 5 });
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
      { sides: 7 });
  }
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
  const upper = H * 0.17;
  const fore = H * 0.155;
  return { H, R, headY, neck, hip, knee, shoulder, upper, fore, sw: H * look.shoulder, legW: H * (look.legs || 0.05), headX: look.stoop ? H * 0.015 : 0, skin: look.skin };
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
    loft(f, slice(rings, low + h * 0.12, low + h, 1.025), hem, {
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
    f.ball(H * 0.025, bare, H * 0.004, wrist - H * 0.026, fz, { sx: 1.0, sy: 1.35, sz: 0.62, sides: 9 });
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
    for (const i of [0, 1]) { arm[i] = 2.75 + Math.sin(clock * 9 + i) * 0.22; elbow[i] = 0.25; splay[i] = 0.42; }
    lift = Math.abs(Math.sin(clock * 7.5 + m.seed)) * d.H * 0.11;
    nod += 0.12;
    twist = Math.sin(clock * 7.5) * 0.1;
    turn = 0;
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
    named[upper].rotation.set((i ? -1 : 1) * splay[i], 0, arm[i] - lean * 0.6);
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
  m.body.position.y = drop + lift;
  for (const [i, foot] of [[0, 'footL'], [1, 'footR']]) named[foot].rotation.z = s.air ? 0 : -(thigh[i] + knee[i]) * (s.moving ? 0.7 : 1);
  // As the hips come down the cloth gathers and spreads, so a long hem never sinks into the floor.
  const room = (d.hip + drop - d.H * 0.035) / Math.max(0.01, d.hip - m.hem);
  const gather = clamp(room, 0.45, 1);
  named.skirt.scale.set(1 + (1 - gather) * 0.45, gather, 1 + (1 - gather) * 0.3);
  m.body.rotation.z = s.asleep ? -0.12 : 0;
}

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
    const next = `${!!s.moving}${!!s.run}${!!s.crouch}${!!s.air}${!!s.reach}${!!s.work}${!!s.carry}${!!s.asleep}${!!s.eat}${!!s.cheer}${s.act || ''}`;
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
  // Dalia: blue hood and pinafore over cream sleeves, two braids, a tool belt.
  dalia: () => ({
    look: { height: 1.25, head: 0.15, hip: 0.4, shoulder: 0.112, skin: '#cd9668', brow: '#4a2c14' },
    ghost: '#5fb0ff',
    dress(d) {
      const { H, R, hip, neck } = d;
      const blue = '#3f69b0';
      const t = torso(d, blue);
      arms(d, { sleeve: '#f3e6c8', cuff: '#4a74b8', bands: LEATHER });
      legs(d, { sandal: '#7a4a28' });
      skirt(d, '#e9dab4', { low: hip * 0.46, width: 0.13, depth: 0.1, folds: 8 });
      skirt(d, blue, { low: hip * 0.58, width: 0.15, depth: 0.115, folds: 7, hem: '#dcc47a', open: 0.34 });
      const f = d.part('torso', true);
      // The cream neck of the under-tunic.
      tube(f, [onRings(t, neck - H * 0.012, -1.1), onRings(t, neck - H * 0.085, 0), onRings(t, neck - H * 0.012, 1.1)], H * 0.016, '#f3e6c8', { sides: 6 });
      sash(d, t, LEATHER, { side: -1, wide: 0.018 });
      belt(d, t, LEATHER, { at: 0.15 });
      for (const [a, c] of [[0.62, '#c9a46a'], [0.98, '#a8b0b8'], [-0.7, '#8a5a30']]) {
        const [x, y, z] = onRings(t, hip + (neck - hip) * 0.1, a, 1.22);
        tube(d.part('torso'), [[x, y, z], [x + H * 0.014, y - H * 0.09, z * 1.06]], [H * 0.018, H * 0.014], c, { sides: 7 });
        d.part('torso', true).ball(H * 0.017, '#d8a23a', x, y + H * 0.012, z, { sides: 7 });
      }
      d.part('torso').block(H * 0.07, H * 0.1, H * 0.065, '#8a542c', -H * 0.02, hip + H * 0.03, H * 0.125, { bevel: 0.025 });
      d.part('torso', true).block(H * 0.074, H * 0.035, H * 0.07, '#a5682f', -H * 0.02, hip + H * 0.062, H * 0.126, { bevel: 0.01 });
      hair(d, '#5e3818', { line: 0.66, grow: 1.06 });
      veil(d, '#35579e', '#e2c468', { drop: -1.75, spread: 0.95 });
      const k = headKit(d);
      k.fine().block(R * 0.08, R * 0.22, R * 0.22, '#f0c84e', ...k.at(0.8, 0.82, 0), { rx: Math.PI / 4, rz: 0.55, bevel: 0.006 });
      for (const s of [-1, 1]) {
        braid(d, [k.at(0.5, 0.05, s * 0.86), k.at(0.62, -0.7, s * 0.84), k.at(0.72, -1.35, s * 0.7), k.at(0.82, -2.05, s * 0.55)], '#80512a', '#f0c24a');
      }
      return {};
    },
  }),
  // Neri: the smallest, a mane of long locs, a black coat edged in gold.
  neri: () => ({
    look: { height: 1.07, head: 0.158, hip: 0.4, shoulder: 0.105, skin: '#8a5438', brow: '#1e0e08' },
    ghost: '#d478e8',
    dress(d) {
      const { H, R, hip, neck } = d;
      const black = '#392a40';
      const gold = '#e8b23c';
      const t = torso(d, black);
      arms(d, { sleeve: black, cuff: gold, length: 'long', puff: 1.08 });
      legs(d, { sandal: '#4a2a18', wraps: '#c08a38' });
      skirt(d, '#8a7568', { low: hip * 0.56, width: 0.12, depth: 0.095, folds: 8 });
      skirt(d, black, { low: hip * 0.42, width: 0.19, depth: 0.15, folds: 7, hem: gold, open: 0.46, back: 0.025 });
      const f = d.part('torso', true);
      // A broad embroidered yoke and its pendant.
      loft(f, slice(t, neck - H * 0.075, neck - H * 0.012, 1.07), gold, { sides: 18 });
      loft(f, slice(t, neck - H * 0.062, neck - H * 0.044, 1.1), '#9a3a30', { sides: 18 });
      f.block(H * 0.02, H * 0.065, H * 0.065, '#f4c852', ...onRings(t, neck - H * 0.1, 0, 1.12), { rx: Math.PI / 4, bevel: 0.008 });
      belt(d, t, gold, { at: 0.2, tall: 0.05, buckle: '#9a3a30', tails: { at: -0.35 } });
      hair(d, '#24130c', { low: -0.55, line: 0.64, grow: 1.1 });
      const k = headKit(d);
      const b = d.part('head');
      const random = rng(17);
      for (let i = 0; i < 42; i++) {
        // Angle from the front; the face is left clear.
        const a = 1.12 + ((i * 0.618) % 1) * (TAU - 2.24);
        const up = 0.3 + random() * 0.74;
        const flat = Math.sqrt(Math.max(0.05, 1 - up * up * 0.8));
        const out = 1.2 + random() * 0.3;
        const drop = -0.55 - random() * 0.8;
        const path = [
          k.at(Math.cos(a) * flat * 0.9, up, Math.sin(a) * flat * 0.9),
          k.at(Math.cos(a) * out * 0.98 - 0.06, up * 0.76 + 0.06, Math.sin(a) * out),
          k.at(Math.cos(a) * (out + 0.18) - 0.1, (up + drop) * 0.42, Math.sin(a) * (out + 0.14)),
          k.at(Math.cos(a) * (out + 0.12) - 0.12, drop, Math.sin(a) * (out + 0.1)),
        ];
        tube(b, path, [R * 0.12, R * 0.125, R * 0.11, R * 0.075], i % 3 ? '#2c180e' : '#4c2e1c', { sides: 5 });
        if (i % 7 === 3) d.part('head', true).torus(R * 0.1, R * 0.045, gold, ...path[2], { rx: Math.PI / 2, sides: 8 });
      }
      const crown = d.part('head', true);
      const band = [];
      for (let i = 0; i <= 16; i++) {
        const a = (i / 16) * TAU;
        band.push(k.at(Math.cos(a) * 0.95 - 0.04, 0.58 + Math.cos(a) * 0.06, Math.sin(a) * 0.95));
      }
      tube(crown, band, R * 0.055, gold, { sides: 5 });
      crown.ball(R * 0.09, '#ffd45a', ...k.at(0.95, 0.58, 0), { sides: 7 });
      for (const s of [-1, 1]) crown.torus(R * 0.11, R * 0.03, gold, ...k.at(0.02, -0.42, s * 0.9), { sides: 10 });
      return {};
    },
  }),
  // Tobiah: big and round, shoulder-length curls, white tunic, brown sash, a great backpack.
  tobiah: (def) => ({
    look: { height: 1.4, head: 0.14, hip: 0.37, shoulder: 0.14, legs: 0.068, skin: '#c68a5c', brow: '#3a1c0a', gender: 'm' },
    ghost: '#ffa040',
    dress(d) {
      const { H, hip, neck } = d;
      const white = '#f7f0df';
      const t = torso(d, white, { girth: 1.22, belly: 0.025 });
      arms(d, { sleeve: white, cuff: def.color, puff: 1.3, bands: '#6a3c1e' });
      legs(d, { trousers: '#7a683c', sandal: '#5a3418' });
      skirt(d, white, { low: hip * 0.68, width: 0.19, depth: 0.145, folds: 6, waist: 1.35, hem: '#d9a43c' });
      belt(d, t, '#71401f', { at: 0.18, tall: 0.075, buckle: null, grow: 1.1, tails: { at: 0.55 } });
      sash(d, t, '#6a3c1e', { side: 1, wide: 0.034, from: 0.9, to: 0.24, grow: 1.08 });
      // The backpack, with a bedroll on top.
      const p = d.part('torso');
      const mid = hip + (neck - hip) * 0.55;
      const x = -H * 0.17;
      loft(p, [
        [mid - H * 0.16, H * 0.04, H * 0.08, x], [mid - H * 0.13, H * 0.085, H * 0.13, x - H * 0.01], [mid - H * 0.02, H * 0.105, H * 0.15, x - H * 0.02],
        [mid + H * 0.09, H * 0.09, H * 0.135, x], [mid + H * 0.14, H * 0.045, H * 0.09, x + H * 0.015],
      ], '#92582c', { sides: 16, cap: true });
      const roll = mid + H * 0.175;
      tube(p, [[x + H * 0.01, roll, -H * 0.15], [x + H * 0.01, roll, H * 0.15]], H * 0.046, '#c9ad76', { sides: 10, ends: 0.35 });
      const f = d.part('torso', true);
      for (const s of [-1, 1]) {
        f.torus(H * 0.049, H * 0.009, '#5a3016', x + H * 0.01, roll, s * H * 0.085, { sides: 12 });
        tube(f, [[x - H * 0.1, mid + H * 0.055, s * H * 0.065], [x - H * 0.128, mid - H * 0.05, s * H * 0.065]], H * 0.018, '#5a3016', { sides: 6, flat: 0.4 });
        f.block(H * 0.012, H * 0.026, H * 0.032, '#f0c24a', x - H * 0.133, mid - H * 0.02, s * H * 0.065, { bevel: 0.004 });
      }
      hair(d, '#5c3316', { low: -0.8, line: 0.68, grow: 1.1 });
      curls(d, ['#5c3316', '#744220', '#4c2810'], { count: 95, low: -1.15, size: 0.2, out: 1.1, clear: 1.12 });
      return { splay: 0.22 };
    },
  }),
  // Tirzah: green headscarf and dress, goggles pushed up, a side braid, an apron of tools.
  tirzah: (def) => ({
    look: { height: 1.21, head: 0.15, hip: 0.41, shoulder: 0.108, skin: '#d59e72', brow: '#2c1608' },
    ghost: '#a9d646',
    dress(d) {
      const { H, R, hip, neck } = d;
      const t = torso(d, def.color);
      arms(d, { sleeve: '#eaf0d8', cuff: def.color, bands: LEATHER });
      legs(d, { trousers: null, sandal: '#6a3c20', wraps: '#8a5a30' });
      const s0 = skirt(d, def.color, { low: hip * 0.52, width: 0.145, depth: 0.11, folds: 9, hem: '#c6da8c' });
      // A leather work apron hanging before her.
      const apron = d.part('skirt', true);
      const from = apron.count;
      loft(apron, slice(s0.rings, hip * 0.66, hip + H * 0.045, 1.1), '#a5672f', { sides: 10, span: () => 0.75 });
      d.soft(apron, from, s0.swing);
      const f = d.part('torso', true);
      loft(f, slice(t, neck - H * 0.06, neck - H * 0.012, 1.07), '#46591f', { sides: 18 });
      sash(d, t, '#8a5028', { side: 1, wide: 0.018 });
      belt(d, t, '#8a5028', { at: 0.15 });
      const bag = d.part('torso');
      bag.block(H * 0.085, H * 0.1, H * 0.07, '#9a5f2a', -H * 0.015, hip + H * 0.02, -H * 0.13, { bevel: 0.025 });
      f.block(H * 0.09, H * 0.035, H * 0.075, '#bd7c3a', -H * 0.015, hip + H * 0.058, -H * 0.131, { bevel: 0.01 });
      for (const [dx, c] of [[-0.03, '#b9c0c8'], [0.012, '#dcae52']]) {
        tube(f, [[H * dx, hip + H * 0.06, -H * 0.14], [H * (dx - 0.02), hip + H * 0.14, -H * 0.15]], H * 0.008, c, { sides: 5 });
        f.torus(H * 0.015, H * 0.007, c, H * (dx - 0.023), hip + H * 0.153, -H * 0.151, { sides: 8 });
      }
      hair(d, '#35190c', { line: 0.62, grow: 1.07 });
      veil(d, '#6e8130', '#d6e6a8', { drop: -1.15, spread: 0.84, high: 0.82 });
      const k = headKit(d);
      const g = k.fine();
      for (const s of [-1, 1]) {
        g.torus(R * 0.2, R * 0.065, '#e0ad40', ...k.at(0.89, 0.66, s * 0.28), { ry: Math.PI / 2 + s * 0.3, rx: -0.5, order: 'YXZ', sides: 12 });
        g.ball(R * 0.17, '#9ae0f0', ...k.at(0.87, 0.66, s * 0.28), { sx: 0.4, rz: 0.5, sides: 9 });
      }
      tube(g, [k.at(0.78, 0.66, -0.66), k.at(0.97, 0.66, -0.46)], R * 0.05, '#7a4a24', { sides: 5 });
      tube(g, [k.at(0.97, 0.66, 0.46), k.at(0.78, 0.66, 0.66)], R * 0.05, '#7a4a24', { sides: 5 });
      tube(g, [k.at(0.98, 0.66, -0.1), k.at(0.98, 0.66, 0.1)], R * 0.04, '#e0ad40', { sides: 5 });
      braid(d, [k.at(0.42, -0.2, 0.86), k.at(0.62, -0.9, 0.9), k.at(0.8, -1.55, 0.72), k.at(0.9, -2.2, 0.55)], '#4a2512', '#c6da8c');
      return {};
    },
  }),
  // Lucius: a Roman boy, light tunic with two red stripes, red cloak, short fair curls.
  lucius: (def) => ({
    look: { height: 1.27, head: 0.145, hip: 0.43, shoulder: 0.112, legs: 0.048, skin: '#e8b48a', brow: '#8a5a24', gender: 'm' },
    ghost: '#ff5a48',
    dress(d) {
      const { H, hip, neck, sw } = d;
      const white = '#f6eeda';
      const t = torso(d, white);
      arms(d, { sleeve: white, cuff: def.color });
      legs(d, { sandal: '#8a3a22', wraps: '#8a3a22' });
      const s0 = skirt(d, white, { low: hip * 0.64, width: 0.135, depth: 0.105, folds: 8, hem: def.color });
      for (const a of [-0.5, 0.5]) {
        const stripes = d.part('skirt', true);
        const from = stripes.count;
        tube(stripes, [1, 0.85, 0.7].map((k) => onRings(s0.rings, hip * k + H * 0.01, a, 1.09)), H * 0.013, def.color, { sides: 5, flat: 0.4 });
        d.soft(stripes, from, s0.swing);
        tube(d.part('torso', true), [0.2, 0.5, 0.75, 0.93].map((k) => onRings(t, hip + (neck - hip) * k, a, 1.05)), H * 0.013, def.color, { sides: 5, flat: 0.4 });
      }
      belt(d, t, '#a82c24', { at: 0.16 });
      // The cloak, pinned at one shoulder, which flies out when he runs.
      const c = d.part('cape');
      const top = neck - H * 0.012;
      const low = hip * 0.7;
      const cloak = [
        [low, H * 0.19, H * 0.2, -H * 0.03], [low + (top - low) * 0.3, H * 0.155, H * 0.18, -H * 0.012], [low + (top - low) * 0.62, H * 0.12, H * 0.165, 0],
        [top - H * 0.05, H * 0.095, sw * 1.34, 0], [top, H * 0.058, sw * 0.85, 0],
      ];
      const behind = (y) => (y > top - H * 0.04 ? 2.05 : 1.75);
      loft(c, cloak, '#c43426', { sides: 20, gap: behind, lining: 0.6, folds: { n: 11, depth: 0.08, shade: 0.18 } });
      loft(d.part('cape', true), slice(cloak, low + H * 0.006, low + H * 0.035, 1.03), '#eab640', { sides: 20, gap: behind, folds: { n: 11, depth: 0.075 } });
      const f = d.part('torso', true);
      tube(f, [onRings(t, neck - H * 0.02, 1.35), onRings(t, neck - H * 0.075, 0.2), onRings(t, neck - H * 0.04, -1.25)], H * 0.022, '#c43426', { sides: 6, flat: 0.6 });
      f.ball(H * 0.026, '#f5c646', ...onRings(t, neck - H * 0.035, 0.95, 1.14), { sides: 9 });
      const fair = '#d89c44';
      hair(d, fair, { low: -0.2, line: 0.66, grow: 1.08 });
      curls(d, [fair, '#eab55e', '#c88a34'], { count: 46, low: 0.12, size: 0.19, out: 1.0, seed: 7, clear: 0.75 });
      return { splay: 0.14 };
    },
  }),
};

export function kidModel(def) {
  const id = KIDS[def.id] ? def.id : 'dalia';
  const kid = KIDS[id](def);
  return person(kid.look, kid.ghost, kid.dress, Object.keys(KIDS).indexOf(id) * 1.7);
}

// ---------------------------------------------------------------------------
const SKINS = ['#c48a60', '#b57a50', '#cf9a70', '#a86e48'];
const MANTLES = ['#e8d8b0', '#c9a05a', '#8fa6ab', '#b9a87a', '#d7c3a6'];
const HAIR = ['#2e1708', '#3c2210', '#241008', '#4c2c14'];
const FEMALE = /savta|widow|tamar|aunt|imma|mother|cousin chloe|lady|sister|grandmother/i;
const pick = (list, n) => list[Math.abs(n) % list.length];

// Each grown-up gets their own mix of cloth, headwear and hair, settled by their name.
const FOLK = {
  woman: ({ color: c, seed, name }) => ({
    look: { height: 1.68, head: 0.119, hip: 0.47, shoulder: 0.103, brow: '#2c1608' },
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
    look: { height: 1.82, head: 0.113, hip: 0.47, shoulder: 0.128, legs: 0.052, brow: '#241004', gender: 'm' },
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
      look: { height: 1.55, head: 0.128, hip: 0.46, shoulder: girl ? 0.1 : 0.108, legs: 0.046, brow: '#2e1608', gender: girl ? 'f' : 'm' },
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
      look: { height: woman ? 1.52 : 1.6, head: 0.126, hip: 0.43, shoulder: 0.11, legs: 0.05, brow: '#c4beb4', age: 'elder', gender: woman ? 'f' : 'm', stoop: true },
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
