// Ephesus: a grand harbour city of marble streets, where Paul taught for two years. Gentle, busy day-of-work levels.
import { SMALL, NOT_BIG, ALL } from '../sim/fits.js?v=120e86f';
import { stop, person, f, hide, item, work, plan, warmBread, crawler, heavy, high, mend, mission, hideout } from './kit.js?v=120e86f';

// A. The library: a marble colonnade round a reading hall, a locked scroll room with a crawl hole to the garden.
let LIB_START;
const LIBRARY = {
  theme: 'synagogue', thicket: 'vines',
  rows: plan(36, 22, ',', (m) => {
    LIB_START = hideout(m, 1, 17);
    m.box(4, 1, 31, 12, '#'); m.rect(5, 2, 30, 11, '.');
    m.rect(5, 6, 30, 6, '#'); m.put(12, 6, '.'); m.put(24, 6, '.');
    m.rect(18, 2, 18, 5, '#'); m.put(18, 3, 'L'); m.put(31, 4, 'o');
    m.rect(11, 12, 15, 12, '.');
  }),
};
Object.assign(LIBRARY, {
  rooms: [{ name: 'Reading Hall', x: 11, z: 4 }, { name: 'Scroll Room', x: 24, z: 3.4 }, { name: 'Colonnade', x: 18, z: 9 }, { name: 'Marble Street', x: 18, z: 15.6 }, { name: 'Garden', x: 33.5, z: 7 }, { name: 'Hideout', x: 2, z: 18 }],
  rugs: [{ x: 11, z: 9, w: 5, d: 2, color: '#35607a' }],
  decor: [{ type: 'gatepost', x: 10.5, z: 13.5, rot: 0 }, { type: 'gatepost', x: 16.5, z: 13.5, rot: 0 }],
  furniture: [
    f('shelf', 6, 2, 'tall', 3), f('desk', 9, 4, 'low', 2), f('lampstand', 15, 2, 'tall'), f('bench', 7, 5, 'low', 2), f('chest', 15, 4, 'low'),
    f('shelf', 21, 2, 'tall', 2), f('chest', 27, 4, 'low'), f('barrel', 22, 5, 'low'),
    f('pillar', 7, 8, 'tall'), f('pillar', 20, 8, 'tall'), f('bench', 24, 9, 'low', 2), f('amphorae', 28, 10, 'low'),
    f('cart', 22, 16, 'low', 2), f('fountain', 12, 17, 'low', 2, 2), f('stall', 28, 15, 'tall'), f('olive', 6, 14, 'tall'), f('barrel', 30, 19, 'low'),
  ],
  hides: [
    hide('curtain', 'reading curtain', 13, 2, ALL, 2), hide('basket', 'scroll basket', 6, 4, SMALL), hide('jar', 'oil jar', 14, 10, SMALL),
    hide('bush', 'myrtle', 8, 18, NOT_BIG), hide('hay', 'cart of reeds', 25, 16, ALL), hide('basket', 'papyrus basket', 30, 9, SMALL), hide('bush', 'myrtle', 33, 12, NOT_BIG),
  ],
  start: LIB_START,
  people: {
    celsus: person('Librarian Celsus', 'man', '#5c4a7a', 1.4, 80, 7, 0.9, '"Who is rearranging my shelves?"', [stop(9, 5, 6, 90), stop(14, 8, 5, 0), stop(24, 8, 4, 180), stop(21, 4, 4, 0), stop(17, 10, 3, 90)]),
    lydia: person('Reader Lydia', 'woman', '#8e4b5d', 1.45, 90, 6.5, 1, '"Did the scrolls move?"', [stop(13, 9, 5, 0), stop(8, 7, 5, 90), stop(26, 9, 5, 180), stop(16, 15, 4, 0), stop(9, 13, 3, 90)]),
    nikos: person('Copyist Nikos', 'youth', '#3d7c86', 2.0, 75, 7, 0.9, '"I heard a rustle!"', [stop(10, 8, 3, 0), stop(22, 9, 4, 90), stop(33, 8, 3, 180), stop(20, 14, 3, 270), stop(28, 5, 3, 0)]),
    atticus: person('Old Atticus', 'elder', '#887a6a', 1.0, 75, 5, 1.3, '"I was only reading with my eyes shut."', [stop(34, 4, 999, 0)], { nap: { sleep: 14, wake: 9 } }),
    argos: person('Argos the dog', 'dog', '#a8753f', 1.9, 120, 5, 1.5, 'Woof!', [stop(17, 14, 6, 0), stop(30, 14, 6, 90), stop(23, 18, 5, 180)]),
  },
  tasks: {
    scrolls: {
      short: 'Three scrolls', name: 'Return each scroll to its own shelf', type: 'carry',
      items: [
        item('scroll', 'red scroll', 'small', 27, 10, { dest: { x: 7, z: 3, name: 'red shelf' } }),
        item('scroll', 'blue scroll', 'small', 13, 10, { dest: { x: 21, z: 3, name: 'blue shelf' } }),
        item('scroll', 'green scroll', 'small', 16, 9, { dest: { x: 12, z: 4, name: 'green shelf' } }),
      ],
      dest: { x: 7, z: 3, name: 'red shelf' }, hint: 'Each scroll goes to the shelf of its own colour.',
    },
    lantern: high('Lantern', 'Hang the lantern in the hall', 'Hang', 15, 2),
    lectern: mend('Mend lectern', 'Mend the reading stand', 9, 4),
    chest: heavy('Heavy chest', 'Carry the heavy chest of scrolls to the hall', item('amphora', 'scroll chest', 'heavy', 27, 5), { x: 12, z: 8, name: 'reading rug' }),
    bread: warmBread(26, 9, { x: 14, z: 8, name: "Lydia's table", for: 'the readers' }),
    pen: crawler('Pen case', 'Pass the pen case out through the crawl hole', item('coins', 'pen case', 'small', 29, 3), { x: 33, z: 5, name: 'garden bench' }, 'Only Neri fits through the crawl hole.'),
    hall: work('Sweep hall', 'Sweep the hall', 'Sweep', 14, 9, 5, 2.5, { dust: { stages: [[[[9, 8], [14, 9]], [[20, 9], [14, 9]], [[26, 8], [14, 9]]], [[[14, 9], [13, 11]]]], out: [13, 11] } }),
    water: { short: 'Water jars', name: 'Fill the ink water jars', type: 'carry', items: [item('waterjar', 'water jar', 'medium', 25, 17), item('waterjar', 'water jar', 'medium', 29, 18)], dest: { x: 12, z: 5, name: 'copyists' } },
  },
});

// B. The silversmiths: a workshop courtyard with a ring of benches, a locked casting room and a net-gate yard.
let SILV_START;
const SILVER = {
  theme: 'market', thicket: 'cloth',
  rows: plan(34, 20, ',', (m) => {
    SILV_START = hideout(m, 1, 15);
    m.box(10, 1, 32, 11, '#'); m.rect(11, 2, 31, 10, '.');
    m.rect(11, 5, 22, 5, '#'); m.put(14, 5, '.'); m.put(19, 5, '.');
    m.rect(22, 2, 22, 4, '#'); m.put(22, 3, 'L');
    m.rect(26, 7, 26, 10, '#'); m.put(26, 9, 'G'); m.put(24, 9, 'P'); m.put(29, 9, 'P');
    m.rect(16, 11, 20, 11, '.');
  }),
};
Object.assign(SILVER, {
  rooms: [{ name: 'Workshop', x: 16, z: 3.4 }, { name: 'Casting Room', x: 27, z: 3.4 }, { name: 'Courtyard', x: 18, z: 8 }, { name: 'Packing Yard', x: 29, z: 8.6 }, { name: 'Lane', x: 17, z: 14.6 }, { name: 'Hideout', x: 2, z: 16 }],
  rugs: [{ x: 18, z: 8, w: 4, d: 2, color: '#9a7a40' }],
  decor: [{ type: 'gatepost', x: 15.5, z: 12.5, rot: 0 }, { type: 'gatepost', x: 20.5, z: 12.5, rot: 0 }],
  furniture: [
    f('oven', 12, 2, 'low'), f('workbench', 14, 3, 'low', 2), f('table', 17, 3, 'low', 2), f('lampstand', 20, 2, 'tall'), f('barrel', 12, 4, 'low'),
    f('shelf', 24, 2, 'tall', 2), f('chest', 28, 4, 'low'), f('sacks', 30, 3, 'low'),
    f('counter', 13, 8, 'low', 3), f('stall', 21, 9, 'tall'), f('amphorae', 17, 10, 'low'), f('barrel', 28, 8, 'low'), f('crates', 30, 10, 'low'),
    f('well', 6, 8, 'low'), f('olive', 4, 12, 'tall'), f('cart', 24, 14, 'low', 2), f('crates', 12, 16, 'low'), f('stall', 29, 15, 'tall'),
  ],
  hides: [
    hide('curtain', 'workshop curtain', 17, 7, ALL, 2), hide('basket', 'tool basket', 12, 3, SMALL), hide('jar', 'oil jar', 21, 6, SMALL),
    hide('bush', 'oleander', 8, 14, NOT_BIG), hide('hay', 'straw packing', 27, 15, ALL), hide('basket', 'cup basket', 31, 9, SMALL), hide('bush', 'oleander', 31, 17, NOT_BIG),
  ],
  start: SILV_START,
  people: {
    demetrius: person('Silversmith Demetrius', 'man', '#6b4a3a', 1.5, 80, 7.5, 0.9, '"My shop is in order! Mostly."', [stop(14, 4, 6, 0), stop(17, 8, 5, 90), stop(26, 4, 4, 180), stop(24, 8, 4, 0), stop(18, 13, 3, 90)]),
    thea: person('Thea', 'woman', '#a3586c', 1.45, 90, 6.5, 1, '"Did you see that?"', [stop(18, 8, 5, 0), stop(13, 7, 4, 90), stop(29, 12, 4, 180), stop(8, 10, 4, 0), stop(25, 15, 3, 270)]),
    kosmas: person('Apprentice Kosmas', 'youth', '#3d7c86', 2.0, 75, 7, 0.9, '"Something shiny moved!"', [stop(13, 9, 3, 0), stop(24, 10, 4, 90), stop(31, 14, 3, 180), stop(10, 14, 3, 270), stop(20, 14, 3, 0)]),
    petra: person('Old Petra', 'elder', '#887a6a', 1.0, 75, 5, 1.3, '"Only polishing with my eyes shut."', [stop(4, 7, 999, 0)], { nap: { sleep: 14, wake: 9 } }),
    argos: person('Argos the dog', 'dog', '#a8753f', 1.9, 120, 5, 1.5, 'Woof!', [stop(14, 13, 6, 0), stop(28, 13, 6, 90), stop(20, 17, 5, 180)]),
  },
  tasks: {
    cups: {
      short: 'Silver cups', name: 'Take each cup to its own stand', type: 'carry',
      items: [
        item('lamp', 'small cup', 'small', 14, 4, { dest: { x: 14, z: 7, name: 'small stand' } }),
        item('lamp', 'tall cup', 'small', 29, 6, { dest: { x: 20, z: 7, name: 'tall stand' } }),
        item('lamp', 'round cup', 'small', 20, 3, { dest: { x: 12, z: 6, name: 'round stand' } }),
      ],
      dest: { x: 14, z: 7, name: 'small stand' }, hint: 'Each cup fits its own stand. One sits behind the net-gate.',
    },
    lamp: high('Lamp', 'Light the high lamp', 'Light', 20, 2),
    tongs: mend('Mend tongs', 'Mend the silver tongs', 14, 3),
    anvil: heavy('Anvil block', 'Carry the heavy block to the bench', item('amphora', 'stone block', 'heavy', 28, 9), { x: 16, z: 4, name: 'workbench' }, 'The net-gate lifts while somebody stands on a plate.'),
    bread: warmBread(13, 4, { x: 18, z: 9, name: 'workers table', for: 'the workers' }),
    spoon: crawler('Spoon', 'Pass the spoon out through the crawl gap', item('coins', 'silver spoon', 'small', 26, 3), { x: 29, z: 12, name: 'packing crate' }, 'Only Neri fits through the gap.'),
    floor: work('Sweep shop', 'Sweep the courtyard', 'Sweep', 17, 8, 5, 2.5, { dust: { stages: [[[[12, 9], [17, 9]], [[22, 8], [17, 9]], [[15, 7], [17, 9]]], [[[17, 9], [17, 12]]]], out: [17, 12] } }),
    water: { short: 'Water jars', name: 'Carry water to the cooling trough', type: 'carry', items: [item('waterjar', 'water jar', 'medium', 8, 9), item('waterjar', 'water jar', 'medium', 9, 15)], dest: { x: 12, z: 6, name: 'cooling trough' } },
  },
});

// C. The theatre: a festival day on tiered rows with stair gaps and a stage; everyone is hurrying and cheerful.
let THEA_START;
const THEATRE = {
  theme: 'forum', thicket: 'vines',
  rows: plan(38, 24, '.', (m) => {
    m.rect(1, 18, 36, 22, ',');
    THEA_START = hideout(m, 1, 19);
    m.rect(8, 3, 29, 3, '='); m.put(13, 3, '.'); m.put(24, 3, '.');
    m.rect(6, 6, 31, 6, '='); m.put(13, 6, '.'); m.put(24, 6, '.');
    m.rect(4, 9, 33, 9, '='); m.put(13, 9, '.'); m.put(24, 9, '.');
    m.box(10, 12, 27, 16, '#'); m.rect(11, 13, 26, 15, '.'); m.put(18, 16, '.'); m.put(19, 16, '.');
  }),
};
Object.assign(THEATRE, {
  rooms: [{ name: 'Top Rows', x: 18, z: 1.6 }, { name: 'Middle Rows', x: 18, z: 4.6 }, { name: 'Lower Rows', x: 18, z: 7.6 }, { name: 'The Stage', x: 18, z: 14 }, { name: 'Festival Square', x: 18, z: 17.6 }, { name: 'Hideout', x: 2, z: 20 }],
  rugs: [{ x: 18, z: 14, w: 6, d: 2, color: '#8e2f26' }],
  decor: [{ type: 'gatepost', x: 9.5, z: 11.5, rot: 0 }, { type: 'gatepost', x: 27.5, z: 11.5, rot: 0 }],
  furniture: [
    f('bench', 6, 2, 'low', 2), f('bench', 30, 2, 'low', 2), f('lampstand', 18, 1, 'tall'), f('barrel', 10, 5, 'low'), f('crates', 27, 5, 'low'),
    f('bench', 7, 8, 'low', 3), f('bench', 28, 8, 'low', 3), f('stall', 17, 8, 'tall'), f('amphorae', 13, 11, 'low'), f('sacks', 24, 11, 'low'),
    f('pillar', 12, 14, 'tall'), f('pillar', 25, 14, 'tall'), f('chest', 22, 13, 'low'), f('table', 15, 14, 'low', 2),
    f('stall', 6, 17, 'tall'), f('cart', 30, 19, 'low', 2), f('fountain', 18, 20, 'low', 2, 2), f('olive', 33, 17, 'tall'), f('well', 4, 17, 'low'),
  ],
  hides: [
    hide('curtain', 'stage curtain', 19, 13, ALL, 2), hide('basket', 'ribbon basket', 11, 14, SMALL), hide('jar', 'oil jar', 26, 15, SMALL),
    hide('bush', 'laurel', 9, 19, NOT_BIG), hide('hay', 'cart of garlands', 24, 20, ALL), hide('basket', 'flower basket', 34, 10, SMALL), hide('bush', 'laurel', 33, 21, NOT_BIG),
  ],
  start: THEA_START,
  people: {
    alexander: person('Herald Alexander', 'man', '#5c4a7a', 1.4, 80, 7, 0.9, '"Who is that on my stage?"', [stop(18, 14, 6, 90), stop(15, 8, 5, 0), stop(26, 8, 4, 180), stop(18, 18, 4, 90), stop(9, 11, 3, 0)]),
    priamos: person('Steward Priamos', 'man', '#6b4a3a', 1.5, 80, 7, 0.9, '"Everything must shine!"', [stop(12, 18, 5, 0), stop(28, 17, 4, 180), stop(21, 8, 4, 90), stop(6, 7, 4, 0), stop(32, 5, 4, 270)]),
    zosime: person('Seller Zosime', 'woman', '#a3586c', 1.45, 90, 6.5, 1, '"Garlands, who touched my garlands?"', [stop(7, 16, 5, 0), stop(30, 17, 5, 180), stop(16, 19, 4, 90), stop(11, 8, 3, 270)]),
    mika: person('Boy Mika', 'youth', '#3d7c86', 2.0, 75, 7, 0.9, '"There! There!"', [stop(9, 10, 3, 0), stop(22, 17, 4, 90), stop(31, 7, 3, 180), stop(14, 4, 3, 270), stop(26, 19, 3, 0)]),
    eudoros: person('Old Eudoros', 'elder', '#887a6a', 1.0, 75, 5, 1.3, '"Just resting before the show."', [stop(34, 4, 999, 0)], { nap: { sleep: 14, wake: 9 } }),
    argos: person('Argos the dog', 'dog', '#a8753f', 1.9, 120, 5, 1.5, 'Woof!', [stop(16, 18, 6, 0), stop(30, 12, 6, 90), stop(9, 13, 5, 180)]),
  },
  tasks: {
    garlands: {
      short: 'Garlands', name: 'Hang each garland on its own seat row', type: 'carry',
      items: [
        item('cloth', 'gold garland', 'small', 28, 10, { dest: { x: 20, z: 2, name: 'top row' } }),
        item('cloth', 'white garland', 'small', 8, 4, { dest: { x: 20, z: 5, name: 'middle row' } }),
        item('cloth', 'red garland', 'small', 21, 10, { dest: { x: 20, z: 8, name: 'lower row' } }),
      ],
      dest: { x: 20, z: 2, name: 'top row' }, hint: 'Each garland goes to the row of its own colour.',
    },
    lamp: high('Lamp', 'Light the high stage lamp', 'Light', 18, 1),
    seat: mend('Mend seat', 'Mend the broken seat', 7, 8),
    drum: heavy('Heavy drum', 'Carry the great drum to the stage', item('amphora', 'great drum', 'heavy', 29, 19), { x: 18, z: 14, name: 'stage' }),
    bread: warmBread(33, 19, { x: 20, z: 17, name: 'singers table', for: 'the singers' }),
    flute: crawler('Flute', 'Pass the flute under the stage', item('coins', 'silver flute', 'small', 12, 13), { x: 23, z: 18, name: 'singers bench' }, 'Only Neri fits through the stage gap.'),
    square: work('Sweep square', 'Sweep the festival square', 'Sweep', 18, 18, 5, 2.5, { dust: { stages: [[[[12, 19], [18, 18]], [[24, 19], [18, 18]], [[8, 18], [18, 18]]], [[[18, 18], [18, 22]]]], out: [18, 22] } }),
    water: { short: 'Water jars', name: 'Carry water to the singers', type: 'carry', items: [item('waterjar', 'water jar', 'medium', 5, 18), item('waterjar', 'water jar', 'medium', 31, 20)], dest: { x: 14, z: 15, name: 'singers' } },
  },
});

export default {
  id: 'ephesus', name: 'Ephesus',
  blurb: 'A grand harbour city of marble streets. Paul taught here for two years, and people brought their scrolls to share. A library, a silver workshop and a festival theatre all need cheerful helpers.',
  maps: { library: LIBRARY, silver: SILVER, theatre: THEATRE },
  locations: [
    {
      id: 'ephesus-library', name: 'The Library', map: 'library', start: true, pos: [50, 80], links: ['ephesus-silver', 'ephesus-theatre'],
      missions: [
        mission('ephesus-library-1', 'Scrolls on Shelves', 208, 340, 'morning', 'Readers have left scrolls all over the library. Each belongs on its own coloured shelf.', 'Match the colours.', ['dalia', 'lucius'], ['celsus', 'lydia', 'atticus'], ['scrolls', 'lantern', 'bread']),
        mission('ephesus-library-2', 'The Scroll Room', 212, 390, 'noon', 'The scroll room is locked and a pen case sits inside. A small gap leads to the garden.', 'Neri can slip through.', ['neri', 'tirzah', 'tobiah'], ['celsus', 'lydia', 'nikos', 'argos'], ['pen', 'lectern', 'chest', 'water']),
        mission('ephesus-library-3', 'Library Day', 218, 510, 'evening', 'Many readers visit today. Everything must be tidy before the lamps are lit.', 'Five helpers, one library.', ['dalia', 'neri', 'tobiah', 'tirzah', 'lucius'], ['celsus', 'lydia', 'nikos', 'atticus', 'argos'], ['scrolls', 'lantern', 'lectern', 'chest', 'pen', 'bread', 'hall', 'water']),
      ],
    },
    {
      id: 'ephesus-silver', name: 'The Silversmiths', map: 'silver', pos: [22, 48], links: ['ephesus-library', 'ephesus-theatre'],
      missions: [
        mission('ephesus-silver-1', 'Cups on Stands', 209, 350, 'morning', 'The silversmiths make cups and lamps all day. Each cup has its own stand, but they are all mixed up.', 'Cups match stands.', ['dalia', 'tirzah'], ['demetrius', 'thea', 'petra'], ['cups', 'lamp', 'tongs', 'floor']),
        mission('ephesus-silver-2', 'The Heavy Block', 214, 410, 'noon', 'A heavy stone block must go to the workbench, but the yard gate is shut.', 'One stands on a plate while another carries.', ['dalia', 'neri', 'tobiah'], ['demetrius', 'thea', 'kosmas', 'argos'], ['anvil', 'lamp', 'spoon', 'water']),
        mission('ephesus-silver-3', 'Silver Day', 219, 520, 'evening', 'Every cup, lamp and tool must be ready before the market opens.', 'Use every helper.', ['dalia', 'neri', 'tobiah', 'tirzah', 'lucius'], ['demetrius', 'thea', 'kosmas', 'petra', 'argos'], ['cups', 'lamp', 'tongs', 'anvil', 'spoon', 'bread', 'floor', 'water']),
      ],
    },
    {
      id: 'ephesus-theatre', name: 'The Great Theatre', map: 'theatre', pos: [78, 48], links: ['ephesus-library', 'ephesus-silver'],
      missions: [
        mission('ephesus-theatre-1', 'Garlands for the Show', 210, 360, 'noon', 'A festival is coming, and the great theatre is being hung with garlands.', 'Each garland to its own row.', ['dalia', 'tirzah'], ['alexander', 'zosime', 'eudoros'], ['garlands', 'seat', 'lamp']),
        mission('ephesus-theatre-2', 'Behind the Stage', 215, 420, 'noon', 'A heavy drum, a missing flute and a high lamp all need to be in place before the show.', 'Neri slips under the stage.', ['dalia', 'neri', 'tobiah'], ['alexander', 'priamos', 'mika', 'argos'], ['drum', 'lamp', 'flute', 'square']),
        mission('ephesus-theatre-3', 'Festival Day', 222, 540, 'evening', 'Everything must be ready as the crowd arrives. Five helpers, one beautiful theatre.', 'Plan your routes.', ['dalia', 'neri', 'tobiah', 'tirzah', 'lucius'], ['alexander', 'priamos', 'zosime', 'mika', 'eudoros', 'argos'], ['garlands', 'lamp', 'seat', 'drum', 'flute', 'bread', 'square', 'water']),
      ],
    },
  ],
};
