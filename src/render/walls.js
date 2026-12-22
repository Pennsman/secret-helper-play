// The masonry: cut-away walls of individual blocks, floors, water, doors and the stone
// footing with arches that the whole level stands on.
import * as THREE from 'three';
import { CELL, rng, materials, water } from './mat.js?v=2af3a41';
import { Builder, shade } from './geo.js?v=2af3a41';
import { looseFloor, scatter, floorTrim } from './ground.js?v=2af3a41';

export const TALL = 2.05; // walls with nothing walkable behind them
const MID = 1.4; // one step down, beside a tall wall
export const LOW = 0.86; // walls that would otherwise hide what is behind them
const CAP = 0.15;
const FOOT = 1.5; // depth of the footing below the floor

const base = {
  style: 'ashlar', wall: '#d5be95', alt: ['#cbb086', '#dfcca8', '#c9b18d'], mortar: '#87694a', cap: '#ecdfc0',
  flag: '#e2cca4', earth: '#cfaa78', plank: '#b27a46', wood: '#9a6436', mat: '#8fa650', flags: [CELL.flagA, CELL.flagB, CELL.flagC, CELL.flagD],
  // lift scales wall heights; grass turns earth to turf; under is the ground assumed where none is near.
  lift: 1, grass: false, under: '.', top: 'stone', fittings: ['window', 'shelf', 'banner', 'lamp', 'herbs'],
  // loose: what '*' looks like out of doors; clutter: small things strewn about; trees: what grows here.
  loose: 'gravel', clutter: null, trees: ['olive', 'cypress', 'olive', 'palm'],
};
export const THEMES = {
  house: {},
  market: { loose: 'shards', wall: '#d9ab72', alt: ['#cc9a62', '#e4bc86', '#c99f70'], mortar: '#7f5a38', cap: '#eecb98', flag: '#dfc293', earth: '#c89a62' },
  harbor: { trees: ['palm', 'palm', 'cypress'], wall: '#c2bca8', alt: ['#b1ac9b', '#d0cab5', '#aeb0a2'], mortar: '#656054', cap: '#ded8c4', flag: '#cfc5aa', earth: '#bda47c', plank: '#9a7650' },
  workshop: { style: 'brick', loose: 'shards', wall: '#c8865a', alt: ['#b97348', '#d79a6c', '#bd8058'], mortar: '#6f4a34', cap: '#dcb486', flag: '#cfae86', earth: '#bd9264', plank: '#a56c3c' },
  synagogue: { wall: '#e5d5af', alt: ['#dcc99e', '#eee1c0', '#d8c8a6'], mortar: '#98805c', cap: '#f5ebd0', flag: '#e8d8b2', earth: '#d3b685', mat: '#7f9a68' },
  farm: { style: 'rubble', clutter: 'straw', trees: ['olive', 'fig', 'olive'], wall: '#bfa477', alt: ['#ac9066', '#d0b78c', '#a89270'], mortar: '#735635', cap: '#d2bb8e', flag: '#cdb085', earth: '#bd945c' },
  fort: { wall: '#b6aa93', alt: ['#a69a85', '#c5baa3', '#a39c8c'], mortar: '#5d5446', cap: '#cec3aa', flag: '#c2b296', earth: '#b39970', plank: '#8f643c' },
  cave: { style: 'cave', wall: '#9d8064', alt: ['#8b6e55', '#ac9074', '#86725f'], mortar: '#46352a', cap: '#b39980', flag: '#b59d7e', earth: '#a5835e', plank: '#8a5f3a' },
  villa: { style: 'plaster', trees: ['cypress', 'olive', 'fig'], wall: '#f0e1c0', alt: ['#eadab6', '#f4e8cb', '#ecdcbc'], mortar: '#a98b66', cap: '#f8f1e0', flag: '#ebdfc4', earth: '#d1b283', flags: [CELL.mosaic, CELL.flagA, CELL.mosaic, CELL.flagA] },
  grove: {
    style: 'rubble', wall: '#aaa98e', alt: ['#979a78', '#bcb99a', '#8e8c72'], mortar: '#514b30', cap: '#b9bd94', flag: '#c6c09c',
    earth: '#8fa44e', plank: '#8f6a40', lift: 0.64, grass: true, under: ',', top: 'moss', fittings: [], clutter: 'meadow',
    trees: ['olive', 'cypress', 'fig', 'olive'],
  },
  orchard: {
    style: 'rubble', wall: '#c6ac82', alt: ['#b4986e', '#d6bf96', '#a89670'], mortar: '#6a522e', cap: '#d8c496', flag: '#d3bd92',
    earth: '#a9a94e', lift: 0.66, grass: true, under: ',', top: 'moss', fittings: [], clutter: 'orchard', trees: ['orange', 'pomegranate', 'orange', 'fig'],
  },
  hamlet: {
    style: 'white', wall: '#f1e9d8', alt: ['#e9dfc8', '#f6f0e2', '#e4d8c0'], mortar: '#8f7650', cap: '#d6ad52', flag: '#d6bf96',
    earth: '#c59c68', plank: '#a5743f', lift: 0.9, under: ',', top: 'thatch', fittings: ['window', 'herbs', 'window', 'shelf'], clutter: 'straw',
    trees: ['olive', 'fig', 'orange'],
  },
  shanty: {
    style: 'patch', wall: '#d2a578', alt: ['#c08c62', '#dfb88a', '#b08a68'], mortar: '#6a4c32', cap: '#c49c66', flag: '#cdb48c',
    earth: '#c9a676', plank: '#a88458', wood: '#8a5c36', lift: 0.76, under: ',', top: 'timber', mat: '#8d8c4c',
    fittings: ['awning', 'awning', 'rags', 'window', 'herbs'], loose: 'shards', clutter: 'junk', trees: ['palm', 'olive'],
  },
  roman: {
    style: 'plaster', wall: '#f2e4c6', alt: ['#ecdcbc', '#f7ecd2', '#e8d6b4'], mortar: '#96704e', cap: '#c9653c', flag: '#ece3ce',
    earth: '#cdac7c', plank: '#9a5a34', top: 'tile', dado: '#a23a2c', fittings: ['column', 'banner', 'column', 'window', 'lamp'],
    flags: [CELL.mosaic, CELL.mosaic, CELL.mosaic, CELL.mosaic], trim: 'mosaic', loose: 'shards', trees: ['cypress', 'cypress', 'olive'],
  },
  mansion: {
    style: 'fine', wall: '#e8dabc', alt: ['#e2d2b0', '#efe3ca', '#dfd0b2'], mortar: '#a08a68', cap: '#fbf2da', flag: '#efe7d6',
    earth: '#cbab7c', plank: '#92542e', wood: '#7e4626', top: 'gold', fittings: ['column', 'banner', 'banner', 'window', 'lamp'],
    flags: [CELL.plain, CELL.stone, CELL.plain, CELL.stone], checker: '#c89c78', trim: 'gold', rich: true, trees: ['cypress', 'fig', 'palm'],
  },
  // Paul's roads. Each place is a different stone, a different green, a different light.
  riverbank: {
    style: 'rubble', wall: '#b9b296', alt: ['#a7a284', '#c8c1a4', '#9c9a80'], mortar: '#4f4a34', cap: '#c9c7a4', flag: '#cbc4a2',
    earth: '#8cab5a', plank: '#8f6a40', lift: 0.6, grass: true, under: ',', top: 'moss', fittings: [], clutter: 'meadow', trees: ['cypress', 'olive', 'fig', 'cypress'],
  },
  dyeworks: {
    style: 'plaster', wall: '#d8c2d6', alt: ['#cdb4cc', '#e3d0e0', '#c4aac2'], mortar: '#6a4468', cap: '#9a4a8c', flag: '#d8c4d2', earth: '#c7a9a0', plank: '#9a6a52',
    top: 'tile', fittings: ['window', 'awning', 'herbs', 'window'], loose: 'shards', trees: ['cypress', 'fig'],
  },
  prison: {
    style: 'ashlar', wall: '#8e939a', alt: ['#7e848c', '#9ca1a8', '#777c85'], mortar: '#2f3238', cap: '#a9adb2', flag: '#9b9da2', earth: '#8c8478', plank: '#6e5a42',
    top: 'stone', fittings: ['lamp', 'window'], trees: ['cypress'],
  },
  marble: {
    style: 'fine', wall: '#f1eee4', alt: ['#e9e5d8', '#f7f4ec', '#e3dfd2'], mortar: '#b4ad9a', cap: '#fbf9f2', flag: '#eeeadc', earth: '#d9ceb4', plank: '#a9835a', top: 'tile',
    fittings: ['column', 'column', 'banner', 'window'], flags: [CELL.plain, CELL.stone, CELL.plain, CELL.stone], checker: '#b9c2c8', trees: ['olive', 'cypress', 'olive'],
  },
  acropolis: {
    style: 'ashlar', wall: '#e2dac4', alt: ['#d6cdb4', '#ece5d2', '#cfc6ac'], mortar: '#7f7458', cap: '#f2ecda', flag: '#d9d0b8', earth: '#bfae8c', plank: '#9a7650',
    lift: 0.8, under: ',', fittings: ['column'], clutter: 'meadow', trees: ['olive', 'olive', 'cypress'],
  },
  beach: {
    style: 'rubble', wall: '#d9c7a0', alt: ['#cdb98f', '#e5d5b0', '#c6b38c'], mortar: '#7b6542', cap: '#ecdfbd', flag: '#ead8aa', earth: '#e4cf9a', plank: '#8a6840', wood: '#7a5a38',
    lift: 0.7, under: ',', top: 'timber', fittings: ['rags'], loose: 'gravel', clutter: 'straw', trees: ['palm', 'palm', 'olive'], mat: '#a6b060',
  },
  cliff: {
    style: 'cave', wall: '#b9a98a', alt: ['#a89878', '#c8b99a', '#9d8f74'], mortar: '#4e4332', cap: '#cdbf9f', flag: '#c9b88f', earth: '#cdb482', plank: '#8a6840', lift: 0.9, trees: ['cypress', 'olive'],
  },
  imperial: {
    style: 'fine', wall: '#ecd3c0', alt: ['#e4c8b3', '#f2dccb', '#dcbfaa'], mortar: '#8d5c48', cap: '#b83a2c', flag: '#e9d6c2', earth: '#c8a27e', plank: '#8a4a2a', top: 'gold', dado: '#8e2f26',
    fittings: ['column', 'banner', 'column', 'lamp'], flags: [CELL.mosaic, CELL.plain, CELL.mosaic, CELL.plain], trim: 'gold', rich: true, checker: '#b58b6e', trees: ['cypress', 'cypress', 'palm'],
  },
  forum: {
    style: 'ashlar', wall: '#e6d9bf', alt: ['#dccfb2', '#efe5cd', '#d3c6a8'], mortar: '#8a7552', cap: '#d9c7a3', flag: '#d8ccb0', earth: '#c9b490', plank: '#946238', top: 'tile',
    fittings: ['column', 'banner', 'column'], flags: [CELL.stone, CELL.flagA, CELL.stone, CELL.flagB], loose: 'shards', trees: ['cypress', 'olive', 'cypress'],
  },
  catacomb: {
    style: 'cave', wall: '#8a7a66', alt: ['#796a58', '#99897a', '#725f50'], mortar: '#2a2018', cap: '#a89887', flag: '#a79678', earth: '#8d7656', plank: '#6a4a2c', fittings: ['lamp'],
  },
  roadside: {
    style: 'rubble', wall: '#cbbd9c', alt: ['#b9ab8c', '#d8cdae', '#b0a488'], mortar: '#5f5238', cap: '#e0d3b0', flag: '#bdb8a6', earth: '#c8ad7a', plank: '#946238',
    lift: 0.78, under: ',', top: 'stone', fittings: [], clutter: 'meadow', trees: ['cypress', 'cypress', 'olive'],
  },
  camp: {
    style: 'ashlar', wall: '#b1a48a', alt: ['#a19478', '#c0b399', '#9a8f78'], mortar: '#4c4231', cap: '#b83a2c', flag: '#c0b296', earth: '#b79d74', plank: '#8f643c', dado: '#8e2f26',
    top: 'tile', fittings: ['banner', 'lamp', 'banner'], loose: 'gravel', trees: ['cypress'],
  },
  night: {
    wall: '#b4b0b8', alt: ['#a5a2ae', '#c2bec4', '#9e9ca8'], mortar: '#5c5560', cap: '#d0ccd0', flag: '#c0b8b6', earth: '#ab9880',
  },
};
export const themeOf = (name) => ({ ...base, ...(THEMES[name] || {}) });

const isFloor = (c) => c === '.' || c === ',' || c === 'w';
const wallLike = (c) => c === '#' || c === 'o' || c === 'L';
// Something is built here (not blank, not off the map).
export const solidAt = (s, x, z) => { const c = s.at(x, z); return c !== null && c !== ' '; };

// Everything the other builders need to know about the layout.
export function survey(map) {
  const rows = map.rows;
  const W = rows[0].length;
  const H = rows.length;
  const theme = themeOf(map.theme);
  const at = (x, z) => (x >= 0 && z >= 0 && x < W && z < H ? rows[z][x] : null);
  // Somewhere a figure could be seen standing.
  const open = (x, z) => { const c = at(x, z); return c !== null && c !== '#' && c !== ' ' && c !== 't'; };
  // The camera looks toward -x, -z. A wall is only built high if nobody can stand behind it.
  const hidesFloor = (x, z) => [[-1, -1], [-1, 0], [0, -1], [-2, -2], [-2, -1], [-1, -2]].some(([a, b]) => open(x + a, z + b));
  const tall = new Set();
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) if (at(x, z) === '#' && !hidesFloor(x, z)) tall.add(z * W + x);
  const height = (x, z) => {
    const c = at(x, z);
    if (c === '=') return 0.55;
    if (c === 'o') return 1.02;
    if (c !== '#') return 0;
    if (tall.has(z * W + x)) return TALL * theme.lift;
    const beside = (x > 0 && tall.has(z * W + x - 1)) || (z > 0 && tall.has((z - 1) * W + x));
    return beside ? Math.max(LOW, MID * theme.lift) : LOW;
  };
  // The kind of ground drawn under a tile.
  const ground = (x, z) => {
    const c = at(x, z);
    if (isFloor(c) || c === 'h' || c === '~') return c;
    // Turf runs on under the trees.
    if (c === 't' && theme.grass) return ',';
    for (const r of [1, 2, 3]) {
      const near = [at(x - r, z), at(x + r, z), at(x, z - r), at(x, z + r)].find(isFloor);
      if (near) return near;
    }
    return theme.under;
  };
  return { W, H, at, open, height, ground, theme, dark: !!map.dark, isTall: (x, z) => tall.has(z * W + x) };
}

// Merged geometry in squares of twelve tiles, so what is off screen is not drawn.
export function chunks(options) {
  const map = new Map();
  return {
    at(x, z) {
      const key = `${Math.floor(Math.max(0, x) / 12)},${Math.floor(Math.max(0, z) / 12)}`;
      if (!map.has(key)) map.set(key, new Builder({ ...options, seed: map.size * 131 + 17 }));
      return map.get(key);
    },
    addTo(parent, material, flags) {
      for (const b of map.values()) if (!b.empty) parent.add(b.mesh(material, flags));
    },
  };
}

// ---------------------------------------------------------------------------
// One stone, in the manner of the theme.
function stone(b, theme, w, h, d, color, x, y, z, o = {}) {
  const style = theme.style;
  const look = {
    ashlar: { bevel: 0.045, cell: CELL.stone },
    brick: { bevel: 0.028, cell: CELL.stone },
    rubble: { bevel: 0.095, cell: CELL.stone, jitter: 0.028 },
    plaster: { bevel: 0.016, cell: CELL.plain },
    cave: { bevel: 0.14, cell: CELL.rock, jitter: 0.06 },
    fine: { bevel: 0.018, cell: CELL.plain },
    white: { bevel: 0.06, cell: CELL.plain, jitter: 0.016 },
    patch: { bevel: 0.03, cell: CELL.stone, jitter: 0.012 },
  }[style];
  b.block(w, h, d, color, x, y, z, { ...look, ...o });
}

function pick(r, theme) {
  const v = r();
  const c = v < 0.52 ? theme.wall : theme.alt[Math.floor(r() * theme.alt.length)];
  return shade(c, 0.95 + r() * 0.1);
}

// A wall tile: courses of blocks over a mortar core, with a cap stone on top.
function wallTile(b, s, x, z, r) {
  const { theme } = s;
  const h = s.height(x, z);
  const cx = x + 0.5;
  const cz = z + 0.5;
  // Only the sides toward the camera need stones, and only above whatever stands in front.
  const hidden = Math.min(s.height(x + 1, z), s.height(x, z + 1));
  const cave = theme.style === 'cave';
  const rise = cave ? (r() - 0.5) * 0.16 : 0;
  const top = h + rise - CAP;
  const wallX = s.at(x - 1, z) === '#' || s.at(x + 1, z) === '#';
  const wallZ = s.at(x, z - 1) === '#' || s.at(x, z + 1) === '#';
  if (hidden >= h - 0.05) {
    // Walled in on both near sides: a plain core is enough to stop any gap showing through.
    b.stand(0.96, top - 0.03, 0.96, theme.mortar, cx, 0, cz, { bevel: 0 });
  } else {
    const from = Math.max(0, hidden - 0.2);
    // A shanty is patched together: stretches of mud brick, of planks and of crumbling plaster.
    const patch = theme.style === 'patch' ? Math.floor(rng((x >> 1) * 41 + (z >> 1) * 389 + 7)() * 97) % 3 : -1;
    if (theme.style === 'plaster' || theme.style === 'white') {
      const white = theme.style === 'white';
      stone(b, theme, 1, top - from, 1, shade(theme.wall, 0.97 + r() * 0.05), cx, from + (top - from) / 2, cz);
      for (const [dx, dz] of [[1, 0], [0, 1]]) {
        if (s.height(x + dx, z + dz) > 0.3) continue;
        if (!white) {
          b.block(dx ? 0.05 : 1, 0.24, dz ? 0.05 : 1, theme.dado || '#ad5040', cx + dx * 0.5, 0.14, cz + dz * 0.5, { bevel: 0 });
          b.block(dx ? 0.06 : 1, 0.05, dz ? 0.06 : 1, '#d9a94e', cx + dx * 0.5, 0.31, cz + dz * 0.5, { bevel: 0 });
          continue;
        }
        // Whitewash worn through to the stones beneath.
        for (let i = 0; i < 2; i++) {
          const u = (r() - 0.5) * 0.7;
          const y = 0.1 + r() * 0.12 + (i && r() < 0.5 ? 0.3 : 0);
          b.block(dx ? 0.04 : 0.24, 0.13, dz ? 0.04 : 0.24, shade('#b09a76', 0.9 + r() * 0.2), cx + dx * 0.5 + dz * u, y, cz + dz * 0.5 + dx * u, { bevel: 0.015, cell: CELL.stone });
        }
        if ((x + z) % 3 === 0) b.block(dx ? 0.06 : 0.1, top - from, dz ? 0.06 : 0.1, theme.wood, cx + dx * 0.49, from + (top - from) / 2, cz + dz * 0.49, { cell: CELL.wood, bevel: 0.012 });
      }
    } else if (patch === 1) {
      b.stand(0.9, top - from - 0.03, 0.9, theme.mortar, cx, from, cz, { bevel: 0 });
      for (const [dx, dz] of [[1, 0], [0, 1]]) {
        if (s.height(x + dx, z + dz) >= h - 0.05) continue;
        for (let i = 0; i < 4; i++) {
          const u = -0.375 + i * 0.25;
          const ph = top - from - r() * 0.12;
          b.stand(dx ? 0.09 : 0.235, ph, dz ? 0.09 : 0.235, shade(['#8a5f3a', '#9c7148', '#6f6a52', '#a4784a'][Math.floor(r() * 4)], 0.9 + r() * 0.2), cx + dx * 0.455 + dz * u, from, cz + dz * 0.455 + dx * u, { cell: CELL.wood, bevel: 0.014 });
        }
        b.block(dx ? 0.05 : 1, 0.08, dz ? 0.05 : 1, '#5a4028', cx + dx * 0.52, Math.max(from + 0.1, top * 0.62), cz + dz * 0.52, { bevel: 0.01, [dx ? 'rx' : 'rz']: (r() - 0.5) * 0.16 });
      }
    } else if (patch === 2) {
      stone(b, theme, 0.99, top - from, 0.99, shade('#cba77a', 0.92 + r() * 0.12), cx, from + (top - from) / 2, cz, { cell: CELL.rock });
      for (const [dx, dz] of [[1, 0], [0, 1]]) {
        if (s.height(x + dx, z + dz) > 0.3 || r() < 0.4) continue;
        const u = (r() - 0.5) * 0.4;
        b.block(dx ? 0.05 : 0.42, 0.34, dz ? 0.05 : 0.42, ['#6f8478', '#9a5f48', '#b99a5c'][Math.floor(r() * 3)], cx + dx * 0.5 + dz * u, Math.max(0.2, top * 0.45), cz + dz * 0.5 + dx * u, { cell: CELL.cloth, bevel: 0.01, [dx ? 'rx' : 'rz']: (r() - 0.5) * 0.3 });
      }
    } else {
      const course = patch === 0 || theme.style === 'brick' ? 0.24 : theme.style === 'fine' ? 0.5 : h >= TALL ? 0.38 : h >= MID ? 0.42 : 0.355;
      const count = Math.max(1, Math.round(top / course));
      const ch = top / count;
      const first = Math.floor(from / ch);
      b.stand(0.9, top - first * ch - 0.03, 0.9, theme.mortar, cx, first * ch, cz, { bevel: 0 });
      for (let i = first; i < count; i++) {
        const along = wallX && !wallZ ? 'x' : wallZ && !wallX ? 'z' : (i + x + z) % 2 ? 'x' : 'z';
        const split = theme.style === 'brick' || theme.style === 'rubble' || (i + (along === 'x' ? x : z)) % 2 === 0 || (theme.style !== 'fine' && r() < 0.25);
        const cut = 0.36 + r() * 0.28;
        const parts = split ? [[0, cut], [cut, 1]] : [[0, 1]];
        if (theme.style === 'rubble' && r() < 0.4) parts.splice(1, 1, [cut, (1 + cut) / 2], [(1 + cut) / 2, 1]);
        for (const [a, c] of parts) {
          const len = c - a - 0.026;
          const mid = (a + c) / 2;
          const cross = 0.985 + r() * 0.035;
          const hh = ch - 0.024;
          const y = i * ch + ch / 2;
          if (along === 'x') stone(b, theme, len, hh, cross, pick(r, theme), x + mid, y, cz);
          else stone(b, theme, cross, hh, len, pick(r, theme), cx, y, z + mid);
        }
      }
    }
  }
  // Cap stones, or whatever roofs the walls hereabouts.
  if (theme.top === 'thatch') thatch(b, x, z, top, wallX && !wallZ, theme, r);
  else if (theme.top === 'tile') tiles(b, x, z, top, wallZ && !wallX, theme, r);
  else if (theme.top === 'timber') boards(b, x, z, top, wallX && !wallZ, theme, r);
  else capStones(b, s, x, z, top, rise, h, wallX, wallZ, r);
}

// Straw heaped along the wall top and hanging over its edges.
function thatch(b, x, z, top, alongX, theme, r) {
  const cx = x + 0.5;
  const cz = z + 0.5;
  b.block(1.06, 0.14, 1.06, shade(theme.cap, 0.84 + r() * 0.1), cx, top + 0.07, cz, { bevel: 0.07, cell: CELL.wicker, jitter: 0.02 });
  b.block(alongX ? 1.02 : 0.62, 0.15, alongX ? 0.62 : 1.02, shade(theme.cap, 1 + r() * 0.12), cx, top + 0.18, cz, { bevel: 0.075, cell: CELL.wicker, jitter: 0.03 });
  for (let i = 0; i < 7; i++) {
    const side = i % 2;
    const u = -0.45 + r() * 0.9;
    b.block(0.03, 0.2 + r() * 0.12, 0.03, shade(theme.cap, 0.8 + r() * 0.45), cx + (side ? 0.54 : u), top - 0.02, cz + (side ? u : 0.54), { bevel: 0, rz: (r() - 0.5) * 0.5, rx: (r() - 0.5) * 0.5 });
  }
}

// A little ridge of terracotta roof tiles.
function tiles(b, x, z, top, alongZ, theme, r) {
  const cx = x + 0.5;
  const cz = z + 0.5;
  b.block(1.04, 0.08, 1.04, '#f3e8d0', cx, top + 0.03, cz, { bevel: 0.015 });
  for (let i = 0; i < 4; i++) {
    const u = -0.375 + i * 0.25;
    b.cyl(0.12, 0.12, 1.07, shade(theme.cap, 0.88 + r() * 0.26), cx + (alongZ ? 0 : u), top + 0.075, cz + (alongZ ? u : 0),
      { sides: 6, ...(alongZ ? { rz: Math.PI / 2, sx: 0.65 } : { rx: Math.PI / 2, sz: 0.65 }) });
  }
}

// Roofing of whatever came to hand: here rough planks, there patched sailcloth or old thatch,
// in stretches a few tiles across.
function boards(b, x, z, top, alongX, theme, r) {
  const cx = x + 0.5;
  const cz = z + 0.5;
  const region = rng(((x + 1) >> 2) * 83 + ((z + 2) >> 1) * 521 + 31);
  region();
  const roof = Math.floor(region() * 7);
  if (roof < 2) {
    const color = ['#d9c496', '#b86a50', '#6e96a0', '#c9a860'][Math.floor(region() * 4)];
    b.block(1.04, 0.09, 1.04, shade(color, 0.9 + r() * 0.16), cx, top + 0.05, cz, { cell: CELL.cloth, bevel: 0.04, jitter: 0.015 });
    if (r() < 0.45) b.block(0.34, 0.025, 0.3, shade(color, 0.72), cx + (r() - 0.5) * 0.4, top + 0.105, cz + (r() - 0.5) * 0.4, { cell: CELL.cloth, bevel: 0, ry: r() });
    return;
  }
  if (roof === 2) {
    b.block(1.05, 0.15, 1.05, shade('#d8b45c', 0.88 + r() * 0.2), cx, top + 0.07, cz, { bevel: 0.07, cell: CELL.wicker, jitter: 0.025 });
    return;
  }
  for (let i = 0; i < 3; i++) {
    const u = -0.34 + i * 0.34;
    const color = shade(r() < 0.18 ? '#6f8076' : theme.cap, 0.84 + r() * 0.34);
    b.block(alongX ? 1.04 + r() * 0.08 : 0.32, 0.08, alongX ? 0.32 : 1.04 + r() * 0.08, color, cx + (alongX ? 0 : u), top + 0.05 + r() * 0.04, cz + (alongX ? u : 0),
      { cell: CELL.wood, bevel: 0.018, ry: (r() - 0.5) * 0.16 });
  }
  if (r() < 0.2) b.lump(0.14, '#8d7a62', cx + (r() - 0.5) * 0.4, top + 0.15, cz + (r() - 0.5) * 0.4, { detail: 0, sy: 0.6, cell: CELL.rock });
}

function capStones(b, s, x, z, top, rise, h, wallX, wallZ, r) {
  const { theme } = s;
  const cave = theme.style === 'cave';
  const cx = x + 0.5;
  const cz = z + 0.5;
  const capColor = () => shade(theme.cap, 0.95 + r() * 0.09);
  const ch = CAP + (r() - 0.5) * 0.02;
  const y = top + ch / 2;
  if (!cave && r() < 0.35 && wallX !== wallZ) {
    for (const side of [-0.25, 0.25]) {
      stone(b, theme, wallX ? 0.485 : 1.05, ch, wallX ? 1.05 : 0.485, capColor(), cx + (wallX ? side : 0), y, cz + (wallX ? 0 : side), { lit: 1.1 });
    }
  } else {
    stone(b, theme, 1.035, ch, 1.035, capColor(), cx, y, cz, { lit: 1.1 });
  }
  if (theme.top === 'gold') {
    for (const [dx, dz] of [[1, 0], [0, 1]]) {
      if (s.height(x + dx, z + dz) >= h - 0.05) continue;
      b.block(dx ? 0.04 : 1.05, 0.055, dz ? 0.04 : 1.05, '#dcae48', cx + dx * 0.515, top - 0.06, cz + dz * 0.515, { bevel: 0 });
    }
  }
  if (theme.top === 'moss') {
    for (let i = 0; i < 2; i++) {
      if (r() < 0.45) continue;
      b.lump(0.15 + r() * 0.12, shade(['#6f8a34', '#8a9c44', '#5f7a30'][Math.floor(r() * 3)], 0.9 + r() * 0.25), cx + (r() - 0.5) * 0.7, h + rise - 0.01, cz + (r() - 0.5) * 0.7, { sy: 0.34, cell: CELL.leaf, detail: 0 });
    }
  }
  // A tumbled stone or two keeps long tall walls from looking ruled.
  if (h >= TALL && r() < 0.16 && theme.top === 'stone') stone(b, theme, 0.5 + r() * 0.3, 0.2, 0.6, capColor(), cx + (r() - 0.5) * 0.2, h + 0.09 + rise, cz);
}

// A low field-stone wall that Dalia can vault.
function lowWall(b, s, x, z, r) {
  const { theme } = s;
  const link = (c) => c === '=' || c === '#';
  const alongX = link(s.at(x - 1, z)) || link(s.at(x + 1, z));
  const alongZ = link(s.at(x, z - 1)) || link(s.at(x, z + 1));
  const arm = (dx, dz) => {
    const cx = x + 0.5 + dx * 0.25;
    const cz = z + 0.5 + dz * 0.25;
    const sx = dx ? 0.5 : 0.76;
    const sz = dz ? 0.5 : 0.76;
    for (let i = 0; i < 2; i++) {
      b.block(sx - 0.02, 0.2, sz - 0.02, shade(theme.wall, 0.78 + r() * 0.2), cx, 0.11 + i * 0.205, cz, { bevel: 0.075, cell: CELL.stone, jitter: 0.02 });
    }
    b.block(dx ? 0.51 : 0.86, 0.11, dz ? 0.51 : 0.86, shade(theme.cap, 0.96 + r() * 0.08), cx, 0.48, cz, { bevel: 0.045, cell: CELL.stone });
  };
  if (alongX || alongZ) {
    if (link(s.at(x - 1, z)) || (alongX && !alongZ)) arm(-1, 0);
    if (link(s.at(x + 1, z)) || (alongX && !alongZ)) arm(1, 0);
    if (link(s.at(x, z - 1)) || (alongZ && !alongX)) arm(0, -1);
    if (link(s.at(x, z + 1)) || (alongZ && !alongX)) arm(0, 1);
    if (alongX && alongZ) b.block(0.9, 0.55, 0.9, shade(theme.cap, 0.94), x + 0.5, 0.275, z + 0.5, { bevel: 0.07, cell: CELL.stone });
  } else {
    b.block(0.94, 0.55, 0.94, shade(theme.wall, 0.9), x + 0.5, 0.275, z + 0.5, { bevel: 0.09, cell: CELL.stone });
  }
}

// Two blocked tiles that touch only at a corner let nobody through, but on screen they leave
// what looks like a slanting gap. A closing pier of stone is built where they meet. It stays within
// a child's radius of the corner, so it covers only floor that no child can get to.
const CORNER = 0.44; // width of the pier: at most twice the smallest radius in sim/kids.js
function cornerPiers(walls, s, taken) {
  const { W, H, theme } = s;
  const blocked = (x, z) => '#o=t~ '.includes(s.at(x, z)) || taken.has(`${x},${z}`);
  const masonry = (x, z) => s.at(x, z) === '#' || s.at(x, z) === 'o';
  for (let z = 1; z < H; z++) {
    for (let x = 1; x < W; x++) {
      // The four tiles round the grid point (x, z), as two diagonal pairs.
      const a = [[x - 1, z - 1], [x, z]];
      const b = [[x, z - 1], [x - 1, z]];
      for (const [shut, open] of [[a, b], [b, a]]) {
        if (!shut.every((t) => blocked(...t)) || open.some((t) => blocked(...t))) continue;
        const r = rng(x * 613 + z * 1871 + 29);
        const stout = shut.filter((t) => masonry(...t));
        // Two walls are joined at the lower one's height; anything else by a knee-high heap.
        const h = stout.length === 2 ? Math.min(...stout.map((t) => s.height(...t))) : stout.length ? 0.6 : 0.4;
        const w = walls.at(x, z);
        const count = Math.max(1, Math.round((h - CAP) / 0.3));
        const ch = (h - CAP) / count;
        for (let i = 0; i < count; i++) stone(w, theme, CORNER - 0.03, ch - 0.02, CORNER - 0.03, pick(r, theme), x, i * ch + ch / 2, z);
        stone(w, theme, CORNER, CAP, CORNER, shade(theme.cap, 0.95 + r() * 0.09), x, h - CAP / 2 - 0.012, z, { lit: 1.1 });
      }
    }
  }
}

// A hole through the foot of a wall, ringed in warm brick so it can be spotted.
function crawlHole(b, glow, s, x, z, r) {
  const { theme } = s;
  const solid = (c) => wallLike(c) || c === '=' || c === ' ' || c === 't';
  // The way through runs between the two open sides.
  const alongX = !solid(s.at(x - 1, z)) && !solid(s.at(x + 1, z));
  const top = 1.02;
  b.push(x + 0.5, 0, z + 0.5, alongX ? Math.PI / 2 : 0);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 2; i++) stone(b, theme, 0.2, 0.27, 1, pick(r, theme), side * 0.4, 0.14 + i * 0.275, 0);
    b.block(0.025, 0.5, 0.96, '#2c1a0e', side * 0.292, 0.25, 0, { bevel: 0 });
  }
  b.block(0.98, 0.26, 0.9, shade(theme.mortar, 0.55), 0, 0.73, 0, { bevel: 0 });
  for (const face of [-0.43, 0.43]) {
    for (const side of [-1, 1]) stone(b, theme, 0.25, 0.3, 0.16, pick(r, theme), side * 0.37, 0.72, face);
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * (0.1 + i * 0.2);
      b.block(0.15, 0.22, 0.2, i % 2 ? '#c4683c' : '#d98a4e', Math.cos(a) * 0.38, 0.38 + Math.sin(a) * 0.33, face * 1.1, { rz: a - Math.PI / 2, bevel: 0.04, cell: CELL.stone });
    }
    for (const side of [-1, 1]) b.block(0.13, 0.34, 0.2, '#c4683c', side * 0.38, 0.17, face * 1.1, { bevel: 0.04, cell: CELL.stone });
  }
  stone(b, theme, 1.05, CAP, 1.05, shade(theme.cap, 1.02), 0, top - CAP / 2, 0);
  b.tile(-0.3, 0.004, -0.5, 0.6, 1, '#3a2314');
  // A green mark on the ground at both mouths, and on the cap.
  for (const face of [-1, 1]) {
    glow.push(x + 0.5, 0, z + 0.5, alongX ? Math.PI / 2 : 0);
    glow.torus(0.36, 0.04, '#46b567', 0, 0.025, face * 0.62, { rx: Math.PI / 2, rz: face > 0 ? 0 : Math.PI, arc: Math.PI });
    glow.pop();
  }
  glow.torus(0.24, 0.045, '#46b567', x + 0.5, top + 0.02, z + 0.5, { rx: Math.PI / 2 });
  b.pop();
}

// Decoration on the face of a tall wall. Local +z points out of the wall.
function wallFitting(b, glow, light, kind, theme, r, dark) {
  const arch = (w, y, color) => {
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (i / 6);
      b.block(0.15, 0.14, 0.12, shade(theme.cap, 0.9 + r() * 0.1), Math.cos(a) * w, y + Math.sin(a) * w, color, { rz: a - Math.PI / 2 });
    }
  };
  if (kind === 'window') {
    b.stand(0.5, 0.5, 0.04, '#5a3b22', 0, 0.92, 0.02, { bevel: 0 });
    b.cyl(0.25, 0.25, 0.04, '#5a3b22', 0, 1.42, 0.02, { rx: Math.PI / 2, sides: 14 });
    glow.push(0, 0, 0);
    glow.stand(0.36, 0.44, 0.02, dark ? '#4a5a8c' : '#ffdf9a', 0, 0.98, 0.05, { bevel: 0 });
    glow.cyl(0.18, 0.18, 0.02, dark ? '#586a9e' : '#ffe7b0', 0, 1.42, 0.05, { rx: Math.PI / 2, sides: 14 });
    glow.pop();
    for (const x of [-0.09, 0.09]) b.block(0.035, 0.62, 0.03, theme.wood, x, 1.26, 0.075);
    for (const y of [1.14, 1.36]) b.block(0.4, 0.035, 0.03, theme.wood, 0, y, 0.075);
    arch(0.28, 1.42, 0.06);
    b.block(0.66, 0.09, 0.2, theme.cap, 0, 0.9, 0.08);
  } else if (kind === 'shelf') {
    for (const y of [0.95, 1.38]) {
      b.block(0.86, 0.07, 0.24, theme.wood, 0, y, 0.12, { cell: CELL.wood });
      for (const x of [-0.34, 0.34]) b.block(0.07, 0.14, 0.18, shade(theme.wood, 0.7), x, y - 0.08, 0.09);
      for (let i = 0; i < 3; i++) {
        const s = 0.16 + r() * 0.12;
        b.lathe(POT, ['#c0714a', '#d59a66', '#8e6046', '#4f8a86'][Math.floor(r() * 4)], -0.28 + i * 0.28, y + 0.035, 0.13, { sx: s, sy: s * (0.9 + r() * 0.5), sz: s });
      }
    }
  } else if (kind === 'banner') {
    const color = ['#9a3d34', '#3d6286', '#5f7a3a', '#b0762c'][Math.floor(r() * 4)];
    b.cyl(0.03, 0.03, 0.8, theme.wood, 0, 1.66, 0.1, { rz: Math.PI / 2 });
    b.block(0.62, 0.82, 0.04, color, 0, 1.22, 0.08, { cell: CELL.cloth, bevel: 0.012 });
    for (const y of [0.92, 1.52]) b.block(0.63, 0.07, 0.05, '#e3bc66', 0, y, 0.085, { bevel: 0.01 });
    b.block(0.2, 0.2, 0.05, '#e3bc66', 0, 1.22, 0.085, { rz: Math.PI / 4, bevel: 0.01 });
  } else if (kind === 'lamp') {
    b.block(0.3, 0.07, 0.22, theme.cap, 0, 1.12, 0.1);
    b.ball(0.1, '#c0714a', 0, 1.2, 0.13, { sy: 0.6 });
    glow.ball(0.055, '#ffd35a', 0.06, 1.31, 0.13, { sy: 1.7 });
    light.tile(-0.9, 0.012, -0.1, 1.8, 1.7, '#ffb53a', { uv: SQUARE });
  } else if (kind === 'herbs') {
    b.cyl(0.025, 0.025, 0.82, theme.wood, 0, 1.58, 0.09, { rz: Math.PI / 2 });
    for (let i = 0; i < 4; i++) {
      const x = -0.3 + i * 0.2;
      b.cyl(0.008, 0.008, 0.12, '#6b5a34', x, 1.52, 0.09);
      b.cyl(0.02, 0.09, 0.26 + r() * 0.12, ['#7d8e3c', '#a8873a', '#8a5a6a'][i % 3], x, 1.34, 0.09, { sides: 6, cell: CELL.leaf });
    }
  } else if (kind === 'column') {
    // An engaged column standing proud of the wall.
    b.stand(0.44, 0.14, 0.3, shade(theme.wall, 0.9), 0, 0, 0.09);
    b.cyl(0.125, 0.15, 1.66, '#f8f0de', 0, 0.97, 0.09, { sides: 10, cell: CELL.stone });
    for (const y of [0.17, 1.78]) b.torus(0.15, 0.035, '#e2bc66', 0, y, 0.09, { rx: Math.PI / 2 });
    b.stand(0.4, 0.09, 0.34, '#fbf3df', 0, 1.81, 0.09);
    b.stand(0.5, 0.1, 0.4, '#f1e4c8', 0, 1.9, 0.09);
  } else if (kind === 'awning') {
    // A faded cloth stretched out on two sticks, high enough to show what is beneath.
    const colors = [['#a9503c', '#e0c796'], ['#4d7686', '#d8c9a0'], ['#8a8a46', '#c9a86c']][Math.floor(r() * 3)];
    const y = theme.lift * TALL - 0.3;
    for (let i = 0; i < 5; i++) {
      b.block(0.19, 0.035, 0.58, colors[i % 2], -0.38 + i * 0.19, y - r() * 0.03, 0.27, { rx: 0.42, cell: CELL.cloth, bevel: 0.008 });
      b.cyl(0.09, 0.01, 0.1 + r() * 0.06, colors[i % 2], -0.38 + i * 0.19, y - 0.18, 0.52, { sides: 4, sz: 0.25 });
    }
    for (const x of [-0.47, 0.47]) b.block(0.04, 0.04, 0.64, theme.wood, x, y - 0.03, 0.27, { rx: 0.42 });
  } else if (kind === 'rags') {
    b.cyl(0.012, 0.012, 0.94, '#6b5232', 0, 1.5, 0.12, { rz: Math.PI / 2 + 0.08 });
    for (let i = 0; i < 3; i++) {
      const hh = 0.28 + r() * 0.26;
      b.block(0.2, hh, 0.025, ['#b8664c', '#d8caa6', '#5c7f8c', '#8d8a52'][Math.floor(r() * 4)], -0.3 + i * 0.3, 1.47 - hh / 2 + (i - 1) * 0.025, 0.12, { cell: CELL.cloth, bevel: 0.008, rz: (r() - 0.5) * 0.14 });
    }
  } else {
    // A shallow pilaster.
    for (let i = 0; i < 4; i++) stone(b, theme, i % 2 ? 0.34 : 0.4, 0.46, 0.14, pick(r, theme), 0, 0.23 + i * 0.47, 0.05);
    stone(b, theme, 0.52, 0.14, 0.24, theme.cap, 0, 1.96, 0.06);
  }
}
const POT = [[0, 0], [0.5, 0], [0.9, 0.35], [0.95, 0.7], [0.65, 1.05], [0.4, 1.15], [0.6, 1.35], [0.45, 1.35], [0, 1.28]];
export const SQUARE = [[0, 0], [1, 0], [1, 1], [0, 1]];

// ---------------------------------------------------------------------------
// The footing below the floor on the two sides we can see, with arched openings.
// Local frame: the run goes along +x from 0 to length, and +z points outward.
function footing(b, s, length, topAt, r) {
  const { theme } = s;
  const arches = [];
  const R = 0.66;
  const spring = -0.92;
  const count = Math.floor((length - 1) / 5.5);
  for (let i = 0; i < count; i++) arches.push({ c: (length / count) * (i + 0.5), door: (i + (length % 3)) % 3 === 1 });
  const ch = FOOT / 4;
  for (let i = 0; i < 4; i++) {
    const y0 = -FOOT + i * ch;
    // Stretches of this course that are not taken up by an arch.
    let spans = [[0, length]];
    for (const a of arches) {
      const dy = Math.max(0, y0 + ch * 0.45 - spring);
      const reach = R + 0.2;
      if (dy >= reach) continue;
      const half = Math.sqrt(reach * reach - dy * dy);
      spans = spans.flatMap(([p, q]) => {
        if (q <= a.c - half || p >= a.c + half) return [[p, q]];
        return [[p, a.c - half], [a.c + half, q]].filter(([u, v]) => v - u > 0.08);
      });
    }
    for (const [p, q] of spans) {
      let u = p;
      while (u < q - 0.01) {
        let len = 0.7 + r() * 0.55;
        if (u === p && i % 2) len *= 0.6;
        let v = Math.min(q, u + len);
        if (q - v < 0.3) v = q;
        const tile = Math.min(length - 1, Math.floor((u + v) / 2));
        const lid = Math.min(0, topAt(tile));
        const h = Math.min(ch, lid - y0) - 0.025;
        if (h > 0.05) stone(b, theme, v - u - 0.028, h, 0.5, shade(pick(r, theme), 0.86 + i * 0.045), (u + v) / 2, y0 + h / 2 + 0.012, -0.2);
        u = v;
      }
    }
  }
  b.push();
  b.stand(length, FOOT - 0.18, 0.1, theme.mortar, length / 2, -FOOT, -0.5, { bevel: 0 });
  b.pop();
  for (const a of arches) {
    for (let i = 0; i < 9; i++) {
      const t = Math.PI * ((i + 0.5) / 9);
      stone(b, theme, 0.235, 0.25, 0.58, shade(theme.cap, i % 2 ? 0.94 : 1.03), a.c + Math.cos(t) * (R + 0.08), spring + Math.sin(t) * (R + 0.08), -0.17, { rz: t - Math.PI / 2 });
    }
    for (const side of [-1, 1]) {
      stone(b, theme, 0.24, 0.46, 0.58, shade(theme.cap, 0.95), a.c + side * (R + 0.08), -FOOT + 0.24, -0.17);
      stone(b, theme, 0.32, 0.12, 0.66, theme.cap, a.c + side * (R + 0.08), spring - 0.04, -0.17);
    }
    const inner = a.door ? theme.wood : '#4a3020';
    const depth = a.door ? -0.22 : -0.42;
    b.stand(R * 2 - 0.06, spring + FOOT, 0.04, a.door ? inner : shade(inner, 0.8), a.c, -FOOT, depth, { bevel: 0 });
    b.cyl(R - 0.03, R - 0.03, 0.035, inner, a.c, spring, depth, { rx: Math.PI / 2, sides: 18, cell: a.door ? CELL.wood : CELL.plain });
    if (a.door) {
      for (let k = -2; k <= 2; k++) {
        const ph = spring + FOOT + Math.sqrt(Math.max(0, R * R - (k * 0.25) ** 2)) - 0.08;
        b.stand(0.22, ph, 0.05, shade(theme.wood, 0.9 + r() * 0.18), a.c + k * 0.25, -FOOT, depth + 0.04, { cell: CELL.wood });
      }
      for (const y of [-1.25, -0.8]) b.block(R * 1.85, 0.07, 0.03, '#4a4240', a.c, y, depth + 0.09);
      b.torus(0.07, 0.018, '#d2a13e', a.c + 0.18, -1.02, depth + 0.1);
    }
  }
  // A ledge of dressed stone where the footing meets the floor.
  for (let i = 0; i < length; i++) {
    const lid = Math.min(0, topAt(i));
    stone(b, theme, 0.975, 0.11, 0.22, shade(theme.cap, 0.93 + r() * 0.1), i + 0.5, lid - 0.075, 0.01);
  }
}

// A soft shadow in the shape of the site, whatever that shape is.
function siteShadow(s) {
  const { W, H } = s;
  const pad = 3;
  const k = 6; // pixels to a tile
  const c = document.createElement('canvas');
  c.width = (W + pad * 2) * k;
  c.height = (H + pad * 2) * k;
  const g = c.getContext('2d');
  // A canvas shadow and not a blur filter, which iPhones lack.
  g.shadowColor = '#fff';
  g.shadowBlur = 16;
  g.fillStyle = '#fff';
  g.beginPath();
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) if (solidAt(s, x, z)) g.rect((x + pad - 0.25) * k, (z + pad - 0.25) * k, k * 1.5, k * 1.5);
  g.fill();
  const map = new THREE.CanvasTexture(c);
  const material = new THREE.MeshBasicMaterial({ map, color: s.dark ? '#0c0a18' : '#8a5f34', transparent: true, opacity: s.dark ? 0.55 : 0.38, depthWrite: false });
  material.userData.own = material.userData.ownMap = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W + pad * 2, H + pad * 2).rotateX(-Math.PI / 2), material);
  m.position.set(W / 2 + 1, -FOOT - 0.02, H / 2 + 0.65);
  m.renderOrder = -1;
  return m;
}

// Land and water as a small soft picture, from which the water knows how near the shore is.
function shoreMap(s) {
  const { W, H } = s;
  const data = new Uint8Array(W * H * 4);
  for (let z = 0; z < H; z++) {
    for (let x = 0; x < W; x++) {
      const v = s.at(x, z) !== '~' && solidAt(s, x, z) ? 255 : 0;
      data.set([v, v, v, 255], (z * W + x) * 4);
    }
  }
  const t = new THREE.DataTexture(data, W, H);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

// ---------------------------------------------------------------------------
// Builds walls, floors, water and footing into the scene. Returns things the rest needs.
export function buildMasonry(scene, s, map) {
  const { W, H, theme } = s;
  const { world, glow: glowMat, shade: shadeMat, light: lightMat } = materials();
  const walls = chunks({ cull: -0.02 });
  const floors = chunks({ ao: false, cull: -0.02 });
  const glow = chunks({ ao: false, cull: -0.02 });
  const shades = new Builder({ ao: false });
  const lights = new Builder({ ao: false });
  const waves = [];
  const taken = new Set();
  for (const l of map.lights || []) taken.add(`${l.x},${l.z}`);
  for (const f of [...map.furniture, ...map.hides]) {
    for (let i = 0; i < (f.w || 1); i++) for (let j = 0; j < (f.d || 1); j++) taken.add(`${f.x + i},${f.z + j}`);
  }

  for (let z = 0; z < H; z++) {
    for (let x = 0; x < W; x++) {
      const c = s.at(x, z);
      if (c === ' ') continue; // outside the site
      const r = rng(x * 928 + z * 3571 + 13);
      r(); r();
      const kind = s.ground(x, z);
      const b = floors.at(x, z);

      // Ground.
      if (kind === '~') {
        for (const [px, pz] of [[0, 1], [1, 1], [1, 0], [0, 1], [1, 0], [0, 0]]) {
          waves.push(x + px, -0.14, z + pz);
        }
      } else if (c !== '#') {
        const vary = 0.945 + r() * 0.1;
        if (kind === 'w') {
          b.tile(x, 0, z, 1, 1, shade(theme.plank, vary * ((x + z) % 3 === 0 ? 0.95 : 1)), { cell: r() < 0.5 ? CELL.plankA : CELL.plankB });
        } else if (kind === 'h') {
          b.tile(x, 0, z, 1, 1, shade(theme.mat, (x + z) % 2 ? 1.04 : 0.93), { cell: CELL.wicker });
        } else if (kind === ',') {
          // Turf is mostly painted with the soft cell, so it reads as grass and not as gravel.
          const cell = theme.grass ? (r() < 0.78 ? CELL.plain : CELL.earthA) : r() < 0.62 ? CELL.earthA : CELL.earthB;
          b.tile(x, 0, z, 1, 1, shade(theme.earth, 0.97 + r() * 0.06), { cell, turn: Math.floor(r() * 4) });
        } else {
          const checked = theme.checker && (x + z) % 2;
          b.tile(x, 0, z, 1, 1, shade(checked ? theme.checker : theme.flag, vary), { cell: theme.flags[Math.floor(r() * 4)], turn: Math.floor(r() * 4) });
        }
        if (c === '*') looseFloor(b, s, x, z, rng(x * 57 + z * 313 + 5));
        else if (kind === '.' && theme.trim && c !== 'G' && c !== 'P') floorTrim(b, s, x, z, wallLike);
        if (!taken.has(`${x},${z}`) && (isFloor(c) || c === '"' || c === 't')) scatter(b, s, x, z, kind, rng(x * 149 + z * 977 + 3));
        // A stone curb where the floor simply stops on the far sides.
        if (!wallLike(c)) {
          for (const [dx, dz] of [[0, -1], [-1, 0]]) {
            if (solidAt(s, x + dx, z + dz)) continue;
            walls.at(x, z).block(dx ? 0.2 : 0.98, 0.13, dz ? 0.2 : 0.98, shade(theme.cap, 0.88 + r() * 0.14), x + 0.5 + dx * 0.44, 0.02, z + 0.5 + dz * 0.44, { cell: CELL.stone });
          }
        }
        // Banks beside water.
        const bank = [[0, 1, [x, z + 1], [x + 1, z + 1]], [1, 0, [x + 1, z + 1], [x + 1, z]], [0, -1, [x + 1, z], [x, z]], [-1, 0, [x, z], [x, z + 1]]];
        for (const [dx, dz, p, q] of bank) {
          if (s.at(x + dx, z + dz) !== '~') continue;
          b.quad([p[0], -0.4, p[1]], [q[0], -0.4, q[1]], [q[0], 0, q[1]], [p[0], 0, p[1]], shade(theme.wall, 0.72), { cell: CELL.stone });
          walls.at(x, z).block(dx ? 0.16 : 0.97, 0.12, dz ? 0.16 : 0.97, shade(theme.cap, 0.9 + r() * 0.1), x + 0.5 + dx * 0.43, -0.035, z + 0.5 + dz * 0.43, { cell: CELL.stone });
        }
        // Soft shade in the corners where floor meets wall.
        const edges = [
          [0, -1, [x, z], [x + 1, z], [0, 1]], [0, 1, [x + 1, z + 1], [x, z + 1], [0, -1]],
          [-1, 0, [x, z + 1], [x, z], [1, 0]], [1, 0, [x + 1, z], [x + 1, z + 1], [-1, 0]],
        ];
        for (const [dx, dz, p, q, [ix, iz]] of edges) {
          const n = s.at(x + dx, z + dz);
          if (wallLike(c) || !wallLike(n)) continue;
          // Walls behind the floor cast a wider shade than walls in front of it.
          const reach = dx < 0 || dz < 0 ? 0.55 : 0.3;
          shades.quad([p[0], 0.008, p[1]], [q[0], 0.008, q[1]], [q[0] + ix * reach, 0.008, q[1] + iz * reach], [p[0] + ix * reach, 0.008, p[1] + iz * reach], '#4a2a10', { uv: SQUARE });
        }
      }

      if (c === '#') {
        // Dark ground under the stones, so no gap shows the parchment through.
        b.tile(x, -0.002, z, 1, 1, shade(theme.mortar, 0.8));
        wallTile(walls.at(x, z), s, x, z, r);
        if (s.isTall(x, z) && theme.fittings.length) {
          for (const [dx, dz, ry] of [[0, 1, 0], [1, 0, Math.PI / 2]]) {
            const n = s.at(x + dx, z + dz);
            if (n === null || wallLike(n) || n === '=' || n === '~' || n === ' ' || n === 't') continue;
            const along = dx ? z : x;
            const busy = taken.has(`${x + dx},${z + dz}`);
            const kinds = theme.fittings;
            let fitting = null;
            if (along % 5 === 0) fitting = theme.style === 'white' || theme.style === 'patch' ? null : kinds.includes('column') ? 'column' : 'pilaster';
            else if (along % 5 === 2 || along % 5 === 3) {
              if (r() < 0.62) fitting = kinds[Math.floor(r() * kinds.length)];
              if (theme.style === 'cave' && fitting !== 'lamp') fitting = null;
            }
            if (busy && fitting !== 'window' && fitting !== 'banner' && fitting !== 'awning') fitting = null;
            // In a dark place only the real lamps burn.
            if (s.dark && fitting === 'lamp') fitting = 'shelf';
            if (!fitting) continue;
            const w = walls.at(x, z);
            const g = glow.at(x, z);
            for (const q of [w, g, lights]) q.push(x + 0.5 + dx * 0.5, 0, z + 0.5 + dz * 0.5, ry);
            wallFitting(w, g, lights, fitting, theme, r, s.dark);
            for (const q of [w, g, lights]) q.pop();
          }
        }
      } else if (c === '=') {
        lowWall(walls.at(x, z), s, x, z, r);
        shades.tile(x - 0.05, 0.007, z - 0.05, 1.1, 1.1, '#5a3a1c', { uv: [[0.5, 0.55], [0.5, 0.55], [0.5, 0.55], [0.5, 0.55]] });
      } else if (c === 'o') {
        crawlHole(walls.at(x, z), glow.at(x, z), s, x, z, r);
      }

      // The hideout: a woven mat with a bright green and gold border.
      if (c === 'h') {
        const g = glow.at(x, z);
        for (const [dx, dz] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
          if (s.at(x + dx, z + dz) === 'h') continue;
          const len = (o) => (dx ? [o, 1] : [1, o]);
          const strip = (width, inset, color, y) => {
            const [sx, sz] = len(width);
            const cx = x + 0.5 + dx * (0.5 - inset - width / 2);
            const cz = z + 0.5 + dz * (0.5 - inset - width / 2);
            g.tile(cx - sx / 2, y, cz - sz / 2, sx, sz, color);
          };
          strip(0.11, 0, '#f2c43c', 0.014);
          strip(0.06, 0.15, '#2f8a4c', 0.012);
        }
      }
    }
  }

  cornerPiers(walls, s, taken);

  // Footing wherever the site ends toward the camera: the south and east edges of what is built.
  const low = (x, z) => (s.at(x, z) === '~' ? -0.14 : 0);
  const southEdge = (x, z) => solidAt(s, x, z) && !solidAt(s, x, z + 1);
  const eastEdge = (x, z) => solidAt(s, x, z) && !solidAt(s, x + 1, z);
  for (let z = 0; z < H; z++) {
    for (let x = 0; x < W; x++) {
      if (!southEdge(x, z)) continue;
      let end = x + 1;
      while (end < W && southEdge(end, z)) end++;
      const south = walls.at(x, z);
      const from = x;
      south.push(x, 0, z + 1);
      footing(south, s, end - x, (i) => low(from + i, z), rng(W * 77 + 5 + z * 131 + x));
      south.pop();
      x = end - 1;
    }
  }
  for (let x = 0; x < W; x++) {
    for (let z = 0; z < H; z++) {
      if (!eastEdge(x, z)) continue;
      let end = z + 1;
      while (end < H && eastEdge(x, end)) end++;
      const east = walls.at(x, z);
      const last = end - 1;
      east.push(x + 1, 0, end, Math.PI / 2);
      footing(east, s, end - z, (i) => low(x, last - i), rng(H * 53 + 9 + x * 197 + z));
      east.pop();
      z = end - 1;
    }
  }

  walls.addTo(scene, world);
  floors.addTo(scene, world, { cast: false });
  glow.addTo(scene, glowMat, { cast: false, receive: false });
  if (!shades.empty) scene.add(shades.mesh(shadeMat, { cast: false, receive: false }));

  // Shadow of the whole site on the parchment.
  scene.add(siteShadow(s));

  if (waves.length) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(waves, 3));
    g.computeVertexNormals();
    const surface = new THREE.Mesh(g, water(shoreMap(s), W, H));
    surface.receiveShadow = true;
    scene.add(surface);
  }

  return { lights, lightMat, water: waves.length > 0 };
}

// ---------------------------------------------------------------------------
// A locked door: stone jambs, a shallow arch and iron-banded leaves, shut or standing open.
export function buildDoor(s, door) {
  const { theme } = s;
  const { x, z, w, d } = door;
  const alongX = w > d || (w === d && wallLike(s.at(x - 1, z)) && wallLike(s.at(x + w, z)));
  const length = alongX ? w : d;
  const inner = length / 2 - 0.2;
  const spring = 1.12;
  const rise = Math.min(0.5, 0.26 + inner * 0.2);
  const r = rng(x * 31 + z * 57 + 3);
  const frame = new Builder();
  const shut = new Builder();
  const ajar = new Builder();
  const locate = (b) => b.push(x + w / 2, 0, z + d / 2, alongX ? 0 : Math.PI / 2);
  [frame, shut, ajar].forEach(locate);

  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      stone(frame, theme, i % 2 ? 0.24 : 0.28, 0.36, 0.64, pick(r, theme), side * (length / 2 - 0.11), 0.19 + i * 0.375, 0);
    }
    stone(frame, theme, 0.34, 0.12, 0.74, theme.cap, side * (length / 2 - 0.11), spring + 0.04, 0);
  }
  const n = Math.max(5, Math.round(length * 4.5) | 1);
  for (let i = 0; i < n; i++) {
    const a = Math.PI * ((i + 0.5) / n);
    const rx = length / 2 - 0.09;
    const ry = rise + 0.1;
    const slope = Math.atan2(ry * Math.cos(a), -rx * Math.sin(a));
    const seg = (Math.PI * Math.hypot(rx * Math.sin(a), ry * Math.cos(a))) / n;
    stone(frame, theme, Math.max(0.14, seg - 0.02), 0.22, 0.56, shade(theme.cap, i % 2 ? 0.93 : 1.04),
      Math.cos(a) * rx, spring + 0.05 + Math.sin(a) * ry, 0, { rz: slope - Math.PI });
  }

  // Planks from u0 to u1 (measured across the doorway), drawn so that local 0 is the leaf's middle.
  const leaf = (b, u0, u1, lock) => {
    const count = Math.max(2, Math.round((u1 - u0) / 0.19));
    const pw = (u1 - u0) / count;
    const mid = (u0 + u1) / 2;
    for (let i = 0; i < count; i++) {
      const u = u0 + pw * (i + 0.5);
      const h = spring + rise * Math.sqrt(Math.max(0.05, 1 - (u / (inner + 0.04)) ** 2)) - 0.03;
      b.stand(pw - 0.012, h, 0.13, shade(theme.wood, 0.88 + r() * 0.24), u - mid, 0.02, 0, { cell: CELL.wood, bevel: 0.025 });
    }
    for (const y of [0.3, 0.92]) {
      b.block(u1 - u0 - 0.03, 0.085, 0.165, '#55494a', 0, y, 0, { bevel: 0.015 });
      for (let u = u0 + 0.1; u < u1 - 0.05; u += 0.2) {
        for (const f of [-0.092, 0.092]) b.ball(0.025, '#b8a58a', u - mid, y, f, { sides: 6 });
      }
    }
    const handle = mid < 0 ? (u1 - u0) / 2 - 0.13 : -(u1 - u0) / 2 + 0.13;
    for (const f of [-0.1, 0.1]) {
      b.torus(0.075, 0.019, '#e0ad3e', handle, 0.62, f);
      if (lock) {
        b.block(0.17, 0.17, 0.06, '#e8b73c', handle, 0.47, f, { bevel: 0.03 });
        b.block(0.035, 0.07, 0.07, '#4a2e12', handle, 0.46, f, { bevel: 0.008 });
      }
    }
  };
  const leaves = length >= 2 ? [[-inner, 0, true], [0, inner, false]] : [[-inner, inner, true]];
  for (const [u0, u1, lock] of leaves) {
    shut.push((u0 + u1) / 2);
    leaf(shut, u0, u1, lock);
    shut.pop();
    const side = leaves.length > 1 && u0 >= 0 ? 1 : -1;
    // Swung back against the jamb.
    ajar.push(side * (inner - 0.04), 0, 0, Math.PI / 2);
    leaf(ajar, u0, u1, false);
    ajar.pop();
  }
  const { world } = materials();
  const group = new THREE.Group();
  const closedMesh = shut.mesh(world);
  const openMesh = ajar.mesh(world);
  openMesh.visible = false;
  group.add(frame.mesh(world), closedMesh, openMesh);
  return {
    group,
    setOpen(open) { closedMesh.visible = !open; openMesh.visible = open; },
  };
}
