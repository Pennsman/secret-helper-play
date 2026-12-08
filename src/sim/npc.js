// The people (and dog): routines, sight, hearing and suspicion. Pure logic.
import { live, placeAt } from './life.js?v=148b6ed';
import { patience } from './search.js?v=148b6ed';

const TAU = Math.PI * 2;
export const angleDiff = (a, b) => ((((a - b) % TAU) + TAU * 1.5) % TAU) - Math.PI;

export function createNpc(id, def) {
  const first = def.route[0];
  return {
    id, def,
    x: first.x + 0.5, z: first.z + 0.5, dir: (first.face * Math.PI) / 180,
    stop: 0, waited: 0, path: null, pathAge: 0,
    state: 'routine', // routine | look | investigate | search | hunt | eat | relight | lampcheck
    take: null, // a double take at a first sighting: {t, x, z}
    committed: false, // looked twice and still sees the kid: now closing in
    more: [], // further spots to look at after this one
    plan: [], // a hunt's spots, each {x, z} or {x, z, hide}
    peek: null, // a hiding place they have just walked up to
    timer: 0, goal: null,
    suspicion: 0, unseen: 9, seeing: null, knownHide: null,
    asleep: !!def.nap, napTimer: def.nap ? def.nap.sleep : 0,
    moving: false, stuck: 0,
    heard: 0, // seconds left showing that a sound reached them
    pause: 0, // a moment of surprise before setting off to look
    stirred: 0, // a sleeper who has heard one soft sound
    waking: 0, // seconds left of groggy waking: standing still, not yet seeing anything
    listen: 0, // a dog's attention to something moving close by
    act: null, // what they are busy with at a stop: {name, face, left}
    beat: 0, aside: null, asideStop: -1,
  };
}

function turnTo(n, angle, dt, speed = 5) {
  const d = angleDiff(angle, n.dir);
  n.dir += Math.max(-speed * dt, Math.min(speed * dt, d));
}

// Walk toward a point along a path. Returns true on arrival.
function walk(n, grid, tx, tz, speed, dt) {
  const goal = grid.nearestOpen(tx, tz);
  if (!goal) return true;
  if (Math.hypot(goal.x - n.x, goal.z - n.z) < 0.15) { n.path = null; return true; }
  n.pathAge += dt;
  if (!n.path || n.path.key !== `${goal.x},${goal.z}` || n.pathAge > 3) {
    const points = grid.path(n.x, n.z, goal.x, goal.z);
    if (!points) return true;
    // Skip the first tile centre if walking to it would mean turning back.
    if (points.length > 1) points.shift();
    n.path = { key: `${goal.x},${goal.z}`, points };
    n.pathAge = 0;
  }
  const next = n.path.points[0];
  if (!next) return true;
  const dx = next.x - n.x;
  const dz = next.z - n.z;
  const d = Math.hypot(dx, dz);
  const step = speed * dt;
  if (d <= step) {
    n.x = next.x; n.z = next.z;
    n.path.points.shift();
  } else {
    n.x += (dx / d) * step; n.z += (dz / d) * step;
  }
  if (d > 0.01) turnTo(n, Math.atan2(dz, dx), dt, 7);
  n.moving = true;
  return false;
}

const NOTICE_AFTER = 1.2; // seconds a lamp must have been out before someone looking at it takes it in

// Is this spot in plain view of the person: in range, in front of them, and not behind anything?
function canSee(n, grid, x, z) {
  const d = Math.hypot(x - n.x, z - n.z);
  if (d > n.def.range) return false;
  if (d > 1.25 && Math.abs(angleDiff(Math.atan2(z - n.z, x - n.x), n.dir)) > (n.def.fov * Math.PI) / 360) return false;
  return grid.sees(n.x, n.z, x, z, false);
}

// How well can this person see this kid right now? 0 = not at all.
export function visibility(n, grid, kid) {
  if (n.asleep || n.waking > 0 || n.state === 'eat' || kid.hidden || grid.isHideout(kid.x, kid.z)) return 0;
  if (grid.at(Math.floor(kid.x), Math.floor(kid.z)) === 'o') return 0;
  // A child up on a ledge is seen as if standing at its foot, and cannot duck.
  const at = kid.perch ? kid.perch.from : kid;
  const sneaking = kid.sneaking && !kid.perch && !kid.scuttle;
  const dx = at.x - n.x;
  const dz = at.z - n.z;
  const d = Math.hypot(dx, dz);
  // Shadow is cover, like a table or a bush: a child standing there can still be seen, but one
  // sneaking is never seen, however close. Only lamplight shows a sneaker.
  if (grid.dark && sneaking && !grid.lit(at.x, at.z)) return 0;
  const range = n.def.range;
  if (d > range) return 0;
  // Leaves hide a child from all but someone right beside them.
  if (grid.at(Math.floor(at.x), Math.floor(at.z)) === '"' && d > 1) return 0;
  const near = d < (sneaking ? 0.8 : 1.25);
  if (!near && Math.abs(angleDiff(Math.atan2(dz, dx), n.dir)) > (n.def.fov * Math.PI) / 360) return 0;
  const vaulting = grid.at(Math.floor(kid.x), Math.floor(kid.z)) === '=';
  if (grid.at(Math.floor(at.x), Math.floor(at.z)) !== '"' && !grid.sees(n.x, n.z, at.x, at.z, sneaking && !vaulting)) return 0;
  return near ? 1.4 : 1.15 - 0.75 * (d / range);
}

// Suspicion gained per second while a kid is in view.
export function noticeRate(strength, kid) {
  let rate = strength * 0.85;
  if (kid.sneaking && !kid.perch && !kid.scuttle) rate *= 0.55;
  if (kid.perch) rate *= 1.15;
  if (!kid.moving) rate *= 0.8;
  if (kid.carried.length) rate *= 1.4;
  if (kid.working) rate *= 1.7;
  if (!kid.active) rate *= 0.35;
  return rate;
}

export const STEP_REACH = 3; // how far an ordinary walking footstep carries
export const WALL_MUFFLE = 1.8; // tiles of reach lost to each wall
const DOG_EARS = 3.3;

// The circle a listener hears into: any sound whose ring touches it is heard. Wide for dogs,
// wider than a body for the keen-eared, and smaller while asleep.
export function earsOf(n) {
  const size = n.def.ears ?? (n.def.kind === 'dog' ? DOG_EARS : 0.35 + Math.max(0, n.def.hearing - 1) * 3);
  return size * (n.asleep ? 0.6 : 1);
}

// Does something reaching `reach` tiles from (x, z) get as far as (tx, tz)? Walls eat into it.
export function carries(grid, x, z, tx, tz, reach) {
  const d = Math.hypot(tx - x, tz - z);
  return d <= reach && d <= reach - grid.wallsBetween(x, z, tx, tz) * WALL_MUFFLE;
}

// Waking up is not instant: a groggy moment (the cone blinks) in which the kid can slip away or drop into a sneak.
export const WAKE_TIME = 1.5;
export function wakeUp(n) {
  n.asleep = false;
  n.stirred = 0;
  n.waking = WAKE_TIME;
  n.take = null;
  n.path = null;
}

export const TAKE_TIME = 0.75; // the double take: eyes blinking, cone fixed on the place they saw movement

// A first glimpse of a kid: stop, snap round to where they are, blink. No suspicion yet.
export function beginTake(n, kid) {
  n.take = { t: TAKE_TIME, x: kid.x, z: kid.z };
  n.committed = false;
  n.path = null;
  n.suspicion = Math.max(n.suspicion, 0.23);
}

// The blink is over: still in the cone means sure (a dog goes straight to the chase), gone means
// they go to look where it was.
function endTake(n) {
  const { x, z } = n.take;
  n.take = null;
  if (n.seeing) {
    n.committed = true;
    n.goal = { x: n.seeing.x, z: n.seeing.z };
    if (n.def.kind === 'dog') n.suspicion = 1;
    else {
      n.suspicion = Math.max(n.suspicion, 0.3);
      n.state = 'investigate';
      n.timer = 10;
    }
  } else {
    n.suspicion = Math.max(n.suspicion, 0.4);
    startLooking(n, x, z);
    n.pause = 0.2;
  }
}

function startLooking(n, x, z) {
  // Already on the way somewhere: change course without stopping to wonder again.
  if (n.state !== 'investigate') n.pause = n.def.kind === 'dog' ? 0.25 : 0.55;
  n.goal = { x, z };
  n.state = 'investigate';
  n.timer = 12;
  n.path = null;
}

// A child stirring inside a dog's circle, however softly. Returns 'ears' as it pricks up,
// 'bark' when it is sure.
export function listen(n, grid, kid, dt) {
  if (n.def.kind !== 'dog' || n.state === 'eat' || kid.hidden || grid.isHideout(kid.x, kid.z)) return null;
  const noisy = kid.carried.some((it) => it.noisy);
  if (!kid.moving && !kid.working && !noisy) return null;
  if (!carries(grid, n.x, n.z, kid.x, kid.z, earsOf(n) * (kid.id === 'neri' ? 0.65 : 1))) return null;
  const before = n.listen;
  n.listening = true;
  n.heard = Math.max(n.heard, 0.4);
  n.listen = Math.min(1, n.listen + dt * (kid.sneaking && !noisy ? 0.9 : 2));
  if (n.listen >= 1) {
    n.listen = 0.5;
    n.asleep = false;
    startLooking(n, kid.x, kid.z);
    return 'bark';
  }
  if (n.listen >= 0.2 && !n.asleep) {
    n.goal = { x: kid.x, z: kid.z };
    if (n.state === 'routine') { n.state = 'look'; n.timer = 1.6; n.path = null; }
  }
  return before < 0.2 && n.listen >= 0.2 ? 'ears' : null;
}

// A sound. Returns true if it reached this listener.
export function hear(n, grid, noise) {
  if (n.state === 'eat') return false;
  if (!carries(grid, noise.x, noise.z, n.x, n.z, noise.radius + earsOf(n))) return false;
  n.heard = 1.6;
  const loud = noise.kind === 'clatter' || noise.kind === 'bark';
  if (n.asleep) {
    // One soft sound makes a sleeper stir; another soon after, or a loud one, wakes them.
    if (!loud && n.stirred <= 0) {
      n.stirred = 4;
      return true;
    }
    // Footsteps a moment apart are one disturbance, not two.
    if (!loud && n.stirred > 3.2) return true;
    n.napTimer = n.def.nap.wake;
    wakeUp(n);
    n.suspicion = Math.max(n.suspicion, 0.3);
    return true;
  }
  // Still groggy: the sound is only a blur.
  if (n.waking > 0) return true;
  // Somebody already closing in on a child they can see is not put off.
  if (n.suspicion > 0.55 && n.seeing) return true;
  n.suspicion = Math.max(n.suspicion, loud ? 0.45 : 0.3);
  if (noise.kind === 'meow') {
    n.goal = { x: noise.x, z: noise.z };
    if (n.state !== 'investigate' && n.state !== 'search') { n.state = 'look'; n.timer = 2.4; n.path = null; }
  } else {
    startLooking(n, noise.x, noise.z);
  }
  return true;
}

export function updateNpc(n, grid, dt) {
  n.moving = false;
  n.stirred = Math.max(0, n.stirred - dt);
  if (n.waking > 0) n.waking = Math.max(0, n.waking - dt);
  n.unseen += dt;
  n.heard = Math.max(0, n.heard - dt);
  if (!n.listening) n.listen = Math.max(0, n.listen - dt * 0.4);
  n.listening = false;
  if (n.state !== 'routine' || n.asleep) n.act = null;
  // Somebody who has looked twice stays wary through the whole search that follows.
  const wary = n.state === 'investigate' || n.state === 'search' || n.state === 'hunt';
  if (n.unseen > 1.2 && (!wary || n.unseen > 4)) n.suspicion = Math.max(0, n.suspicion - dt * (wary ? 0.08 : 0.16));
  if (n.unseen > 6) n.committed = false;

  if (n.def.nap && n.state === 'routine') {
    n.napTimer -= dt;
    const seat = n.def.route[0];
    const seated = Math.hypot(n.x - seat.x - 0.5, n.z - seat.z - 0.5) < 0.3;
    if (n.napTimer <= 0 && (n.asleep || seated)) {
      if (n.asleep) wakeUp(n); else n.asleep = true;
      n.napTimer = n.asleep ? n.def.nap.sleep : n.def.nap.wake;
    }
  }
  if (n.asleep) { n.take = null; return; }
  // Groggy: stand still, see nothing, until the blinking stops.
  if (n.waking > 0) { n.act = null; return; }

  if (n.take) {
    turnTo(n, Math.atan2(n.take.z - n.z, n.take.x - n.x), dt, 20);
    n.take.t -= dt;
    if (n.take.t <= 0) endTake(n);
    return;
  }

  if (n.seeing && n.suspicion > 0.22) {
    // Eyes follow the kid; past halfway they come over for a closer look.
    const k = n.seeing;
    n.goal = { x: k.x, z: k.z };
    if (n.suspicion > 0.55 || n.committed) {
      n.state = 'investigate';
      n.timer = 10;
      n.more = [];
      n.pause = 0;
    } else {
      turnTo(n, Math.atan2(k.z - n.z, k.x - n.x), dt, 3);
      return;
    }
  }

  const speed = n.def.speed;
  if (n.state === 'eat') {
    if (n.goal && !walk(n, grid, n.goal.x, n.goal.z, speed * 1.4, dt)) return;
    n.timer -= dt;
    if (n.timer <= 0) n.state = 'routine';
  } else if (n.state === 'look') {
    turnTo(n, Math.atan2(n.goal.z - n.z, n.goal.x - n.x), dt, 4);
    n.timer -= dt;
    if (n.timer <= 0) n.state = 'routine';
  } else if (n.state === 'relight') {
    const lamp = n.lamp;
    if (lamp.on) { n.state = 'routine'; return; }
    if (walk(n, grid, lamp.x + 0.5, lamp.z + 0.5, speed, dt)) {
      turnTo(n, Math.atan2(lamp.z + 0.5 - n.z, lamp.x + 0.5 - n.x), dt, 5);
      // No way to the lamp: give up on it for a while.
      if (Math.hypot(lamp.x + 0.5 - n.x, lamp.z + 0.5 - n.z) > 1.7) { lamp.outFor = -30; n.state = 'routine'; return; }
      n.timer -= dt;
      if (n.timer <= 0) { Object.assign(lamp, { on: true, outFor: 0, called: false, looked: false }); n.state = 'routine'; }
    }
  } else if (n.state === 'lampcheck') {
    // Someone has seen a dark lamp: they walk over, look it over, and shout for the lamplighter if there is one.
    const lamp = n.lamp;
    if (lamp.on) { n.state = 'routine'; return; }
    if (n.lampPhase === 0) {
      n.timer -= dt;
      if (walk(n, grid, lamp.x + 0.5, lamp.z + 0.5, speed * 1.15, dt) || n.timer <= 0) {
        if (Math.hypot(lamp.x + 0.5 - n.x, lamp.z + 0.5 - n.z) > 2.2) { lamp.looked = true; n.state = 'routine'; return; }
        Object.assign(n, { lampPhase: 1, lampT: 1.3 });
      }
    } else {
      turnTo(n, Math.atan2(lamp.z + 0.5 - n.z, lamp.x + 0.5 - n.x), dt, 5);
      n.lampT -= dt;
      if (n.lampT <= 0) {
        if (n.lampPhase === 1 && (grid.folk || []).some((m) => m.def.lighter && !m.asleep)) {
          lamp.called = true;
          n.shout = true;
          Object.assign(n, { lampPhase: 2, lampT: 1.5 });
        } else n.state = 'routine';
        lamp.looked = true;
      }
    }
  } else if (n.state === 'investigate') {
    const target = n.knownHide || n.goal;
    if (n.pause > 0) {
      n.pause -= dt;
      turnTo(n, Math.atan2(target.z - n.z, target.x - n.x), dt, 7);
      return;
    }
    n.timer -= dt;
    const arrived = walk(n, grid, target.x, target.z, speed * (n.def.kind === 'dog' ? 1.6 : 1.25), dt);
    if (arrived || n.timer <= 0) {
      n.state = 'search';
      n.span = 3.2 * patience(n);
      n.timer = n.span;
      // Looking outward from the crowd, so that searchers cover different ground.
      n.baseDir = n.fanOut ?? Math.atan2(target.z - n.z, target.x - n.x);
    }
  } else if (n.state === 'search') {
    n.timer -= dt;
    turnTo(n, n.baseDir + Math.sin((n.span - n.timer) * 2.1) * 1.5, dt, 3.5);
    if (n.timer <= 0) {
      // More ground to cover: move on to the next spot rather than stay in a huddle.
      const next = n.more.shift();
      if (next) { n.goal = next; n.state = 'investigate'; n.timer = 8; n.path = null; n.pause = 0; n.fanOut = null; }
      else { n.state = 'routine'; n.knownHide = null; n.waited = 0; n.fanOut = null; n.committed = false; }
    }
  } else if (n.state === 'hunt') {
    // Sure that a child is about: go round the open ground, and (for a guard) look into the hiding places.
    n.huntTime -= dt;
    const stop = n.plan[0];
    if (!stop || n.huntTime <= 0) { n.state = 'routine'; n.plan = []; n.committed = false; n.waited = 0; return; }
    if (n.looking > 0) {
      n.looking -= dt;
      turnTo(n, n.baseDir + Math.sin(n.looking * 2.6) * 1.6, dt, 4);
      if (n.looking <= 0) n.plan.shift();
    } else if (walk(n, grid, stop.x, stop.z, speed * 1.2, dt)) {
      if (stop.hide) { n.peek = stop.hide; n.plan.shift(); } // game.js finds whoever is inside
      else { n.looking = 1.3 * patience(n); n.baseDir = n.dir; }
    }
  } else {
    if (n.def.lighter) {
      // The lamplighter goes to a lamp he can see is out, or one someone has called out to him.
      const taken = (l) => l.claimed && l.claimed !== n && l.claimed.state === 'relight' && l.claimed.lamp === l;
      const out = grid.lights.filter((l) => !l.on && !l.fixed && !taken(l) && (l.called || (l.outFor > NOTICE_AFTER && canSee(n, grid, l.x + 0.5, l.z + 0.5))))
        .sort((a, b) => Math.hypot(a.x - n.x, a.z - n.z) - Math.hypot(b.x - n.x, b.z - n.z))[0];
      if (out) {
        Object.assign(n, { state: 'relight', lamp: out, timer: 1.8, path: null });
        out.claimed = n;
        return;
      }
    } else if (n.def.kind !== 'dog') {
      // Anyone else who sees a dark lamp goes to look at it.
      const seen = grid.lights.find((l) => !l.on && !l.fixed && !l.looked && l.outFor > NOTICE_AFTER
        && !(l.inspector && l.inspector !== n && l.inspector.state === 'lampcheck') && canSee(n, grid, l.x + 0.5, l.z + 0.5));
      if (seen) {
        Object.assign(n, { state: 'lampcheck', lamp: seen, timer: 8, lampPhase: 0, lampT: 0, path: null });
        seen.inspector = n;
        return;
      }
    }
    const s = n.def.route[n.stop];
    const spot = placeAt(n, grid, s);
    if (walk(n, grid, spot.x + 0.5, spot.z + 0.5, speed, dt)) {
      n.waited += dt;
      turnTo(n, live(n, grid, s, dt), dt, 3);
      if (n.waited >= s.wait) {
        n.waited = 0;
        n.stop = (n.stop + 1) % n.def.route.length;
        n.act = null;
        n.asideStop = -1;
      }
    } else n.act = null;
  }
}
