// Who stands where in the cast, and the things that get carried. Everyone faces +x.
// People are built in people.js and animals in animals.js, from the shapes in rig.js.
import * as THREE from 'three';
import { CELL, materials } from './mat.js?v=3951a31';
import { Builder } from './geo.js?v=3951a31';
import { jar, amphora, bowl, sack, basket, loaf } from './furniture.js?v=3951a31';
import { rod } from './rig.js?v=3951a31';
import { folkModel } from './people.js?v=3951a31';
import { dogModel, lamb, hen, fish } from './animals.js?v=3951a31';

export { kidModel } from './people.js?v=3951a31';

export const npcModel = (def) => (def.kind === 'dog' ? dogModel(def) : folkModel(def));

// ---------------------------------------------------------------------------
const ITEMS = {
  waterjar(b) {
    jar(b, 0, 0, 0, 0.78, '#c8714a');
    b.cyl(0.13, 0.13, 0.02, '#58c4dc', 0, 0.73, 0);
    for (const s of [-1, 1]) b.torus(0.09, 0.028, '#c8714a', s * 0.27, 0.55, 0, { rz: s > 0 ? -Math.PI / 2 : Math.PI / 2, arc: Math.PI });
  },
  spindle(b) {
    b.cyl(0.024, 0.024, 0.62, '#c8924a', 0, 0.12, 0, { rz: 1.38 });
    b.ball(0.13, '#f6efe2', 0.07, 0.14, 0, { sx: 1.3, cell: CELL.cloth });
    b.torus(0.1, 0.014, '#c8445a', 0.07, 0.14, 0, { ry: Math.PI / 2 });
    b.cyl(0.14, 0.14, 0.045, '#8a5a30', -0.17, 0.08, 0, { rz: 1.38 });
  },
  ashes(b) {
    basket(b, 0, 0, 0, 0.82, '#a47c42');
    b.ball(0.26, '#8d857c', 0, 0.3, 0, { sy: 0.5, cell: CELL.rock });
    for (let i = 0; i < 5; i++) b.lump(0.07, i % 2 ? '#c2bab0' : '#57504a', Math.cos(i * 1.3) * 0.13, 0.4, Math.sin(i * 1.3) * 0.13, { detail: 0 });
  },
  wood(b) {
    for (const [y, z] of [[0.09, -0.13], [0.09, 0.03], [0.09, 0.18], [0.22, -0.05], [0.22, 0.11], [0.34, 0.03]]) {
      b.cyl(0.08, 0.08, 0.68, '#8a5a30', 0, y, z, { rz: Math.PI / 2, cell: CELL.wood, sides: 8 });
      for (const s of [-1, 1]) b.cyl(0.062, 0.062, 0.02, '#e5b878', s * 0.345, y, z, { rz: Math.PI / 2, sides: 8 });
    }
    for (const x of [-0.18, 0.18]) b.torus(0.23, 0.022, '#d8b050', x, 0.19, 0.025, { ry: Math.PI / 2 });
  },
  bread(b) {
    b.cyl(0.33, 0.28, 0.06, '#9a6a34', 0, 0.03, 0, { cell: CELL.wicker });
    loaf(b, -0.1, 0.06, -0.06, 1.55);
    loaf(b, 0.11, 0.06, 0.07, 1.55);
    loaf(b, 0, 0.16, 0, 1.5);
  },
  grain(b) {
    sack(b, 0, 0, 0, 1.2, '#d0b070');
    for (let i = 0; i < 14; i++) b.ball(0.025, '#f2cc58', Math.cos(i * 2.2) * (0.3 + (i % 3) * 0.06), 0.025, Math.sin(i * 2.2) * (0.3 + (i % 3) * 0.06), { sides: 5 });
  },
  fodder(b) {
    b.lump(0.27, '#9cc040', 0, 0.2, 0, { sx: 1.25, sy: 0.8, cell: CELL.leaf });
    for (let i = 0; i < 16; i++) b.cyl(0.012, 0.012, 0.55, i % 2 ? '#b8d458' : '#7ea032', (i % 3) * 0.03, 0.15 + (i % 5) * 0.05, -0.18 + (i % 7) * 0.06, { rz: Math.PI / 2 + (i % 4) * 0.1 - 0.15, ry: (i % 5) * 0.12 - 0.24, order: 'YZX', sides: 4 });
    b.torus(0.24, 0.025, '#8a5a30', 0, 0.2, 0, { ry: Math.PI / 2 });
  },
  oil(b) {
    b.lathe([[0, 0], [0.16, 0], [0.27, 0.12], [0.25, 0.28], [0.08, 0.4], [0.07, 0.52], [0.11, 0.57], [0, 0.55]], '#c79a3a', 0, 0, 0);
    b.torus(0.1, 0.025, '#a87c28', 0.1, 0.44, 0, { rz: -Math.PI / 2, arc: Math.PI });
    b.cyl(0.055, 0.055, 0.08, '#6a4020', 0, 0.58, 0);
  },
  cloth(b) {
    ['#b04a64', '#46729c', '#d8a83e', '#e8dcc0'].forEach((c, i) => b.stand(0.56 - i * 0.04, 0.095, 0.42 - i * 0.02, c, 0, i * 0.095, 0, { cell: CELL.cloth, bevel: 0.04, ry: (i % 2) * 0.12 - 0.05 }));
  },
  fish(b) {
    b.cyl(0.36, 0.3, 0.07, '#b08440', 0, 0.035, 0, { cell: CELL.wicker });
    b.torus(0.34, 0.025, '#8a6430', 0, 0.075, 0, { rx: Math.PI / 2, sides: 18 });
    fish(b, 0.01, 0.12, -0.12, 0.25, 1.25);
    fish(b, -0.01, 0.12, 0.12, 2.85, 1.2);
    fish(b, 0.02, 0.19, 0.01, 0.05, 1.28);
  },
  scroll(b) {
    for (const [y, z] of [[0.09, -0.09], [0.09, 0.09], [0.23, 0]]) {
      b.cyl(0.08, 0.08, 0.52, '#f4e6c0', 0, y, z, { rz: Math.PI / 2 });
      b.cyl(0.088, 0.088, 0.07, '#b03a30', 0, y, z, { rz: Math.PI / 2 });
      for (const s of [-1, 1]) {
        b.cyl(0.024, 0.024, 0.09, '#7a4a24', s * 0.29, y, z, { rz: Math.PI / 2 });
        b.ball(0.036, '#e0ac40', s * 0.34, y, z, { sides: 6 });
      }
    }
  },
  amphora(b) {
    amphora(b, 0, 0, 0, 0.82, '#c4704a');
  },
  coins(b) {
    b.ball(0.2, '#9a5c30', -0.05, 0.17, 0, { sy: 0.9, cell: CELL.cloth });
    b.cyl(0.1, 0.07, 0.12, '#9a5c30', -0.05, 0.37, 0, { cell: CELL.cloth });
    b.torus(0.08, 0.022, '#e8c080', -0.05, 0.34, 0, { rx: Math.PI / 2 });
    for (const [x, z, n] of [[0.2, 0.08, 4], [0.22, -0.13, 2], [0.07, 0.24, 1]]) {
      for (let i = 0; i < n; i++) b.cyl(0.085, 0.085, 0.032, i % 2 ? '#ffd24a' : '#e8ae2c', x + (i % 2) * 0.012, 0.018 + i * 0.034, z, { sides: 12 });
    }
  },
  figs(b) {
    bowl(b, 0, 0, 0, 0.78, '#d09460');
    for (let i = 0; i < 7; i++) {
      const x = i ? Math.cos(i * 1.05) * 0.17 : 0;
      const z = i ? Math.sin(i * 1.05) * 0.17 : 0;
      const y = i ? 0.2 : 0.3;
      b.ball(0.095, i % 3 ? '#7d2c58' : '#9a4468', x, y, z, { sides: 8 });
      b.cyl(0.008, 0.02, 0.06, '#66802c', x, y + 0.11, z, { sides: 5 });
    }
  },
  herbs(b) {
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4;
      const rad = 0.05 + (i % 3) * 0.07;
      b.cyl(0.012, 0.012, 0.44, '#6c8a34', Math.cos(a) * rad * 0.5, 0.23, Math.sin(a) * rad * 0.5, { rz: -Math.cos(a) * rad * 1.6, rx: Math.sin(a) * rad * 1.6, sides: 4 });
      b.lump(0.085, ['#86aa42', '#6e9038', '#a87ac0'][i % 3 === 2 && i % 2 ? 2 : i % 2], Math.cos(a) * rad * 1.5, 0.44 + (i % 4) * 0.03, Math.sin(a) * rad * 1.5, { cell: CELL.leaf });
    }
    b.cyl(0.08, 0.08, 0.1, '#c8a060', 0, 0.16, 0, { cell: CELL.wicker });
  },
  lamp(b) {
    b.lathe([[0, 0], [0.16, 0], [0.12, 0.05], [0.27, 0.14], [0.3, 0.23], [0.2, 0.31], [0.07, 0.33], [0, 0.32]], '#d59a3c', 0, 0, 0, { sides: 14 });
    b.torus(0.12, 0.03, '#b87c28', -0.31, 0.22, 0, {});
    b.cyl(0.05, 0.085, 0.24, '#d59a3c', 0.32, 0.23, 0, { rz: -1.2 });
    b.torus(0.075, 0.018, '#f4cc6a', 0, 0.335, 0, { rx: Math.PI / 2 });
    b.ball(0.04, '#f4cc6a', 0, 0.37, 0, { sides: 7 });
  },
  lamb,
  hen,
  rope(b) {
    for (let i = 0; i < 4; i++) b.torus(0.25 - i * 0.012, 0.055, i % 2 ? '#c9a468' : '#b89058', (i % 2) * 0.02, 0.06 + i * 0.075, 0, { rx: Math.PI / 2, cell: CELL.cloth, sides: 20 });
    rod(b, [0.22, 0.28, 0.06], [0.38, 0.05, 0.2], 0.05, 0.045, '#b89058');
  },
};

export function itemModel(kind) {
  const b = new Builder({ ao: false });
  b.push(0, 0, 0, 0, 1.08);
  (ITEMS[kind] || ITEMS.grain)(b);
  b.pop();
  const g = new THREE.Group();
  g.add(b.mesh(materials().world));
  if (kind === 'lamp') {
    const fire = new Builder({ ao: false });
    fire.ball(0.055, '#ff9a24', 0.5, 0.36, 0, { sy: 1.7, sides: 7 });
    fire.ball(0.03, '#fff4b0', 0.5, 0.35, 0.03, { sy: 1.6, sides: 6 });
    g.add(fire.mesh(materials().glow, { cast: false, receive: false }));
  }
  return g;
}
