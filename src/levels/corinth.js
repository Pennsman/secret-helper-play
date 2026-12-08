// Corinth: a busy port on two seas, where Paul stayed with the tentmakers Aquila and Priscilla and worked beside them.
// Kind, practical helping: tents, ships and a courtyard of scrolls. See docs/LEVELS.md.
import { SMALL, NOT_BIG, ALL } from '../sim/fits.js?v=5a93771';
import { stop, person, f, hide, item, lamp, work, plan, warmBread, crawler, heavy, high, mend, mission, hideout } from './kit.js?v=5a93771';

// A. The tentmakers' shop: a front shop, a workroom, a locked store of canvas, and a crawl hole to the east yard.
let TENT_START;
const TENTS = {
  theme: 'market',
  thicket: 'cloth',
  rows: plan(32, 20, ',', (m) => {
    TENT_START = hideout(m, 1, 15);
    m.box(4, 1, 28, 10, '#'); m.rect(5, 2, 27, 9, '.');
    m.rect(5, 6, 27, 6, '#'); m.put(10, 6, '.'); m.put(22, 6, '.');
    m.rect(16, 2, 16, 5, '#'); m.put(16, 3, 'L'); m.put(28, 4, 'o');
    m.rect(9, 10, 13, 10, '.');
  }),
};
Object.assign(TENTS, {
  rooms: [
    { name: 'Workroom', x: 9, z: 4 }, { name: 'Canvas Store', x: 21.5, z: 3.4 }, { name: 'Shop', x: 16, z: 8.2 }, { name: 'Street', x: 16, z: 15.6 },
    { name: 'East Yard', x: 29.5, z: 7 }, { name: 'Hideout', x: 2, z: 16 },
  ],
  rugs: [{ x: 9, z: 8.2, w: 4, d: 2, color: '#b8864a' }],
  decor: [{ type: 'gatepost', x: 8.5, z: 11.5, rot: 0 }, { type: 'gatepost', x: 14.5, z: 11.5, rot: 0 }],
  furniture: [
    f('oven', 5, 2, 'low'), f('workbench', 6, 3, 'low', 2), f('sacks', 13, 3, 'low'), f('barrel', 6, 5, 'low'), f('table', 10, 3, 'low', 3), f('lampstand', 14, 2, 'tall'),
    f('crates', 18, 2, 'low'), f('shelf', 24, 2, 'tall', 2), f('sacks', 26, 5, 'low'), f('barrel', 20, 5, 'low'),
    f('counter', 7, 8, 'low', 4), f('chest', 25, 8, 'low'), f('amphorae', 14, 8, 'low'),
    f('cart', 18, 13, 'low', 2), f('well', 26, 14, 'low'), f('stall', 10, 13, 'tall'), f('barrel', 22, 17, 'low'), f('olive', 14, 17, 'tall'),
  ],
  hides: [
    hide('curtain', 'tent flap', 17, 8, ALL, 2), hide('basket', 'thread basket', 7, 4, SMALL), hide('jar', 'oil jar', 12, 5, SMALL),
    hide('bush', 'oleander', 8, 17, NOT_BIG), hide('hay', 'canvas roll', 23, 8, ALL), hide('basket', 'needle basket', 26, 9, SMALL), hide('bush', 'oleander', 29, 13, NOT_BIG),
  ],
  start: TENT_START,
  people: {
    aquila: person('Aquila', 'man', '#6b4a3a', 1.5, 80, 7, 0.9, '"A secret stitch! Ha, thank you!"', [stop(9, 4, 6, 0), stop(12, 8, 5, 90), stop(21, 4, 4, 0), stop(20, 8, 5, 180), stop(16, 12, 3, 90)]),
    priscilla: person('Priscilla', 'woman', '#8e4b5d', 1.45, 90, 6.5, 1, '"Who is helping us so quietly?"', [stop(12, 8, 6, 0), stop(9, 5, 5, 90), stop(24, 8, 5, 180), stop(15, 14, 4, 0), stop(8, 12, 3, 90)]),
    timo: person('Apprentice Timo', 'youth', '#3d7c86', 2.0, 75, 7, 0.9, '"I saw something!"', [stop(10, 12, 3, 0), stop(19, 12, 4, 90), stop(29, 6, 3, 180), stop(14, 7, 3, 270), stop(24, 15, 3, 0)]),
    stephanas: person('Old Stephanas', 'elder', '#887a6a', 1.0, 75, 5, 1.3, '"I was only resting my eyes, child."', [stop(6, 9, 999, 0)], { nap: { sleep: 14, wake: 9 } }),
    argos: person('Argos the dog', 'dog', '#a8753f', 1.9, 120, 5, 1.5, 'Woof!', [stop(14, 12, 6, 0), stop(27, 12, 6, 90), stop(20, 15, 5, 180)]),
  },
  tasks: {
    tents: {
      short: 'Three tents', name: 'Take each folded tent to its own stand', type: 'carry',
      items: [
        item('cloth', 'blue tent', 'small', 8, 4, { dest: { x: 19, z: 12, name: 'blue stand' } }),
        item('cloth', 'red tent', 'small', 12, 4, { dest: { x: 23, z: 12, name: 'red stand' } }),
        item('cloth', 'brown tent', 'small', 6, 7, { dest: { x: 27, z: 12, name: 'brown stand' } }),
      ],
      dest: { x: 19, z: 12, name: 'blue stand' }, hint: 'Each tent belongs on the stand of its own colour.',
    },
    lantern: high('Lantern', 'Hang the lantern on the high beam', 'Hang', 14, 2),
    pole: mend('Mend pole', 'Mend the tent pole', 6, 3),
    canvas: heavy('Canvas roll', 'Carry the heavy canvas roll to the cart', item('cloth', 'canvas roll', 'heavy', 14, 5), { x: 20, z: 14, name: 'delivery cart' }),
    bread: warmBread(9, 5, { x: 11, z: 7, name: "Priscilla's table", for: 'Priscilla and Aquila' }),
    needle: crawler('Needle case', 'Pass the needle case out through the crawl hole', item('coins', 'needle case', 'small', 26, 3), { x: 29, z: 5, name: 'yard bench' }, 'Only Neri fits through the crawl hole.'),
    floor: work('Sweep shop', 'Sweep the shop floor', 'Sweep', 11, 8, 5, 2.5, { dust: { stages: [[[[8, 7], [11, 9]], [[14, 9], [11, 9]], [[18, 7], [11, 9]]], [[[11, 9], [11, 11]]]], out: [11, 11] } }),
    water: { short: 'Water jars', name: 'Fill the dye water jars', type: 'carry', items: [item('waterjar', 'water jar', 'medium', 25, 15), item('waterjar', 'water jar', 'medium', 24, 16)], dest: { x: 8, z: 4, name: 'workroom basin' } },
  },
});

// B. The Isthmus: a paved track across the narrow land between two seas, where ships are hauled on carts. A net-gate sheds
// ropes and anchors; stand on its plate to lift it.
let ISTH_START;
const ISTHMUS = {
  theme: 'harbor',
  thicket: 'reeds',
  rows: plan(40, 18, ',', (m) => {
    m.rect(1, 1, 38, 3, '~'); m.rect(1, 14, 38, 16, '~');
    m.rect(1, 6, 38, 7, '.');
    ISTH_START = hideout(m, 1, 10);
    m.box(28, 9, 37, 13, '#'); m.rect(29, 10, 36, 12, 'w'); m.put(28, 11, 'G'); m.put(25, 11, 'P'); m.put(31, 11, 'P');
  }),
};
Object.assign(ISTHMUS, {
  rooms: [
    { name: 'North Sea', x: 20, z: 2 }, { name: 'The Haul-way', x: 20, z: 6.8 }, { name: 'Rope Shed', x: 32.5, z: 11 }, { name: 'South Sea', x: 20, z: 15 },
    { name: 'Hideout', x: 2, z: 11 }, { name: 'Boat Yard', x: 18, z: 11.5 },
  ],
  rugs: [],
  decor: [{ type: 'fishmark', x: 22.5, z: 12.5, rot: 0 }, { type: 'gatepost', x: 6.5, z: 8.5, rot: 0 }],
  furniture: [
    f('boat', 10, 4, 'low', 2), f('boat', 22, 4, 'low', 2), f('cart', 16, 6, 'low', 2), f('lampstand', 12, 5, 'tall'), f('nets', 30, 4, 'low', 3),
    f('oven', 31, 5, 'low'), f('barrel', 6, 5, 'low'), f('crates', 14, 11, 'low'), f('sacks', 20, 12, 'low'), f('barrel', 24, 9, 'low'), f('amphorae', 8, 13, 'low'),
    f('crates', 34, 10, 'low'), f('barrel', 36, 12, 'low'), f('boat', 13, 12, 'low', 2),
  ],
  hides: [
    hide('curtain', 'drying sail', 18, 4, ALL, 2), hide('bush', 'tamarisk', 8, 9, NOT_BIG), hide('basket', 'fish basket', 26, 12, SMALL),
    hide('hay', 'heap of nets', 17, 12, ALL), hide('jar', 'oil jar', 33, 4, SMALL), hide('bush', 'tamarisk', 24, 5, NOT_BIG), hide('basket', 'rope basket', 30, 12, SMALL),
  ],
  start: ISTH_START,
  people: {
    titus: person('Overseer Titus', 'man', '#47617a', 1.5, 80, 7.5, 0.9, '"Nobody tidies my haul-way!"', [stop(14, 7, 5, 90), stop(24, 8, 4, 0), stop(34, 8, 4, 0), stop(20, 11, 4, 180), stop(18, 9, 4, 270)]),
    zeno: person('Hauler Zeno', 'man', '#8a5a30', 1.6, 80, 7, 0.9, '"Heave! Oh, and who are you?"', [stop(16, 8, 5, 0), stop(26, 7, 5, 180), stop(19, 9, 4, 90), stop(23, 8, 3, 180)]),
    dorcas: person('Fisher Dorcas', 'woman', '#a3586c', 1.4, 90, 6.5, 1, '"My fish saw you!"', [stop(14, 13, 5, 90), stop(22, 10, 4, 0), stop(11, 12, 4, 180), stop(26, 13, 4, 0)]),
    pip: person('Boy Pip', 'youth', '#3d7c86', 2.0, 75, 7, 0.9, '"There!"', [stop(15, 10, 3, 0), stop(21, 8, 3, 90), stop(32, 8, 4, 180), stop(16, 10, 3, 270), stop(26, 5, 3, 0)]),
    nero: person('Old Captain Nero', 'elder', '#887a6a', 1.0, 75, 5, 1.3, '"Just dreaming of the sea."', [stop(36, 5, 999, 0)], { nap: { sleep: 14, wake: 9 } }),
    argos: person('Argos the dog', 'dog', '#a8753f', 1.9, 120, 5, 1.5, 'Woof!', [stop(15, 9, 6, 0), stop(27, 7, 6, 90), stop(11, 11, 5, 0)]),
  },
  tasks: {
    ropes: {
      short: 'Ship ropes', name: 'Carry the coils of rope to the ship on the cart', type: 'carry',
      items: [item('rope', 'coil of rope', 'small', 9, 12), item('rope', 'coil of rope', 'small', 20, 11), item('rope', 'coil of rope', 'small', 33, 11)],
      dest: { x: 17, z: 7, name: 'ship cart' }, hint: 'One coil is in the rope shed behind the net-gate.',
    },
    beacon: high('Beacon', 'Light the beacon lamp', 'Light', 12, 5),
    wheel: mend('Mend wheel', 'Mend the cart wheel', 16, 6),
    anchor: heavy('Anchor', 'Carry the heavy anchor out of the shed', item('amphora', 'iron anchor', 'heavy', 30, 11), { x: 22, z: 8, name: 'dock stones' }, 'The net-gate lifts only while somebody stands on a plate.'),
    bread: warmBread(30, 5, { x: 6, z: 8, name: "haulers' bench", for: 'the tired haulers' }, 30),
    shell: crawler('Sea shell', 'Fetch the pretty sea shell from the tide pool', item('coins', 'sea shell', 'small', 36, 8), { x: 8, z: 12, name: "captain's shelf" }, 'Neri is quiet enough not to scare the crabs.'),
    track: work('Sweep track', 'Sweep the haul-way', 'Sweep', 14, 7, 5, 2.5, { dust: { stages: [[[[10, 6], [14, 7]], [[18, 7], [14, 7]], [[24, 6], [14, 7]]], [[[14, 7], [2, 7]]]], out: [2, 7] } }),
    water: { short: 'Water jars', name: 'Carry water to the haulers', type: 'carry', items: [item('waterjar', 'water jar', 'medium', 14, 10), item('waterjar', 'water jar', 'medium', 21, 12)], dest: { x: 10, z: 8, name: 'haulers' } },
  },
});

// C. The judgement seat: the agora of Corinth, with a platform ringed by a low wall (Dalia's shortcut), a synagogue hall with
// a locked scroll cupboard and a crawl hole, and a sleepy governor.
let BEMA_START;
const BEMA = {
  theme: 'synagogue',
  thicket: 'vines',
  rows: plan(34, 22, '.', (m) => {
    m.rect(1, 16, 32, 20, ',');
    BEMA_START = hideout(m, 1, 17);
    m.box(2, 1, 15, 10, '#'); m.rect(3, 2, 14, 9, 'w'); m.put(8, 10, 'w'); m.put(9, 10, 'w');
    m.rect(11, 2, 11, 5, '#'); m.put(11, 4, 'L'); m.put(15, 3, 'o');
    m.box(19, 5, 29, 11, '='); m.rect(20, 6, 28, 10, '.'); m.put(24, 11, '.');
  }),
};
Object.assign(BEMA, {
  rooms: [
    { name: 'Synagogue', x: 7, z: 6 }, { name: 'Scroll Cupboard', x: 13, z: 3.4 }, { name: 'The Judgement Seat', x: 24, z: 8.2 }, { name: 'Agora', x: 16, z: 13.4 },
    { name: 'Market Lane', x: 20, z: 18.6 }, { name: 'Hideout', x: 2, z: 18 },
  ],
  rugs: [{ x: 24, z: 8, w: 4, d: 2, color: '#8e2f26' }, { x: 6.5, z: 6.5, w: 5, d: 3, color: '#35607a' }],
  decor: [{ type: 'gatepost', x: 7.5, z: 11.5, rot: 0 }, { type: 'gatepost', x: 10.5, z: 11.5, rot: 0 }],
  furniture: [
    f('desk', 5, 3, 'low', 2), f('bench', 4, 7, 'low', 3), f('bench', 8, 7, 'low', 2), f('lampstand', 3, 2, 'tall'), f('shelf', 12, 2, 'tall', 2), f('chest', 13, 5, 'low'),
    f('desk', 23, 6, 'low', 2), f('statue', 20, 6, 'low'), f('statue', 28, 6, 'low'), f('bench', 21, 9, 'low', 2), f('pillar', 20, 10, 'tall'),
    f('fountain', 16, 13, 'low', 2, 2), f('stall', 6, 14, 'tall'), f('stall', 26, 14, 'tall'), f('cart', 12, 18, 'low', 2), f('barrel', 22, 18, 'low'), f('oven', 29, 17, 'low'), f('well', 31, 15, 'low'),
  ],
  hides: [
    hide('curtain', 'synagogue curtain', 6, 5, ALL, 2), hide('basket', 'scroll basket', 13, 8, SMALL), hide('jar', 'oil jar', 4, 9, SMALL),
    hide('bush', 'laurel', 18, 14, NOT_BIG), hide('hay', 'cart of straw', 15, 18, ALL), hide('plinth', 'statue of Apollo', 26, 9, ALL),
    hide('basket', 'fruit basket', 27, 18, SMALL), hide('bush', 'laurel', 30, 12, NOT_BIG),
  ],
  start: BEMA_START,
  people: {
    gallio: person('Governor Gallio', 'man', '#5c4a7a', 1.3, 80, 6, 0.9, '"Ah! An uninvited tidier."', [stop(24, 7, 999, 90)], { nap: { sleep: 15, wake: 9 } }),
    crispus: person('Crispus', 'man', '#47617a', 1.45, 80, 7, 0.9, '"A quiet blessing!"', [stop(7, 4, 6, 90), stop(12, 8, 4, 0), stop(9, 12, 4, 90), stop(16, 11, 4, 0), stop(5, 9, 4, 180)]),
    sosthenes: person('Sosthenes', 'man', '#6b4a3a', 1.5, 80, 7, 0.9, '"I see you, helpers!"', [stop(16, 15, 5, 0), stop(25, 13, 4, 180), stop(8, 13, 4, 0), stop(20, 17, 4, 90), stop(13, 12, 3, 270)]),
    titius: person('Scribe Titius', 'youth', '#3d7c86', 2.0, 75, 7, 0.9, '"Who is that?"', [stop(10, 9, 3, 0), stop(22, 12, 4, 90), stop(29, 15, 3, 180), stop(14, 16, 3, 270), stop(18, 8, 3, 0)]),
    chloe: person('Seller Chloe', 'woman', '#a3586c', 1.45, 90, 6.5, 1, '"Thieves of kindness!"', [stop(7, 15, 5, 0), stop(25, 15, 5, 180), stop(17, 17, 4, 90), stop(12, 14, 3, 270)]),
    pollio: person('Watchman Pollio', 'man', '#4f5a68', 1.5, 85, 7.5, 1, '"Halt! Oh, it is only helpers."', [stop(17, 11, 6, 90), stop(23, 12, 5, 0), stop(9, 12, 5, 180), stop(17, 15, 4, 270)]),
  },
  tasks: {
    scrolls: {
      short: 'Three scrolls', name: 'Carry the three scrolls to their desks, in order', type: 'carry', ordered: true,
      items: [
        item('scroll', 'law scroll', 'small', 4, 5, { dest: { x: 5, z: 4, name: 'reading desk' } }),
        item('scroll', 'prophets scroll', 'small', 12, 7, { dest: { x: 23, z: 7, name: "governor's desk" } }),
        item('scroll', 'psalms scroll', 'small', 8, 3, { dest: { x: 6, z: 8, name: 'singers bench' } }),
      ],
      dest: { x: 5, z: 4, name: 'reading desk' }, hint: 'Reading desk first, then the governor, then the singers. The cupboard is locked.',
    },
    lamp: high('Lamp', 'Light the high lamp over the seat', 'Light', 20, 10),
    lectern: mend('Mend lectern', 'Mend the lectern', 5, 3),
    bench: heavy('Heavy bench', 'Carry the heavy bench into the synagogue', item('amphora', 'stone bench', 'heavy', 22, 17), { x: 8, z: 4, name: 'front row' }),
    bread: warmBread(29, 18, { x: 24, z: 9, name: 'waiting crowd', for: 'the waiting crowd' }),
    quill: crawler('Quills', 'Pass the quills out through the cupboard crawl hole', item('coins', 'bundle of quills', 'small', 13, 4), { x: 16, z: 3, name: 'scribe stool' }, 'Only Neri fits through the crawl hole.'),
    forum: work('Sweep agora', 'Sweep the agora', 'Sweep', 14, 14, 5, 2.5, { dust: { stages: [[[[12, 13], [14, 17]], [[20, 14], [14, 17]], [[10, 15], [14, 17]]], [[[14, 17], [14, 19]]]], out: [14, 19] } }),
    water: { short: 'Water jars', name: 'Carry water to the benches', type: 'carry', items: [item('waterjar', 'water jar', 'medium', 31, 16), item('waterjar', 'water jar', 'medium', 28, 17)], dest: { x: 6, z: 9, name: 'synagogue basin' } },
  },
});

export default {
  id: 'corinth', name: 'Corinth',
  blurb: 'A port city on two seas. Paul stayed here with Aquila and Priscilla and made tents beside them. Tents, ships and scrolls all need cheerful helpers.',
  maps: { tents: TENTS, isthmus: ISTHMUS, bema: BEMA },
  locations: [
    {
      id: 'corinth-tents', name: "The Tentmakers' Shop", map: 'tents', start: true, pos: [50, 80], links: ['corinth-isthmus', 'corinth-bema'],
      missions: [
        mission('corinth-tents-1', 'Tents for the Market', 205, 330, 'morning', 'Aquila and Priscilla make tents all day, and Paul works beside them. Their shop is full of folded canvas that has not found its stand yet.', 'Each tent goes on the stand of its own colour.', ['dalia', 'lucius'], ['aquila', 'priscilla', 'stephanas'], ['tents', 'lantern', 'bread', 'floor']),
        mission('corinth-tents-2', 'The Canvas Store', 209, 370, 'noon', 'A tent pole has cracked and the canvas is in the locked store. A crawl hole in the wall opens on the yard.', 'Neri can slip through the east wall.', ['neri', 'tirzah', 'tobiah'], ['aquila', 'priscilla', 'timo', 'argos'], ['needle', 'pole', 'canvas', 'water', 'tents']),
        mission('corinth-tents-3', 'The Great Order', 214, 470, 'evening', 'A whole fleet of tents is needed by morning. Everyone is busy, and everyone helps.', 'Five helpers, one shop.', ['dalia', 'neri', 'tobiah', 'tirzah', 'lucius'], ['aquila', 'priscilla', 'timo', 'stephanas', 'argos'], ['tents', 'lantern', 'pole', 'canvas', 'needle', 'bread', 'floor', 'water']),
      ],
    },
    {
      id: 'corinth-isthmus', name: 'The Isthmus', map: 'isthmus', pos: [22, 48], links: ['corinth-tents', 'corinth-bema'],
      missions: [
        mission('corinth-isthmus-1', 'Ropes for the Ship', 206, 340, 'morning', 'Ships are hauled across the narrow land between two seas. The ropes are scattered and the haulers are tired.', 'One rope waits behind the net-gate.', ['tirzah', 'lucius'], ['titus', 'zeno', 'nero'], ['ropes', 'wheel', 'bread']),
        mission('corinth-isthmus-2', 'The Heavy Anchor', 211, 400, 'noon', 'An iron anchor lies in the rope shed. One helper stands on the plate while Tobiah carries it out.', 'The net-gate lifts while somebody stands on a plate.', ['dalia', 'neri', 'tobiah'], ['titus', 'zeno', 'dorcas', 'pip', 'argos'], ['anchor', 'beacon', 'shell', 'track']),
        mission('corinth-isthmus-3', 'Between Two Seas', 217, 490, 'evening', 'The last ships of the season are crossing. Every rope, lamp and wheel must be right before dark.', 'Use the breakwater edges and the nets.', ['dalia', 'neri', 'tobiah', 'tirzah', 'lucius'], ['titus', 'zeno', 'dorcas', 'pip', 'nero', 'argos'], ['ropes', 'beacon', 'wheel', 'anchor', 'bread', 'shell', 'track', 'water']),
      ],
    },
    {
      id: 'corinth-bema', name: 'The Judgement Seat', map: 'bema', pos: [78, 48], links: ['corinth-tents', 'corinth-isthmus'],
      missions: [
        mission('corinth-bema-1', 'Scrolls in Order', 207, 340, 'noon', 'The governor dozes on his seat in the agora, and the synagogue next door needs its scrolls laid out. A statue can hide a helper very well.', 'Scrolls go in order. Stand on a plinth to pass for a statue.', ['tirzah', 'lucius'], ['gallio', 'crispus', 'chloe'], ['scrolls', 'lectern', 'bread']),
        mission('corinth-bema-2', 'The Quiet Seat', 213, 400, 'noon', 'A heavy bench must go into the synagogue, a lamp must be lit above the seat, and quills must come out of the cupboard.', 'Dalia can hop the low wall round the platform.', ['dalia', 'neri', 'tobiah'], ['gallio', 'crispus', 'sosthenes', 'titius', 'pollio'], ['bench', 'lamp', 'quill', 'forum']),
        mission('corinth-bema-3', 'Market Day', 220, 500, 'evening', 'The whole city is in the agora today. Five helpers keep everything in order and nobody sees a thing.', 'The watchman only watches; he is kind.', ['dalia', 'neri', 'tobiah', 'tirzah', 'lucius'], ['gallio', 'crispus', 'sosthenes', 'titius', 'chloe', 'pollio'], ['scrolls', 'lamp', 'lectern', 'bench', 'quill', 'bread', 'forum', 'water']),
      ],
    },
  ],
};
