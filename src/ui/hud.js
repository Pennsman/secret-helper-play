// The in-mission overlay (chores, kids, touch controls, suspicion marks) and the panel that menus appear in.
import { HEARTS } from '../sim/game.js?v=2af3a41';
import { badge, clockText } from './menus.js?v=2af3a41';
import { createGuides } from './guides.js?v=2af3a41';
import { taskIcon, itemIcon, actionIcon, abilityIcon, handIcon, pic } from './icons.js?v=2af3a41';
import { createCelebrate } from './celebrate.js?v=2af3a41';
import { settings, buzz } from './settings.js?v=2af3a41';

const el = (html) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstChild;
};

// Which kids are needed for a chore, if not just anyone.
const needs = (task, game) => (task.def.needs || task.def.who || []).filter((id) => game.kids.some((k) => k.id === id)).map(badge).join('');

// The word on the action button.
const VERB = { pickup: 'Pick up', drop: 'Put down', deliver: 'Deliver', hide: 'Hide', unhide: 'Climb out', lock: 'Pick lock', climb: 'Climb up', down: 'Hop down', snuff: 'Snuff', lift: 'Lift gate', letgo: 'Let go' };

// The big button: a picture, what it does, and whether to tap or hold.
function face(it) {
  if (!it) return `<b>${handIcon()}</b>`;
  const task = it.kind === 'work' || it.kind === 'sweep' ? it.target : it.target?.task;
  const picture = actionIcon(it.kind) || (it.kind === 'pickup' ? itemIcon(it.target.kind, it.target.task?.def.warm) : task ? taskIcon(task.def) : handIcon());
  const word = VERB[it.kind] || task.def.verb.split(' ')[0];
  return `<b>${picture}</b><span>${word}</span>${it.ok && it.hold ? '<small>hold</small>' : ''}`;
}

const HEART = '<svg viewBox="0 0 24 22"><path d="M12 21C5 15.500 1.500 12 1.500 7.300 1.500 4 4 1.500 7 1.500c2 0 3.900 1.100 5 3 1.100-1.900 3-3 5-3 3 0 5.500 2.500 5.500 5.800C22.500 12 19 15.500 12 21z"/></svg>';
const SHOE = '<svg class="shoe" viewBox="0 0 40 40"><g fill="currentColor"><ellipse cx="13" cy="23" rx="5" ry="7.500"/><ellipse cx="13.500" cy="34" rx="3.600" ry="3.400"/><ellipse cx="27" cy="11" rx="5" ry="7.500"/><ellipse cx="26.500" cy="22" rx="3.600" ry="3.400"/></g></svg>';

export function createHud(root, actions) {
  root.innerHTML = '';
  const play = el(`<div id="play" hidden>
    <div id="field"><div id="guides"></div><div id="marks"></div></div>
    <div id="shade"></div>
    <header id="top">
      <div class="hudrow">
        <div id="vitals"><span id="hearts" aria-label="Hearts">${HEART.repeat(HEARTS)}</span><span id="time"></span></div>
        <button id="pause" data-act="help" title="Pause (Esc)" aria-label="Pause"><i></i><i></i></button>
      </div>
      <ul id="chores"></ul>
      <div id="toasts" aria-live="polite"></div>
    </header>
    <footer id="bottom">
      <div id="prompt"><span></span></div>
      <nav id="kids"></nav>
      <div id="pad">
        <div id="zone" aria-label="Move"><div id="stick"><i></i></div></div>
        <div id="hands">
          <button id="trick"><b></b><span></span></button>
          <button id="sneak"><b>${SHOE}</b><span>Sneak</span></button>
          <button id="act"></button>
        </div>
      </div>
    </footer>
  </div>`);
  const screen = el('<div id="screen" hidden></div>');
  const iris = el('<div id="iris" hidden></div>');
  root.append(play, screen, iris);

  const $ = (s) => play.querySelector(s);
  let kidButtons = [];
  const marks = [];
  let lastChores = '';
  let lastFace = '';
  let lastSeen = '';
  let insets = [0, 0];
  let playing = null; // the game on screen
  const guides = createGuides($('#guides'));
  const party = createCelebrate(root);
  const rows = new Map(); // task id -> its row in the chore list
  const cheers = new Map(); // task id -> { kind: 'step' | 'task', until } while its row celebrates

  // Where a kid is on the page, and the part of the page the house is shown in.
  function kidSpot(view, x, z) {
    const field = $('#field').getBoundingClientRect();
    const p = view.toScreen(x, 0.9, z);
    const inside = p.visible && p.x > 0 && p.y > 0 && p.x < field.width && p.y < field.height;
    return { x: field.left + (inside ? p.x : field.width / 2), y: field.top + (inside ? p.y : field.height / 2), field };
  }
  function cheerRow(id, kind, ms) {
    const li = rows.get(id);
    if (li) { li.classList.remove('cheer', 'bump'); void li.offsetWidth; }
    cheers.set(id, { kind, until: performance.now() + ms });
  }

  // How much of the screen the controls lie over, so the child can be kept clear of them.
  const measure = new ResizeObserver(() => { insets = [$('.hudrow').offsetHeight + $('#chores').offsetHeight + 14, $('#bottom').offsetHeight * 0.86]; });
  for (const id of ['.hudrow', '#chores', '#bottom']) measure.observe($(id));

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-act]');
    if (!b) return;
    b.blur();
    buzz('tap');
    actions[b.dataset.act](b.dataset.arg);
  });

  // In-game controls react on touch-down, so they work while another finger is steering.
  const onPress = (node, fn) => node.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    fn(e);
  });
  const capture = (node, id) => { try { node.setPointerCapture(id); } catch { /* the pointer has already lifted */ } };

  const touch = { x: 0, z: 0, hold: false };
  const zone = $('#zone');
  const stick = $('#stick');
  const knob = $('#stick i');
  const act = $('#act');
  let steering = null;
  let holding = null;

  function steer(e) {
    const box = stick.getBoundingClientRect();
    const reach = box.width * 0.36;
    let dx = (e.clientX - box.left - box.width / 2) / reach;
    let dz = (e.clientY - box.top - box.height / 2) / reach;
    const len = Math.hypot(dx, dz);
    if (len > 1) { dx /= len; dz /= len; }
    knob.style.transform = `translate(${dx * reach}px, ${dz * reach}px)`;
    // A small dead zone, then at least a slow walk.
    const push = Math.min(1, len);
    const scale = push < 0.2 ? 0 : Math.max(0.45, push) / push;
    touch.x = dx * scale;
    touch.z = dz * scale;
  }
  function releaseStick() {
    steering = null;
    stick.style.translate = '';
    stick.classList.remove('down');
    touch.x = touch.z = 0;
    knob.style.transform = '';
  }
  function releaseAct() {
    holding = null;
    touch.hold = false;
    act.classList.remove('down');
  }

  // The pad comes to the thumb: wherever in its corner the touch lands becomes the middle.
  onPress(zone, (e) => {
    steering = e.pointerId;
    capture(zone, e.pointerId);
    stick.style.translate = '';
    const box = stick.getBoundingClientRect();
    const area = zone.getBoundingClientRect();
    const half = box.width / 2;
    const cx = Math.max(area.left + half * 0.8, Math.min(area.right - half * 0.6, e.clientX));
    const cy = Math.max(area.top + half * 0.6, Math.min(area.bottom - half * 0.8, e.clientY));
    stick.style.translate = `${cx - box.left - half}px ${cy - box.top - half}px`;
    stick.classList.add('down');
    steer(e);
  });
  zone.addEventListener('pointermove', (e) => { if (e.pointerId === steering) steer(e); });
  onPress(act, (e) => {
    holding = e.pointerId;
    capture(act, e.pointerId);
    act.classList.add('down');
    buzz('tap');
    touch.hold = true;
    actions.press();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    zone.addEventListener(type, (e) => { if (e.pointerId === steering) releaseStick(); });
    act.addEventListener(type, (e) => { if (e.pointerId === holding) releaseAct(); });
  }
  onPress($('#trick'), () => { buzz('tap'); actions.ability(); });
  // Tap a chore in the list to be shown where it is; tap it again to put that away.
  onPress($('#chores'), (e) => {
    const row = e.target.closest('li[data-task]');
    if (row && playing && !row.classList.contains('done')) guides.pick(playing, row.dataset.task);
  });
  onPress($('#sneak'), () => { buzz('tap'); actions.sneak(); });


  return {
    input: () => touch,
    release() { releaseStick(); releaseAct(); },
    // Show a menu panel. Menus scroll back to the top unless asked to stay put.
    screen(html, { keepScroll = false, solid = false, cover = false } = {}) {
      const top = keepScroll ? screen.scrollTop : 0;
      screen.innerHTML = `<div class="panel${cover ? ' titlescreen' : solid ? ' page' : ' card'}${keepScroll ? '' : ' enter'}">${html}</div>`;
      screen.classList.toggle('solid', solid);
      screen.classList.toggle('cover', cover);
      screen.hidden = false;
      screen.scrollTop = top;
      // The road opens where the journey has got to.
      if (!keepScroll) screen.querySelector('[data-here]')?.scrollIntoView({ block: 'center' });
    },
    leaveMission() { play.hidden = true; party.clear(); },
    party,
    // One part of a chore done (a pile swept, one thing delivered): a little sparkle.
    step(e, view) {
      const at = kidSpot(view, e.x, e.z);
      party.burst(at.x, at.y, { count: 12, power: 130, size: 6, life: 0.75, clip: at.field });
      if (e.id) cheerRow(e.id, 'step', 500);
    },
    // A whole chore done: a burst, its name floating up, a glow, and its row ticked off.
    chore(e, game, view) {
      const task = game.tasks.find((t) => t.id === e.id);
      const at = kidSpot(view, e.x, e.z);
      party.burst(at.x, at.y, { count: 30, power: 240, shapes: ['star', 'star', 'paper', 'dot'], size: 9, life: 1.1, clip: at.field });
      party.twinkle(at.field, 10);
      party.flash();
      if (task) party.pop(at.x, at.y - 30, `+ ${task.def.short} ✔`, $('#field'));
      cheerRow(e.id, 'task', 1100);
    },
    begin(game) {
      screen.hidden = true;
      play.hidden = false;
      party.clear();
      cheers.clear();
      lastChores = '';
      lastFace = '';
      guides.clear();
      playing = game;
      lastSeen = '';
      // The world opens up from the middle.
      iris.hidden = false;
      iris.style.animation = 'none';
      void iris.offsetWidth;
      iris.style.animation = '';
      play.classList.toggle('lefty', settings.lefty);
      $('#kids').innerHTML = game.kids.map((k) => `<button class="kid" style="--c:${k.def.color}"><img class="face" src="./assets/art/portrait-${k.def.id}.jpg" alt="" onerror="this.remove()"><b>${k.def.name}</b><em></em></button>`).join('');
      kidButtons = [...play.querySelectorAll('.kid')];
      $('#kids').hidden = game.kids.length < 2;
      kidButtons.forEach((b, i) => onPress(b, () => { buzz('tap'); actions.select(i); }));
      $('#toasts').innerHTML = '';
      $('#marks').innerHTML = '';
      marks.length = 0;
      for (let i = 0; i < game.npcs.length; i++) {
        const m = el('<div class="mark"><b></b></div>');
        $('#marks').append(m);
        marks.push(m);
      }
      this.toast(game.level.intro, 7, game.level.name);
    },
    close() { screen.hidden = true; },
    toast(text, seconds = 3.2, title = '') {
      const t = el('<p></p>');
      t.textContent = text;
      if (title) { const b = el('<b></b>'); b.textContent = title; t.prepend(b); }
      $('#toasts').append(t);
      while ($('#toasts').children.length > 2) $('#toasts').firstChild.remove();
      setTimeout(() => t.classList.add('gone'), seconds * 1000 - 300);
      setTimeout(() => t.remove(), seconds * 1000);
    },
    update(game, view) {
      const k = game.active();
      $('#time').textContent = clockText(game.time);
      $('#time').classList.toggle('waiting', !game.started);
      [...$('#hearts').children].forEach((h, i) => h.classList.toggle('lost', i >= game.hearts));
      play.classList.toggle('won', !!game.over?.won);
      if (game.over?.won) view.setInsets(0, 0); else view.setInsets(...insets);
      // Names at first; once the children are off, a long list draws in to its pictures.
      $('#chores').classList.toggle('compact', (game.started && game.tasks.length > 3) || (innerHeight < 620 && game.tasks.length > 4));

      // Rows are kept and patched one by one, so a cheer on one row is not cut short when
      // another row's numbers change.
      const ids = `${game.escaping ? 'out|' : ''}${game.tasks.map((t) => t.id).join(',')}`;
      if (ids !== lastChores) {
        lastChores = ids;
        rows.clear();
        $('#chores').innerHTML = (game.escaping ? '<li class="escape"><span></span></li>' : '') + game.tasks.map((t) => `<li data-task="${t.id}"></li>`).join('');
        for (const li of $('#chores').querySelectorAll('li[data-task]')) rows.set(li.dataset.task, li);
      }
      const now = performance.now();
      for (const t of game.tasks) {
        const li = rows.get(t.id);
        const warm = game.items.find((i) => i.task === t && i.warmLeft !== null && !i.placed);
        let extra = '';
        if (!t.done && t.total > 1) extra = `<u>${t.delivered}/${t.total}</u>`;
        if (warm) extra = `<u class="hot">${Math.ceil(warm.warmLeft)}s</u>`;
        const later = !t.done && game.waitingOn(t);
        const order = t.def.ordered && !t.done ? pic('ordered', '①②') : '';
        const html = `<i class="ci">${t.done ? '<i class="tick">✔</i>' : later ? pic('hourglass', '⏳') : taskIcon(t.def)}</i><span>${t.def.short}</span>${extra}${order}${t.done ? '' : needs(t, game)}`;
        li.style.setProperty('--p', `${!t.done && t.def.type === 'work' ? Math.round(t.progress * 360) : 0}deg`);
        if (li.dataset.html !== html) { li.innerHTML = html; li.dataset.html = html; }
        li.classList.toggle('done', t.done);
        li.classList.toggle('later', !!later);
        li.classList.toggle('picked', game.picked === t.id && !t.done);
        const c = cheers.get(t.id);
        li.classList.toggle('cheer', !!c && c.kind === 'task' && now < c.until);
        li.classList.toggle('bump', !!c && c.kind === 'step' && now < c.until);
        if (c && now >= c.until) cheers.delete(t.id);
      }
      if (game.escaping) {
        const out = game.kids.filter(game.isOut).length;
        const text = `Everyone back to the hideout ${out}/${game.kids.length}`;
        const span = $('#chores li.escape span');
        if (span.textContent !== text) span.textContent = text;
      }

      game.kids.forEach((kid, i) => {
        const b = kidButtons[i];
        b.classList.toggle('on', kid.active);
        const watched = game.npcs.some((n) => n.seeing === kid);
        const load = kid.carried.length;
        const state = watched ? 'SEEN!' : kid.hidden ? 'hiding' : kid.lifting ? 'holding gate' : load ? `carrying ${load}` : game.isOut(kid) ? (game.escaping ? 'out ✓' : 'safe') : game.escaping ? 'still inside' : kid.active ? 'you' : 'waiting';
        b.classList.toggle('seen', watched);
        b.classList.toggle('busy', !!load || !!kid.hidden || !!kid.lifting);
        const em = b.querySelector('em');
        if (em.textContent !== state) em.textContent = state;
      });
      // One buzz as somebody first catches sight of a child.
      const seen = game.npcs.filter((n) => n.seeing && n.suspicion > 0.22).map((n) => n.id).join();
      if (seen && seen !== lastSeen) buzz('seen');
      lastSeen = seen;

      const trick = $('#trick');
      const trickHtml = abilityIcon(k.def.ability.id);
      if (trick.dataset.html !== trickHtml) { trick.querySelector('b').innerHTML = trickHtml; trick.dataset.html = trickHtml; }
      const word = k.cooldown > 0 ? `${Math.ceil(k.cooldown)}s` : k.def.ability.name;
      if (trick.lastElementChild.textContent !== word) trick.lastElementChild.textContent = word;
      trick.style.setProperty('--p', `${Math.round((1 - k.cooldown / k.def.ability.cooldown) * 360)}deg`);
      trick.classList.toggle('cooling', k.cooldown > 0);
      $('#sneak').classList.toggle('on', k.sneaking);
      const gait = k.sneaking ? 'Sneaking' : 'Sneak';
      if ($('#sneak').lastElementChild.textContent !== gait) $('#sneak').lastElementChild.textContent = gait;

      // The action button, and the line saying what it will do.
      const it = game.interaction();
      const look = face(it);
      if (look !== lastFace) { act.innerHTML = look; lastFace = look; }
      act.classList.toggle('idle', !it);
      act.classList.toggle('blocked', !!it && !it.ok);
      const holds = !!(it?.hold && it.ok);
      act.classList.toggle('holds', holds);
      act.style.setProperty('--p', `${holds ? Math.round(it.target.progress * 360) : 0}deg`);
      guides.update(game, view);
      if (it && $('#prompt span').textContent !== it.label) $('#prompt span').textContent = it.label;
      $('#prompt').className = !it ? 'idle' : it.ok ? '' : 'blocked';

      game.npcs.forEach((n, i) => {
        const m = marks[i];
        const p = view.toScreen(n.x, view.npcHeight(i) + 0.85, n.z);
        const s = n.suspicion;
        let icon = '';
        if (n.asleep) icon = 'z z z';
        else if (n.state === 'eat') icon = 'nom';
        else if (n.def.kind === 'dog' && s >= 1) icon = 'woof!';
        else if (s > 0.55) icon = '!';
        else if (s > 0.15 || n.state === 'look' || n.state === 'investigate' || n.state === 'search') icon = '?';
        // An ear shows that a sound reached them.
        if (!n.asleep && n.heard > 0 && s <= 0.55 && n.state !== 'eat') icon = icon ? '👂?' : '👂';
        const meter = Math.max(s, n.listen);
        m.hidden = !p.visible || (!icon && meter < 0.02);
        m.style.transform = `translate(${p.x}px, ${p.y}px)`;
        m.className = `mark ${n.asleep || n.state === 'eat' ? 'sleep' : s > 0.55 ? 'alarm' : 'wary'}`;
        const shown = icon.includes('👂') ? pic('ear', '👂') + (icon.endsWith('?') ? '?' : '') : icon;
        m.classList.toggle('word', icon === 'z z z' || icon === 'nom' || icon === 'woof!');
        if (m.dataset.shown !== shown) { m.firstElementChild.innerHTML = shown; m.dataset.shown = shown; }
        m.style.setProperty('--p', `${Math.round(meter * 360)}deg`);
      });
    },
  };
}
