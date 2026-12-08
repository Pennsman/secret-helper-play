// Athens: marble stoas, a hill of judges, and a temple on the rock. Paul walked the agora, found an altar
// "to an unknown god", and spoke to the council on Mars Hill. See docs/LEVELS.md.
import { SMALL, NOT_BIG, ALL } from '../sim/fits.js?v=120e86f';
import { stop, person, f, hide, item, lamp, work, soldier, plan } from './kit.js?v=120e86f';

// A. The agora: a square of altars and statues, a long stoa to the north, a locked library and a council house.
// Children can stand on a plinth and pass for a statue.
const AGORA = {
  theme: 'marble',
  thicket: 'vines',
  rows: plan(34, 22, '.', (m) => {
    m.rect(1, 17, 32, 20, ',');
    m.rect(1, 18, 3, 20, 'h'); m.rect(1, 17, 4, 17, '"'); m.rect(4, 18, 4, 20, 't');
    m.box(3, 1, 30, 6, '#'); m.rect(4, 2, 29, 5, 'w');
    for (const x of [9, 10, 16, 17, 23, 24]) m.put(x, 6, 'w');
    m.box(1, 8, 8, 14, '#'); m.rect(2, 9, 7, 13, 'w'); m.put(8, 11, 'L'); m.put(4, 14, 'o');
    m.box(25, 8, 32, 14, '#'); m.rect(26, 9, 31, 13, 'w'); m.put(25, 11, 'w');
  }),
};
Object.assign(AGORA, {
  rooms: [
    { name: 'The Long Stoa', x: 16.5, z: 3.4 }, { name: 'Library', x: 4.5, z: 10.5 }, { name: 'Council House', x: 28.5, z: 10.5 },
    { name: 'The Agora', x: 16.5, z: 12.5 }, { name: 'Olive Street', x: 16.5, z: 18.6 }, { name: 'Hideout', x: 2, z: 19 },
  ],
  rugs: [{ x: 16.5, z: 3.6, w: 6, d: 1.6, color: '#35607a' }, { x: 28.5, z: 10.6, w: 3, d: 3, color: '#8e2f26' }],
  decor: [{ type: 'gatepost', x: 10.5, z: 16.5, rot: 0 }, { type: 'gatepost', x: 22.5, z: 16.5, rot: 0 }],
  furniture: [
    f('pillar', 6, 3, 'tall'), f('pillar', 12, 3, 'tall'), f('pillar', 20, 3, 'tall'), f('pillar', 26, 3, 'tall'),
    f('bench', 5, 5, 'low', 2), f('lampstand', 13, 5, 'tall'), f('table', 17, 3, 'low', 2), f('statue', 28, 5, 'low'),
    f('shelf', 2, 9, 'tall'), f('scrolls', 4, 9, 'low'), f('desk', 5, 12, 'low', 2), f('shelf', 7, 9, 'tall'), f('chest', 2, 12, 'low'),
    f('bench', 27, 10, 'low', 3), f('bench', 27, 12, 'low', 3), f('desk', 30, 9, 'low', 2), f('scrolls', 31, 12, 'low'),
    f('fountain', 15, 9, 'low', 2, 2), f('altar', 11, 10, 'low'), f('altar', 21, 10, 'low'), f('altar', 16, 15, 'low'),
    f('stall', 6, 16, 'tall'), f('stall', 26, 16, 'tall'), f('cart', 10, 18, 'low', 2), f('barrel', 22, 19, 'low'),
    f('oven', 29, 18, 'low'), f('crates', 13, 19, 'low'), f('amphorae', 19, 19, 'low'), f('well', 31, 16, 'low'),
  ],
  hides: [
    hide('plinth', 'statue of Hermes', 12, 8, ALL), hide('plinth', 'statue of a runner', 20, 8, ALL), hide('plinth', 'statue of a poet', 13, 13, ALL),
    hide('plinth', 'statue of Pan', 23, 13, ALL), hide('bush', 'laurel bush', 2, 16, NOT_BIG), hide('jar', 'wine jar', 8, 19, SMALL),
    hide('curtain', 'stoa curtain', 22, 2, ALL, 2), hide('basket', 'fig basket', 15, 19, SMALL), hide('bush', 'laurel bush', 30, 15, NOT_BIG),
    hide('basket', 'scroll basket', 7, 13, SMALL),
  ],
  start: [[1, 18], [3, 18], [2, 19], [1, 20], [3, 20]],
  people: {
    zeno: person('Zeno the Stoic', 'man', '#5b6a8a', 1.35, 80, 7, 0.9, '"A man in the shadows is no secret to a Stoic."', [
      stop(8, 4, 6, 0), stop(14, 7, 4, 90), stop(20, 5, 5, 180), stop(26, 5, 5, 0), stop(17, 7, 3, 270),
    ]),
    hermon: person('Hermon the Epicurean', 'elder', '#887a6a', 1.1, 75, 5, 1.3, '"I was only enjoying the afternoon."', [stop(30, 13, 999, 90)], { nap: { sleep: 14, wake: 9 } }),
    nikias: person('Merchant Nikias', 'man', '#8a5a30', 1.6, 80, 7, 0.9, '"Thieves of kindness, are we?"', [
      stop(7, 18, 5, 0), stop(14, 15, 4, 90), stop(25, 18, 5, 180), stop(21, 13, 4, 0), stop(10, 15, 3, 270),
    ]),
    theano: person('Girl Theano', 'youth', '#b8864a', 2.0, 75, 7, 0.9, '"I see you behind that statue!"', [
      stop(10, 7, 3, 0), stop(27, 7, 4, 90), stop(18, 16, 3, 180), stop(7, 15, 3, 0), stop(24, 11, 4, 270),
    ]),
    phryne: person('Weaver Phryne', 'woman', '#a3586c', 1.45, 90, 6.5, 1, '"Well! What are you up to?"', [
      stop(20, 15, 5, 90), stop(9, 14, 4, 0), stop(29, 15, 4, 180), stop(16, 12, 3, 270),
    ]),
    alcaeus: soldier('Watchman Alcaeus', '#4f5a68', [stop(16, 11, 6, 90), stop(23, 7, 5, 0), stop(9, 7, 5, 180), stop(16, 14, 4, 90)], { alarm: false }),
    skylax: person('Skylax the dog', 'dog', '#a8753f', 1.9, 120, 5, 1.5, 'Woof!', [stop(14, 10, 6, 0), stop(25, 15, 6, 90), stop(8, 17, 5, 0)]),
  },
  tasks: {
    offerings: {
      short: 'Three altars', name: 'Take an offering to each altar, ending with the unknown god', type: 'carry', ordered: true,
      items: [
        item('bread', 'honey cake', 'small', 7, 19, { dest: { x: 11, z: 11, name: 'altar of Hermes' } }),
        item('oil', 'flask of oil', 'small', 18, 20, { dest: { x: 21, z: 11, name: 'altar of Athena' } }),
        item('figs', 'basket of figs', 'small', 30, 17, { dest: { x: 16, z: 14, name: 'altar to an unknown god' } }),
      ],
      dest: { x: 11, z: 11, name: 'altar of Hermes' },
      hint: 'Hermes first, then Athena. The last altar has no name at all.',
    },
    garland: work('Garland', 'Hang the garland on the high pillar', 'Hang', 20, 3, 5, 1.5, { high: true, who: ['dalia'], needs: ['dalia'] }),
    clock: work('Water clock', 'Mend the water clock in the fountain', 'Mend', 15, 9, 6, 3, { who: ['tirzah'], needs: ['tirzah'] }),
    scroll: {
      short: 'Lost scroll', name: 'Fetch the lost scroll from the library', type: 'carry', who: ['neri'], needs: ['neri'],
      refusal: 'Neri can slip through the crawl hole at the back of the library.',
      items: [item('scroll', 'lost scroll', 'small', 3, 10)], dest: { x: 28, z: 11, name: 'council bench' },
    },
    amphora: {
      short: 'Great amphora', name: 'Carry the great amphora to the potter', type: 'carry', needs: ['tobiah'],
      items: [item('amphora', 'great amphora', 'heavy', 31, 19)], dest: { x: 8, z: 15, name: "potter's step" },
    },
    bread: {
      short: 'Warm bread', name: 'Warm bread for the thinker on the bench', type: 'carry', warm: 26, who: ['lucius'], needs: ['lucius'],
      refusal: 'Only Lucius is quick enough to bring it warm.',
      items: [item('bread', 'warm bread', 'small', 29, 17)], dest: { x: 17, z: 13, name: "thinker's bench" },
    },
    paving: work('Sweep square', 'Sweep the agora paving', 'Sweep', 13, 11, 5, 2.5, {
      dust: { stages: [[[[10, 14], [14, 15]], [[22, 14], [14, 15]], [[14, 8], [14, 15]]]], out: [14, 15] },
    }),
    lamps: {
      short: 'Stoa lamps', name: 'Fill the lamps of the stoa', type: 'carry',
      items: [item('oil', 'oil jar', 'medium', 14, 19), item('oil', 'oil jar', 'medium', 12, 19)], dest: { x: 14, z: 5, name: 'stoa lampstand' },
    },
  },
});

// B. Mars Hill: terraces of rock climbing to the council's seats. People climb by the open steps; the sealed summit
// opens only while a plate is held. A low wall (for Dalia) and a gate (for two helpers together) are the shortcuts.
const HILL = {
  theme: 'acropolis',
  thicket: 'bush',
  rows: plan(30, 24, ',', (m) => {
    m.rect(1, 19, 3, 21, 'h'); m.rect(1, 18, 4, 18, '"'); m.rect(4, 19, 4, 21, '"'); m.rect(1, 22, 4, 22, '"');
    // The terrace walls, each with a flight of steps; the top wall also has a gate and a low stretch.
    m.rect(1, 16, 28, 16, '#'); m.rect(24, 16, 25, 16, ',');
    m.rect(1, 10, 28, 10, '#'); m.rect(4, 10, 5, 10, ',');
    m.rect(1, 5, 28, 5, '#'); m.rect(14, 5, 15, 5, 'G'); m.rect(22, 5, 25, 5, '=');
    m.put(9, 8, 'P'); m.put(21, 3, 'P');
  }),
};
Object.assign(HILL, {
  rooms: [
    { name: 'The Summit', x: 14.5, z: 2.4 }, { name: 'Upper Terrace', x: 14.5, z: 7.6 }, { name: 'Middle Terrace', x: 14.5, z: 13.2 },
    { name: 'Foot of the Hill', x: 14.5, z: 20.2 }, { name: 'Hideout', x: 2, z: 20 },
  ],
  rugs: [{ x: 14.5, z: 2.6, w: 7, d: 2, color: '#8e2f26' }],
  decor: [{ type: 'gatepost', x: 22.5, z: 17.5, rot: 0 }, { type: 'goat', x: 12.5, z: 12.5, rot: 1.2 }],
  furniture: [
    f('altar', 14, 1, 'low'), f('bench', 6, 2, 'low', 3), f('bench', 18, 3, 'low', 3), f('statue', 26, 2, 'low'), f('olive', 3, 3, 'tall'),
    f('olive', 8, 7, 'tall'), f('bench', 18, 8, 'low', 3), f('heap', 26, 8, 'low'), f('lampstand', 12, 8, 'tall'), f('olive', 3, 8, 'tall'),
    f('olive', 7, 13, 'tall'), f('bench', 14, 14, 'low', 3), f('heap', 22, 12, 'low'), f('sacks', 26, 14, 'low'), f('well', 10, 12, 'low'),
    f('olive', 20, 20, 'tall'), f('cart', 9, 20, 'low', 2), f('barrel', 13, 17, 'low'), f('crates', 26, 20, 'low'), f('heap', 16, 21, 'low'),
    f('stall', 22, 18, 'tall'), f('anvil', 28, 12, 'low'),
  ],
  hides: [
    hide('bush', 'thorn bush', 10, 3, NOT_BIG), hide('bush', 'thorn bush', 24, 7, NOT_BIG), hide('jar', 'water jar', 6, 12, SMALL),
    hide('hay', 'heap of dry grass', 20, 14, ALL), hide('basket', 'goat basket', 18, 19, SMALL), hide('bush', 'thorn bush', 8, 17, NOT_BIG),
    hide('curtain', 'council awning', 8, 1, ALL, 2),
  ],
  start: [[1, 19], [3, 19], [2, 20], [1, 21], [3, 21]],
  people: {
    dionysius: person('Judge Dionysius', 'elder', '#7a5a8a', 1.0, 75, 5, 1.2, '"Even on the hill of Ares I am not deceived!"', [stop(13, 3, 999, 90)], { nap: { sleep: 15, wake: 8 } }),
    ariston: person('Guide Ariston', 'man', '#5b6a8a', 1.5, 80, 7, 0.9, '"Visitors by night? Aha!"', [
      stop(10, 18, 4, 0), stop(20, 17, 4, 90), stop(24, 14, 3, 270), stop(8, 12, 4, 180), stop(5, 9, 4, 270), stop(18, 7, 5, 0), stop(25, 9, 3, 90), stop(6, 14, 3, 180),
    ]),
    damaris: person('Damaris', 'woman', '#9a7a2f', 1.4, 90, 6.5, 1, '"Who is that on my hill?"', [
      stop(14, 13, 5, 90), stop(5, 12, 4, 270), stop(5, 8, 5, 0), stop(22, 8, 4, 0), stop(25, 12, 3, 180), stop(16, 18, 4, 90),
    ]),
    kallias: person('Shepherd Kallias', 'man', '#8a6a3a', 1.6, 80, 7, 0.9, '"My goats see you too!"', [
      stop(12, 20, 5, 0), stop(23, 20, 4, 180), stop(25, 13, 4, 90), stop(9, 9, 4, 0), stop(7, 14, 4, 270),
    ]),
    theano: person('Girl Theano', 'youth', '#b8864a', 2.0, 75, 7, 0.9, '"I saw you!"', [
      stop(8, 15, 3, 90), stop(20, 12, 4, 0), stop(24, 18, 3, 180), stop(6, 9, 3, 90), stop(26, 7, 3, 270), stop(16, 20, 3, 0),
    ]),
    skylax: person('Skylax the dog', 'dog', '#a8753f', 1.9, 120, 5, 1.5, 'Woof!', [stop(12, 18, 6, 0), stop(22, 13, 6, 90), stop(11, 8, 5, 0), stop(6, 13, 5, 180)]),
  },
  tasks: {
    steps: {
      short: 'Lamps up hill', name: 'Carry a lamp to each landing, from the foot to the summit', type: 'carry', ordered: true,
      items: [
        item('lamp', 'lamp', 'small', 6, 19, { dest: { x: 24, z: 17, name: 'foot of the steps' } }),
        item('lamp', 'lamp', 'small', 8, 19, { dest: { x: 4, z: 12, name: 'middle landing' } }),
        item('lamp', 'lamp', 'small', 10, 19, { dest: { x: 14, z: 4, name: 'altar of the summit' } }),
      ],
      dest: { x: 24, z: 17, name: 'foot of the steps' },
      hint: 'Bottom landing first, then the middle, then the summit. The summit gate opens while a plate is held.',
    },
    sweep: work('Sweep steps', 'Sweep the steps', 'Sweep', 7, 12, 5, 2.5, {
      dust: { stages: [[[[8, 14], [5, 12]], [[12, 15], [5, 12]]], [[[5, 12], [5, 8]]]], out: [5, 8] },
    }),
    seat: {
      short: 'Stone seat', name: 'Carry the heavy stone seat up to the summit', type: 'carry', needs: ['tobiah'],
      items: [item('amphora', 'stone seat', 'heavy', 24, 12)], dest: { x: 19, z: 2, name: "council's row" },
      hint: 'The summit gate stays open while another helper stands on the plate.',
    },
    bread: {
      short: 'Warm bread', name: 'Warm bread for the guide on the upper terrace', type: 'carry', warm: 30, who: ['lucius'], needs: ['lucius'],
      refusal: 'Only Lucius is quick enough to bring it warm.',
      items: [item('bread', 'warm bread', 'small', 24, 19)], dest: { x: 20, z: 7, name: "guide's table" },
    },
    awning: work('Council awning', 'Tie up the council awning', 'Tie', 8, 1, 5, 2, { high: true, who: ['dalia'], needs: ['dalia'] }),
    speech: {
      short: 'Speech scroll', name: "Tuck the speech scroll under the judge's cushion", type: 'carry', who: ['neri'], needs: ['neri'],
      refusal: 'Only Neri is quiet enough to go near the sleeping judge.',
      items: [item('scroll', 'speech scroll', 'small', 17, 12)], dest: { x: 14, z: 3, name: "judge's cushion" },
    },
    bench: work('Mend bench', 'Mend the broken council bench', 'Mend', 14, 14, 6, 3, { who: ['tirzah'], needs: ['tirzah'] }),
    water: {
      short: 'Water jars', name: 'Carry water jars up to the judges', type: 'carry',
      items: [item('waterjar', 'water jar', 'medium', 10, 13), item('waterjar', 'water jar', 'medium', 11, 13)], dest: { x: 17, z: 7, name: 'upper terrace table' },
    },
  },
});

// C. The Acropolis: a great temple of columns on the rock. Warders walk the colonnade; Tobiah holds the heavy gate of
// the inner chamber for whoever must go in, a back door is locked, and a crawl hole leads to a lamp niche.
const ROCK = {
  theme: 'marble',
  thicket: 'bush',
  rows: plan(36, 25, ',', (m) => {
    m.rect(6, 2, 29, 13, '.');
    m.box(12, 4, 23, 10, '#'); m.rect(13, 5, 22, 9, 'w'); m.rect(17, 10, 18, 10, 'D'); m.put(17, 4, 'L'); m.put(12, 7, 'o');
    m.rect(1, 20, 3, 22, 'h'); m.rect(1, 19, 4, 19, '"'); m.rect(4, 20, 4, 22, '"'); m.rect(1, 23, 4, 23, '"');
  }),
};
Object.assign(ROCK, {
  rooms: [
    { name: 'Inner Chamber', x: 17.5, z: 7.4 }, { name: 'The Colonnade', x: 17.5, z: 2.8 }, { name: 'Temple Steps', x: 17.5, z: 12.4 },
    { name: 'Rock Plateau', x: 17.5, z: 17 }, { name: 'Hideout', x: 2, z: 21 },
  ],
  rugs: [{ x: 17.5, z: 7.6, w: 5, d: 2, color: '#8e2f26' }],
  decor: [{ type: 'gatepost', x: 14.5, z: 15.5, rot: 0 }, { type: 'gatepost', x: 21.5, z: 15.5, rot: 0 }],
  furniture: [
    f('pillar', 7, 3, 'tall'), f('pillar', 10, 3, 'tall'), f('pillar', 13, 3, 'tall'), f('pillar', 20, 3, 'tall'), f('pillar', 23, 3, 'tall'), f('pillar', 26, 3, 'tall'),
    f('pillar', 7, 6, 'tall'), f('pillar', 7, 9, 'tall'), f('pillar', 28, 6, 'tall'), f('pillar', 28, 9, 'tall'),
    f('pillar', 7, 12, 'tall'), f('pillar', 10, 12, 'tall'), f('pillar', 13, 12, 'tall'), f('pillar', 20, 12, 'tall'), f('pillar', 23, 12, 'tall'), f('pillar', 26, 12, 'tall'),
    f('statue', 17, 6, 'low', 2, 2), f('altar', 14, 8, 'low'), f('brazier', 21, 8, 'low'), f('chest', 13, 5, 'low'), f('shelf', 20, 5, 'tall'),
    f('workbench', 30, 8, 'low'), f('amphorae', 31, 4, 'low'), f('crates', 31, 11, 'low'), f('anvil', 4, 8, 'low'), f('heap', 3, 4, 'low'), f('sacks', 3, 11, 'low'),
    f('cart', 24, 17, 'low', 2), f('barrel', 10, 16, 'low'), f('well', 29, 19, 'low'), f('olive', 14, 21, 'tall'), f('olive', 26, 22, 'tall'), f('stall', 19, 21, 'tall'),
  ],
  hides: [
    hide('curtain', 'temple curtain', 15, 11, ALL, 1), hide('bush', 'thorn bush', 5, 17, NOT_BIG), hide('jar', 'oil jar', 9, 14, SMALL),
    hide('hay', 'heap of straw', 31, 15, ALL), hide('basket', 'wreath basket', 11, 20, SMALL), hide('bush', 'thorn bush', 32, 21, NOT_BIG),
    hide('basket', 'votive basket', 24, 8, SMALL),
  ],
  start: [[1, 20], [3, 20], [2, 21], [1, 22], [3, 22]],
  people: {
    timon: soldier('Watchman Timon', '#5b6a8a', [stop(17, 14, 6, 270), stop(8, 8, 4, 0), stop(17, 2, 5, 90), stop(27, 8, 4, 180), stop(17, 14, 3, 90)], { alarm: false }),
    kleon: soldier('Warden Kleon', '#4f5a68', [stop(8, 14, 4, 0), stop(25, 14, 4, 180), stop(25, 2, 4, 180), stop(9, 2, 4, 0)], { alarm: false }),
    lysis: person('Priestess Lysis', 'woman', '#e0d8c4', 1.2, 85, 6, 1, '"The goddess sees all, little ones."', [stop(15, 7, 999, 0)], { nap: { sleep: 14, wake: 9 } }),
    phidon: person('Sculptor Phidon', 'man', '#8a6a3a', 1.5, 80, 7, 0.95, '"A chisel mark that is not mine!"', [
      stop(30, 6, 6, 90), stop(31, 13, 4, 270), stop(27, 16, 4, 0), stop(14, 14, 4, 180), stop(5, 10, 5, 0),
    ]),
    nike: person('Girl Nike', 'youth', '#3d7c86', 2.0, 75, 7, 0.9, '"There! Behind the column!"', [
      stop(8, 15, 3, 0), stop(16, 18, 4, 90), stop(26, 15, 4, 180), stop(22, 2, 3, 270), stop(9, 5, 3, 90),
    ]),
    skylax: person('Skylax the dog', 'dog', '#a8753f', 1.9, 120, 5, 1.5, 'Woof!', [stop(12, 17, 6, 0), stop(26, 10, 6, 90), stop(9, 11, 5, 0)]),
  },
  tasks: {
    wreath: work('Wreath', 'Hang the wreath on the high pillar', 'Hang', 20, 3, 5, 1.5, { high: true, who: ['dalia'], needs: ['dalia'] }),
    polish: work('Polish statue', 'Polish the feet of the goddess', 'Polish', 17, 6, 6, 2, { after: [], hint: 'Tobiah must hold the great gate while someone goes in.' }),
    robe: {
      short: 'Robe chest', name: 'Bring the heavy robe chest out of the inner chamber', type: 'carry',
      items: [item('cloth', 'robe chest', 'heavy', 21, 6)], dest: { x: 25, z: 7, name: "priestess's chest" },
    },
    incense: {
      short: 'Incense', name: 'Take incense into the inner chamber', type: 'carry',
      items: [item('herbs', 'incense', 'small', 30, 9)], dest: { x: 15, z: 8, name: 'altar of the goddess' },
    },
    treasury: {
      short: 'Temple coins', name: 'Return the temple coins through the back door', type: 'carry',
      items: [item('coins', 'bag of coins', 'small', 17, 3)], dest: { x: 14, z: 6, name: 'coin chest' },
    },
    niche: {
      short: 'Niche lamp', name: 'Trim the lamp in the wall niche', type: 'carry', who: ['neri'], needs: ['neri'],
      refusal: 'Only Neri fits through the crawl hole.',
      items: [item('lamp', 'niche lamp', 'small', 3, 7)], dest: { x: 21, z: 9, name: 'cella lampstand' },
    },
    marble: {
      short: 'Marble block', name: 'Haul the marble block to the sculptor', type: 'carry', needs: ['tobiah'],
      items: [item('amphora', 'marble block', 'heavy', 24, 18)], dest: { x: 29, z: 6, name: "sculptor's bench" },
    },
    bread: {
      short: 'Warm bread', name: 'Warm bread for the sculptor', type: 'carry', warm: 28, who: ['lucius'], needs: ['lucius'],
      refusal: 'Only Lucius is quick enough to bring it warm.',
      items: [item('bread', 'warm bread', 'small', 17, 20)], dest: { x: 28, z: 7, name: "sculptor's stool" },
    },
    steps: work('Sweep steps', 'Sweep the temple steps', 'Sweep', 17, 12, 5, 2.5, {
      dust: { stages: [[[[9, 5], [17, 13]], [[26, 5], [17, 13]], [[17, 3], [17, 13]]], [[[17, 13], [17, 15]]]], out: [17, 15] },
    }),
    hinge: work('Mend hinge', 'Mend the gate hinge', 'Mend', 18, 11, 6, 3, { who: ['tirzah'], needs: ['tirzah'] }),
  },
});

const mission = (id, name, difficulty, par, light, story, intro, kids, people, tasks) => ({ id, name, difficulty, par, light, story, intro, kids, people, tasks });

export default {
  id: 'athens', name: 'Athens',
  blurb: 'City of marble and philosophers: a crowded agora of altars and statues, the hill of the judges, and the great temple on the rock.',
  maps: { agora: AGORA, hill: HILL, rock: ROCK },
  locations: [
    {
      id: 'athens-agora', name: 'The Agora', map: 'agora', start: true, pos: [50, 80], links: ['athens-hill', 'athens-rock'],
      missions: [
        mission('athens-agora-1', 'Altars Everywhere', 121, 330, 'morning',
          'The agora is full of altars to every god Athens ever heard of, and one that has no name at all. Visit them in the right order, and stand still as a statue if anyone looks.',
          'Stand on a plinth to pass for a statue. The offerings go in order.', ['dalia', 'lucius'], ['zeno', 'hermon', 'nikias', 'theano'], ['offerings', 'garland', 'bread', 'paving']),
        mission('athens-agora-2', 'The Lost Scroll', 125, 360, 'noon',
          'A scroll has gone missing from the locked library, the water clock has stopped, and a great amphora waits for the potter.',
          'The library has a crawl hole at the back.', ['neri', 'tirzah', 'tobiah'], ['zeno', 'nikias', 'phryne', 'theano', 'alcaeus', 'skylax'], ['scroll', 'clock', 'amphora', 'lamps', 'offerings']),
        mission('athens-agora-3', 'Market of Ideas', 130, 470, 'evening',
          'Everyone in Athens talks, and everyone looks. Five helpers and a whole agora of argument.',
          'Pose as statues between chores.', ['dalia', 'neri', 'tobiah', 'tirzah', 'lucius'],
          ['zeno', 'hermon', 'nikias', 'theano', 'phryne', 'alcaeus', 'skylax'], ['offerings', 'garland', 'clock', 'scroll', 'amphora', 'bread', 'paving', 'lamps']),
      ],
    },
    {
      id: 'athens-hill', name: 'Mars Hill', map: 'hill', pos: [22, 48], links: ['athens-agora', 'athens-rock'],
      missions: [
        mission('athens-hill-1', 'Lamps Up the Hill', 122, 340, 'evening',
          'The judges meet on the hill of Ares at dawn. Light the way up for them, one landing after another.',
          'Lamps go in order, bottom to top. The summit gate opens while a plate is held.', ['tirzah', 'lucius'], ['ariston', 'damaris', 'kallias', 'dionysius'], ['steps', 'bench', 'bread']),
        mission('athens-hill-2', 'Stone for the Council', 127, 390, 'noon',
          'The council has no seats left, and the old judge sleeps in the sun. Bring him a seat and tuck his notes beside him without waking him.',
          'Somebody must stand on the plate while Tobiah carries through the gate.', ['dalia', 'neri', 'tobiah'], ['ariston', 'damaris', 'kallias', 'theano', 'dionysius', 'skylax'], ['seat', 'speech', 'awning', 'sweep']),
        mission('athens-hill-3', 'The Council Meets', 134, 500, 'evening',
          'Every philosopher in Athens is on the hill tonight. This is the busiest night of the year.',
          'The steps are the long way round. Use the wall, the gate and the dark.', ['dalia', 'neri', 'tobiah', 'tirzah', 'lucius'],
          ['ariston', 'damaris', 'kallias', 'theano', 'dionysius', 'skylax'], ['steps', 'seat', 'speech', 'awning', 'bench', 'bread', 'water', 'sweep']),
      ],
    },
    {
      id: 'athens-rock', name: 'The Acropolis', map: 'rock', pos: [78, 48], links: ['athens-agora', 'athens-hill'],
      missions: [
        mission('athens-rock-1', 'Feet of the Goddess', 123, 350, 'noon',
          'The great statue needs her feet polished before the festival, but the inner chamber is closed by a gate too heavy for helpers to lift.',
          'The heavy gate stays up only while Tobiah holds it.', ['tobiah', 'lucius'], ['timon', 'lysis', 'phidon'], ['polish', 'bread', 'steps']),
        mission('athens-rock-2', 'Incense and Robes', 129, 400, 'noon',
          'Incense goes in, the sacred robe comes out, and the temple coins belong in their chest behind a locked back door.',
          'The back door is locked and a crawl hole leads to a lamp niche.', ['neri', 'tirzah', 'tobiah'], ['timon', 'kleon', 'lysis', 'phidon', 'nike'], ['robe', 'incense', 'treasury', 'niche', 'hinge']),
        mission('athens-rock-3', 'Festival Eve', 138, 520, 'evening',
          'Warders walk the colonnade, the sculptor works late and the priestess keeps her vigil. Everything must be ready by dawn.',
          'Hide behind the columns: they block sight completely.', ['dalia', 'neri', 'tobiah', 'tirzah', 'lucius'],
          ['timon', 'kleon', 'lysis', 'phidon', 'nike', 'skylax'], ['wreath', 'polish', 'robe', 'incense', 'treasury', 'niche', 'marble', 'bread']),
      ],
    },
  ],
};
