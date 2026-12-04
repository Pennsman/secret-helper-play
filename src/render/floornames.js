// Room names, lettered flat on the floor of the room they name.
import * as THREE from 'three';

const TALL = 0.95; // height of the lettering in tiles
const OPEN = '.,wh*';

function lettering(text, dark) {
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  const font = '700 64px Georgia, serif';
  g.font = font;
  c.width = Math.ceil(g.measureText(text).width) + 24;
  c.height = 84;
  g.font = font;
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = 10;
  g.strokeStyle = dark ? 'rgba(20,16,40,.75)' : 'rgba(255,240,205,.8)';
  g.strokeText(text, 12, 45);
  g.fillStyle = dark ? '#d8ccaa' : '#4a2a10';
  g.fillText(text, 12, 45);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// The clearest strip of floor near a room's named point. Lettering runs along one of the two
// floor axes, whichever fits better: along x it reads down to the right, along z up to the right.
function place(room, ratio, cost, walled, taken) {
  let best = null;
  for (const size of [1, 0.85, 0.7]) {
    const long = TALL * size * ratio;
    const tall = TALL * size;
    for (const along of ['x', 'z']) {
      for (let dx = -4.5; dx <= 4.5; dx += 0.5) {
        for (let dz = -4.5; dz <= 4.5; dz += 0.5) {
          const x = room.x + dx;
          const z = room.z + dz;
          const w = along === 'x' ? long : tall;
          const d = along === 'x' ? tall : long;
          let bad = 0;
          let tiles = 0;
          for (let tz = Math.floor(z - d / 2 + 0.12); tz <= Math.floor(z + d / 2 - 0.12); tz++) {
            for (let tx = Math.floor(x - w / 2 + 0.12); tx <= Math.floor(x + w / 2 - 0.12); tx++) {
              bad += cost(tx, tz);
              tiles++;
            }
          }
          // Never over another name, and never through a wall into somebody else's room.
          const clash = taken.some((o) => Math.abs(x - o.x) < (w + o.w) / 2 + 0.35 && Math.abs(z - o.z) < (d + o.d) / 2 + 0.35);
          const score = (bad / (tiles || 1)) * 14 + Math.hypot(dx, dz) * 0.55 + (1 - size) * 5 + (along === 'z' ? 0.15 : 0)
            + (clash ? 40 : 0) + (walled(room.x, room.z, x, z) ? 12 : 0);
          if (!best || score < best.score) best = { score, x, z, w, d, long, tall, along };
        }
      }
    }
  }
  taken.push(best);
  return best;
}

// `heights` holds the height of whatever stands on each tile, keyed "x,z".
export function floorNames(map, heights, dark) {
  const group = new THREE.Group();
  const tile = (x, z) => map.rows[z]?.[x] ?? ' ';
  // How much of what stands on a tile gets in the way of seeing the floor behind it.
  const bulk = (x, z) => {
    const c = tile(x, z);
    if (c === '#' || c === 't') return 1;
    if (c === '"') return 0.7;
    return (heights.get(`${x},${z}`) || 0) > 0.8 ? 0.7 : heights.has(`${x},${z}`) ? 0.25 : 0;
  };
  // How bad is a tile to letter on? Not floor at all, covered by something, or hidden from view.
  const cost = (x, z) => {
    const c = tile(x, z);
    if (!OPEN.includes(c)) return c === '#' || c === ' ' || c === 't' ? 2 : 1.2;
    if (heights.has(`${x},${z}`)) return 1.2;
    return bulk(x + 1, z + 1) * 0.7 + bulk(x + 2, z + 2) * 0.25 + (bulk(x + 1, z) + bulk(x, z + 1)) * 0.2;
  };
  const walled = (ax, az, bx, bz) => {
    const steps = Math.ceil(Math.hypot(bx - ax, bz - az) * 3);
    for (let i = 1; i <= steps; i++) {
      if (tile(Math.floor(ax + ((bx - ax) * i) / steps), Math.floor(az + ((bz - az) * i) / steps)) === '#') return true;
    }
    return false;
  };
  const taken = [];
  for (const room of map.rooms || []) {
    const texture = lettering(room.name, dark);
    const ratio = texture.image.width / texture.image.height;
    const spot = place(room, ratio, cost, walled, taken);
    const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, opacity: dark ? 0.7 : 0.78, toneMapped: false });
    material.userData.own = true;
    material.userData.ownMap = true;
    const geometry = new THREE.PlaneGeometry(spot.long, spot.tall).rotateX(-Math.PI / 2);
    if (spot.along === 'z') geometry.rotateY(Math.PI / 2);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(spot.x, 0.025, spot.z);
    mesh.renderOrder = 1;
    mesh.userData.floorName = true;
    group.add(mesh);
  }
  return group;
}
