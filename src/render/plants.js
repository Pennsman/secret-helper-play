// Growing and hanging things that fill a whole tile: thickets that children push through ('"')
// and trees ('t'). Each kind is one shape drawn many times, so a grove costs few draws.
import * as THREE from 'three';
import { CELL, rng, materials, HOLES } from './mat.js?v=3951a31';
import { Builder, shade } from './geo.js?v=3951a31';

const HUNG = 1.5; // height of the rod that hanging things swing from, before shortening
const LOWER = 0.78; // hung things are drawn shorter, so that they hide less of what is behind
const pickFrom = (r, list) => list[Math.floor(r() * list.length)];

// ---------------------------------------------------------------------------
// Thickets. Each draws one tile centred on the origin; hanging ones run along local x.
const THICKETS = {
  bush(b, r) {
    const greens = ['#4f7c2c', '#689636', '#82ac40', '#5a8830'];
    // A ring of low clumps, a fuller middle storey and a ragged crown.
    const clumps = [
      [-0.27, 0.27, 0.2, 0.31], [0.27, 0.25, -0.24, 0.3], [-0.24, 0.28, -0.24, 0.31], [0.25, 0.29, 0.25, 0.32],
      [-0.2, 0.62, 0.05, 0.28], [0.2, 0.66, -0.1, 0.27], [0.06, 0.6, 0.23, 0.26], [0, 0.88, -0.02, 0.21],
    ];
    for (const [x, y, z, s] of clumps) {
      b.lump(s * (0.9 + r() * 0.22), shade(greens[Math.floor(r() * 4)], 0.85 + y * 0.3), x + (r() - 0.5) * 0.12, y + (r() - 0.5) * 0.08, z + (r() - 0.5) * 0.12,
        { cell: CELL.leaf, ry: r() * 3, rx: r() });
    }
    // Loose leaves breaking the outline, so it reads as something soft to push through.
    for (let i = 0; i < 26; i++) {
      const a = r() * Math.PI * 2;
      const h = r();
      const out = 0.52 * (1 - h * h * 0.55);
      leaf(b, Math.cos(a) * out, 0.2 + h * 0.9, Math.sin(a) * out, a, 0.15 + r() * 0.07, shade(pickFrom(r, ['#a6cc54', '#8cb844', '#c0d868']), 0.9 + r() * 0.2), r);
    }
    if (r() < 0.6) {
      const color = pickFrom(r, ['#fff4da', '#f2a0b4']);
      for (let i = 0; i < 7; i++) {
        const a = -0.6 + r() * 2.8;
        b.lump(0.04, color, Math.cos(a) * 0.42, 0.4 + r() * 0.55, Math.sin(a) * 0.42, { detail: 0 });
      }
    }
  },
  reeds(b, r) {
    for (let i = 0; i < 30; i++) {
      const x = ((i % 6) / 6 - 0.42) + (r() - 0.5) * 0.16;
      const z = (Math.floor(i / 6) / 5 - 0.4) + (r() - 0.5) * 0.17;
      const h = 0.72 + r() * 0.55;
      const lean = (r() - 0.5) * 0.24;
      const color = shade(pickFrom(r, ['#8fa845', '#b0b858', '#6f9038', '#c9b566']), 0.9 + r() * 0.2);
      b.cyl(0.012, 0.028, h, color, x + lean * h * 0.4, h / 2, z, { rz: -lean, sides: 4, open: true });
      const tx = x + lean * h * 0.9;
      if (i % 4 === 0) {
        b.cyl(0.045, 0.045, 0.19, '#8a5428', tx, h + 0.02, z, { rz: -lean, sides: 6 });
        b.cyl(0.003, 0.012, 0.1, '#e8d488', tx + lean * 0.14, h + 0.16, z, { rz: -lean, sides: 4, open: true });
      } else if (i % 2) {
        // A long blade bending over.
        const a = r() * 6.3;
        b.quad([tx - 0.025, h * 0.7, z], [tx + 0.025, h * 0.7, z], [tx + Math.cos(a) * 0.26, h * 0.9, z + Math.sin(a) * 0.26], [tx + Math.cos(a) * 0.25, h * 0.91, z + Math.sin(a) * 0.25], shade(color, 1.15));
      }
    }
  },
  cloth(b, r) {
    const dyes = ['#b8485c', '#f4ecd8', '#3f6f9c', '#f6f0e0', '#e0b048', '#e8dcc4', '#6f8c44', '#8a4c7c', '#f4ecd8', '#d87038'];
    const first = Math.floor(r() * dyes.length);
    // Three lines of washing, one behind another, none quite covering the tile alone.
    [[-0.26, -0.11, 0.76], [0.02, 0.14, 0.7], [0.3, -0.06, 0.82]].forEach(([z, x, w], i) => {
      const color = dyes[(first + i * 3 + Math.floor(r() * 2)) % dyes.length];
      const drop = 0.88 + r() * 0.4;
      b.cyl(0.013, 0.013, 1.04, '#7a5c34', 0, HUNG, z, { rz: Math.PI / 2, sides: 4, open: true });
      for (let k = 0; k < 4; k++) {
        const fold = (k % 2 ? 0.035 : -0.035);
        const px = x - w / 2 + (w / 4) * (k + 0.5);
        const h = drop + (r() - 0.5) * 0.12;
        b.block(w / 4 + 0.004, h, 0.03, shade(color, k % 2 ? 1.08 : 0.9), px, HUNG - h / 2, z + fold, { cell: CELL.cloth, bevel: 0.006 });
        b.block(w / 4 + 0.008, 0.06, 0.04, i % 2 ? '#b8485c' : '#f3d67c', px, HUNG - h + 0.09, z + fold, { bevel: 0 });
      }
      for (const side of [-1, 1]) b.block(0.05, 0.09, 0.07, '#c89c5c', x + side * w * 0.42, HUNG, z, { bevel: 0.008 });
    });
  },
  vines(b, r) {
    b.block(1.04, 0.09, 0.12, '#8a5c30', 0, HUNG + 0.03, 0, { cell: CELL.wood, bevel: 0.02 });
    for (let i = 0; i < 15; i++) {
      const x = -0.46 + (i / 14) * 0.92;
      const z = ((i % 3) - 1) * 0.2 + (r() - 0.5) * 0.08;
      const len = 0.8 + r() * 0.6;
      b.cyl(0.011, 0.011, len, '#4f6a28', x, HUNG - len / 2, z, { sides: 4, open: true });
      if (z) b.block(0.025, 0.025, Math.abs(z), '#5c7a2c', x, HUNG, z / 2, { bevel: 0 });
      for (let y = 0.05; y < len; y += 0.14) {
        const a = r() * 6.3;
        leaf(b, x + Math.cos(a) * 0.05, HUNG - y, z + Math.sin(a) * 0.05, a, 0.15 + r() * 0.06, shade(pickFrom(r, ['#6c9a34', '#8cb842', '#54802a', '#a8c452']), 0.9 + r() * 0.2), r);
      }
      if (r() < 0.25) for (let k = 0; k < 4; k++) b.lump(0.04, '#6c3c80', x + (k % 2) * 0.05, HUNG - len * 0.6 - k * 0.045, z + 0.05, { detail: 0 });
    }
  },
  beads(b, r) {
    b.cyl(0.035, 0.035, 1.04, '#8a5c30', 0, HUNG, 0, { rz: Math.PI / 2, sides: 6 });
    const colors = ['#d8503c', '#f0b83c', '#38a0a8', '#f4ead0', '#7c5aa8'];
    for (let i = 0; i < 11; i++) {
      const x = -0.46 + i * 0.092;
      const z = (i % 2) * 0.16 - 0.08;
      b.block(0.012, 1.32, 0.012, '#5c4020', x, HUNG - 0.66, z, { bevel: 0 });
      for (let k = 0; k < 10; k++) {
        // The colours march in a zigzag across the curtain.
        const color = colors[(Math.floor((k + Math.abs(i - 5)) / 2)) % colors.length];
        b.lump(k % 3 === 2 ? 0.052 : 0.04, color, x, HUNG - 0.1 - k * 0.128, z, { detail: 0, sy: 1.3 });
      }
    }
  },
};
const HANGING = ['cloth', 'vines', 'beads'];

// One pointed leaf: a diamond of two triangles, tipped to catch the light.
function leaf(b, x, y, z, a, s, color, r) {
  const out = [Math.cos(a), Math.sin(a)];
  const side = [-out[1] * s * 0.45, out[0] * s * 0.45];
  const rise = (r() - 0.3) * s;
  const tip = [x + out[0] * s * 0.7, y + rise, z + out[1] * s * 0.7];
  const base = [x - out[0] * s * 0.4, y - s * 0.2, z - out[1] * s * 0.4];
  const left = [x + side[0], y + s * 0.15, z + side[1]];
  const right = [x - side[0], y + s * 0.15, z - side[1]];
  // Wound so that it faces upward.
  b.quad(base, left, tip, right, color);
  b.quad(base, right, tip, left, shade(color, 0.8));
}

// ---------------------------------------------------------------------------
// Trees. Each stands on the origin and keeps close to its own tile.
function crown(b, r, clumps, colors, detail = 1) {
  for (const [x, y, z, s] of clumps) {
    b.lump(s * (0.9 + r() * 0.2), shade(pickFrom(r, colors), 0.88 + r() * 0.24), x + (r() - 0.5) * 0.1, y + (r() - 0.5) * 0.1, z + (r() - 0.5) * 0.1,
      { detail, cell: CELL.leaf, ry: r() * 3, rx: r() });
  }
}
const trunk = (b, h, color = '#80603e', s = 1) => {
  b.cyl(0.09 * s, 0.17 * s, h, color, 0, h / 2, 0, { sides: 6, cell: CELL.wood });
  b.cyl(0.05 * s, 0.09 * s, h * 0.65, color, 0.15, h * 1.05, 0.03, { sides: 5, rz: -0.6, cell: CELL.wood });
  b.cyl(0.045 * s, 0.08 * s, h * 0.6, color, -0.13, h * 1.08, -0.04, { sides: 5, rz: 0.55, cell: CELL.wood });
};
const fruiting = (fruit) => (b, r) => {
  trunk(b, 0.75);
  crown(b, r, [[0, 1.4, 0, 0.43], [0.28, 1.2, 0.1, 0.28], [-0.27, 1.25, -0.08, 0.29], [0.02, 1.72, 0, 0.27]], ['#4c7c2c', '#629234', '#3f6e28']);
  for (let i = 0; i < 13; i++) {
    const a = -0.9 + r() * 3.4;
    const h = r();
    const out = 0.47 * (1 - Math.abs(h - 0.45) * 0.6);
    b.lump(0.065, fruit, Math.cos(a) * out, 1.08 + h * 0.7, Math.sin(a) * out, { detail: 0 });
  }
};
const TREES = {
  olive(b, r) {
    trunk(b, 0.7);
    crown(b, r, [[0.32, 1.28, 0.08, 0.31], [-0.3, 1.34, -0.1, 0.3], [0.02, 1.66, 0, 0.35], [0.05, 1.28, 0.26, 0.24], [-0.08, 1.33, -0.28, 0.22]], ['#8a9a5a', '#7a8c50', '#a2b070']);
  },
  cypress(b, r) {
    b.cyl(0.08, 0.1, 0.4, '#6c4c30', 0, 0.2, 0, { sides: 6 });
    crown(b, r, [[0, 0.62, 0, 0.34], [0.03, 0.98, 0, 0.33], [-0.02, 1.35, 0.02, 0.29], [0.01, 1.7, 0, 0.24], [0, 2.0, 0, 0.18], [0, 2.24, 0, 0.11]], ['#3c6034', '#4a723a', '#335430']);
  },
  palm(b, r) {
    for (let i = 0; i < 5; i++) b.cyl(0.12 - i * 0.008, 0.1 - i * 0.006, 0.42, shade('#a57a4a', i % 2 ? 0.86 : 1.06), Math.sin(i * 0.4) * 0.11, 0.2 + i * 0.4, 0, { sides: 6, cell: CELL.wood });
    const x = 0.11;
    const top = 2.08;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + r() * 0.3;
      const color = shade('#6f9038', 0.9 + r() * 0.35);
      for (const [reach, y, drop, len, wide] of [[0.22, 0.09, 0.3, 0.27, 0.13], [0.52, 0.04, -0.28, 0.24, 0.1], [0.72, -0.17, -0.85, 0.19, 0.065]]) {
        b.ball(1, color, x + Math.cos(a) * reach, top + y, Math.sin(a) * reach, { sx: len, sy: 0.022, sz: wide, ry: -a, rz: drop, order: 'YZX', cell: CELL.leaf, sides: 6 });
      }
    }
    for (let i = 0; i < 4; i++) b.lump(0.09, '#c4742a', x + Math.cos(i * 1.6) * 0.12, top - 0.14, Math.sin(i * 1.6) * 0.12, { detail: 0 });
  },
  orange: fruiting('#f29828'),
  pomegranate: fruiting('#c8303c'),
  fig(b, r) {
    trunk(b, 0.55, '#9a8670', 1.1);
    crown(b, r, [[0.3, 0.96, 0.12, 0.3], [-0.3, 1.0, 0, 0.31], [0, 1.24, -0.05, 0.37], [0.06, 0.94, -0.28, 0.24], [-0.04, 0.98, 0.3, 0.24]], ['#7ca038', '#96b448', '#668c30']);
    for (let i = 0; i < 6; i++) b.lump(0.055, '#7d3058', (r() - 0.3) * 0.7, 0.85 + r() * 0.4, 0.3 + r() * 0.2, { detail: 0 });
  },
};

// ---------------------------------------------------------------------------
// posts: the static builders, for the poles that hold up hanging things and the growth under trees.
export function buildPlants(scene, s, map, posts) {
  const { world, leaves } = materials();
  const kind = THICKETS[map.thicket] ? map.thicket : 'bush';
  const hanging = HANGING.includes(kind);
  const groups = new Map(); // key -> {make, material, list}
  const add = (key, make, material, entry) => {
    if (!groups.has(key)) groups.set(key, { make, material, list: [] });
    groups.get(key).list.push(entry);
    return entry;
  };
  const blocker = (c) => c === '#' || c === 't' || c === ' ' || c === '~' || c === null;
  const thick = [];

  for (let z = 0; z < s.H; z++) {
    for (let x = 0; x < s.W; x++) {
      const c = s.at(x, z);
      const r = rng(x * 389 + z * 1117 + 19);
      r(); r();
      if (c === '"') {
        // Hangings are drawn across the way through: along z if one walks along x.
        let across = false;
        if (hanging) {
          const w = s.at(x - 1, z);
          const e = s.at(x + 1, z);
          const n = s.at(x, z - 1);
          const so = s.at(x, z + 1);
          if (w === 'h' || e === 'h') across = true;
          else if (n === 'h' || so === 'h') across = false;
          else if (blocker(n) && blocker(so)) across = true;
          else if (!blocker(w) && !blocker(e) && (n === '"' || so === '"')) across = true;
        }
        const variant = Math.floor(r() * 3);
        const key = `${kind}${variant}${across ? 'z' : 'x'}`;
        thick.push(add(key, (b) => {
          if (across) b.push(0, 0, 0, Math.PI / 2);
          THICKETS[kind](b, rng(variant * 331 + 7));
        }, world, { x: x + 0.5, z: z + 0.5, across, size: 1, shade: 0.9 + r() * 0.18, energy: 0, near: 0, angle: 0, seed: r() * 6, away: [0, 1] }));
        if (hanging) {
          // A pole at each open end of a run.
          for (const side of [-1, 1]) {
            const nx = across ? x : x + side;
            const nz = across ? z + side : z;
            const c2 = s.at(nx, nz);
            if (c2 === '"' || c2 === '#' || c2 === null) continue;
            const px = x + 0.5 + (across ? 0 : side * 0.47);
            const pz = z + 0.5 + (across ? side * 0.47 : 0);
            posts.at(px, pz).stand(0.09, HUNG * LOWER + 0.12, 0.09, s.theme.wood, px, 0, pz, { cell: CELL.wood, bevel: 0.02 });
          }
        }
      } else if (c === 't') {
        // Undergrowth fills the foot of every tree: nobody walks between these trunks.
        const under = rng(x * 313 + z * 71 + 9);
        under();
        for (const [dx, dz] of [[-0.27, -0.27], [0.27, -0.27], [-0.27, 0.27], [0.27, 0.27], [0, 0.3], [0.3, 0]]) {
          posts.at(x, z).lump(0.23 + under() * 0.07, shade(['#5d7a30', '#728c3a', '#4f6a2a'][Math.floor(under() * 3)], 0.9 + under() * 0.2),
            x + 0.5 + dx + (under() - 0.5) * 0.08, 0.13, z + 0.5 + dz + (under() - 0.5) * 0.08, { detail: 0, sy: 0.75, cell: CELL.leaf, ry: under() * 3 });
        }
        // Neighbouring trees tend to be of a kind, as in a planted grove.
        const patch = rng((x >> 2) * 91 + (z >> 2) * 577 + 11);
        patch();
        const list = s.theme.trees;
        const type = list[Math.floor((r() < 0.65 ? patch() : r()) * list.length)];
        const variant = Math.floor(r() * 2);
        // Trees with floor behind them are kept smaller, like the cut-away walls.
        const front = [[-1, -1], [-1, 0], [0, -1], [-2, -2], [-2, -1], [-1, -2]].some(([a, b]) => s.open(x + a, z + b));
        add(`t-${type}${variant}`, (b) => {
          const q = rng(variant * 173 + 23);
          b.cyl(0.4 + variant * 0.05, 0.44 + variant * 0.05, 0.012, '#86683f', 0, 0.008, 0, { sides: 9, cell: CELL.earthA });
          TREES[type](b, q);
        }, leaves, { x: x + 0.5 + (r() - 0.5) * 0.14, z: z + 0.5 + (r() - 0.5) * 0.14, size: (front ? 0.74 : 0.98) + r() * 0.14, shade: 0.9 + r() * 0.2 });
      }
    }
  }

  const matrix = new THREE.Matrix4();
  const turn = new THREE.Quaternion();
  const axis = new THREE.Vector3();
  const place = new THREE.Vector3();
  const size = new THREE.Vector3();
  const color = new THREE.Color();
  const pivot = new THREE.Matrix4();
  for (const [key, g] of groups) {
    const b = new Builder({ cull: key.startsWith('t-') ? -0.2 : -0.4, seed: key.length * 7 });
    g.make(b);
    const mesh = new THREE.InstancedMesh(b.geometry(), g.material, g.list.length);
    mesh.castShadow = mesh.receiveShadow = true;
    g.list.forEach((e, i) => {
      matrix.makeScale(e.size, e.size * (hanging && thick.includes(e) ? LOWER : 1), e.size).setPosition(e.x, 0, e.z);
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, color.setScalar(e.shade));
      e.mesh = mesh;
      e.index = i;
    });
    mesh.computeBoundingSphere();
    mesh.boundingSphere.radius += 0.5;
    scene.add(mesh);
  }

  const eye = new THREE.Vector3();
  // Rustle the leaves about any child in them, and cut windows in the trees round everyone.
  function update(clock, dt, game, camera) {
    const holes = HOLES.uHoles.value;
    let n = 0;
    const hole = (x, z, radius) => {
      if (n >= holes.length) return;
      eye.set(x, 0.75, z).applyMatrix4(camera.matrixWorldInverse);
      holes[n++].set(eye.x, eye.y, eye.z, radius);
    };
    const a = game.active();
    if (!a.hidden) hole(a.x, a.z, 1.35);
    for (const k of game.kids) if (k !== a && !k.hidden) hole(k.x, k.z, 0.95);
    for (const p of game.npcs) hole(p.x, p.z, 1.05);
    while (n < holes.length) holes[n++].w = 0;

    const dirty = new Set();
    for (const t of thick) {
      let near = 0;
      let moving = false;
      for (const k of game.kids) {
        if (k.hidden) continue;
        const dx = t.x - k.x;
        const dz = t.z - k.z;
        const p = 1 - Math.hypot(dx, dz) / 1.05;
        if (p <= near) continue;
        near = p;
        moving = k.moving;
        t.away = [dx, dz];
      }
      const push = Math.min(1, near * 1.5);
      t.energy = Math.max(moving ? push : 0, t.energy - dt * 1.7);
      const eased = t.near + (push - t.near) * Math.min(1, dt * 10);
      if (eased < 0.004 && t.energy <= 0 && t.near === 0) continue;
      t.near = eased < 0.004 ? 0 : eased;
      const shake = Math.sin(clock * 15 + t.seed) * t.energy;
      const [dx, dz] = t.away;
      const len = Math.hypot(dx, dz) || 1;
      if (hanging) {
        // Swing out from the rod, away from the child, and draw aside a little.
        const sign = (t.across ? dx : dz) >= 0 ? 1 : -1;
        const angle = sign * t.near * 0.34 + shake * 0.17;
        turn.setFromAxisAngle(axis.set(t.across ? 0 : 1, 0, t.across ? 1 : 0), t.across ? angle : -angle);
        const part = 1 - t.near * 0.16;
        size.set(t.across ? 1 : part, LOWER, t.across ? part : 1);
        matrix.compose(place.set(t.x, HUNG * LOWER, t.z), turn, size).multiply(pivot.makeTranslation(0, -HUNG, 0));
      } else {
        const angle = t.near * 0.24 + shake * 0.12;
        turn.setFromAxisAngle(axis.set(dz / len, 0, -dx / len), angle);
        size.set(1 - t.near * 0.14, 1 - t.near * 0.24 + Math.abs(shake) * 0.05, 1 - t.near * 0.14);
        matrix.compose(place.set(t.x, 0, t.z), turn, size);
      }
      t.mesh.setMatrixAt(t.index, matrix);
      dirty.add(t.mesh);
    }
    for (const mesh of dirty) mesh.instanceMatrix.needsUpdate = true;
  }

  return { update, trees: [...groups.keys()].some((k) => k.startsWith('t-')) };
}
