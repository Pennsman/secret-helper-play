// Building blocks for the sound: notes, noises and a few instruments, all made on the spot.

export function createSynth(ctx) {
  const master = ctx.createDynamicsCompressor();
  master.threshold.value = -14;
  master.ratio.value = 4;
  master.connect(ctx.destination);
  const bus = (volume) => {
    const g = ctx.createGain();
    g.gain.value = volume;
    g.connect(master);
    return g;
  };
  const sfx = bus(1);
  const music = bus(0);
  const air = bus(1); // birds, crickets, water

  // A stone room: a short wash of decaying noise.
  const rate = ctx.sampleRate;
  const tail = ctx.createBuffer(2, Math.floor(rate * 2.2), rate);
  for (let c = 0; c < 2; c++) {
    const d = tail.getChannelData(c);
    let low = 0;
    for (let i = 0; i < d.length; i++) {
      low += (Math.random() * 2 - 1 - low) * 0.35;
      d[i] = low * (1 - i / d.length) ** 2.6 * Math.min(1, i / (rate * 0.012));
    }
  }
  const noise = ctx.createBuffer(1, rate * 2, rate);
  const n = noise.getChannelData(0);
  for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;

  let boost = 1; // lifts a whole effect to its proper loudness

  // A gain that rises quickly and dies away, wired to `out` (and to the left or right if asked).
  function envelope(t, length, volume, attack, out, pan = 0) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(volume * boost, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(attack + 0.01, length));
    if (pan && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      g.connect(p).connect(out);
    } else g.connect(out);
    return g;
  }

  function filter(type, freq, q = 0.8) {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    return f;
  }

  // A sine, triangle or other plain voice, sliding from one pitch to another.
  function tone(freq, length, { type = 'sine', volume = 0.12, to = freq, delay = 0, at, attack = 0.006, out = sfx, pan = 0, through = null } = {}) {
    const t = (at ?? ctx.currentTime) + delay;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + length);
    const g = envelope(t, length, volume, attack, out, pan);
    if (through) o.connect(through).connect(g);
    else o.connect(g);
    o.start(t);
    o.stop(t + length + 0.05);
  }

  // A burst of filtered hiss: footfalls, brooms, water, wood.
  function hiss(length, { freq = 1200, to = freq, type = 'bandpass', q = 0.9, volume = 0.1, delay = 0, at, attack = 0.005, out = sfx, pan = 0 } = {}) {
    const t = (at ?? ctx.currentTime) + delay;
    const s = ctx.createBufferSource();
    s.buffer = noise;
    s.loop = true;
    const f = filter(type, freq, q);
    f.frequency.setValueAtTime(freq, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + length);
    s.connect(f).connect(envelope(t, length, volume, attack, out, pan));
    s.start(t, Math.random() * 1.5);
    s.stop(t + length + 0.05);
  }

  // A plucked string, like an oud: a burst of noise rung round a delay line.
  const strings = new Map();
  function stringBuffer(freq) {
    const key = Math.round(freq * 4);
    if (strings.has(key)) return strings.get(key);
    const length = Math.floor(rate * 2.4);
    const buffer = ctx.createBuffer(1, length, rate);
    const d = buffer.getChannelData(0);
    // The loop is a fraction of a sample short or long unless it is blended.
    const period = rate / freq - 0.5;
    const whole = Math.floor(period);
    const part = period - whole;
    let soft = 0;
    for (let i = 0; i <= whole + 1; i++) {
      soft += (Math.random() * 2 - 1 - soft) * 0.55;
      d[i] = soft;
    }
    // Low strings ring longer than high ones.
    const keep = Math.exp(-3.2 / (freq * Math.max(0.5, 1.9 - freq / 420)));
    for (let i = whole + 2; i < length; i++) {
      const a = d[i - whole] * (1 - part) + d[i - whole - 1] * part;
      const b = d[i - whole - 1] * (1 - part) + d[i - whole - 2] * part;
      d[i] = (a + b) * 0.5 * keep;
    }
    let peak = 0;
    for (let i = 0; i < length; i++) peak = Math.max(peak, Math.abs(d[i]));
    for (let i = 0; i < length; i++) d[i] *= (0.9 / (peak || 1)) * Math.min(1, (length - i) / (rate * 0.2));
    strings.set(key, buffer);
    return buffer;
  }

  // Everything musical plays on a stage. A change of mood fades the old one out and sets up a
  // new one, so that notes already written die away with it.
  let stage = null;
  let room = null;
  let wood = null;
  function openStage() {
    const old = stage;
    if (old) {
      old.gain.setTargetAtTime(0, ctx.currentTime, 0.35);
      setTimeout(() => old.disconnect(), 4000);
    }
    stage = ctx.createGain();
    stage.connect(music);
    room = ctx.createConvolver();
    room.buffer = tail;
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    room.connect(wet).connect(stage);
    wood = filter('peaking', 220, 1.1);
    wood.gain.value = 5;
    const mellow = filter('lowpass', 2600, 0.5);
    wood.connect(mellow);
    mellow.connect(stage);
    mellow.connect(room);
  }
  openStage();

  function pluck(freq, { at, volume = 0.2, length = 2, out = null, delay = 0 } = {}) {
    const t = (at ?? ctx.currentTime) + delay;
    const s = ctx.createBufferSource();
    s.buffer = stringBuffer(freq);
    const g = ctx.createGain();
    g.gain.setValueAtTime(volume * boost, t);
    g.gain.setTargetAtTime(0.0001, t + length * 0.7, length * 0.18);
    s.connect(g).connect(out || wood);
    s.start(t);
    s.stop(t + Math.min(2.4, length * 1.4));
  }

  // A reed flute: one breath that moves from note to note. notes: [{freq, at, length}].
  function flute(notes, volume = 0.07) {
    if (!notes.length) return;
    const start = notes[0].at;
    const last = notes[notes.length - 1];
    const end = last.at + last.length;
    const o = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    o.type = 'sine';
    overtone.type = 'triangle';
    const wobble = ctx.createOscillator();
    wobble.frequency.value = 4.6;
    const depth = ctx.createGain();
    depth.gain.setValueAtTime(0, start);
    wobble.connect(depth);
    const breath = ctx.createBufferSource();
    breath.buffer = noise;
    breath.loop = true;
    const airy = filter('bandpass', notes[0].freq * 2, 7);
    const hush = ctx.createGain();
    hush.gain.value = 0.55;
    breath.connect(airy).connect(hush);
    const edge = ctx.createGain();
    edge.gain.value = 0.18;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    o.connect(g);
    overtone.connect(edge).connect(g);
    hush.connect(g);
    let before = notes[0].freq * 0.94;
    for (const note of notes) {
      for (const [osc, k] of [[o, 1], [overtone, 2]]) {
        osc.frequency.setValueAtTime(before * k, note.at);
        osc.frequency.exponentialRampToValueAtTime(note.freq * k, note.at + 0.11);
      }
      airy.frequency.setValueAtTime(note.freq * 2, note.at);
      // Each note swells, and the vibrato comes in once it has settled.
      g.gain.setTargetAtTime(volume, note.at, 0.12);
      g.gain.setTargetAtTime(volume * 0.65, note.at + note.length * 0.65, 0.2);
      depth.gain.setValueAtTime(0, note.at);
      depth.gain.linearRampToValueAtTime(note.freq * 0.012, note.at + Math.min(note.length, 0.9));
      before = note.freq;
    }
    g.gain.setTargetAtTime(0.0001, end - 0.15, 0.16);
    depth.connect(o.frequency);
    g.connect(stage);
    g.connect(room);
    for (const s of [o, overtone, wobble]) { s.start(start); s.stop(end + 0.8); }
    breath.start(start);
    breath.stop(end + 0.8);
  }

  // Frame drum: the deep middle ("dum") and the bright rim ("tek").
  function dum(at, volume = 0.16) {
    tone(118, 0.34, { at, volume, to: 58, out: stage });
    hiss(0.09, { at, freq: 300, type: 'lowpass', volume: volume * 0.5, out: stage });
  }
  function tek(at, volume = 0.05) {
    hiss(0.07, { at, freq: 3200, q: 1.4, volume, out: stage });
    tone(430, 0.05, { at, volume: volume * 0.35, to: 380, out: stage });
  }

  // A held low note under everything.
  function drone(at, length, freq, volume = 0.022) {
    const f = filter('lowpass', 420, 0.6);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(volume, at + Math.min(2.5, length / 3));
    g.gain.setValueAtTime(volume, at + length);
    g.gain.linearRampToValueAtTime(0.0001, at + length + 2.5);
    f.connect(g);
    g.connect(stage);
    g.connect(room);
    for (const k of [0.998, 1.003, 1.5]) {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = freq * k;
      o.connect(f);
      o.start(at);
      o.stop(at + length + 2.6);
    }
  }

  return {
    ctx, sfx, music, air, tone, hiss, pluck, flute, dum, tek, drone, filter, openStage,
    boosted(k, play) { boost = k; play(); boost = 1; },
  };
}
