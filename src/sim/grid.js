// Tile grid: movement, sight, hearing and path finding. Pure logic.
import { thingsOf } from './life.js?v=e2cfeb4';

// Locked doors: each connected group of 'L' tiles, as a rectangle.
function findDoors(rows) {
  const doors = [];
  const seen = new Set();
  rows.forEach((row, z) => [...row].forEach((c, x) => {
    if (c !== 'L' || seen.has(`${x},${z}`)) return;
    let w = 1;
    let d = 1;
    while (row[x + w] === 'L') w++;
    while (w === 1 && rows[z + d]?.[x] === 'L') d++;
    for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) seen.add(`${x + i},${z + j}`);
    doors.push({ x, z, w, d });
  }));
  return doors;
}

export function createGrid(map) {
  const W = map.rows[0].length;
  const H = map.rows.length;
  const tile = [];
  const solid = new Array(W * H).fill(null); // furniture block: 'low' | 'tall'
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) tile.push(map.rows[z][x]);
  for (const list of [map.furniture, map.hides]) {
    for (const f of list) {
      const block = f.block || (['curtain', 'jar', 'bush', 'hay'].includes(f.type) ? 'tall' : 'low');
      for (let dz = 0; dz < (f.d || 1); dz++) {
        for (let dx = 0; dx < (f.w || 1); dx++) solid[(f.z + dz) * W + f.x + dx] = block;
      }
    }
  }
  const lights = (map.lights || []).map((l) => ({ r: 4.5, fixed: false, ...l, on: l.on !== false, outFor: 0 }));
  for (const l of lights) solid[l.z * W + l.x] = 'low';
  const inside = (x, z) => x >= 0 && z >= 0 && x < W && z < H;
  const at = (x, z) => (inside(x, z) ? tile[z * W + x] : '#');

  const grid = {
    W,
    H,
    at,
    doors: findDoors(map.rows),
    dark: !!map.dark,
    lights,
    things: thingsOf(map), // what people can busy themselves with
    carried: [], // lamps carried by people: {x, z, r}, refreshed by the game
    gatesOpen: false,
    lifted: false, // the heavy gate 'D' is being held up
    // Is this spot bright enough to be seen from afar?
    lit(px, pz) {
      if (!grid.dark) return true;
      const reaches = (x, z, r) => Math.hypot(px - x, pz - z) <= r && grid.sees(x, z, px, pz, false);
      return lights.some((l) => l.on && reaches(l.x + 0.5, l.z + 0.5, l.r)) || grid.carried.some((c) => reaches(c.x, c.z, c.r));
    },
    unlock(x, z) { if (at(x, z) === 'L') tile[z * W + x] = '.'; },
    isHideout(px, pz) { return at(Math.floor(px), Math.floor(pz)) === 'h'; },

    // Can a mover stand on this tile? mover: 'person' or a kid id.
    passable(x, z, mover = 'person') {
      const t = at(x, z);
      if (t === '#' || t === 'L' || t === '~' || t === 't' || t === ' ') return false;
      // Only children push through thickets. Gates open for children while a plate is held.
      if (t === '"') return mover !== 'person';
      if (t === 'G') return mover !== 'person' && grid.gatesOpen;
      if (t === 'D') return mover !== 'person' && grid.lifted;
      if (t === 'o') return mover === 'neri';
      if (t === '=') return mover === 'dalia';
      return !solid[z * W + x];
    },

    // 0 clear, 1 low obstacle, 2 blocks all sight.
    opacity(x, z) {
      const t = at(x, z);
      if (t === '#' || t === 'L' || t === 'o' || t === '"' || t === 't' || t === ' ' || (t === 'G' && !grid.gatesOpen) || (t === 'D' && !grid.lifted)) return 2;
      if (t === '=') return 1;
      const s = solid[z * W + x];
      return s === 'tall' ? 2 : s === 'low' ? 1 : 0;
    },

    // Walk a ray tile by tile. Returns {low, tall}: distance to the first low and first tall blocker.
    cast(px, pz, dx, dz, max) {
      let x = Math.floor(px);
      let z = Math.floor(pz);
      const sx = Math.sign(dx);
      const sz = Math.sign(dz);
      const tdx = dx ? Math.abs(1 / dx) : Infinity;
      const tdz = dz ? Math.abs(1 / dz) : Infinity;
      let tx = dx ? (dx > 0 ? x + 1 - px : px - x) * tdx : Infinity;
      let tz = dz ? (dz > 0 ? z + 1 - pz : pz - z) * tdz : Infinity;
      let low = max;
      for (;;) {
        let t;
        if (tx < tz) { t = tx; tx += tdx; x += sx; } else { t = tz; tz += tdz; z += sz; }
        if (t >= max) return { low, tall: max };
        const o = grid.opacity(x, z);
        if (o && t < low) low = t;
        if (o === 2) return { low, tall: t };
      }
    },

    // Is there a clear line from a to b? A sneaking target is also covered by low obstacles.
    sees(ax, az, bx, bz, targetLow) {
      const len = Math.hypot(bx - ax, bz - az);
      if (len < 1e-4) return true;
      const hit = grid.cast(ax, az, (bx - ax) / len, (bz - az) / len, len);
      return (targetLow ? hit.low : hit.tall) >= len - 1e-4;
    },

    // Can a hand reach from a to b, or is there a wall or shut gate in the way?
    canTouch(ax, az, bx, bz) {
      const steps = Math.ceil(Math.hypot(bx - ax, bz - az) * 6);
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const c = at(Math.floor(ax + (bx - ax) * t), Math.floor(az + (bz - az) * t));
        if (c === '#' || c === 'L' || c === ' ' || (c === 'G' && !grid.gatesOpen) || (c === 'D' && !grid.lifted)) return false;
      }
      return true;
    },

    // Number of solid walls between two points, used to muffle noise.
    wallsBetween(ax, az, bx, bz) {
      const len = Math.hypot(bx - ax, bz - az);
      const steps = Math.ceil(len * 4);
      let count = 0;
      let inWall = false;
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const c = at(Math.floor(ax + (bx - ax) * t), Math.floor(az + (bz - az) * t));
        const wall = c === '#' || c === 'L' || c === 'o' || c === ' ';
        if (wall && !inWall) count++;
        inWall = wall;
      }
      return count;
    },

    // Does a circle at (px, pz) overlap any blocked tile?
    blocked(px, pz, r, mover) {
      for (let z = Math.floor(pz - r); z <= Math.floor(pz + r); z++) {
        for (let x = Math.floor(px - r); x <= Math.floor(px + r); x++) {
          if (grid.passable(x, z, mover)) continue;
          const nx = Math.max(x, Math.min(px, x + 1));
          const nz = Math.max(z, Math.min(pz, z + 1));
          if ((px - nx) ** 2 + (pz - nz) ** 2 < r * r - 1e-9) return true;
        }
      }
      return false;
    },

    // Slide a circle, one axis at a time, nudging round corners so doorways feel easy.
    move(body, dx, dz, r, mover) {
      const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.15));
      for (let i = 0; i < steps; i++) {
        for (const [mx, mz] of [[dx / steps, 0], [0, dz / steps]]) {
          if (!mx && !mz) continue;
          if (!grid.blocked(body.x + mx, body.z + mz, r, mover)) { body.x += mx; body.z += mz; continue; }
          const amount = Math.abs(mx || mz);
          for (const side of [1, -1]) {
            const ox = mz ? side * 0.3 : 0;
            const oz = mx ? side * 0.3 : 0;
            const nx = mz ? side * amount * 0.7 : 0;
            const nz = mx ? side * amount * 0.7 : 0;
            if (!grid.blocked(body.x + ox + mx, body.z + oz + mz, r, mover)
              && !grid.blocked(body.x + nx, body.z + nz, r, mover)) {
              body.x += nx; body.z += nz;
              break;
            }
          }
        }
      }
    },

    // The closest tile a person can stand on.
    nearestOpen(px, pz, mover = 'person') {
      const cx = Math.floor(px);
      const cz = Math.floor(pz);
      let best = null;
      for (let r = 0; r < 6 && !best; r++) {
        let bd = Infinity;
        for (let z = cz - r; z <= cz + r; z++) {
          for (let x = cx - r; x <= cx + r; x++) {
            if (!grid.passable(x, z, mover)) continue;
            const d = (x + 0.5 - px) ** 2 + (z + 0.5 - pz) ** 2;
            if (d < bd) { bd = d; best = { x: x + 0.5, z: z + 0.5 }; }
          }
        }
      }
      return best;
    },

    // A* over tile centres (8 directions, no corner cutting). Returns points, or null.
    path(ax, az, bx, bz, mover = 'person') {
      const goal = grid.nearestOpen(bx, bz, mover);
      const from = grid.nearestOpen(ax, az, mover);
      if (!goal || !from) return null;
      const start = Math.floor(from.z) * W + Math.floor(from.x);
      const end = Math.floor(goal.z) * W + Math.floor(goal.x);
      const cost = new Map([[start, 0]]);
      const prev = new Map();
      const open = [[0, start]];
      const closed = new Set();
      while (open.length) {
        let bi = 0;
        for (let i = 1; i < open.length; i++) if (open[i][0] < open[bi][0]) bi = i;
        const [, cur] = open.splice(bi, 1)[0];
        if (cur === end) {
          const out = [];
          for (let n = end; n !== undefined; n = prev.get(n)) out.push({ x: (n % W) + 0.5, z: Math.floor(n / W) + 0.5 });
          return out.reverse();
        }
        if (closed.has(cur)) continue;
        closed.add(cur);
        const x = cur % W;
        const z = Math.floor(cur / W);
        for (let dz = -1; dz <= 1; dz++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dz) continue;
            const nx = x + dx;
            const nz = z + dz;
            if (!grid.passable(nx, nz, mover)) continue;
            if (dx && dz && (!grid.passable(x + dx, z, mover) || !grid.passable(x, z + dz, mover))) continue;
            const id = nz * W + nx;
            const g = cost.get(cur) + (dx && dz ? 1.414 : 1);
            if (g < (cost.get(id) ?? Infinity)) {
              cost.set(id, g);
              prev.set(id, cur);
              open.push([g + Math.hypot(nx - end % W, nz - Math.floor(end / W)), id]);
            }
          }
        }
      }
      return null;
    },
  };
  return grid;
}
