// What lies on the floor: loose, noisy patches, the framing of fine floors, and small clutter.
import { CELL } from './mat.js?v=e2cfeb4';
import { shade } from './geo.js?v=e2cfeb4';

const pickFrom = (r, list) => list[Math.floor(r() * list.length)];

// A '*' tile. Boards indoors on wooden floors, else broken pots or gravel as the theme has it.
// Each is darker underneath and strewn with bright edges, so it never passes for ordinary floor.
export function looseFloor(b, s, x, z, r) {
  const { theme } = s;
  const wooden = s.ground(x, z) === 'w';
  if (wooden) {
    b.tile(x, 0.004, z, 1, 1, '#2e180a');
    const alongX = (x + z) % 2 === 0;
    for (let i = 0; i < 4; i++) {
      const u = 0.125 + i * 0.25;
      const len = 0.72 + r() * 0.24;
      const off = 0.5 + (r() - 0.5) * (0.96 - len);
      const tilt = (r() - 0.5) * 0.18;
      const turn = (r() - 0.5) * 0.22;
      const color = shade(i % 2 ? '#d9a566' : '#8a5a32', 0.9 + r() * 0.22);
      const cx = x + (alongX ? off : u);
      const cz = z + (alongX ? u : off);
      b.block(alongX ? len : 0.19, 0.055, alongX ? 0.19 : len, color, cx, 0.045 + r() * 0.025, cz,
        { cell: CELL.wood, bevel: 0.014, ry: turn, rx: alongX ? 0 : tilt, rz: alongX ? tilt : 0 });
      // A nail head standing proud at one end.
      b.block(0.045, 0.045, 0.045, '#e8e0cc', cx + (alongX ? len * 0.38 : 0), 0.1, cz + (alongX ? 0 : len * 0.38), { bevel: 0.01 });
    }
    return;
  }
  if (theme.loose === 'shards') {
    b.tile(x + 0.04, 0.005, z + 0.04, 0.92, 0.92, '#8a6a52', { cell: CELL.earthB });
    for (let i = 0; i < 15; i++) {
      const cx = x + 0.17 + r() * 0.66;
      const cz = z + 0.17 + r() * 0.66;
      const a = r() * 6.3;
      const size = 0.09 + r() * 0.11;
      const color = shade(pickFrom(r, ['#d96a3c', '#e8905a', '#b8482c', '#f0c090', '#4f8a86']), 0.9 + r() * 0.2);
      const point = (k, d, y) => [cx + Math.cos(a + k) * d, y, cz + Math.sin(a + k) * d];
      const y = 0.025 + r() * 0.04;
      // A curved sherd: a lopsided four-cornered flake with one edge lifted.
      b.quad(point(0, size, y + 0.04), point(-1.7, size * 0.8, 0.012), point(-3.1, size, 0.012), point(-4.4, size * 0.7, y), color);
    }
    b.torus(0.11, 0.028, '#c4603a', x + 0.3 + r() * 0.4, 0.05, z + 0.3 + r() * 0.4, { rx: Math.PI / 2, arc: 3.6, sides: 8 });
    return;
  }
  b.tile(x + 0.03, 0.005, z + 0.03, 0.94, 0.94, theme.grass ? '#7d6a4c' : '#8a765c', { cell: CELL.earthB, turn: Math.floor(r() * 4) });
  for (let i = 0; i < 17; i++) {
    const size = 0.05 + r() * 0.06;
    b.lump(size, shade(pickFrom(r, ['#e8e0cc', '#b9ae98', '#8f8678', '#d8c8a4']), 0.9 + r() * 0.2), x + 0.1 + r() * 0.8, size * 0.45, z + 0.1 + r() * 0.8,
      { detail: 0, sy: 0.65, ry: r() * 3, rx: r() });
  }
}

// Mosaic or inlaid borders where a fine floor meets a wall.
export function floorTrim(b, s, x, z, wallLike) {
  const gold = s.theme.trim === 'gold';
  for (const [dx, dz] of [[0, -1], [-1, 0], [0, 1], [1, 0]]) {
    if (!wallLike(s.at(x + dx, z + dz))) continue;
    const strip = (inset, width, color, y) => {
      const w = dx ? width : 1;
      const d = dz ? width : 1;
      const cx = x + 0.5 + dx * (0.5 - inset - width / 2);
      const cz = z + 0.5 + dz * (0.5 - inset - width / 2);
      b.tile(cx - w / 2, y, cz - d / 2, w, d, color);
    };
    if (gold) {
      strip(0.1, 0.26, '#8c3a34', 0.003);
      strip(0.4, 0.06, '#dcae48', 0.004);
    } else {
      strip(0.08, 0.14, '#33282a', 0.003);
      strip(0.27, 0.09, '#a8402e', 0.004);
      for (let i = 0; i < 4; i++) {
        const u = -0.375 + i * 0.25;
        const cx = x + 0.5 + dx * 0.35 + dz * u;
        const cz = z + 0.5 + dz * 0.35 + dx * u;
        b.tile(cx - 0.05, 0.005, cz - 0.05, 0.1, 0.1, '#f6efdc');
      }
    }
  }
}

// A blade of grass: one thin upright sliver facing the camera.
function blade(b, x, z, h, lean, color) {
  b.quad([x - 0.03, 0, z + 0.03], [x + 0.03, 0, z - 0.03], [x + lean + 0.004, h, z - lean * 0.5], [x + lean - 0.004, h, z - lean * 0.5 + 0.008], color);
}

// Small flat things that dress a floor without getting in anyone's way.
export function scatter(b, s, x, z, kind, r) {
  const { theme } = s;
  const spot = () => [x + 0.15 + r() * 0.7, z + 0.15 + r() * 0.7];
  if (theme.grass && kind === ',') {
    const tufts = r() < 0.55 ? 1 + Math.floor(r() * 2) : 0;
    for (let t = 0; t < tufts; t++) {
      const [px, pz] = spot();
      const color = shade(pickFrom(r, ['#6f8c30', '#a4bc4c', '#85a03a']), 0.9 + r() * 0.2);
      for (let i = 0; i < 4; i++) blade(b, px + (r() - 0.5) * 0.14, pz + (r() - 0.5) * 0.14, 0.09 + r() * 0.11, (r() - 0.5) * 0.14, color);
    }
    if (r() < 0.09) {
      const color = pickFrom(r, ['#fff4d8', '#e86a58', '#f0c23c', '#b884d0']);
      for (let i = 0; i < 5; i++) {
        const [px, pz] = spot();
        b.lump(0.035, color, px, 0.05, pz, { detail: 0, sy: 0.7 });
      }
    }
  }
  const sort = theme.clutter;
  // Windfalls and field stones belong out of doors.
  if (!sort || (kind !== ',' && (sort === 'orchard' || sort === 'meadow'))) return;
  if (sort === 'orchard' && r() < 0.1) {
    // Windfalls.
    const color = pickFrom(r, ['#e8902c', '#b8333c', '#d8c23c']);
    for (let i = 0; i < 3; i++) {
      const [px, pz] = spot();
      b.lump(0.05, color, px, 0.04, pz, { detail: 0 });
    }
  } else if (sort === 'straw' && r() < 0.14) {
    const [px, pz] = spot();
    for (let i = 0; i < 9; i++) b.block(0.22, 0.012, 0.025, shade('#e8c460', 0.85 + r() * 0.3), px + (r() - 0.5) * 0.3, 0.012 + i * 0.001, pz + (r() - 0.5) * 0.3, { bevel: 0, ry: r() * 3 });
  } else if (sort === 'junk' && r() < 0.16) {
    const [px, pz] = spot();
    const k = Math.floor(r() * 3);
    if (k === 0) b.tile(px - 0.14, 0.012, pz - 0.1, 0.28, 0.2, pickFrom(r, ['#a85a44', '#5c7a84', '#c8b684']), { cell: CELL.cloth });
    else if (k === 1) b.block(0.4, 0.035, 0.08, '#7a5c3c', px, 0.025, pz, { bevel: 0.008, ry: r() * 3, cell: CELL.wood });
    else for (let i = 0; i < 4; i++) b.lump(0.05, '#b86844', px + (r() - 0.5) * 0.3, 0.02, pz + (r() - 0.5) * 0.3, { detail: 0, sy: 0.4 });
  } else if (sort === 'meadow' && r() < 0.06) {
    const [px, pz] = spot();
    b.lump(0.1, shade('#a8a690', 0.9 + r() * 0.2), px, 0.03, pz, { detail: 0, sy: 0.5, cell: CELL.rock });
  }
}
