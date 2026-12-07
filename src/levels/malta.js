// Malta: the island where the ship broke up. The islanders lit a fire in the rain, a viper fastened on Paul's hand,
// and the chief man of the island, Publius, took the shipwrecked in. See docs/LEVELS.md.
import { SMALL, NOT_BIG, ALL } from '../sim/fits.js?v=e2cfeb4';
import { stop, person, f, hide, item, lamp, work, soldier, plan } from './kit.js?v=e2cfeb4';

// A. Shipwreck Beach: open sand, the broken hull, a tide pool, soldiers guarding prisoners and a fire to feed.
const BEACH = {
  theme: 'beach',
  thicket: 'reeds',
  rows: plan(36, 22, ',', (m) => {
    m.rect(1, 1, 34, 4, '~');
    m.box(4, 7, 14, 12, '#'); m.rect(5, 8, 13, 11, 'w'); m.rect(9, 12, 10, 12, 'w'); m.put(14, 10, 'o');
    m.rect(30, 6, 33, 9, '#');
    m.rect(20, 15, 26, 18, '~');
    m.rect(1, 17, 3, 19, 'h'); m.rect(1, 16, 4, 16, '"'); m.rect(4, 17, 4, 19, '"'); m.rect(1, 20, 4, 20, '"');
    for (const [x, z] of [[17, 8], [26, 7], [3, 13], [31, 14], [12, 20], [28, 19], [34, 12]]) m.put(x, z, 't');
  }),
};
Object.assign(BEACH, {
  rooms: [
    { name: 'The Broken Hull', x: 9, z: 9.4 }, { name: 'Surf', x: 17.5, z: 2.6 }, { name: 'Tide Pool', x: 23, z: 16.6 },
    { name: 'Camp Fire', x: 22, z: 11.4 }, { name: 'Beacon Rock', x: 31.5, z: 11 }, { name: 'Dune Hideout', x: 2, z: 18.4 },
  ],
  rugs: [],
  decor: [{ type: 'goat', x: 27.5, z: 14.5, rot: 0.6 }, { type: 'fishmark', x: 14.5, z: 15.5, rot: 0 }],
  furniture: [
    f('crates', 6, 9, 'low'), f('barrel', 8, 10, 'low'), f('sacks', 11, 9, 'low'), f('chest', 12, 11, 'low'), f('boat', 16, 6, 'low', 2),
    f('brazier', 22, 9, 'low'), f('lampstand', 29, 7, 'tall'), f('nets', 24, 6, 'low', 2), f('crates', 17, 15, 'low'), f('barrel', 16, 18, 'low'),
    f('amphorae', 28, 15, 'low'), f('barrel', 18, 11, 'low'), f('crates', 27, 11, 'low'), f('sacks', 30, 17, 'low'), f('heap', 7, 15, 'low'),
  ],
  hides: [
    hide('bush', 'dune grass', 3, 11, NOT_BIG), hide('bush', 'dune grass', 14, 14, NOT_BIG), hide('curtain', 'torn sail', 6, 13, ALL, 3),
    hide('hay', 'pile of sailcloth', 8, 8, ALL), hide('jar', 'water cask', 19, 13, SMALL), hide('bush', 'dune grass', 32, 12, NOT_BIG),
    hide('basket', 'fish basket', 27, 18, SMALL), hide('bush', 'dune grass', 22, 19, NOT_BIG),
  ],
  start: [[1, 17], [3, 17], [2, 18], [1, 19], [3, 19]],
  people: {
    brutus: soldier('Legionary Brutus', '#a23a2c', [stop(18, 13, 6, 0), stop(10, 15, 4, 90), stop(5, 6, 5, 0), stop(22, 6, 4, 0), stop(30, 11, 4, 90)]),
    cassian: soldier('Soldier Cassian', '#8e2f26', [stop(20, 11, 7, 180), stop(27, 13, 5, 0), stop(14, 18, 4, 270), stop(9, 14, 4, 90)]),
    melita: person('Islander Melita', 'woman', '#b8864a', 1.45, 90, 6.5, 1, '"The sea brings strange helpers!"', [
      stop(21, 12, 5, 0), stop(14, 6, 4, 180), stop(28, 17, 5, 90), stop(9, 14, 4, 270),
    ]),
    dorus: person('Fisher Dorus', 'man', '#6b7a52', 1.4, 80, 7, 0.95, '"Landing more than fish, are we?"', [
      stop(25, 13, 6, 90), stop(19, 6, 5, 180), stop(11, 18, 5, 0), stop(30, 14, 4, 90),
    ]),
    tiro: person('Boy Tiro', 'youth', '#3d7c86', 2.0, 75, 7, 0.9, '"I saw something move!"', [
      stop(8, 14, 3, 0), stop(23, 8, 4, 90), stop(29, 12, 3, 180), stop(16, 12, 4, 0), stop(19, 18, 3, 270),
    ]),
    gelon: person('Old Gelon', 'elder', '#887a6a', 1.0, 75, 5, 1.3, '"I was only warming my bones."', [stop(33, 17, 999, 180)], { nap: { sleep: 14, wake: 9 } }),
    argo: person('Argo the dog', 'dog', '#a8753f', 1.9, 120, 5, 1.5, 'Woof!', [stop(16, 10, 6, 0), stop(25, 12, 6, 90), stop(10, 17, 5, 0)]),
  },
  tasks: {
    sticks: {
      short: 'Six sticks', name: 'Gather six bundles of sticks for the fire', type: 'carry',
      items: [
        item('wood', 'sticks', 'small', 7, 14), item('wood', 'sticks', 'small', 13, 14), item('wood', 'sticks', 'small', 18, 19),
        item('wood', 'sticks', 'small', 28, 12), item('wood', 'sticks', 'small', 32, 13), item('wood', 'sticks', 'small', 25, 20),
      ],
      dest: { x: 22, z: 10, name: 'camp fire' },
      hint: 'There is a bundle of sticks in every corner of the beach.',
    },
    beacon: work('Beacon', 'Light the beacon lamp on the rock', 'Light', 29, 7, 5, 1.5, { high: true, who: ['dalia'], needs: ['dalia'] }),
    dinghy: work('Mend dinghy', 'Mend the little dinghy', 'Mend', 16, 6, 6, 3, { who: ['tirzah'], needs: ['tirzah'] }),
    sail: {
      short: 'Wet sail', name: 'Haul the wet sail out of the wreck to dry', type: 'carry', needs: ['tobiah'],
      items: [item('cloth', 'wet sail', 'heavy', 6, 10)], dest: { x: 24, z: 13, name: 'drying poles' },
    },
    bread: {
      short: 'Warm bread', name: 'Warm bread for the old man by the fire', type: 'carry', warm: 28, who: ['lucius'], needs: ['lucius'],
      refusal: 'Only Lucius is quick enough to bring it warm.',
      items: [item('bread', 'warm bread', 'small', 12, 10)], dest: { x: 21, z: 10, name: 'fireside' },
    },
    compass: {
      short: 'Compass', name: "Fetch the captain's compass from the wreck", type: 'carry', who: ['neri'], needs: ['neri'],
      refusal: 'The planks creak, and only Neri creeps through the crawl hole quietly.',
      items: [item('coins', "captain's compass", 'small', 12, 9)], dest: { x: 17, z: 12, name: 'driftwood bench' },
    },
    blankets: {
      short: 'Blankets', name: 'Take dry blankets to the cold survivors', type: 'carry',
      items: [item('cloth', 'blanket', 'medium', 5, 11), item('cloth', 'blanket', 'medium', 9, 9)], dest: { x: 20, z: 12, name: 'cold survivors' },
    },
    shore: work('Sweep shore', 'Sweep the wreckage off the sand', 'Sweep', 15, 13, 5, 2.5, {
      dust: { stages: [[[[17, 13], [15, 14]], [[10, 17], [15, 14]], [[12, 6], [15, 14]]]], out: [15, 14] },
    }),
  },
});

// B. The villa of Publius: an atrium house of plaster and mosaic, a sick man asleep in the east room, and a store
// of medicines behind a locked door. Servants everywhere, and nobody wants a noise in the sickroom.
const VILLA = {
  theme: 'villa',
  thicket: 'vines',
  rows: plan(34, 24, ',', (m) => {
    m.box(1, 1, 32, 16, '#'); m.rect(2, 2, 31, 15, '.');
    m.rect(10, 2, 10, 15, '#'); m.put(10, 5, 'L'); m.put(10, 11, 'w');
    m.rect(23, 2, 23, 15, '#'); m.put(23, 5, 'w'); m.put(23, 11, 'w');
    m.rect(2, 8, 9, 8, '#');
    m.rect(24, 8, 31, 8, '#'); m.put(27, 8, 'o');
    m.rect(16, 16, 17, 16, '.');
    m.rect(1, 19, 3, 21, 'h'); m.rect(1, 18, 4, 18, '"'); m.rect(4, 19, 4, 21, '"'); m.rect(1, 22, 4, 22, '"');
    for (const [x, z] of [[8, 19], [14, 21], [22, 19], [28, 21], [30, 18]]) m.put(x, z, 't');
  }),
};
Object.assign(VILLA, {
  rooms: [
    { name: "Publius's Study", x: 6, z: 4.5 }, { name: 'Dining Room', x: 6, z: 12.5 }, { name: 'The Atrium', x: 16.5, z: 3.4 },
    { name: 'Sick Room', x: 27.5, z: 4.6 }, { name: 'Kitchen', x: 27.5, z: 12.4 }, { name: 'Garden', x: 16.5, z: 19.6 }, { name: 'Hideout', x: 2, z: 20 },
  ],
  rugs: [{ x: 16.5, z: 9, w: 8, d: 5, color: '#a23a2c' }, { x: 27.5, z: 5, w: 4, d: 3, color: '#35607a' }, { x: 6, z: 12, w: 4, d: 3, color: '#7a3b78' }],
  decor: [{ type: 'gatepost', x: 15.5, z: 17.5, rot: 0 }, { type: 'gatepost', x: 18.5, z: 17.5, rot: 0 }],
  furniture: [
    f('desk', 3, 3, 'low', 2), f('chest', 8, 3, 'low'), f('shelf', 5, 2, 'tall', 2), f('scrolls', 7, 6, 'low'),
    f('table', 4, 11, 'low', 3), f('bench', 4, 13, 'low', 3), f('amphorae', 8, 14, 'low'), f('lampstand', 8, 10, 'tall'),
    f('pillar', 12, 4, 'tall'), f('pillar', 21, 4, 'tall'), f('pillar', 12, 13, 'tall'), f('pillar', 21, 13, 'tall'), f('fountain', 16, 8, 'low', 2, 2), f('statue', 12, 8, 'low'), f('statue', 21, 8, 'low'),
    f('bed', 25, 3, 'low', 2), f('chest', 30, 3, 'low'), f('shelf', 28, 2, 'tall'), f('lampstand', 30, 6, 'tall'),
    f('oven', 30, 10, 'low'), f('counter', 25, 12, 'low', 3), f('barrel', 30, 14, 'low'), f('sacks', 25, 14, 'low'), f('workbench', 28, 10, 'low'),
    f('well', 12, 19, 'low'), f('olive', 20, 20, 'tall'), f('stall', 26, 19, 'tall'),
  ],
  hides: [
    hide('curtain', 'atrium curtain', 14, 3, ALL, 2), hide('bush', 'myrtle bush', 6, 19, NOT_BIG), hide('jar', 'oil jar', 9, 6, SMALL),
    hide('basket', 'laundry basket', 31, 14, SMALL), hide('bed', 'low couch', 7, 12, NOT_BIG, 2), hide('bush', 'myrtle bush', 17, 19, NOT_BIG),
    hide('hay', 'sacks of grain', 28, 14, ALL), hide('basket', 'herb basket', 21, 19, SMALL), hide('curtain', 'doorway curtain', 24, 10, ALL, 1),
  ],
  start: [[1, 19], [3, 19], [2, 20], [1, 21], [3, 21]],
  people: {
    publius: person('Publius', 'man', '#5c4a7a', 1.45, 80, 7, 0.9, '"My house has helpful ghosts!"', [
      stop(6, 10, 6, 270), stop(16, 5, 5, 90), stop(25, 6, 5, 0), stop(13, 11, 4, 180), stop(8, 13, 4, 0), stop(16, 12, 4, 270),
    ]),
    father: person('Old Marcus, the sick man', 'elder', '#d8ccb4', 1.0, 70, 4.5, 1.25, '"A fever dream... or a child?"', [stop(25, 4, 999, 0)], { nap: { sleep: 40, wake: 4 } }),
    thais: person('Servant Thais', 'woman', '#a3586c', 1.45, 90, 6.5, 1, '"Hush! Come out from there!"', [
      stop(14, 6, 4, 0), stop(28, 12, 5, 90), stop(16, 18, 4, 270), stop(7, 13, 4, 0), stop(21, 11, 3, 180), stop(27, 5, 4, 90),
    ]),
    doryphor: person('Steward Doryphor', 'man', '#47617a', 1.6, 80, 7.5, 0.9, '"A stranger in the villa!"', [
      stop(16, 12, 4, 90), stop(19, 5, 4, 0), stop(6, 12, 5, 0), stop(25, 13, 4, 180), stop(16, 18, 5, 270), stop(13, 4, 3, 270),
    ]),
    lyra: person('Cook Lyra', 'woman', '#8e4b5d', 1.4, 90, 6, 1, '"Who is taking my herbs?"', [stop(29, 12, 6, 90), stop(26, 13, 5, 180), stop(21, 18, 4, 0), stop(30, 12, 5, 270)]),
    cleon: person('Boy Cleon', 'youth', '#3d7c86', 2.0, 75, 7, 0.9, '"There is somebody under the couch!"', [
      stop(9, 14, 3, 0), stop(19, 10, 4, 90), stop(26, 17, 3, 270), stop(14, 18, 4, 180), stop(21, 6, 4, 0),
    ]),
  },
  tasks: {
    herbs: {
      short: 'Fever herbs', name: 'Gather herbs from the garden for the sick man', type: 'carry',
      items: [item('herbs', 'bundle of herbs', 'small', 7, 20), item('herbs', 'bundle of herbs', 'small', 18, 20), item('herbs', 'bundle of herbs', 'small', 22, 20)],
      dest: { x: 26, z: 5, name: "sick man's bedside" },
      hint: 'He sleeps lightly. Sneak, and do not rattle the door.',
    },
    medicine: {
      short: 'Medicine', name: 'Fetch the medicine chest from the locked study', type: 'carry', after: [],
      items: [item('oil', 'medicine flask', 'small', 8, 4)], dest: { x: 26, z: 6, name: 'table by the bed' },
      hint: "The study is Publius's, and it is locked.",
    },
    cooling: {
      short: 'Cool water', name: 'Carry cool water to the sick room', type: 'carry',
      items: [item('waterjar', 'water jar', 'medium', 13, 19), item('waterjar', 'water jar', 'medium', 12, 18)], dest: { x: 27, z: 6, name: 'basin by the bed' },
    },
    broth: {
      short: 'Warm broth', name: 'Warm broth for the sick man', type: 'carry', warm: 26, who: ['lucius'], needs: ['lucius'],
      refusal: 'Only Lucius is quick enough to bring it warm.',
      items: [item('bread', 'warm broth', 'small', 29, 11)], dest: { x: 26, z: 4, name: 'sick bed' },
    },
    lamp: work('Atrium lamp', 'Light the high lamp in the atrium', 'Light', 21, 4, 5, 1.5, { high: true, who: ['dalia'], needs: ['dalia'] }),
    couch: {
      short: 'Heavy couch', name: 'Move the heavy couch into the sick room', type: 'carry', needs: ['tobiah'],
      items: [item('amphora', 'heavy couch', 'heavy', 14, 14)], dest: { x: 29, z: 5, name: 'sick room corner' },
    },
    scroll: {
      short: 'Letter', name: 'Slip the letter from the kitchen to the sick room', type: 'carry', who: ['neri'], needs: ['neri'],
      refusal: 'A crawl hole joins the kitchen and the sick room. Only Neri fits.',
      items: [item('scroll', 'letter', 'small', 29, 14)], dest: { x: 28, z: 6, name: 'window sill of the sick room' },
    },
    floor: work('Sweep atrium', 'Sweep the mosaic floor', 'Sweep', 16, 12, 5, 2.5, {
      dust: { stages: [[[[13, 10], [16, 12]], [[20, 10], [16, 12]], [[14, 14], [16, 12]]], [[[16, 12], [16, 17]]]], out: [16, 17] },
    }),
    loom: work('Mend shutter', 'Mend the sick room shutter', 'Mend', 31, 6, 6, 3, { who: ['tirzah'], needs: ['tirzah'] }),
  },
});

// C. The harbour: a pier into the bay, a quay of boats and net-lofts, low breakwater walls, and a salt warehouse behind
// a net gate that opens only while somebody stands on the plate.
const HARBOUR = {
  theme: 'harbor',
  thicket: 'reeds',
  rows: plan(38, 21, ',', (m) => {
    m.rect(1, 1, 36, 6, '~'); m.rect(16, 1, 19, 6, 'w');
    m.rect(1, 7, 36, 8, '.');
    m.box(1, 10, 10, 14, '#'); m.rect(2, 11, 9, 13, 'w'); m.put(10, 12, 'w'); m.put(5, 14, 'o');
    m.box(27, 10, 36, 18, '#'); m.rect(28, 11, 35, 17, 'w'); m.put(27, 14, 'G');
    m.put(24, 14, 'P'); m.put(30, 14, 'P');
    m.rect(12, 10, 17, 10, '='); m.rect(21, 12, 25, 12, '=');
    m.rect(1, 17, 3, 19, 'h'); m.rect(1, 16, 4, 16, '"'); m.rect(4, 17, 4, 19, '"');
  }),
};
Object.assign(HARBOUR, {
  rooms: [
    { name: 'The Bay', x: 8, z: 3.6 }, { name: 'Pier', x: 17.5, z: 4 }, { name: 'Quay', x: 26, z: 7.6 }, { name: 'Net Loft', x: 5.5, z: 11.6 },
    { name: 'Salt Warehouse', x: 31.5, z: 15 }, { name: 'Fish Market', x: 17, z: 15.2 }, { name: 'Hideout', x: 2, z: 18 },
  ],
  rugs: [],
  decor: [{ type: 'fishmark', x: 20.5, z: 18.5, rot: 0 }, { type: 'gatepost', x: 11.5, z: 9.5, rot: 0 }],
  furniture: [
    f('lampstand', 17, 1, 'tall'), f('boat', 4, 7, 'low', 2), f('boat', 24, 7, 'low', 2), f('boat', 30, 7, 'low', 2), f('barrel', 12, 7, 'low'),
    f('nets', 3, 11, 'low', 2), f('chest', 8, 11, 'low'), f('table', 6, 12, 'low', 2), f('barrel', 3, 13, 'low'),
    f('sacks', 29, 12, 'low'), f('sacks', 33, 12, 'low'), f('crates', 31, 16, 'low'), f('barrel', 35, 15, 'low'), f('amphorae', 29, 16, 'low'),
    f('stall', 13, 13, 'tall'), f('stall', 19, 15, 'tall'), f('nets', 21, 17, 'low', 3), f('cart', 14, 17, 'low', 2), f('oven', 25, 16, 'low'), f('well', 12, 15, 'low'),
    f('crates', 22, 9, 'low'),
  ],
  hides: [
    hide('curtain', 'drying sail', 13, 12, ALL, 1), hide('bush', 'tamarisk', 10, 16, NOT_BIG), hide('basket', 'fish basket', 23, 10, SMALL),
    hide('jar', 'oil jar', 16, 12, SMALL), hide('hay', 'heap of nets', 22, 14, ALL), hide('basket', 'eel basket', 19, 18, SMALL),
    hide('lowtable', 'gutting table', 30, 11, NOT_BIG, 2), hide('bush', 'tamarisk', 18, 8, NOT_BIG),
  ],
  start: [[1, 17], [3, 17], [2, 18], [1, 19], [3, 19]],
  people: {
    eubulus: person('Harbourmaster Eubulus', 'man', '#47617a', 1.5, 80, 7.5, 0.9, '"None of that on my quay!"', [
      stop(17, 8, 5, 90), stop(26, 8, 4, 0), stop(8, 8, 4, 180), stop(20, 14, 4, 90), stop(31, 9, 4, 0), stop(17, 6, 3, 270),
    ]),
    zena: person('Net-mender Zena', 'woman', '#8e4b5d', 1.4, 90, 6.5, 1, '"My nets, my rules, little one."', [
      stop(6, 13, 6, 90), stop(21, 16, 5, 0), stop(14, 15, 4, 270), stop(10, 9, 3, 180), stop(24, 15, 3, 90),
    ]),
    tiro: person('Boy Tiro', 'youth', '#3d7c86', 2.0, 75, 7, 0.9, '"I saw something move!"', [
      stop(12, 8, 3, 0), stop(20, 12, 4, 90), stop(33, 9, 4, 180), stop(15, 15, 3, 270), stop(27, 9, 3, 0),
    ]),
    quartus: soldier('Sentry Quartus', '#a23a2c', [stop(20, 9, 6, 90), stop(9, 9, 5, 180), stop(32, 9, 5, 0), stop(17, 7, 4, 90)]),
    gelon: person('Old Gelon', 'elder', '#887a6a', 1.0, 75, 5, 1.3, '"I was only dreaming of fish."', [stop(8, 12, 999, 180)], { nap: { sleep: 14, wake: 9 } }),
    argo: person('Argo the dog', 'dog', '#a8753f', 1.9, 120, 5, 1.5, 'Woof!', [stop(14, 9, 6, 0), stop(24, 18, 6, 90), stop(31, 9, 5, 0)]),
  },
  tasks: {
    fish: {
      short: 'Fish baskets', name: 'Take each basket of fish to the right house', type: 'carry',
      items: [
        item('fish', 'basket of mullet', 'small', 22, 11, { dest: { x: 6, z: 13, name: "net-mender's table" } }),
        item('fish', 'basket of sardines', 'small', 13, 19, { dest: { x: 14, z: 14, name: 'market stall' } }),
        item('fish', 'basket of eels', 'small', 29, 9, { dest: { x: 20, z: 16, name: "harbourmaster's stall" } }),
      ],
      dest: { x: 6, z: 13, name: "net-mender's table" },
      hint: 'Each basket belongs to a different house.',
    },
    lighthouse: work('Harbour lamp', 'Light the lamp at the end of the pier', 'Light', 17, 1, 5, 1.5, { high: true, who: ['dalia'], needs: ['dalia'] }),
    net: work('Mend net', 'Mend the great net', 'Mend', 21, 17, 6, 3, { who: ['tirzah'], needs: ['tirzah'] }),
    salt: {
      short: 'Salt barrel', name: 'Roll the heavy salt barrel into the warehouse', type: 'carry', needs: ['tobiah'],
      items: [item('amphora', 'salt barrel', 'heavy', 26, 9)], dest: { x: 33, z: 15, name: 'salt stack' },
      hint: 'The gate lifts while someone stands on the plate.',
    },
    bread: {
      short: 'Warm bread', name: 'Warm bread for the net-mender', type: 'carry', warm: 28, who: ['lucius'], needs: ['lucius'],
      refusal: 'Only Lucius is quick enough to bring it warm.',
      items: [item('bread', 'warm bread', 'small', 25, 17)], dest: { x: 7, z: 11, name: "net-mender's stool" },
    },
    pearl: {
      short: 'Salt bag', name: 'Take the bag of salt through the net-loft crawl hole', type: 'carry', who: ['neri'], needs: ['neri'],
      refusal: 'The net-loft hole is Neri-sized.',
      items: [item('coins', 'bag of salt', 'small', 8, 12)], dest: { x: 5, z: 16, name: 'back step' },
    },
    pier: work('Sweep pier', 'Sweep the pier', 'Sweep', 18, 4, 5, 2.5, {
      dust: { stages: [[[[17, 3], [18, 7]], [[18, 5], [18, 7]]], [[[18, 7], [20, 8]]]], out: [20, 8] },
    }),
    ropes: {
      short: 'Ropes', name: 'Coil the mooring ropes by the boats', type: 'carry',
      items: [item('rope', 'rope', 'small', 14, 8), item('rope', 'rope', 'small', 23, 9)], dest: { x: 28, z: 8, name: 'bollard' },
    },
  },
});

const mission = (id, name, difficulty, par, light, story, intro, kids, people, tasks) => ({ id, name, difficulty, par, light, story, intro, kids, people, tasks });

export default {
  id: 'malta', name: 'Malta',
  blurb: 'The island of the shipwreck: a fire on the sand, the house of Publius, and a busy fishing harbour. The islanders showed unusual kindness; so do the helpers.',
  maps: { beach: BEACH, villa: VILLA, harbour: HARBOUR },
  locations: [
    {
      id: 'malta-beach', name: 'Shipwreck Beach', map: 'beach', start: true, pos: [50, 80], links: ['malta-villa', 'malta-harbour'],
      missions: [
        mission('malta-beach-1', 'A Fire in the Rain', 141, 340, 'evening',
          'The ship has broken up and everyone is cold, wet and tired. Roman soldiers keep watch, and nobody has built the fire yet.',
          'Soldiers call out the watch the moment they are sure of you. Duck behind the wreck.', ['dalia', 'lucius'], ['brutus', 'melita', 'tiro', 'gelon'], ['sticks', 'beacon', 'bread', 'blankets']),
        mission('malta-beach-2', 'Inside the Wreck', 145, 380, 'noon',
          'The broken hull still holds a wet sail, a compass, and a dinghy that could be mended.',
          'A crawl hole opens into the hull. Soldiers walk the sand.', ['neri', 'tirzah', 'tobiah'], ['brutus', 'cassian', 'melita', 'dorus', 'argo'], ['sail', 'compass', 'dinghy', 'sticks']),
        mission('malta-beach-3', 'Every Survivor Warm', 150, 500, 'evening',
          'All two hundred and seventy-six are on the beach tonight. Two soldiers, a fisherman and a whole island of kind, watchful people.',
          'The tide pool cuts the beach in two. Go round, or hide.', ['dalia', 'neri', 'tobiah', 'tirzah', 'lucius'],
          ['brutus', 'cassian', 'melita', 'dorus', 'tiro', 'gelon', 'argo'], ['sticks', 'beacon', 'dinghy', 'sail', 'bread', 'compass', 'blankets', 'shore']),
      ],
    },
    {
      id: 'malta-villa', name: "The Villa of Publius", map: 'villa', pos: [22, 48], links: ['malta-beach', 'malta-harbour'],
      missions: [
        mission('malta-villa-1', 'Fever in the East Room', 142, 340, 'noon',
          'Publius\'s father lies sick of a fever. Fetch the medicine from the locked study and bring him warm broth, and do not wake him.',
          'The sick man hears every sound. Tirzah can pick the study lock.', ['tirzah', 'lucius'], ['publius', 'father', 'thais'], ['medicine', 'broth', 'cooling']),
        mission('malta-villa-2', 'A Quiet House', 147, 400, 'noon',
          'The sick room needs a heavy couch, a lamp and a message through the kitchen, all without a creak.',
          'A crawl hole joins the kitchen to the sick room.', ['dalia', 'neri', 'tobiah'], ['publius', 'father', 'thais', 'doryphor', 'cleon'], ['couch', 'lamp', 'scroll', 'floor']),
        mission('malta-villa-3', 'The Whole Household', 153, 510, 'evening',
          'Servants, stewards, a cook and a curious boy. The best-kept house on Malta has no idea who tidies it.',
          'Cover is everywhere: atrium curtains, couches, pillars.', ['dalia', 'neri', 'tobiah', 'tirzah', 'lucius'],
          ['publius', 'father', 'thais', 'doryphor', 'lyra', 'cleon'], ['herbs', 'medicine', 'broth', 'lamp', 'couch', 'scroll', 'floor', 'loom']),
      ],
    },
    {
      id: 'malta-harbour', name: 'The Harbour', map: 'harbour', pos: [78, 48], links: ['malta-beach', 'malta-villa'],
      missions: [
        mission('malta-harbour-1', 'Baskets of Fish', 143, 350, 'morning',
          'The morning catch is in, and nobody has sorted the baskets. A Roman sentry watches the quay.',
          'Each basket goes to a different house.', ['tirzah', 'lucius'], ['eubulus', 'zena', 'tiro', 'quartus'], ['fish', 'net', 'bread']),
        mission('malta-harbour-2', 'Salt for the Winter', 149, 420, 'noon',
          'The salt warehouse sits behind a net gate that lifts only while somebody stands on a plate.',
          'One stands on the plate while the other goes through.', ['dalia', 'neri', 'tobiah'], ['eubulus', 'zena', 'tiro', 'quartus', 'gelon', 'argo'], ['salt', 'lighthouse', 'pearl', 'ropes']),
        mission('malta-harbour-3', 'The Last Boat In', 156, 520, 'evening',
          'The harbour is full before the winter storms. Every boat, every rope and every lamp.',
          'The quay is open ground. Use the breakwater walls.', ['dalia', 'neri', 'tobiah', 'tirzah', 'lucius'],
          ['eubulus', 'zena', 'tiro', 'quartus', 'gelon', 'argo'], ['fish', 'lighthouse', 'net', 'salt', 'bread', 'pearl', 'pier', 'ropes']),
      ],
    },
  ],
};
