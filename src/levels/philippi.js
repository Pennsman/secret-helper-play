// Philippi: a Roman colony in Macedonia, where Paul first met Europe. Lydia sold purple cloth by the river,
// the jailer's cells shook at midnight, and the soldiers of the forum kept the peace. See docs/LEVELS.md.
import { SMALL, NOT_BIG, ALL } from '../sim/fits.js?v=120e86f';
import { stop, person, f, hide, item, lamp, work, soldier, plan } from './kit.js?v=120e86f';

// A. Lydia's riverside: open green bank, reeds to hide in, drying lines, a locked store.
const RIVER = {
  theme: 'riverbank',
  thicket: 'reeds',
  rows: plan(32, 22, ',', (m) => {
    m.rect(1, 17, 30, 20, '~');
    m.rect(1, 14, 4, 16, 'h'); m.rect(1, 13, 5, 13, '"'); m.rect(5, 14, 5, 16, '"');
    // The dye house, with a locked store at the near end.
    m.box(1, 1, 12, 8, '#'); m.rect(2, 2, 11, 7, 'w');
    m.rect(8, 2, 8, 7, '#'); m.put(8, 4, 'L'); m.put(6, 8, ',');
    m.put(12, 3, 'o');
    // The drying yard, fenced by a low wall with two gaps.
    m.rect(15, 11, 29, 11, '='); m.put(18, 11, ','); m.put(25, 11, ',');
    // The place of prayer: figs by the water.
    for (const [x, z] of [[27, 13], [29, 13], [28, 15], [26, 16], [20, 16], [21, 15]]) m.put(x, z, 't');
    m.rect(8, 11, 8, 11, ',');
  }),
};

Object.assign(RIVER, {
  rooms: [
    { name: 'Dye Room', x: 5, z: 4.5 }, { name: 'Wool Store', x: 10.4, z: 4.6 }, { name: 'Drying Yard', x: 22, z: 2.2 },
    { name: 'Prayer Place', x: 26, z: 14.4 }, { name: 'Riverbank', x: 12, z: 18.2 }, { name: 'Reed Hideout', x: 3, z: 15 },
  ],
  rugs: [{ x: 27.6, z: 14.6, w: 3.2, d: 2.4, color: '#7a3b78' }],
  decor: [{ type: 'fishmark', x: 17, z: 14.6, rot: 0 }, { type: 'gatepost', x: 14.2, z: 11.2, rot: 0 }],
  furniture: [
    f('dyevat', 3, 3, 'low', 2), f('dyevat', 3, 6, 'low', 2), f('barrel', 7, 2, 'low'), f('workbench', 7, 5, 'low'),
    f('sacks', 9, 2, 'low'), f('crates', 11, 2, 'tall'), f('shelf', 11, 6, 'tall'), f('chest', 9, 6, 'low'),
    f('nets', 15, 3, 'low', 3), f('nets', 20, 3, 'low', 3), f('nets', 25, 3, 'low', 3),
    f('nets', 15, 8, 'low', 3), f('nets', 25, 8, 'low', 3), f('dyevat', 20, 8, 'low', 2),
    f('stall', 10, 12, 'tall'), f('cart', 17, 13, 'low', 2), f('barrel', 13, 15, 'low'), f('bench', 27, 14, 'low', 2),
    f('boat', 14, 16, 'low', 2), f('nets', 7, 15, 'low', 2), f('oven', 30, 9, 'low'), f('well', 12, 10, 'low'),
    f('lampstand', 23, 15, 'tall'),
  ],
  hides: [
    hide('basket', 'wool basket', 11, 4, SMALL), hide('curtain', 'drying cloth', 17, 5, ALL, 3), hide('bush', 'oleander', 14, 9, NOT_BIG),
    hide('jar', 'dye jar', 22, 9, SMALL), hide('bush', 'reed bed', 8, 16, NOT_BIG), hide('bush', 'reed bed', 18, 16, NOT_BIG),
    hide('hay', 'heap of fleece', 29, 6, ALL), hide('basket', 'cloth basket', 19, 10, SMALL),
  ],
  start: [[1, 14], [3, 14], [2, 15], [1, 16], [3, 16]],
  people: {
    lydia: person('Lydia', 'woman', '#7a3b78', 1.45, 90, 6.5, 1, '"Purple does not hide a secret!"', [
      stop(18, 4, 5, 90), stop(22, 6, 4, 0), stop(13, 9, 5, 180), stop(5, 5, 5, 270), stop(7, 10, 3, 0), stop(27, 10, 4, 0), stop(23, 12, 3, 90),
    ]),
    eutychus: person('Dyer Eutychus', 'man', '#47617a', 1.6, 80, 7, 0.9, '"Blue hands on my cloth!"', [
      stop(5, 6, 5, 90), stop(9, 10, 4, 0), stop(16, 7, 5, 270), stop(24, 6, 5, 0), stop(13, 12, 3, 180),
    ]),
    tabitha: person('Servant Tabitha', 'youth', '#b8864a', 2.0, 75, 7, 0.9, '"I saw you! Who sent you?"', [
      stop(9, 9, 3, 0), stop(19, 12, 4, 90), stop(28, 10, 4, 180), stop(21, 6, 4, 270), stop(14, 13, 3, 180),
    ]),
    nicanor: person('Fisher Nicanor', 'man', '#6b7a52', 1.4, 80, 7, 0.95, '"Landing more than fish, are we?"', [
      stop(12, 15, 7, 180), stop(20, 14, 6, 0), stop(16, 15, 5, 90), stop(9, 14, 5, 270),
    ]),
    zilpah: person('Old Zilpah', 'elder', '#8c6a90', 1.1, 80, 5, 1.3, '"I was only resting by the water."', [stop(13, 13, 999, 180)], { nap: { sleep: 14, wake: 9 } }),
    argos: person('Argos the dog', 'dog', '#a8753f', 1.9, 120, 5, 1.5, 'Woof!', [stop(14, 12, 6, 0), stop(26, 9, 6, 90), stop(22, 14, 6, 180), stop(6, 10, 5, 0)]),
  },
  tasks: {
    cloths: {
      short: 'Hang cloths', name: "Hang each cloth on its own line", type: 'carry',
      items: [
        item('cloth', 'purple cloth', 'small', 3, 5, { dest: { x: 16, z: 4, name: 'purple line' } }),
        item('cloth', 'red cloth', 'small', 6, 5, { dest: { x: 21, z: 4, name: 'red line' } }),
        item('cloth', 'blue cloth', 'small', 5, 2, { dest: { x: 26, z: 4, name: 'blue line' } }),
      ],
      dest: { x: 16, z: 4, name: 'purple line' },
      hint: 'Each cloth belongs on the line of its own colour.',
    },
    lantern: work('High lantern', 'Hang the lantern on the high post', 'Hang', 22, 13, 5, 1.5, { high: true, who: ['dalia'], needs: ['dalia'] }),
    prayer: work('Sweep prayer', 'Sweep the place of prayer', 'Sweep', 24, 14, 5, 2.5, {
      dust: { stages: [[[[22, 12], [24, 15]], [[29, 12], [24, 15]], [[25, 16], [24, 15]]]], out: [24, 15] },
    }),
    press: work('Mend press', "Mend the dye press", 'Mend', 7, 5, 6, 3, { who: ['tirzah'], needs: ['tirzah'] }),
    thread: {
      short: 'Purple thread', name: 'Fetch the purple thread from the store', type: 'carry', who: ['neri'], needs: ['neri'],
      refusal: 'Neri can slip in through the crawl hole and know exactly where it is.',
      items: [item('spindle', 'purple thread', 'small', 10, 3)], dest: { x: 14, z: 3, name: "Lydia's table" },
      hint: 'The wool store is locked, but a crawl hole opens on the yard.',
    },
    tub: {
      short: 'Dye tub', name: 'Haul the heavy dye tub to the dye room', type: 'carry', needs: ['tobiah'],
      items: [item('amphora', 'dye tub', 'heavy', 18, 14)], dest: { x: 5, z: 4, name: 'the dye room floor' },
    },
    bread: {
      short: 'Warm bread', name: 'Warm bread for the women at prayer', type: 'carry', warm: 26, who: ['lucius'], needs: ['lucius'],
      refusal: 'Only Lucius is quick enough to bring it warm.',
      items: [item('bread', 'warm bread', 'small', 29, 9)], dest: { x: 27, z: 15, name: 'prayer place' },
    },
    water: {
      short: 'Vat water', name: 'Carry water from the well to the vats', type: 'carry',
      items: [item('waterjar', 'water jar', 'medium', 12, 11), item('waterjar', 'water jar', 'medium', 13, 11)],
      dest: { x: 4, z: 5, name: 'dye vat' },
    },
  },
});


// B. The jail: a dark block of cells off one corridor, a sleeping jailer, and a barred inner dungeon that only
// a midnight prayer opens. Lamps burn in the corridor; the cells are deep shadow.
const JAIL = {
  theme: 'prison',
  thicket: 'cloth',
  dark: true,
  rows: plan(30, 21, '#', (m) => {
    m.rect(1, 8, 28, 10, '.');
    for (const cx of [2, 8, 14, 20]) { m.rect(cx, 2, cx + 4, 6, '.'); m.put(cx + 2, 7, 'L'); }
    m.rect(26, 2, 28, 6, '.'); m.put(27, 7, 'L');
    m.rect(1, 11, 3, 12, '.');
    m.rect(1, 14, 3, 17, 'h'); m.rect(1, 13, 4, 13, '"'); m.rect(4, 14, 4, 17, '"');
    m.rect(8, 11, 8, 12, '.'); m.rect(6, 13, 11, 19, '.');
    m.rect(20, 11, 20, 12, '.'); m.rect(14, 13, 27, 19, '.');
  }),
};
Object.assign(JAIL, {
  rooms: [
    { name: 'Cell One', x: 4, z: 3.2 }, { name: 'Cell Two', x: 10, z: 3.2 }, { name: 'Cell Three', x: 16, z: 3.2 }, { name: 'Cell Four', x: 22, z: 3.2 },
    { name: 'Inner Dungeon', x: 27, z: 3.2 }, { name: 'Long Corridor', x: 14, z: 9.2 }, { name: 'Store', x: 8.5, z: 16 }, { name: "Jailer's Room", x: 20.5, z: 16 },
    { name: 'Hideout', x: 2, z: 15.4 },
  ],
  rugs: [{ x: 20.5, z: 16.5, w: 4, d: 2.6, color: '#6e3a30' }],
  decor: [],
  lights: [lamp(3, 9, 5.5), lamp(10, 9, 5.5), lamp(17, 9, 5.5), lamp(24, 9, 5.5), lamp(21, 14, 4, true), lamp(8, 15, 3.5)],
  furniture: [
    f('bench', 3, 3, 'low', 2), f('chest', 6, 5, 'low'), f('bench', 9, 5, 'low', 2), f('shelf', 10, 2, 'tall'), f('barrel', 12, 3, 'low'),
    f('bench', 15, 3, 'low', 2), f('crates', 18, 5, 'low'), f('bench', 21, 5, 'low', 2), f('sacks', 24, 3, 'low'),
    f('bench', 26, 4, 'low', 2), f('anvil', 28, 2, 'low'), f('lampstand', 12, 8, 'tall'),
    f('barrel', 11, 14, 'low'), f('crates', 7, 14, 'tall'), f('sacks', 10, 18, 'low'), f('shelf', 6, 19, 'tall'), f('cart', 7, 17, 'low', 2),
    f('table', 19, 15, 'low', 2), f('bench', 19, 17, 'low', 2), f('oven', 26, 14, 'low'), f('shelf', 15, 13, 'tall', 2), f('amphorae', 26, 18, 'low'), f('anvil', 15, 18, 'low'),
  ],
  hides: [
    hide('hay', 'straw heap', 6, 2, ALL), hide('hay', 'straw heap', 17, 5, ALL), hide('basket', 'laundry basket', 11, 3, SMALL),
    hide('curtain', 'cell blanket', 21, 3, ALL, 2), hide('jar', 'oil jar', 9, 19, SMALL), hide('lowtable', 'guard bench', 22, 17, NOT_BIG, 2),
    hide('basket', 'bread basket', 24, 14, SMALL), hide('bush', 'moss in the corner', 14, 6, NOT_BIG),
  ],
  start: [[1, 14], [3, 14], [2, 15], [1, 16], [3, 16]],
  people: {
    cassius: person('Jailer Cassius', 'man', '#59607a', 1.5, 80, 7, 0.9, '"Prisoners do not have helpers!"', [stop(20, 14, 999, 90)], { nap: { sleep: 14, wake: 9 } }),
    quintus: person('Warder Quintus', 'man', '#6b4a3a', 1.6, 80, 7.5, 1, '"Halt! Who walks my corridor?"', [
      stop(2, 9, 4, 0), stop(14, 9, 3, 0), stop(27, 9, 4, 180), stop(20, 12, 3, 90), stop(23, 16, 5, 0), stop(8, 12, 3, 270), stop(9, 17, 4, 90), stop(14, 9, 3, 180),
    ], { lamp: 3 }),
    tertius: person('Warder Tertius', 'man', '#4f5a68', 1.55, 85, 7, 1, '"I heard something in the dark."', [
      stop(27, 9, 5, 180), stop(8, 9, 4, 180), stop(2, 11, 4, 270), stop(8, 9, 3, 0), stop(16, 18, 4, 90), stop(25, 16, 5, 0), stop(20, 12, 3, 270),
    ], { lamp: 3 }),
    philo: person('Old Philo', 'elder', '#887a6a', 1.1, 75, 5, 1.2, '"I was only dreaming of the sea."', [stop(12, 16, 999, 0)], { nap: { sleep: 12, wake: 9 } }),
  },
  tasks: {
    supper: {
      short: 'Warm supper', name: 'Warm supper for the men of Cell Two', type: 'carry', warm: 26, who: ['lucius'], needs: ['lucius'],
      refusal: 'Only Lucius is quick enough to bring it warm.',
      items: [item('bread', 'warm bread', 'small', 25, 15)], dest: { x: 10, z: 8, name: 'food hatch of Cell Two' },
      hint: 'From the jailer\'s oven to Cell Two in 26 seconds. Its door is locked.',
    },
    water: {
      short: 'Water jar', name: 'Carry water to Cell Three', type: 'carry',
      items: [item('waterjar', 'water jar', 'medium', 11, 17)], dest: { x: 16, z: 4, name: 'Cell Three' },
    },
    salve: {
      short: 'Healing salve', name: 'Take soothing salve to the tired men in Cell One', type: 'carry',
      items: [item('herbs', 'healing salve', 'small', 10, 15)], dest: { x: 4, z: 4, name: 'Cell One' },
    },
    window: work('Window lamp', 'Light the lamp over the corridor', 'Light', 12, 8, 5, 1.5, { high: true, who: ['dalia'], needs: ['dalia'] }),
    chain: {
      short: 'Iron chain', name: 'Haul the heavy chain to the smith', type: 'carry', needs: ['tobiah'],
      items: [item('rope', 'iron chain', 'heavy', 7, 18)], dest: { x: 16, z: 18, name: "smith's anvil" },
    },
    hook: {
      short: 'Spare key', name: 'Hang the spare key back on its hook', type: 'carry', who: ['neri'], needs: ['neri'],
      refusal: 'Neri is the quietest, and the key is on a creaky board.',
      items: [item('coins', 'spare key', 'small', 9, 15)], dest: { x: 16, z: 14, name: "jailer's hook" },
    },
    sweep: work('Sweep cells', 'Sweep the stone corridor', 'Sweep', 6, 9, 5, 2.5, {
      dust: { stages: [[[[2, 8], [9, 9]], [[16, 10], [9, 9]], [[26, 8], [9, 9]]]], out: [9, 9] },
    }),
    pray: work('Pray at night', 'Pray quietly at midnight', 'Pray', 14, 9, 8, 0.6, {
      after: ['supper'], opens: [[27, 7]], hint: 'At midnight the ground shakes and the great door swings open.',
    }),
    letter: {
      short: 'The letter', name: 'Carry the letter from the inner cell to the jailer', type: 'carry', after: ['pray'],
      items: [item('scroll', 'letter', 'small', 27, 4)], dest: { x: 19, z: 14, name: "jailer's table" },
    },
  },
});

// C. The forum: a Roman colony's square, with colonnades, offices and soldiers who raise the alarm.
const FORUM = {
  theme: 'forum',
  thicket: 'vines',
  rows: plan(32, 22, '.', (m) => {
    m.rect(1, 15, 30, 20, ',');
    m.rect(1, 18, 3, 20, 'h'); m.rect(1, 17, 4, 17, '"'); m.rect(4, 18, 4, 20, '"');
    // The basilica, with an archive behind a locked door.
    m.box(10, 1, 24, 6, '#'); m.rect(11, 2, 23, 5, 'w'); m.put(17, 6, 'w');
    m.rect(15, 2, 15, 5, '#'); m.put(15, 4, 'L');
    // A treasury to the west, and a locked records office to the east with a crawl hole to the street.
    m.box(1, 8, 8, 13, '#'); m.rect(2, 9, 7, 12, 'w'); m.put(8, 10, 'w');
    m.box(24, 8, 30, 13, '#'); m.rect(25, 9, 29, 12, 'w'); m.put(24, 11, 'L'); m.put(27, 13, 'o');
  }),
};
Object.assign(FORUM, {
  rooms: [
    { name: 'Basilica', x: 19.5, z: 3.4 }, { name: 'Archive', x: 12.6, z: 3.4 }, { name: 'Treasury', x: 4.5, z: 9.6 }, { name: 'Records Office', x: 26.8, z: 9.6 },
    { name: 'The Forum', x: 16, z: 11 }, { name: 'Market Street', x: 16, z: 16.2 }, { name: 'Hideout', x: 2, z: 18.8 },
  ],
  rugs: [{ x: 19.5, z: 3.5, w: 5, d: 2, color: '#8e2f26' }, { x: 4.5, z: 10.5, w: 3, d: 2, color: '#35607a' }],
  decor: [{ type: 'gatepost', x: 9.5, z: 14.5, rot: 0 }, { type: 'gatepost', x: 23.5, z: 14.5, rot: 0 }],
  furniture: [
    f('pillar', 9, 7, 'tall'), f('pillar', 12, 7, 'tall'), f('pillar', 15, 7, 'tall'), f('pillar', 19, 7, 'tall'), f('pillar', 22, 7, 'tall'), f('pillar', 25, 7, 'tall'),
    f('statue', 16, 10, 'low'), f('fountain', 20, 11, 'low', 2, 2), f('statue', 11, 12, 'low'),
    f('desk', 20, 2, 'low', 2), f('bench', 12, 5, 'low'), f('scrolls', 13, 2, 'low'), f('shelf', 11, 2, 'tall'),
    f('counter', 3, 9, 'low', 3), f('chest', 6, 11, 'low'), f('shelf', 2, 12, 'tall'),
    f('desk', 26, 9, 'low', 2), f('shelf', 29, 11, 'tall'), f('chest', 25, 12, 'low'),
    f('stall', 6, 16, 'tall'), f('stall', 12, 16, 'tall'), f('cart', 19, 16, 'low', 2), f('amphorae', 26, 16, 'low'), f('barrel', 22, 16, 'low'), f('well', 29, 15, 'low'),
    f('oven', 9, 19, 'low'), f('crates', 13, 19, 'low'), f('sacks', 24, 19, 'low'),
  ],
  hides: [
    hide('curtain', 'hall curtain', 21, 5, ALL, 1), hide('bush', 'laurel bush', 2, 15, NOT_BIG), hide('jar', 'oil jar', 10, 17, SMALL),
    hide('basket', 'fig basket', 14, 19, SMALL), hide('bush', 'laurel bush', 28, 17, NOT_BIG), hide('lowtable', 'moneychanger table', 17, 13, NOT_BIG, 2),
    hide('basket', 'scroll basket', 23, 3, SMALL), hide('hay', 'bales of cloth', 20, 19, ALL),
  ],
  start: [[1, 18], [3, 18], [2, 19], [1, 20], [3, 20]],
  people: {
    varro: soldier('Legionary Varro', '#a23a2c', [stop(17, 8, 7, 90), stop(17, 12, 3, 0), stop(8, 14, 4, 90), stop(17, 12, 3, 180), stop(25, 14, 4, 90), stop(17, 8, 3, 90)]),
    faustus: soldier('Centurion Faustus', '#8e2f26', [stop(6, 14, 4, 0), stop(14, 9, 5, 0), stop(26, 14, 4, 180), stop(20, 14, 3, 270), stop(11, 9, 4, 180)]),
    sentry: soldier('Sentry Lupus', '#a23a2c', [stop(13, 14, 7, 90), stop(21, 9, 6, 270), stop(27, 17, 5, 180), stop(8, 18, 5, 0)]),
    rufus: person('Magistrate Rufus', 'man', '#5c4a7a', 1.3, 80, 6, 0.9, '"A secret in my forum?"', [stop(20, 3, 999, 90)], { nap: { sleep: 15, wake: 9 } }),
    chloe: person('Baker Chloe', 'woman', '#a3586c', 1.45, 90, 6.5, 1, '"Little thieves of good deeds!"', [stop(10, 18, 5, 0), stop(17, 14, 4, 180), stop(25, 18, 5, 90), stop(5, 15, 3, 0)]),
    dion: person('Boy Dion', 'youth', '#3d7c86', 2.0, 75, 7, 0.9, '"I saw something!"', [stop(14, 11, 3, 0), stop(22, 14, 4, 90), stop(9, 10, 4, 180), stop(18, 18, 3, 270), stop(27, 15, 4, 0)]),
    hermes: person('Old Hermes', 'elder', '#887a6a', 1.1, 75, 5, 1.2, '"I was only resting my eyes."', [stop(5, 10, 999, 0)], { nap: { sleep: 13, wake: 9 } }),
  },
  tasks: {
    seals: {
      short: 'Three seals', name: 'Carry the three seals to their offices, in order', type: 'carry', ordered: true,
      items: [
        item('scroll', 'treasury seal', 'small', 17, 4, { dest: { x: 4, z: 11, name: 'treasury counter' } }),
        item('scroll', 'records seal', 'small', 22, 4, { dest: { x: 12, z: 4, name: 'archive bench' } }),
        item('scroll', 'magistrate seal', 'small', 27, 10, { dest: { x: 21, z: 3, name: "magistrate's desk" } }),
      ],
      dest: { x: 4, z: 11, name: 'treasury counter' },
      hint: 'Treasury first, then the archive, then the magistrate. The archive and the records office are locked.',
    },
    banner: work('Banner', 'Hang the festival banner from the high pillar', 'Hang', 19, 7, 5, 1.5, { high: true, who: ['dalia'], needs: ['dalia'] }),
    rods: {
      short: 'Heavy rods', name: 'Carry the heavy bundle of rods to the rostrum', type: 'carry', needs: ['tobiah'],
      items: [item('wood', 'bundle of rods', 'heavy', 28, 19)], dest: { x: 16, z: 11, name: 'rostrum' },
    },
    bread: {
      short: 'Warm bread', name: 'Warm bread for the sentry', type: 'carry', warm: 24, who: ['lucius'], needs: ['lucius'],
      refusal: 'Only Lucius is quick enough to bring it warm.',
      items: [item('bread', 'warm bread', 'small', 9, 20)], dest: { x: 20, z: 9, name: "sentry's post" },
    },
    paving: work('Sweep forum', 'Sweep the square', 'Sweep', 14, 9, 5, 2.5, {
      dust: { stages: [[[[11, 10], [14, 12]], [[20, 9], [14, 12]], [[8, 14], [14, 12]]]], out: [14, 12] },
    }),
    ledger: {
      short: 'Ledger', name: 'Fetch the lost ledger from the records office', type: 'carry', who: ['neri'], needs: ['neri'],
      refusal: 'Neri can slip through the crawl hole from the street.',
      items: [item('scroll', 'ledger', 'small', 28, 11)], dest: { x: 13, z: 14, name: 'moneychanger' },
    },
    oil: {
      short: 'Lamp oil', name: 'Fill the basilica lamps with oil', type: 'carry',
      items: [item('oil', 'oil jar', 'medium', 10, 18), item('oil', 'oil jar', 'medium', 11, 18)], dest: { x: 22, z: 3, name: 'basilica lampstand' },
    },
    arch: work('Mend gate', 'Mend the broken gate hinge', 'Mend', 24, 10, 6, 3, { who: ['tirzah'], needs: ['tirzah'] }),
  },
});

const mission = (id, name, difficulty, par, light, story, intro, kids, people, tasks) => ({ id, name, difficulty, par, light, story, intro, kids, people, tasks });

export default {
  id: 'philippi', name: 'Philippi',
  blurb: 'A Roman colony in Macedonia: purple cloth by the river, a jail where the ground shakes at midnight, and a forum full of soldiers.',
  maps: { river: RIVER, jail: JAIL, forum: FORUM },
  locations: [
    {
      id: 'philippi-river', name: "Lydia's Riverside", map: 'river', start: true, pos: [50, 80], links: ['philippi-jail', 'philippi-forum'],
      missions: [
        mission('philippi-river-1', 'Purple by the River', 105, 280, 'morning',
          "Lydia sells the finest purple in Macedonia, and her yard is a fence of drying cloth. Help her before the market opens.",
          'Each cloth hangs on its own line.', ['dalia', 'lucius'], ['lydia', 'eutychus', 'tabitha', 'zilpah'], ['cloths', 'lantern', 'prayer', 'bread']),
        mission('philippi-river-2', 'The Locked Store', 108, 300, 'noon',
          'The purple thread is in the locked store, and the dye press has cracked. Lydia must not find out who mended it.',
          'A crawl hole opens on the yard.', ['neri', 'tirzah', 'tobiah'], ['lydia', 'eutychus', 'tabitha', 'nicanor', 'argos'], ['thread', 'press', 'tub', 'water', 'cloths']),
        mission('philippi-river-3', 'Prayer on the Bank', 112, 380, 'evening',
          'Women gather by the river to pray, and everything must be ready, from the lantern to the warm bread.',
          'Five helpers, one yard: look down every line of cloth.', ['dalia', 'neri', 'tobiah', 'tirzah', 'lucius'],
          ['lydia', 'eutychus', 'tabitha', 'nicanor', 'zilpah', 'argos'], ['cloths', 'lantern', 'prayer', 'press', 'thread', 'tub', 'bread', 'water']),
      ],
    },
    {
      id: 'philippi-jail', name: 'The Inner Prison', map: 'jail', pos: [22, 50], links: ['philippi-river', 'philippi-forum'],
      missions: [
        mission('philippi-jail-1', 'Supper in the Dark', 106, 330, 'evening',
          'Two travellers are kept in the jail, tired and hungry, and nobody has brought them supper. The jailer snores by his oven, and a warder walks the corridor with a lamp.',
          'In the dark you are hard to see. Tirzah can pick the cell locks.', ['tirzah', 'lucius'], ['cassius', 'quintus', 'philo'], ['supper', 'water', 'salve']),
        mission('philippi-jail-2', 'Chains and Keys', 110, 360, 'evening',
          'The warders have left the heavy chain on the floor and the spare key in the wrong place. Put the jail in order before morning.',
          'Warders carry their own light. Keep to the dark between lamps.', ['dalia', 'neri', 'tobiah'], ['cassius', 'quintus', 'tertius', 'philo'], ['window', 'chain', 'hook', 'sweep']),
        mission('philippi-jail-3', 'Midnight', 115, 470, 'evening',
          'At midnight the ground shakes a little and the great door swings open, and everybody ends up friends. But the quiet helpers have work to do first.',
          'First the supper, then the prayer. After that the great door opens.', ['dalia', 'neri', 'tobiah', 'tirzah', 'lucius'],
          ['cassius', 'quintus', 'tertius', 'philo'], ['supper', 'water', 'salve', 'window', 'chain', 'pray', 'letter', 'hook']),
      ],
    },
    {
      id: 'philippi-forum', name: 'The Forum', map: 'forum', pos: [78, 50], links: ['philippi-river', 'philippi-jail'],
      missions: [
        mission('philippi-forum-1', 'Seals in Order', 107, 330, 'noon',
          'Roman soldiers keep the peace here, and each one calls out the whole watch the moment he is sure of a child. The seals must reach three offices, one after the other.',
          'Soldiers shout when they are sure. Duck out of sight before they are.', ['tirzah', 'lucius'], ['varro', 'sentry', 'rufus', 'chloe'], ['seals', 'bread', 'paving']),
        mission('philippi-forum-2', 'The Festival Banner', 111, 360, 'noon',
          'The colony celebrates the emperor tomorrow. The banner, the rods and the lamps are all behind.',
          'Soldiers and sharp-eyed children both. Watch the colonnade.', ['dalia', 'neri', 'tobiah'], ['varro', 'faustus', 'sentry', 'chloe', 'dion', 'rufus'], ['banner', 'rods', 'ledger', 'oil']),
        mission('philippi-forum-3', 'The Whole Watch', 118, 480, 'evening',
          'The magistrates are in a temper and every soldier is on parade. This is the busiest forum in Macedonia.',
          'Three soldiers: each one that sees you shouts for the others.', ['dalia', 'neri', 'tobiah', 'tirzah', 'lucius'],
          ['varro', 'faustus', 'sentry', 'rufus', 'chloe', 'dion', 'hermes'], ['seals', 'banner', 'rods', 'ledger', 'bread', 'paving', 'oil', 'arch']),
      ],
    },
  ],
};
