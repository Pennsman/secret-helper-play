// Unhurried music in the old modes of the region, written as it goes so that it never quite
// repeats: an oud, a reed flute, a frame drum and a low held note.

// Steps of each mode in cents above the home note. Bayati keeps its quarter tone.
const MODES = {
  bayati: [0, 150, 300, 500, 700, 800, 1000],
  hijaz: [0, 100, 400, 500, 700, 800, 1000],
  nahawand: [0, 200, 300, 500, 700, 800, 1000],
  rast: [0, 200, 350, 500, 700, 900, 1050],
};

// beat: seconds. drum: how loud (0 for none). sections: what plays, in turn.
export const MOODS = {
  menu: { mode: 'bayati', home: 146.8, beat: 0.82, drum: 0.5, sections: ['open', 'oud', 'oud', 'flute', 'oud', 'flute'] },
  morning: { mode: 'rast', home: 146.8, beat: 0.78, drum: 0.75, sections: ['oud', 'oud', 'flute', 'rest', 'oud', 'both'] },
  noon: { mode: 'bayati', home: 164.8, beat: 0.76, drum: 0.75, sections: ['oud', 'flute', 'oud', 'rest', 'both', 'oud'] },
  evening: { mode: 'hijaz', home: 146.8, beat: 0.86, drum: 0.55, sections: ['open', 'oud', 'flute', 'oud', 'rest', 'flute'] },
  night: { mode: 'nahawand', home: 130.8, beat: 0.98, drum: 0, sections: ['open', 'flute', 'rest', 'oud', 'open', 'flute'] },
};

const BARS = 4; // bars of four beats in a section
// Rhythms for one bar, in beats.
const CELLS = [[1, 1, 2], [1.5, 0.5, 2], [1, 0.5, 0.5, 2], [2, 1, 1], [0.75, 0.25, 1, 2], [1.5, 0.5, 1, 1], [3, 1]];

export function createMusic(synth) {
  let mood = MOODS.menu;
  let next = 0; // when the next section begins
  let index = 0;
  let motif = null;
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const pitch = (degree, octave = 0) => {
    const steps = MODES[mood.mode];
    const n = steps.length;
    const up = Math.floor(degree / n);
    return mood.home * 2 ** (up + octave + steps[degree - up * n] / 1200);
  };

  // One bar of melody: mostly stepping to a neighbour, now and then a small leap.
  function bar(from) {
    let degree = from;
    return pick(CELLS).map((length) => {
      const move = pick([-1, -1, -1, 1, 1, 1, 0, -2, 2]);
      degree = Math.max(-1, Math.min(8, degree + move));
      return { degree, length };
    });
  }

  // Four bars: an idea, the idea again, somewhere new, and home.
  function phrase() {
    if (!motif || Math.random() < 0.45) motif = bar(pick([0, 2, 3, 4]));
    const away = bar(pick([3, 4, 5]));
    const home = [{ degree: 2, length: 0.5 }, { degree: 1, length: 0.5 }, { degree: 0, length: 3 }];
    const again = motif.map((n, i) => (i === motif.length - 1 ? { ...n, degree: n.degree + pick([-1, 1]) } : n));
    return [motif, again, away, home];
  }

  function oud(at, bars, volume) {
    let t = at;
    for (const notes of bars) {
      for (const n of notes) {
        const length = n.length * mood.beat;
        const loose = (Math.random() - 0.5) * 0.018;
        synth.pluck(pitch(n.degree), { at: t + Math.max(0, loose), volume: volume * (0.85 + Math.random() * 0.3), length: Math.min(2.2, length + 0.6) });
        // A long note is sometimes kept alive with quick strokes.
        if (n.length >= 2 && Math.random() < 0.4) {
          for (let k = 1; k * 0.16 < length * 0.65; k++) synth.pluck(pitch(n.degree), { at: t + k * 0.16, volume: volume * 0.35, length: 0.3 });
        } else if (Math.random() < 0.16) {
          synth.pluck(pitch(n.degree + 1), { at: Math.max(at, t - 0.08), volume: volume * 0.4, length: 0.2 });
        }
        t += length;
      }
    }
  }

  // The flute takes the same tune an octave up, with longer breaths.
  function flute(at, bars) {
    let t = at;
    for (const notes of bars) {
      const line = [];
      let at2 = t;
      for (let i = 0; i < notes.length; i += 1) {
        let length = notes[i].length;
        const { degree } = notes[i];
        while (i + 1 < notes.length && length < 1) length += notes[++i].length;
        line.push({ freq: pitch(degree, 1), at: at2, length: length * mood.beat });
        at2 += length * mood.beat;
      }
      // Leave room to breathe at the end of the bar.
      line[line.length - 1].length *= 0.85;
      synth.flute(line, 0.06);
      t += 4 * mood.beat;
    }
  }

  // Low strings marking the ground under a melody.
  function bass(at, volume) {
    for (let b = 0; b < BARS; b++) {
      const t = at + b * 4 * mood.beat;
      const second = b === 2 ? 3 : 4;
      synth.pluck(pitch(0, -1), { at: t, volume, length: 1.8 });
      synth.pluck(pitch(b === 2 ? second : 0, b === 2 ? -1 : 0), { at: t + 2.5 * mood.beat, volume: volume * 0.6, length: 1.2 });
      if (b % 2) synth.pluck(pitch(4, -1), { at: t + 3 * mood.beat, volume: volume * 0.7, length: 1.2 });
    }
  }

  // A slow round on the frame drum: dum . tek . . tek dum . tek .
  function drum(at, strength) {
    for (let b = 0; b < BARS; b++) {
      const t = at + b * 4 * mood.beat;
      synth.dum(t, 0.12 * strength);
      synth.tek(t + 0.5 * mood.beat, 0.035 * strength);
      synth.tek(t + 1.5 * mood.beat, 0.028 * strength);
      synth.dum(t + 2 * mood.beat, 0.085 * strength);
      synth.tek(t + 3 * mood.beat, 0.04 * strength);
      if (Math.random() < 0.3) synth.tek(t + 3.5 * mood.beat, 0.02 * strength);
    }
  }

  function section(at) {
    const kind = mood.sections[index++ % mood.sections.length];
    const length = BARS * 4 * mood.beat;
    synth.drone(at, length, pitch(0, -1));
    if (kind === 'open') {
      // Free and sparse: a few notes settling on the home note.
      [[4, 0.5], [3, 2.5], [2, 4.5], [1, 6], [0, 7], [0, 11.5]].forEach(([d, beat]) => synth.pluck(pitch(d), { at: at + beat * mood.beat, volume: 0.2, length: 2.2 }));
    } else {
      const tune = phrase();
      if (kind === 'oud') { oud(at, tune, 0.22); bass(at, 0.1); }
      if (kind === 'flute') { flute(at, tune); bass(at, 0.12); }
      if (kind === 'both') { oud(at, tune, 0.16); flute(at, tune); bass(at, 0.08); }
      if (kind === 'rest') bass(at, 0.16);
      if (mood.drum) drum(at, mood.drum);
    }
    return length;
  }

  return {
    // Take up another mood after a short breath.
    set(name, now) {
      mood = MOODS[name] || MOODS.menu;
      index = 0;
      motif = null;
      next = now + 0.7;
    },
    // Write everything that begins before `until`.
    fill(now, until) {
      if (next < now) next = now + 0.1;
      while (next < until) next += section(next);
    },
  };
}
