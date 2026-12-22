// Badges over the places that matter, and pointers at the edge of the view for the ones off screen.
// The badge's shape says what to do there: round with a ring = hold, square = tap to pick up,
// dashed blue = a drop-off, a ring that empties = something on the clock.
import { taskIcon, itemIcon, pic } from './icons.js?v=5e51009';
import { heaps } from '../sim/sweep.js?v=5e51009';

const PING_TIME = 4.5; // seconds the words stay up after picking a chore from the list
const EDGE = 26;

const mid = (t) => ({ x: t.x + 0.5, z: t.z + 0.5 });

export function createGuides(layer) {
  const nodes = new Map(); // key -> element
  let wordsUntil = 0;

  function node(key) {
    let n = nodes.get(key);
    if (!n) {
      n = document.createElement('div');
      n.innerHTML = '<i></i><span></span><em></em>';
      layer.append(n);
      nodes.set(key, n);
    }
    return n;
  }

  // Everything worth marking right now: {key, x, y, z, kind, icon, label, live, progress}
  function targets(game) {
    const out = [];
    const me = game.active();
    for (const task of game.tasks) {
      if (task.done) continue;
      const { def } = task;
      const found = game.picked === task.id;
      // Words only for a moment after picking; the badges stay as long as the chore is picked.
      const fresh = found && performance.now() < wordsUntil;
      const first = found ? game.waitingOn(task) : null;
      const words = fresh ? (first ? `First: ${first.def.short}` : def.short) : '';
      const icon = taskIcon(def);
      if (task.sweep) {
        if (!found && !game.canWork(task) && me.sweeping !== task) continue;
        heaps(task.sweep).forEach((s, i) => {
          // While a heap is being swept, call out where it is going.
          if (me.stroke === s) out.push({ key: `t${task.id}`, ...mid({ x: s.to[0], z: s.to[1] }), y: 1.1, kind: 'drop', icon: s.out ? pic('door', '🚪') : pic('pile', '🧹'), live: true, label: s.out ? 'Out here' : 'To this pile' });
          else out.push({ key: `s${task.id}.${task.sweep.stage}.${i}`, ...s.at, y: 1.15, kind: 'hold', icon, live: fresh, found, label: i ? '' : words, progress: s.along / s.length });
        });
      } else if (def.type === 'work') {
        if (me.perch?.task !== task && (found || game.canWork(task))) def.at.forEach((spot, i) => out.push({ key: `w${task.id}${i}`, ...mid(spot), y: 1.7, kind: 'hold', icon, found, label: words, progress: task.progress }));
      } else {
        const mine = me.carried.filter((it) => it.task === task);
        for (const it of game.items) {
          if (it.task !== task || it.holder || it.placed || it.waiting || (!found && !game.canTake(it))) continue;
          out.push({ key: `i${it.uid}`, x: it.x, z: it.z, y: 1.15, kind: 'tap', icon: itemIcon(it.kind, def.warm), found, label: words });
        }
        if (!mine.length && !found) continue;
        // Each distinct drop-off gets its own badge (a matching chore has several).
        const spots = new Map();
        for (const it of (def.items || [])) { const d = it.dest || def.dest; spots.set(`${d.x},${d.z}`, d); }
        for (const d of spots.values()) {
          const here = mine.filter((it) => { const q = game.destOf(it); return q.x === d.x && q.z === d.z; });
          if (spots.size > 1 && !here.length && !found) continue;
          const label = here.length ? `Drop ${here.length > 1 ? `all ${here.length}` : here[0].name} here` : fresh ? (spots.size > 1 ? d.name : `${def.short} goes here`) : '';
          out.push({ key: `d${task.id}.${d.x},${d.z}`, ...mid(d), y: 1.5, kind: 'drop', icon, live: !!here.length || fresh, found, label });
        }
      }
    }
    // A countdown over whoever carries something on the clock, or over it where it was left.
    for (const it of game.items) {
      if (it.warmLeft === null || it.placed || it.task.done || it.holder?.hidden) continue;
      const k = it.holder;
      // With several loads on one carrier, show the one closest to running out.
      if (k && game.items.some((o) => o.holder === k && o.warmLeft !== null && o.warmLeft < it.warmLeft)) continue;
      out.push({ key: `c${it.uid}`, x: k ? k.x : it.x, z: k ? k.z : it.z, y: k ? 2.3 : 1.1, kind: 'timer', icon: itemIcon(it.kind, it.task.def.warm), live: it.warmLeft < 10,
        progress: it.warmLeft / (it.span || it.task.def.warm) });
    }
    if (me.id === 'tirzah') {
      game.doors.forEach((d, i) => {
        if (!d.open && !d.barred) out.push({ key: `l${i}`, x: d.x + d.w / 2, z: d.z + d.d / 2, y: 1.9, kind: 'hold', icon: pic('lockpick', '🗝️'), progress: d.progress });
      });
    }
    // The heavy gate, for the one strong enough to hold it.
    if (me.def.canCarry.includes('heavy') && !me.lifting) {
      const near = [];
      game.map.rows.forEach((row, z) => [...row].forEach((c, x) => { if (c === 'D') near.push({ x: x + 0.5, z: z + 0.5 }); }));
      if (near.length) out.push({ key: 'lift', x: near.reduce((s, p) => s + p.x, 0) / near.length, z: near.reduce((s, p) => s + p.z, 0) / near.length, y: 1.9, kind: 'tap', icon: pic('strong', '💪') });
    }
    // Lamps that can be put out, when the child is close.
    if (game.grid.dark) {
      game.grid.lights.forEach((l, i) => {
        if (l.on && !l.fixed && Math.hypot(l.x + 0.5 - me.x, l.z + 0.5 - me.z) < 3.2) out.push({ key: `p${i}`, x: l.x + 0.5, z: l.z + 0.5, y: 1.7, kind: 'tap', icon: pic('snuff', '💨') });
      });
    }
    if (game.escaping) {
      const home = game.map.start;
      const x = home.reduce((s, p) => s + p[0] + 0.5, 0) / home.length;
      const z = home.reduce((s, p) => s + p[1] + 0.5, 0) / home.length;
      out.push({ key: 'exit', x, z, y: 1.6, kind: 'exit', icon: pic('home', '🏠'), live: !game.isOut(me), label: 'Way out' });
    }
    return out;
  }

  return {
    // Pick a chore to be shown where all of it is; pick it again to put it away.
    pick(game, id) {
      game.picked = game.picked === id ? null : id;
      wordsUntil = performance.now() + PING_TIME * 1000;
    },
    clear() {
      layer.innerHTML = '';
      nodes.clear();
    },
    update(game, view) {
      const w = layer.clientWidth;
      const h = layer.clientHeight;
      const used = new Set();
      if (game.tasks.some((t) => t.id === game.picked && t.done)) game.picked = null;
      // Keep edge pointers clear of any message along the top.
      const message = layer.parentElement.querySelector('#toasts');
      const over = view.inset.top;
      const under = view.inset.bottom;
      const top = Math.max(over, message?.offsetHeight ? message.offsetTop + message.offsetHeight : 0) + EDGE;
      const centre = (over + h - under) / 2;
      const tall = (h - under - over) / 2;
      for (const t of targets(game)) {
        const p = view.toScreen(t.x, t.y, t.z);
        // Only what you are heading for gets a pointer when it is out of sight or under the controls.
        const wanted = t.live || t.found;
        const off = p.x < 8 || p.x > w - 8 || p.y < (wanted ? over : 8) || p.y > h - (wanted ? under : 8);
        if (off && !wanted) continue;
        const n = node(t.key);
        used.add(t.key);
        let { x, y } = p;
        let turn = 0;
        if (off) {
          // Slide along the line from the middle of the view to the edge.
          const dx = p.x - w / 2;
          const dy = p.y - centre;
          const k = Math.min((w / 2 - EDGE) / Math.abs(dx || 1), (tall - EDGE) / Math.abs(dy || 1));
          x = w / 2 + dx * k;
          y = centre + dy * k;
          turn = Math.atan2(dy, dx);
          y = Math.max(y, top);
        }
        const cls = `guide ${t.kind}${t.live ? ' live' : ''}${off ? ' off' : ''}`;
        if (n.className !== cls) n.className = cls;
        n.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        n.style.setProperty('--turn', `${turn}rad`);
        n.style.setProperty('--p', `${Math.round((t.progress || 0) * 360)}deg`);
        const [icon, text] = n.children;
        if (icon.dataset.k !== t.icon) { icon.innerHTML = t.icon; icon.dataset.k = t.icon; }
        const label = off ? '' : t.label || '';
        if (text.textContent !== label) text.textContent = label;
        // Keep the words inside the view.
        const half = text.offsetWidth / 2;
        const shift = label ? Math.max(half + 4 - x, Math.min(0, w - half - 4 - x)) : 0;
        text.style.marginLeft = `${shift}px`;
      }
      for (const [key, n] of nodes) {
        if (!used.has(key)) { n.remove(); nodes.delete(key); }
      }
    },
  };
}
