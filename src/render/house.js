// Builds the still parts of a level: masonry, furniture, hiding places, rugs and room names.
import * as THREE from 'three';
import { materials, rng, CELL } from './mat.js?v=2af3a41';
import { floorNames } from './floornames.js?v=2af3a41';
import { Builder, shade } from './geo.js?v=2af3a41';
import { survey, chunks, buildMasonry, buildDoor, SQUARE } from './walls.js?v=2af3a41';
import { FURNITURE, HIDES, DECOR, rug } from './furniture.js?v=2af3a41';
import { buildPlants } from './plants.js?v=2af3a41';
import { buildDevices } from './devices.js?v=2af3a41';
import { lampStand } from './night.js?v=2af3a41';

const PLANTED = new Set(['olive', 'palm', 'bush']);
const TURNS = [0, Math.PI / 2, Math.PI, -Math.PI / 2];

// Which way should it face? Long things lie along their long side; backs go to walls;
// when there is a choice the front turns toward the camera (+z or +x).
function orient(s, f, w, d, type) {
  let options = w > d ? [0, 2] : d > w ? [1, 3] : [0, 1, 2, 3];
  const wall = (x, z) => { const c = s.at(x, z); return c === '#' || c === 'o' || c === ' ' || c === null ? 1 : 0; };
  const along = (count, test) => Array.from({ length: count }, (_, i) => test(i)).reduce((a, b) => a + b, 0) / count;
  // Wall cover behind each facing.
  const behind = [
    along(w, (i) => wall(f.x + i, f.z - 1)),
    along(d, (i) => wall(f.x - 1, f.z + i)),
    along(w, (i) => wall(f.x + i, f.z + d)),
    along(d, (i) => wall(f.x + w, f.z + i)),
  ];
  // A bed's head, not its side, belongs against a wall.
  if (type === 'bed') {
    options = w > d ? [0, 2] : d > w ? [3, 1] : [0, 1, 2, 3];
    const head = [behind[1], behind[2], behind[3], behind[0]];
    return TURNS[options.sort((a, b) => head[b] - head[a])[0]];
  }
  const score = (t) => behind[t] * 4 + (t < 2 ? 1 : 0) + (t === 0 ? 0.1 : 0);
  return TURNS[options.sort((a, b) => score(b) - score(a))[0]];
}

// How high something stands at a tile, as far as hiding what is behind it goes.
function bulk(s, heights, x, z) {
  const c = s.at(x, z);
  if (c === 't') return 1.8;
  if (c === '"') return 1.15;
  if (c === '#' || c === '=' || c === 'o') return s.height(x, z);
  return heights.get(`${x},${z}`) || 0;
}

// Pieces the camera can barely see, tucked behind a wall or something taller, are outlined
// through it, so that nothing blocks the way unseen.
function ghosts(s, map, heights) {
  const lines = new Builder({ ao: false });
  const lamps = (map.lights || []).map((l) => ({ x: l.x, z: l.z }));
  for (const f of [...map.furniture, ...map.hides, ...lamps]) {
    const w = f.w || 1;
    const d = f.d || 1;
    const own = (x, z) => x >= f.x && z >= f.z && x < f.x + w && z < f.z + d;
    let tried = 0;
    let lost = 0;
    for (const y of [0.2, 0.6, 1]) {
      for (const [u, v] of [[0.5, 0.5], [0.2, 0.8], [0.8, 0.2]]) {
        tried++;
        for (let t = 0.1; t < 3; t += 0.1) {
          // The camera looks down the diagonal, rising about one unit for every unit across x and z.
          const x = Math.floor(f.x + u * w + t);
          const z = Math.floor(f.z + v * d + t);
          if (!own(x, z) && bulk(s, heights, x, z) > y + t * 1.03) { lost++; break; }
        }
      }
    }
    if (lost / tried < 0.6) continue;
    const hide = map.hides.includes(f);
    const color = hide ? '#8dffa4' : '#fff4d8';
    const edge = (x, z, sx, sz) => lines.tile(x, 0.14, z, sx, sz, color);
    edge(f.x + 0.04, f.z + 0.04, w - 0.08, 0.07);
    edge(f.x + 0.04, f.z + d - 0.11, w - 0.08, 0.07);
    edge(f.x + 0.04, f.z + 0.11, 0.07, d - 0.22);
    edge(f.x + w - 0.11, f.z + 0.11, 0.07, d - 0.22);
  }
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.6, depthTest: false, depthWrite: false });
  material.userData.own = true;
  const mesh = lines.empty ? new THREE.Group() : lines.mesh(material, { cast: false, receive: false });
  mesh.renderOrder = 2;
  mesh.userData.ghost = true;
  return mesh;
}

export function buildHouse(scene, game) {
  const { map } = game;
  const s = survey(map);
  const { theme } = s;
  const { world, glow: glowMat, blob: blobMat } = materials();
  const masonry = buildMasonry(scene, s, map);

  const solid = chunks({ cull: -0.02 });
  const bright = chunks({ ao: false, cull: -0.02 });
  const lights = masonry.lights;
  const contact = new Builder({ ao: false });
  // How high the thing on each tile is, for items and markers resting on it.
  const heights = new Map();
  const note = (f, w, d, h) => {
    for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) heights.set(`${f.x + i},${f.z + j}`, h);
  };
  const shadow = (cx, cz, w, d) => contact.tile(cx - w * 0.72, 0.013, cz - d * 0.72, w * 1.44, d * 1.44, '#4a2808', { uv: SQUARE });

  // Whatever blocks the way stands on a raised bed of stone that fills its tiles, so the floor
  // that can be walked and the floor that cannot are told apart at a glance.
  const plinth = (x, z, w, d, planted = false) => {
    const b = solid.at(x + w / 2, z + d / 2);
    const stoneLook = { cell: CELL.stone, bevel: 0.04 };
    b.block(w - 0.05, 0.12, d - 0.05, shade(theme.cap, 0.8), x + w / 2, 0.06, z + d / 2, stoneLook);
    b.tile(x + 0.13, 0.123, z + 0.13, w - 0.26, d - 0.26, planted ? '#8a6440' : shade(theme.wall, 0.7), { cell: planted ? CELL.earthA : CELL.stone });
  };

  const place = (f, builders, build, i) => {
    const w = f.w || 1;
    const d = f.d || 1;
    const turn = orient(s, f, w, d, f.type);
    const swapped = Math.abs(Math.sin(turn)) > 0.5;
    const p = { ...builders, theme, dark: s.dark, r: rng(f.x * 733 + f.z * 191 + i * 17 + 5) };
    p.r(); p.r();
    for (const b of Object.values(builders)) b.push(f.x + w / 2, 0, f.z + d / 2, turn);
    const height = build(p, swapped ? d : w, swapped ? w : d);
    for (const b of Object.values(builders)) b.pop();
    note(f, w, d, height);
    shadow(f.x + w / 2, f.z + d / 2, w, d);
    return height;
  };

  map.furniture.forEach((f, i) => {
    const at = [f.x + (f.w || 1) / 2, f.z + (f.d || 1) / 2];
    const builders = { b: solid.at(...at), g: bright.at(...at), l: lights };
    plinth(f.x, f.z, f.w || 1, f.d || 1, PLANTED.has(f.type));
    place(f, builders, FURNITURE[f.type] || FURNITURE.chest, i);
  });

  // All the hiding places share one mesh. Each remembers its own stretch of it, so that one
  // can be made to wobble on its own.
  const packed = new Builder({ cull: -0.06 });
  const hides = map.hides.map((f, i) => {
    const w = f.w || 1;
    const d = f.d || 1;
    const b = new Builder({ cull: -0.06 });
    const at = [f.x + w / 2, f.z + d / 2];
    plinth(f.x, f.z, w, d, PLANTED.has(f.type));
    const height = place(f, { b, g: bright.at(...at), l: lights }, HIDES[f.type] || HIDES.basket, i + 400);
    return { ...packed.append(b), x: at[0], z: at[1], height, angle: 0 };
  });
  let hideMesh = null;
  let rest = null;
  if (!packed.empty) {
    hideMesh = packed.mesh(world);
    rest = hideMesh.geometry.attributes.position.array.slice();
    scene.add(hideMesh);
  }
  // Turn one hiding place about its own middle.
  function wobble(i, angle) {
    const h = hides[i];
    if (!hideMesh || h.angle === angle) return;
    h.angle = angle;
    const p = hideMesh.geometry.attributes.position;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    for (let v = h.start; v < h.start + h.count; v++) {
      const dx = rest[v * 3] - h.x;
      const dz = rest[v * 3 + 2] - h.z;
      p.array[v * 3] = h.x + dx * cos + dz * sin;
      p.array[v * 3 + 2] = h.z - dx * sin + dz * cos;
    }
    p.needsUpdate = true;
  }

  for (const light of game.grid.lights) {
    const { x, z } = light;
    plinth(x, z, 1, 1);
    heights.set(`${x},${z}`, lampStand(solid.at(x, z), light, theme));
    shadow(x + 0.5, z + 0.5, 0.8, 0.8);
  }
  scene.add(ghosts(s, map, heights));
  const plants = buildPlants(scene, s, map, solid);
  const devices = buildDevices(scene, s, game, { b: solid, g: bright });

  const flat = solid.at(0, 0);
  (map.rugs || []).forEach((r, i) => rug(solid.at(r.x, r.z), r, i, theme));
  // The sign of the fish woven into the hideout mat.
  const safe = [];
  map.rows.forEach((row, z) => [...row].forEach((c, x) => { if (c === 'h') safe.push([x, z]); }));
  if (safe.length) {
    const mx = safe.reduce((a, [x]) => a + x + 0.5, 0) / safe.length;
    const mz = safe.reduce((a, [, z]) => a + z + 0.5, 0) / safe.length;
    if (s.at(Math.floor(mx), Math.floor(mz)) === 'h' && !heights.has(`${Math.floor(mx)},${Math.floor(mz)}`)) {
      const g = bright.at(mx, mz);
      g.push(mx, 0.004, mz, Math.PI / 4, 1.7);
      DECOR.fishmark({ g, b: flat, theme });
      g.pop();
    }
  }
  for (const [i, item] of (map.decor || []).entries()) {
    const build = DECOR[item.type];
    if (!build) continue;
    const x = item.x;
    const z = item.z;
    const p = { b: solid.at(x, z), g: bright.at(x, z), l: lights, theme, r: rng(i * 97 + 3) };
    // Positions in level data are in tiles; rot is a turn about the upright axis, in radians.
    for (const b of [p.b, p.g]) b.push(x, 0, z, -(item.rot || 0));
    build(p);
    for (const b of [p.b, p.g]) b.pop();
    if (item.type !== 'fishmark') shadow(x, z, 0.8, 0.8);
  }

  solid.addTo(scene, world);
  bright.addTo(scene, glowMat, { cast: false, receive: false });
  if (!contact.empty) {
    const m = contact.mesh(blobMat, { cast: false, receive: false });
    scene.add(m);
  }
  if (!lights.empty) scene.add(lights.mesh(masonry.lightMat, { cast: false, receive: false }));

  // Rugs and the like are not in `heights`, so names may be lettered across them.
  scene.add(floorNames(map, heights, game.grid.dark));

  const doors = game.doors.map((d) => {
    const door = buildDoor(s, d);
    scene.add(door.group);
    return door;
  });

  return {
    hides,
    wobble,
    doors,
    plants,
    devices,
    // Height of whatever stands on the ground at a point.
    heightAt(x, z) {
      const tile = s.at(Math.floor(x), Math.floor(z));
      if (tile === '=') return 0.55;
      return heights.get(`${Math.floor(x)},${Math.floor(z)}`) || 0;
    },
    water: masonry.water,
    survey: s,
  };
}
