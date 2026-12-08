// What people and animals are built from: smooth shaped surfaces, and a skeleton to swing them by.
//
// Each figure is one skinned mesh: its parts are merged, and each part follows a "bone" (long
// robes follow two, so cloth swings with the legs). So a whole figure is one draw, plus its dark
// rim and the see-through shape shown when it is behind something. Small details such as faces
// and trims are left out of the rim and the see-through shape: a rim round a nose and mouth
// runs together into a moustache.
import * as THREE from 'three';
import { materials, ghost } from './mat.js?v=5a93771';
import { Builder, tone } from './geo.js?v=5a93771';

const TAU = Math.PI * 2;

// Add triangles built here to a builder. `shades` brightens or darkens each corner.
function emit(b, positions, index, color, shades) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  // Where a closed surface meets itself, share the normals so no seam shows.
  const n = g.attributes.normal;
  const seen = new Map();
  for (let i = 0; i < n.count; i++) {
    const key = [0, 1, 2].map((c) => Math.round(positions[i * 3 + c] * 1e4)).join();
    if (!seen.has(key)) seen.set(key, []);
    seen.get(key).push(i);
  }
  const sum = new THREE.Vector3();
  const one = new THREE.Vector3();
  for (const same of seen.values()) {
    if (same.length < 2) continue;
    sum.set(0, 0, 0);
    for (const i of same) sum.add(one.fromBufferAttribute(n, i));
    // Opposite faces of a thin sheet must keep their own.
    if (sum.length() < same.length * 0.5) continue;
    sum.normalize();
    for (const i of same) n.setXYZ(i, sum.x, sum.y, sum.z);
  }
  const start = b.count;
  const cull = b.cull;
  if (shades) b.cull = null; // the shades below are matched to the corners in order
  b.geom(g, color);
  b.cull = cull;
  if (shades) {
    for (let k = 0; k < index.length; k++) {
      for (let c = 0; c < 3; c++) b.col[(start + k) * 3 + c] *= shades[index[k]];
    }
  }
  g.dispose();
  return b;
}

// The shape of a profile at height y: [y, rx, rz, x, z], between the two rings around it.
export function ringAt(rings, y) {
  let i = 0;
  while (i < rings.length - 2 && y > rings[i + 1][0]) i++;
  const a = rings[i];
  const c = rings[i + 1];
  const t = Math.min(1, Math.max(0, (y - a[0]) / (c[0] - a[0] || 1)));
  const mix = (k) => (a[k] || 0) + ((c[k] || 0) - (a[k] || 0)) * t;
  return [y, mix(1), mix(2), mix(3), mix(4)];
}

// The part of a profile between two heights, swollen by `grow`: belts, hems and collars.
export function slice(rings, y0, y1, grow = 1.04) {
  const inside = rings.filter((r) => r[0] > y0 && r[0] < y1);
  return [ringAt(rings, y0), ...inside, ringAt(rings, y1)].map(([y, rx, rz, x = 0, z = 0]) => [y, rx * grow, rz * grow, x, z]);
}

// A surface through a stack of ovals, listed from the bottom up as [y, rx, rz, x, z].
// Angle 0 faces +x, the front.
//   gap(y)    half the angle left open at the front (veils, coats, hair round a face)
//   span(y)   only this half angle at the front is drawn (beards)
//   folds     {n, depth}: cloth folds, growing from the top ring to the bottom one
//   lining    also draw the inside, this much darker
export function loft(b, rings, color, { sides = 14, gap = null, span = null, folds = null, lining = 0, cap = false } = {}) {
  const top = rings[rings.length - 1][0];
  const low = rings[0][0];
  const pos = [];
  const shades = [];
  const index = [];
  const sheet = (inward) => {
    const first = pos.length / 3;
    for (const [y, rx, rz, x = 0, z = 0] of rings) {
      const half = span ? span(y) : Math.PI - (gap ? gap(y) : 0);
      const from = span ? -half : Math.PI - half;
      const t = (top - y) / (top - low || 1);
      for (let j = 0; j <= sides; j++) {
        const a = from + (j / sides) * half * 2;
        const wave = folds ? Math.cos(a * folds.n + (folds.turn || 0)) * t : 0;
        const k = (1 + wave * (folds?.depth || 0)) * (inward ? 0.94 : 1);
        pos.push(x + Math.cos(a) * rx * k, y, z + Math.sin(a) * rz * k);
        shades.push((inward ? lining : 1) * (1 + wave * (folds?.shade ?? 0.16)));
      }
    }
    for (let i = 0; i < rings.length - 1; i++) {
      for (let j = 0; j < sides; j++) {
        const p = first + i * (sides + 1) + j;
        const q = p + sides + 1;
        if (inward) index.push(p, p + 1, q, q, p + 1, q + 1);
        else index.push(p, q, p + 1, q, q + 1, p + 1);
      }
    }
  };
  sheet(false);
  if (lining) sheet(true);
  if (cap) {
    for (const [end, up] of [[0, false], [rings.length - 1, true]]) {
      const [y, rx, rz, x = 0, z = 0] = rings[end];
      if (rx < 0.004) continue;
      const first = pos.length / 3;
      pos.push(x, y, z);
      shades.push(1);
      for (let j = 0; j <= sides; j++) {
        const a = (j / sides) * TAU;
        pos.push(x + Math.cos(a) * rx, y, z + Math.sin(a) * rz);
        shades.push(1);
      }
      for (let j = 1; j <= sides; j++) {
        if (up) index.push(first, first + j + 1, first + j);
        else index.push(first, first + j, first + j + 1);
      }
    }
  }
  return emit(b, pos, index, color, shades);
}

// A sheet stretched over rows of points, listed from the bottom up and anticlockwise seen from above.
export function sheet(b, rows, color, shades = null) {
  const wide = rows[0].length;
  const index = [];
  for (let i = 0; i < rows.length - 1; i++) {
    for (let j = 0; j < wide - 1; j++) {
      const p = i * wide + j;
      const q = p + wide;
      index.push(p, q, p + 1, q, q + 1, p + 1);
    }
  }
  return emit(b, rows.flat(2), index, color, shades && rows.flatMap((row, i) => row.map((_, j) => shades(i, j))));
}

// A rounded tube along a path of points, one radius for each. `flat` squashes it into a band;
// `face` says which way the band's flat side looks.
export function tube(b, points, radii, color, { sides = 7, flat = 1, face = [1, 0, 0], ends = 0.8 } = {}) {
  const path = points.map((p) => new THREE.Vector3(...p));
  const r = path.map((_, i) => (Array.isArray(radii) ? radii[Math.min(i, radii.length - 1)] : radii));
  const dir = (i) => path[Math.min(path.length - 1, i + 1)].clone().sub(path[Math.max(0, i - 1)]).normalize();
  const stops = path.map((p, i) => ({ p, t: dir(i), r: r[i] }));
  // A short extra step at each end rounds it off.
  if (ends) {
    const first = stops[0];
    const last = stops[stops.length - 1];
    const cap = (s, way, k, w) => ({ p: s.p.clone().addScaledVector(s.t, way * s.r * ends * k), t: s.t, r: s.r * w });
    stops.unshift(cap(first, -1, 1, 0.02), cap(first, -1, 0.65, 0.72));
    stops.push(cap(last, 1, 0.65, 0.72), cap(last, 1, 1, 0.02));
  }
  const pos = [];
  const index = [];
  const wide = new THREE.Vector3(...face).normalize();
  const across = new THREE.Vector3();
  const thin = new THREE.Vector3();
  const v = new THREE.Vector3();
  stops.forEach((s) => {
    thin.copy(wide).addScaledVector(s.t, -wide.dot(s.t));
    if (thin.lengthSq() < 1e-4) thin.set(0, 0, 1).addScaledVector(s.t, -s.t.z);
    thin.normalize();
    across.crossVectors(thin, s.t);
    for (let j = 0; j <= sides; j++) {
      const a = (j / sides) * TAU;
      v.copy(s.p).addScaledVector(thin, Math.cos(a) * s.r * flat).addScaledVector(across, Math.sin(a) * s.r);
      pos.push(v.x, v.y, v.z);
    }
  });
  for (let i = 0; i < stops.length - 1; i++) {
    for (let j = 0; j < sides; j++) {
      const p = i * (sides + 1) + j;
      const q = p + sides + 1;
      index.push(p, q, p + 1, q, q + 1, p + 1);
    }
  }
  return emit(b, pos, index, color);
}

// Set up bones, let `draw` add parts to them, and return the finished figure.
// The builders are shared between bones, so call part() again just before drawing.
//   layout: [name, parent, x, y, z] with every place given in the figure's own space
//   draw(part, soft): part(name) takes shapes that follow that bone and carry the dark rim;
//   part(name, true) takes details without it. soft(builder, from, fn) lets the shapes added
//   to `builder` since `from` also follow a second bone: fn(x, y, z) gives [name, weight].
export function figure(height, layout, ghostColor, draw) {
  const root = new THREE.Group();
  const bones = [];
  const at = [];
  const named = {};
  const rest = {};
  for (const [name, parent, x, y, z] of layout) {
    const bone = new THREE.Bone();
    const world = new THREE.Vector3(x, y, z);
    const up = parent === null ? null : named[parent];
    bone.position.copy(world);
    if (up) { bone.position.sub(at[bones.indexOf(up)]); up.add(bone); } else root.add(bone);
    named[name] = bone;
    rest[name] = bone.position.clone();
    bones.push(bone);
    at.push(world);
  }
  const index = (name) => bones.indexOf(named[name]);
  const solid = new Builder({ ao: false, skinned: true });
  const fine = new Builder({ ao: false, skinned: true });
  const blends = [];
  const part = (name, detail = false) => {
    const b = detail ? fine : solid;
    b.bone = index(name);
    b.offset.set(0, 0, 0);
    return b;
  };
  const soft = (b, from, fn) => blends.push({ b, from, to: b.count, fn });
  draw(part, soft);

  const rimmed = solid.count;
  solid.append(fine);
  for (const v of fine.skin) solid.skin.push(v);
  const geometry = solid.geometry();
  const bi = geometry.attributes.skinIndex.array;
  const bw = geometry.attributes.skinWeight.array;
  const p = geometry.attributes.position.array;
  for (const { b, from, to, fn } of blends) {
    const shift = b === fine ? rimmed : 0;
    for (let i = from + shift; i < to + shift; i++) {
      const [name, w] = fn(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
      if (w <= 0) continue;
      bi[i * 4 + 1] = index(name);
      bw[i * 4] = 1 - w;
      bw[i * 4 + 1] = w;
    }
  }
  // The same corners again, stopping before the details.
  const bare = new THREE.BufferGeometry();
  for (const [key, attribute] of Object.entries(geometry.attributes)) bare.setAttribute(key, attribute);
  bare.setDrawRange(0, rimmed);

  root.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);
  const { person, outline } = materials();
  const bounds = new THREE.Sphere(new THREE.Vector3(0, height / 2, 0), height);
  const skin = (shape, material, order) => {
    const mesh = new THREE.SkinnedMesh(shape, material);
    root.add(mesh);
    mesh.bind(skeleton, new THREE.Matrix4());
    mesh.boundingSphere = bounds.clone();
    mesh.renderOrder = order;
    return mesh;
  };
  // Order matters: the see-through shape is drawn after the scenery and before the figures.
  skin(bare, ghost(ghostColor), 1);
  skin(bare, outline, 2);
  const main = skin(geometry, person, 3);
  main.castShadow = true;
  return { root, body: named.body, head: named.head, eyes: [named.eyes], named, rest, height, triangles: geometry.attributes.position.count / 3 };
}

// A tapering rod from one point to another.
const UP = new THREE.Vector3(0, 1, 0);
export function rod(b, from, to, r0, r1, color, o = {}) {
  const a = new THREE.Vector3(...from);
  const d = new THREE.Vector3(...to).sub(a);
  const len = d.length();
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize()));
  const mid = a.addScaledVector(d, 0.5);
  b.cyl(r1, r0, len, color, mid.x, mid.y, mid.z, { rx: e.x, ry: e.y, rz: e.z, sides: 7, ...o });
}

// A colour pulled part of the way toward another.
export const mix = (a, b, t) => tone(a).clone().lerp(tone(b), t);
