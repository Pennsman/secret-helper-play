// Sweeping: heaps of dust are pushed across the floor, and the child walks along with them.
// A chore is a series of stages. In each stage every heap can be taken in any order, into a pile
// (which may be swept on again in a later stage) or out of a doorway, where it is gone.
//
// def.dust: { out: [x, z]?, stages: [ [ [from, to], ... ], ... ] }   with from and to as [x, z]

export const isSweep = (def) => def.type === 'work' && !!def.dust;
export const SWEEP_REACH = 1.15; // how close a child must be to push the dust
export const SWEEP_SPEED = 1.35; // tiles a second

const key = (x, z) => `${x},${z}`;

// Tile by tile, never cutting corners. Gates count as open: somebody has to see that they are.
export function dustPath(grid, from, to) {
  const was = [grid.gatesOpen, grid.lifted];
  grid.gatesOpen = true;
  grid.lifted = true;
  const open = (x, z) => grid.passable(x, z, 'tirzah') && grid.at(x, z) !== '"' && !grid.isHideout(x + 0.5, z + 0.5);
  const seen = new Map([[key(...to), null]]);
  const queue = [to];
  while (queue.length && !seen.has(key(...from))) {
    const [x, z] = queue.shift();
    for (const [dx, dz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const next = [x + dx, z + dz];
      if (seen.has(key(...next)) || !open(...next)) continue;
      seen.set(key(...next), [x, z]);
      queue.push(next);
    }
  }
  [grid.gatesOpen, grid.lifted] = was;
  if (!open(...to) || !seen.has(key(...from))) return null;
  const points = [];
  for (let t = from; t; t = seen.get(key(...t))) points.push({ x: t[0] + 0.5, z: t[1] + 0.5 });
  return points;
}

export function createSweep(grid, def) {
  const { out = null, stages } = def.dust;
  const held = new Map(); // how many heaps' worth of dust has reached each spot
  let total = 0;
  const built = stages.map((list, stage) => {
    // A heap swept on from an earlier pile is as big as everything gathered there.
    const strokes = list.map(([from, to]) => {
      const points = dustPath(grid, from, to);
      if (!points) throw new Error(`${def.name}: no way to sweep from ${from} to ${to}`);
      const size = held.get(key(...from)) || 1;
      const length = points.length - 1;
      total += length;
      return {
        stage, from, to, points, length, size, along: 0, done: false,
        out: !!out && to[0] === out[0] && to[1] === out[1], at: { ...points[0] },
      };
    });
    for (const s of strokes) {
      held.delete(key(...s.from));
      held.set(key(...s.to), (held.get(key(...s.to)) || 0) + s.size);
    }
    return strokes;
  });
  return {
    stages: built, stage: 0, total, speed: SWEEP_SPEED,
    out: out && { x: out[0] + 0.5, z: out[1] + 0.5 },
  };
}

// The heaps waiting to be swept right now.
export const heaps = (sweep) => sweep.stages[sweep.stage].filter((s) => !s.done);

// Dust that has landed on a pile and is staying there for now: {x, z, size}.
export function piles(sweep) {
  const found = new Map();
  for (const stage of sweep.stages) {
    for (const s of stage) {
      // A heap that has set off again has left its pile.
      if (s.along > 0 || s.done) found.delete(key(...s.from));
      if (!s.done || s.out) continue;
      const k = key(...s.to);
      const pile = found.get(k) || { x: s.to[0] + 0.5, z: s.to[1] + 0.5, size: 0 };
      pile.size += s.size;
      found.set(k, pile);
    }
  }
  return [...found.values()];
}

// Push a heap along. Returns 'leg' when it arrives, 'stage' when that finishes a round,
// and 'done' after the very last one.
export function pushDust(task, stroke, dt) {
  const sweep = task.sweep;
  stroke.along = Math.min(stroke.length, stroke.along + sweep.speed * dt);
  const i = Math.min(stroke.length - 1, Math.floor(stroke.along));
  const a = stroke.points[i];
  const b = stroke.points[i + 1];
  const t = stroke.along - i;
  stroke.at.x = a.x + (b.x - a.x) * t;
  stroke.at.z = a.z + (b.z - a.z) * t;
  task.progress = sweep.stages.flat().reduce((sum, s) => sum + s.along, 0) / sweep.total;
  if (stroke.along < stroke.length) return null;
  stroke.done = true;
  if (heaps(sweep).length) return 'leg';
  if (sweep.stage === sweep.stages.length - 1) { task.progress = 1; return 'done'; }
  sweep.stage++;
  return 'stage';
}
