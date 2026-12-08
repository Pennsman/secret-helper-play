// Builds one merged mesh out of many small painted shapes, so a whole level costs few draw calls.
import * as THREE from 'three';
import { CELL, rng } from './mat.js?v=120e86f';

const WHITE = new THREE.Color(1, 1, 1);
const colors = new Map();
export function tone(c) {
  if (c.isColor) return c;
  if (!colors.has(c)) colors.set(c, new THREE.Color(c));
  return colors.get(c);
}
// A colour made lighter (k > 1) or darker (k < 1).
export const shade = (c, k) => tone(c).clone().multiplyScalar(k);

const PAD = 0.015;
// The camera never turns, so still scenery can leave out whatever faces away from it.
const VIEW = new THREE.Vector3(0.5721, 0.5878, 0.5721);
const M = new THREE.Matrix4();
const N = new THREE.Matrix3();
const E = new THREE.Euler();
const Q = new THREE.Quaternion();
const V = new THREE.Vector3();
const U = new THREE.Vector3();
const ONE = new THREE.Vector3(1, 1, 1);

// Unit shapes are made once and copied.
const shapes = new Map();
function cached(key, make) {
  if (!shapes.has(key)) {
    const g = make();
    shapes.set(key, g.index ? g.toNonIndexed() : g);
  }
  return shapes.get(key);
}

export class Builder {
  // cull: leave out faces whose normal has less than this much of the way toward the camera.
  constructor({ ao = true, skinned = false, seed = 5, cull = null } = {}) {
    this.cull = cull;
    this.pos = [];
    this.nor = [];
    this.uv = [];
    this.col = [];
    this.skin = skinned ? [] : null;
    this.bone = 0;
    this.ao = ao; // darken surfaces close to the ground
    this.offset = new THREE.Vector3(); // added to every vertex, for skinned parts
    this.stack = [new THREE.Matrix4()];
    this.random = rng(seed);
  }

  get empty() { return !this.pos.length; }

  get count() { return this.pos.length / 3; }

  // Take over all of another builder's shapes. Returns where they landed.
  append(other) {
    const start = this.count;
    for (const key of ['pos', 'nor', 'uv', 'col']) for (const v of other[key]) this[key].push(v);
    return { start, count: other.count };
  }

  push(x = 0, y = 0, z = 0, ry = 0, scale = 1) {
    const local = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(scale, scale, scale));
    this.stack.push(this.top.clone().multiply(local));
    return this;
  }

  pop() { this.stack.pop(); return this; }

  get top() { return this.stack[this.stack.length - 1]; }

  vertex(p, n, u, v, c, cell, k) {
    let f = k;
    // Ambient shading toward the floor, as a painter would add it.
    if (this.ao && p.y >= -0.001 && p.y < 0.55 && n.y < 0.5) f *= 0.7 + 0.3 * Math.sqrt(Math.max(0, p.y) / 0.55);
    this.pos.push(p.x + this.offset.x, p.y + this.offset.y, p.z + this.offset.z);
    this.nor.push(n.x, n.y, n.z);
    const cu = PAD + Math.min(1, Math.max(0, u)) * (1 - 2 * PAD);
    const cv = PAD + Math.min(1, Math.max(0, v)) * (1 - 2 * PAD);
    this.uv.push(((cell % 4) + cu) / 4, 1 - (Math.floor(cell / 4) + 1 - cv) / 4);
    this.col.push(c.r * f, c.g * f, c.b * f);
    if (this.skin) this.skin.push(this.bone);
  }

  // Add a ready-made geometry at a place, with a rotation and scale.
  geom(g, color, x = 0, y = 0, z = 0, o = {}) {
    const { rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, cell = CELL.plain, k = 1, order = 'XYZ' } = o;
    const source = g.index ? g.toNonIndexed() : g;
    Q.setFromEuler(E.set(rx, ry, rz, order));
    M.compose(V.set(x, y, z), Q, U.set(sx, sy, sz)).premultiply(this.top);
    N.getNormalMatrix(M);
    const p = source.attributes.position;
    const n = source.attributes.normal;
    const t = source.attributes.uv;
    const c = tone(color);
    const pv = new THREE.Vector3();
    const nv = new THREE.Vector3();
    const turned = this.cull === null ? null : new Float32Array(p.count);
    if (turned) {
      for (let i = 0; i < p.count; i++) turned[i] = nv.fromBufferAttribute(n, i).applyMatrix3(N).normalize().dot(VIEW);
    }
    for (let i = 0; i < p.count; i++) {
      if (turned && i % 3 === 0 && turned[i] < this.cull && turned[i + 1] < this.cull && turned[i + 2] < this.cull) { i += 2; continue; }
      pv.fromBufferAttribute(p, i).applyMatrix4(M);
      nv.fromBufferAttribute(n, i).applyMatrix3(N).normalize();
      this.vertex(pv, nv, t ? t.getX(i) : 0.5, t ? t.getY(i) : 0.5, c, cell, k);
    }
    return this;
  }

  // A box with chamfered edges: the upper edges are painted lighter, which keeps shapes crisp.
  block(w, h, d, color, x, y, z, o = {}) {
    const { bevel = 0.035, cell = CELL.plain, rx = 0, ry = 0, rz = 0, k = 1, jitter = 0, lit = 1.16, bottom = false } = o;
    const hx = w / 2;
    const hy = h / 2;
    const hz = d / 2;
    const b = Math.min(bevel, hx * 0.8, hy * 0.8, hz * 0.8);
    Q.setFromEuler(E.set(rx, ry, rz));
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), Q, ONE).premultiply(this.top);
    const nm = new THREE.Matrix3().getNormalMatrix(m);
    const c = tone(color);
    // Three vertices at every corner, one belonging to each face that meets there.
    const corner = new Map();
    for (const a of [-1, 1]) {
      for (const bb of [-1, 1]) {
        for (const cc of [-1, 1]) {
          const j = () => (jitter ? (this.random() - 0.5) * 2 * jitter : 0);
          const dx = j();
          const dy = j() * 0.5;
          const dz = j();
          corner.set(`${a}${bb}${cc}`, [
            new THREE.Vector3(a * hx + dx, bb * (hy - b) + dy, cc * (hz - b) + dz),
            new THREE.Vector3(a * (hx - b) + dx, bb * hy + dy, cc * (hz - b) + dz),
            new THREE.Vector3(a * (hx - b) + dx, bb * (hy - b) + dy, cc * hz + dz),
          ]);
        }
      }
    }
    const at = (s, axis) => corner.get(`${s[0]}${s[1]}${s[2]}`)[axis];
    const uo = this.random();
    const vo = this.random();
    const spanU = (size) => Math.min(1, Math.max(0.12, size));
    const face = (points) => {
      const mid = new THREE.Vector3();
      points.forEach((p) => mid.add(p));
      mid.divideScalar(points.length);
      const normal = new THREE.Vector3().subVectors(points[1], points[0]).cross(new THREE.Vector3().subVectors(points[2], points[0]));
      if (normal.dot(mid) < 0) { points.reverse(); normal.negate(); }
      normal.normalize();
      if (!bottom && normal.y < -0.9) return;
      const world = normal.clone().applyMatrix3(nm).normalize();
      if (this.cull !== null && world.dot(VIEW) < this.cull) return;
      const ax = Math.abs(normal.x);
      const ay = Math.abs(normal.y);
      const az = Math.abs(normal.z);
      let edge = 1;
      if (ay > 0.2 && ay < 0.95) edge = normal.y > 0 ? lit : 0.82;
      else if (ax > 0.2 && ax < 0.95) edge = 1.04;
      const uv = (p) => {
        const [pu, su, pv, sv] = ay >= ax && ay >= az ? [p.x, w, p.z, d] : ax >= az ? [p.z, d, p.y, h] : [p.x, w, p.y, h];
        const a = spanU(su);
        const bbb = spanU(sv);
        return [uo * (1 - a) + (pu / su + 0.5) * a, vo * (1 - bbb) + (pv / sv + 0.5) * bbb];
      };
      for (let i = 1; i < points.length - 1; i++) {
        for (const p of [points[0], points[i], points[i + 1]]) {
          const [u, v] = uv(p);
          this.vertex(p.clone().applyMatrix4(m), world, u, v, c, cell, k * edge);
        }
      }
    };
    for (const a of [-1, 1]) {
      face([[a, -1, -1], [a, 1, -1], [a, 1, 1], [a, -1, 1]].map((s) => at(s, 0)));
      face([[-1, a, -1], [1, a, -1], [1, a, 1], [-1, a, 1]].map((s) => at(s, 1)));
      face([[-1, -1, a], [1, -1, a], [1, 1, a], [-1, 1, a]].map((s) => at(s, 2)));
    }
    if (b > 0.001) {
      for (const p of [-1, 1]) {
        for (const q of [-1, 1]) {
          face([at([p, q, -1], 0), at([p, q, 1], 0), at([p, q, 1], 1), at([p, q, -1], 1)]);
          face([at([p, -1, q], 0), at([p, 1, q], 0), at([p, 1, q], 2), at([p, -1, q], 2)]);
          face([at([-1, p, q], 1), at([1, p, q], 1), at([1, p, q], 2), at([-1, p, q], 2)]);
          for (const r of [-1, 1]) face([at([p, q, r], 0), at([p, q, r], 1), at([p, q, r], 2)]);
        }
      }
    }
    return this;
  }

  // A plain box standing on y, for the many small parts of furniture.
  stand(w, h, d, color, x, y, z, o = {}) { return this.block(w, h, d, color, x, y + h / 2, z, o); }

  cyl(top, bottom, h, color, x, y, z, o = {}) {
    const sides = o.sides || 10;
    const open = !!o.open;
    const g = cached(`cyl${top.toFixed(3)},${bottom.toFixed(3)},${h.toFixed(3)},${sides},${open}`,
      () => new THREE.CylinderGeometry(top, bottom, h, sides, 1, open));
    return this.geom(g, color, x, y, z, o);
  }

  // Figures are small on screen, so their round parts need fewer faces.
  round(sides) { return this.skin ? Math.max(5, Math.round(sides * 0.7)) : sides; }

  ball(r, color, x, y, z, o = {}) {
    const sides = this.round(o.sides || 10);
    const g = cached(`ball${sides}`, () => new THREE.SphereGeometry(1, sides, Math.max(5, Math.round(sides * 0.7))));
    return this.geom(g, color, x, y, z, { ...o, sx: r * (o.sx || 1), sy: r * (o.sy || 1), sz: r * (o.sz || 1) });
  }

  // Part of a sphere: used for hoods and hair.
  dome(r, color, x, y, z, o = {}) {
    const { arc = 0.55, sides = 14 } = o;
    const g = cached(`dome${arc},${sides}`, () => new THREE.SphereGeometry(1, sides, 8, 0, Math.PI * 2, 0, Math.PI * arc));
    return this.geom(g, color, x, y, z, { ...o, sx: r * (o.sx || 1), sy: r * (o.sy || 1), sz: r * (o.sz || 1) });
  }

  // A lumpy faceted ball: foliage, hay and rubble.
  lump(r, color, x, y, z, o = {}) {
    const detail = o.detail ?? 1;
    const g = cached(`lump${detail}`, () => new THREE.IcosahedronGeometry(1, detail));
    return this.geom(g, color, x, y, z, { ...o, sx: r * (o.sx || 1), sy: r * (o.sy || 1), sz: r * (o.sz || 1) });
  }

  torus(r, tube, color, x, y, z, o = {}) {
    const arc = o.arc || Math.PI * 2;
    const sides = this.round(o.sides || 14);
    const radial = this.skin ? 4 : 5;
    const g = cached(`torus${r.toFixed(3)},${tube.toFixed(3)},${arc.toFixed(3)},${sides},${radial}`,
      () => new THREE.TorusGeometry(r, tube, radial, sides, arc));
    return this.geom(g, color, x, y, z, o);
  }

  // A shape turned from a profile of [radius, height] pairs.
  lathe(profile, color, x, y, z, o = {}) {
    const sides = o.sides || 12;
    const key = `lathe${sides}${profile.map((p) => p.join(':')).join('|')}`;
    const g = cached(key, () => new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), sides));
    return this.geom(g, color, x, y, z, o);
  }

  // A flat four-cornered face, corners given anticlockwise seen from the front.
  quad(a, b, c, d, color, o = {}) {
    const { cell = CELL.plain, k = 1, uv = [[0, 0], [1, 0], [1, 1], [0, 1]], shades = [1, 1, 1, 1] } = o;
    const pts = [a, b, c, d].map((p) => new THREE.Vector3(...p).applyMatrix4(this.top));
    const n = new THREE.Vector3().subVectors(pts[1], pts[0]).cross(new THREE.Vector3().subVectors(pts[2], pts[0])).normalize();
    const col = tone(color);
    for (const i of [0, 1, 2, 0, 2, 3]) this.vertex(pts[i], n, uv[i][0], uv[i][1], col, cell, k * shades[i]);
    return this;
  }

  // A square lying on the ground; turn picks which way its texture faces.
  tile(x, y, z, w, d, color, o = {}) {
    const turn = o.turn || 0;
    const base = [[0, 0], [1, 0], [1, 1], [0, 1]];
    const uv = base.map((_, i) => base[(i + turn) % 4]);
    return this.quad([x, y, z + d], [x + w, y, z + d], [x + w, y, z], [x, y, z], color, { ...o, uv });
  }

  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    if (this.skin) {
      const index = new Uint16Array(this.skin.length * 4);
      const weight = new Float32Array(this.skin.length * 4);
      this.skin.forEach((bone, i) => { index[i * 4] = bone; weight[i * 4] = 1; });
      g.setAttribute('skinIndex', new THREE.BufferAttribute(index, 4));
      g.setAttribute('skinWeight', new THREE.BufferAttribute(weight, 4));
    }
    g.computeBoundingSphere();
    return g;
  }

  mesh(material, { cast = true, receive = true } = {}) {
    const m = new THREE.Mesh(this.geometry(), material);
    m.castShadow = cast;
    m.receiveShadow = receive;
    return m;
  }
}

export { WHITE };
