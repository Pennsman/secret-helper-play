// Rome: the end of the road. Paul came in chains, to a rented house under guard, and the news reached the barracks and
// the palace itself. Roman soldiers watch every place here, and each one calls out the watch. See docs/LEVELS.md.
import { SMALL, NOT_BIG, ALL } from '../sim/fits.js?v=e2cfeb4';
import { stop, person, f, hide, item, lamp, work, soldier, plan } from './kit.js?v=e2cfeb4';

// A. The Appian Way: a straight road of basalt with tombs and cypresses beside it, a tavern, and patrols that can see a
// long way down the stones. Cover is at the verge.
const ROAD = {
  theme: 'roadside',
  thicket: 'bush',
  rows: plan(42, 20, ',', (m) => {
    m.rect(1, 8, 40, 11, '.');
    m.box(17, 2, 27, 6, '#'); m.rect(18, 3, 26, 5, 'w'); m.put(21, 6, 'w'); m.put(22, 6, 'w'); m.put(17, 4, 'o');
    m.box(29, 14, 38, 18, '#'); m.rect(30, 15, 37, 17, 'w'); m.put(33, 14, 'w'); m.put(34, 14, 'w');
    m.box(3, 2, 8, 6, '#'); m.rect(4, 3, 7, 5, '.'); m.put(5, 6, '.'); m.put(6, 6, '.'); m.put(5, 6, 'L'); m.put(6, 6, 'L');
    m.rect(1, 15, 3, 17, 'h'); m.rect(1, 14, 4, 14, '"'); m.rect(4, 15, 4, 17, '"'); m.rect(1, 18, 4, 18, '"');
    for (const x of [10, 13, 16, 24, 27, 30, 33, 36]) m.put(x, 7, 't');
    for (const x of [11, 14, 22, 25, 28, 31, 39]) m.put(x, 12, 't');
  }),
};
Object.assign(ROAD, {
  rooms: [
    { name: 'The Three Taverns', x: 22, z: 4 }, { name: 'Family Tomb', x: 5.5, z: 3.6 }, { name: 'Appian Way', x: 20, z: 9.5 },
    { name: 'The Forum of Appius', x: 33.5, z: 16 }, { name: 'Hideout', x: 2, z: 16 },
  ],
  rugs: [],
  decor: [{ type: 'goat', x: 14.5, z: 14.5, rot: 0.3 }, { type: 'gatepost', x: 9.5, z: 13.5, rot: 0 }],
  furniture: [
    f('table', 19, 3, 'low', 2), f('bench', 25, 3, 'low', 2), f('barrel', 18, 5, 'low'), f('oven', 26, 5, 'low'), f('counter', 22, 3, 'low', 2),
    f('sacks', 31, 16, 'low'), f('crates', 36, 16, 'low'), f('stall', 33, 17, 'tall'), f('well', 14, 6, 'low'), f('cart', 24, 14, 'low', 2),
    f('statue', 4, 3, 'low'), f('chest', 7, 4, 'low'), f('statue', 12, 5, 'low'), f('statue', 31, 5, 'low'), f('statue', 20, 13, 'low'), f('statue', 36, 13, 'low'),
    f('amphorae', 10, 16, 'low'), f('barrel', 18, 16, 'low'), f('heap', 26, 17, 'low'), f('olive', 8, 15, 'tall'),
  ],
  hides: [
    hide('bush', 'roadside broom', 6, 8, NOT_BIG), hide('bush', 'roadside broom', 30, 8, NOT_BIG), hide('jar', 'wine jar', 22, 4, SMALL),
    hide('basket', 'bread basket', 25, 4, SMALL), hide('curtain', 'tavern curtain', 20, 5, ALL, 1), hide('hay', 'cart of hay', 14, 16, ALL),
    hide('bush', 'roadside broom', 38, 12, NOT_BIG), hide('basket', 'fruit basket', 35, 15, SMALL), hide('bush', 'roadside broom', 20, 12, NOT_BIG),
  ],
  start: [[1, 15], [3, 15], [2, 16], [1, 17], [3, 17]],
  people: {
    lucan: soldier('Legionary Lucan', '#a23a2c', [stop(5, 9, 5, 0), stop(20, 10, 4, 0), stop(34, 9, 5, 0), stop(34, 10, 4, 180), stop(20, 9, 4, 180), stop(8, 10, 4, 180)]),
    aemilius: soldier('Centurion Aemilius', '#8e2f26', [stop(36, 10, 6, 180), stop(24, 9, 4, 180), stop(12, 10, 5, 180), stop(4, 10, 4, 0), stop(16, 9, 4, 0), stop(30, 10, 4, 0)]),
    fausta: person('Innkeeper Fausta', 'woman', '#a3586c', 1.45, 90, 6.5, 1, '"Who is raiding my tavern?"', [stop(21, 4, 6, 90), stop(21, 7, 4, 0), stop(24, 4, 4, 270), stop(19, 4, 5, 180)]),
    syrus: person('Mule-driver Syrus', 'man', '#8a5a30', 1.6, 80, 7, 0.95, '"Hey, the road is no place for little ones!"', [
      stop(10, 9, 4, 0), stop(26, 10, 5, 0), stop(35, 9, 5, 180), stop(26, 12, 4, 270), stop(14, 13, 4, 0),
    ]),
    aristarchus: person('Brother Aristarchus', 'elder', '#887a6a', 1.0, 75, 5, 1.3, '"I was only resting my feet, child."', [stop(21, 13, 999, 0)], { nap: { sleep: 14, wake: 9 } }),
    nero: person('Boy Nero', 'youth', '#3d7c86', 2.0, 75, 7, 0.9, '"I see you on the road!"', [
      stop(8, 12, 4, 90), stop(23, 9, 3, 0), stop(33, 13, 4, 180), stop(16, 15, 3, 270), stop(31, 10, 3, 0),
    ]),
    argos: person('Argos the dog', 'dog', '#a8753f', 1.9, 120, 5, 1.5, 'Woof!', [stop(16, 10, 6, 0), stop(29, 10, 6, 90), stop(12, 13, 5, 0)]),
  },
  tasks: {
    milestones: {
      short: 'Milestones', name: 'Set the three milestone stones along the road, nearest first', type: 'carry', ordered: true,
      items: [
        item('amphora', 'first milestone', 'heavy', 12, 14, { dest: { x: 9, z: 8, name: 'first mile' } }),
        item('amphora', 'second milestone', 'heavy', 14, 15, { dest: { x: 20, z: 8, name: 'second mile' } }),
        item('amphora', 'third milestone', 'heavy', 29, 12, { dest: { x: 36, z: 8, name: 'third mile' } }),
      ],
      needs: ['tobiah'], dest: { x: 9, z: 8, name: 'first mile' },
      hint: 'First mile, then the second, then the third. Tobiah carries all three.',
    },
    lanterns: work('Tomb lantern', 'Light the lantern on the old statue', 'Light', 12, 5, 5, 1.5, { high: true, who: ['dalia'], needs: ['dalia'] }),
    wheel: work('Mend wheel', 'Mend the cart wheel', 'Mend', 24, 14, 6, 3, { who: ['tirzah'], needs: ['tirzah'] }),
    stew: {
      short: 'Warm stew', name: 'Warm stew for the tired travellers', type: 'carry', warm: 28, who: ['lucius'], needs: ['lucius'],
      refusal: 'Only Lucius is quick enough to bring it warm.',
      items: [item('bread', 'warm stew', 'small', 24, 5)], dest: { x: 33, z: 15, name: 'travellers at the forum' },
    },
    letter: {
      short: 'Greeting', name: "Take the brothers' letter through the tomb's crawl hole", type: 'carry', who: ['neri'], needs: ['neri'],
      refusal: 'Only Neri fits through the crawl hole of the tavern wall.',
      items: [item('scroll', "brothers' letter", 'small', 18, 4)], dest: { x: 16, z: 3, name: 'verge stone' },
    },
    dust: work('Sweep road', 'Sweep the basalt', 'Sweep', 28, 9, 5, 2.5, {
      dust: { stages: [[[[24, 10], [28, 9]], [[33, 11], [28, 9]], [[26, 8], [28, 9]]]], out: [28, 9] },
    }),
    water: {
      short: 'Water jars', name: 'Carry water to the travellers', type: 'carry',
      items: [item('waterjar', 'water jar', 'medium', 14, 7), item('waterjar', 'water jar', 'medium', 13, 6)], dest: { x: 34, z: 15, name: 'trough' },
    },
    keys: {
      short: 'Tomb key', name: 'Slip the family tomb key back through the grating', type: 'carry',
      items: [item('coins', 'tomb key', 'small', 23, 12)], dest: { x: 5, z: 4, name: 'inside the tomb' },
      hint: 'The tomb door is locked.',
    },
  },
});

// B. Paul's rented house: an L-shaped house round a small court, a soldier chained to the prisoner in the east room,
// a second soldier at the front door, and visitors coming and going all day.
const HOUSE = {
  theme: 'roman',
  thicket: 'cloth',
  rows: plan(30, 22, ' ', (m) => {
    m.rect(1, 14, 28, 20, ',');
    m.box(1, 1, 20, 13, '#'); m.rect(2, 2, 19, 12, '.');
    m.box(20, 1, 28, 8, '#'); m.rect(21, 2, 27, 7, 'w'); m.put(20, 5, 'w');
    m.rect(6, 2, 6, 12, '#'); m.put(6, 5, 'L'); m.put(6, 10, 'w');
    m.rect(15, 2, 15, 12, '#'); m.put(15, 5, 'w'); m.put(15, 10, 'w');
    m.rect(2, 7, 5, 7, '#'); m.put(10, 13, '.'); m.put(11, 13, '.'); m.put(3, 13, 'o');
    m.rect(1, 16, 3, 18, 'h'); m.rect(1, 15, 4, 15, '"'); m.rect(4, 16, 4, 18, '"'); m.rect(1, 19, 4, 19, '"');
  }),
};
Object.assign(HOUSE, {
  rooms: [
    { name: 'Storeroom', x: 4, z: 4.2 }, { name: 'Kitchen', x: 3.8, z: 10 }, { name: 'The Court', x: 10.5, z: 3.6 }, { name: 'Study', x: 17.5, z: 3.6 },
    { name: "Paul's Room", x: 24, z: 2.8 }, { name: 'Back Rooms', x: 17.5, z: 10.8 }, { name: 'Street', x: 14, z: 17.4 }, { name: 'Hideout', x: 2, z: 17 },
  ],
  rugs: [{ x: 24, z: 4.8, w: 4, d: 3, color: '#8e2f26' }, { x: 10.5, z: 8, w: 4, d: 3, color: '#35607a' }],
  decor: [{ type: 'gatepost', x: 9.5, z: 14.5, rot: 0 }, { type: 'gatepost', x: 12.5, z: 14.5, rot: 0 }],
  furniture: [
    f('chest', 3, 3, 'low'), f('shelf', 4, 2, 'tall', 2), f('crates', 3, 6, 'low'), f('oven', 3, 11, 'low'), f('table', 4, 9, 'low', 2), f('barrel', 5, 12, 'low'),
    f('pillar', 8, 4, 'tall'), f('pillar', 13, 4, 'tall'), f('pillar', 8, 10, 'tall'), f('pillar', 13, 10, 'tall'), f('fountain', 10, 7, 'low', 2, 2), f('lampstand', 12, 3, 'tall'),
    f('desk', 17, 3, 'low', 2), f('scrolls', 18, 6, 'low'), f('shelf', 16, 2, 'tall'), f('chest', 18, 9, 'low', 2), f('bench', 16, 12, 'low', 2), f('amphorae', 19, 12, 'low'),
    f('bed', 22, 2, 'low', 2), f('table', 25, 5, 'low', 2), f('lampstand', 27, 3, 'tall'), f('bench', 22, 5, 'low', 2), f('shelf', 26, 2, 'tall'),
    f('cart', 20, 16, 'low', 2), f('barrel', 7, 17, 'low'), f('stall', 24, 17, 'tall'), f('well', 27, 15, 'low'),
  ],
  hides: [
    hide('curtain', 'court curtain', 9, 3, ALL, 2), hide('bed', 'low couch', 11, 11, NOT_BIG, 2), hide('jar', 'oil jar', 2, 5, SMALL),
    hide('basket', 'bread basket', 5, 8, SMALL), hide('basket', 'laundry basket', 19, 11, SMALL), hide('curtain', 'study curtain', 17, 8, ALL, 2),
    hide('bush', 'street laurel', 15, 18, NOT_BIG), hide('hay', 'heap of rushes', 26, 7, ALL), hide('jar', 'wine jar', 22, 19, SMALL),
  ],
  start: [[1, 16], [3, 16], [2, 17], [1, 18], [3, 18]],
  people: {
    marcellus: soldier('Legionary Marcellus', '#a23a2c', [stop(23, 4, 14, 0), stop(23, 4, 6, 90), stop(23, 6, 8, 0), stop(24, 4, 8, 180)]),
    rufus: soldier('Sentry Rufus', '#8e2f26', [stop(11, 14, 6, 90), stop(18, 14, 5, 0), stop(26, 14, 5, 180), stop(11, 14, 3, 90), stop(4, 14, 4, 0)]),
    tychicus: person('Tychicus', 'man', '#5b6a8a', 1.5, 80, 7, 0.9, '"Brothers, there is someone in the house!"', [
      stop(11, 5, 5, 90), stop(17, 6, 5, 0), stop(25, 6, 6, 180), stop(9, 12, 4, 270), stop(18, 10, 4, 90),
    ]),
    julia: person('Sister Julia', 'woman', '#a3586c', 1.45, 90, 6.5, 1, '"Little thieves of good deeds!"', [
      stop(4, 10, 6, 0), stop(11, 9, 4, 90), stop(18, 4, 5, 270), stop(8, 6, 4, 0), stop(13, 12, 3, 180),
    ]),
    onesimus: person('Onesimus', 'youth', '#b8864a', 2.0, 75, 7, 0.9, '"I see you!"', [
      stop(9, 9, 3, 0), stop(18, 10, 4, 90), stop(26, 4, 3, 180), stop(13, 6, 3, 270), stop(5, 11, 4, 0),
    ]),
    epaphras: person('Old Epaphras', 'elder', '#887a6a', 1.0, 75, 5, 1.3, '"I was only resting my eyes."', [stop(19, 9, 999, 180)], { nap: { sleep: 14, wake: 9 } }),
  },
  tasks: {
    letters: {
      short: 'Three letters', name: 'Deliver the three letters in order: friend, church, messenger', type: 'carry', ordered: true,
      items: [
        item('scroll', 'letter to a friend', 'small', 3, 4, { dest: { x: 25, z: 6, name: "Paul's writing table" } }),
        item('scroll', 'letter to the church', 'small', 4, 12, { dest: { x: 18, z: 4, name: 'study desk' } }),
        item('scroll', 'letter for the messenger', 'small', 11, 5, { dest: { x: 12, z: 6, name: "messenger's satchel" } }),
      ],
      dest: { x: 25, z: 6, name: "Paul's writing table" },
      hint: 'First to the writing table in the guarded room, then the study, then the messenger in the court. The storeroom is locked.',
    },
    lamp: work('Court lamp', 'Light the high lamp in the court', 'Light', 13, 4, 5, 1.5, { high: true, who: ['dalia'], needs: ['dalia'] }),
    bread: {
      short: 'Warm bread', name: 'Warm bread for the prisoner', type: 'carry', warm: 28, who: ['lucius'], needs: ['lucius'],
      refusal: 'Only Lucius is quick enough to bring it warm.',
      items: [item('bread', 'warm bread', 'small', 4, 11)], dest: { x: 24, z: 6, name: "prisoner's table" },
    },
    chest: {
      short: 'Heavy chest', name: 'Carry the heavy chest of scrolls to the study', type: 'carry', needs: ['tobiah'],
      items: [item('amphora', 'chest of scrolls', 'heavy', 17, 11)], dest: { x: 19, z: 5, name: 'study shelf' },
    },
    shutter: work('Mend shutter', 'Mend the broken shutter', 'Mend', 27, 3, 6, 3, { who: ['tirzah'], needs: ['tirzah'] }),
    greeting: {
      short: 'Greeting', name: "Bring the neighbour's greeting through the kitchen hole", type: 'carry', who: ['neri'], needs: ['neri'],
      refusal: 'Only Neri fits through the crawl hole in the kitchen wall.',
      items: [item('scroll', 'greeting', 'small', 6, 16)], dest: { x: 4, z: 10, name: 'kitchen table' },
    },
    court: work('Sweep court', 'Sweep the court', 'Sweep', 10, 5, 5, 2.5, {
      dust: { stages: [[[[8, 8], [11, 9]], [[13, 7], [11, 9]], [[9, 11], [11, 9]]], [[[11, 9], [11, 14]]]], out: [11, 14] },
    }),
    water: {
      short: 'Water jars', name: 'Carry water from the street well', type: 'carry',
      items: [item('waterjar', 'water jar', 'medium', 26, 15), item('waterjar', 'water jar', 'medium', 25, 16)], dest: { x: 5, z: 11, name: 'kitchen basin' },
    },
  },
});

// C. The Praetorian camp: a walled square of barracks round a parade ground, with soldiers in every lane, a locked
// armoury with a crawl hole behind it, and stables whose heavy gate wants two helpers.
const CAMP = {
  theme: 'camp',
  thicket: 'bush',
  rows: plan(38, 28, ',', (m) => {
    m.box(1, 1, 36, 22, '#'); m.rect(2, 2, 35, 21, '.'); m.rect(18, 22, 19, 22, '.');
    m.box(13, 2, 24, 8, '#'); m.rect(14, 3, 23, 7, 'w'); m.put(18, 8, 'w'); m.put(19, 8, 'w');
    m.rect(17, 3, 17, 7, '#'); m.put(17, 5, 'L'); m.put(13, 5, 'o');
    m.box(3, 3, 11, 7, '#'); m.rect(4, 4, 10, 6, 'w'); m.put(11, 5, 'w');
    m.box(3, 11, 11, 15, '#'); m.rect(4, 12, 10, 14, 'w'); m.put(11, 13, 'w');
    m.box(26, 3, 34, 7, '#'); m.rect(27, 4, 33, 6, 'w'); m.put(26, 5, 'w');
    m.box(26, 11, 34, 15, '#'); m.rect(27, 12, 33, 14, 'w'); m.put(26, 13, 'w');
    m.box(3, 17, 11, 20, '#'); m.rect(4, 18, 10, 19, '.'); m.put(11, 18, 'w');
    m.box(26, 17, 34, 20, '#'); m.rect(27, 18, 33, 19, ','); m.put(26, 18, 'D'); m.put(26, 19, 'D');
    m.rect(1, 24, 4, 26, 'h'); m.rect(1, 23, 5, 23, '"'); m.rect(5, 24, 5, 26, '"');
  }),
};
Object.assign(CAMP, {
  rooms: [
    { name: 'Headquarters', x: 20.5, z: 4.4 }, { name: 'Armoury', x: 15.5, z: 3.4 }, { name: 'North Barracks', x: 7, z: 4.4 }, { name: 'West Barracks', x: 7, z: 12.4 },
    { name: 'Eagle Barracks', x: 30, z: 4.4 }, { name: 'East Barracks', x: 30, z: 12.4 }, { name: 'Smithy', x: 7, z: 18.4 }, { name: 'Stables', x: 30, z: 18.4 },
    { name: 'Parade Ground', x: 18.5, z: 11.4 }, { name: 'Outside the Gate', x: 20, z: 24.6 }, { name: 'Hideout', x: 2.5, z: 25 },
  ],
  rugs: [{ x: 20.5, z: 4.6, w: 5, d: 2, color: '#8e2f26' }],
  decor: [{ type: 'gatepost', x: 17.5, z: 21.5, rot: 0 }, { type: 'gatepost', x: 20.5, z: 21.5, rot: 0 }],
  furniture: [
    f('chest', 14, 3, 'low'), f('shelf', 15, 7, 'tall'), f('table', 19, 4, 'low', 3), f('desk', 22, 3, 'low', 2), f('statue', 21, 7, 'low'),
    f('bed', 4, 4, 'low', 2), f('bed', 7, 4, 'low', 2), f('chest', 10, 6, 'low'), f('bed', 4, 12, 'low', 2), f('bed', 7, 12, 'low', 2), f('chest', 10, 14, 'low'),
    f('bed', 27, 4, 'low', 2), f('bed', 30, 4, 'low', 2), f('chest', 33, 6, 'low'), f('bed', 27, 12, 'low', 2), f('bed', 30, 12, 'low', 2), f('chest', 33, 14, 'low'),
    f('anvil', 5, 18, 'low'), f('workbench', 7, 19, 'low', 2), f('barrel', 4, 19, 'low'), f('oven', 10, 19, 'low'),
    f('manger', 28, 19, 'low', 2), f('crates', 32, 18, 'low'), f('pillar', 18, 12, 'tall'), f('pillar', 22, 12, 'tall'), f('well', 14, 18, 'low'),
    f('cart', 22, 17, 'low', 2), f('barrel', 17, 16, 'low'), f('crates', 4, 9, 'low'), f('sacks', 33, 9, 'low'), f('stall', 14, 10, 'tall'),
  ],
  hides: [
    hide('hay', 'heap of straw', 33, 19, ALL), hide('basket', 'laundry basket', 12, 16, SMALL), hide('jar', 'oil jar', 15, 15, SMALL),
    hide('curtain', 'barracks curtain', 8, 14, ALL, 1), hide('bush', 'cypress shrub', 20, 15, NOT_BIG), hide('hay', 'bales of hay', 24, 19, ALL),
    hide('bush', 'cypress shrub', 7, 24, NOT_BIG), hide('bush', 'cypress shrub', 33, 24, NOT_BIG), hide('lowtable', 'mess table', 29, 6, NOT_BIG, 2),
  ],
  start: [[1, 24], [3, 24], [2, 25], [1, 26], [3, 26]],
  people: {
    gaius: soldier('Sentry Gaius', '#a23a2c', [stop(17, 20, 7, 90), stop(20, 20, 6, 90), stop(19, 24, 5, 270), stop(17, 20, 4, 90)]),
    flavius: soldier('Legionary Flavius', '#8e2f26', [stop(18, 10, 5, 0), stop(25, 9, 4, 90), stop(25, 16, 4, 180), stop(12, 9, 4, 270), stop(12, 17, 4, 0), stop(18, 10, 3, 180)]),
    titus: soldier('Praetorian Titus', '#8e2f26', [stop(20, 9, 6, 0), stop(30, 9, 5, 0), stop(30, 16, 4, 90), stop(21, 16, 4, 180), stop(5, 9, 5, 270), stop(12, 9, 4, 0)]),
    optio: soldier('Centurion Optio', '#6e2a24', [stop(18, 9, 8, 90), stop(19, 5, 6, 0), stop(14, 9, 4, 180)]),
    gabba: person('Cook Gabba', 'woman', '#8e4b5d', 1.4, 90, 6, 1, '"Who is stealing from my kitchen?"', [stop(9, 19, 6, 90), stop(5, 16, 4, 0), stop(14, 16, 4, 180), stop(9, 16, 4, 90)]),
    smyth: person('Smith Vulcanus', 'man', '#6b4a3a', 1.5, 80, 7, 0.9, '"Sparks and soldiers! Who goes there?"', [stop(6, 18, 5, 90), stop(9, 19, 5, 90), stop(14, 16, 4, 0), stop(9, 16, 3, 180)]),
    sleepy: person('Old Cato', 'elder', '#887a6a', 1.0, 75, 5, 1.3, '"I was on watch... just resting."', [stop(6, 14, 999, 90)], { nap: { sleep: 14, wake: 9 } }),
    argos: person('Argos the dog', 'dog', '#a8753f', 1.9, 120, 5, 1.5, 'Woof!', [stop(16, 12, 6, 0), stop(26, 9, 6, 90), stop(23, 16, 5, 0)]),
  },
  tasks: {
    standards: {
      short: 'Standards', name: 'Carry the three standards to their barracks, in rank order', type: 'carry', ordered: true,
      items: [
        item('lamp', 'first standard', 'small', 20, 6, { dest: { x: 8, z: 5, name: 'North Barracks' } }),
        item('lamp', 'second standard', 'small', 22, 6, { dest: { x: 29, z: 5, name: 'Eagle Barracks' } }),
        item('lamp', 'third standard', 'small', 14, 6, { dest: { x: 30, z: 13, name: 'East Barracks' } }),
      ],
      dest: { x: 8, z: 5, name: 'North Barracks' },
      hint: 'North Barracks first, then Eagle, then East. The third standard sits in the locked armoury.',
    },
    pole: work('Eagle pole', 'Hang the eagle on the high pole', 'Hang', 22, 12, 5, 1.5, { high: true, who: ['dalia'], needs: ['dalia'] }),
    anvil: work('Mend anvil', 'Mend the cracked anvil stand', 'Mend', 5, 18, 6, 3, { who: ['tirzah'], needs: ['tirzah'] }),
    fodder: {
      short: 'Horse fodder', name: 'Take fodder into the stables', type: 'carry',
      items: [item('fodder', 'fodder', 'small', 5, 9), item('fodder', 'fodder', 'small', 6, 9)], dest: { x: 28, z: 18, name: 'manger' },
      hint: 'The stable gate is heavy: Tobiah holds it up while someone goes through.',
    },
    bread: {
      short: 'Warm bread', name: 'Warm bread for the sentry at the gate', type: 'carry', warm: 28, who: ['lucius'], needs: ['lucius'],
      refusal: 'Only Lucius is quick enough to bring it warm.',
      items: [item('bread', 'warm bread', 'small', 9, 19)], dest: { x: 19, z: 20, name: "sentry's post" },
    },
    swords: {
      short: 'Spare strap', name: 'Slip the spare strap from the armoury through the hole to the smith', type: 'carry', who: ['neri'], needs: ['neri'],
      refusal: 'Only Neri fits through the crawl hole into the armoury.',
      items: [item('rope', 'spare strap', 'small', 15, 4)], dest: { x: 12, z: 5, name: "smith's rack" },
    },
    barrel: {
      short: 'Heavy barrel', name: 'Roll the heavy water barrel to the smithy', type: 'carry', needs: ['tobiah'],
      items: [item('amphora', 'water barrel', 'heavy', 16, 17)], dest: { x: 6, z: 19, name: 'smithy trough' },
    },
    parade: work('Sweep parade', 'Sweep the parade ground', 'Sweep', 15, 12, 5, 2.5, {
      dust: { stages: [[[[16, 11], [18, 15]], [[22, 10], [18, 15]], [[13, 13], [18, 15]]], [[[18, 15], [19, 21]]]], out: [19, 21] },
    }),
    grain: {
      short: 'Rations', name: 'Carry the rations to the East Barracks', type: 'carry',
      items: [item('grain', 'sack of grain', 'medium', 12, 19), item('grain', 'sack of grain', 'medium', 14, 17)], dest: { x: 28, z: 13, name: 'ration table' },
    },
  },
});

const mission = (id, name, difficulty, par, light, story, intro, kids, people, tasks) => ({ id, name, difficulty, par, light, story, intro, kids, people, tasks });

// D. The palace of Caesar: a lamplit hall of columns at night, a throne room behind a heavy door, a locked library with a
// crawl hole, and soldiers carrying torches. The household of Caesar is where the news arrives last of all.
const PALACE = {
  theme: 'imperial',
  thicket: 'vines',
  dark: true,
  rows: plan(38, 28, ',', (m) => {
    m.box(5, 2, 32, 19, '#'); m.rect(6, 3, 31, 18, '.');
    m.rect(16, 19, 21, 19, '.');
    m.box(13, 3, 24, 8, '#'); m.rect(14, 4, 23, 7, 'w'); m.put(18, 8, 'D'); m.put(19, 8, 'D');
    m.rect(11, 3, 11, 18, '#'); m.put(11, 6, 'L'); m.put(11, 13, 'w'); m.put(11, 4, 'o');
    m.rect(6, 10, 10, 10, '#');
    m.rect(26, 3, 26, 18, '#'); m.put(26, 6, 'w'); m.put(26, 14, 'L');
    m.rect(27, 10, 31, 10, '#');
    m.rect(1, 23, 3, 25, 'h'); m.rect(1, 22, 4, 22, '"'); m.rect(4, 23, 4, 25, '"'); m.rect(1, 26, 4, 26, '"');
  }),
};
Object.assign(PALACE, {
  rooms: [
    { name: 'Throne Room', x: 18.5, z: 5.4 }, { name: 'Library', x: 8, z: 6.4 }, { name: 'Baths', x: 8, z: 14.4 }, { name: 'Guard Room', x: 29, z: 6.4 },
    { name: 'Kitchens', x: 29, z: 14.4 }, { name: 'Great Hall', x: 18.5, z: 16.4 }, { name: 'Forecourt', x: 18.5, z: 22.4 }, { name: 'Garden Hideout', x: 2, z: 24 },
  ],
  rugs: [{ x: 18.5, z: 5.6, w: 6, d: 2, color: '#8e2f26' }, { x: 18.5, z: 13.6, w: 5, d: 4, color: '#a23a2c' }],
  decor: [{ type: 'gatepost', x: 15.5, z: 20.5, rot: 0 }, { type: 'gatepost', x: 22.5, z: 20.5, rot: 0 }],
  lights: [lamp(12, 10, 5, true), lamp(25, 10, 5, true), lamp(12, 17, 5), lamp(25, 17, 5), lamp(17, 14, 4.5), lamp(8, 4, 3.5), lamp(29, 3, 3.5), lamp(31, 14, 3.5)],
  furniture: [
    f('throne' === 'x' ? 'desk' : 'desk', 18, 4, 'low', 2), f('statue', 15, 5, 'low'), f('statue', 22, 5, 'low'), f('brazier', 14, 7, 'low'), f('brazier', 23, 7, 'low'), f('table', 20, 6, 'low', 2),
    f('shelf', 7, 3, 'tall', 2), f('scrolls', 9, 5, 'low'), f('desk', 8, 8, 'low', 2), f('chest', 6, 5, 'low'),
    f('fountain', 8, 12, 'low', 2, 2), f('bench', 6, 16, 'low', 2), f('amphorae', 9, 17, 'low'),
    f('bench', 28, 4, 'low', 3), f('table', 29, 8, 'low', 2), f('shelf', 31, 3, 'tall'), f('chest', 27, 8, 'low'),
    f('oven', 30, 12, 'low'), f('counter', 28, 16, 'low', 3), f('barrel', 31, 17, 'low'), f('sacks', 27, 12, 'low'), f('workbench', 30, 15, 'low'),
    f('pillar', 14, 11, 'tall'), f('pillar', 17, 11, 'tall'), f('pillar', 20, 11, 'tall'), f('pillar', 23, 11, 'tall'),
    f('pillar', 14, 16, 'tall'), f('pillar', 23, 16, 'tall'), f('statue', 18, 17, 'low'), f('altar', 21, 17, 'low'),
    f('olive', 8, 23, 'tall'), f('well', 14, 24, 'low'), f('statue', 24, 24, 'low'), f('stall', 30, 24, 'tall'), f('cart', 20, 25, 'low', 2),
  ],
  hides: [
    hide('curtain', 'throne curtain', 16, 4, ALL, 1), hide('curtain', 'library curtain', 10, 9, ALL, 1), hide('jar', 'oil jar', 6, 14, SMALL),
    hide('bush', 'potted myrtle', 7, 18, NOT_BIG), hide('hay', 'heap of cushions', 29, 5, ALL), hide('basket', 'bread basket', 28, 17, SMALL),
    hide('bush', 'potted myrtle', 25, 5, NOT_BIG), hide('basket', 'laundry basket', 9, 15, SMALL), hide('bush', 'garden laurel', 28, 22, NOT_BIG),
  ],
  start: [[1, 23], [3, 23], [2, 24], [1, 25], [3, 25]],
  people: {
    nerva: soldier('Praetorian Nerva', '#6e2a24', [stop(18, 15, 7, 90), stop(18, 10, 5, 90), stop(12, 8, 5, 0), stop(24, 9, 5, 180), stop(19, 18, 4, 90), stop(13, 17, 4, 0), stop(24, 17, 4, 180)], { lamp: 3.2 }),
    cassio: soldier('Guard Cassio', '#8e2f26', [stop(18, 21, 6, 90), stop(18, 18, 5, 90), stop(21, 15, 4, 0), stop(13, 12, 4, 270), stop(24, 12, 4, 90), stop(18, 24, 4, 270)], { lamp: 3.2 }),
    brutus: soldier('Legionary Brutus', '#a23a2c', [stop(14, 14, 5, 0), stop(23, 14, 5, 180), stop(23, 9, 4, 180), stop(13, 9, 4, 0), stop(18, 12, 4, 90)], { lamp: 3.2 }),
    sleepy: soldier('Soldier Trebo', '#8e2f26', [stop(28, 7, 999, 180)], { nap: { sleep: 14, wake: 8 }, alarm: true }),
    steward: person('Steward Pallas', 'man', '#5c4a7a', 1.45, 80, 7, 0.9, '"The household of Caesar notices everything!"', [
      stop(17, 16, 6, 90), stop(12, 12, 4, 270), stop(25, 8, 4, 0), stop(12, 8, 4, 90), stop(22, 18, 4, 180), stop(19, 13, 3, 270),
    ]),
    cook: person('Cook Syra', 'woman', '#8e4b5d', 1.4, 90, 6, 1, '"Stealing from Caesar\'s kitchen!"', [stop(29, 14, 6, 90), stop(28, 13, 5, 180), stop(30, 17, 4, 0), stop(27, 15, 4, 90)]),
    page: person('Page Ion', 'youth', '#3d7c86', 2.0, 75, 7, 0.9, '"I saw you move!"', [stop(14, 13, 3, 0), stop(22, 13, 3, 90), stop(18, 20, 4, 180), stop(10, 13, 3, 270), stop(25, 12, 3, 0)]),
  },
  tasks: {
    letters: {
      short: 'Greetings', name: "Take the saints' greetings to three desks, in order", type: 'carry', ordered: true,
      items: [
        item('scroll', 'first greeting', 'small', 14, 17, { dest: { x: 18, z: 14, name: "steward's table" } }),
        item('scroll', 'second greeting', 'small', 8, 5, { dest: { x: 8, z: 7, name: 'library desk' } }),
        item('scroll', 'third greeting', 'small', 30, 9, { dest: { x: 20, z: 5, name: 'throne room table' } }),
      ],
      dest: { x: 18, z: 14, name: "steward's table" },
      hint: "The steward first, then the library, then the throne room. The library is locked, and the throne room's great door is heavy.",
    },
    bust: {
      short: 'Marble bust', name: 'Carry the heavy marble bust to the hall', type: 'carry', needs: ['tobiah'],
      items: [item('amphora', 'marble bust', 'heavy', 8, 17)], dest: { x: 17, z: 18, name: 'hall plinth' },
    },
    bigLamp: work('Great lamp', 'Light the great lamp on the pillar', 'Light', 17, 11, 5, 1.5, { high: true, who: ['dalia'], needs: ['dalia'] }),
    clock: work('Mend clock', 'Mend the water clock in the baths', 'Mend', 8, 12, 6, 3, { who: ['tirzah'], needs: ['tirzah'] }),
    supper: {
      short: 'Warm supper', name: "Warm supper for the guard at the door", type: 'carry', warm: 30, who: ['lucius'], needs: ['lucius'],
      refusal: 'Only Lucius is quick enough to bring it warm.',
      items: [item('bread', 'warm supper', 'small', 30, 6)], dest: { x: 18, z: 20, name: 'guard post' },
    },
    ink: {
      short: 'Ink and reeds', name: 'Slip the ink and reeds out of the library through the crawl hole', type: 'carry', who: ['neri'], needs: ['neri'],
      refusal: 'Only Neri fits through the crawl hole of the library.',
      items: [item('coins', 'ink and reeds', 'small', 7, 8)], dest: { x: 12, z: 4, name: 'scribe stand' },
    },
    oil: {
      short: 'Lamp oil', name: 'Fill the hall lamps with oil', type: 'carry',
      items: [item('oil', 'oil jar', 'medium', 16, 15), item('oil', 'oil jar', 'medium', 20, 15)], dest: { x: 13, z: 17, name: 'hall lamp' },
    },
    hall: work('Sweep hall', 'Sweep the mosaic hall', 'Sweep', 16, 13, 5, 2.5, {
      dust: { stages: [[[[14, 13], [18, 13]], [[23, 13], [18, 13]], [[18, 17], [18, 13]]], [[[18, 13], [18, 21]]]], out: [18, 21] },
    }),
    seat: {
      short: 'Throne cushion', name: "Set the cushion on the emperor's seat", type: 'carry', after: [],
      items: [item('cloth', 'throne cushion', 'small', 27, 4)], dest: { x: 19, z: 5, name: "emperor's seat" },
      hint: 'The throne room is behind the heavy door: Tobiah holds it up while someone goes through.',
    },
  },
});

const missions3 = (id, name, [d1, d2, d3], [p1, p2, p3], light, stories, intros, kids, people, tasks) => [1, 2, 3].map((i) => mission(`${id}-${i}`, name[i - 1], [d1, d2, d3][i - 1], [p1, p2, p3][i - 1], light[i - 1], stories[i - 1], intros[i - 1], kids[i - 1], people[i - 1], tasks[i - 1]));

export default {
  id: 'rome', name: 'Rome',
  blurb: 'The end of the road. Roman soldiers watch the Appian Way, the rented house, the barracks and the palace of Caesar, and every one of them calls the watch.',
  maps: { road: ROAD, house: HOUSE, camp: CAMP, palace: PALACE },
  locations: [
    {
      id: 'rome-road', name: 'The Appian Way', map: 'road', start: true, pos: [50, 84], links: ['rome-house', 'rome-camp'],
      missions: missions3('rome-road', ['Milestones in Order', 'The Brothers Come Out', 'Long Road at Dusk'], [161, 168, 176], [360, 420, 520],
        ['morning', 'noon', 'evening'],
        ['The brothers from Rome have walked out to meet the prisoner on the Appian Way. Soldiers watch the whole road, and each of them calls the whole watch the moment he is sure of a child.',
          'The Three Taverns is full, the cart wheel is broken and a letter must pass through the tavern wall.',
          'Dusk on the longest road in Rome. Two soldiers can see a long way down the stones.'],
        ['Cover is at the verge: broom bushes and the tombs.', 'The tavern has a crawl hole in its west wall. Tirzah can pick the tomb lock.', 'Go along the verge, and cross the stones only behind a patrol.'],
        [['tobiah', 'lucius'], ['neri', 'tirzah', 'dalia'], ['dalia', 'neri', 'tobiah', 'tirzah', 'lucius']],
        [['lucan', 'fausta', 'aristarchus'], ['lucan', 'aemilius', 'fausta', 'syrus', 'nero'], ['lucan', 'aemilius', 'fausta', 'syrus', 'aristarchus', 'nero', 'argos']],
        [['milestones', 'stew', 'water'], ['letter', 'wheel', 'lanterns', 'keys'], ['milestones', 'lanterns', 'wheel', 'letter', 'stew', 'dust', 'water', 'keys']]),
    },
    {
      id: 'rome-house', name: "Paul's Rented House", map: 'house', pos: [24, 58], links: ['rome-road', 'rome-camp', 'rome-palace'],
      missions: missions3('rome-house', ['Letters from Prison', 'Two Soldiers', 'The Open Door'], [163, 171, 182], [360, 440, 540],
        ['evening', 'noon', 'evening'],
        ['Paul lives in a rented house with a soldier always beside him. He writes cheerful letters to churches all over the world, and the soldier never leaves the room.',
          'The shutter is broken, a heavy chest of scrolls must reach the study, and a second soldier watches the front door.',
          'Visitors come and go all day, and nobody is allowed past the two soldiers. This is the busiest house in Rome.'],
        ['Letters go in order. The storeroom is locked.', 'The kitchen has a crawl hole to the street. The soldier in the east room turns slowly.', 'Use the pillars and curtains. Two soldiers, and each shouts.'],
        [['tirzah', 'lucius'], ['neri', 'tobiah', 'dalia'], ['dalia', 'neri', 'tobiah', 'tirzah', 'lucius']],
        [['marcellus', 'tychicus', 'julia'], ['marcellus', 'rufus', 'tychicus', 'onesimus', 'epaphras'], ['marcellus', 'rufus', 'tychicus', 'julia', 'onesimus', 'epaphras']],
        [['letters', 'bread', 'court'], ['chest', 'greeting', 'lamp', 'water'], ['letters', 'lamp', 'bread', 'chest', 'shutter', 'greeting', 'court', 'water']]),
    },
    {
      id: 'rome-camp', name: 'The Praetorian Camp', map: 'camp', pos: [78, 58], links: ['rome-road', 'rome-house', 'rome-palace'],
      missions: missions3('rome-camp', ['Standards in Rank', 'Fodder and Iron', 'The Whole Guard'], [165, 174, 188], [380, 450, 560],
        ['noon', 'noon', 'evening'],
        ['The whole Praetorian Guard has heard about the prisoner in the rented house. Their standards lie in a locked armoury, and every soldier in the camp can see the parade ground.',
          'The stables are shut behind a heavy gate, the anvil is cracked and the smith is angry.',
          'Four soldiers and a camp full of cooks and smiths. Every barracks wants something doing.'],
        ['Standards go in order. The armoury is locked and has a crawl hole behind it.', 'The stable gate needs Tobiah to hold it while somebody goes in.', 'The barracks are cover. The parade ground is not.'],
        [['tirzah', 'lucius'], ['tobiah', 'dalia', 'neri'], ['dalia', 'neri', 'tobiah', 'tirzah', 'lucius']],
        [['gaius', 'flavius', 'gabba'], ['gaius', 'flavius', 'titus', 'smyth', 'sleepy', 'argos'], ['gaius', 'flavius', 'titus', 'optio', 'gabba', 'smyth', 'sleepy', 'argos']],
        [['standards', 'bread', 'anvil'], ['fodder', 'swords', 'pole', 'barrel'], ['standards', 'pole', 'anvil', 'fodder', 'swords', 'barrel', 'bread', 'parade']]),
    },
    {
      id: 'rome-palace', name: "Caesar's Palace", map: 'palace', pos: [50, 22], links: ['rome-house', 'rome-camp'],
      missions: missions3('rome-palace', ['Greetings from the Saints', 'Ink at Midnight', 'The Household of Caesar'], [170, 180, 200], [400, 480, 600],
        ['evening', 'evening', 'evening'],
        ['Even in the palace there are believers. The greetings of the saints must reach three desks tonight, one after another, in the dark halls of the household of Caesar.',
          'Torch-carrying soldiers walk the hall of columns. The library is locked and holds a pot of ink.',
          'The greatest night of all. Every guard is awake, every lamp is lit, and the greetings of the saints must reach the throne itself.'],
        ['The library is locked; the throne room door is heavy. Greetings go in order.', 'Soldiers carry their own light. Keep to the dark between lamps.', 'Five helpers, four soldiers and a palace.'],
        [['tirzah', 'lucius', 'tobiah'], ['neri', 'dalia', 'tobiah'], ['dalia', 'neri', 'tobiah', 'tirzah', 'lucius']],
        [['nerva', 'steward', 'cook'], ['nerva', 'cassio', 'steward', 'cook', 'page'], ['nerva', 'cassio', 'brutus', 'sleepy', 'steward', 'cook', 'page']],
        [['letters', 'supper', 'clock'], ['ink', 'bigLamp', 'bust', 'oil'], ['letters', 'seat', 'bust', 'bigLamp', 'clock', 'supper', 'ink', 'oil']]),
    },
  ],
};
