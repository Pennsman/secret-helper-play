// How people pass the time at the places on their rounds: tending what is beside them, studying
// it, talking with a neighbour, petting a dog, calling out, scratching their head. Whatever they
// turn to, their eyes go with them. Pure logic; the drawing of each act is in render/.

// What can sensibly be done with each kind of thing.
//   tend: busy hands   stoop: bend to look in   reach: stretch up   ponder: stand and consider
const USES = {
  oven: ['tend', 'stoop'], trough: ['tend'], shelf: ['ponder', 'reach'], table: ['tend', 'ponder'], mill: ['tend'],
  loom: ['tend', 'ponder'], pillar: ['ponder'], bed: ['tend', 'ponder'], chest: ['stoop', 'ponder'], lampstand: ['reach', 'ponder'],
  sacks: ['stoop', 'ponder'], bench: ['tend', 'ponder'], cistern: ['stoop', 'ponder'], olive: ['reach', 'ponder'],
  manger: ['stoop', 'tend'], workbench: ['tend', 'ponder'], well: ['stoop', 'tend'], cart: ['tend', 'ponder'], palm: ['ponder'],
  stall: ['tend', 'ponder'], heap: ['stoop', 'ponder'], door: ['ponder'], amphorae: ['ponder', 'stoop'], crates: ['stoop', 'ponder'],
  barrel: ['stoop', 'ponder'], counter: ['tend', 'ponder'], desk: ['tend', 'ponder'], fountain: ['stoop', 'ponder'],
  statue: ['ponder'], nets: ['tend', 'ponder'], boat: ['tend', 'ponder'], anvil: ['tend'], dyevat: ['tend', 'stoop'],
  scrolls: ['ponder', 'reach'], jar: ['stoop', 'ponder'], basket: ['stoop'], curtain: ['ponder', 'tend'], lowtable: ['stoop', 'tend'],
  hay: ['tend', 'stoop'], bush: ['ponder', 'tend'],
};
const IDLE = ['look', 'scratch', 'look', 'hips', 'stretch', 'scratch', 'look', 'call'];
const DOG_IDLE = ['sniff', 'sit', 'look', 'itch'];
const TALK_REACH = 3;
const PET_REACH = 1.9;

// Everything on a map that someone could busy themselves with.
export function thingsOf(map) {
  const list = [...map.furniture, ...map.hides].map((f) => ({ x: f.x, z: f.z, w: f.w || 1, d: f.d || 1, type: f.type }));
  for (const l of map.lights || []) list.push({ x: l.x, z: l.z, w: 1, d: 1, type: 'lampstand' });
  return list.filter((t) => USES[t.type]);
}

// Things touching the tile a person stands on, with the direction to each.
function beside(grid, x, z) {
  const out = [];
  for (const t of grid.things) {
    const px = Math.max(t.x, Math.min(x, t.x + t.w));
    const pz = Math.max(t.z, Math.min(z, t.z + t.d));
    const d = Math.hypot(px - x, pz - z);
    if (d > 0.75 || !grid.canTouch(x, z, px, pz)) continue;
    out.push({ ...t, face: Math.atan2(pz - z, px - x) });
  }
  return out;
}

// A settled, repeatable choice: the same rounds always play out the same way.
function chance(n, salt = 0) {
  let h = salt + n.beat * 31 + n.stop * 17;
  for (const c of n.id) h = (h * 33 + c.charCodeAt(0)) % 99991;
  return ((h * 7919) % 99991) / 99991;
}

const turn = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const free = (m) => m.state === 'routine' && !m.asleep && !m.moving;

// Choose what to do next. `facing` is the way this stop was meant to be watched.
function choose(n, grid, facing) {
  n.beat++;
  const time = 2.4 + chance(n, 1) * 1.8;
  const make = (name, face = facing) => ({ name, face, left: time });
  if (n.def.kind === 'dog') {
    const near = beside(grid, n.x, n.z);
    const name = DOG_IDLE[Math.floor(chance(n, 2) * DOG_IDLE.length)];
    return make(name, name === 'sniff' && near.length ? near[0].face : facing);
  }
  const last = n.act?.name;
  const others = (grid.folk || []).filter((m) => m !== n && free(m));
  const close = (m, reach) => Math.hypot(m.x - n.x, m.z - n.z) <= reach && grid.sees(n.x, n.z, m.x, m.z, false);
  const toward = (m) => Math.atan2(m.z - n.z, m.x - n.x);
  const partner = others.find((m) => m.def.kind !== 'dog' && close(m, TALK_REACH));
  if (partner && last !== 'talk') {
    // The other turns to listen, unless already busy talking.
    if (partner.act?.name !== 'talk') partner.act = { name: 'listen', face: toward(partner) + Math.PI, left: time };
    return make('talk', toward(partner));
  }
  const dog = others.find((m) => m.def.kind === 'dog' && close(m, PET_REACH));
  if (dog && last !== 'pet' && chance(n, 3) < 0.6) return make('pet', toward(dog));
  const things = beside(grid, n.x, n.z).sort((a, b) => turn(a.face, facing) - turn(b.face, facing));
  const busy = ['tend', 'stoop', 'reach', 'ponder'].includes(last);
  // Mostly something to do with what is at hand, with a look round in between.
  if (things.length && (!busy || chance(n, 4) < 0.45)) {
    const t = things[chance(n, 5) < 0.7 ? 0 : Math.floor(chance(n, 6) * things.length)];
    const uses = USES[t.type].filter((u) => u !== last);
    return make(uses.length ? uses[Math.floor(chance(n, 7) * uses.length)] : USES[t.type][0], t.face);
  }
  const idle = IDLE.filter((a) => a !== last);
  return make(idle[Math.floor(chance(n, 8) * idle.length)]);
}

// Open tiles a step or two from a stop that have something beside them to see to.
function nearby(n, grid, stop) {
  const x = stop.x + 0.5;
  const z = stop.z + 0.5;
  const spots = [];
  for (let dz = -2; dz <= 2; dz++) {
    for (let dx = -2; dx <= 2; dx++) {
      const far = Math.abs(dx) + Math.abs(dz);
      const p = { x: stop.x + dx, z: stop.z + dz };
      if (!far || far > 2 || !grid.passable(p.x, p.z) || !beside(grid, p.x + 0.5, p.z + 0.5).length) continue;
      if (!grid.sees(x, z, p.x + 0.5, p.z + 0.5, true)) continue;
      // Never up against the way into the hideout.
      if ([-2, -1, 0, 1, 2].some((i) => [-2, -1, 0, 1, 2].some((j) => grid.at(p.x + i, p.z + j) === 'h'))) continue;
      spots.push({ ...p, far });
    }
  }
  const nearest = Math.min(...spots.map((s) => s.far));
  return spots.filter((s) => s.far === nearest);
}

// Where to stand for this stop just now. With nothing at hand they soon step over to something;
// otherwise they move along halfway through. Over a long stop they go to and fro.
export function placeAt(n, grid, stop) {
  if (stop.wait < 3.5 || n.def.nap || n.def.kind === 'dog') return stop;
  if (n.asideStop !== n.stop) {
    n.asideStop = n.stop;
    const spots = nearby(n, grid, stop);
    n.aside = spots.length ? spots[Math.floor(chance(n, 9) * spots.length)] : null;
    n.empty = !beside(grid, stop.x + 0.5, stop.z + 0.5).length;
  }
  if (!n.aside) return stop;
  const turnabout = Math.min(stop.wait / (n.empty ? 3 : 2), 9);
  return Math.floor(n.waited / turnabout) % 2 ? n.aside : stop;
}

// A moment spent standing at a stop. Returns the way to be facing.
export function live(n, grid, stop, dt) {
  const facing = (stop.face * Math.PI) / 180;
  if (!n.act || n.act.left <= 0) n.act = choose(n, grid, facing);
  n.act.left -= dt;
  const { name, face } = n.act;
  // Looking about takes in a wide sweep; a task or a talk holds the eyes.
  const sway = name === 'look' || name === 'call' ? Math.sin((n.act.left + n.stop) * 1.7) * 0.75
    : ['tend', 'stoop', 'reach', 'ponder', 'talk', 'listen', 'pet', 'sniff'].includes(name) ? Math.sin(n.waited * 1.3) * 0.12
      : Math.sin(n.waited * 0.9) * 0.4;
  return face + sway;
}
