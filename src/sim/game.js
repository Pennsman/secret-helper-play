// One mission: kids, chores, carrying, hiding, abilities and getting caught. Pure logic.
import { KIDS } from './kids.js?v=d990b70';
import { createGrid } from './grid.js?v=d990b70';
import { isSweep, createSweep, pushDust, heaps, SWEEP_REACH } from './sweep.js?v=d990b70';
import { createNpc, updateNpc, visibility, noticeRate, hear, listen, beginTake, STEP_REACH } from './npc.js?v=d990b70';
import { spread, patience, isGuard, raisesAlarm } from './search.js?v=d990b70';

export const HEARTS = 3;
const REACH = 1.45;
const LOCK_TIME = 2.5;
const BARK_REACH = 10;
const BARK_GAP = 2; // seconds between one dog's alarms
const LAMB_HOLD = 45; // seconds before a lamb squirms loose (on its way or left behind)
// What loose animals give off: how often, how far, and the sound they make.
const STRAY = { hen: { gap: 1.9, radius: 1.6, sound: 'cluck' }, lamb: { gap: 7, radius: 3, sound: 'bleat' } };
const WALK_HOME = 15; // seconds per kid added to the star time for getting back out

// The ledge beside a high chore: on the side facing the camera where there is open floor.
export function createPerch(grid, spot) {
  for (const [dx, dz] of [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1]]) {
    const x = spot.x + dx;
    const z = spot.z + dz;
    if (!grid.passable(x, z, 'dalia')) continue;
    return { x: spot.x + 0.5 + dx * 0.55, z: spot.z + 0.5 + dz * 0.55, height: 0.8, from: { x: x + 0.5, z: z + 0.5 } };
  }
  return null;
}

export const parFor = (level, kids = level.kids) => level.par + WALK_HOME * kids.length;

const centre = (t) => ({ x: t.x + 0.5, z: t.z + 0.5 });
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// Distance from a point to a block of tiles.
function distToRect(p, r) {
  const dx = Math.max(r.x - p.x, 0, p.x - (r.x + (r.w || 1)));
  const dz = Math.max(r.z - p.z, 0, p.z - (r.z + (r.d || 1)));
  return Math.hypot(dx, dz);
}

// level: {id, name, intro, par, light, kids, people, tasks, map}. See docs/LEVELS.md.
export function createGame(level, { kids: roster } = {}) {
  const { map } = level;
  const grid = createGrid(map);
  const team = roster || level.kids;
  const kids = KIDS.filter((def) => team.includes(def.id)).map((def, i) => ({
    ...centre({ x: map.start[i][0], z: map.start[i][1] }),
    start: map.start[i],
    id: def.id, def, dir: -Math.PI / 2, active: false, moving: false, sneaking: false,
    working: false, sweeping: null, stroke: null, lifting: false, perch: null, hidden: null, exit: null, carried: [], cooldown: 0, dash: 0, stepTimer: 0, duck: 0,
  }));
  kids[0].active = true;

  let nextItem = 0;
  const items = [];
  const tasks = level.tasks.map((id) => {
    const def = map.tasks[id];
    const task = { id, def, done: false, progress: 0, delivered: 0, total: def.items?.length || 0 };
    for (const it of def.items || []) {
      // An item with `from` only turns up once that chore has been done.
      items.push({ ...it, uid: nextItem++, task, home: centre(it), ...centre(it), holder: null, placed: false, dropped: false, warmLeft: null, waiting: !!it.from });
    }
    if (isSweep(def)) task.sweep = createSweep(grid, def);
    if (def.high) task.perch = createPerch(grid, def.at[0]);
    return task;
  });

  const hasGates = map.rows.some((r) => r.includes('G'));
  const heavy = []; // tiles of the heavy gate
  map.rows.forEach((row, z) => [...row].forEach((c, x) => { if (c === 'D') heavy.push({ x, z }); }));
  // A door that some chore unbars cannot be picked.
  const barred = (d) => level.tasks.some((id) => map.tasks[id].opens?.some(([x, z]) => x >= d.x && x < d.x + d.w && z >= d.z && z < d.z + d.d));

  const state = {
    level, map, grid, kids, items, tasks,
    npcs: level.people.map((id) => createNpc(id, map.people[id])),
    hides: map.hides.map((h) => ({ ...h, occupant: null })),
    doors: grid.doors.map((d) => ({ ...d, open: false, progress: 0, barred: barred(d) })),
    decoys: [], // figs and rattles lying about
    par: parFor(level, team),
    started: false, // the clock waits until somebody leaves the hideout
    escaping: false, // every chore is done: now everyone has to get out
    activeIndex: 0, time: 0, hearts: HEARTS, caughtCount: 0, over: null, grace: 0,
    events: [],
  };

  grid.folk = state.npcs; // so that neighbours can find one another to talk to
  const emit = (type, data = {}) => state.events.push({ type, ...data });
  const toast = (text) => emit('toast', { text });
  const active = () => kids[state.activeIndex];

  function makeNoise(x, z, radius, kind, source = null) {
    emit('noise', { x, z, radius, kind });
    const roused = [];
    for (const n of state.npcs) {
      if (n === source) continue;
      if (hear(n, grid, { x, z, radius, kind }) && n.def.kind === 'dog' && !n.asleep) roused.push(n);
    }
    // Everyone coming to look at the same spot fans out round it instead of clumping.
    const coming = state.npcs.filter((m) => m !== source && m.def.kind !== 'dog' && m.state === 'investigate' && !m.take && !m.committed
      && m.goal && m.goal.x === x && m.goal.z === z);
    if (coming.length > 1) fanOut({ x, z }, coming);
    // A dog that hears a child raises the alarm. (A meow is only curious, and dogs do not set each other off.)
    if (kind !== 'bark' && kind !== 'meow') for (const dog of roused) bark(dog, x, z);
  }

  // Send each of these people to a different bit of ground around a spot, the nearest to the spot itself.
  function fanOut(spot, group) {
    const order = [...group].sort((a, b) => dist(a, spot) - dist(b, spot));
    const plans = spread(grid, spot, order, { radius: 7, rounds: 2, taken: [spot] });
    order.forEach((m, i) => {
      const own = plans.get(m) || [];
      const first = i === 0 ? spot : own.shift();
      if (!first) return;
      m.goal = { x: first.x, z: first.z };
      m.more = own;
      m.fanOut = i === 0 ? null : Math.atan2(first.z - spot.z, first.x - spot.x);
      m.path = null;
    });
  }

  // Sure of a child: the one who called out and everyone near them go round the open ground,
  // and a guard looks into hiding places too.
  function startHunt(finder, spot) {
    const hunters = state.npcs.filter((m) => m.def.kind !== 'dog' && !m.asleep && m.state !== 'eat' && (m === finder || dist(m, spot) < 12));
    const plans = spread(grid, spot, hunters, { radius: 11, rounds: 3 });
    const places = state.hides.filter((h) => dist(centre(h), spot) < 14).sort((a, b) => dist(centre(a), spot) - dist(centre(b), spot));
    hunters.forEach((m, i) => {
      const plan = plans.get(m) || [];
      if (isGuard(m)) {
        // Each guard takes their own share of the hiding places, nearest first.
        const mine = places.filter((_, j) => j % Math.max(1, hunters.filter(isGuard).length) === hunters.filter(isGuard).indexOf(m));
        for (const h of mine.slice(0, 5)) plan.push({ ...centre({ x: h.x + ((h.w || 1) - 1) / 2, z: h.z + ((h.d || 1) - 1) / 2 }), hide: h });
      }
      Object.assign(m, {
        state: 'hunt', plan, huntTime: (11 + plan.length * 3) * patience(m), looking: 0, path: null, pause: 0.4,
        suspicion: 0.3, seeing: null, committed: true, take: null, more: [], knownHide: null, peek: null, unseen: 9,
      });
    });
    return hunters;
  }

  function bark(dog, x, z) {
    if (state.time - (dog.barked ?? -BARK_GAP) < BARK_GAP && state.started) return;
    dog.barked = state.time;
    emit('sound', { name: 'bark', x: dog.x, z: dog.z });
    makeNoise(x, z, BARK_REACH, 'bark', dog);
  }

  state.active = active;

  state.select = (index) => {
    if (state.over || index === state.activeIndex || !kids[index]) return;
    // Whoever is holding a gate up goes on holding it.
    Object.assign(active(), { active: false, moving: false, working: active().lifting, sweeping: null, stroke: null });
    state.activeIndex = index;
    active().active = true;
    emit('sound', { name: 'switch' });
  };

  state.toggleSneak = () => {
    const k = active();
    if (!k.hidden && !k.perch && !k.lifting) k.sneaking = !k.sneaking;
  };

  const usedSlots = (k) => k.carried.reduce((s, it) => s + (it.size === 'heavy' ? 2 : 1), 0);
  const names = (ids) => ids.map((id) => KIDS.find((k) => k.id === id).name).join(' or ');

  // A chore that must come after another one, if that one is not done yet.
  const waitingOn = (task) => tasks.find((t) => !t.done && task.def.after?.includes(t.id)) || null;
  state.waitingOn = waitingOn;

  // Is this something the child (the one in hand, unless said) could do now, walking over to it?
  // Only these are marked on screen, along with whatever chore has been picked from the list.
  state.canTake = (it, k = active()) => !it.holder && !it.placed && !it.waiting && !it.task.done && !waitingOn(it.task)
    && (!it.task.def.who || it.task.def.who.includes(k.id)) && k.def.canCarry.includes(it.size)
    && (!k.carried.length || usedSlots(k) + (it.size === 'heavy' ? 2 : 1) <= k.def.carry);
  state.canWork = (task, k = active()) => !task.done && task.def.type === 'work' && !waitingOn(task)
    && (!task.def.who || task.def.who.includes(k.id)) && !k.carried.length;
  state.picked = null; // the chore picked from the list, if any

  const touches = (k, p) => grid.canTouch(k.x, k.z, p.x, p.z);
  // Where an item belongs: its own drop-off for a matching chore, else the chore's.
  const destOf = (it) => it.dest || it.task.def.dest;
  state.destOf = destOf;
  const sameSpot = (a, b) => a.x === b.x && a.z === b.z;
  // An ordered chore takes its items one after another, as listed.
  const nextInOrder = (task) => items.find((it) => it.task === task && !it.placed);
  const inTurn = (it) => !it.task.def.ordered || nextInOrder(it.task) === it;
  const atDest = (k, it) => {
    const dest = centre(destOf(it));
    return dist(k, dest) <= REACH + 0.2 && touches(k, dest);
  };
  const deliverable = (k) => k.carried.filter((it) => atDest(k, it) && inTurn(it));

  // What would the action button do right now? {kind, label, ok, hold, target}
  state.interaction = (k = active()) => {
    if (k.hidden) return { kind: 'unhide', label: `Climb out of the ${k.hidden.name}`, ok: true };
    if (k.perch) {
      const { task } = k.perch;
      return task.done ? { kind: 'down', target: task, ok: true, label: 'Hop down' }
        : { kind: 'work', target: task, hold: true, ok: true, label: `${task.def.verb} (hold)` };
    }
    if (k.lifting) return { kind: 'letgo', ok: true, label: 'Let go of the gate' };
    const options = [];
    const add = (d, rank, option) => options.push({ score: d + rank, ...option });

    for (const door of state.doors) {
      const d = distToRect(k, door);
      if (door.open || d > 0.9) continue;
      const ok = !door.barred && k.id === 'tirzah';
      const why = door.barred ? 'Barred from the other side.' : team.includes('tirzah') ? 'Locked. Tirzah can pick it.' : 'Locked.';
      add(d, ok ? 0 : 0.6, { kind: 'lock', target: door, hold: true, ok, label: ok ? 'Pick the lock (hold)' : why });
    }
    const beam = heavy.find((t) => distToRect(k, t) <= 0.9);
    if (beam && !heavy.some((t) => Math.floor(k.x) === t.x && Math.floor(k.z) === t.z)) {
      const strong = k.def.canCarry.includes('heavy');
      const ok = strong && !k.carried.length;
      const label = ok ? 'Hold up the heavy gate' : strong ? 'Put down your load first' : 'Too heavy. Tobiah can hold it up.';
      add(distToRect(k, beam), ok ? 0.1 : 0.7, { kind: 'lift', target: beam, ok, label });
    }
    const here = deliverable(k);
    if (here.length) {
      const place = destOf(here[0]).name;
      const mine = here.filter((it) => sameSpot(destOf(it), destOf(here[0])));
      const label = mine.length > 1 ? `Put all ${mine.length} at the ${place}` : `Put the ${here[0].name} at the ${place}`;
      add(0, -1, { kind: 'deliver', target: here[0], ok: true, label });
    }
    // Something carried to the right place but too soon: say what comes first.
    for (const it of k.carried) {
      if (atDest(k, it) && !inTurn(it)) add(0, -0.5, { kind: 'wait', target: it, ok: false, label: `First: the ${nextInOrder(it.task).name}` });
    }
    for (const lamp of grid.lights) {
      const d = distToRect(k, lamp);
      if (grid.dark && lamp.on && !lamp.fixed && d <= 0.9) add(d, 0.5, { kind: 'snuff', target: lamp, ok: true, label: 'Snuff out the lamp' });
    }
    for (const it of items) {
      if (it.holder || it.placed || it.waiting) continue;
      const d = dist(k, it);
      if (d > REACH || !touches(k, it)) continue;
      const size = it.size === 'heavy' ? 2 : 1;
      let ok = true;
      let label = `Pick up the ${it.name}`;
      const first = waitingOn(it.task);
      if (first) {
        ok = false;
        label = `First: ${first.def.name}`;
      } else if (it.task.def.who && !it.task.def.who.includes(k.id)) {
        ok = false;
        label = it.task.def.refusal;
      } else if (!k.def.canCarry.includes(it.size)) {
        ok = false;
        label = it.size === 'heavy' ? `The ${it.name} is too heavy. Tobiah can lift it.` : `The ${it.name} is too big for ${k.def.name}.`;
      } else if (usedSlots(k) + size > k.def.carry && !(k.carried.length === 0)) {
        ok = false;
        label = 'Your arms are full';
      }
      // Something just put down gives way to whatever else is in reach.
      add(d, (ok ? 0 : 0.5) + (it.dropped ? 1.5 : 0), { kind: 'pickup', target: it, ok, label });
    }
    for (const task of tasks) {
      if (task.done || task.def.type !== 'work') continue;
      if (task.sweep) {
        // The nearest heap within reach of the broom.
        const stroke = heaps(task.sweep).filter((s) => dist(k, s.at) <= SWEEP_REACH && touches(k, s.at))
          .sort((a, b) => dist(k, a.at) - dist(k, b.at))[0];
        if (!stroke) continue;
        const d = dist(k, stroke.at);
        let ok = !task.def.who || task.def.who.includes(k.id);
        let label = ok ? `Hold, and walk it ${stroke.out ? 'out of the door' : 'to the pile'}` : `${task.def.name}: needs ${names(task.def.who)}`;
        if (ok && k.carried.length) { ok = false; label = 'Put down your load first'; }
        const first = waitingOn(task);
        if (first) { ok = false; label = `First: ${first.def.name}`; }
        add(d, ok ? -0.5 : 0.6, { kind: 'sweep', target: task, stroke, hold: true, ok, label });
        continue;
      }
      for (const spot of task.def.at) {
        const d = task.perch ? Math.min(distToRect(k, spot), dist(k, task.perch.from)) : distToRect(k, spot);
        if (d > 0.9) continue;
        const first = waitingOn(task);
        let ok = !first && (!task.def.who || task.def.who.includes(k.id));
        let label = ok ? `${task.def.verb} (hold)` : first ? `First: ${first.def.name}` : `${task.def.name}: needs ${names(task.def.who)}`;
        if (ok && k.carried.length) { ok = false; label = 'Put down your load first'; }
        if (ok && task.perch) add(d, 0.05, { kind: 'climb', target: task, ok, label: 'Climb up to reach it' });
        else add(d, ok ? 0.05 : 0.6, { kind: 'work', target: task, hold: true, ok, label });
      }
    }
    for (const h of state.hides) {
      const d = distToRect(k, h);
      if (d > 0.85) continue;
      let ok = h.fits.includes(k.id) && !h.occupant;
      let label = `Hide in the ${h.name}`;
      if (h.type === 'bed' || h.type === 'lowtable') label = `Hide under the ${h.name}`;
      if (h.type === 'plinth') label = `Stand as the ${h.name}`;
      if (h.occupant) label = `${h.occupant.def.name} is already hiding here`;
      else if (!ok) label = `${k.def.name} cannot fit in the ${h.name}`;
      if (ok && k.carried.some((it) => it.size !== 'small')) { ok = false; label = 'Too much to carry in there'; }
      add(d, ok ? 0.35 : 0.8, { kind: 'hide', target: h, ok, label });
    }
    options.sort((a, b) => a.score - b.score);
    const usable = options.find((o) => o.ok);
    if (usable) return usable;
    // Nothing else to do with full hands: the same button puts the load down.
    const last = k.carried[k.carried.length - 1];
    if (last) return { kind: 'drop', target: last, ok: true, label: `Put down the ${last.name}` };
    return options[0] || null;
  };

  function finish(task) {
    task.done = true;
    emit('sound', { name: 'done' });
    emit('task', { id: task.id, x: active().x, z: active().z }); // for the celebration
    toast(`Done in secret: ${task.def.name}`);
    // Some chores shake something loose, or lift the bar on a door.
    const fallen = items.filter((it) => it.waiting && it.from === task.id);
    for (const it of fallen) it.waiting = false;
    if (fallen.length) {
      emit('sound', { name: 'drop' });
      makeNoise(fallen[0].x, fallen[0].z, 3, 'work');
      toast(task.def.drops || 'Something drops to the ground!');
    }
    for (const [x, z] of task.def.opens || []) {
      grid.unlock(x, z);
      for (const d of state.doors) if (x >= d.x && x < d.x + d.w && z >= d.z && z < d.z + d.d) d.open = true;
      emit('sound', { name: 'unlock' });
    }
    if (tasks.every((t) => t.done)) {
      state.escaping = true;
      toast('All chores done! Now get everyone back out to the hideout.');
    }
  }

  // Out of the house: standing in the hideout.
  state.isOut = (k) => !k.hidden && grid.isHideout(k.x, k.z);

  function checkEscape() {
    if (!state.escaping || !kids.every(state.isOut)) return;
    const stars = 1 + (state.caughtCount === 0 ? 1 : 0) + (state.time <= state.par ? 1 : 0);
    state.over = { won: true, stars, time: state.time };
    emit('sound', { name: 'done' });
    emit('over');
  }

  // A press of the action button (holding it is handled in update).
  state.interact = () => {
    if (state.over) return;
    const k = active();
    const it = state.interaction(k);
    if (!it) return;
    if (!it.ok) { emit('sound', { name: 'no' }); return; }
    if (it.kind === 'unhide') {
      k.hidden.occupant = null;
      k.hidden = null;
      Object.assign(k, k.exit);
      emit('sound', { name: 'hide' });
    } else if (it.kind === 'hide') {
      const h = it.target;
      // Anyone watching you climb in knows where you went.
      for (const n of state.npcs) {
        if (n.def.kind !== 'dog' && n.suspicion > 0.3 && visibility(n, grid, k) > 0) {
          n.knownHide = { x: k.x, z: k.z, hide: h };
          n.state = 'investigate';
          n.timer = 12;
          toast(`${n.def.name} saw you climb in!`);
        }
      }
      k.exit = { x: k.x, z: k.z };
      k.hidden = h;
      h.occupant = k;
      Object.assign(k, { x: h.x + (h.w || 1) / 2, z: h.z + (h.d || 1) / 2, moving: false });
      emit('sound', { name: 'hide' });
    } else if (it.kind === 'pickup') {
      const item = it.target;
      item.holder = k;
      item.dropped = false;
      k.carried.push(item);
      // Bread goes cold and a lamb wriggles free: either way the clock runs on, in arms or not.
      const span = item.task.def.warm || (item.kind === 'lamb' ? LAMB_HOLD : 0);
      if (span && item.warmLeft === null) {
        item.warmLeft = item.span = span;
        toast(item.kind === 'lamb' ? `The ${item.name} will wriggle free in ${span} seconds!` : `Hurry: the ${item.name} has ${span} seconds!`);
      }
      emit('sound', { name: 'pick' });
    } else if (it.kind === 'deliver') {
      const { task } = it.target;
      const spot = destOf(it.target);
      for (const item of deliverable(k)) if (sameSpot(destOf(item), spot)) deliver(k, item);
      if (!task.done) toast(`${task.delivered} of ${task.total} delivered`);
    } else if (it.kind === 'drop') {
      state.drop();
    } else if (it.kind === 'climb') {
      const { perch } = it.target;
      k.perch = { ...perch, task: it.target };
      Object.assign(k, { x: perch.x, z: perch.z, sneaking: false, moving: false, dir: Math.atan2(it.target.def.at[0].z + 0.5 - perch.z, it.target.def.at[0].x + 0.5 - perch.x) });
      emit('sound', { name: 'hide' });
    } else if (it.kind === 'down') {
      hopDown(k);
    } else if (it.kind === 'lift') {
      const t = it.target;
      Object.assign(k, { lifting: true, sneaking: false, moving: false, working: true, dir: Math.atan2(t.z + 0.5 - k.z, t.x + 0.5 - k.x) });
      makeNoise(k.x, k.z, 3, 'work');
      emit('sound', { name: 'gate' });
      if (!state.liftTold) { state.liftTold = true; toast(`${k.def.name} is holding the gate. Tap another name to go through.`); }
    } else if (it.kind === 'letgo') {
      letGo(k);
    } else if (it.kind === 'snuff') {
      Object.assign(it.target, { on: false, outFor: 0, called: false, looked: false });
      makeNoise(k.x, k.z, 1.2, 'work');
      emit('sound', { name: 'snuff' });
    }
  };

  function letGo(k) {
    if (!k.lifting) return;
    Object.assign(k, { lifting: false, working: false });
    emit('sound', { name: 'gate' });
  }

  function hopDown(k) {
    if (!k.perch) return;
    Object.assign(k, k.perch.from);
    k.perch = null;
    k.sneaking = true; // back on the ground she creeps, until she chooses to run
    emit('sound', { name: 'drop' });
  }

  function deliver(k, item) {
    k.carried.splice(k.carried.indexOf(item), 1);
    item.holder = null;
    item.placed = true;
    const dest = centre(destOf(item));
    item.x = dest.x + (item.dest ? 0 : (item.task.delivered - (item.task.total - 1) / 2) * 0.35);
    item.z = dest.z;
    item.task.delivered++;
    emit('sound', { name: 'drop' });
    if (item.task.delivered < item.task.total) emit('step', { id: item.task.id, x: k.x, z: k.z });
    if (item.task.delivered === item.task.total) finish(item.task);
  }

  state.drop = () => {
    const k = active();
    if (state.over || k.hidden || !k.carried.length) return;
    letGo(k);
    const item = k.carried.pop();
    item.holder = null;
    item.dropped = true;
    item.x = k.x;
    item.z = k.z;
    emit('sound', { name: 'drop' });
    if (item.size === 'heavy') makeNoise(k.x, k.z, 4.5, 'clatter');
  };

  state.ability = (aim = null) => {
    const k = active();
    if (state.over || k.cooldown > 0 || k.hidden && k.id !== 'neri') return false;
    if ((k.perch || k.lifting) && k.def.ability.id === 'dash') return false;
    const id = k.def.ability.id;
    if (id === 'dash') {
      k.dash = 2.2;
      k.sneaking = false;
    } else if (id === 'meow') {
      makeNoise(k.x, k.z, 6.5, 'meow');
    } else if (id === 'rattle') {
      state.decoys.push({ kind: 'rattle', x: k.x, z: k.z, timer: 3, rings: 3, life: 6 });
    } else {
      // Thrown things fly toward the aim point and stop short of walls.
      const range = id === 'pebble' ? 9 : 4;
      let dx = Math.cos(k.dir);
      let dz = Math.sin(k.dir);
      let length = range * 0.75;
      if (aim && id === 'pebble') {
        const d = Math.hypot(aim.x - k.x, aim.z - k.z);
        if (d > 0.2) { dx = (aim.x - k.x) / d; dz = (aim.z - k.z) / d; length = Math.min(range, d); }
      }
      const hit = grid.cast(k.x, k.z, dx, dz, length).tall;
      const reach = Math.max(0, hit < length ? hit - 0.25 : length);
      const decoy = { kind: id, fromX: k.x, fromZ: k.z, x: k.x + dx * reach, z: k.z + dz * reach, flight: 0.45, life: id === 'fig' ? 12 : 1.5 };
      state.decoys.push(decoy);
      k.dir = Math.atan2(dz, dx);
    }
    k.cooldown = k.def.ability.cooldown;
    emit('sound', { name: id });
    return true;
  };

  function caught(n, k) {
    const spot = { x: k.x, z: k.z };
    state.caughtCount++;
    state.hearts--;
    state.grace = 2.5;
    emit('sound', { name: 'caught' });
    emit('caught', { who: n.def.name, kid: k.def.name, line: n.def.line || '' });
    for (const item of k.carried) {
      Object.assign(item, { holder: null, x: item.home.x, z: item.home.z, dropped: false, warmLeft: null });
    }
    k.carried = [];
    if (k.hidden) { k.hidden.occupant = null; k.hidden = null; }
    k.perch = null;
    k.lifting = false;
    Object.assign(k, centre({ x: k.start[0], z: k.start[1] }), { moving: false, working: false, sweeping: null, stroke: null, sneaking: false, dash: 0 });
    for (const other of state.npcs) {
      Object.assign(other, { suspicion: 0, seeing: null, knownHide: null, state: 'routine', path: null, pause: 0, listen: 0, stirred: 0, heard: 0, waited: 0, take: null, committed: false, more: [], peek: null });
    }
    startHunt(n, spot);
    if (state.hearts <= 0) { state.over = { won: false, time: state.time }; emit('over'); }
  }

  function workNoise(k, dt, radius, verb) {
    k.stepTimer -= dt;
    if (k.stepTimer > 0) return;
    k.stepTimer = 0.8;
    makeNoise(k.x, k.z, radius, 'work');
    emit('sound', { name: 'work', verb });
  }

  // Gates stay open while a child or a heavy load rests on a plate, and never close on anyone.
  function updateGates() {
    if (heavy.length) {
      // Held up by somebody, and never lowered on a child's head.
      grid.lifted = state.liftForced || kids.some((k) => k.lifting)
        || kids.some((k) => heavy.some((t) => distToRect(k, t) < k.def.radius));
    }
    if (!hasGates) return;
    const on = (p, tile) => grid.at(Math.floor(p.x), Math.floor(p.z)) === tile;
    const open = state.platesForced || kids.some((k) => !k.hidden && on(k, 'P'))
      || items.some((it) => !it.holder && !it.placed && it.size === 'heavy' && on(it, 'P'))
      || kids.some((k) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => on({ x: k.x + dx * k.def.radius, z: k.z + dz * k.def.radius }, 'G')));
    if (open === grid.gatesOpen) return;
    grid.gatesOpen = open;
    emit('sound', { name: 'gate' });
    if (open && !state.gateTold) { state.gateTold = true; toast('The gate is open while the plate is held down.'); }
  }

  function updateActive(k, input, dt) {
    k.moving = false;
    k.working = false;
    if (k.hidden) { k.sweeping = null; return; }
    if (k.lifting) {
      k.working = true;
      // Pushing the pad lets go.
      if (!input.hold && Math.hypot(input.x || 0, input.z || 0) > 0.35) letGo(k);
      return;
    }
    if (k.perch) {
      // Pushing the pad (without holding the button) hops down.
      if (!input.hold && Math.hypot(input.x || 0, input.z || 0) > 0.35) hopDown(k);
      else if (input.hold && !k.perch.task.done) {
        const t = k.perch.task;
        k.working = true;
        t.progress = Math.min(1, t.progress + dt / t.def.time);
        if (t.progress >= 1) finish(t);
        workNoise(k, dt, t.def.noise);
      }
      return;
    }
    // A stroke carries on while the button is held and the dust is within reach.
    let sweep = null;
    let stroke = null;
    if (input.hold) {
      if (k.sweeping && !k.stroke.done && !k.carried.length && dist(k, k.stroke.at) <= SWEEP_REACH + 0.5) [sweep, stroke] = [k.sweeping, k.stroke];
      else {
        const it = state.interaction(k);
        if (it?.kind === 'sweep' && it.ok) [sweep, stroke] = [it.target, it.stroke];
      }
    }
    k.sweeping = sweep;
    k.stroke = stroke;
    let { x: mx = 0, z: mz = 0 } = input;
    const len = Math.hypot(mx, mz);
    if (len > 0) {
      mx /= Math.max(1, len);
      mz /= Math.max(1, len);
      const dashing = k.dash > 0;
      let speed = k.def.speed * (dashing ? 2 : k.sneaking && !k.scuttle ? 0.55 : 1);
      const load = usedSlots(k);
      if (load) speed *= k.id === 'tobiah' ? 1 - load * 0.04 : 0.88;
      // Nobody sweeps at a gallop: stay with the dust.
      if (sweep) speed = Math.min(speed, sweep.sweep.speed * 1.5);
      const bx = k.x;
      const bz = k.z;
      grid.move(k, mx * speed * dt, mz * speed * dt, k.def.radius, k.id);
      k.dir = Math.atan2(mz, mx);
      k.moving = Math.hypot(k.x - bx, k.z - bz) > speed * dt * 0.2;
      // Creaky boards and loose stones give away everyone but the little one, even sneaking.
      if (k.moving && k.id !== 'neri' && grid.at(Math.floor(k.x), Math.floor(k.z)) === '*') {
        k.creakTimer = (k.creakTimer || 0) - dt;
        if (k.creakTimer <= 0) {
          k.creakTimer = 0.4;
          makeNoise(k.x, k.z, k.sneaking ? 2 : 3.6, 'work');
          emit('sound', { name: 'creak', x: k.x, z: k.z });
        }
      }
      // Footsteps: sneaking and dashing are silent.
      if (k.moving && !k.sneaking && !k.scuttle && !dashing && !sweep) {
        k.stepTimer -= dt;
        if (k.stepTimer <= 0) {
          k.stepTimer = 0.45;
          const loud = STEP_REACH * k.def.noise * (load ? 1.2 : 1);
          if (!grid.isHideout(k.x, k.z)) makeNoise(k.x, k.z, loud, 'step');
          emit('sound', { name: 'step', surface: grid.at(Math.floor(k.x), Math.floor(k.z)), heavy: k.def.noise > 1 });
        }
      }
    }
    if (sweep) {
      k.working = true;
      if (dist(k, stroke.at) <= SWEEP_REACH && touches(k, stroke.at)) {
        const step = pushDust(sweep, stroke, dt);
        if (step === 'done') finish(sweep);
        else if (step) {
          const left = heaps(sweep.sweep).length;
          toast(step === 'stage' ? 'Good. Now sweep the pile onward.' : `${stroke.out ? 'Out it goes!' : 'Into the pile!'} ${left} more to sweep.`);
          emit('sound', { name: 'drop' });
          emit('step', { id: sweep.id, x: k.x, z: k.z });
        }
        if (step) k.sweeping = k.stroke = null;
        k.sweepNoise = (k.sweepNoise || 0) - dt;
        if (k.sweepNoise <= 0) {
          k.sweepNoise = 0.8;
          makeNoise(k.x, k.z, sweep.def.noise, 'work');
          emit('sound', { name: 'sweep' });
        }
      }
    } else if (input.hold && !k.moving) {
      const it = state.interaction(k);
      if (it?.hold && it.ok && it.kind !== 'sweep') {
        k.working = true;
        const t = it.target;
        if (it.kind === 'lock') {
          t.progress += dt / LOCK_TIME;
          if (t.progress >= 1) {
            t.open = true;
            for (let i = 0; i < t.w; i++) for (let j = 0; j < t.d; j++) grid.unlock(t.x + i, t.z + j);
            emit('sound', { name: 'unlock' });
            toast('Click! The lock is open.');
          }
        } else {
          t.progress = Math.min(1, t.progress + dt / t.def.time);
          if (t.progress >= 1) finish(t);
        }
        workNoise(k, dt, it.kind === 'lock' ? 1.8 : t.def.noise, it.kind === 'lock' ? 'Pick' : t.def.verb);
      }
    }
  }

  function updateDecoys(dt) {
    for (const d of state.decoys) {
      if (d.flight > 0) {
        d.flight -= dt;
        if (d.flight <= 0) {
          if (d.kind === 'pebble') makeNoise(d.x, d.z, 7.5, 'clatter');
          else {
            for (const n of state.npcs) {
              if (n.def.kind === 'dog' && dist(n, d) < 10) {
                Object.assign(n, { state: 'eat', goal: { x: d.x, z: d.z }, timer: 9, suspicion: 0, seeing: null, path: null });
                d.eater = n;
              }
            }
            // The dog is busy with the fig by now, so only people turn at the plop.
            makeNoise(d.x, d.z, 3.5, 'step');
          }
        }
        continue;
      }
      d.life -= dt;
      if (d.kind === 'rattle' && d.rings > 0) {
        d.timer -= dt;
        if (d.timer <= 0) {
          d.rings--;
          d.timer = 0.9;
          makeNoise(d.x, d.z, 8.5, 'clatter');
          emit('sound', { name: 'clack' });
        }
      }
      if (d.eater && dist(d.eater, d) < 1) d.life = Math.min(d.life, d.eater.timer);
    }
    state.decoys = state.decoys.filter((d) => d.flight > 0 || d.life > 0);
  }

  // Dogs listen as well as look.
  function updateListening(dt) {
    if (state.grace > 0) return;
    for (const n of state.npcs) {
      for (const k of kids) {
        const result = listen(n, grid, k, dt);
        if (result === 'ears') {
          emit('sound', { name: 'huh' });
          if (!state.dogTold) { state.dogTold = true; toast('The dog hears feet in its circle, even sneaking. Stop still, or go round.'); }
        } else if (result === 'bark') {
          bark(n, k.x, k.z);
        }
      }
    }
  }

  function updateWatching(dt) {
    for (const n of state.npcs) {
      let best = null;
      let bestRate = 0;
      if (state.grace <= 0) {
        for (const k of kids) {
          const strength = visibility(n, grid, k);
          if (!strength) continue;
          const rate = noticeRate(strength, k);
          if (rate > bestRate) { best = k; bestRate = rate; }
        }
      }
      n.seeing = best;
      if (best) {
        // A first glimpse is a double take: they freeze and blink, the child ducks, and only then
        // does suspicion start to rise.
        if (!n.take && !n.committed && n.state !== 'hunt' && n.unseen > 0.8) {
          beginTake(n, best);
          best.duck = 0.2;
          emit('spotted', { x: best.x, z: best.z, npc: n.id, dog: n.def.kind === 'dog' });
          emit('sound', { name: 'question', x: n.x, z: n.z });
        }
        const before = n.suspicion;
        n.unseen = 0;
        if (!n.take) {
          // Having looked twice and still seeing the child, they are sure within about a second.
          n.suspicion = Math.min(1, n.suspicion + (n.committed ? Math.max(bestRate, 0.8) : bestRate) * dt);
          if (before < 0.22 && n.suspicion >= 0.22 && !n.committed) emit('sound', { name: 'huh' });
        }
        if (n.suspicion >= 1 && !n.take) {
          if (n.def.kind === 'dog') {
            bark(n, best.x, best.z);
          } else {
            caught(n, best);
            return;
          }
        }
      }
      // A soldier sure of a child shouts, and everyone within hearing comes running.
      if (raisesAlarm(n) && n.committed && n.seeing && !n.take && state.time - (n.alarmed ?? -99) > 14) {
        n.alarmed = state.time;
        emit('sound', { name: 'shout', x: n.x, z: n.z });
        makeNoise(n.seeing.x, n.seeing.z, 9, 'bark', n);
        toast(`${n.def.name} calls out the watch!`);
      }
      // A guard who has come up to a hiding place looks inside.
      if (n.peek) {
        const hider = n.peek.occupant;
        n.peek = null;
        if (hider && state.grace <= 0) { caught(n, hider); return; }
      }
      // Walking up to the hiding place they watched you enter.
      const known = n.knownHide;
      if (known && state.grace <= 0 && dist(n, known) < 1.1) {
        const k = known.hide.occupant;
        n.knownHide = null;
        if (k) { caught(n, k); return; }
      }
    }
  }

  state.update = (dt, input = {}) => {
    if (state.over) return;
    state.grace = Math.max(0, state.grace - dt);
    for (const k of kids) {
      k.cooldown = Math.max(0, k.cooldown - dt);
      k.dash = Math.max(0, k.dash - dt);
      k.duck = Math.max(0, k.duck - dt);
      // Dalia on top of a low wall scuttles: quiet, but in plain view, whatever the sneak button says.
      k.scuttle = k.id === 'dalia' && !k.perch && !k.hidden && grid.at(Math.floor(k.x), Math.floor(k.z)) === '=';
    }
    updateActive(active(), input, dt);
    updateGates();
    for (const l of grid.lights) if (!l.on) l.outFor += dt;
    grid.carried = state.npcs.filter((n) => n.def.lamp && !n.asleep).map((n) => ({ x: n.x, z: n.z, r: n.def.lamp }));
    if (!state.started) state.started = kids.some((k) => !grid.isHideout(k.x, k.z));
    if (state.started) state.time += dt;
    for (const item of items) {
      if (item.holder) { item.x = item.holder.x; item.z = item.holder.z; }
      // A carried animal will not keep quiet.
      if (item.noisy && item.holder) {
        item.fuss = (item.fuss ?? 1.5) - dt;
        if (item.fuss <= 0) {
          item.fuss = 3.5;
          makeNoise(item.x, item.z, item.noisy, 'work');
          emit('sound', { name: item.kind === 'hen' ? 'cluck' : 'bleat', x: item.x, z: item.z });
        }
      } else if (STRAY[item.kind] && !item.holder && !item.placed && !item.waiting && !item.task.done) {
        // Loose animals keep up their own small noise: hens cluck all the time, lambs call now and then.
        const voice = STRAY[item.kind];
        item.murmur = (item.murmur ?? (item.uid * 0.9) % voice.gap) - dt;
        if (item.murmur <= 0) {
          item.calls = (item.calls || 0) + 1;
          item.murmur = voice.gap * (0.7 + ((item.uid * 7 + item.calls * 3) % 7) / 10);
          if (state.started) makeNoise(item.x, item.z, voice.radius, 'work');
          emit('sound', { name: voice.sound, x: item.x, z: item.z });
        }
      }
      if (item.warmLeft !== null && !item.placed) {
        item.warmLeft -= dt;
        if (item.warmLeft <= 0) {
          if (item.holder) item.holder.carried.splice(item.holder.carried.indexOf(item), 1);
          Object.assign(item, { holder: null, x: item.home.x, z: item.home.z, dropped: false, warmLeft: null });
          toast(item.kind === 'lamb' ? `The ${item.name} wriggled free and ran back where it started.` : `Too slow. A fresh ${item.name} waits where it started.`);
          emit('sound', { name: 'no' });
        }
      }
    }
    updateDecoys(dt);
    for (const n of state.npcs) {
      updateNpc(n, grid, dt);
      if (n.shout) { n.shout = false; emit('sound', { name: 'huh', x: n.x, z: n.z }); }
    }
    updateListening(dt);
    // Say once what a raised ear means.
    if (!state.heardTold && state.npcs.some((n) => n.heard > 0 && n.def.kind !== 'dog')) {
      state.heardTold = true;
      toast('Heard! They are coming to look. Sneak to walk silently.');
    }
    const before = state.caughtCount;
    updateWatching(dt);
    // A catch is shown first; the way out is judged on the next step.
    if (!state.over && state.caughtCount === before) checkEscape();
  };

  return state;
}
