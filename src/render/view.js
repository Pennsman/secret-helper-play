// Draws a running level: the isometric camera, moving characters, sight cones, noise rings and markers.
import * as THREE from 'three';
import { buildHouse } from './house.js?v=5e51009';
import { kidModel, npcModel, itemModel } from './characters.js?v=5e51009';
import { materials, label, parchment, NIGHT, AIR } from './mat.js?v=5e51009';
import { buildSurroundings } from './surroundings.js?v=5e51009';
import { createFx } from './fx.js?v=5e51009';
import { createNight, handLamp } from './night.js?v=5e51009';
import { STEP_REACH, earsOf, carries } from '../sim/npc.js?v=5e51009';
import { heaps, piles } from '../sim/sweep.js?v=5e51009';
import { Builder } from './geo.js?v=5e51009';
import { mergeFlat, ringBands, gemShape } from './overlay.js?v=5e51009';

// The camera looks toward -x, -z. Screen-up on the ground is (-sin YAW, -cos YAW).
const YAW = Math.PI / 4;
const PITCH = (36 * Math.PI) / 180; // close to true isometric
const BACK = new THREE.Vector3(Math.sin(YAW) * Math.cos(PITCH), Math.sin(PITCH), Math.cos(YAW) * Math.cos(PITCH));
const RIGHT = new THREE.Vector3(Math.cos(YAW), 0, -Math.sin(YAW));
const UPWARD = new THREE.Vector3().crossVectors(BACK, RIGHT);
const ACROSS = 10.6; // tiles across a portrait screen at zoom 1
const DOWN = 11.5; // at least this many units high on a wide screen
const LEAD = 0.9; // how far the view looks ahead of a child on the move, in tiles
const NAME_REACH = 1.25; // a grown-up is named within this share of how far they see
const NAME_TIME = 2.5; // seconds a child's name stays up after switching to them

const RAYS = 56;
const LIGHT = {
  morning: { sky: '#fff4e0', ground: '#a98262', sun: '#ffdfa8', power: 2.75, ambient: 1.55, from: [-0.38, 0.78, 0.5] },
  noon: { sky: '#fdf8ee', ground: '#ab8c6c', sun: '#fff0d2', power: 2.7, ambient: 1.6, from: [-0.22, 0.9, 0.36] },
  evening: { sky: '#f6d5c4', ground: '#7d5a70', sun: '#ffac5c', power: 2.9, ambient: 1.42, from: [-0.55, 0.6, 0.5] },
  // Dark places: moonlight, kept bright enough to read on a phone out of doors.
  night: { sky: '#a6bcf4', ground: '#5c4e74', sun: '#b4c8ff', power: 1.05, ambient: 1.18, from: [-0.3, 0.8, 0.45] },
};
const SOLID = [0.375, 0.625]; // a point on the stripe texture that is fully opaque
const CALM = new THREE.Color('#ffbe00');
const WARY = new THREE.Color('#ff6f00');
const ALARM = new THREE.Color('#e81414');

// A material that belongs to one level and is thrown away with it.
const flat = (options) => {
  const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, ...options });
  m.userData.own = true;
  return m;
};
const flatRing = (inner, outer, segments = 40) => new THREE.RingGeometry(inner, outer, segments).rotateX(-Math.PI / 2);

let stripeCache;
function stripes() {
  if (stripeCache) return stripeCache;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(255,255,255,.55)';
  g.fillRect(0, 0, 64, 64);
  g.strokeStyle = '#fff';
  g.lineWidth = 13;
  for (let i = -64; i <= 128; i += 32) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i + 64, 64);
    g.stroke();
  }
  stripeCache = new THREE.CanvasTexture(c);
  stripeCache.colorSpace = THREE.SRGBColorSpace;
  stripeCache.wrapS = stripeCache.wrapT = THREE.RepeatWrapping;
  return stripeCache;
}

// A sight cone is one mesh: the striped far band, the solid near band, an unused band, then the
// outline.
const BAND = RAYS * 6;
const OUTLINE = BAND * 3;
const VERTS = OUTLINE + (RAYS + 2) * 6;

// In the dark, the near band of a cone is solid only where lamplight falls; in shadow it turns to
// the faint stripes, because there only a standing child is seen.
function duskShader(material, uniforms) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, NIGHT, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vGround;\nvarying float vShade;\nattribute float aShade;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n vGround = (modelMatrix * vec4(transformed, 1.0)).xz;\n vShade = aShade;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec2 vGround;
        uniform sampler2D uLightMap;
        uniform vec2 uLightScale;
        uniform float uNight;
        uniform vec2 uEye;
        uniform float uClear;
        varying float vShade;`)
      .replace('#include <opaque_fragment>', `if (distance(vGround, uEye) < uClear) discard;
        if (uNight > 0.0 && vShade > 0.5) {
          float lamp = smoothstep(0.1, 0.28, texture2D(uLightMap, vGround * uLightScale).r);
          diffuseColor.a *= mix(texture2D(map, vGround * 1.3).a, 1.0, lamp);
        }
        #include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => 'dusk-cone';
  return material;
}

function coneMesh(through) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(VERTS * 3), 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(VERTS * 4), 4));
  const uv = new Float32Array(VERTS * 2);
  // Everything but the far band reads one solid spot in the middle of a stripe.
  for (let i = BAND; i < VERTS; i++) { uv[i * 2] = SOLID[0]; uv[i * 2 + 1] = SOLID[1]; }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  // Marks the near band, the part that is solid in light and striped in shadow.
  const shade = new Float32Array(VERTS);
  shade.fill(1, BAND, BAND * 2);
  geometry.setAttribute('aShade', new THREE.BufferAttribute(shade, 1));
  const uniforms = { uEye: { value: new THREE.Vector2() } };
  // uClear leaves a gap round the feet, so the faint copy never tints its own owner.
  const m = new THREE.Mesh(geometry, duskShader(flat({ side: THREE.DoubleSide, vertexColors: true, map: stripes() }), { ...uniforms, uClear: { value: 0 } }));
  m.frustumCulled = false;
  m.renderOrder = 3;
  m.userData.uniforms = uniforms;
  // Among trees, the cone is also drawn faintly through whatever stands over it.
  if (through) {
    const faint = new THREE.Mesh(geometry, duskShader(flat({
      side: THREE.DoubleSide, vertexColors: true, map: stripes(), opacity: 0.26, depthFunc: THREE.GreaterDepth,
    }), { ...uniforms, uClear: { value: 1.25 } }));
    faint.frustumCulled = false;
    faint.renderOrder = 4;
    m.add(faint);
  }
  return m;
}

// Fill a fan between two distance lists (inner and outer edge for every ray).
function fillBand(m, first, x, z, angles, inner, outer, y, striped) {
  const p = m.geometry.attributes.position.array;
  const t = m.geometry.attributes.uv.array;
  let i = first * 3;
  let j = first * 2;
  const put = (a, d) => {
    const px = x + Math.cos(a) * d;
    const pz = z + Math.sin(a) * d;
    p[i++] = px; p[i++] = y; p[i++] = pz;
    // Stripes are fixed to the ground, so they do not crawl as someone turns.
    if (striped) { t[j++] = px * 1.3; t[j++] = pz * 1.3; }
  };
  for (let r = 0; r < RAYS; r++) {
    const a = angles[r];
    const b = angles[r + 1];
    put(a, inner[r]); put(a, outer[r]); put(b, outer[r + 1]);
    put(a, inner[r]); put(b, outer[r + 1]); put(b, inner[r + 1]);
  }
}

// A band of even width along a closed outline of [x, z] points.
function fillEdge(m, first, points, width, y) {
  const p = m.geometry.attributes.position.array;
  let i = first * 3;
  const put = (x, z) => { p[i++] = x; p[i++] = y; p[i++] = z; };
  for (let s = 0; s < points.length; s++) {
    const [ax, az] = points[s];
    const [bx, bz] = points[(s + 1) % points.length];
    const len = Math.hypot(bx - ax, bz - az) || 1;
    const nx = (-(bz - az) / len) * (width / 2);
    const nz = ((bx - ax) / len) * (width / 2);
    // Reach a little past each end so the corners close up.
    const ex = ((bx - ax) / len) * (width * 0.3);
    const ez = ((bz - az) / len) * (width * 0.3);
    put(ax - ex + nx, az - ez + nz); put(ax - ex - nx, az - ez - nz); put(bx + ex - nx, bz + ez - nz);
    put(ax - ex + nx, az - ez + nz); put(bx + ex - nx, bz + ez - nz); put(bx + ex + nx, bz + ez + nz);
  }
}

const EDGE = new THREE.Color();
// Colour the three parts. The colour only changes with suspicion, so skip repeats.
function tint(m, color, near, far) {
  const key = `${color.getHex()},${near.toFixed(2)}`;
  if (m.userData.key === key) return;
  m.userData.key = key;
  EDGE.copy(color).multiplyScalar(0.6);
  const c = m.geometry.attributes.color;
  for (let i = 0; i < VERTS; i++) {
    const outline = i >= BAND * 2;
    const k = outline ? EDGE : color;
    c.setXYZW(i, k.r, k.g, k.b, i < BAND ? far : outline ? 0.95 : near);
  }
  c.needsUpdate = true;
}

export function createView(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  let frames = 0;
  // How finely everything is drawn. The page lowers this on a phone that cannot keep up (see quality.js).
  const TIERS = [{ ratio: 1, shadow: 1024, every: 3 }, { ratio: 1.35, shadow: 1024, every: 2 }, { ratio: 1.75, shadow: 2048, every: 2 }, { ratio: 2.25, shadow: 2048, every: 2 }];
  let tier = 2;
  let sun = null;
  renderer.setPixelRatio(Math.min(devicePixelRatio, TIERS[tier].ratio));
  // The parts of the screen the controls lie over, in pixels: what matters is kept between them.
  const inset = { top: 0, bottom: 0 };
  container.appendChild(renderer.domElement);

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 220);
  camera.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(RIGHT, UPWARD, BACK));
  let scene;
  let parts;
  let game;
  let W = 32;
  let H = 24;
  let kids;
  let npcs;
  let items;
  let decoys;
  let rings;
  let sweeps = [];
  let markers;
  let aimDot;
  let reachRing; // how far the child in hand would be heard
  let labels = [];
  let names = []; // room names lettered on the floor
  let night;
  let lamps = []; // those carried by people
  let lights = [];
  let box; // the corners of everything built, for the overview
  let clock = 0;
  let stage = null; // the pool of light they dance in
  let wonAt = null; // when the children began to celebrate
  let fx;
  let opened = 0; // seconds since the level was shown
  const ahead = new THREE.Vector3();
  const focus = new THREE.Vector3();
  let span = ACROSS; // width of the view in world units
  const settings = { zoom: 1, overview: false, hearing: false };

  // The 3D view fills the whole screen; the controls float over it.
  const size = { w: 1, h: 1 };
  function frame() {
    const w = span;
    const h = (span * size.h) / size.w;
    camera.left = -w / 2;
    camera.right = w / 2;
    camera.top = h / 2;
    camera.bottom = -h / 2;
    camera.position.copy(focus).addScaledVector(BACK, 90).addScaledVector(UPWARD, ((inset.top - inset.bottom) / 2) * (w / size.w));
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    // Labels and markers keep a readable size on screen at any zoom.
    const perPixel = w / size.w;
    for (const s of labels) s.scale.set(s.userData.px * perPixel * s.userData.ratio, s.userData.px * perPixel, 1);
  }

  // What the camera wants to look at, and how wide.
  function aimCamera() {
    const aspect = size.w / size.h;
    if (settings.overview) {
      const { lo, hi } = box;
      const middle = new THREE.Vector3(W / 2, 0, H / 2);
      const goal = new THREE.Vector3()
        .addScaledVector(RIGHT, (lo[0] + hi[0]) / 2)
        .addScaledVector(UPWARD, (lo[1] + hi[1]) / 2)
        .addScaledVector(BACK, middle.dot(BACK));
      return { goal, wide: Math.max(hi[0] - lo[0], (hi[1] - lo[1]) * aspect) * 1.04 };
    }
    // Follow the active kid, a little ahead of where they are going.
    const k = game.active();
    // When all is won the view comes in close on the children, lined up for their dances.
    if (stage) return { goal: stage.position.clone().setY(0.75), wide: Math.max(4.4, stage.userData.wide, 7 * aspect) };
    const wide = Math.max(ACROSS, DOWN * aspect) * settings.zoom;
    const tx = k.x + ahead.x;
    const tz = k.z + ahead.z;
    const clamp = (v, lo, hi) => (lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v)));
    const edge = Math.min(4, wide * 0.36);
    return { goal: new THREE.Vector3(clamp(tx, edge, W - edge), 0.6, clamp(tz, edge, H - edge)), wide };
  }

  function setQuality(next) {
    next = Math.max(0, Math.min(TIERS.length - 1, next));
    if (next === tier) return;
    tier = next;
    renderer.setPixelRatio(Math.min(devicePixelRatio, TIERS[tier].ratio));
    if (sun && sun.shadow.mapSize.x !== TIERS[tier].shadow) {
      sun.shadow.mapSize.setScalar(TIERS[tier].shadow);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
    }
    resize();
  }

  function setInsets(top, bottom) {
    inset.top = top;
    inset.bottom = bottom;
  }

  function resize() {
    size.w = Math.max(1, container.clientWidth);
    size.h = Math.max(1, container.clientHeight);
    renderer.setSize(size.w, size.h);
    if (!scene) return;
    ({ wide: span } = aimCamera());
    frame();
    // Redraw at once, since resizing clears the canvas.
    renderer.shadowMap.needsUpdate = true;
    draw();
  }

  // The scene, then anything that must not be hidden: a child up on a ledge behind something tall.
  function draw() {
    renderer.render(scene, camera);
    if (!kids?.some((k) => k.layer === 1)) return;
    const { background } = scene;
    scene.background = null;
    renderer.autoClear = false;
    renderer.clearDepth();
    camera.layers.set(1);
    // The dance is lit like a morning, whatever the hour.
    const dim = stage && NIGHT.uNight.value;
    const [sky] = lights;
    const kept = dim && [sky.color.clone(), sky.groundColor.clone(), sky.intensity, sun.color.clone(), sun.intensity];
    if (dim) {
      NIGHT.uNight.value = 0;
      const day = LIGHT.morning;
      sky.color.set(day.sky); sky.groundColor.set(day.ground); sky.intensity = day.ambient;
      sun.color.set(day.sun); sun.intensity = day.power;
    }
    renderer.render(scene, camera);
    if (dim) {
      NIGHT.uNight.value = dim;
      sky.color.copy(kept[0]); sky.groundColor.copy(kept[1]); sky.intensity = kept[2];
      sun.color.copy(kept[3]); sun.intensity = kept[4];
    }
    camera.layers.set(0);
    renderer.autoClear = true;
    scene.background = background;
  }
  new ResizeObserver(resize).observe(container);
  resize();

  // The screen-space bounds of the site, whatever its shape.
  function bounds() {
    const lo = [Infinity, Infinity];
    const hi = [-Infinity, -Infinity];
    const v = new THREE.Vector3();
    game.map.rows.forEach((row, z) => [...row].forEach((c, x) => {
      if (c === ' ') return;
      const front = !(game.map.rows[z + 1]?.[x + 1] && game.map.rows[z + 1][x + 1] !== ' ');
      for (const [dx, dz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        for (const y of [-1.55, c === 't' ? 2.3 : front && dx && dz ? 1 : c === '#' ? 2.1 : 1.2]) {
          v.set(x + dx, y, z + dz);
          [v.dot(RIGHT), v.dot(UPWARD)].forEach((n, i) => { lo[i] = Math.min(lo[i], n); hi[i] = Math.max(hi[i], n); });
        }
      }
    }));
    return { lo, hi };
  }

  function discard(old) {
    old.traverse((o) => {
      // Sprites share one geometry inside the library; everything else is ours.
      if (!o.isSprite) o.geometry?.dispose();
      if (o.isSkinnedMesh) o.skeleton.dispose();
      if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); }
      else if (o.material?.userData?.own) {
        if (o.material.userData.ownMap) o.material.map.dispose();
        if (o.material.userData.shore) o.material.userData.shore.dispose();
        o.material.dispose();
      }
      if (o.isInstancedMesh) o.dispose();
      if (o.isLight) o.shadow?.dispose?.();
    });
  }

  function tag(text, color, px, plate) {
    const s = label(text, color, px, plate);
    labels.push(s);
    return s;
  }

  // A floating gem over a spot, with a ring on the ground, both rimmed in dark so they show on pale stone.
  // Each is one mesh, so a screen full of chores stays cheap.
  // A patch of dust, the pile it is heading for, and crumbs showing the way between them.
  function sweepModel(task) {
    const disc = (radius, color, opacity, y) => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(radius, 18).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
      m.position.y = y;
      return m;
    };
    const makeDust = () => {
      const dust = new THREE.Group();
      dust.add(disc(0.52, '#4a3014', 0.6, 0.05));
      for (let i = 0; i < 16; i++) {
        const a = i * 2.4;
        const r = 0.07 + ((i * 7) % 10) * 0.037;
        const bit = disc(0.06 + (i % 3) * 0.025, i % 2 ? '#3d2a12' : '#c2a86e', 1, 0.065 + i * 0.0004);
        bit.position.x = Math.cos(a) * r;
        bit.position.z = Math.sin(a) * r;
        dust.add(bit);
      }
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.52, 0.6, 28).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: '#ffd23c', transparent: true, depthWrite: false }));
      ring.position.y = 0.07;
      dust.add(ring);
      scene.add(dust);
      return { dust, ring };
    };
    const cone = new THREE.ConeGeometry(0.34, 0.34, 9);
    const brown = new THREE.MeshLambertMaterial({ color: '#8a6d42', flatShading: true });
    const strokes = task.sweep.stages.flat();
    const most = Math.max(...task.sweep.stages.map((list) => list.length));
    const loose = Array.from({ length: most }, makeDust);
    const mounds = Array.from({ length: strokes.length }, () => {
      const m = new THREE.Mesh(cone, brown);
      scene.add(m);
      return m;
    });
    const crumbs = new THREE.Group();
    for (let i = 0; i < 40; i++) {
      const dot = disc(0.13, '#5a3a14', 0.8, 0.055);
      dot.add(disc(0.08, '#ffe680', 1, 0.004));
      crumbs.add(dot);
    }
    scene.add(crumbs);
    // The doorway the dust is bound for, if it leaves the building.
    let door = null;
    if (task.sweep.out) {
      door = new THREE.Mesh(ringBands([[0.3, 0.37, '#43200a', 1], [0.37, 0.5, '#7fe6ff', 1]], 4), flat({ vertexColors: true, depthTest: false }));
      door.renderOrder = 6;
      door.position.set(task.sweep.out.x, 0.06, task.sweep.out.z);
      scene.add(door);
    }
    return { task, loose, mounds, crumbs, door };
  }

  function drawSweeps() {
    for (const { task, loose, mounds, crumbs, door } of sweeps) {
      const sweep = task.sweep;
      const active = task.done || game.waitingOn(task) ? [] : heaps(sweep);
      // The dust itself is always there; what points at it waits until it can be swept.
      const shown = game.picked === task.id || game.canWork(task) || game.kids.some((k) => k.sweeping === task);
      const resting = piles(sweep);
      mounds.forEach((m, i) => {
        const pile = resting[i];
        m.visible = !!pile;
        if (!pile) return;
        // The pile grows as the dust arrives.
        const size = 0.65 + 0.28 * Math.min(4, pile.size);
        m.scale.setScalar(size);
        m.position.set(pile.x, 0.17 * size, pile.z);
      });
      loose.forEach(({ dust, ring }, i) => {
        const s = active[i];
        dust.visible = !!s;
        if (!s) return;
        dust.position.set(s.at.x, 0, s.at.z);
        dust.scale.setScalar(0.85 + 0.15 * Math.min(4, s.size));
        ring.scale.setScalar(1 + Math.sin(clock * 5 + i) * 0.08);
        ring.visible = shown;
      });
      if (door) door.visible = shown && active.some((s) => s.out);
      // Crumbs every half tile along what is left of each waiting stroke.
      let n = 0;
      for (const s of shown ? active : []) {
        for (let along = s.along + 0.7; along <= s.length && n < crumbs.children.length; along += 0.55, n++) {
          const i = Math.min(s.length - 1, Math.floor(along));
          const a = s.points[i];
          const b = s.points[i + 1];
          const t = along - i;
          const c = crumbs.children[n];
          c.visible = true;
          c.position.x = a.x + (b.x - a.x) * t;
          c.position.z = a.z + (b.z - a.z) * t;
        }
      }
      crumbs.children.forEach((c, i) => { if (i >= n) c.visible = false; });
    }
  }

  function marker(color) {
    const g = new THREE.Group();
    const gem = new THREE.Mesh(gemShape(color), flat({ vertexColors: true, depthTest: false }));
    gem.renderOrder = 12;
    const halo = new THREE.Mesh(ringBands([[0.42, 0.46, '#4a2408', 0.5], [0.46, 0.58, color, 1], [0.58, 0.62, '#4a2408', 0.5]]),
      flat({ vertexColors: true, depthTest: false }));
    halo.renderOrder = 7;
    g.add(gem, halo);
    g.gem = gem;
    g.halo = halo;
    g.fade = (k) => { halo.material.opacity = k; };
    scene.add(g);
    return g;
  }

  function load(next) {
    game = next;
    ({ W, H } = game.grid);
    if (scene) discard(scene);
    night?.dispose();
    kids = null;
    labels = [];
    chosen = -1;
    scene = new THREE.Scene();
    box = bounds();
    const name = game.grid.dark ? 'night' : LIGHT[game.level.light] ? game.level.light : 'morning';
    const light = LIGHT[name];
    scene.background = parchment(name);
    const sky = new THREE.HemisphereLight(light.sky, light.ground, light.ambient);
    scene.add(sky);
    sun = new THREE.DirectionalLight(light.sun, light.power);
    const reach = Math.hypot(W, H) / 2 + 2;
    sun.position.set(...light.from).normalize().multiplyScalar(reach + 20).add(new THREE.Vector3(W / 2, 0, H / 2));
    sun.target.position.set(W / 2, 0, H / 2);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(TIERS[tier].shadow);
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: reach * 2 + 40 });
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.025;
    sun.shadow.intensity = 0.86;
    scene.add(sun, sun.target);
    // Layer 1 holds whatever must be drawn over everything else (see update).
    lights = [sky, sun];
    for (const l of lights) l.layers.enable(1);
    parts = buildHouse(scene, game);
    night = createNight(scene, game, renderer);
    const { theme } = parts.survey;
    buildSurroundings(scene, parts.survey, game.map, parchment(name), game.grid.dark);
    AIR.uClouds.value = game.grid.dark || theme.style === 'cave' ? 0 : 0.13;
    fx = createFx(scene, { dark: game.grid.dark, light: name, theme, water: parts.water,
      embers: game.grid.lights.map((l) => ({ x: l.x + 0.5, y: l.fixed ? 0.95 : 1.45, z: l.z + 0.5, on: () => l.on })) });
    names = [];
    scene.traverse((o) => { if (o.userData.floorName) names.push(o); });

    kids = game.kids.map((k) => {
      const model = kidModel(k.def);
      const ring = new THREE.Mesh(ringBands([[0.37, 0.41, '#fff8e4', 1], [0.41, 0.53, k.def.color, 1], [0.53, 0.57, '#fff8e4', 1]]),
        flat({ vertexColors: true }));
      ring.renderOrder = 8;
      const nameTag = tag(k.def.name, '#fff6dc', 19);
      nameTag.material.opacity = 0;
      const cone = (s) => new THREE.ConeGeometry(0.2 * s, 0.38 * s, 4).rotateX(Math.PI);
      const arrow = new THREE.Mesh(mergeFlat([
        { geometry: cone(1.38), color: '#fff8e4', inside: true },
        { geometry: cone(1).toNonIndexed(), color: k.def.color, facets: true },
      ]), flat({ vertexColors: true, depthTest: false }));
      arrow.renderOrder = 17;
      // A faint second ring shows through whatever the child has gone behind.
      const through = new THREE.Mesh(ring.geometry, flat({ vertexColors: true, opacity: 0.4, depthFunc: THREE.GreaterDepth }));
      through.renderOrder = 7;
      ring.add(through);
      scene.add(model.root, ring, nameTag, arrow);
      return { ...model, ring, tag: nameTag, arrow, phase: 0, at: null, hop: null, up: null, layer: 0 };
    });

    npcs = game.npcs.map((n) => {
      const model = npcModel(n.def);
      const cone = coneMesh(parts.plants.trees);
      const ears = earArea(n.def.kind === 'dog');
      scene.add(ears.group);
      const nameTag = tag(n.def.name, '#ffdcb4', 17, 'rgba(78,24,30,.78)');
      nameTag.material.opacity = 0;
      scene.add(model.root, cone, nameTag);
      return { ...model, cone, ears, tag: nameTag, phase: 0 };
    });

    lamps = game.npcs.map((n) => {
      if (!n.def.lamp) return null;
      const lamp = handLamp(game.grid.dark);
      scene.add(lamp.group);
      return lamp;
    });

    items = game.items.map((it) => {
      const m = itemModel(it.kind);
      scene.add(m);
      return m;
    });

    markers = {
      work: game.tasks.flatMap((t) => (t.def.at || []).map((spot) => ({ task: t, spot, m: marker('#ffb800') }))),
      items: game.items.map(() => ({ m: marker('#ffb800') })),
      dests: game.tasks.filter((t) => t.def.dest).flatMap((t) => {
        // A chore whose items each have their own drop-off gets a marker for every one.
        const own = [...new Map((t.def.items || []).filter((it) => it.dest).map((it) => [`${it.dest.x},${it.dest.z}`, it.dest])).values()];
        return (own.length ? own : [t.def.dest]).map((dest) => ({ task: t, dest, m: marker('#00b4e6') }));
      }),
      doors: game.doors.map(() => marker('#a44cf0')),
      exit: marker('#3fbf3f'),
    };
    decoys = new Map();
    rings = [];
    sweeps = game.tasks.filter((t) => t.sweep).map(sweepModel);
    aimDot = new THREE.Mesh(ringBands([[0.17, 0.22, '#43200a', 1], [0.22, 0.31, '#ffffff', 1], [0.31, 0.36, '#43200a', 1]]),
      flat({ vertexColors: true, depthTest: false }));
    aimDot.renderOrder = 18;
    aimDot.visible = false;
    scene.add(aimDot);
    reachRing = new THREE.Mesh(flatRing(0.965, 1, 72), flat({ color: '#ffffff', opacity: 0.85 }));
    reachRing.renderOrder = 5;
    scene.add(reachRing);
    ahead.set(0, 0, 0);
    opened = 0;
    const opening = aimCamera();
    focus.copy(opening.goal);
    // Begin a little way off and settle in.
    span = opening.wide * (settings.overview ? 1 : 1.5);
    frame();
    night.update(0);
    frames = 0;
  }

  const pointer = new THREE.Vector2();
  const ray = new THREE.Raycaster();
  const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const aim = new THREE.Vector3();
  let hovering = false; // a mouse is over the view, so show where a pebble would land

  function onGround() {
    ray.setFromCamera(pointer, camera);
    return ray.ray.intersectPlane(floor, aim);
  }
  // Turn a point on the screen into a point on the ground.
  function pick(cx, cy) {
    const box = renderer.domElement.getBoundingClientRect();
    pointer.set(((cx - box.left) / box.width) * 2 - 1, -((cy - box.top) / box.height) * 2 + 1);
    return onGround() ? { x: aim.x, z: aim.z } : null;
  }
  function hover(cx, cy, on) {
    hovering = on;
    if (on) pick(cx, cy);
  }

  const PULSE_RAYS = 64;
  // How far along a ray something with this reach gets, given the walls in the way.
  function reachAlong(x, z, a, max) {
    let d = 0;
    while (d < max) {
      const next = Math.min(max, d + 0.15);
      if (!carries(game.grid, x, z, x + Math.cos(a) * next, z + Math.sin(a) * next, max)) break;
      d = next;
    }
    return d;
  }

  function noise(e) {
    if (!scene) return;
    if (e.kind === 'clatter') fx.clack(e.x, e.z);
    const color = e.kind === 'meow' ? '#1f9a3c' : e.kind === 'bark' ? '#e8490c' : e.kind === 'clatter' ? '#7432c0' : '#1273c8';
    const reach = Array.from({ length: PULSE_RAYS }, (_, i) => reachAlong(e.x, e.z, (i / PULSE_RAYS) * Math.PI * 2, e.radius));
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(PULSE_RAYS * 36), 3));
    const tints = [new THREE.Color('#ffffff'), new THREE.Color(color)];
    const colors = new Float32Array(PULSE_RAYS * 48);
    for (let v = 0; v < PULSE_RAYS * 12; v++) {
      const white = v % 12 < 6;
      tints[white ? 0 : 1].toArray(colors, v * 4);
      colors[v * 4 + 3] = white ? 0.9 : 1;
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 4));
    const ring = new THREE.Mesh(geometry, flat({ vertexColors: true, depthTest: false }));
    ring.material.side = THREE.DoubleSide;
    ring.frustumCulled = false;
    ring.renderOrder = 5;
    ring.position.set(e.x, 0.08, e.z);
    ring.userData = { age: 0, reach, radius: e.radius, strength: e.kind === 'step' || e.kind === 'work' ? 0.65 : 0.95 };
    spread(ring, 0);
    scene.add(ring);
    rings.push(ring);
  }

  // Grow the ring to `r` tiles, holding each part back where its reach ends.
  function spread(ring, r) {
    const { reach } = ring.userData;
    const at = ring.geometry.attributes.position;
    for (let i = 0; i < PULSE_RAYS; i++) {
      const j = (i + 1) % PULSE_RAYS;
      const ends = [i, j].map((n) => {
        const a = (n / PULSE_RAYS) * Math.PI * 2;
        const far = Math.min(r, reach[n]);
        return [0.24, 0.17, 0].map((back) => [Math.cos(a) * Math.max(0, far - back), 0, Math.sin(a) * Math.max(0, far - back)]);
      });
      [0, 1].forEach((band) => {
        const [a, b] = [ends[0][band], ends[0][band + 1]];
        const [c, d] = [ends[1][band], ends[1][band + 1]];
        at.array.set([...a, ...b, ...d, ...a, ...d, ...c], (i * 12 + band * 6) * 3);
      });
    }
    at.needsUpdate = true;
  }

  function animate(model, x, z, dir, moving, speed, dt) {
    model.root.position.set(x, 0, z);
    // Turn smoothly the short way round.
    const goal = -dir;
    if (model.facing === undefined) model.facing = goal;
    const off = ((goal - model.facing + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    model.facing += off * (1 - Math.exp(-dt * 17));
    model.root.rotation.y = model.facing;
    model.phase = moving ? model.phase + dt * speed : 0;
  }

  // The celebration: a pool of warm light where the children line up facing the player. It is drawn
  // over the scenery, so no wall or hedge hides them.
  function setStage() {
    const n = game.kids.length;
    const middle = game.kids.reduce((sum, k) => sum.add(held.set(k.x, 0, k.z)), new THREE.Vector3()).divideScalar(n);
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const glow = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [at, a] of [[0, 0.95], [0.55, 0.8], [0.82, 0.34], [1, 0]]) glow.addColorStop(at, `rgba(255, 233, 170, ${a})`);
    g.fillStyle = glow;
    g.fillRect(0, 0, 128, 128);
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    const reach = n * 0.62 + 1.25;
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(reach * 2, reach * 1.7).rotateX(-Math.PI / 2).rotateY(YAW), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: 0 }));
    disc.layers.set(1);
    disc.renderOrder = -5;
    disc.position.copy(middle).setY(0.02);
    disc.userData.wide = n * 1.22 + 1.1;
    scene.add(disc);
    return disc;
  }
  function endStage() {
    stage.removeFromParent();
    stage.geometry.dispose();
    stage.material.map.dispose();
    stage.material.dispose();
    stage = null;
    for (const m of kids || []) m.from = null;
  }
  // Each child leaps to their place in the line.
  const LEAP = 0.5;
  function takePlace(m, i, pos) {
    m.from ??= pos.clone();
    const t = Math.min(1, (clock - wonAt) / LEAP);
    held.copy(stage.position).setY(0).addScaledVector(RIGHT, (i - (kids.length - 1) / 2) * 1.22);
    pos.lerpVectors(m.from, held, t * t * (3 - 2 * t));
    pos.y += Math.sin(t * Math.PI) * 0.7;
  }

  // Where a child is drawn, with a hop whenever they climb up to a ledge or come down.
  function stand(k, m, dt) {
    const tile = game.grid.at(Math.floor(k.x), Math.floor(k.z));
    const floor = tile === '=' ? 0.56 : tile === 'P' ? parts.devices.plateAt(k.x, k.z) : 0;
    const goal = new THREE.Vector3(k.x, k.perch ? k.perch.height : floor, k.z);
    const up = k.perch?.task || null;
    if (up !== m.up) {
      // Being sent home by a grown-up is no hop.
      m.hop = m.at && Math.hypot(goal.x - m.at.x, goal.z - m.at.z) < 2.6 ? { t: 0, from: m.at.clone() } : null;
      m.up = up;
    }
    const pos = goal.clone();
    let squash = 1;
    if (m.hop) {
      m.hop.t += dt / 0.42;
      const t = Math.min(1, m.hop.t);
      pos.lerpVectors(m.hop.from, goal, t * t * (3 - 2 * t));
      pos.y += Math.sin(t * Math.PI) * 0.55;
      squash = t < 0.18 ? 0.82 : t > 0.82 ? 0.86 : 1.08;
      if (t >= 1) { m.hop = null; fx.land(goal.x, goal.y, goal.z); }
    }
    m.at = pos;
    // If what she works at stands between her and the camera, draw her over it.
    let layer = stage ? 1 : 0;
    if (up && !stage) {
      const spot = up.def.at[0];
      if (spot.x + 0.5 - k.perch.x + spot.z + 0.5 - k.perch.z > 0.1) layer = 1;
    }
    if (layer !== m.layer) {
      m.layer = layer;
      m.root.traverse((o) => o.layers.set(layer));
      m.ring.layers.set(layer);
    }
    return { pos, squash, tile };
  }

  // A listening circle: a soft disc with a dashed rim, pulled in where walls muffle it.
  // Orange for a dog, which also hears careful feet inside it; blue for people.
  const EAR_RAYS = 48;
  function earArea(dog) {
    const fill = new THREE.BufferGeometry();
    fill.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(EAR_RAYS * 9), 3));
    const rim = new THREE.BufferGeometry();
    rim.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(EAR_RAYS * 18), 3));
    const inside = new THREE.Mesh(fill, flat({ color: dog ? '#ff8a1e' : '#3a8ee8', opacity: 0.16 }));
    const edge = new THREE.Mesh(rim, flat({ color: dog ? '#d8560a' : '#1264c4', opacity: 0.9 }));
    for (const m of [inside, edge]) { m.frustumCulled = false; m.renderOrder = 4; m.material.side = THREE.DoubleSide; }
    const group = new THREE.Group();
    group.add(inside, edge);
    return { group, inside, edge, dog, key: '' };
  }

  function drawEars(n, ears) {
    const alert = Math.max(n.listen, n.heard > 0.5 ? 1 : 0);
    ears.inside.material.opacity = (ears.dog ? 0.18 : 0.12) + alert * 0.25 + (alert ? Math.sin(clock * 12) * 0.05 : 0);
    if (ears.dog) ears.edge.material.color.set(alert > 0.2 ? '#ff2a12' : '#d8560a');
    const key = `${n.x.toFixed(1)},${n.z.toFixed(1)},${n.asleep}`;
    if (key === ears.key) return;
    ears.key = key;
    const max = earsOf(n);
    const reach = [];
    for (let r = 0; r < EAR_RAYS; r++) {
      const a = (r / EAR_RAYS) * Math.PI * 2;
      reach.push([Math.cos(a), Math.sin(a), reachAlong(n.x, n.z, a, max)]);
    }
    const fill = ears.inside.geometry.attributes.position;
    const rim = ears.edge.geometry.attributes.position;
    reach.forEach(([cx, cz, d], r) => {
      const [ex, ez, e] = reach[(r + 1) % EAR_RAYS];
      const at = (x, z, far) => [n.x + x * far, 0.05, n.z + z * far];
      fill.array.set([...at(0, 0, 0), ...at(cx, cz, d), ...at(ex, ez, e)], r * 9);
      // Dashes round the edge: every third piece is left out.
      const q = r % 3 === 2 ? [0, 0] : [d, e];
      const w = r % 3 === 2 ? 0 : 0.09;
      rim.array.set([
        ...at(cx, cz, q[0] - w), ...at(cx, cz, q[0]), ...at(ex, ez, q[1]),
        ...at(cx, cz, q[0] - w), ...at(ex, ez, q[1]), ...at(ex, ez, q[1] - w),
      ], r * 18);
    });
    fill.needsUpdate = true;
    rim.needsUpdate = true;
  }

  // With the Ears button on, the white ring shows how far this child's next noise will carry:
  // a footstep, or the chore at hand.
  function drawReach() {
    const k = game.active();
    reachRing.visible = settings.hearing && !k.hidden;
    if (!reachRing.visible) return;
    const it = game.interaction();
    const chore = it?.ok && it.hold && it.target.def ? it.target.def.noise : 0;
    reachRing.position.set(k.x, 0.07, k.z);
    reachRing.scale.setScalar(chore || STEP_REACH * k.def.noise * (k.carried.length ? 1.2 : 1));
  }

  function drawCone(n, m) {
    const show = !n.asleep && n.state !== 'eat';
    // At a double take the cone flickers like eyes blinking.
    // Waking up: a slow blink (about three) while they are still groggy and see nothing.
    const groggy = n.waking > 0 && Math.floor(n.waking * 4) % 2 === 1;
    m.cone.visible = show && !groggy && !(n.take && Math.floor(n.take.t * 14) % 2 === 1);
    if (!m.cone.visible) return;
    const half = (n.def.fov * Math.PI) / 360;
    m.cone.userData.uniforms.uEye.value.set(n.x, n.z);
    const angles = [];
    const near = [];
    const far = [];
    const zero = new Array(RAYS + 1).fill(0);
    for (let r = 0; r <= RAYS; r++) {
      const a = n.dir - half + (r / RAYS) * half * 2;
      const hit = game.grid.cast(n.x, n.z, Math.cos(a), Math.sin(a), n.def.range);
      angles.push(a);
      near.push(hit.low);
      far.push(hit.tall);
    }
    // Faint stripes: sees only a kid who is standing (sneakers are covered there). Solid: sees anyone.
    fillBand(m.cone, 0, n.x, n.z, angles, near, far, 0.04, true);
    fillBand(m.cone, BAND, n.x, n.z, angles, zero, near, 0.045, false);
    fillBand(m.cone, BAND * 2, n.x, n.z, angles, zero, zero, 0.062, false);
    // Outline from the eyes, round the farthest reach, and back.
    const outline = [[n.x, n.z]];
    angles.forEach((a, r) => outline.push([n.x + Math.cos(a) * far[r], n.z + Math.sin(a) * far[r]]));
    fillEdge(m.cone, OUTLINE, outline, 0.065, 0.05);
    m.cone.geometry.attributes.position.needsUpdate = true;
    m.cone.geometry.attributes.uv.needsUpdate = true;
    const s = n.suspicion;
    tint(m.cone, s < 0.22 ? CALM : s < 0.55 ? WARY : ALARM, 0.4 + s * 0.25, 0.34 + s * 0.2);
  }

  function decoyModel(kind) {
    const b = new Builder({ ao: false });
    if (kind === 'pebble') {
      b.lump(0.15, '#8d8a86', 0, 0.05, 0, { detail: 0 });
    } else if (kind === 'fig') {
      b.ball(0.17, '#7d2c58', 0, 0.05, 0);
      b.cyl(0.02, 0.03, 0.12, '#6a8a30', 0, 0.24, 0);
    } else {
      b.cyl(0.22, 0.28, 0.32, '#c4704a', 0, 0.16, 0);
      b.torus(0.19, 0.045, '#eab640', 0, 0.36, 0, { rx: Math.PI / 2 });
      for (let i = 0; i < 3; i++) b.ball(0.07, '#eab640', Math.cos(i * 2.1) * 0.28, 0.2, Math.sin(i * 2.1) * 0.28);
    }
    const g = new THREE.Group();
    g.add(b.mesh(materials().world));
    return g;
  }

  // Kids standing together would hide each other's names: lift the ones that overlap.
  function stackTags() {
    const perPixel = span / size.w;
    const placed = [];
    const shown = kids.map((k) => k.tag).filter((t) => t.visible)
      .map((t) => ({ t, x: t.position.dot(RIGHT) / perPixel, y: t.position.dot(UPWARD) / perPixel, w: t.userData.px * t.userData.ratio, h: t.userData.px }))
      .sort((a, b) => a.y - b.y);
    for (const a of shown) {
      const from = a.y;
      for (let tries = 0; tries < placed.length; tries++) {
        const hit = placed.find((b) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 - 3 && Math.abs(a.y - b.y) < (a.h + b.h) / 2 - 3);
        if (!hit) break;
        a.y = hit.y + (a.h + hit.h) / 2 - 2;
      }
      a.t.position.addScaledVector(UPWARD, (a.y - from) * perPixel);
      placed.push(a);
    }
  }

  // What someone standing still is seen to be doing. Having come to look into something, they
  // call out or scratch their head, then peer about.
  function actOf(n, i) {
    if (n.moving || n.asleep) return null;
    if (n.state === 'routine') return n.act?.name || null;
    if (n.state === 'search') return n.timer > 1.7 ? (i % 2 ? 'call' : 'scratch') : 'look';
    if (n.state === 'look') return 'look';
    if (n.state === 'lampcheck') return n.lampPhase === 2 ? 'call' : n.lampPhase === 1 ? 'ponder' : null;
    return null;
  }

  // Ease a name in or out.
  function fade(tag, on, dt) {
    const m = tag.material;
    m.opacity = Math.max(0, Math.min(1, m.opacity + (on ? dt : -dt) * 5));
    tag.visible = m.opacity > 0.01;
  }

  let chosen = -1;
  let punch = 1; // the camera's quick push-in when somebody spots a kid
  const held = new THREE.Vector3();
  function update(dt, live = true) {
    if (!scene) return;
    clock += dt;
    opened += dt;
    AIR.uTime.value = clock;
    const won = !!game.over?.won;
    if (stage && (!won || !stage.parent || stage.parent !== scene)) { endStage(); wonAt = null; }
    if (won && !stage) { stage = setStage(); wonAt = clock; }
    if (stage) stage.material.opacity = Math.min(1, (clock - wonAt) / LEAP);
    const active = game.active();
    const bob = Math.sin(clock * 4) * 0.1;

    const lead = active.moving && !settings.overview ? LEAD : 0;
    ahead.lerp(held.set(Math.cos(active.dir) * lead, 0, Math.sin(active.dir) * lead), 1 - Math.exp(-dt * 2.2));
    // Camera first, so labels and toScreen agree with what is drawn this frame.
    const want = aimCamera();
    // Somebody has just spotted a kid: the view pushes in 10% for the moment, then eases back.
    const startled = game.npcs.some((n) => n.take);
    punch += ((startled ? 0.9 : 1) - punch) * (1 - Math.exp(-dt * (startled ? 16 : 5)));
    want.wide *= punch;
    const ease = 1 - Math.exp(-dt * (startled || punch < 0.995 ? 14 : 6));
    focus.lerp(want.goal, ease);
    span += (want.wide - span) * (opened < 1.6 ? 1 - Math.exp(-dt * 2.6) : ease);
    frame();
    // How much to enlarge people and markers when the view is pulled far back.
    const grow = Math.min(2.6, Math.max(1, (span / size.w) * 30));
    const gems = 1 + (grow - 1) * 0.4;
    // Pulled right back, the room names are lettered a size larger so they can still be read.
    for (const m of names) m.scale.setScalar(1 + (grow - 1) * 0.4);

    game.kids.forEach((k, i) => {
      const m = kids[i];
      // Before anyone sets out, and when all is won, they face the player, so their faces are seen.
      animate(m, k.x, k.z, won || (!game.started && !k.moving && k.dir === -Math.PI / 2) ? 0.785 : k.dir, k.moving && live, k.scuttle ? 11.2 : k.dash > 0 ? 17 : k.sneaking ? 7 : 14, dt);
      const { pos, squash, tile: onWall } = stand(k, m, dt);
      if (won) takePlace(m, i, pos);
      const lift = pos.y;
      const leaping = won && clock - wonAt < LEAP;
      m.root.visible = won || !k.hidden;
      m.root.position.copy(pos);
      // In the overview people are drawn a little larger, so they can still be found.
      m.root.scale.setScalar(1 + (grow - 1) * 0.45);
      m.body.scale.y = (onWall === 'o' ? 0.62 : k.duck > 0 ? 0.86 : 1) * (m.hop ? squash : 1);
      m.pose({
        clock, phase: m.phase, moving: k.moving && live, run: k.dash > 0, jog: !k.sneaking, crouch: !won && (k.sneaking || k.scuttle || onWall === 'o' || k.duck > 0), air: !!m.hop || leaping,
        reach: !!(k.working && k.perch), work: !!k.working, carry: k.carried.length > 0,
        cheer: !k.moving && clock < (m.cheerUntil || 0),
        win: won && !leaping ? clock - wonAt - LEAP : undefined, // each child has a dance of their own
      });
      m.ring.visible = won || !k.hidden;
      m.ring.position.set(pos.x, (won ? 0 : lift) + 0.06, pos.z);
      // In the leaves the ring shows faintly through, so a child there can still be found.
      const leafy = !won && onWall === '"';
      m.ring.material.depthTest = !leafy;
      m.ring.material.opacity = leafy ? (k.active ? 0.75 : 0.4) : k.active ? 1 : 0.5;
      // Up on a ledge the ring is drawn in close, so the ledge shows round it.
      m.ring.scale.setScalar((k.active ? 1.05 + Math.sin(clock * 5) * 0.07 : 0.82) * grow * (k.perch ? 0.66 : 1));
      const perPixel = span / size.w;
      m.tag.position.set(pos.x, lift + m.height * m.root.scale.y + 14 * perPixel + 0.08, pos.z);
      // A child's own name shows for a moment when they are taken in hand.
      if (k.dash > 0 && k.moving) fx.dash(k.x, k.z, k.dir);
      if (k.active && i !== chosen) { chosen = i; m.named = clock + NAME_TIME; }
      fade(m.tag, !won && !k.hidden && k.active && clock < (m.named || 0), dt);
      m.arrow.visible = !won && k.active && !k.hidden;
      m.arrow.scale.setScalar(grow);
      // While the name is up, the arrow rides above it.
      const above = m.tag.visible ? 22 * perPixel * m.tag.material.opacity : 0;
      m.arrow.position.set(pos.x, lift + m.height * m.root.scale.y + 0.4 * grow + bob + above, pos.z);
      m.arrow.rotation.y = clock * 1.5;
    });

    stackTags();

    game.npcs.forEach((n, i) => {
      const m = npcs[i];
      animate(m, n.x, n.z, n.dir, n.moving && live, n.state === 'routine' ? 8 : 11, dt);
      m.root.scale.setScalar(1 + (grow - 1) * 0.35);
      // A lamp is held out in whichever hand is toward the camera, so it is never hidden by its bearer.
      const hand = lamps[i] && m.hand ? (Math.cos(n.dir) - Math.sin(n.dir) >= 0 ? 1 : -1) : 0;
      m.pose({ clock, phase: m.phase, moving: n.moving && live, run: n.state !== 'routine' && n.moving && live && !m.manner?.staff, asleep: n.asleep, eat: n.state === 'eat' && !n.moving, lamp: hand, act: actOf(n, i) });
      m.tag.position.set(n.x, m.height + 0.3, n.z);
      const near = Math.hypot(n.x - active.x, n.z - active.z) <= n.def.range * NAME_REACH;
      fade(m.tag, near && !settings.overview, dt);
      // Dogs and the keen-eared always show their circle; the Ears button shows everyone's.
      m.ears.group.visible = n.state !== 'eat' && (settings.hearing || n.def.kind === 'dog' || earsOf(n) > 0.6 || n.heard > 0.5);
      if (m.ears.group.visible) drawEars(n, m.ears);
      drawCone(n, m);
      const lamp = lamps[i];
      if (!lamp) return;
      const s = m.root.scale.x;
      // The lamp hangs by its ring from that hand.
      if (hand) lamp.group.position.copy(m.hand(hand > 0 ? 1 : 0, held));
      lamp.group.scale.setScalar(s * 1.35);
      // A sleeper's lamp is out.
      lamp.setLit(!n.asleep);
    });

    game.items.forEach((it, i) => {
      const m = items[i];
      const rest = parts.heightAt(it.x, it.z);
      if (it.holder) {
        const k = it.holder;
        const kid = kids[game.kids.indexOf(k)];
        const slot = k.carried.indexOf(it);
        const out = k.def.radius + 0.18;
        const at = kid.root.position;
        m.visible = !k.hidden;
        m.position.set(at.x + Math.cos(k.dir) * out, at.y + kid.height * 0.34 + slot * 0.46, at.z + Math.sin(k.dir) * out);
        m.rotation.set(0, -k.dir + Math.PI / 2, 0);
        m.scale.setScalar(0.85);
      } else {
        m.visible = !it.waiting;
        m.position.set(it.x, rest, it.z);
        m.rotation.set(0, 0, 0);
        m.scale.setScalar(1);
      }
      // Loads are drawn after the figures, or the see-through shape of the bearer would paint over them.
      for (const part of m.children) part.renderOrder = it.holder ? 4 : 0;
      if (it.kind === 'lamb' || it.kind === 'hen') {
        const t = clock + it.uid * 1.7;
        if (it.holder) {
          // Kicking and twisting in the child's arms, face to one side.
          m.rotation.y += Math.sin(t * 4.3) * 0.35 - 0.5;
          m.rotation.z = Math.sin(t * 11) * 0.17;
          m.rotation.x = Math.sin(t * 7.7) * 0.12;
          m.position.y += Math.abs(Math.sin(t * 13)) * 0.05;
        } else if (!it.placed) {
          // Looking about, with a peck or a little skip now and then.
          m.rotation.y = Math.sin(t * 0.6) * 0.8 - 0.4;
          const jolt = Math.max(0, Math.sin(t * 2.1)) ** 8;
          if (it.kind === 'hen') m.rotation.z = -jolt * 0.45;
          else m.position.y += jolt * 0.13;
        }
      }
      const mk = markers.items[i].m;
      mk.visible = !it.holder && !it.placed && !it.waiting && (game.picked === it.task.id || game.canTake(it));
      mk.position.set(it.x, 0, it.z);
      mk.halo.position.y = rest + 0.06;
      mk.gem.position.y = Math.max(1.25, rest + 0.9) + bob;
    });
    for (const w of markers.work) {
      const x = w.spot.x + 0.5;
      const z = w.spot.z + 0.5;
      const rest = parts.heightAt(x, z);
      w.m.visible = !w.task.done && !w.task.sweep && (game.picked === w.task.id || game.canWork(w.task));
      w.m.position.set(x, 0, z);
      // Over furniture the ring sits round its foot, and the gem floats above it.
      w.m.halo.position.y = 0.06;
      w.m.halo.scale.setScalar(rest ? 1.3 : 1);
      // A chore someone has climbed up to needs no ring under the ledge.
      w.m.halo.visible = !game.kids.some((k) => k.perch?.task === w.task);
      w.m.fade(rest ? 0.7 : 1);
      w.m.gem.position.y = Math.max(1.75, rest + 0.45) + bob;
    }
    for (const d of markers.dests) {
      const x = d.dest.x + 0.5;
      const z = d.dest.z + 0.5;
      // A drop-off shows while something bound for it is in these arms, or its chore is picked.
      d.m.visible = !d.task.done && (game.picked === d.task.id || active.carried.some((it) => it.task === d.task && game.destOf(it).x === d.dest.x && game.destOf(it).z === d.dest.z));
      d.m.position.set(x, 0, z);
      d.m.halo.position.y = 0.065;
      d.m.gem.position.y = Math.max(1.7, parts.heightAt(x, z) + 0.5) + bob;
      d.m.fade(1);
    }
    game.doors.forEach((door, i) => {
      const m = markers.doors[i];
      // Only point out a lock to the one who can pick it.
      m.visible = !door.open && !door.barred && active.id === 'tirzah';
      m.position.set(door.x + door.w / 2, 0, door.z + door.d / 2);
      m.halo.visible = false;
      m.gem.position.y = 2.15 + bob;
      parts.doors[i].setOpen(door.open);
    });
    for (const list of [markers.work, markers.items, markers.dests]) {
      for (const { m } of list) {
        m.gem.rotation.y = clock * 2;
        m.gem.scale.set(gems, gems * 1.35, gems);
      }
    }
    for (const m of markers.doors) { m.gem.rotation.y = clock * 2; m.gem.scale.set(gems, gems * 1.35, gems); }
    drawSweeps();
    drawReach();
    // Once the chores are done, mark the way out.
    const home = game.map.start;
    markers.exit.visible = game.escaping;
    markers.exit.position.set(home.reduce((s, p) => s + p[0] + 0.5, 0) / home.length, 0, home.reduce((s, p) => s + p[1] + 0.5, 0) / home.length);
    markers.exit.halo.position.y = 0.065;
    markers.exit.gem.position.y = 2.1 + bob;
    markers.exit.gem.rotation.y = clock * 2;
    markers.exit.gem.scale.set(gems * 1.3, gems * 1.75, gems * 1.3);
    // Rings stay on the ground; the page's badges say what each one is.
    for (const m of [...markers.work, ...markers.items, ...markers.dests].map((x) => x.m).concat(markers.doors, markers.exit)) m.gem.visible = false;

    game.hides.forEach((h, i) => {
      const spot = parts.hides[i];
      parts.wobble(i, h.occupant?.active ? Math.sin(clock * 9) * 0.045 : 0);
      const who = h.occupant?.def.name || null;
      if (who === (spot.who || null)) return;
      spot.who = who;
      if (spot.tag) {
        scene.remove(spot.tag);
        labels.splice(labels.indexOf(spot.tag), 1);
        spot.tag.material.map.dispose();
        spot.tag.material.dispose();
        spot.tag = null;
      }
      if (who) {
        spot.tag = tag(`${who} (hiding)`, '#e4ffcc', 19, 'rgba(28,76,36,.88)');
        spot.tag.position.set(spot.x, spot.height + 0.4, spot.z);
        scene.add(spot.tag);
        frame();
      }
    });

    for (const d of game.decoys) {
      let m = decoys.get(d);
      if (!m) {
        m = decoyModel(d.kind);
        scene.add(m);
        decoys.set(d, m);
      }
      const t = d.flight > 0 ? 1 - d.flight / 0.45 : 1;
      if (d.fromX === undefined) m.position.set(d.x, 0, d.z);
      else m.position.set(d.fromX + (d.x - d.fromX) * t, (t < 1 ? 0.12 : parts.heightAt(d.x, d.z)) + Math.sin(t * Math.PI) * 1.6, d.fromZ + (d.z - d.fromZ) * t);
      if (d.kind === 'rattle') m.rotation.y = d.timer < 0.5 || d.rings < 3 ? Math.sin(clock * 40) * 0.4 : clock * 3;
    }
    for (const [d, m] of decoys) {
      if (!game.decoys.includes(d)) { scene.remove(m); m.children[0].geometry.dispose(); decoys.delete(d); }
    }

    for (const ring of rings) {
      const u = ring.userData;
      u.age += dt;
      const t = Math.min(1, u.age / 0.75);
      // Quickly out to its full reach, then held there long enough to read.
      spread(ring, u.radius * Math.min(1, t * 1.7));
      ring.material.opacity = u.strength * (1 - t * t);
      if (t >= 1) {
        scene.remove(ring);
        ring.geometry.dispose();
        ring.material.dispose();
      }
    }
    rings = rings.filter((r) => r.userData.age < 0.75);

    parts.plants.update(clock, dt, game, camera);
    parts.devices.update(dt);
    night.update(clock);

    aimDot.visible = hovering && active.id === 'dalia' && !active.hidden;
    if (hovering && onGround() && aimDot.visible) aimDot.position.set(aim.x, 0.09, aim.z);
    fx.update(dt, focus, (size.w / span) * renderer.getPixelRatio());
    if (frames++ % TIERS[tier].every === 0) renderer.shadowMap.needsUpdate = true;
    draw();
  }

  // What the game reports, as something to see.
  function effect(e) {
    if (!scene || !game) return;
    const k = game.active();
    const fx3 = [k.x + Math.cos(k.dir) * 0.55, k.perch ? 1.5 : 0.75, k.z + Math.sin(k.dir) * 0.55];
    const me = kids[game.kids.indexOf(k)];
    if (e.type === 'task') { fx.cheer(k.x, me.at?.y || 0, k.z, true); me.cheerUntil = clock + 0.9; return; }
    if (e.type === 'step') { fx.cheer(k.x, me.at?.y || 0, k.z); return; }
    if (e.type !== 'sound') return;
    if (e.name === 'step') fx.step(k.x, k.z, k.dir, e.surface, e.heavy);
    else if (e.name === 'work') fx.work(...fx3, e.verb);
    else if (e.name === 'sweep') fx.work(fx3[0], 0.15, fx3[2], 'sweep');
    else if (e.name === 'pick' || e.name === 'unlock') fx.lift(...fx3);
    else if (e.name === 'drop') fx.land(fx3[0], 0, fx3[2]);
    else if (e.name === 'hide') fx.rustle(k.x, k.z);
    else if (e.name === 'snuff') fx.smoke(...fx3);
  }

  const projected = new THREE.Vector3();
  function toScreen(x, y, z) {
    projected.set(x, y, z).project(camera);
    return { x: (projected.x * 0.5 + 0.5) * size.w, y: (-projected.y * 0.5 + 0.5) * size.h, visible: Math.abs(projected.z) < 1 };
  }

  return {
    renderer, settings, load, update, noise, effect, toScreen, pick, hover, setQuality, setInsets, inset,
    get quality() { return tier; },
    yaw: YAW,
    aim: () => (hovering ? { x: aim.x, z: aim.z } : null),
    npcHeight: (i) => npcs[i].height * npcs[i].root.scale.y,
  };
}
