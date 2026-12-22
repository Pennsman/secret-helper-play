// Wires input, the simulation, the 3D view, the menus and the saved stars together.
import { createGame } from './sim/game.js?v=5e51009';
import { CAMPAIGN } from './levels/index.js?v=5e51009';
import { resolve, inDemo, cheat } from './sim/campaign.js?v=5e51009';
import { createView } from './render/view.js?v=5e51009';
import { createHud } from './ui/hud.js?v=5e51009';
import { createAudio } from './ui/audio.js?v=5e51009';
import * as menus from './ui/menus.js?v=5e51009';
import * as purchase from './ui/purchase.js?v=5e51009';
import { createQuality } from './render/quality.js?v=5e51009';
import { settings, toggle, buzz } from './ui/settings.js?v=5e51009';

const SAVE = 'secrethelper.save.v2';
const OLD_SAVE = 'secretkeepers.save.v2'; // from before the game was renamed
const view = createView(document.getElementById('stage'));
const audio = createAudio();
const quality = createQuality(view);
quality.saver(settings.saver);
const keys = new Set();
let stars = load();
let game = createGame(resolve(CAMPAIGN, CAMPAIGN.prologue.missions[0].id));
let mode = 'menu'; // menu | play | pause | caught | over
let missionId = null; // the mission being briefed or played
let townIndex = 0;
let placeId = null;
let confirmReset = false;
let gateAnswer = 0; // the right answer to the grown-up question
const PARTY = 4.2; // seconds for the children's dances when a mission is won; a tap skips
let partyTimer = 0;
let showResult = null; // while the win party plays: shows the result screen at once
const locked = (id) => !purchase.owned() && !inDemo(CAMPAIGN, id); // a mission past the free demo

function load() {
  try { return JSON.parse(localStorage.getItem(SAVE) || localStorage.getItem(OLD_SAVE))?.stars || {}; } catch { return {}; }
}
function save() {
  try { localStorage.setItem(SAVE, JSON.stringify({ stars })); } catch { /* private window */ }
}

// Leave any mission and show a menu.
function menu(html, options = {}) {
  endParty();
  mode = 'menu';
  audio.mood('menu');
  hud.leaveMission();
  hud.release();
  hud.screen(html, { solid: true, ...options });
}

const actions = {
  home() { menu(menus.title(stars, audio.on), { cover: true }); },
  how() { menu(menus.how()); },
  road() { missionId = null; menu(menus.road(stars, purchase.owned())); },
  settings() { confirmReset = false; menu(menus.options(audio.on, false)); },
  option(which) {
    toggle(which);
    if (which === 'saver') quality.saver(settings.saver);
    if (which === 'buzz') buzz('pick');
    menu(menus.options(audio.on, false), { keepScroll: true });
  },
  reset() {
    if (confirmReset) { stars = {}; save(); placeId = null; }
    confirmReset = !confirmReset;
    menu(menus.options(audio.on, confirmReset), { keepScroll: true });
  },
  town(index) {
    if (!purchase.owned()) return actions.unlock();
    townIndex = +index; placeId = null; menu(menus.town(stars, townIndex, placeId));
  },
  place(id) {
    placeId = id;
    menu(menus.town(stars, townIndex, placeId), { keepScroll: true });
  },
  // The sales page, then (after a question for a grown-up) the purchase itself.
  async unlock(note = '') {
    if (purchase.owned()) return actions.road();
    menu(menus.unlock('', note));
    const price = await purchase.price();
    if (price && mode === 'menu' && !purchase.owned()) menu(menus.unlock(price, note), { keepScroll: true });
  },
  ask(wrong = false) {
    const a = 6 + Math.floor(Math.random() * 4);
    const b = 4 + Math.floor(Math.random() * 5);
    gateAnswer = a * b;
    const near = [gateAnswer + 6, gateAnswer - 4, gateAnswer + 10].map((n) => n + (n % 10 === gateAnswer % 10 ? 1 : 0));
    const choices = [gateAnswer, ...near.slice(0, 2)].sort(() => Math.random() - 0.5);
    menu(menus.parentGate(a, b, choices, wrong === true));
  },
  gate(answer) { if (+answer === gateAnswer) actions.buy(); else actions.ask(true); },
  async buy() {
    menu('<h1 class="wait">One moment…</h1>');
    const result = await purchase.buy();
    if (result === 'ok') menu(menus.thanks());
    else actions.unlock({ cancelled: 'Nothing was bought.', unavailable: 'The full game is sold in the Android and iPhone apps.' }[result] || 'The store could not finish that. Nothing was charged. Please try again.');
  },
  async restore() {
    menu('<h1 class="wait">One moment…</h1>');
    if (await purchase.restore()) menu(menus.thanks(true));
    else actions.unlock('No earlier purchase was found for this account.');
  },
  brief(id) {
    if (locked(id)) return actions.unlock();
    missionId = id;
    const level = resolve(CAMPAIGN, id);
    if (level.townId) {
      townIndex = CAMPAIGN.towns.findIndex((t) => t.id === level.townId);
      placeId = level.locationId;
    }
    menu(menus.briefing(level, stars[id] || 0));
  },
  start(id) {
    if (locked(id)) return actions.unlock();
    missionId = id;
    endParty();
    game = createGame(resolve(CAMPAIGN, id));
    view.settings.overview = false;
    view.load(game);
    hud.begin(game);
    keys.clear();
    hud.release();
    mode = 'play';
    audio.wake();
    audio.mood(game.grid.dark ? 'night' : game.level.light || 'morning');
  },
  restart() { actions.start(missionId); },
  // Back to wherever this mission was chosen from.
  leave() {
    if (missionId && resolve(CAMPAIGN, missionId).townId) menu(menus.town(stars, townIndex, placeId));
    else actions.road();
  },
  press() { if (mode === 'play') game.interact(); },
  sneak() { if (mode === 'play') game.toggleSneak(); },
  resume() { if (mode === 'pause' || mode === 'caught') { mode = 'play'; keys.clear(); hud.release(); hud.close(); } },
  help() { if (mode === 'play') { mode = 'pause'; hud.release(); hud.screen(menus.pause(audio.on, game.active().def)); } else actions.resume(); },
  select(i) { if (mode === 'play') game.select(i); },
  ability(aim = null) { if (mode === 'play') game.ability(aim); },
  // The pause and settings screens carry the switches, which show how they stand.
  audio(which) {
    audio.wake();
    audio.toggle(which);
    if (mode === 'pause') hud.screen(menus.pause(audio.on, game.active().def), { keepScroll: true });
    else menu(menus.options(audio.on, false), { keepScroll: true });
  },
};

const hud = createHud(document.getElementById('ui'), actions);
view.load(game);
purchase.verify();
// Owner cheat: open every town and mission for this visit. On localhost ?unlock is enough; anywhere else it needs the secret
// (?unlock=<phrase>), checked against a hash so the phrase itself is not in the code.
(async () => {
  const q = new URLSearchParams(location.search).get('unlock');
  if (q === null) return;
  let ok = purchase.local();
  if (!ok && q && crypto?.subtle) {
    const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(q));
    ok = [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('') === '5b65983daeb9d8627cb8a4514e12d8784468c36850e5caa35f289c6dfc95b719';
  }
  if (!ok) return;
  cheat.on = true; purchase.unlockAll(); actions.home();
})(); // in the store app, the store decides who owns the game
actions.home();

// The win party before the result screen: a few seconds, or until a tap or key skips it.
function endParty() {
  clearTimeout(partyTimer);
  partyTimer = 0;
  showResult = null;
  hud.party.clear();
}
// The result's stars pop in one at a time, each with a note and a sparkle.
function popStars(count) {
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      if (mode !== 'over') return;
      audio.play({ name: 'star', n: i });
      const s = document.querySelectorAll('#screen .stars span')[i]?.getBoundingClientRect();
      if (s) hud.party.burst(s.left + s.width / 2, s.top + s.height / 2, { count: 14, power: 170, size: 7, life: 0.8 });
    }, 280 + i * 420);
  }
}

function finished() {
  mode = 'over';
  const news = [];
  let next = null;
  if (game.over.won) {
    const before = { ...stars };
    stars[missionId] = Math.max(stars[missionId] || 0, game.over.stars);
    save();
    news.push(...menus.unlocked(before, stars));
    const order = CAMPAIGN.prologue.missions;
    const i = order.findIndex((m) => m.id === missionId);
    if (i >= 0) next = order[i + 1]?.id || null;
  }
  hud.release();
  audio.play({ name: game.over.won ? 'win' : 'lose' });
  buzz(game.over.won ? 'win' : 'caught');
  // The last demo mission leads to the sales page instead of the next mission.
  const html = menus.result(game, news, next, !!next && locked(next));
  if (!game.over.won) { hud.screen(html); return; }
  const won = game;
  const show = () => {
    if (game !== won || mode !== 'over' || !showResult) return;
    clearTimeout(partyTimer);
    showResult = null;
    hud.party.endWin();
    hud.screen(html);
    popStars(won.over.stars);
  };
  showResult = show;
  hud.party.win(PARTY, show);
  partyTimer = setTimeout(show, PARTY * 1000);
}

addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  audio.wake();
  if (showResult && !e.repeat) { e.preventDefault(); showResult(); return; }
  if (e.code === 'Escape' || e.code === 'KeyP') { if (mode === 'play' || mode === 'pause') actions.help(); return; }
  if (mode !== 'play') return;
  if (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  keys.add(e.code);
  if (e.repeat) return;
  const digit = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
  const count = game.kids.length;
  if (digit) game.select(+digit[1] - 1);
  else if (e.code === 'Tab') game.select((game.activeIndex + (e.shiftKey ? count - 1 : 1)) % count);
  else if (e.code === 'KeyE' || e.code === 'Space') actions.press();
  else if (e.code === 'KeyC') actions.sneak();
  else if (e.code === 'KeyQ') actions.ability(view.aim());
});
addEventListener('keyup', (e) => keys.delete(e.code));
const away = () => { keys.clear(); hud.release(); if (mode === 'play') actions.help(); };
addEventListener('blur', away);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { away(); audio.sleep(); } else audio.wake();
});
// A phone may take the 3D picture away while the game is in the background; build it again.
view.renderer.domElement.addEventListener('webglcontextrestored', () => { if (mode !== 'menu') view.load(game); });
// Android's back button (in the store app) and the browser's: step back instead of leaving.
function goBack() {
  if (mode === 'play') actions.help();
  else if (mode === 'pause') actions.resume();
  else if (mode === 'menu') document.querySelector('#screen .round')?.click();
}
window.Capacitor?.Plugins?.App?.addListener?.('backButton', goBack);
// Phones only allow sound after a touch.
addEventListener('pointerdown', () => audio.wake());
addEventListener('pointerup', () => audio.wake());
// A long press must not open the browser's menu.
addEventListener('contextmenu', (e) => e.preventDefault());

const canvas = view.renderer.domElement;
canvas.addEventListener('pointermove', (e) => view.hover(e.clientX, e.clientY, e.pointerType === 'mouse'));
canvas.addEventListener('pointerleave', () => view.hover(0, 0, false));
// Zoom: the wheel, or two fingers pinching. Fingers apart brings the view closer.
const zoomTo = (z) => { view.settings.zoom = Math.max(0.6, Math.min(2.2, z)); };
const fingers = new Map(); // pointer id -> {x, y}
let tap = null; // a single press that might be a tap on the house
let pinch = 0; // distance between two fingers last time
const spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
canvas.addEventListener('pointerdown', (e) => {
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (fingers.size === 1) tap = e.button === 0 ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null;
  else { tap = null; if (fingers.size === 2) pinch = spread(); }
});
canvas.addEventListener('pointermove', (e) => {
  if (!fingers.has(e.pointerId)) return;
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (fingers.size === 2) {
    const now = spread();
    if (pinch > 8 && now > 8) zoomTo(view.settings.zoom * (pinch / now));
    pinch = now;
  }
});
const lift = (e) => {
  fingers.delete(e.pointerId);
  pinch = 0;
  // Tapping the house throws Dalia's pebble there. Other tricks use their button.
  if (e.type === 'pointerup' && tap && tap.id === e.pointerId && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 12
    && mode === 'play' && game.active().id === 'dalia') actions.ability(view.pick(e.clientX, e.clientY));
  if (tap && tap.id === e.pointerId) tap = null;
};
canvas.addEventListener('pointerup', lift);
canvas.addEventListener('pointercancel', lift);
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  zoomTo(view.settings.zoom + Math.sign(e.deltaY) * 0.1);
}, { passive: false });

// Keyboard and touch together, turned to match the camera: up on the pad is up on the screen.
function readInput() {
  const down = (...codes) => codes.some((c) => keys.has(c));
  const touch = hud.input();
  const x = (down('KeyD', 'ArrowRight') ? 1 : 0) - (down('KeyA', 'ArrowLeft') ? 1 : 0) + touch.x;
  const z = (down('KeyS', 'ArrowDown') ? 1 : 0) - (down('KeyW', 'ArrowUp') ? 1 : 0) + touch.z;
  const yaw = view.yaw || 0;
  return {
    x: x * Math.cos(yaw) + z * Math.sin(yaw),
    z: z * Math.cos(yaw) - x * Math.sin(yaw),
    hold: down('KeyE', 'Space') || touch.hold,
  };
}

function drainEvents() {
  for (const e of game.events.splice(0)) {
    view.effect(e);
    if (e.type === 'noise') view.noise(e);
    else if (e.type === 'sound') audio.play(e, game.active());
    else if (e.type === 'toast') hud.toast(e.text);
    else if (e.type === 'step') { hud.step(e, view); buzz('step'); audio.play({ name: 'step-done' }); }
    else if (e.type === 'task') { hud.chore(e, game, view); buzz('done'); }
    else if (e.type === 'caught') { mode = 'caught'; buzz('caught'); hud.release(); hud.screen(menus.caught(e)); }
    else if (e.type === 'over') finished();
  }
}

let last = performance.now();
function step(dt) {
  if (mode === 'play') { game.update(dt, readInput()); audio.update(game, dt); }
  drainEvents();
  // Behind a full page nothing is drawn: it saves the battery.
  if (mode === 'menu') return;
  view.update(dt, mode === 'play'); // while the game is stopped nobody walks on the spot
  hud.update(game, view);
}
let odd = false;
function frame(now) {
  requestAnimationFrame(frame);
  // Battery saver: every other frame.
  odd = !odd;
  if (quality.saving && odd) return;
  if (mode === 'play') quality.frame(now - last);
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  step(dt);
}
requestAnimationFrame(frame);

const loading = document.getElementById('loading');
if (loading) {
  loading.removeAttribute('id'); // the start-up error report looks for it by name
  loading.className = 'loaded';
  setTimeout(() => loading.remove(), 500);
}
// Handle for debugging and automated checks.
// Developer handle for the console: only on this computer, never on a published page.
if (purchase.local()) window.secretHelper = { get game() { return game; }, get mode() { return mode; }, get stars() { return stars; }, campaign: CAMPAIGN, view, actions, keys, step, purchase };
