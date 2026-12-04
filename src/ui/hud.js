// The in-mission overlay (chores, kids, touch controls, suspicion marks) and the panel that menus appear in.
import { HEARTS } from '../sim/game.js?v=f3a5976';
import { badge, clockText } from './menus.js?v=f3a5976';
import { createGuides } from './guides.js?v=f3a5976';
import { taskIcon, itemIcon } from './icons.js?v=f3a5976';

const el = (html) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstChild;
};

// Which kids are needed for a chore, if not just anyone.
const needs = (task, game) => (task.def.needs || task.def.who || []).filter((id) => game.kids.some((k) => k.id === id)).map(badge).join('');

// The word on the action button.
const VERB = { pickup: 'Pick up', drop: 'Put down', deliver: 'Deliver', hide: 'Hide', unhide: 'Climb out', lock: 'Pick lock', climb: 'Climb up', down: 'Hop down', snuff: 'Snuff', lift: 'Lift gate', letgo: 'Let go' };
const PICTURE = { hide: '🙈', unhide: '👀', lock: '🔒', drop: '⬇️', climb: '🪜', down: '⬇️', snuff: '💨', lift: '💪', letgo: '⬇️' };

// The big button: a picture, what it does, and whether to tap or hold.
function face(it) {
  if (!it) return '<span>·</span>';
  const task = it.kind === 'work' || it.kind === 'sweep' ? it.target : it.target?.task;
  const picture = PICTURE[it.kind] || (it.kind === 'pickup' ? itemIcon(it.target.kind) : task ? taskIcon(task.def) : '✋');
  const word = VERB[it.kind] || task.def.verb.split(' ')[0];
  return `<b>${picture}</b><span>${word}</span>${it.ok ? `<small>${it.hold ? 'hold' : 'tap'}</small>` : ''}`;
}

export function createHud(root, actions) {
  root.innerHTML = '';
  const play = el(`<div id="play" hidden>
    <header id="top">
      <div class="row between">
        <div id="title"><b id="day"></b><div><span id="hearts"></span> <span id="time"></span></div></div>
        <div class="row nowrap"><button data-act="help" title="Esc">Pause</button></div>
      </div>
      <ul id="chores"></ul>
    </header>
    <div id="field"><div id="guides"></div><div id="marks"></div><div id="toasts"></div></div>
    <footer id="bottom">
      <nav id="kids"></nav>
      <div id="prompt"><span></span><div class="bar"><i></i></div></div>
      <div id="pad">
        <div id="stick" aria-label="Move"><i></i></div>
        <div id="tools">
          <button id="trick"><span></span><i></i></button>
          <button id="sneak">Sneak</button>
        </div>
        <button id="act"></button>
      </div>
    </footer>
  </div>`);
  const screen = el('<div id="screen" hidden></div>');
  root.append(play, screen);

  const $ = (s) => play.querySelector(s);
  let kidButtons = [];
  const marks = [];
  let lastChores = '';
  let lastFace = '';
  let playing = null; // the game on screen
  const guides = createGuides($('#guides'));

  // Tell the page how much room the controls take, so the 3D view can sit between them.
  const measure = new ResizeObserver(() => {
    document.documentElement.style.setProperty('--top', `${$('#top').offsetHeight}px`);
    document.documentElement.style.setProperty('--bottom', `${$('#bottom').offsetHeight}px`);
  });
  measure.observe($('#top'));
  measure.observe($('#bottom'));

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-act]');
    if (!b) return;
    b.blur();
    actions[b.dataset.act](b.dataset.arg);
  });

  // In-game controls react on touch-down, so they work while another finger is steering.
  const onPress = (node, fn) => node.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    fn(e);
  });
  const capture = (node, id) => { try { node.setPointerCapture(id); } catch { /* the pointer has already lifted */ } };

  const touch = { x: 0, z: 0, hold: false };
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
    touch.x = touch.z = 0;
    knob.style.transform = '';
  }
  function releaseAct() {
    holding = null;
    touch.hold = false;
    act.classList.remove('down');
  }

  onPress(stick, (e) => { steering = e.pointerId; capture(stick, e.pointerId); steer(e); });
  stick.addEventListener('pointermove', (e) => { if (e.pointerId === steering) steer(e); });
  onPress(act, (e) => {
    holding = e.pointerId;
    capture(act, e.pointerId);
    act.classList.add('down');
    touch.hold = true;
    actions.press();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    stick.addEventListener(type, (e) => { if (e.pointerId === steering) releaseStick(); });
    act.addEventListener(type, (e) => { if (e.pointerId === holding) releaseAct(); });
  }
  onPress($('#trick'), () => actions.ability());
  // Tap a chore in the list to be shown where it is; tap it again to put that away.
  onPress($('#chores'), (e) => {
    const row = e.target.closest('li[data-task]');
    if (row && playing && !row.classList.contains('done')) guides.pick(playing, row.dataset.task);
  });
  onPress($('#sneak'), () => actions.sneak());


  return {
    input: () => touch,
    release() { releaseStick(); releaseAct(); },
    // Show a menu panel. Menus scroll back to the top unless asked to stay put.
    screen(html, { keepScroll = false, solid = false } = {}) {
      const top = keepScroll ? screen.scrollTop : 0;
      screen.innerHTML = `<div class="panel">${html}</div>`;
      screen.classList.toggle('solid', solid);
      screen.hidden = false;
      screen.scrollTop = top;
    },
    leaveMission() { play.hidden = true; },
    begin(game) {
      screen.hidden = true;
      play.hidden = false;
      lastChores = '';
      lastFace = '';
      guides.clear();
      playing = game;
      $('#day').textContent = game.level.name;
      $('#kids').innerHTML = game.kids.map((k) => `<button class="kid" style="--c:${k.def.color}"><b>${k.def.name}</b><em></em></button>`).join('');
      kidButtons = [...play.querySelectorAll('.kid')];
      kidButtons.forEach((b, i) => onPress(b, () => actions.select(i)));
      $('#toasts').innerHTML = '';
      $('#marks').innerHTML = '';
      marks.length = 0;
      for (let i = 0; i < game.npcs.length; i++) {
        const m = el('<div class="mark"><b></b><div><i></i></div></div>');
        $('#marks').append(m);
        marks.push(m);
      }
      this.toast(game.level.intro, 7);
    },
    close() { screen.hidden = true; },
    toast(text, seconds = 3.2) {
      const t = el('<p></p>');
      t.textContent = text;
      $('#toasts').append(t);
      while ($('#toasts').children.length > 2) $('#toasts').firstChild.remove();
      setTimeout(() => t.remove(), seconds * 1000);
    },
    update(game, view) {
      const k = game.active();
      $('#time').textContent = clockText(game.time);
      $('#time').classList.toggle('waiting', !game.started);
      $('#hearts').innerHTML = `${'❤'.repeat(game.hearts)}<s>${'❤'.repeat(HEARTS - game.hearts)}</s>`;

      const chores = game.tasks.map((t) => {
        const warm = game.items.find((i) => i.task === t && i.warmLeft !== null && !i.placed);
        let extra = '';
        if (!t.done && t.def.type === 'work' && t.progress > 0) extra = ` ${Math.floor(t.progress * 100)}%`;
        if (!t.done && t.total > 1) extra = ` ${t.delivered}/${t.total}`;
        if (warm) extra = ` <mark>${Math.ceil(warm.warmLeft)}s</mark>`;
        const later = !t.done && game.waitingOn(t);
        const picked = game.picked === t.id && !t.done ? ' picked' : '';
        return `<li data-task="${t.id}" class="${t.done ? 'done' : later ? 'later' : ''}${picked}"><span>${t.done ? '✔' : later ? '⏳' : taskIcon(t.def)} ${t.def.short}${extra}</span>${needs(t, game)}</li>`;
      }).join('');
      const out = game.kids.filter(game.isOut).length;
      const list = game.escaping ? `<li class="escape"><span>➜ Everyone out ${out}/${game.kids.length}</span></li>${chores}` : chores;
      if (list !== lastChores) { $('#chores').innerHTML = list; lastChores = list; }

      game.kids.forEach((kid, i) => {
        const b = kidButtons[i];
        b.classList.toggle('on', kid.active);
        const watched = game.npcs.some((n) => n.seeing === kid);
        const load = kid.carried.length;
        const state = watched ? 'SEEN!' : kid.hidden ? 'hiding' : kid.lifting ? 'holding gate' : load ? `carrying ${load}` : game.isOut(kid) ? (game.escaping ? 'out ✓' : 'safe') : game.escaping ? 'still inside' : kid.active ? 'you' : 'waiting';
        b.classList.toggle('seen', watched);
        b.querySelector('em').textContent = state;
      });

      const trick = $('#trick');
      trick.querySelector('span').textContent = k.cooldown > 0 ? `${k.def.ability.name} (${Math.ceil(k.cooldown)}s)` : k.def.ability.name;
      trick.querySelector('i').style.width = `${(1 - k.cooldown / k.def.ability.cooldown) * 100}%`;
      trick.classList.toggle('cooling', k.cooldown > 0);
      $('#sneak').classList.toggle('on', k.sneaking);
      $('#sneak').textContent = k.sneaking ? 'Sneaking' : 'Sneak';

      // The action button, and the line saying what it will do.
      const it = game.interaction();
      const look = face(it);
      if (look !== lastFace) { act.innerHTML = look; lastFace = look; }
      act.classList.toggle('blocked', !it || !it.ok);
      const holds = !!(it?.hold && it.ok);
      act.classList.toggle('holds', holds);
      act.style.setProperty('--p', `${holds ? Math.round(it.target.progress * 360) : 0}deg`);
      guides.update(game, view);
      $('#prompt span').textContent = it ? it.label : k.def.perk;
      $('#prompt').className = !it ? 'idle' : it.ok ? '' : 'blocked';
      const bar = $('#prompt .bar');
      bar.hidden = !(it?.hold && it.ok);
      if (!bar.hidden) bar.firstElementChild.style.width = `${it.target.progress * 100}%`;

      game.npcs.forEach((n, i) => {
        const m = marks[i];
        const p = view.toScreen(n.x, view.npcHeight(i) + 0.85, n.z);
        const s = n.suspicion;
        let icon = '';
        if (n.asleep) icon = 'z z z';
        else if (n.state === 'eat') icon = 'nom';
        else if (n.def.kind === 'dog' && s >= 1) icon = 'WOOF!';
        else if (s > 0.55) icon = '!';
        else if (s > 0.15 || n.state === 'look' || n.state === 'investigate' || n.state === 'search') icon = '?';
        // An ear shows that a sound reached them.
        if (!n.asleep && n.heard > 0 && s <= 0.55 && n.state !== 'eat') icon = icon ? '👂?' : '👂';
        const meter = Math.max(s, n.listen);
        m.hidden = !p.visible || (!icon && meter < 0.02);
        m.style.transform = `translate(${p.x}px, ${p.y}px)`;
        m.className = `mark ${n.asleep ? 'sleep' : s > 0.55 ? 'alarm' : 'wary'}`;
        m.firstElementChild.textContent = icon;
        m.lastElementChild.hidden = meter < 0.02;
        m.lastElementChild.firstElementChild.style.width = `${meter * 100}%`;
      });
    },
  };
}
