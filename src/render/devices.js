// Things that play a part: floor plates and the gates they open, and the ledges climbed for
// high chores. Plates and gates share one colour, so it is plain which works which.
import * as THREE from 'three';
import { CELL, materials } from './mat.js?v=e2cfeb4';
import { Builder, shade } from './geo.js?v=e2cfeb4';

const LINK = '#16cdb8';
const LINK_DIM = '#0e8478';
const LINK_LIT = '#c8fff2';
const SUNK = -1.17; // how far an open gate drops: the tips stay in sight
const IRON = '#4c4648';

// A stout bough to climb out on, for fruit that must be shaken down.
function bough(b, theme, perch, spot) {
  const dir = Math.atan2(perch.from.z - spot.z - 0.5, perch.from.x - spot.x - 0.5);
  const h = perch.height;
  const bark = { cell: CELL.wood, bevel: 0.05 };
  b.push(perch.x, 0, perch.z, -dir);
  b.block(1.15, 0.17, 0.34, '#7a5232', -0.12, h - 0.1, 0, bark);
  b.block(0.5, 0.13, 0.2, '#6a452a', 0.1, h - 0.14, 0.3, { ...bark, ry: -0.7 });
  b.stand(0.2, h - 0.1, 0.2, '#6a452a', -0.5, 0, 0, bark);
  for (const [x, z, r] of [[-0.55, 0.28, 0.24], [-0.6, -0.26, 0.28], [0.05, -0.34, 0.2], [0.22, 0.46, 0.17]]) b.lump(r, '#5f8a34', x, h + 0.05, z, { detail: 0 });
  for (const [x, z] of [[-0.35, 0.42], [-0.42, -0.42], [0.18, -0.4]]) b.ball(0.075, '#8a2c62', x, h + 0.02, z);
  // Footholds up the trunk side.
  for (let i = 0; i < 3; i++) b.block(0.26, 0.06, 0.12, '#c88c4c', 0.5, 0.18 + i * 0.22, 0.12, bark);
  b.pop();
}

// A ledge fixed beside something high, with a ladder up to it. Local +x points away from it.
function ledge(b, g, theme, perch, spot) {
  const dir = Math.atan2(perch.from.z - spot.z - 0.5, perch.from.x - spot.x - 0.5);
  const h = perch.height;
  const wood = { cell: CELL.wood, bevel: 0.022 };
  const dark = shade(theme.wood, 0.7);
  for (const q of [b, g]) q.push(perch.x, 0, perch.z, -dir);
  // Pale new boards, wider than the child, so the ledge catches the eye.
  for (let i = 0; i < 4; i++) b.block(0.185, 0.09, 1.14, i % 2 ? '#eab570' : '#ffd08a', -0.285 + i * 0.19, h - 0.045, 0, wood);
  b.block(0.09, 0.14, 1.2, dark, 0.43, h - 0.08, 0, wood);
  // A red mat edged with gold along the front.
  b.block(0.1, 0.17, 0.74, '#b83c32', 0.47, h - 0.1, 0, { cell: CELL.cloth, bevel: 0.012 });
  g.block(0.025, 0.035, 0.74, '#ffd464', 0.525, h - 0.17, 0, { bevel: 0 });
  for (const side of [-1, 1]) {
    b.block(0.82, 0.11, 0.09, dark, 0.02, h - 0.14, side * 0.5, wood);
    b.stand(0.1, h - 0.13, 0.1, theme.wood, 0.37, 0, side * 0.5, wood);
    // A slanting bracket back toward whatever it leans on.
    b.block(0.7, 0.085, 0.075, dark, 0.04, h - 0.39, side * 0.5, { ...wood, rz: 0.66 });
    g.ball(0.04, '#ffd464', 0.485, h - 0.005, side * 0.5, { sides: 6 });
  }
  // A ladder propped against one end, its top standing proud of the boards.
  const lean = 0.42;
  const long = h + 0.34;
  b.push(0.12, 0, 0.64);
  for (const dx of [-0.19, 0.19]) b.block(0.07, long / Math.cos(lean), 0.07, '#c88c4c', dx, long / 2, 0.24 - (long / 2) * Math.tan(lean), { ...wood, rx: -lean });
  for (let y = 0.17; y < long - 0.1; y += 0.21) b.block(0.42, 0.055, 0.09, '#f0bd76', 0, y, 0.24 - y * Math.tan(lean), wood);
  b.pop();
  for (const q of [b, g]) q.pop();
}

// builders: {b: world chunks, g: glow chunks}
export function buildDevices(scene, s, game, builders) {
  const { world, glow, shade: shadeMat } = materials();
  const { theme } = s;
  const plates = [];
  const bars = new Builder();
  const barGlow = new Builder({ ao: false });
  const solid = (c) => c === '#' || c === 't' || c === ' ' || c === '~' || c === 'L';

  for (const task of game.tasks) {
    if (!task.perch) continue;
    const { x, z } = task.perch;
    if (task.def.tree) bough(builders.b.at(x, z), theme, task.perch, task.def.at[0]);
    else ledge(builders.b.at(x, z), builders.g.at(x, z), theme, task.perch, task.def.at[0]);
  }

  for (let z = 0; z < s.H; z++) {
    for (let x = 0; x < s.W; x++) {
      const c = s.at(x, z);
      if (c !== 'P' && c !== 'G') continue;
      const cx = x + 0.5;
      const cz = z + 0.5;
      const floor = builders.b.at(x, z);
      const lit = builders.g.at(x, z);
      if (c === 'P') {
        // A dressed frame round a dark pit, and the slab that sinks into it.
        floor.tile(x + 0.06, 0.012, z + 0.06, 0.88, 0.88, '#33241a');
        for (const [dx, dz] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
          floor.block(dx ? 0.1 : 0.98, 0.075, dz ? 0.1 : 0.98, shade(theme.cap, 0.86), cx + dx * 0.44, 0.032, cz + dz * 0.44, { cell: CELL.stone, bevel: 0.025 });
        }
        for (const dx of [-1, 1]) for (const dz of [-1, 1]) lit.block(0.1, 0.025, 0.1, LINK, cx + dx * 0.44, 0.08, cz + dz * 0.44, { bevel: 0 });
        const slab = new Builder({ ao: false });
        slab.block(0.7, 0.12, 0.7, shade(theme.cap, 1.02), 0, 0.05, 0, { cell: CELL.stone, bevel: 0.04 });
        const mark = (color) => {
          const g = new Builder({ ao: false });
          g.torus(0.23, 0.036, color, 0, 0.117, 0, { rx: Math.PI / 2, sides: 20 });
          g.block(0.17, 0.022, 0.17, color, 0, 0.115, 0, { ry: Math.PI / 4, bevel: 0 });
          return g.mesh(glow, { cast: false, receive: false });
        };
        const group = new THREE.Group();
        const up = mark(LINK);
        const down = mark(LINK_LIT);
        down.visible = false;
        group.add(slab.mesh(world), up, down);
        group.position.set(cx, 0.045, cz);
        scene.add(group);
        plates.push({ x, z, group, up, down });
        continue;
      }
      // A gate spans between whatever stands on two opposite sides.
      const w = s.at(x - 1, z);
      const e = s.at(x + 1, z);
      const n = s.at(x, z - 1);
      const so = s.at(x, z + 1);
      let alongX = true;
      if (w !== 'G' && e !== 'G') alongX = !(n === 'G' || so === 'G' || (solid(n) && solid(so) && !(solid(w) && solid(e))));
      const ry = alongX ? 0 : Math.PI / 2;
      floor.push(cx, 0, cz, ry);
      floor.tile(-0.5, 0.01, -0.14, 1, 0.28, '#2c1c10');
      for (const side of [-1, 1]) floor.block(1, 0.04, 0.07, shade(theme.cap, 0.82), 0, 0.015, side * 0.17, { bevel: 0.012 });
      floor.pop();
      for (const side of [-1, 1]) {
        const next = s.at(x + (alongX ? side : 0), z + (alongX ? 0 : side));
        if (next === 'G') continue;
        const px = cx + (alongX ? side * 0.45 : 0);
        const pz = cz + (alongX ? 0 : side * 0.45);
        floor.stand(0.2, 1.42, 0.3, shade(theme.wall, 0.88), px, 0, pz, { cell: CELL.stone, bevel: 0.04, ry });
        floor.stand(0.28, 0.1, 0.38, theme.cap, px, 1.42, pz, { bevel: 0.03, ry });
        lit.stand(0.215, 0.09, 0.315, LINK, px, 1.18, pz, { bevel: 0, ry });
        lit.lump(0.1, LINK, px, 1.6, pz, { detail: 0, sy: 1.25 });
      }
      for (const q of [bars, barGlow]) q.push(cx, 0, cz, ry);
      // Planked below, barred above.
      for (let i = 0; i < 5; i++) bars.stand(0.19, 0.58, 0.1, shade(theme.wood, 0.82 + (i % 2) * 0.2), -0.4 + i * 0.2, 0.03, 0, { cell: CELL.wood, bevel: 0.018 });
      for (let i = 0; i < 4; i++) {
        const u = -0.375 + i * 0.25;
        bars.stand(0.085, 0.76, 0.085, shade(theme.wood, 1.06), u, 0.55, 0, { cell: CELL.wood, bevel: 0.018 });
        bars.cyl(0.004, 0.072, 0.17, IRON, u, 1.39, 0, { sides: 4 });
      }
      for (const y of [0.17, 0.57]) bars.block(1.0, 0.085, 0.14, IRON, 0, y, 0, { bevel: 0.015 });
      bars.block(1.0, 0.1, 0.13, IRON, 0, 1.12, 0, { bevel: 0.015 });
      barGlow.block(1.0, 0.055, 0.145, LINK, 0, 1.12, 0, { bevel: 0 });
      barGlow.block(0.17, 0.17, 0.155, LINK, 0, 0.37, 0, { rz: Math.PI / 4, bevel: 0 });
      barGlow.block(0.07, 0.07, 0.165, LINK_DIM, 0, 0.37, 0, { rz: Math.PI / 4, bevel: 0 });
      for (const q of [bars, barGlow]) q.pop();
    }
  }

  // The heavy gate: one great timber shutter that a strong child can heave up.
  const beams = new Builder();
  const marks = new Builder({ ao: false });
  const BRASS = '#ffb43c';
  for (let z = 0; z < s.H; z++) {
    for (let x = 0; x < s.W; x++) {
      if (s.at(x, z) !== 'D') continue;
      const cx = x + 0.5;
      const cz = z + 0.5;
      const alongX = s.at(x - 1, z) === 'D' || s.at(x + 1, z) === 'D' || (solid(s.at(x - 1, z)) && solid(s.at(x + 1, z)));
      const ry = alongX ? 0 : Math.PI / 2;
      const floor = builders.b.at(x, z);
      const lit = builders.g.at(x, z);
      for (const side of [-1, 1]) {
        if (s.at(x + (alongX ? side : 0), z + (alongX ? 0 : side)) === 'D') continue;
        const px = cx + (alongX ? side * 0.45 : 0);
        const pz = cz + (alongX ? 0 : side * 0.45);
        floor.stand(0.22, 1.75, 0.3, shade(theme.wood, 0.7), px, 0, pz, { cell: CELL.wood, bevel: 0.04, ry });
        lit.stand(0.235, 0.12, 0.315, BRASS, px, 1.55, pz, { bevel: 0, ry });
      }
      floor.push(cx, 0, cz, ry);
      floor.block(1, 0.14, 0.22, shade(theme.wood, 0.6), 0, 1.68, 0, { cell: CELL.wood, bevel: 0.03 });
      floor.pop();
      for (const q of [beams, marks]) q.push(cx, 0, cz, ry);
      for (let i = 0; i < 5; i++) beams.stand(0.195, 1.12, 0.13, shade(theme.wood, 0.9 + (i % 2) * 0.22), -0.4 + i * 0.2, 0.03, 0, { cell: CELL.wood, bevel: 0.02 });
      for (const y of [0.2, 0.86]) beams.block(1.0, 0.12, 0.17, IRON, 0, y, 0, { bevel: 0.02 });
      // A brass handhold on each face: here is where to lift.
      for (const side of [-1, 1]) marks.block(0.46, 0.075, 0.05, BRASS, 0, 0.55, side * 0.11, { bevel: 0.012 });
      for (const q of [beams, marks]) q.pop();
    }
  }
  let shutter = null;
  if (!beams.empty) {
    shutter = new THREE.Group();
    shutter.add(beams.mesh(world), marks.mesh(glow, { cast: false, receive: false }));
    scene.add(shutter);
  }

  // All the gates move together, so they are a single pair of meshes.
  let gates = null;
  if (!bars.empty) {
    gates = new THREE.Group();
    gates.add(bars.mesh(world), barGlow.mesh(glow, { cast: false, receive: false }));
    gates.position.y = game.grid.gatesOpen ? SUNK : 0;
    scene.add(gates);
  }

  function update(dt) {
    if (shutter) {
      const want = game.grid.lifted ? 1.0 : 0;
      shutter.position.y += Math.max(-3 * dt, Math.min(2 * dt, want - shutter.position.y));
    }
    if (gates) {
      const want = game.grid.gatesOpen ? SUNK : 0;
      gates.position.y += Math.max(-3.2 * dt, Math.min(3.2 * dt, want - gates.position.y));
    }
    for (const p of plates) {
      const on = (o) => Math.floor(o.x) === p.x && Math.floor(o.z) === p.z;
      const pressed = game.kids.some((k) => !k.hidden && on(k)) || game.items.some((it) => !it.holder && !it.placed && it.size === 'heavy' && on(it));
      p.pressed = pressed;
      p.group.position.y += ((pressed ? -0.045 : 0.045) - p.group.position.y) * Math.min(1, dt * 16);
      p.up.visible = !pressed;
      p.down.visible = pressed;
    }
  }

  return {
    update,
    // How high a pressed or raised plate stands under a figure.
    plateAt(x, z) {
      const p = plates.find((q) => q.x === Math.floor(x) && q.z === Math.floor(z));
      return p ? p.group.position.y + 0.11 : 0;
    },
  };
}
