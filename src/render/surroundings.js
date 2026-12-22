// The land a level stands in: ground, sea, trees and neighbours' houses that fade into the
// parchment. It is scenery only, kept pale and quiet so the eye stays on the level itself.
import * as THREE from 'three';
import { CELL, atlas, rng, AIR } from './mat.js?v=2af3a41';
import { Builder, shade } from './geo.js?v=2af3a41';

const DEPTH = -1.5; // the foot of the masonry the level stands on
const KIND = {
  harbor: 'sea', beach: 'sea',
  farm: 'country', grove: 'country', orchard: 'country', hamlet: 'country', riverbank: 'country', acropolis: 'country', roadside: 'country', camp: 'country', cliff: 'country',
  cave: 'rock', catacomb: 'rock', prison: 'rock',
};
const GROUND = { sea: '#4fb4be', country: '#b7bd78', town: '#d9bd8b', rock: '#a08a72' };
const REACH = 9; // tiles from the level until the land has wholly faded

export function buildSurroundings(scene, s, map, backdrop, dark) {
  const kind = KIND[map.theme] || 'town';
  const { W, H } = s;
  // Far things are drawn in one pass that pales with distance from the level.
  const fade = (m) => {
    m.userData.own = true;
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { uSite: { value: new THREE.Vector4(W / 2, H / 2, W / 2, H / 2) }, uFar: { value: new THREE.Color(backdrop) }, uTime: AIR.uTime });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vLand;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvLand = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec3 vLand;
          uniform vec4 uSite;
          uniform vec3 uFar;
          uniform float uTime;
          float ripple(vec2 p) { return sin(p.x * 1.7 + sin(p.y * 1.3 + uTime * 0.5)) * sin(p.y * 2.1 + sin(p.x * 1.1 - uTime * 0.4)); }`)
        .replace('#include <opaque_fragment>', `
          float away = length(max(abs(vLand.xz - uSite.xy) - uSite.zw, 0.0));
          ${m.userData.sea ? `float w = ripple(vLand.xz * 1.1);
          outgoingLight = mix(outgoingLight, outgoingLight * 1.35 + 0.05, smoothstep(0.55, 0.9, w) * 0.6);
          outgoingLight += smoothstep(0.75, 0.0, abs(away - 0.45 - 0.16 * sin(uTime * 0.9 + vLand.x * 1.5 + vLand.z))) * 0.16;` : ''}
          outgoingLight = mix(outgoingLight, uFar, ${m.userData.sea ? 'smoothstep(3.5, 10.5, away)' : `0.2 + 0.8 * smoothstep(0.5, ${REACH.toFixed(1)}, away)`});
          #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => `land ${!!m.userData.sea}`;
    return m;
  };

  // The ground itself.
  const plain = new THREE.MeshLambertMaterial({ color: GROUND[kind] });
  plain.userData.sea = kind === 'sea';
  const land = new THREE.Mesh(new THREE.PlaneGeometry(W + REACH * 2 + 4, H + REACH * 2 + 4).rotateX(-Math.PI / 2), fade(plain));
  land.position.set(W / 2, DEPTH - 0.03, H / 2);
  scene.add(land);

  const b = new Builder({ cull: -0.05, ao: false });
  const r = rng(W * 91 + H * 17 + map.rows.join('').length);
  r();
  // Nothing may stand on the level's own ground, nor so tall in front that it covers it.
  const near = (x, z, gap) => {
    for (let j = Math.floor(z - gap); j <= z + gap; j++) for (let i = Math.floor(x - gap); i <= x + gap; i++) { const c = s.at(i, j); if (c !== null && c !== ' ') return true; }
    return false;
  };
  const greens = kind === 'country' ? ['#8fb04e', '#a6c25e', '#7c9f48'] : ['#a3b562', '#93a858', '#b4c272'];
  const tree = (x, z, tall) => {
    if (tall && r() < 0.45) {
      for (let i = 0; i < 4; i++) b.lump(0.36 - i * 0.07, shade('#55703f', 0.95 + r() * 0.2), x, DEPTH + 0.5 + i * 0.5, z, { sy: 1.4, cell: CELL.leaf, ry: r() * 3 });
      return;
    }
    if (tall) b.cyl(0.08, 0.13, 0.7, '#8d6c48', x, DEPTH + 0.35, z, { sides: 5 });
    const y = DEPTH + (tall ? 1 : 0.22);
    for (let i = 0; i < 3; i++) b.lump((tall ? 0.48 : 0.34) * (0.8 + r() * 0.4), shade(greens[i % 3], 0.92 + r() * 0.2), x + (r() - 0.5) * 0.6, y + r() * 0.2, z + (r() - 0.5) * 0.6, { sy: 0.8, cell: CELL.leaf, ry: r() * 3 });
  };
  const rock = (x, z) => { for (let i = 0; i < 3; i++) b.lump(0.2 + r() * 0.26, shade('#b7a68c', 0.85 + r() * 0.3), x + (r() - 0.5) * 0.8, DEPTH + 0.1, z + (r() - 0.5) * 0.8, { detail: 0, sy: 0.7, cell: CELL.rock, ry: r() * 3 }); };
  const house = (x, z) => {
    const w = 1.7 + r() * 0.9;
    const d = 1.6 + r() * 0.7;
    const h = 1.3 + r() * 0.9;
    const wall = ['#f2e4c8', '#ecd7b2', '#e6c9a0'][Math.floor(r() * 3)];
    b.block(w, h, d, wall, x, DEPTH + h / 2, z, { bevel: 0.03 });
    if (r() < 0.6) b.cyl(0.25, Math.max(w, d) * 0.78, 0.6, shade('#cf7a4e', 0.92 + r() * 0.16), x, DEPTH + h + 0.28, z, { sides: 4, ry: Math.PI / 4, sx: w / Math.max(w, d), sz: d / Math.max(w, d) });
    else b.block(w + 0.12, 0.14, d + 0.12, '#dcc49a', x, DEPTH + h + 0.05, z, { bevel: 0.03 });
    b.block(0.36, 0.72, 0.04, '#8a5c3a', x + w * 0.12, DEPTH + 0.36, z + d / 2 + 0.01, { bevel: 0 });
    b.block(0.04, 0.34, 0.3, '#6f5a48', x + w / 2 + 0.01, DEPTH + h * 0.62, z - d * 0.1, { bevel: 0 });
  };
  const boat = (x, z) => {
    b.push(x, DEPTH, z, r() * 0.8 - 0.4);
    b.ball(0.5, '#a86f42', 0, 0.12, 0, { sx: 1.7, sy: 0.45, sz: 0.62 });
    b.ball(0.42, '#d9ae78', 0, 0.24, 0, { sx: 1.7, sy: 0.24, sz: 0.55 });
    b.cyl(0.03, 0.04, 1.6, '#8a5f3a', 0, 0.95, 0, { sides: 5 });
    b.quad([-0.62, 0.55, 0.05], [0.62, 0.55, 0.05], [0.4, 1.6, 0.05], [-0.4, 1.6, 0.05], '#fbf0d8');
    b.pop();
  };
  for (let z = -REACH; z < H + REACH; z += 2.1) {
    for (let x = -REACH; x < W + REACH; x += 2.1) {
      const px = x + r() * 1.3;
      const pz = z + r() * 1.3;
      const roll = r();
      // Only what lies behind the level may be tall: in front it would cover the floor.
      const behind = px < -1 || pz < -1;
      const front = px > W || pz > H;
      if (near(px, pz, behind && !front ? 1.9 : 1.1)) continue;
      if (kind === 'sea') { if (roll < 0.05 && behind && !front) boat(px, pz); else if (roll > 0.955) rock(px, pz); }
      else if (kind === 'rock') { if (roll < 0.45) rock(px, pz); }
      else if (kind === 'town' && behind && !front && roll < 0.42) house(px, pz);
      else if (roll < (kind === 'country' ? 0.62 : 0.58)) tree(px, pz, behind && !front);
      else if (roll > 0.93) rock(px, pz);
    }
  }
  if (!b.empty) {
    const m = b.mesh(fade(new THREE.MeshLambertMaterial({ map: atlas(), vertexColors: true })), { cast: false, receive: false });
    scene.add(m);
  }
  return { kind, dark };
}
