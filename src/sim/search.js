// How people split up to look for a child: each is sent to a different part of the open ground
// instead of everyone piling onto the same spot. Pure logic.

export const isGuard = (n) => /watchman|jailer|warder|legionary|centurion|soldier|sentry|praetorian|\bguard/i.test(n.def.name);
// Roman soldiers do more than look: the first time one is sure of a child, he calls out the watch.
export const raisesAlarm = (n) => !!n.def.alarm;
// Guards are thorough: they look for half as long again.
export const patience = (n) => (isGuard(n) ? 1.5 : 1);

const SPACING = 2.4; // tiles between the spots two searchers are sent to
const PER_PERSON = 3; // open-ground spots each searcher visits in turn

// Open floor around a point where somebody could stand and look about.
function openSpots(grid, ox, oz, radius) {
  const spots = [];
  const x0 = Math.max(0, Math.floor(ox - radius));
  const x1 = Math.min(grid.W - 1, Math.ceil(ox + radius));
  const z0 = Math.max(0, Math.floor(oz - radius));
  const z1 = Math.min(grid.H - 1, Math.ceil(oz + radius));
  for (let z = z0; z <= z1; z++) {
    for (let x = x0; x <= x1; x++) {
      const t = grid.at(x, z);
      if (!grid.passable(x, z) || t === 'h' || t === '*') continue;
      const d = Math.hypot(x + 0.5 - ox, z + 0.5 - oz);
      if (d <= radius) spots.push({ x: x + 0.5, z: z + 0.5, d });
    }
  }
  return spots;
}

// Give each searcher a run of spots, far from everybody else's and not too far from the start.
// Returns a Map: searcher -> [{x, z}]. `taken` holds spots already claimed elsewhere.
export function spread(grid, origin, searchers, { radius = 9, taken = [], rounds = PER_PERSON } = {}) {
  const spots = openSpots(grid, origin.x, origin.z, radius);
  const chosen = [...taken];
  const plans = new Map(searchers.map((n) => [n, []]));
  // Whoever is nearest the start takes the first pick.
  const order = [...searchers].sort((a, b) => Math.hypot(a.x - origin.x, a.z - origin.z) - Math.hypot(b.x - origin.x, b.z - origin.z));
  for (let round = 0; round < rounds; round++) {
    for (const n of order) {
      const here = plans.get(n);
      const from = here[here.length - 1] || n;
      let best = null;
      let bestScore = -Infinity;
      for (const s of spots) {
        let apart = Infinity;
        for (const c of chosen) apart = Math.min(apart, Math.hypot(s.x - c.x, s.z - c.z));
        if (apart < SPACING && chosen.length) continue;
        // Far from the others is good; a short walk from where they are is good; the first
        // spot should be near the place it all started.
        const walk = Math.hypot(s.x - from.x, s.z - from.z);
        const score = Math.min(apart, 6) * 1.1 - walk * 0.28 - (round === 0 ? s.d * 0.5 : 0) + Math.random() * 0.4;
        if (score > bestScore) { bestScore = score; best = s; }
      }
      if (!best) continue;
      chosen.push(best);
      here.push({ x: best.x, z: best.z });
    }
  }
  return plans;
}
