// The game's sound, all synthesised, so there are no audio files: effects, the voices of
// animals, the air of each place and unhurried music.
import { createSynth } from './synth.js?v=120e86f';
import { createMusic } from './music.js?v=120e86f';

const SAVE = 'secrethelper.audio';
const MUSIC = 0.7; // how loud music sits beneath the effects
// How much each effect is lifted so that it is heard over the music.
export const LOUD = {
  step: 7, tread: 10, huh: 8, question: 8, bark: 3.2, bleat: 4, cluck: 4, meow: 4, creak: 6, work: 3.2, sweep: 2.5, pick: 3, drop: 3,
  hide: 3, shout: 3, switch: 2, no: 1.8, unlock: 1.5, snuff: 4, gate: 1.5, pebble: 2.5, fig: 3, dash: 3, rattle: 2.5, clack: 1.6,
  birds: 2, crickets: 1.8, lap: 2, done: 0.8, 'step-done': 1.6, star: 1.4,
};
const AIR = { morning: 'birds', noon: 'birds', evening: 'crickets', night: 'crickets' };

// What a chore sounds like, by its verb. Anything unlisted is a wooden knock.
const CHORES = {
  water: ['Water', 'Draw water', 'Scrub', 'Fill the cruse'],
  pour: ['Fill the lamp', 'Light'],
  mend: ['Mend', 'Make'],
  dough: ['Knead', 'Stir', 'Turn'],
  cloth: ['Hang', 'Lay', 'Spread', 'Dust', 'Tie'],
  leaves: ['Shake'],
  lock: ['Pick'],
};
const CHORE = Object.fromEntries(Object.entries(CHORES).flatMap(([kind, verbs]) => verbs.map((v) => [v, kind])));

const wobble = (k = 0.1) => 1 + (Math.random() - 0.5) * 2 * k;

// Every effect, written with the synth's voices. e: the game's sound event, with how loud
// (gain) and how far to one side (pan) it should come out.
export function effects(synth) {
  const { tone, hiss, pluck, sfx, air } = synth;
  const knock = (freq, volume, delay = 0) => {
    tone(freq * wobble(), 0.09, { type: 'triangle', volume, to: freq * 0.6, delay });
    hiss(0.04, { freq: freq * 5, volume: volume * 0.5, delay });
  };
  const strum = (notes, gap, volume = 0.2) => notes.forEach((f, i) => pluck(f, { delay: i * gap, volume, length: 0.9, out: sfx }));
  // Tiny high glints, one after another.
  const sparkle = (delay, n) => {
    for (let i = 0; i < n; i++) {
      const f = 3000 + Math.random() * 2500;
      tone(f, 0.08, { volume: 0.012, delay: delay + i * 0.05, to: f * 1.1 });
    }
  };
  // A voice: a buzzing throat shaped by the mouth.
  const voice = (freq, to, length, mouth, volume, delay = 0, pan = 0) => {
    tone(freq, length, { type: 'sawtooth', volume, to, delay, attack: 0.025, through: synth.filter('bandpass', mouth, 3.5), pan });
  };
  const chores = {
    water: () => { hiss(0.34, { freq: 900 * wobble(0.2), to: 1900, volume: 0.07, q: 1.6, attack: 0.06 }); tone(520 * wobble(0.25), 0.08, { to: 900, volume: 0.03, delay: 0.12 }); },
    pour: () => { tone(700 * wobble(), 0.22, { to: 1100, volume: 0.035, attack: 0.05 }); tone(2100 * wobble(0.04), 0.25, { volume: 0.016 }); },
    mend: () => { knock(300, 0.09); knock(340, 0.07, 0.17); },
    dough: () => { tone(110 * wobble(), 0.14, { to: 60, volume: 0.12 }); hiss(0.1, { freq: 500, type: 'lowpass', volume: 0.07, delay: 0.02 }); },
    cloth: () => hiss(0.28, { freq: 2200 * wobble(0.3), to: 900, volume: 0.055, q: 0.5, attack: 0.08 }),
    leaves: () => [0, 0.09, 0.2].forEach((d) => hiss(0.1, { freq: 4200 * wobble(0.3), volume: 0.05, delay: d, attack: 0.02 })),
    lock: () => [0, 0.14].forEach((d) => tone(1500 * wobble(0.2), 0.03, { type: 'square', volume: 0.03, delay: d })),
    wood: () => knock(210, 0.09),
  };

  return {
    step(e) {
      const v = e.heavy ? 1.5 : 1;
      if (e.surface === 'w') knock(120, 0.045 * v);
      else if (e.surface === ',' || e.surface === '"' || e.surface === 'h') hiss(0.09, { freq: 1500 * wobble(0.3), volume: 0.045 * v, q: 0.7, attack: 0.012 });
      else { hiss(0.05, { freq: 700 * wobble(0.2), type: 'lowpass', volume: 0.09 * v }); tone(90 * wobble(), 0.05, { type: 'triangle', volume: 0.03 * v, to: 55 }); }
    },
    work: (e) => chores[CHORE[e.verb] || 'wood'](),
    sweep: () => { hiss(0.34, { freq: 2600, to: 1100, volume: 0.09, q: 0.6, attack: 0.1 }); hiss(0.26, { freq: 1200, to: 2800, volume: 0.05, q: 0.6, attack: 0.08, delay: 0.4 }); },
    pick: () => { hiss(0.06, { freq: 1800, volume: 0.06 }); tone(330, 0.12, { type: 'triangle', to: 520, volume: 0.08 }); },
    drop: () => knock(170, 0.14),
    hide: () => hiss(0.35, { freq: 1600, to: 500, volume: 0.08, q: 0.5, attack: 0.07 }),
    switch: () => pluck(587.3, { volume: 0.12, length: 0.3, out: sfx }),
    no: () => { knock(140, 0.1); knock(110, 0.1, 0.1); },
    unlock: () => { tone(900, 0.04, { type: 'square', volume: 0.05 }); tone(1250, 0.06, { type: 'square', volume: 0.05, delay: 0.1 }); knock(260, 0.1, 0.2); },
    // A chore done: a rising run on the oud.
    // A chore done: a quick rising run on the oud, bells on top, and a sprinkle of sparkle.
    done: () => {
      strum([293.7, 370, 440, 587.3, 740], 0.065, 0.22);
      [1174.7, 1480, 1760].forEach((f, i) => tone(f, 0.9, { volume: 0.028, delay: 0.3 + i * 0.07 }));
      tone(2349.3, 0.6, { type: 'triangle', volume: 0.012, delay: 0.44 });
      sparkle(0.5, 6);
    },
    // One step of a chore: a short bright ding.
    'step-done': () => {
      tone(1318.5, 0.22, { volume: 0.06 });
      tone(1975.5, 0.35, { volume: 0.045, delay: 0.06 });
      tone(3951, 0.12, { volume: 0.01, delay: 0.06 });
      hiss(0.1, { freq: 7000, volume: 0.015, delay: 0.05 });
    },
    // A star on the result screen, each one higher. e.n: which star.
    star: (e) => {
      const f = [880, 1108.7, 1318.5][e.n] || 1318.5;
      pluck(f, { volume: 0.22, length: 0.8, out: sfx });
      tone(f * 2, 0.6, { volume: 0.03 });
      tone(f * 3, 0.3, { volume: 0.012, delay: 0.02 });
      sparkle(0.05, 3);
    },
    // "Hm?"
    huh: () => voice(150, 235, 0.32, 650, 0.2),
    // "Huh?!": a quick questioning rise from low to high.
    question: () => { voice(170, 520, 0.26, 900, 0.22); tone(340, 0.24, { type: 'triangle', to: 1040, volume: 0.05, attack: 0.02 }); },
    caught: () => { strum([311.1, 293.7, 233.1, 146.8], 0.17, 0.28); voice(220, 330, 0.28, 900, 0.18); },
    creak: () => tone(150 * wobble(), 0.3, { type: 'sawtooth', volume: 0.16, to: 230, attack: 0.05, through: synth.filter('bandpass', 900, 6) }),
    snuff: () => hiss(0.4, { freq: 3500, to: 600, volume: 0.07, q: 0.4, attack: 0.02 }),
    gate: () => { tone(70, 0.5, { type: 'sawtooth', volume: 0.12, to: 95, attack: 0.08, through: synth.filter('lowpass', 500, 4) }); knock(130, 0.15, 0.45); },
    bleat: (e) => [0, 0.08, 0.16, 0.24].forEach((d, i) => voice(390 - i * 8, 370 - i * 8, 0.09, 1100, 0.16 * e.gain, d, e.pan)),
    cluck: (e) => [0, 0.13, 0.22].forEach((d, i) => voice(i === 2 ? 620 : 480, 300, i === 2 ? 0.13 : 0.05, 1500, 0.14 * e.gain, d, e.pan)),
    meow: () => { voice(520, 780, 0.18, 1300, 0.14); voice(780, 430, 0.34, 1000, 0.16, 0.16); },
    bark: (e) => [0, 0.2].forEach((d) => {
      voice(330 * wobble(), 150, 0.13, 800, 0.42 * e.gain, d, e.pan);
      hiss(0.09, { freq: 1000, volume: 0.12 * e.gain, delay: d, pan: e.pan });
    }),
    // A soldier's horn: two brassy notes, the second a fourth higher.
    shout: () => { tone(196, 0.42, { type: 'sawtooth', volume: 0.1, to: 205, attack: 0.04, through: synth.filter('lowpass', 1100, 2) }); tone(262, 0.6, { type: 'sawtooth', volume: 0.11, to: 266, attack: 0.04, delay: 0.38, through: synth.filter('lowpass', 1300, 2) }); },
    pebble: () => { tone(1600, 0.04, { volume: 0.05, to: 900 }); knock(700, 0.05, 0.45); },
    fig: () => { tone(260, 0.18, { to: 140, volume: 0.1 }); hiss(0.1, { freq: 400, type: 'lowpass', volume: 0.1, delay: 0.42 }); },
    dash: () => hiss(0.45, { freq: 400, to: 2600, volume: 0.1, q: 0.9, attack: 0.1 }),
    rattle: () => [0, 0.05, 0.11].forEach((d) => knock(420, 0.06, d)),
    clack: () => [0, 0.07, 0.14].forEach((d) => knock(620, 0.11, d)),
    // A soft footfall of someone nearby.
    tread: (e) => hiss(0.06, { freq: 380, type: 'lowpass', volume: 0.13 * e.gain, pan: e.pan }),
    // The mission won: a run up the oud, a bright chord struck twice over a swelling horn, bells, sparkle.
    win: () => {
      strum([293.7, 370, 440, 587.3, 740, 880, 1174.7], 0.09, 0.26);
      [0.72, 1.02].forEach((d) => [587.3, 740, 880, 1174.7].forEach((f, i) => pluck(f, { delay: d + i * 0.018, volume: 0.2, length: 1.3, out: sfx })));
      [293.7, 440, 587.3].forEach((f) => tone(f, 1.9, { type: 'triangle', volume: 0.03, delay: 0.72, attack: 0.15 }));
      [1174.7, 1760].forEach((f) => tone(f, 1.6, { volume: 0.025, delay: 1.02, attack: 0.05 }));
      sparkle(1.1, 12);
    },
    lose: () => strum([293.7, 233.1, 196, 155.6, 146.8], 0.26, 0.24),
    birds: (e) => {
      const base = 2400 + Math.random() * 1600;
      const n = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) tone(base * wobble(0.08), 0.08, { to: base * (Math.random() < 0.5 ? 1.3 : 0.8), volume: 0.014, delay: i * 0.12, out: air, pan: e.pan });
    },
    crickets: (e) => { const base = 4300 * wobble(0.05); for (let i = 0; i < 7; i++) tone(base, 0.028, { volume: 0.008, delay: i * 0.045, out: air, pan: e.pan }); },
    lap: (e) => hiss(1.6, { freq: 380 * wobble(0.3), to: 800, type: 'lowpass', volume: 0.075 * e.gain, attack: 0.7, out: air, pan: e.pan }),
  };
}

// Where a sound comes from: quieter when far, and to the side it is on the screen.
function place(x, z, from) {
  if (x === undefined || !from) return { gain: 1, pan: 0 };
  const d = Math.hypot(x - from.x, z - from.z);
  return { gain: Math.max(0.12, 1 - d / 15), pan: ((x - from.x) - (z - from.z)) / 11 };
}

export function createAudio() {
  let synth = null;
  let music = null;
  let sounds = null;
  let mood = 'menu';
  const on = { music: true, sound: true };
  try { Object.assign(on, JSON.parse(localStorage.getItem(SAVE))); } catch { /* first visit */ }

  let ducked = false;
  let level = null; // the game whose places are noted below
  let water = [];
  let beat = 0;
  let chirp = 1;
  let lap = 0;
  const treads = new Map();

  function volumes() {
    if (!synth) return;
    const t = synth.ctx.currentTime;
    synth.music.gain.setTargetAtTime(on.music ? MUSIC * (ducked ? 0.5 : 1) : 0, t, 0.4);
    synth.sfx.gain.setTargetAtTime(on.sound ? 1 : 0, t, 0.05);
    synth.air.gain.setTargetAtTime(on.sound ? 1 : 0, t, 0.3);
  }

  // Keep a second or so of music written ahead.
  function tick() {
    if (!synth || !on.music || synth.ctx.state !== 'running') return;
    music.fill(synth.ctx.currentTime, synth.ctx.currentTime + 1.2);
  }

  // Start the music of the present mood afresh.
  function restage() {
    synth.openStage();
    music.set(mood, synth.ctx.currentTime);
  }

  const fire = (name, e = {}) => {
    if (!synth || !on.sound || synth.ctx.state !== 'running' || !sounds[name]) return;
    synth.boosted(LOUD[name] || 1, () => sounds[name]({ gain: 1, pan: 0, ...e }));
  };

  return {
    // Browsers only allow sound after a click or key press.
    wake() {
      try {
        if (!synth) {
          synth = createSynth(new AudioContext());
          music = createMusic(synth);
          sounds = effects(synth);
          music.set(mood, synth.ctx.currentTime);
          volumes();
          setInterval(tick, 250);
        }
        if (synth.ctx.state === 'suspended') synth.ctx.resume();
      } catch { synth = null; }
    },
    sleep() { synth?.ctx.suspend(); },
    play(e, listener) { fire(e.name, { ...e, ...place(e.x, e.z, listener) }); },
    mood(name) {
      if (name === mood) return;
      mood = name;
      if (synth) restage();
    },
    // Called every frame of play: footsteps nearby, the air of the place, and a quickening
    // pulse when somebody is on the trail.
    update(game, dt) {
      if (!synth || synth.ctx.state !== 'running') return;
      const me = game.active();
      if (level !== game) {
        level = game;
        water = [];
        for (let z = 0; z < game.grid.H; z++) {
          for (let x = 0; x < game.grid.W; x++) if (game.grid.at(x, z) === '~') water.push({ x: x + 0.5, z: z + 0.5 });
        }
        treads.clear();
      }
      const far = (a) => Math.hypot(a.x - me.x, a.z - me.z);
      let alarm = 0;
      for (const n of game.npcs) {
        if (n.seeing) alarm = Math.max(alarm, 0.4 + n.suspicion * 0.6);
        else if (n.state === 'investigate' && far(n) < 9) alarm = Math.max(alarm, 0.35);
        const t = treads.get(n) || { x: n.x, z: n.z, gone: 0 };
        t.gone += Math.hypot(n.x - t.x, n.z - t.z);
        Object.assign(t, { x: n.x, z: n.z });
        treads.set(n, t);
        if (t.gone > (n.def.kind === 'dog' ? 0.5 : 0.8)) {
          t.gone = 0;
          if (far(n) < 7) fire('tread', place(n.x, n.z, me));
        }
      }
      if (ducked !== alarm > 0) { ducked = alarm > 0; volumes(); }
      beat -= dt;
      if (alarm && beat <= 0 && on.sound) {
        beat = 1.1 - alarm * 0.55;
        [0, 0.17].forEach((delay, i) => synth.tone(72, 0.16, { to: 42, volume: (i ? 0.07 : 0.11) * (0.5 + alarm), delay }));
      }
      chirp -= dt;
      if (chirp <= 0) {
        const kind = AIR[game.grid.dark ? 'night' : game.level.light] || 'birds';
        chirp = kind === 'birds' ? 3 + Math.random() * 7 : 0.9 + Math.random() * 1.8;
        fire(kind, { pan: Math.random() * 1.6 - 0.8 });
      }
      lap -= dt;
      if (water.length && lap <= 0) {
        lap = 1.3 + Math.random() * 1.4;
        const near = water.reduce((a, b) => (far(a) < far(b) ? a : b));
        fire('lap', place(near.x, near.z, me));
      }
    },
    get on() { return { ...on }; },
    toggle(which) {
      on[which] = !on[which];
      try { localStorage.setItem(SAVE, JSON.stringify(on)); } catch { /* private window */ }
      if (synth && which === 'music' && on.music) restage();
      volumes();
      tick();
      return on[which];
    },
  };
}
