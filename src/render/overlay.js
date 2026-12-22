// Small merged shapes for the markers, rings and arrows drawn over the level. Colours (and
// how see-through each part is) live in the vertices, so each marker is a single draw.
import * as THREE from 'three';

// parts: [{geometry, color, alpha?, inside?}], drawn in order. "inside" shows only the far
// faces of a shape, which makes it an outline for whatever is drawn after it.
export function mergeFlat(parts) {
  const position = [];
  const color = [];
  for (const { geometry, color: tint, alpha = 1, inside = false, facets = false } of parts) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    const p = g.attributes.position;
    const c = new THREE.Color(tint);
    const n = g.attributes.normal;
    for (let i = 0; i < p.count; i += 3) {
      // Each facet a little lighter or darker by the way it looks, like a cut stone.
      const lit = facets ? 0.82 + 0.5 * Math.max(-0.3, n.getX(i) * -0.35 + n.getY(i) * 0.6 + n.getZ(i) * 0.6) : 1;
      for (const k of inside ? [0, 2, 1] : [0, 1, 2]) {
        position.push(p.getX(i + k), p.getY(i + k), p.getZ(i + k));
        color.push(Math.min(1, c.r * lit), Math.min(1, c.g * lit), Math.min(1, c.b * lit), alpha);
      }
    }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(color, 4));
  return out;
}

// Rings lying flat: bands of [inner, outer, colour, alpha].
export const ringBands = (bands, segments = 36) => mergeFlat(bands.map(([inner, outer, color, alpha]) => ({
  geometry: new THREE.RingGeometry(inner, outer, segments).rotateX(-Math.PI / 2), color, alpha,
})));

export const gemShape = (color) => mergeFlat([
  { geometry: new THREE.OctahedronGeometry(0.27), color: '#3a1c08', inside: true },
  { geometry: new THREE.OctahedronGeometry(0.2), color },
  { geometry: new THREE.OctahedronGeometry(0.085).translate(-0.03, 0.04, 0.02), color: '#fffbe4', alpha: 0.8 },
]);
