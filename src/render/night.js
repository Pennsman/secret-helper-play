// Lamps, and the dark. In a dark place the pools of lamplight are drawn from above into a small
// picture of the floor, using the same rays as the rules (a pool stops at whatever blocks sight),
// and every painted surface warms itself from that picture (see mat.js).
import * as THREE from 'three';
import { CELL, NIGHT, NO_LIGHT, materials } from './mat.js?v=d990b70';
import { Builder } from './geo.js?v=d990b70';

const PX = 12; // pixels of the light picture to a tile
const RAYS = 72;
const MAX_RAYS = 900;
const BRONZE = '#c99a44';

// The still part of a lamp: a tall bronze stand, or a hearth for the ones nobody can put out.
export function lampStand(b, light, theme) {
  const x = light.x + 0.5;
  const z = light.z + 0.5;
  if (light.fixed) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      b.block(0.3, 0.24, 0.17, i % 2 ? theme.wall : theme.cap, x + Math.cos(a) * 0.32, 0.12, z + Math.sin(a) * 0.32, { ry: -a + Math.PI / 2, cell: CELL.stone, bevel: 0.045 });
    }
    b.cyl(0.1, 0.19, 0.3, '#4c4448', x, 0.34, z, { sides: 8 });
    b.cyl(0.37, 0.2, 0.22, '#5c5052', x, 0.6, z, { sides: 12 });
    b.torus(0.37, 0.035, '#8a7660', x, 0.71, z, { rx: Math.PI / 2 });
    return 0.75;
  }
  b.cyl(0.18, 0.25, 0.08, '#8a6a30', x, 0.04, z);
  for (let i = 0; i < 3; i++) {
    const a = i * 2.1 + 0.4;
    b.block(0.05, 0.36, 0.05, '#a47e36', x + Math.cos(a) * 0.13, 0.18, z + Math.sin(a) * 0.13, { rz: Math.cos(a) * 0.5, rx: -Math.sin(a) * 0.5, bevel: 0.01 });
  }
  b.cyl(0.035, 0.045, 1.0, BRONZE, x, 0.57, z);
  for (const y of [0.34, 0.72]) b.ball(0.07, '#d9ab52', x, y, z, { sy: 0.7 });
  b.cyl(0.22, 0.09, 0.12, '#d9ab52', x, 1.1, z, { sides: 12 });
  b.ball(0.13, '#c1704a', x, 1.18, z, { sy: 0.6 });
  b.cyl(0.03, 0.05, 0.13, '#c1704a', x + 0.14, 1.19, z + 0.05, { rz: -1.2 });
  return 1.3;
}

function flames(spots) {
  const b = new Builder({ ao: false });
  for (const [x, y, z, s] of spots) {
    b.ball(0.07 * s, '#ff7a18', x, y, z, { sy: 1.6, sides: 7 });
    b.cyl(0.003, 0.055 * s, 0.16 * s, '#ffa82c', x, y + 0.13 * s, z, { sides: 6 });
    b.ball(0.04 * s, '#fff4b4', x, y - 0.01, z + 0.045 * s, { sy: 1.7, sides: 6 });
  }
  return b.mesh(materials().glow, { cast: false, receive: false });
}

let haloTexture;
// A soft round glow that always faces the (never turning) camera.
function halo(size, opacity) {
  if (!haloTexture) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 1, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,226,150,1)');
    grad.addColorStop(0.35, 'rgba(255,170,60,.45)');
    grad.addColorStop(1, 'rgba(255,130,30,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    haloTexture = new THREE.CanvasTexture(c);
    haloTexture.colorSpace = THREE.SRGBColorSpace;
  }
  const material = new THREE.MeshBasicMaterial({ map: haloTexture, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity });
  material.userData.own = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), material);
  m.rotation.order = 'YXZ';
  m.rotation.set((-36 * Math.PI) / 180, Math.PI / 4, 0);
  m.renderOrder = 6;
  return m;
}

// A lamp carried in the hand. Its origin is the handle.
export function handLamp(dark) {
  const b = new Builder({ ao: false });
  b.torus(0.07, 0.016, BRONZE, 0, 0, 0);
  b.cyl(0.012, 0.012, 0.1, BRONZE, 0, -0.1, 0, { sides: 5 });
  b.ball(0.13, '#d9a448', 0, -0.23, 0, { sy: 0.62 });
  b.cyl(0.03, 0.05, 0.14, '#d9a448', 0.14, -0.22, 0, { rz: -1.25 });
  b.cyl(0.07, 0.1, 0.04, '#8a6a30', 0, -0.32, 0);
  const group = new THREE.Group();
  const fire = flames([[0.21, -0.12, 0, 1.25]]);
  const glow = halo(1.0, dark ? 0.85 : 0.3);
  glow.position.set(0.18, -0.08, 0);
  group.add(b.mesh(materials().world), fire, glow);
  return { group, setLit(on) { fire.visible = glow.visible = on; } };
}

// ---------------------------------------------------------------------------
const POOL_VERTEX = `
  uniform vec2 uScale;
  varying vec2 vAt;
  void main() {
    vAt = position.xz;
    gl_Position = vec4(position.xz * uScale * 2.0 - 1.0, 0.0, 1.0);
  }`;
// Nearly even out to the rim, then a short fall: the edge seen is the edge that counts.
const POOL_FRAGMENT = `
  uniform vec2 uCentre;
  uniform float uRadius;
  uniform float uPower;
  varying vec2 vAt;
  void main() {
    float d = distance(vAt, uCentre) / uRadius;
    float v = mix(1.0, 0.55, smoothstep(0.05, 0.95, d)) * (1.0 - smoothstep(0.94, 1.01, d)) * uPower;
    gl_FragColor = vec4(v, v, v, 1.0);
  }`;

export function createNight(scene, game, renderer) {
  const { grid } = game;
  const { W, H } = grid;
  const dark = grid.dark;
  const { outline, person, glow } = materials();
  // By night the rim round each figure turns to moonlight, so no one is lost in the shadows.
  outline.color.set(dark ? '#54609c' : '#2a1408');
  person.emissive.set(dark ? '#241a26' : '#2e1d10');
  NIGHT.uNight.value = dark ? 1 : 0;
  NIGHT.uLightScale.value.set(1 / W, 1 / H);
  NIGHT.uLightMap.value = NO_LIGHT;

  const target = dark ? new THREE.WebGLRenderTarget(W * PX, H * PX, { depthBuffer: false }) : null;
  if (target) NIGHT.uLightMap.value = target.texture;
  const lightScene = new THREE.Scene();
  const eye = new THREE.Camera();

  function pool() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX_RAYS * 9), 3));
    const material = new THREE.ShaderMaterial({
      uniforms: { uScale: { value: new THREE.Vector2(1 / W, 1 / H) }, uCentre: { value: new THREE.Vector2() }, uRadius: { value: 1 }, uPower: { value: 1 } },
      vertexShader: POOL_VERTEX,
      fragmentShader: POOL_FRAGMENT,
      side: THREE.DoubleSide,
      depthTest: false,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendEquation: THREE.MaxEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    lightScene.add(mesh);
    return mesh;
  }

  // Everything within reach of a light, as a fan of rays that stop where sight stops.
  function shape(mesh, x, z, radius) {
    const angles = [];
    for (let i = 0; i < RAYS; i++) angles.push((i / RAYS) * Math.PI * 2 - Math.PI);
    // A pair of rays past every corner of every blocker keeps shadow edges sharp.
    for (let j = Math.floor(z - radius); j <= z + radius; j++) {
      for (let i = Math.floor(x - radius); i <= x + radius; i++) {
        if (grid.opacity(i, j) !== 2) continue;
        for (const [cx, cz] of [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]]) {
          if (Math.hypot(cx - x, cz - z) > radius || angles.length > MAX_RAYS - 3) continue;
          const a = Math.atan2(cz - z, cx - x);
          angles.push(a - 0.0015, a + 0.0015);
        }
      }
    }
    angles.sort((a, b) => a - b);
    const p = mesh.geometry.attributes.position.array;
    const ends = angles.map((a) => {
      const dx = Math.cos(a);
      const dz = Math.sin(a);
      const d = grid.cast(x, z, dx, dz, radius).tall;
      return [x + dx * d, z + dz * d];
    });
    let i = 0;
    ends.forEach(([ax, az], n) => {
      const [bx, bz] = ends[(n + 1) % ends.length];
      p[i++] = x; p[i++] = 0; p[i++] = z;
      p[i++] = ax; p[i++] = 0; p[i++] = az;
      p[i++] = bx; p[i++] = 0; p[i++] = bz;
    });
    mesh.geometry.setDrawRange(0, ends.length * 3);
    mesh.geometry.attributes.position.needsUpdate = true;
    mesh.material.uniforms.uCentre.value.set(x, z);
    mesh.material.uniforms.uRadius.value = radius;
  }

  const wispMaterial = new THREE.MeshBasicMaterial({ color: dark ? '#dce4ff' : '#8a8690', transparent: true, opacity: 0.7, depthWrite: false });
  wispMaterial.userData.own = true;
  const lamps = grid.lights.map((light) => {
    const x = light.x + 0.5;
    const z = light.z + 0.5;
    const top = light.fixed ? 0.82 : 1.34;
    const fire = new THREE.Group();
    if (light.fixed) {
      const coals = new Builder({ ao: false });
      coals.cyl(0.3, 0.3, 0.05, '#c8380c', x, 0.69, z, { sides: 12 });
      for (let i = 0; i < 6; i++) coals.lump(0.075, i % 2 ? '#ff8a20' : '#7a200c', x + Math.cos(i * 1.05) * 0.18, 0.73, z + Math.sin(i * 1.05) * 0.18, { detail: 0 });
      fire.add(coals.mesh(glow, { cast: false, receive: false }));
    }
    const tongues = flames(light.fixed
      ? [[0, 0, 0, 1.9], [-0.14, -0.04, 0.07, 1.2], [0.13, -0.03, -0.08, 1.35]]
      : [[0.04, 0, 0.02, 1.35]]);
    tongues.position.set(x, top, z);
    const glowing = halo(light.fixed ? 1.9 : 1.35, dark ? 0.75 : 0.22);
    glowing.position.set(x, top + 0.06, z);
    fire.add(tongues, glowing);
    // A thread of smoke from a snuffed wick.
    const wisp = new THREE.Group();
    for (let i = 0; i < 5; i++) wisp.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 0), wispMaterial));
    wisp.position.set(x + 0.04, top - 0.08, z);
    scene.add(fire, wisp);
    return { light, x, z, fire, tongues, glowing, wisp, mesh: dark ? pool() : null };
  });

  const carried = [];
  let key = null;

  function update(clock) {
    // Opened locks and gates change where the light falls.
    const next = `${grid.gatesOpen},${game.doors.filter((d) => d.open).length}`;
    const reshape = next !== key;
    key = next;
    lamps.forEach((l, i) => {
      const on = l.light.on;
      l.fire.visible = on;
      l.wisp.visible = !on;
      const flicker = Math.sin(clock * 11 + i * 2.7) * 0.5 + Math.sin(clock * 17.3 + i) * 0.5;
      if (on) {
        l.tongues.scale.set(1 - flicker * 0.05, 1 + flicker * 0.13, 1 - flicker * 0.05);
        l.glowing.scale.setScalar(1 + flicker * 0.05);
      } else {
        l.wisp.children.forEach((puff, n) => {
          const t = (clock * 0.45 + n / 5 + i * 0.13) % 1;
          puff.position.set(Math.sin(t * 7 + n) * 0.13 * t, 0.1 + t * 0.95, Math.cos(t * 5 + n) * 0.07 * t);
          puff.scale.setScalar((0.35 + t) * Math.min(1, (1 - t) * 2.2));
        });
      }
      if (!l.mesh) return;
      l.mesh.visible = on;
      if (reshape) shape(l.mesh, l.x, l.z, l.light.r);
      l.mesh.material.uniforms.uPower.value = 0.97 + flicker * 0.03;
    });
    if (!target) return;
    grid.carried.forEach((c, i) => {
      if (!carried[i]) carried[i] = { mesh: pool() };
      const e = carried[i];
      e.mesh.visible = true;
      const at = `${c.x.toFixed(2)},${c.z.toFixed(2)},${c.r},${next}`;
      if (e.at !== at) shape(e.mesh, c.x, c.z, c.r);
      e.at = at;
    });
    for (let i = grid.carried.length; i < carried.length; i++) carried[i].mesh.visible = false;
    renderer.setRenderTarget(target);
    renderer.render(lightScene, eye);
    renderer.setRenderTarget(null);
  }

  return {
    dark,
    update,
    dispose() {
      target?.dispose();
      for (const m of lightScene.children) { m.geometry.dispose(); m.material.dispose(); }
    },
  };
}
