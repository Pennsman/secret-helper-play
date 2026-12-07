// Furniture, goods, hiding places, rugs and small decoration.
//
// Every builder draws one object centred on the origin, W long (local x) and D deep (local z),
// with its front toward +z. It receives p = { b, g, l, theme, r }: the solid builder, the
// builder for flames and other bright things, and the builder for pools of warm light.
// It returns the height of the object, so items and markers can sit on top of it.
import { CELL } from './mat.js?v=e2cfeb4';
import { shade } from './geo.js?v=e2cfeb4';
import { SQUARE } from './walls.js?v=e2cfeb4';
import { goat, fish } from './animals.js?v=e2cfeb4';

const WOOD = '#a4683a';
const WOOD_D = '#734625';
const WOOD_L = '#c58a50';
const IRON = '#575050';
const GOLD = '#dca83e';
const CLAY = '#c1704a';
const CLAY_L = '#d89c6c';
const CLAY_D = '#93533a';
const TEAL = '#4f8d86';
const BREAD = '#dd9f4a';
const STRAW = '#dfb956';
const LEAF = '#6f8d3c';
const LINEN = '#eee0c2';
const RED = '#a8453a';
const BLUE = '#3f6890';
const GREEN = '#5f7d3a';
const PURPLE = '#82405c';
const FLAME = '#ffd45a';

const wood = { cell: CELL.wood, bevel: 0.025 };
const rock = { cell: CELL.stone, bevel: 0.045 };
const pickFrom = (r, list) => list[Math.floor(r() * list.length)];

// ---------------------------------------------------------------------------
// Goods. s is the overall size.
const JAR = [[0, 0], [0.2, 0], [0.38, 0.18], [0.43, 0.42], [0.33, 0.68], [0.17, 0.8], [0.18, 0.87], [0.25, 0.94], [0.19, 0.95], [0, 0.9]];
const AMPHORA = [[0, 0], [0.08, 0], [0.2, 0.16], [0.3, 0.48], [0.27, 0.72], [0.12, 0.86], [0.09, 1.08], [0.16, 1.16], [0.11, 1.17], [0, 1.1]];
const BOWL = [[0, 0], [0.22, 0], [0.4, 0.12], [0.46, 0.25], [0.4, 0.25], [0.3, 0.12], [0, 0.1]];
const scaled = (profile, s) => profile.map(([r, h]) => [r * s, h * s]);

export function jar(b, x, y, z, s, color = CLAY) {
  b.lathe(scaled(JAR, s), color, x, y, z, { cell: CELL.plain });
  b.torus(0.37 * s, 0.028 * s, shade(color, 0.7), x, y + 0.5 * s, z, { rx: Math.PI / 2 });
  b.cyl(0.17 * s, 0.17 * s, 0.025 * s, '#4a2a18', x, y + 0.915 * s, z);
}
export function amphora(b, x, y, z, s, color = CLAY, o = {}) {
  b.lathe(scaled(AMPHORA, s), color, x, y, z, o);
  if (o.rx || o.rz) return;
  for (const side of [-1, 1]) b.torus(0.12 * s, 0.028 * s, color, x + side * 0.13 * s, y + 0.92 * s, z, { rz: side > 0 ? -Math.PI / 2 : Math.PI / 2, arc: Math.PI });
  b.torus(0.285 * s, 0.022 * s, '#7a3c28', x, y + 0.56 * s, z, { rx: Math.PI / 2 });
}
export function bowl(b, x, y, z, s, color = CLAY_L, fill = null, r = null) {
  b.lathe(scaled(BOWL, s), color, x, y, z);
  if (!fill) return;
  for (let i = 0; i < 5; i++) b.ball(0.11 * s, fill, x + (i ? Math.cos(i * 1.57) * 0.2 * s : 0), y + (i ? 0.19 : 0.26) * s, z + (i ? Math.sin(i * 1.57) * 0.2 * s : 0), { sides: 7 });
}
export function sack(b, x, y, z, s, color = '#c9ab74') {
  b.ball(0.32 * s, color, x, y + 0.27 * s, z, { sy: 0.95, cell: CELL.cloth });
  b.cyl(0.09 * s, 0.2 * s, 0.18 * s, color, x, y + 0.55 * s, z, { cell: CELL.cloth });
  b.torus(0.105 * s, 0.025 * s, '#7a5530', x, y + 0.62 * s, z, { rx: Math.PI / 2 });
  b.cyl(0.14 * s, 0.08 * s, 0.11 * s, color, x, y + 0.69 * s, z, { cell: CELL.cloth, sides: 7 });
}
export function basket(b, x, y, z, s, color = '#c09249') {
  b.cyl(0.36 * s, 0.27 * s, 0.4 * s, color, x, y + 0.2 * s, z, { cell: CELL.wicker, sides: 12 });
  for (const [h, rad] of [[0.06, 0.285], [0.4, 0.37]]) b.torus(rad * s, 0.035 * s, shade(color, 0.72), x, y + h * s, z, { rx: Math.PI / 2 });
}
export function loaf(b, x, y, z, s = 1) {
  b.ball(0.13 * s, BREAD, x, y + 0.05 * s, z, { sy: 0.45 });
  for (const i of [-1, 0, 1]) b.block(0.02 * s, 0.02 * s, 0.13 * s, '#f6cd80', x + i * 0.055 * s, y + 0.105 * s, z, { bevel: 0.006, ry: 0.5 });
}
function scrollRoll(b, x, y, z, len, ry = 0) {
  b.cyl(0.05, 0.05, len, LINEN, x, y + 0.05, z, { rz: Math.PI / 2, ry, order: 'YXZ' });
  b.cyl(0.056, 0.056, 0.04, RED, x, y + 0.05, z, { rz: Math.PI / 2, ry, order: 'YXZ' });
  for (const s of [-1, 1]) b.ball(0.028, WOOD_D, x + Math.cos(ry) * s * len * 0.56, y + 0.05, z - Math.sin(ry) * s * len * 0.56, { sides: 6 });
}
// A random thing that belongs on a shelf or a table.
function trinket(p, x, y, z, s = 1) {
  const { b, r } = p;
  const k = Math.floor(r() * 7);
  if (k === 0) jar(b, x, y, z, 0.28 * s, pickFrom(r, [CLAY, CLAY_L, CLAY_D]));
  else if (k === 1) amphora(b, x, y, z, 0.28 * s, pickFrom(r, [CLAY, CLAY_L, TEAL]));
  else if (k === 2) bowl(b, x, y, z, 0.28 * s, CLAY_L, pickFrom(r, ['#8c3350', '#d8932c', '#7a9a30', null]));
  else if (k === 3) basket(b, x, y, z, 0.34 * s);
  else if (k === 4) loaf(b, x, y, z, 1.1 * s);
  else if (k === 5) { for (let i = 0; i < 3; i++) b.stand(0.2 * s, 0.045, 0.18 * s, pickFrom(r, [RED, BLUE, LINEN, GOLD]), x, y + i * 0.047, z, { cell: CELL.cloth, bevel: 0.016, ry: (r() - 0.5) * 0.4 }); } else sack(b, x, y, z, 0.36 * s);
}

// In dark places only the lamps the rules know about may burn.
function flame(p, x, y, z, s = 1) {
  if (p.dark) return;
  p.g.ball(0.055 * s, '#ff9a28', x, y, z, { sy: 1.5, sides: 7 });
  p.g.ball(0.03 * s, '#fff2a8', x, y + 0.01, z + 0.03 * s, { sy: 1.6, sides: 6 });
}
function glowPool(p, x, z, size, color = '#ffae30') {
  if (p.dark) return;
  p.l.tile(x - size / 2, 0.016, z - size / 2, size, size, color, { uv: SQUARE });
}
function legs(b, w, d, h, color = WOOD_D, t = 0.12) {
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const x = sx * (w / 2 - t * 0.75);
      const z = sz * (d / 2 - t * 0.75);
      b.stand(t, h, t, color, x, 0, z, wood);
      b.stand(t * 1.35, t * 0.7, t * 1.35, color, x, h * 0.55, z, wood);
    }
  }
}
// A panelled wooden box front, as on the cupboards of the concept art.
function panels(b, w, h, y, z, count, color = WOOD_L) {
  const pw = w / count;
  for (let i = 0; i < count; i++) {
    const x = -w / 2 + pw * (i + 0.5);
    b.block(pw - 0.08, h, 0.04, color, x, y, z, wood);
    b.block(pw - 0.2, h - 0.12, 0.05, shade(color, 0.8), x, y, z, wood);
    b.ball(0.028, GOLD, x + pw * 0.22, y, z + 0.04, { sides: 6 });
  }
}
function woodenTable(b, w, d, h, color = WOOD) {
  const boards = Math.max(2, Math.round(d / 0.24));
  for (let i = 0; i < boards; i++) {
    b.block(w, 0.1, d / boards - 0.008, shade(color, 0.96 + (i % 2) * 0.1), 0, h - 0.05, -d / 2 + (d / boards) * (i + 0.5), { cell: CELL.wood, bevel: 0.022 });
  }
  b.block(w - 0.2, 0.1, d - 0.18, WOOD_D, 0, h - 0.14, 0, wood);
  legs(b, w - 0.06, d - 0.06, h - 0.1);
}
function wheel(b, x, y, z, r) {
  b.torus(r, 0.055, WOOD_D, x, y, z);
  for (let i = 0; i < 4; i++) b.block(r * 1.9, 0.05, 0.05, WOOD_L, x, y, z, { rz: (i * Math.PI) / 4, bevel: 0.012 });
  b.cyl(0.08, 0.08, 0.13, IRON, x, y, z, { rx: Math.PI / 2 });
}
function crate(b, x, y, z, s, ry = 0) {
  b.push(x, y, z, ry);
  b.stand(s * 0.9, s * 0.9, s * 0.9, WOOD, 0, 0.01, 0, wood);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.stand(s * 0.12, s * 0.94, s * 0.12, WOOD_D, sx * s * 0.42, 0, sz * s * 0.42, wood);
  for (const h of [0.04, 0.82]) {
    b.stand(s * 0.96, s * 0.1, s * 0.92, WOOD_L, 0, h * s, 0, wood);
  }
  for (const f of [-1, 1]) {
    b.block(s * 1.04, s * 0.09, s * 0.04, WOOD_D, 0, s * 0.47, f * s * 0.455, { rz: f * 0.74, bevel: 0.012 });
    b.block(s * 0.04, s * 0.09, s * 1.04, WOOD_D, f * s * 0.455, s * 0.47, 0, { rx: f * 0.74, bevel: 0.012 });
  }
  b.pop();
}
function barrelShape(b, x, y, z, s) {
  b.lathe(scaled([[0, 0], [0.34, 0], [0.42, 0.22], [0.45, 0.45], [0.42, 0.68], [0.34, 0.9], [0, 0.9]], s), WOOD, x, y, z, { cell: CELL.wood, sides: 14 });
  for (const [h, rad] of [[0.12, 0.395], [0.32, 0.445], [0.6, 0.445], [0.8, 0.39]]) b.torus(rad * s, 0.024 * s, IRON, x, y + h * s, z, { rx: Math.PI / 2 });
  b.cyl(0.3 * s, 0.3 * s, 0.03, WOOD_L, x, y + 0.915 * s, z, { cell: CELL.wood, sides: 14 });
}
function clump(b, x, y, z, rad, color, r, n = 7) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const out = i ? rad * 0.62 : 0;
    b.lump(rad * (i ? 0.58 : 0.82), shade(color, 0.86 + r() * 0.34), x + Math.cos(a) * out, y + (r() - 0.35) * rad * 0.5 + (i ? 0 : rad * 0.3), z + Math.sin(a) * out, { cell: CELL.leaf, ry: r() * 3, rx: r() });
  }
}
// A ring of dressed stones, for wells and basins.
function stoneRing(p, radius, height, thick, y = 0) {
  const { b, theme, r } = p;
  const n = Math.max(8, Math.round(radius * 12));
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const len = (Math.PI * 2 * radius) / n;
    b.block(len - 0.02, height - 0.02, thick, shade(theme.wall, 0.94 + r() * 0.14), Math.cos(a) * radius, y + height / 2, Math.sin(a) * radius, { ry: -a + Math.PI / 2, ...rock });
    b.block(len + 0.015, 0.1, thick + 0.08, shade(theme.cap, 0.95 + r() * 0.09), Math.cos(a) * radius, y + height + 0.04, Math.sin(a) * radius, { ry: -a + Math.PI / 2, ...rock });
  }
}

// ---------------------------------------------------------------------------
export const FURNITURE = {
  oven(p, w, d) {
    const { b, theme } = p;
    const s = Math.min(w, d);
    b.stand(w * 0.96, 0.34, d * 0.96, shade(theme.wall, 0.9), 0, 0, 0, rock);
    b.stand(w * 0.99, 0.08, d * 0.99, theme.cap, 0, 0.34, 0, rock);
    b.dome(0.42 * s, '#cf9668', 0, 0.42, -0.04, { arc: 0.5, sy: 1.35, cell: CELL.stone });
    b.cyl(0.09, 0.13, 0.26, '#b87c52', 0, 1.03 * s + 0.02, -0.14, { cell: CELL.stone });
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (i / 5);
      b.block(0.12, 0.11, 0.14, i % 2 ? '#c76a44' : '#dc9160', Math.cos(a) * 0.2, 0.46 + Math.sin(a) * 0.22, 0.38 * s, { rz: a - Math.PI / 2, ...rock });
    }
    b.cyl(0.17, 0.17, 0.05, '#2a1408', 0, 0.47, 0.36 * s, { rx: Math.PI / 2 });
    flame(p, -0.05, 0.48, 0.39 * s, 1.3);
    flame(p, 0.07, 0.46, 0.38 * s, 0.9);
    glowPool(p, 0, d * 0.6, 2.2, '#ff8a1e');
    return 1.1;
  },
  trough(p, w, d) {
    const { b } = p;
    legs(b, w * 0.9, d * 0.7, 0.32);
    b.stand(w * 0.9, 0.08, d * 0.64, WOOD, 0, 0.3, 0, wood);
    for (const s of [-1, 1]) {
      b.block(w * 0.96, 0.2, 0.08, WOOD_L, 0, 0.45, s * d * 0.33, { ...wood, rx: s * 0.25 });
      b.block(0.08, 0.2, d * 0.66, WOOD_L, s * w * 0.45, 0.45, 0, { ...wood, rz: -s * 0.25 });
    }
    b.ball(0.26, '#f2e0b4', -w * 0.1, 0.43, 0, { sx: w * 1.15, sy: 0.5 });
    b.cyl(0.04, 0.04, 0.55, WOOD_D, w * 0.22, 0.6, 0, { rz: 1.35, ry: 0.5, order: 'YXZ' });
    return 0.6;
  },
  shelf(p, w, d) {
    const { b, r } = p;
    const W = w - 0.08;
    const D = Math.min(0.74, d - 0.16);
    const H = 1.52;
    const z = -(d - D) / 2 + 0.07;
    b.push(0, 0, z);
    b.stand(W - 0.06, H - 0.1, 0.06, WOOD_D, 0, 0.04, -D / 2 + 0.04, wood);
    const bays = Math.max(1, Math.round(W));
    for (let i = 0; i <= bays; i++) b.stand(0.1, H, D, WOOD, -W / 2 + 0.05 + ((W - 0.1) / bays) * i, 0, 0, wood);
    for (const y of [0.06, 0.55, 1.02]) {
      b.stand(W, 0.07, D, WOOD_L, 0, y, 0, wood);
      for (let i = 0; i < bays; i++) {
        const cx = -W / 2 + (W / bays) * (i + 0.5);
        const span = W / bays - 0.3;
        for (const off of [-0.5, 0.5]) trinket(p, cx + off * span * 0.75 + (r() - 0.5) * 0.08, y + 0.07, (r() - 0.35) * D * 0.4, 0.95);
      }
    }
    b.stand(W + 0.08, 0.1, D + 0.08, WOOD_L, 0, H - 0.02, 0, wood);
    for (let i = 0; i < bays; i++) trinket(p, -W / 2 + (W / bays) * (i + 0.5) + (r() - 0.5) * 0.3, H + 0.08, 0, 1.05);
    b.pop();
    return H + 0.4;
  },
  table(p, w, d) {
    const { b, r } = p;
    woodenTable(b, w * 0.94, d * 0.82, 0.62);
    b.stand(w * 0.45, 0.012, d * 0.86, RED, (r() - 0.5) * 0.2, 0.622, 0, { cell: CELL.cloth, bevel: 0.004 });
    const n = Math.max(2, Math.round(w * d * 2));
    for (let i = 0; i < n; i++) {
      const x = -w * 0.34 + (w * 0.68 * (i + 0.5)) / n;
      trinket(p, x, 0.63, (i % 2 ? 1 : -1) * d * 0.15 * r() * 1.6, 0.85);
    }
    return 0.9;
  },
  mill(p) {
    const { b } = p;
    b.cyl(0.46, 0.49, 0.26, '#b7a98e', 0, 0.13, 0, { cell: CELL.stone, sides: 16 });
    b.cyl(0.4, 0.42, 0.06, '#efe0b8', 0, 0.28, 0, { sides: 16 });
    b.cyl(0.32, 0.34, 0.22, '#a3957c', 0, 0.42, 0, { cell: CELL.stone, sides: 16 });
    b.cyl(0.11, 0.11, 0.04, '#5a4a38', 0, 0.54, 0);
    b.cyl(0.035, 0.035, 0.34, WOOD, 0.21, 0.66, 0.04);
    b.ball(0.06, WOOD_L, 0.21, 0.84, 0.04);
    bowl(b, -0.3, 0, 0.34, 0.45, CLAY, '#e8c466');
    return 0.8;
  },
  loom(p, w, d) {
    const { b } = p;
    const W = w - 0.14;
    const z = -d * 0.18;
    for (const s of [-1, 1]) {
      b.stand(0.13, 1.5, 0.13, WOOD, s * (W / 2 - 0.07), 0, z, wood);
      b.stand(0.18, 0.1, 0.6, WOOD_D, s * (W / 2 - 0.07), 0, z + 0.1, wood);
    }
    for (const y of [0.3, 1.46]) b.cyl(0.07, 0.07, W + 0.1, WOOD_L, 0, y, z, { rz: Math.PI / 2, cell: CELL.wood });
    for (let x = -W / 2 + 0.18; x < W / 2 - 0.14; x += 0.075) b.block(0.018, 0.55, 0.018, LINEN, x, 1.15, z + 0.02, { bevel: 0.004 });
    const stripes = [RED, GOLD, BLUE, LINEN, RED, GREEN];
    stripes.forEach((c, i) => b.block(W - 0.32, 0.098, 0.045, c, 0, 0.4 + i * 0.1, z + 0.02, { cell: CELL.cloth, bevel: 0.01 }));
    b.cyl(0.025, 0.025, W - 0.16, WOOD_D, 0, 1.02, z + 0.09, { rz: Math.PI / 2 });
    basket(b, W * 0.28, 0, d * 0.22, 0.6);
    for (const [x, c] of [[0.22, RED], [0.34, BLUE]]) b.ball(0.08, c, W * x, 0.27, d * 0.22);
    return 1.55;
  },
  pillar(p, w, d) {
    const { b, theme } = p;
    const s = Math.min(w, d);
    b.stand(0.74 * s, 0.14, 0.74 * s, shade(theme.cap, 0.9), 0, 0, 0, rock);
    b.stand(0.62 * s, 0.1, 0.62 * s, theme.cap, 0, 0.14, 0, rock);
    for (let i = 0; i < 4; i++) b.cyl(0.215 * s, 0.23 * s, 0.31, shade(theme.cap, i % 2 ? 0.97 : 1.04), 0, 0.4 + i * 0.32, 0, { cell: CELL.stone, sides: 14 });
    b.torus(0.25 * s, 0.05, theme.cap, 0, 1.55, 0, { rx: Math.PI / 2 });
    b.stand(0.6 * s, 0.09, 0.6 * s, theme.cap, 0, 1.57, 0, rock);
    b.stand(0.78 * s, 0.13, 0.78 * s, shade(theme.cap, 1.04), 0, 1.66, 0, rock);
    return 1.8;
  },
  bed(p, w, d) {
    const { b, r } = p;
    // The head of the bed is at the low end of local x.
    const W = w - 0.1;
    const D = d - 0.14;
    legs(b, W, D, 0.42, WOOD_D, 0.14);
    b.stand(W, 0.14, D, WOOD, 0, 0.24, 0, wood);
    b.stand(W - 0.1, 0.15, D - 0.1, LINEN, 0, 0.37, 0, { cell: CELL.cloth, bevel: 0.06 });
    const cover = pickFrom(r, [RED, BLUE, PURPLE]);
    b.stand(W * 0.66, 0.08, D - 0.04, cover, W * 0.15, 0.5, 0, { cell: CELL.cloth, bevel: 0.035 });
    for (const x of [-0.04, 0.3]) b.stand(0.07, 0.085, D - 0.03, GOLD, W * x, 0.502, 0, { bevel: 0.01 });
    b.stand(0.36, 0.13, D * 0.7, '#f7eed8', -W / 2 + 0.3, 0.51, 0, { cell: CELL.cloth, bevel: 0.06 });
    b.stand(0.12, 0.66, D + 0.04, WOOD_D, -W / 2 + 0.04, 0.1, 0, wood);
    b.stand(0.14, 0.09, D + 0.08, WOOD_L, -W / 2 + 0.04, 0.76, 0, wood);
    return 0.75;
  },
  chest(p, w, d) {
    const { b } = p;
    const W = w - 0.16;
    const D = Math.min(0.66, d - 0.2);
    b.stand(W, 0.42, D, WOOD, 0, 0.04, 0, wood);
    b.cyl(D / 2, D / 2, W, WOOD_L, 0, 0.46, 0, { rz: Math.PI / 2, sx: 0.55, cell: CELL.wood, sides: 14 });
    for (const s of [-0.34, 0, 0.34]) {
      b.stand(0.08, 0.45, D + 0.025, IRON, s * W, 0.03, 0, { bevel: 0.012 });
      b.cyl(D / 2 + 0.012, D / 2 + 0.012, 0.08, IRON, s * W, 0.46, 0, { rz: Math.PI / 2, sx: 0.57, sides: 14 });
    }
    b.block(0.15, 0.17, 0.05, GOLD, 0, 0.42, D / 2 + 0.03);
    legs(b, W + 0.05, D + 0.05, 0.1);
    return 0.65;
  },
  lampstand(p) {
    const { b } = p;
    b.cyl(0.2, 0.26, 0.08, '#b98a3a', 0, 0.04, 0);
    b.cyl(0.04, 0.06, 1.4, '#c99a44', 0, 0.74, 0);
    for (const y of [0.3, 0.8, 1.22]) b.ball(0.085, '#d9ab52', 0, y, 0, { sy: 0.7 });
    b.cyl(0.22, 0.1, 0.09, '#d9ab52', 0, 1.45, 0);
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + 0.5;
      b.ball(0.09, CLAY, Math.cos(a) * 0.17, 1.52, Math.sin(a) * 0.17, { sy: 0.6 });
      flame(p, Math.cos(a) * 0.21, 1.64, Math.sin(a) * 0.21, 1.1);
    }
    glowPool(p, 0, 0, 3.2);
    return 1.75;
  },
  sacks(p, w, d) {
    const { b, r } = p;
    for (let j = 0; j < d; j++) {
      for (let i = 0; i < w; i++) {
        const x = i - (w - 1) / 2;
        const z = j - (d - 1) / 2;
        sack(b, x - 0.17, 0, z - 0.12, 1.05, shade('#cbac74', 0.9 + r() * 0.15));
        sack(b, x + 0.22, 0, z + 0.14, 0.85 + r() * 0.15, shade('#b9986a', 0.9 + r() * 0.15));
      }
    }
    return 0.8;
  },
  bench(p, w, d) {
    const { b, theme } = p;
    const D = Math.min(0.6, d - 0.2);
    for (const s of [-1, 1]) b.stand(0.22, 0.3, D - 0.08, shade(theme.wall, 0.95), s * (w / 2 - 0.27), 0, 0, rock);
    b.stand(w - 0.08, 0.13, D, theme.cap, 0, 0.3, 0, rock);
    b.stand(w * 0.42, 0.05, D - 0.1, BLUE, -w * 0.16, 0.43, 0, { cell: CELL.cloth, bevel: 0.02 });
    return 0.5;
  },
  cistern(p, w, d) {
    const { b, g } = p;
    const s = Math.min(w, d);
    stoneRing(p, s * 0.4, 0.36, 0.22);
    b.cyl(s * 0.36, s * 0.36, 0.05, '#35707c', 0, 0.24, 0, { sides: 20 });
    g.torus(s * 0.17, 0.014, '#b9eae2', -s * 0.07, 0.275, 0.02, { rx: Math.PI / 2, arc: 2.6 });
    g.torus(s * 0.08, 0.012, '#d8f6ee', s * 0.11, 0.275, -0.1, { rx: Math.PI / 2, arc: 3.4 });
    jar(b, w / 2 - 0.2, 0, d / 2 - 0.2, 0.46, CLAY_L);
    return 0.55;
  },
  olive(p) {
    const { b, r } = p;
    stoneRing(p, 0.38, 0.14, 0.12);
    b.cyl(0.33, 0.33, 0.04, '#8a6440', 0, 0.12, 0, { cell: CELL.earthA });
    b.cyl(0.14, 0.24, 0.75, '#80603e', 0, 0.45, 0, { sides: 7, cell: CELL.wood });
    b.cyl(0.08, 0.14, 0.75, '#80603e', 0.2, 1.05, 0.05, { sides: 6, rz: -0.55, cell: CELL.wood });
    b.cyl(0.07, 0.12, 0.7, '#755636', -0.17, 1.1, -0.05, { sides: 6, rz: 0.5, cell: CELL.wood });
    clump(b, 0.45, 1.5, 0.12, 0.45, '#8a9a56', r);
    clump(b, -0.38, 1.55, -0.14, 0.42, '#7d9050', r);
    clump(b, 0.02, 1.85, 0.02, 0.52, '#96a65e', r);
    return 2.3;
  },
  manger(p, w, d) {
    const { b, r } = p;
    const W = w - 0.1;
    for (const s of [-1, 1]) {
      for (const f of [-1, 1]) b.block(0.09, 0.52, 0.09, WOOD_D, s * (W / 2 - 0.08), 0.22, f * 0.14, { ...wood, rx: -f * 0.45 });
      b.block(W, 0.24, 0.07, WOOD, 0, 0.45, s * 0.24, { ...wood, rx: s * 0.4 });
      b.block(0.08, 0.25, 0.5, WOOD_L, s * (W / 2 - 0.02), 0.45, 0, wood);
    }
    b.stand(W - 0.1, 0.1, 0.3, WOOD_D, 0, 0.32, 0, wood);
    for (let i = 0; i < w * 9; i++) b.cyl(0.012, 0.012, 0.3, shade(STRAW, 0.85 + r() * 0.3), -W / 2 + 0.12 + r() * (W - 0.24), 0.53 + r() * 0.05, (r() - 0.5) * 0.25, { rz: Math.PI / 2, ry: r() * 3, order: 'YXZ', sides: 4 });
    return 0.65;
  },
  workbench(p, w, d) {
    const { b } = p;
    const D = Math.min(0.76, d - 0.14);
    b.push(0, 0, -(d - D) / 2 + 0.07);
    woodenTable(b, w - 0.1, D, 0.66, WOOD_L);
    b.stand(w - 0.3, 0.07, D - 0.16, WOOD_D, 0, 0.2, 0, wood);
    for (let i = 0; i < w; i++) crate(b, i - (w - 1) / 2 - 0.12, 0.27, 0, 0.26, i);
    b.stand(0.2, 0.17, 0.16, '#8a8f96', -w / 2 + 0.3, 0.66, 0.02, { bevel: 0.03 });
    b.cyl(0.028, 0.028, 0.42, WOOD_D, -w / 2 + 0.75, 0.7, 0.06, { rz: Math.PI / 2, ry: 0.5, order: 'YXZ' });
    b.block(0.13, 0.09, 0.2, IRON, -w / 2 + 0.93, 0.71, -0.03, { ry: 0.5 });
    b.block(0.5, 0.012, 0.09, '#b9bcc2', w / 2 - 0.75, 0.67, 0.18, { ry: -0.25, bevel: 0.004 });
    b.torus(0.1, 0.022, IRON, w / 2 - 0.4, 0.685, -0.05, { rx: Math.PI / 2 });
    jar(b, w / 2 - 0.22, 0.66, -D / 2 + 0.18, 0.28, TEAL);
    for (let i = 0; i < w * 3; i++) b.block(0.12, 0.015, 0.05, '#e8c48a', -w / 2 + 0.3 + i * 0.28, 0.01, D / 2 + 0.08 * (i % 2), { ry: i * 1.9, bevel: 0.004 });
    b.pop();
    return 0.95;
  },
  well(p, w, d) {
    const { b } = p;
    const s = Math.min(w, d);
    const R = s * 0.36;
    stoneRing(p, R, 0.5, 0.22);
    b.cyl(R - 0.08, R - 0.08, 0.04, '#1f4450', 0, 0.36, 0, { sides: 18 });
    p.g.torus(R * 0.4, 0.012, '#8fd0d0', 0.05, 0.39, 0.03, { rx: Math.PI / 2, arc: 3 });
    for (const side of [-1, 1]) b.stand(0.13, 1.5, 0.13, WOOD, side * (R + 0.1), 0, 0, wood);
    b.cyl(0.07, 0.07, R * 2 + 0.5, WOOD_L, 0, 1.36, 0, { rz: Math.PI / 2, cell: CELL.wood });
    b.cyl(0.095, 0.095, 0.2, '#c9a76c', 0, 1.36, 0, { rz: Math.PI / 2, cell: CELL.cloth });
    b.cyl(0.014, 0.014, 0.52, '#c9a76c', 0.02, 1.07, 0.06, { sides: 5 });
    b.cyl(0.15, 0.11, 0.2, WOOD_D, 0.02, 0.76, 0.06, { cell: CELL.wood });
    b.torus(0.14, 0.016, IRON, 0.02, 0.8, 0.06, { rx: Math.PI / 2 });
    jar(b, w / 2 - 0.2, 0, d / 2 - 0.22, 0.45);
    return 1.5;
  },
  cart(p, w, d) {
    const { b } = p;
    const W = w - 0.35;
    const D = Math.min(0.78, d - 0.2);
    b.stand(W, 0.09, D, WOOD, 0.1, 0.4, 0, wood);
    for (const s of [-1, 1]) {
      b.stand(W, 0.18, 0.07, WOOD_L, 0.1, 0.49, s * (D / 2 - 0.035), wood);
      wheel(b, 0.14, 0.33, s * (D / 2 + 0.07), 0.29);
      b.block(0.55, 0.06, 0.06, WOOD_D, -w / 2 + 0.28, 0.35, s * 0.2, { rz: 0.3, ...wood });
    }
    b.stand(0.07, 0.18, D, WOOD_L, 0.1 + W / 2 - 0.035, 0.49, 0, wood);
    for (let i = 0; i < w; i++) sack(b, -W / 2 + 0.42 + i * 0.5, 0.49, (i % 2) * 0.14 - 0.07, 0.72);
    basket(b, W / 2 - 0.18, 0.49, 0, 0.52);
    for (let i = 0; i < 4; i++) b.ball(0.07, i % 2 ? '#d8892a' : '#a33a44', W / 2 - 0.18 + Math.cos(i * 1.6) * 0.07, 0.72, Math.sin(i * 1.6) * 0.07, { sides: 7 });
    return 1;
  },
  palm(p) {
    const { b, r } = p;
    b.cyl(0.34, 0.4, 0.07, '#a87c4c', 0, 0.035, 0, { cell: CELL.earthA, sides: 12 });
    let x = 0;
    for (let i = 0; i < 6; i++) {
      x = Math.sin(i * 0.38) * 0.13;
      b.cyl(0.14 - i * 0.008, 0.115 - i * 0.008, 0.4, shade('#a57a4a', i % 2 ? 0.88 : 1.05), x, 0.24 + i * 0.37, 0, { sides: 8, cell: CELL.wood });
    }
    const top = 2.38;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + r() * 0.3;
      const color = shade(LEAF, 0.9 + r() * 0.35);
      let reach = 0;
      let y = top;
      for (let k = 0; k < 3; k++) {
        const drop = 0.25 - k * 0.42;
        const len = 0.38;
        reach += (Math.cos(drop) * len) / (k ? 1 : 2);
        y += Math.sin(drop) * len * (k ? 1 : 0.5);
        b.ball(1, color, x + Math.cos(a) * reach, y, Math.sin(a) * reach, { sx: len * 0.62, sy: 0.022, sz: 0.12 - k * 0.025, ry: -a, rz: drop, order: 'YZX', cell: CELL.leaf, sides: 7 });
        reach += k ? 0 : (Math.cos(drop) * len) / 2;
      }
    }
    for (let i = 0; i < 5; i++) b.ball(0.085, '#c4742a', x + Math.cos(i * 1.4) * 0.13, top - 0.14 - (i % 2) * 0.07, Math.sin(i * 1.4) * 0.13, { sides: 7 });
    b.ball(0.17, '#8a9a42', x, top + 0.02, 0, { cell: CELL.leaf });
    return 2.6;
  },
  stall(p, w, d) {
    const { b, r } = p;
    const W = w - 0.08;
    const D = d - 0.22;
    woodenTable(b, W, D, 0.62);
    b.block(W - 0.04, 0.34, 0.04, pickFrom(r, [RED, BLUE, GREEN]), 0, 0.38, D / 2, { cell: CELL.cloth, bevel: 0.01 });
    const fruit = ['#a8344e', '#e09a2c', '#7fa032', '#d9c24a'];
    for (let i = 0; i < w * 3; i++) {
      const x = -W / 2 + 0.2 + (i * (W - 0.4)) / Math.max(1, w * 3 - 1);
      const z = (i % 2 ? 1 : -1) * D * 0.18;
      bowl(b, x, 0.62, z, 0.36, WOOD_L, fruit[i % 4]);
    }
    for (const s of [-1, 1]) {
      b.stand(0.08, 1.62, 0.08, WOOD_D, s * (W / 2 - 0.05), 0, -D / 2, wood);
    }
    const stripes = Math.max(4, Math.round(W * 4));
    const cloth = pickFrom(r, [RED, BLUE, '#b5762a']);
    for (let i = 0; i < stripes; i++) {
      const x = -W / 2 + (W / stripes) * (i + 0.5);
      // The awning stays over the back, so the goods and anyone behind can still be seen.
      b.block(W / stripes - 0.004, 0.035, 0.5, i % 2 ? LINEN : cloth, x, 1.58, -D / 2 + 0.1, { rx: 0.34, cell: CELL.cloth, bevel: 0.008 });
      b.cyl(W / stripes / 2, 0.012, 0.13, i % 2 ? LINEN : cloth, x, 1.43, -D / 2 + 0.35, { sides: 6, sz: 0.2 });
    }
    return 0.95;
  },
  heap(p, w, d) {
    const { b, r, theme } = p;
    for (let i = 0; i < w * d * 11; i++) {
      const x = (r() - 0.5) * (w - 0.4);
      const z = (r() - 0.5) * (d - 0.4);
      const s = 0.1 + r() * 0.17;
      const high = Math.max(0, 0.24 - Math.hypot(x / w, z / d) * 0.6);
      b.lump(s, pickFrom(r, ['#8d7a62', '#a68f70', shade(theme.wall, 0.82), '#756450']), x, s * 0.4 + high, z, { detail: 0, ry: r() * 3, rx: r(), sy: 0.7, cell: CELL.rock });
    }
    amphora(b, w * 0.12, 0.2, d * 0.1, 0.45, CLAY_D, { rz: 1.3 });
    return 0.55;
  },
  // A decorative house front.
  door(p, w, d) {
    const { b, theme, r } = p;
    const z = -d / 2 + 0.3;
    const half = w / 2 - 0.13;
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.stand(i % 2 ? 0.24 : 0.29, 0.34, 0.46, shade(theme.wall, 0.95 + r() * 0.1), s * half, i * 0.35, z, rock);
    const inner = half - 0.14;
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * ((i + 0.5) / 9);
      b.block(Math.max(0.17, inner * 0.46), 0.22, 0.46, shade(theme.cap, i % 2 ? 0.93 : 1.04), Math.cos(a) * (inner + 0.12), 1.38 + Math.sin(a) * 0.4, z, { rz: Math.atan2(0.4 * Math.cos(a), -(inner + 0.12) * Math.sin(a)) - Math.PI, ...rock });
    }
    const n = Math.max(3, Math.round((inner * 2) / 0.2));
    for (let i = 0; i < n; i++) {
      const u = -inner + ((inner * 2) / n) * (i + 0.5);
      b.stand((inner * 2) / n - 0.012, 1.38 + 0.34 * Math.sqrt(Math.max(0.05, 1 - (u / (inner + 0.03)) ** 2)), 0.12, shade('#8c5730', 0.9 + r() * 0.22), u, 0, z, wood);
    }
    for (const y of [0.4, 1.12]) b.block(inner * 1.96, 0.08, 0.15, IRON, 0, y, z, { bevel: 0.015 });
    b.torus(0.085, 0.02, GOLD, inner * 0.45, 0.75, z + 0.1);
    b.stand(w - 0.3, 0.09, 0.5, theme.cap, 0, 0, z + 0.4, rock);
    jar(b, -w / 2 + 0.22, 0, d / 2 - 0.18, 0.34, CLAY_D);
    return 1.9;
  },
  amphorae(p, w, d) {
    const { b, r } = p;
    for (let j = 0; j < d; j++) {
      for (let i = 0; i < w; i++) {
        const x = i - (w - 1) / 2;
        const z = j - (d - 1) / 2;
        amphora(b, x - 0.2, 0, z - 0.2, 0.92 + r() * 0.12, CLAY);
        amphora(b, x + 0.24, 0, z - 0.1, 0.75 + r() * 0.12, CLAY_L);
        amphora(b, x - 0.02, 0, z + 0.24, 0.68 + r() * 0.1, CLAY_D);
      }
    }
    b.stand(w - 0.12, 0.08, d - 0.12, WOOD_D, 0, 0, 0, wood);
    return 1.15;
  },
  crates(p, w, d) {
    const { b, r } = p;
    for (let j = 0; j < d; j++) {
      for (let i = 0; i < w; i++) {
        const x = i - (w - 1) / 2;
        const z = j - (d - 1) / 2;
        crate(b, x, 0, z, 0.8, (r() - 0.5) * 0.18);
        if ((i + j) % 2 === 0) {
          if (r() < 0.55) crate(b, x - 0.05, 0.75, z - 0.05, 0.52, r());
          else sack(b, x, 0.74, z, 0.7);
        } else trinket(p, x, 0.76, z, 1.2);
      }
    }
    return 1.25;
  },
  barrel(p, w, d) {
    const { b } = p;
    for (let j = 0; j < d; j++) {
      for (let i = 0; i < w; i++) barrelShape(b, i - (w - 1) / 2, 0, j - (d - 1) / 2, 0.95);
    }
    return 0.95;
  },
  counter(p, w, d) {
    const { b, r } = p;
    const W = w - 0.08;
    const D = Math.min(0.74, d - 0.16);
    b.stand(W, 0.66, D - 0.1, WOOD, 0, 0.05, 0, wood);
    b.stand(W + 0.02, 0.08, D - 0.06, WOOD_D, 0, 0, 0, wood);
    const n = Math.max(2, Math.round(W / 0.5));
    for (const f of [-1, 1]) panels(b, W - 0.08, 0.42, 0.39, f * (D / 2 - 0.045), n);
    b.stand(W + 0.06, 0.09, D, WOOD_L, 0, 0.7, 0, wood);
    for (let i = 0; i < n; i++) trinket(p, -W / 2 + (W / n) * (i + 0.5), 0.79, (r() - 0.5) * 0.15, 0.9);
    return 1.05;
  },
  desk(p, w, d) {
    const { b } = p;
    const W = w - 0.14;
    const D = Math.min(0.76, d - 0.16);
    woodenTable(b, W, D, 0.62);
    b.stand(0.42, 0.016, 0.3, '#f4e6c4', -W * 0.08, 0.622, 0.05, { ry: 0.15, bevel: 0.004 });
    for (let i = 0; i < 4; i++) b.block(0.3, 0.004, 0.014, '#6a4a2c', -W * 0.08, 0.642, -0.03 + i * 0.055, { ry: 0.15, bevel: 0 });
    scrollRoll(b, W * 0.26, 0.62, -0.1, 0.34, 0.8);
    scrollRoll(b, W * 0.3, 0.62, 0.14, 0.3, -0.3);
    b.cyl(0.055, 0.065, 0.1, '#33261e', -W * 0.34, 0.67, -0.12);
    b.cyl(0.008, 0.008, 0.28, LINEN, -W * 0.34, 0.83, -0.12, { rz: -0.35 });
    b.ball(0.085, CLAY, -W * 0.36, 0.66, 0.18, { sy: 0.6 });
    flame(p, -W * 0.33, 0.75, 0.18);
    glowPool(p, -W * 0.3, 0.1, 1.9);
    return 0.9;
  },
  fountain(p, w, d) {
    const { b, g, theme } = p;
    const s = Math.min(w, d);
    stoneRing(p, s * 0.4, 0.26, 0.18);
    b.cyl(s * 0.37, s * 0.37, 0.05, '#4d9ea4', 0, 0.2, 0, { sides: 20 });
    b.cyl(0.1, 0.17, 0.62, theme.cap, 0, 0.5, 0, { cell: CELL.stone });
    b.lathe(scaled(BOWL, s * 0.46), theme.cap, 0, 0.78, 0, { sides: 14, cell: CELL.stone });
    b.cyl(s * 0.17, s * 0.17, 0.02, '#63b4b4', 0, 0.78 + s * 0.1, 0, { sides: 14 });
    g.cyl(0.015, 0.035, 0.3, '#d6f4f0', 0, 1.05, 0, { sides: 6 });
    g.ball(0.05, '#eafffb', 0, 1.2, 0, { sides: 7 });
    for (let i = 0; i < 6; i++) g.cyl(0.011, 0.016, 0.42, '#c2ecea', Math.cos(i) * s * 0.2, 0.62 + s * 0.04, Math.sin(i) * s * 0.2, { sides: 5 });
    g.torus(s * 0.24, 0.012, '#d0f2ee', 0, 0.235, 0, { rx: Math.PI / 2 });
    return 1.25;
  },
  statue(p, w, d) {
    const { b, theme } = p;
    const s = Math.min(w, d);
    b.stand(0.72 * s, 0.16, 0.72 * s, shade(theme.cap, 0.9), 0, 0, 0, rock);
    b.stand(0.56 * s, 0.4, 0.56 * s, theme.cap, 0, 0.16, 0, rock);
    b.stand(0.66 * s, 0.09, 0.66 * s, shade(theme.cap, 1.04), 0, 0.56, 0, rock);
    const marble = '#e9e4d6';
    b.cyl(0.13 * s, 0.24 * s, 0.7, marble, 0, 1, 0, { cell: CELL.stone });
    b.block(0.1, 0.62, 0.34 * s, '#d9d2c0', 0.02, 1.03, 0.05, { rx: 0.45 });
    b.ball(0.13 * s, marble, 0, 1.47, 0.01);
    b.torus(0.12 * s, 0.025, GOLD, 0, 1.53, 0, { rx: Math.PI / 2 - 0.3 });
    b.cyl(0.035, 0.045, 0.42, marble, 0.2 * s, 1.22, 0.06, { rz: -0.75 });
    return 1.7;
  },
  // A square altar of cut stone with a bowl of fire.
  altar(p, w, d) {
    const { b, theme } = p;
    const s = Math.min(w, d);
    b.stand(0.84 * s, 0.14, 0.84 * s, shade(theme.cap, 0.88), 0, 0, 0, rock);
    b.stand(0.62 * s, 0.5, 0.62 * s, shade(theme.wall, 1.02), 0, 0.14, 0, rock);
    b.stand(0.78 * s, 0.1, 0.78 * s, theme.cap, 0, 0.64, 0, rock);
    b.cyl(0.2 * s, 0.14 * s, 0.1, '#6a5a4a', 0, 0.78, 0, { cell: CELL.stone });
    flame(p, 0, 0.84, 0, 1.2);
    glowPool(p, 0, 0, 1.8, '#ffb040');
    return 1.0;
  },
  // A bronze tripod brazier of glowing coals.
  brazier(p) {
    const { b } = p;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      b.cyl(0.025, 0.03, 0.55, '#4b3a2a', Math.cos(a) * 0.17, 0.27, Math.sin(a) * 0.17, { rz: Math.cos(a) * 0.2, rx: -Math.sin(a) * 0.2 });
    }
    b.cyl(0.3, 0.2, 0.16, '#8a6a34', 0, 0.58, 0, { cell: CELL.stone, sides: 14 });
    b.cyl(0.26, 0.26, 0.03, '#d64a1a', 0, 0.66, 0, { sides: 14 });
    flame(p, 0, 0.7, 0, 1.4);
    flame(p, 0.1, 0.68, 0.05, 0.9);
    glowPool(p, 0, 0, 2.6, '#ff7a1e');
    return 0.9;
  },
  nets(p, w, d) {
    const { b, r } = p;
    const W = w - 0.14;
    const z = -d * 0.2;
    for (const s of [-1, 1]) b.stand(0.09, 1.3, 0.09, WOOD_D, s * (W / 2 - 0.05), 0, z, wood);
    b.cyl(0.035, 0.035, W + 0.12, WOOD, 0, 1.24, z, { rz: Math.PI / 2 });
    const rope = '#b49a68';
    for (let x = -W / 2 + 0.16; x < W / 2 - 0.1; x += 0.13) b.block(0.016, 0.96, 0.016, rope, x, 0.74 + Math.sin(x * 4) * 0.03, z + 0.03 + Math.sin(x * 7) * 0.03, { bevel: 0.004 });
    for (let y = 0.34; y < 1.2; y += 0.14) b.block(W - 0.2, 0.016, 0.016, rope, 0, y, z + 0.045, { bevel: 0.004 });
    for (let i = 0; i < w * 4; i++) b.ball(0.055, i % 2 ? '#c8582e' : WOOD_L, -W / 2 + 0.2 + r() * (W - 0.4), 0.3 + r() * 0.25, z + 0.08, { sides: 7 });
    for (let i = 0; i < w; i++) {
      const x = i - (w - 1) / 2;
      b.torus(0.22, 0.06, '#a98c5a', x - 0.1, 0.07, d * 0.2, { rx: Math.PI / 2, cell: CELL.cloth });
      b.torus(0.15, 0.055, '#bda06c', x - 0.07, 0.15, d * 0.2, { rx: Math.PI / 2, cell: CELL.cloth });
    }
    basket(b, w / 2 - 0.3, 0, d * 0.24, 0.55);
    return 1.3;
  },
  boat(p, w, d) {
    const { b } = p;
    const len = w - 0.12;
    const beam = Math.min(d - 0.12, 1.5);
    // Hull planks narrow toward bow and stern.
    const n = 9;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n - 0.5;
      const half = (beam / 2) * Math.sqrt(Math.max(0.06, 1 - (t * 1.95) ** 2));
      const x = t * len;
      const seg = len / n + 0.02;
      const sheer = t * t * 0.55;
      b.stand(seg, 0.1, half * 1.2, WOOD_D, x, 0.04 + sheer * 0.6, 0, wood);
      for (const s of [-1, 1]) {
        b.block(seg, 0.34 + sheer * 0.2, 0.09, WOOD, x, 0.27 + sheer * 0.7, s * (half - 0.05), { rx: s * 0.28, ry: Math.atan(((t * beam * 1.9) / len) * s * Math.min(2, 1 / Math.sqrt(Math.max(0.12, 1 - (t * 1.95) ** 2)))), ...wood });
        b.block(seg + 0.03, 0.075, 0.13, i % 2 ? '#c4573a' : '#d8a548', x, 0.47 + sheer, s * half, { ...wood });
      }
      if (i === 3 || i === 6) b.stand(0.16, 0.06, half * 1.9, WOOD_L, x, 0.36, 0, wood);
    }
    for (const s of [-1, 1]) b.block(0.13, 0.55, 0.13, WOOD_D, s * (len / 2 - 0.05), 0.55, 0, { rz: -s * 0.35, ...wood });
    b.cyl(0.025, 0.025, len * 0.75, WOOD_L, 0, 0.48, beam * 0.12, { rz: Math.PI / 2, ry: 0.14, order: 'YXZ' });
    b.torus(0.18, 0.055, '#b89a66', len * 0.08, 0.18, -0.05, { rx: Math.PI / 2 });
    return 0.75;
  },
  anvil(p) {
    const { b } = p;
    b.cyl(0.3, 0.36, 0.38, WOOD_D, 0, 0.19, 0, { cell: CELL.wood, sides: 12 });
    b.torus(0.33, 0.025, IRON, 0, 0.1, 0, { rx: Math.PI / 2 });
    const metal = '#6d6e76';
    b.stand(0.32, 0.08, 0.24, metal, 0, 0.38, 0);
    b.stand(0.18, 0.14, 0.14, metal, 0, 0.44, 0);
    b.stand(0.52, 0.13, 0.24, '#85868f', -0.02, 0.57, 0);
    b.cyl(0.01, 0.075, 0.28, '#85868f', 0.36, 0.63, 0, { rz: -Math.PI / 2 });
    b.cyl(0.025, 0.025, 0.36, WOOD_L, -0.05, 0.74, 0.04, { rz: Math.PI / 2, ry: 0.7, order: 'YXZ' });
    b.block(0.1, 0.09, 0.19, IRON, -0.18, 0.75, 0.14, { ry: 0.7 });
    if (!p.dark) p.g.stand(0.12, 0.035, 0.06, '#ff7a22', 0.06, 0.7, -0.04);
    return 0.8;
  },
  dyevat(p, w, d) {
    const { b, r } = p;
    const dyes = ['#7b2f6c', '#2f5fa0', '#a82f34', '#c8861e'];
    let k = Math.floor(r() * 4);
    for (let j = 0; j < d; j++) {
      for (let i = 0; i < w; i++, k++) {
        const x = i - (w - 1) / 2;
        const z = j - (d - 1) / 2;
        const color = dyes[k % 4];
        b.push(x, 0, z);
        stoneRing(p, 0.33, 0.4, 0.14);
        b.cyl(0.3, 0.3, 0.04, color, 0, 0.38, 0, { sides: 16 });
        b.block(0.14, 0.34, 0.04, color, 0.1, 0.42, 0.41, { cell: CELL.cloth, bevel: 0.01 });
        b.cyl(0.022, 0.022, 0.75, WOOD_L, -0.08, 0.66, 0, { rz: 0.5, rx: 0.2 });
        b.pop();
      }
    }
    return 0.75;
  },
  scrolls(p, w, d) {
    const { b, r } = p;
    const W = w - 0.08;
    const D = Math.min(0.66, d - 0.16);
    const H = 1.45;
    b.push(0, 0, -(d - D) / 2 + 0.07);
    b.stand(W - 0.05, H - 0.1, 0.06, WOOD_D, 0, 0.04, -D / 2 + 0.04, wood);
    const bays = Math.max(2, Math.round(W * 2));
    for (let i = 0; i <= bays; i++) b.stand(0.06, H, D, WOOD, -W / 2 + 0.03 + ((W - 0.06) / bays) * i, 0, 0, wood);
    for (const y of [0.06, 0.4, 0.74, 1.08]) {
      b.stand(W, 0.055, D, WOOD_L, 0, y, 0, wood);
      for (let i = 0; i < bays; i++) {
        const x = -W / 2 + (W / bays) * (i + 0.5);
        const span = W / bays - 0.08;
        for (let k = 0; k < 5; k++) {
          if (r() < 0.18) continue;
          const col = k % 3;
          const px = x + (col - 1) * span * 0.3;
          const py = y + 0.1 + Math.floor(k / 3) * 0.09;
          b.cyl(0.048, 0.048, D * 0.8, shade(LINEN, 0.88 + r() * 0.16), px, py, 0.04, { rx: Math.PI / 2, sides: 8 });
          b.ball(0.024, r() < 0.5 ? RED : WOOD_D, px, py, D * 0.46, { sides: 6 });
        }
      }
    }
    b.stand(W + 0.08, 0.1, D + 0.08, WOOD_L, 0, H - 0.02, 0, wood);
    for (let i = 0; i < w; i++) scrollRoll(b, i - (w - 1) / 2, H + 0.08, 0, 0.5, r() - 0.5);
    b.pop();
    return H + 0.25;
  },
};

// ---------------------------------------------------------------------------
// Hiding places. Same idea, but each is its own mesh so it can wobble.
export const HIDES = {
  // A child stands on a plinth as still as stone, arm raised, and is a statue among statues.
  plinth(p, w, d) {
    const { b, theme } = p;
    const marble = '#ece7da';
    b.stand(0.78, 0.14, 0.78, shade(theme.cap, 0.9), 0, 0, 0, rock);
    b.stand(0.6, 0.34, 0.6, theme.cap, 0, 0.14, 0, rock);
    b.cyl(0.17, 0.24, 0.62, marble, 0, 0.78, 0, { cell: CELL.stone });
    b.block(0.2, 0.5, 0.14, '#d9d2c0', 0.17, 1.0, 0, { rz: -0.9 });
    b.ball(0.15, marble, 0, 1.28, 0);
    b.torus(0.13, 0.025, GOLD, 0, 1.36, 0, { rx: Math.PI / 2 - 0.3 });
    return 1.5;
  },
  jar(p, w, d) {
    const { b } = p;
    const s = Math.min(w, d);
    for (let j = 0; j < d; j += s) {
      for (let i = 0; i < w; i += s) {
        const x = i - (w - s) / 2;
        const z = j - (d - s) / 2;
        jar(b, x, 0, z, 1.14 * s, '#c9744a');
        b.cyl(0.23 * s, 0.25 * s, 0.06, WOOD_D, x + 0.03, 1.1 * s, z, { cell: CELL.wood, rz: 0.09 });
        b.ball(0.05, WOOD_L, x + 0.03, 1.15 * s, z);
        for (const side of [-1, 1]) b.torus(0.12 * s, 0.035, '#c9744a', x + side * 0.37 * s, 0.76 * s, z, { rz: side > 0 ? -Math.PI / 2 : Math.PI / 2, arc: Math.PI });
        b.torus(0.4 * s, 0.025, LINEN, x, 0.31 * s, z, { rx: Math.PI / 2 });
      }
    }
    return 1.2;
  },
  basket(p, w, d) {
    const { b, r } = p;
    const s = Math.min(w, d);
    const many = Math.max(w, d) > s;
    for (let j = 0; j < d; j += s) {
      for (let i = 0; i < w; i += s) {
        const x = i - (w - s) / 2;
        const z = j - (d - s) / 2;
        basket(b, x, 0, z, 1.28 * s, '#cd9c4e');
        b.torus(0.43 * s, 0.03, '#8d6430', x, 0.31 * s, z, { rx: Math.PI / 2 });
        for (let k = 0; k < 5; k++) b.ball(0.2 * s, k % 2 ? LINEN : many ? BLUE : '#c8647a', x + Math.cos(k * 1.4) * 0.18 * s, 0.52 * s + r() * 0.05, z + Math.sin(k * 1.4) * 0.18 * s, { sy: 0.5, cell: CELL.cloth });
        b.block(0.24, 0.34, 0.05, LINEN, x + 0.1, 0.42 * s, z + 0.46 * s, { cell: CELL.cloth, rx: -0.2 });
      }
    }
    return 0.75;
  },
  curtain(p, w, d) {
    const { b } = p;
    // A hanging cloth across the long side.
    const W = w - 0.04;
    const folds = Math.max(5, Math.round(W * 5.5));
    const z = -d / 2 + 0.42;
    for (let i = 0; i < folds; i++) {
      const x = -W / 2 + (W / folds) * (i + 0.5);
      const zz = z + (i % 2 ? 0.07 : -0.03);
      b.cyl((W / folds) * 0.52, (W / folds) * 0.7, 1.4, i % 2 ? '#a84468' : '#8c3254', x, 0.74, zz, { cell: CELL.cloth, sides: 8 });
      b.cyl((W / folds) * 0.69, (W / folds) * 0.715, 0.09, GOLD, x, 0.14, zz, { sides: 8 });
    }
    b.cyl(0.045, 0.045, W + 0.02, GOLD, 0, 1.5, z, { rz: Math.PI / 2 });
    for (const s of [-1, 1]) {
      b.ball(0.085, GOLD, s * (W / 2), 1.5, z);
      b.stand(0.08, 1.5, 0.08, WOOD_D, s * (W / 2 - 0.02), 0, z - 0.14, wood);
    }
    return 1.55;
  },
  lowtable(p, w, d) {
    const { b, r } = p;
    const W = w - 0.1;
    const D = d - 0.14;
    woodenTable(b, W, D, 0.6, WOOD_L);
    // A long cloth hanging over the middle makes a place to hide.
    const cw = Math.max(0.55, W * 0.42);
    b.stand(cw, 0.025, D + 0.07, BLUE, 0, 0.6, 0, { cell: CELL.cloth, bevel: 0.008 });
    for (const s of [-1, 1]) {
      b.block(cw, 0.42, 0.035, BLUE, 0, 0.41, s * (D / 2 + 0.035), { cell: CELL.cloth, bevel: 0.01 });
      b.block(cw + 0.01, 0.07, 0.05, GOLD, 0, 0.24, s * (D / 2 + 0.037), { bevel: 0.01 });
    }
    jar(b, W * 0.34, 0.6, D * 0.18, 0.34);
    bowl(b, -W * 0.33, 0.6, -D * 0.12, 0.45, CLAY_L, '#d8932c');
    if (r() < 2) loaf(b, 0, 0.63, 0.05, 1.2);
    return 0.95;
  },
  bed(p, w, d) { return FURNITURE.bed(p, w, d); },
  hay(p, w, d) {
    const { b, r } = p;
    for (let j = 0; j < d; j++) {
      for (let i = 0; i < w; i++) {
        const x = i - (w - 1) / 2;
        const z = j - (d - 1) / 2;
        b.lump(0.5, '#e6bd52', x, 0.2, z, { sy: 0.8, cell: CELL.leaf });
        b.lump(0.34, '#f2cf6a', x + 0.06, 0.55, z - 0.03, { sy: 0.8, cell: CELL.leaf, ry: 1 });
        b.lump(0.2, '#f7da7c', x - 0.04, 0.8, z + 0.04, { cell: CELL.leaf, rx: 0.5 });
        for (let k = 0; k < 34; k++) {
          const a = r() * Math.PI * 2;
          const h = r();
          const rad = 0.53 * (1 - h * 0.65);
          b.cyl(0.011, 0.011, 0.3, shade(STRAW, 0.85 + r() * 0.4), x + Math.cos(a) * rad, 0.07 + h * 0.8, z + Math.sin(a) * rad, { ry: -a, rz: r() * 1.8 - 0.3, order: 'YZX', sides: 4 });
        }
      }
    }
    return 1;
  },
  bush(p, w, d) {
    const { b, r } = p;
    for (let j = 0; j < d; j++) {
      for (let i = 0; i < w; i++) {
        const x = i - (w - 1) / 2;
        const z = j - (d - 1) / 2;
        clump(b, x, 0.34, z, 0.5, '#5c8638', r, 8);
        clump(b, x + 0.05, 0.7, z - 0.02, 0.34, '#729c42', r, 6);
        for (let k = 0; k < 14; k++) {
          const a = r() * Math.PI * 2;
          const h = r();
          b.ball(0.035, '#fff6e0', x + Math.cos(a) * 0.47 * (1 - h * 0.5), 0.34 + h * 0.65, z + Math.sin(a) * 0.47 * (1 - h * 0.5), { sides: 6 });
        }
      }
    }
    return 1.05;
  },
};

// ---------------------------------------------------------------------------
// Flat woven rug, centre and size, with a border, a medallion and fringes.
export function rug(b, { x, z, w, d, color }, i, theme = {}) {
  const y = 0.009 + (i % 5) * 0.0012;
  const lay = (cx, cz, sx, sz, c, lift, cell = CELL.cloth) => b.tile(cx - sx / 2, y + lift, cz - sz / 2, sx, sz, c, { cell });
  lay(x, z, w, d, shade(color, 0.82), 0);
  lay(x, z, w - 0.16, d - 0.16, '#e5be68', 0.002);
  lay(x, z, w - 0.34, d - 0.34, color, 0.004);
  lay(x, z, w - 0.72, d - 0.72, shade(color, 1.28), 0.006);
  lay(x, z, w - 0.88, d - 0.88, color, 0.008);
  const m = Math.min(w, d) * 0.22;
  const diamond = (cx, cz, r, c, lift) => b.quad([cx - r, y + lift, cz], [cx, y + lift, cz + r], [cx + r, y + lift, cz], [cx, y + lift, cz - r], c);
  // An eight-pointed star: two squares, one turned.
  diamond(x, z, m * 1.3, '#e5be68', 0.01);
  lay(x, z, m * 1.75, m * 1.75, '#e5be68', 0.0105);
  diamond(x, z, m * 0.98, shade(color, 0.75), 0.012);
  lay(x, z, m * 1.3, m * 1.3, shade(color, 0.75), 0.0125);
  diamond(x, z, m * 0.55, '#f1dfb0', 0.014);
  if (theme.rich) {
    // Great houses have deeper colours, a second gold line and corner medallions.
    for (const [sx, sz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      const cx = x + sx * (w / 2 - 0.27);
      const cz = z + sz * (d / 2 - 0.27);
      diamond(cx, cz, 0.2, '#f0c860', 0.016);
      diamond(cx, cz, 0.1, shade(color, 0.7), 0.017);
    }
    for (const s of [-1, 1]) {
      lay(x, z + s * (d / 2 - 0.5), w - 1, 0.05, '#f0c860', 0.016);
      lay(x + s * (w / 2 - 0.5), z, 0.05, d - 1, '#f0c860', 0.016);
    }
  }
  const long = w >= d;
  const span = long ? d : w;
  for (let t = -span / 2 + 0.08; t < span / 2 - 0.04; t += 0.16) {
    for (const s of [-1, 1]) {
      if (long) lay(x + s * (w / 2 + 0.06), z + t, 0.13, 0.055, '#f1e2bc', 0);
      else lay(x + t, z + s * (d / 2 + 0.06), 0.055, 0.13, '#f1e2bc', 0);
    }
  }
}

// ---------------------------------------------------------------------------
// Decoration with no effect on play. Drawn facing +x, then turned by rot (radians).
export const DECOR = {
  goat(p) {
    goat(p.b);
  },
  fish(p) {
    const { b } = p;
    b.cyl(0.42, 0.36, 0.06, WOOD_L, 0, 0.03, 0, { cell: CELL.wicker });
    b.torus(0.4, 0.026, WOOD_D, 0, 0.065, 0, { rx: Math.PI / 2, sides: 18 });
    for (const [x, z, a] of [[0, -0.14, 0.2], [0.04, 0.15, -0.4], [-0.07, 0.01, 2.9]]) fish(b, x, 0.1, z, a, 1.2);
  },
  gatepost(p) {
    const { b, theme } = p;
    b.stand(0.42, 0.14, 0.42, shade(theme.cap, 0.9), 0, 0, 0, rock);
    for (let i = 0; i < 3; i++) b.stand(i % 2 ? 0.29 : 0.33, 0.27, i % 2 ? 0.33 : 0.29, shade(theme.wall, 0.96 + i * 0.05), 0, 0.14 + i * 0.28, 0, rock);
    b.stand(0.44, 0.12, 0.44, theme.cap, 0, 0.98, 0, rock);
    b.ball(0.15, theme.cap, 0, 1.2, 0, { cell: CELL.stone });
  },
  // The old sign of the fish, scratched on the ground in two arcs.
  fishmark(p) {
    const { g } = p;
    const R = 0.46;
    for (const s of [-1, 1]) {
      let last = null;
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const point = [-0.4 + t * 0.85, s * (Math.sin(Math.min(1, t * 1.28) * Math.PI) * R * 0.55 - (t > 0.78 ? (t - 0.78) * 1.1 : 0))];
        if (last) {
          const dx = point[0] - last[0];
          const dz = point[1] - last[1];
          g.stand(Math.hypot(dx, dz) + 0.03, 0.006, 0.05, '#8a4a26', (point[0] + last[0]) / 2, 0.014, (point[1] + last[1]) / 2, { ry: -Math.atan2(dz, dx), bevel: 0 });
        }
        last = point;
      }
    }
  },
};
