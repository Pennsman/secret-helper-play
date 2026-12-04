// Materials and canvas textures for the hand-painted look. Nothing is loaded from files.
import * as THREE from 'three';

// A small repeatable random generator, so a level looks the same every time.
export function rng(seed = 7) {
  let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function canvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function texture(c, repeat = false) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

// ---------------------------------------------------------------------------
// The atlas: sixteen painted surfaces, all close to white so that vertex
// colours give them their hue. Dark strokes become darker shades of that hue.
export const CELL = {
  plain: 0, stone: 1, wood: 2, plankA: 3, plankB: 4, flagA: 5, flagB: 6, flagC: 7,
  flagD: 8, earthA: 9, earthB: 10, wicker: 11, cloth: 12, mosaic: 13, leaf: 14, rock: 15,
};
const S = 256;

const ink = (v, a = 1) => `rgba(${v},${Math.round(v * 0.93)},${Math.round(v * 0.84)},${a})`;
const grey = (v, a = 1) => `rgba(${v},${v},${Math.round(v * 0.97)},${a})`;

function dabs(g, r, n, light, dark, size, alpha = 0.18) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = r() < 0.5 ? grey(light, alpha) : ink(dark, alpha);
    g.beginPath();
    g.ellipse(r() * S, r() * S, 2 + r() * size, 1 + r() * size * 0.7, r() * 3, 0, 7);
    g.fill();
  }
}

function crack(g, r, x, y, len, alpha) {
  g.strokeStyle = ink(120, alpha);
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(x, y);
  for (let i = 0; i < 4; i++) {
    x += (r() - 0.35) * len * 0.5;
    y += (r() - 0.5) * len * 0.4;
    g.lineTo(x, y);
  }
  g.stroke();
}

// One flat paving stone with a painted highlight on the near edges and shade on the far ones.
function slab(g, r, x, y, w, h) {
  const j = () => (r() - 0.5) * 6;
  const path = () => {
    g.beginPath();
    g.moveTo(x + 9 + j(), y + 3);
    g.lineTo(x + w - 9 + j(), y + 3 + j() * 0.4);
    g.quadraticCurveTo(x + w - 3, y + 3, x + w - 3, y + 11 + j());
    g.lineTo(x + w - 3 + j() * 0.4, y + h - 9 + j());
    g.quadraticCurveTo(x + w - 3, y + h - 3, x + w - 11 + j(), y + h - 3);
    g.lineTo(x + 10 + j(), y + h - 3 + j() * 0.4);
    g.quadraticCurveTo(x + 3, y + h - 3, x + 3, y + h - 10 + j());
    g.lineTo(x + 3 + j() * 0.4, y + 10 + j());
    g.quadraticCurveTo(x + 3, y + 3, x + 9, y + 3);
    g.closePath();
  };
  path();
  g.fillStyle = grey(236 + Math.floor(r() * 19));
  g.fill();
  g.save();
  path();
  g.clip();
  for (let i = 0; i < 26; i++) {
    g.fillStyle = r() < 0.5 ? grey(255, 0.28) : ink(190, 0.14);
    g.beginPath();
    g.ellipse(x + r() * w, y + r() * h, 4 + r() * w * 0.2, 3 + r() * h * 0.12, r() * 3, 0, 7);
    g.fill();
  }
  g.lineWidth = 7;
  g.strokeStyle = grey(255, 0.65);
  g.strokeRect(x + 6, y + 6, w, h);
  g.strokeStyle = ink(170, 0.35);
  g.strokeRect(x - 6, y - 6, w, h);
  g.restore();
  path();
  g.lineWidth = 2.5;
  g.strokeStyle = ink(160, 0.65);
  g.stroke();
}

const PAINT = {
  plain(g, r) { dabs(g, r, 90, 255, 205, 22, 0.1); },
  stone(g, r) {
    dabs(g, r, 150, 255, 185, 26, 0.18);
    dabs(g, r, 160, 255, 150, 3, 0.3);
    for (let i = 0; i < 4; i++) crack(g, r, r() * S, r() * S, 60, 0.4);
  },
  wood(g, r) {
    for (let i = 0; i < 75; i++) {
      const x = r() * S;
      g.strokeStyle = r() < 0.45 ? grey(255, 0.3) : ink(150, 0.22 + r() * 0.2);
      g.lineWidth = 1 + r() * 4;
      g.beginPath();
      g.moveTo(x, 0);
      g.bezierCurveTo(x + (r() - 0.5) * 22, S * 0.33, x + (r() - 0.5) * 22, S * 0.66, x + (r() - 0.5) * 8, S);
      g.stroke();
    }
    for (let i = 0; i < 3; i++) {
      g.strokeStyle = ink(120, 0.5);
      g.lineWidth = 2;
      const x = r() * S;
      const y = r() * S;
      for (const k of [1, 2.2]) { g.beginPath(); g.ellipse(x, y, 3 * k, 8 * k, 0, 0, 7); g.stroke(); }
    }
  },
  plankA(g, r) { planks(g, r); },
  plankB(g, r) { planks(g, r); },
  flagA(g, r) { gap(g); slab(g, r, 0, 0, S, S); },
  flagB(g, r) { gap(g); slab(g, r, 0, 0, S, 132); slab(g, r, 0, 132, S, 124); },
  flagC(g, r) { gap(g); slab(g, r, 0, 0, 140, S); slab(g, r, 140, 0, 116, 112); slab(g, r, 140, 112, 116, 144); },
  flagD(g, r) { gap(g); slab(g, r, 0, 0, 150, 118); slab(g, r, 150, 0, 106, 138); slab(g, r, 0, 118, 106, 138); slab(g, r, 106, 138, 150, 118); },
  earthA(g, r) {
    dabs(g, r, 260, 255, 180, 16, 0.2);
    for (let i = 0; i < 24; i++) pebble(g, r, 3 + r() * 6);
  },
  earthB(g, r) {
    dabs(g, r, 150, 255, 185, 18, 0.18);
    for (let i = 0; i < 11; i++) pebble(g, r, 14 + r() * 20);
    for (let i = 0; i < 14; i++) pebble(g, r, 4 + r() * 5);
  },
  wicker(g, r) {
    g.fillStyle = ink(175);
    g.fillRect(0, 0, S, S);
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const flip = (x + y) % 2;
        for (let k = 0; k < 3; k++) {
          g.fillStyle = grey(220 + Math.floor(r() * 35));
          if (flip) g.fillRect(x * 32 + 2 + k * 10, y * 32 + 1, 8, 30);
          else g.fillRect(x * 32 + 1, y * 32 + 2 + k * 10, 30, 8);
        }
      }
    }
  },
  cloth(g, r) {
    for (let i = 0; i < S; i += 6) {
      g.fillStyle = ink(190, 0.12 + r() * 0.1);
      g.fillRect(i, 0, 2, S);
      g.fillRect(0, i, S, 2);
    }
    dabs(g, r, 60, 255, 200, 22, 0.14);
  },
  mosaic(g, r) {
    g.fillStyle = ink(205);
    g.fillRect(0, 0, S, S);
    for (let y = 0; y < 12; y++) {
      for (let x = 0; x < 12; x++) {
        const edge = x === 0 || y === 0 || x === 11 || y === 11;
        const diamond = Math.abs(x - 5.5) + Math.abs(y - 5.5) < 3.2;
        const v = 222 + Math.floor(r() * 33);
        g.fillStyle = diamond ? `rgb(${v},${v - 28},${v - 46})` : edge ? `rgb(${v - 34},${v - 18},${v - 12})` : grey(v);
        g.fillRect(x * 21.33 + 1.5, y * 21.33 + 1.5, 19, 19);
      }
    }
  },
  leaf(g, r) {
    g.fillStyle = grey(190);
    g.fillRect(0, 0, S, S);
    for (let i = 0; i < 260; i++) {
      g.fillStyle = r() < 0.45 ? grey(255, 0.85) : r() < 0.5 ? grey(225, 0.9) : 'rgba(110,125,90,.7)';
      g.beginPath();
      g.ellipse(r() * S, r() * S, 13, 5.5, r() * 3, 0, 7);
      g.fill();
    }
  },
  rock(g, r) {
    dabs(g, r, 170, 255, 150, 34, 0.24);
    for (let i = 0; i < 11; i++) crack(g, r, r() * S, r() * S, 90, 0.45);
    dabs(g, r, 120, 255, 130, 3, 0.4);
  },
};

function gap(g) {
  g.fillStyle = ink(184);
  g.fillRect(0, 0, S, S);
}

function planks(g, r) {
  g.fillStyle = ink(110);
  g.fillRect(0, 0, S, S);
  const w = S / 4;
  for (let i = 0; i < 4; i++) {
    const cut = 30 + r() * 196;
    for (const [y0, y1] of [[0, cut], [cut, S]]) {
      const v = 218 + Math.floor(r() * 37);
      g.fillStyle = grey(v);
      g.fillRect(i * w + 2, y0 + 1.5, w - 4, y1 - y0 - 3);
      g.fillStyle = grey(255, 0.55);
      g.fillRect(i * w + 3, y0 + 3, 3, y1 - y0 - 6);
      for (let k = 0; k < 6; k++) {
        g.strokeStyle = ink(140, 0.2 + r() * 0.25);
        g.lineWidth = 1 + r() * 2;
        const x = i * w + 9 + r() * (w - 18);
        g.beginPath();
        g.moveTo(x, y0 + 5);
        g.quadraticCurveTo(x + (r() - 0.5) * 12, (y0 + y1) / 2, x + (r() - 0.5) * 6, y1 - 5);
        g.stroke();
      }
      g.fillStyle = ink(90, 0.8);
      for (const y of [y0 + 9, y1 - 9]) { g.beginPath(); g.arc(i * w + w / 2, y, 3, 0, 7); g.fill(); }
    }
  }
}

function pebble(g, r, size) {
  const x = size + r() * (S - size * 2);
  const y = size + r() * (S - size * 2);
  const a = r() * 3;
  g.fillStyle = ink(150, 0.45);
  g.beginPath(); g.ellipse(x - 2, y + 3, size, size * 0.72, a, 0, 7); g.fill();
  g.fillStyle = grey(232 + Math.floor(r() * 23));
  g.beginPath(); g.ellipse(x, y, size, size * 0.72, a, 0, 7); g.fill();
  g.fillStyle = grey(255, 0.7);
  g.beginPath(); g.ellipse(x + size * 0.15, y - size * 0.2, size * 0.5, size * 0.28, a, 0, 7); g.fill();
}

let atlasCache;
export function atlas() {
  if (atlasCache) return atlasCache;
  const [c, g] = canvas(S * 4);
  g.fillStyle = '#fff';
  g.fillRect(0, 0, S * 4, S * 4);
  for (const [name, index] of Object.entries(CELL)) {
    const [one, cg] = canvas(S);
    cg.fillStyle = grey(246);
    cg.fillRect(0, 0, S, S);
    PAINT[name](cg, rng(31 + index * 977));
    g.drawImage(one, (index % 4) * S, Math.floor(index / 4) * S);
  }
  atlasCache = texture(c);
  return atlasCache;
}

// ---------------------------------------------------------------------------
// Night. In dark places the lamplight is drawn from above into a small picture of the floor
// (see night.js); every painted surface looks itself up in it and warms where it is lit.
const unlit = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
unlit.needsUpdate = true;
export const NIGHT = {
  uLightMap: { value: unlit },
  uLightScale: { value: new THREE.Vector2(1, 1) },
  uNight: { value: 0 },
};
export const NO_LIGHT = unlit;

// Windows cut round the figures, so leaves never hide anyone: view-space x, y, z and radius.
export const HOLES = { uHoles: { value: Array.from({ length: 16 }, () => new THREE.Vector4()) } };

// gain: how strongly lamplight warms it. Figures take less, so they keep their own colours.
// lift: how much of its own colour a surface keeps in the dark, whatever the light.
function paintedShader(m, { cutaway = false, gain = 1, lift = 0 } = {}) {
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, NIGHT, cutaway ? HOLES : {});
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        varying vec3 vNightPos;
        varying vec3 vNightNormal;`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 nightPos = vec4(transformed, 1.0);
        vec3 nightNormal = objectNormal;
        #ifdef USE_INSTANCING
          nightPos = instanceMatrix * nightPos;
          nightNormal = mat3(instanceMatrix) * nightNormal;
        #endif
        vNightPos = (modelMatrix * nightPos).xyz;
        vNightNormal = mat3(modelMatrix) * nightNormal;`);
    let f = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vNightPos;
        varying vec3 vNightNormal;
        uniform sampler2D uLightMap;
        uniform vec2 uLightScale;
        uniform float uNight;
        ${cutaway ? 'uniform vec4 uHoles[16];' : ''}`)
      .replace('#include <opaque_fragment>', `if (uNight > 0.0) {
          // Look a little way out from the surface, so a wall face takes the light of the floor before it.
          vec2 at = vNightPos.xz + normalize(vNightNormal + vec3(0.0, 0.0001, 0.0)).xz * 0.3;
          float lamp = texture2D(uLightMap, at * uLightScale).r;
          float low = 1.0 - smoothstep(1.4, 2.8, vNightPos.y);
          outgoingLight += (diffuseColor.rgb * vec3(1.5, 0.92, 0.42) + vec3(0.05, 0.022, 0.0)) * lamp * low * uNight * ${gain.toFixed(2)} + diffuseColor.rgb * ${lift.toFixed(2)} * uNight;
        }
        #include <opaque_fragment>`);
    if (cutaway) {
      f = f.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        float keep = 1.0;
        vec3 here = -vViewPosition;
        for (int i = 0; i < 16; i++) {
          vec4 hole = uHoles[i];
          if (hole.w <= 0.0 || here.z < hole.z + 0.3) continue;
          float d = length((here.xy - hole.xy) * vec2(1.0, 0.85)) / hole.w;
          keep = min(keep, 0.12 + 0.88 * smoothstep(0.6, 1.05, d));
        }
        if (keep < 1.0 && fract(52.9829 * fract(dot(floor(gl_FragCoord.xy * 0.67), vec2(0.06711056, 0.00583715)))) > keep) discard;`);
    }
    shader.fragmentShader = f;
  };
  m.customProgramCacheKey = () => `painted ${cutaway} ${gain} ${lift}`;
  return m;
}

// ---------------------------------------------------------------------------
// Shared materials. These live as long as the page, so loading a level never frees them.
let shared;
export function materials() {
  if (shared) return shared;
  const soft = (draw) => {
    const [c, g] = canvas(64);
    draw(g);
    return texture(c);
  };
  const edge = soft((g) => {
    const grad = g.createLinearGradient(0, 64, 0, 0);
    grad.addColorStop(0, 'rgba(255,255,255,.85)');
    grad.addColorStop(0.35, 'rgba(255,255,255,.35)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
  });
  const blob = soft((g) => {
    const grad = g.createRadialGradient(32, 32, 2, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,.9)');
    grad.addColorStop(0.6, 'rgba(255,255,255,.45)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
  });
  const decal = (map, extra) => new THREE.MeshBasicMaterial({
    map, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...extra,
  });
  shared = {
    // shadowSide: still scenery has no far faces, so both sides must cast.
    world: paintedShader(new THREE.MeshLambertMaterial({ map: atlas(), vertexColors: true, shadowSide: THREE.DoubleSide })),
    // Trees: like the world, but with windows cut round anyone behind them.
    leaves: paintedShader(new THREE.MeshLambertMaterial({ map: atlas(), vertexColors: true, shadowSide: THREE.DoubleSide }), { cutaway: true }),
    glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
    shade: decal(edge, { opacity: 0.52 }),
    blob: decal(blob, { opacity: 0.4 }),
    light: decal(blob, { opacity: 0.34 }),
    // Characters: smooth painted colours with a little lift so faces never go muddy.
    person: paintedShader(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#2e1d10' }), { gain: 0.45, lift: 0.22 }),
    // A dark rim round every figure, so it stands out from a busy floor.
    outline: outlineMaterial(),
  };
  return shared;
}

function outlineMaterial() {
  const m = new THREE.MeshBasicMaterial({ color: '#2a1408', side: THREE.BackSide });
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n  transformed += normalize(normal) * 0.0135;');
  };
  return m;
}

// Drawn where a figure is behind something: a flat see-through shape in its own colour.
const ghosts = new Map();
export function ghost(color) {
  if (!ghosts.has(color)) {
    ghosts.set(color, new THREE.MeshBasicMaterial({
      color,
      depthFunc: THREE.GreaterDepth,
      depthWrite: false,
      // Not "transparent", so it is drawn with the solid things, before the figures themselves.
      blending: THREE.CustomBlending,
      blendSrc: THREE.SrcAlphaFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      opacity: 0.62,
    }));
  }
  return ghosts.get(color);
}

// Rippling water: a painted base and a layer of glints, scrolled against each other.
let waterCache;
export function water() {
  if (waterCache) return waterCache;
  const paint = (base, strokes, count, width) => {
    const [c, g] = canvas(256);
    if (base) { g.fillStyle = base; g.fillRect(0, 0, 256, 256); }
    const r = rng(count);
    for (let i = 0; i < count; i++) {
      const x = r() * 256;
      const y = r() * 256;
      const len = 12 + r() * 40;
      g.strokeStyle = strokes[i % strokes.length];
      g.lineWidth = 1 + r() * width;
      g.lineCap = 'round';
      for (const ox of [-256, 0, 256]) {
        for (const oy of [-256, 0, 256]) {
          g.beginPath();
          g.moveTo(x + ox, y + oy);
          g.quadraticCurveTo(x + ox + len / 2, y + oy - 5 - r() * 3, x + ox + len, y + oy);
          g.stroke();
        }
      }
    }
    return texture(c, true);
  };
  const base = paint('#57a6ad', ['rgba(36,104,128,.5)', 'rgba(150,214,205,.45)', 'rgba(60,135,150,.55)'], 120, 6);
  const glint = paint(null, ['rgba(255,255,240,.75)', 'rgba(210,248,235,.5)'], 34, 2.5);
  waterCache = {
    base: new THREE.MeshLambertMaterial({ map: base }),
    glint: new THREE.MeshBasicMaterial({ map: glint, transparent: true, depthWrite: false, opacity: 0.8 }),
  };
  return waterCache;
}

// Parchment behind the level, a little darker toward the corners.
const skies = new Map();
export function parchment(light) {
  if (skies.has(light)) return skies.get(light);
  const night = light === 'night';
  const [inner, outer] = { night: ['#4c4a6c', '#242239'], morning: ['#f8ebc8', '#e6cd9c'], noon: ['#faf0d4', '#e9d4a6'], evening: ['#f3d6a8', '#cf9f72'] }[light] || ['#f8ebc8', '#e6cd9c'];
  const [c, g] = canvas(512);
  const grad = g.createRadialGradient(256, 230, 40, 256, 256, 380);
  grad.addColorStop(0, inner);
  grad.addColorStop(1, outer);
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);
  const r = rng(11);
  for (let i = 0; i < 420; i++) {
    g.fillStyle = r() < 0.5 ? (night ? 'rgba(170,180,230,.05)' : 'rgba(255,250,232,.16)') : night ? 'rgba(10,8,24,.1)' : 'rgba(150,110,62,.06)';
    g.beginPath();
    g.ellipse(r() * 512, r() * 512, 2 + r() * 22, 1 + r() * 12, r() * 3, 0, 7);
    g.fill();
  }
  const t = texture(c);
  skies.set(light, t);
  return t;
}

// A text label that always faces the camera. size is its height in screen pixels:
// the view rescales every label so text stays readable at any zoom.
export function label(text, color = '#fff4d6', size = 20, plate = 'rgba(54,30,12,.82)') {
  const [c, g] = canvas(8);
  const font = '700 34px Georgia, serif';
  g.font = font;
  c.width = Math.ceil(g.measureText(text).width) + 36;
  c.height = 52;
  g.font = font;
  g.textBaseline = 'middle';
  if (plate) {
    g.fillStyle = plate;
    g.beginPath();
    g.roundRect(2, 4, c.width - 4, 44, 20);
    g.fill();
  } else {
    g.lineWidth = 7;
    g.lineJoin = 'round';
    g.strokeStyle = 'rgba(255,244,214,.9)';
    g.strokeText(text, 18, 28);
  }
  g.fillStyle = color;
  g.fillText(text, 18, 28);
  const t = texture(c);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, depthWrite: false, transparent: true, toneMapped: false }));
  s.userData.px = size;
  s.userData.ratio = c.width / c.height;
  s.scale.set(0.5 * s.userData.ratio, 0.5, 1);
  s.renderOrder = 20;
  return s;
}
