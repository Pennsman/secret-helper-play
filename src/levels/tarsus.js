// Tarsus, the third and last town, in four places that each move differently: the tentmakers' rows of
// hanging cloth, the dark cave cisterns, the vineyard terraces and the ringed fort of the governor.
import { SMALL, NOT_BIG, ALL } from '../sim/fits.js?v=d990b70';

// Small helpers so the map data stays readable.
const stop = (x, z, wait, face) => ({ x, z, wait, face });
const person = (name, kind, color, speed, fov, range, hearing, line, route, extra) =>
  ({ name, kind, color, speed, fov, range, hearing, line, route, ...extra });
const f = (type, x, z, block, w, d) => ({ type, x, z, block, ...(w && { w }), ...(d && { d }) });
const hide = (type, name, x, z, fits, w, d) => ({ type, name, x, z, fits, ...(w && { w }), ...(d && { d }) });
const item = (kind, name, size, x, z, extra) => ({ kind, name, size, x, z, ...extra });
const lamp = (x, z, r, fixed) => ({ x, z, r, ...(fixed && { fixed }) });

// A. A weaving comb: long lanes between walls of hanging cloth. Children slip sideways through the
// cloth; grown-ups must walk round by the Master's Walk, the Dye Walk or the two cut passages.
const ROWS = {
  theme: 'workshop',
  thicket: 'cloth',
  rows: [
    '##################################',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#wwww"www"www"www"www"www"www#www#',
    '#wwww"www"www"www"www"www"www#www#',
    '#wwww"www#www"www"www"***#www#www#',
    '#wwww"www"www"www#www"***"www#www#',
    '#wwww#www"www"www"www"www"wwwLwww#',
    '#wwww"www"www#***"www"www"wwwLwww#',
    '#wwww"www"www"***"www#www"www#www#',
    '#wwww"wwwwwwwwwww"www"www"www#www#',
    '#wwww"wwwwwwwwwww"www"www"www"#o##',
    '#wwww"www"www"www"wwwwwwwwwww"www#',
    '#wwww"www"www"www"wwwwwwwwwww"www#',
    '#wwww"www"www"www"www"www"www"www#',
    '#wwww"www"www"www#www"www"www"www#',
    '#wwww#www#www"www"www"www#www"www#',
    '#wwww"www"www#www"www"www"www"www#',
    '#wwww"www"www"www"www#www"www"www#',
    '#wwww"www"www"www#www"www"www"www#',
    '#wwww"www"www"www"www"www"www"www#',
    '#"""""www"www"www"www"www"www"www#',
    '#hhhh",,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#hhhh",,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#hhhh",,,,,,,~~~~~,,,,,~~~~,,,,,,#',
    '#hhhh",,,,,,,#,,#,,,,,,,###,,,,,,#',
    '##################################',
  ],
  rooms: [
    { name: "Master's Walk", x: 16, z: 2.2 },
    { name: 'Blue Lane', x: 3, z: 12 },
    { name: 'Madder Lane', x: 7.5, z: 19.5 },
    { name: 'Goat Lane', x: 11.5, z: 6 },
    { name: 'Loom Lane', x: 15.5, z: 19 },
    { name: 'Cord Lane', x: 19.5, z: 6 },
    { name: 'Saffron Lane', x: 23.5, z: 19 },
    { name: 'Sail Lane', x: 27.5, z: 5.5 },
    { name: 'Wool Store', x: 31.5, z: 7 },
    { name: 'Dye Walk', x: 19, z: 24.4 },
    { name: 'Hideout', x: 3, z: 24.4 },
  ],
  rugs: [
    { x: 16, z: 2.5, w: 5, d: 2, color: '#8f3b34' },
    { x: 2.9, z: 6.5, w: 2.4, d: 3, color: '#35607a' },
    { x: 11.5, z: 20, w: 2, d: 3, color: '#5d6d3a' },
  ],
  decor: [
    { type: 'goat', x: 31.3, z: 19.5, rot: 2.4 },
    { type: 'fishmark', x: 9.5, z: 26.4, rot: 0 },
    { type: 'gatepost', x: 6.2, z: 23.2, rot: 0 },
  ],
  furniture: [
    f('shelf', 1, 1, 'tall', 2), f('lampstand', 11, 1, 'tall'), f('table', 15, 1, 'low', 2),
    f('crates', 25, 1, 'tall'), f('barrel', 32, 1, 'low'),
    f('loom', 1, 11, 'tall', 2), f('barrel', 4, 18, 'low'),
    f('loom', 6, 9, 'tall', 2), f('crates', 8, 16, 'tall'),
    f('loom', 11, 15, 'tall', 2), f('sacks', 10, 4, 'low'),
    f('loom', 14, 5, 'tall', 2), f('workbench', 16, 17, 'low'),
    f('loom', 19, 16, 'tall', 2), f('amphorae', 18, 5, 'low'),
    f('loom', 22, 17, 'tall', 2), f('barrel', 24, 11, 'low'),
    f('loom', 26, 10, 'tall', 2), f('lampstand', 28, 20, 'tall'),
    f('chest', 32, 4, 'low'), f('sacks', 30, 4, 'low'), f('heap', 32, 15, 'low'),
    f('dyevat', 9, 24, 'low', 2), f('dyevat', 20, 24, 'low', 2),
    f('well', 29, 24, 'low'), f('oven', 32, 23, 'low'), f('stall', 18, 23, 'tall'), f('door', 14, 26, 'low', 2),
    f('cart', 27, 26, 'low', 2),
  ],
  hides: [
    hide('curtain', 'cutting curtain', 4, 4, ALL),
    hide('basket', 'wool basket', 1, 21, SMALL),
    hide('jar', 'dye jar', 8, 4, SMALL),
    hide('hay', 'heap of felt', 6, 15, ALL),
    hide('basket', 'yarn basket', 12, 13, SMALL),
    hide('curtain', 'tent flap', 10, 18, ALL),
    hide('lowtable', 'cutting table', 15, 13, NOT_BIG, 2),
    hide('jar', 'dye jar', 20, 9, SMALL),
    hide('curtain', 'tent flap', 18, 21, ALL),
    hide('hay', 'heap of felt', 22, 4, ALL),
    hide('basket', 'cord basket', 24, 20, SMALL),
    hide('curtain', 'sail cloth', 28, 16, ALL),
    hide('jar', 'big jar', 30, 21, SMALL),
    hide('bush', 'oleander bush', 7, 26, NOT_BIG),
    hide('hay', 'wool bales', 23, 26, ALL),
    hide('curtain', 'drying cloth', 22, 1, ALL),
    hide('bush', 'oleander bush', 6, 1, NOT_BIG),
  ],
  start: [[1, 23], [3, 23], [2, 24], [1, 25], [3, 25]],
  people: {
    hanan: person('Master Hanan', 'man', '#4f6a52', 1.6, 80, 7, 0.9, '"A stitch in secret? I saw the needle!"', [
      stop(19, 2, 6, 76), stop(32, 21, 3, 120), stop(11, 19, 3, 90), stop(19, 2, 3, 330), stop(3, 6, 5, 210),
      stop(31, 2, 3, 162), stop(19, 2, 2, 63), stop(14, 14, 7, 270), stop(13, 2, 4, 330),
    ]),
    keturah: person('Dyer Keturah', 'woman', '#8e4b5d', 1.4, 85, 6.5, 1, '"Blue hands! Now I know who helped."', [
      stop(16, 23, 6, 158), stop(7, 3, 5, 13), stop(3, 3, 4, 150), stop(3, 5, 6, 270), stop(31, 3, 6, 137),
      stop(22, 12, 5, 304), stop(7, 23, 7, 30), stop(25, 24, 2, 249), stop(17, 24, 3, 180),
    ]),
    ittai: person('Apprentice Ittai', 'youth', '#3d7c86', 2.0, 75, 7, 0.9, '"Found you between the cloths!"', [
      stop(23, 14, 4, 63), stop(15, 23, 3, 60), stop(20, 4, 4, 198), stop(23, 3, 3, 120), stop(18, 26, 3, 303),
      stop(19, 3, 4, 270), stop(32, 5, 6, 150), stop(27, 13, 3, 147), stop(4, 7, 3, 333), stop(29, 1, 4, 68),
    ]),
    perez: person('Old Perez', 'elder', '#6d6290', 1.1, 80, 5, 1.3, '"I was only resting my eyes, child."',
      [stop(15, 15, 999, 63)], { nap: { sleep: 13, wake: 9 } }),
    orpah: person('Spinner Orpah', 'woman', '#9a7a2f', 1.35, 90, 6.5, 1, '"Such nimble helpers!"', [
      stop(23, 5, 4, 124), stop(23, 21, 5, 286), stop(2, 9, 5, 210), stop(23, 23, 2, 252), stop(31, 23, 5, 189),
      stop(31, 10, 4, 210), stop(31, 14, 4, 330), stop(29, 26, 7, 315), stop(13, 23, 4, 135),
    ]),
    zadok: person('Roper Zadok', 'man', '#8a5a30', 1.7, 85, 7.5, 0.85, '"Tangled up in kindness, eh?"', [
      stop(11, 23, 3, 270), stop(18, 6, 5, 0), stop(30, 7, 4, 72), stop(25, 3, 6, 0), stop(32, 8, 7, 243),
      stop(25, 3, 2, 210), stop(22, 3, 2, 150), stop(12, 18, 6, 90), stop(11, 23, 6, 288),
    ]),
    shifra: person('Aunt Shifra', 'woman', '#a3586c', 1.45, 95, 7, 1.05, '"Everyone! Come and see who is sweeping!"', [
      stop(29, 26, 5, 315), stop(15, 22, 7, 150), stop(15, 23, 5, 153), stop(24, 18, 6, 270), stop(8, 3, 3, 180),
      stop(8, 8, 6, 270), stop(21, 14, 4, 30), stop(22, 25, 2, 245), stop(12, 16, 3, 90),
    ]),
    dog: person('Pele the dog', 'dog', '#a8753f', 1.9, 120, 5, 1.5, 'Woof!', [
      stop(14, 1, 6, 0), stop(28, 1, 7, 59), stop(28, 1, 7, 60), stop(18, 6, 2, 0), stop(1, 2, 6, 30),
    ]),
  },
  tasks: {
    spools: {
      short: 'Five spools', name: 'Gather the five spools to the master', type: 'carry',
      items: [
        item('spindle', 'blue spool', 'small', 2, 7), item('spindle', 'red spool', 'small', 8, 5),
        item('spindle', 'brown spool', 'small', 12, 20), item('spindle', 'white spool', 'small', 20, 6),
        item('spindle', 'yellow spool', 'small', 24, 16),
      ],
      dest: { x: 16, z: 1, name: "master's table" },
      hint: 'One lies in each of five lanes. The cloth lets you cross between them.',
    },
    highlamp: {
      short: 'High lamp', name: 'Fill the high lamp over the walk', verb: 'Fill the lamp', type: 'work', high: true,
      at: [{ x: 11, z: 1 }], time: 5, noise: 1.5, who: ['dalia'], needs: ['dalia'],
    },
    awning: {
      short: 'High awning', name: 'Tie up the high awning', verb: 'Tie', type: 'work', high: true,
      at: [{ x: 28, z: 20 }], time: 6, noise: 2, who: ['dalia'], needs: ['dalia'],
    },
    dye: {
      short: 'Stir the dye', name: "Stir Keturah's dye vat", verb: 'Stir', type: 'work', at: [{ x: 20, z: 24 }], time: 6, noise: 2,
    },
    loom: {
      short: 'Mend loom', name: 'Mend the broken loom', verb: 'Mend', type: 'work', at: [{ x: 19, z: 16 }], time: 6, noise: 3,
      who: ['tirzah'], needs: ['tirzah'],
    },
    lint: {
      short: 'Sweep lint', name: 'Sweep lint off the Dye Walk', verb: 'Sweep', type: 'work', at: [{ x: 13, z: 23 }], time: 5, noise: 2.5,
      dust: { stages: [
        [[[7, 24], [22, 23]], [[13, 23], [22, 23]], [[17, 24], [22, 23]]],
      ], out: [22, 23] },
    },

    thread: {
      short: 'Gold thread', name: 'Fetch the gold thread from the store', type: 'carry', who: ['neri'], needs: ['neri'],
      refusal: 'Neri knows exactly where it rolled. Let Neri fetch it.',
      items: [item('spindle', 'gold thread', 'small', 31, 10)], dest: { x: 28, z: 3, name: "sailmaker's crate" },
      hint: 'A crawl hole leads into the wool store from Sail Lane.',
    },
    wool: {
      short: 'Goat hair', name: 'Take goat hair to the weaving lane', type: 'carry', needs: ['tirzah'], who: ['tirzah'],
      refusal: 'The goat hair is knotted. Tirzah can bundle it.',
      items: [item('cloth', 'goat-hair bundle', 'medium', 31, 6)], dest: { x: 16, z: 17, name: "weaver's bench" },
      hint: 'The wool store is locked.',
    },
    bolts: {
      short: 'Tent bolts', name: 'Haul tent bolts to the sail lane', type: 'carry', needs: ['tobiah'], after: ['loom'],
      items: [item('cloth', 'tent bolt', 'heavy', 11, 25)], dest: { x: 28, z: 3, name: "sailmaker's crate" },
      hint: 'The weavers cannot finish the bolt until the loom is mended.',
    },
    water: {
      short: 'Vat water', name: 'Carry water to the dye vats', type: 'carry',
      items: [item('waterjar', 'water jar', 'medium', 28, 24), item('waterjar', 'water jar', 'medium', 29, 23)],
      dest: { x: 10, z: 24, name: 'far dye vat' },
    },
    bread: {
      short: 'Warm bread', name: 'Warm bread for the night weaver', type: 'carry', warm: 28, who: ['lucius'], needs: ['lucius'],
      refusal: 'Only Lucius is quick enough to deliver it warm.',
      items: [item('bread', 'warm bread', 'small', 31, 24)], dest: { x: 3, z: 2, name: "weaver's step" },
      hint: 'From the oven to the far end of the Walk in 28 seconds.',
    },
  },
};

// B. The cave cisterns: dark, winding tunnels and round chambers. Lamps can be snuffed, the
// lamplighter lights them again, and people carry their own light about.
const CAVES = {
  theme: 'cave',
  thicket: 'reeds',
  dark: true,
  rows: [
    '                                    ',
    '      #######         #######       ',
    '    ###,,,,,###########,,,,,###     ',
    '   ##,,~~~~,,,#,,,,,#,,,,,,,,,#     ',
    '   #,,~~~~~~,,,,,,,,,,,,,,,,,,##    ',
    '   #,,,,~~,,,,,,,#,,,,,,,,,,,,,#    ',
    '   #,,,,,,,,,,,,#####,,,,,,,,,##    ',
    '   ##,,,,,,,,####   #,,,,,,,,,#     ',
    '    #,,,,,,,###    ##,,,,,,,,,#     ',
    '    #,,,#####  #####,,,,###,,,#     ',
    '  ###,,,###  ###,,,,,,,## #,,##     ',
    ' ##,,,,,,,####,,,,,,,,,## #,,,##### ',
    ' #,,,,,,,,,##,,,,,,,,,,,###,,,#,,,# ',
    ' #,,~,,,,,,,,,,,,,,,,,,,,#,,,,#,,,# ',
    ' #,~~~,,,,,,,,,,~~~~~,,,,,,,,,L,,,# ',
    ' #,,~,,,,,,,,,,,~~~~~,,,,,,,,,#,,,# ',
    ' #,,,,,,,,,,,,,,~~~~~,,,,,,,,,#,,,# ',
    ' ##,,,,,,,##,,,,,,,,,,,,,#,,,,#,,,# ',
    '  ##,,,,#####,,,,,,,,,,,###,,,##### ',
    '   #,,,###  ##,,,,,,,,,## ##,,,,#   ',
    '   ##,,,,#######,,,,,###  ##,,###   ',
    '    #,,,,,,,####,,,########,,,#     ',
    '    ###,,,,,,,,,,,,# ##,,,,,,,##    ',
    '    ######,,,,,,,,####,,,,,,,,,#####',
    '    #hhhh",,,,,,,,# #,,,,,,,,,,,#,,#',
    '    #hhhh",,,,,,,,###,,,,,,,,,,,o,,#',
    '    #hhhh",,,,,,,,,#,,,,,,,,,,,,#,,#',
    '    #hhhh",,,,,,,,,,,,,,,,~~~~~#####',
    '    #######,,,,,##,,,,#,,,,,,,##    ',
    '          #####################     ',
    '                                    ',
  ],
  rooms: [
    { name: 'Deep Pool', x: 9, z: 6.8 },
    { name: 'Far Gallery', x: 25, z: 4.6 },
    { name: 'Drip Chamber', x: 7.5, z: 15.5 },
    { name: 'Echo Hall', x: 18, z: 11.8 },
    { name: 'Jar Vault', x: 27, z: 16.5 },
    { name: 'Sealed Cellar', x: 32.5, z: 15 },
    { name: 'Cave Mouth', x: 13, z: 25.5 },
    { name: "Sleepers' Grotto", x: 25, z: 24 },
    { name: 'Mouse Cleft', x: 33.5, z: 25 },
    { name: 'Hideout', x: 7, z: 25.8 },
  ],
  rugs: [
    { x: 25, z: 24.5, w: 3.4, d: 2, color: '#5d6d3a' },
    { x: 13, z: 26, w: 3, d: 1.6, color: '#8f3b34' },
  ],
  decor: [
    { type: 'fishmark', x: 17.5, z: 22.5, rot: 0 },
    { type: 'fish', x: 18.5, z: 15, rot: 0.8 },
    { type: 'fish', x: 8.5, z: 3.8, rot: 2.4 },
  ],
  furniture: [
    f('cistern', 11, 27, 'low', 2), f('amphorae', 15, 23, 'low'),
    f('crates', 21, 12, 'tall'), f('barrel', 13, 17, 'low'),
    f('pillar', 13, 12, 'tall'), f('pillar', 23, 17, 'tall'),
    f('workbench', 12, 7, 'low'), f('sacks', 4, 6, 'low'),
    f('shelf', 24, 2, 'tall', 2), f('bed', 28, 4, 'low', 2),
    f('crates', 9, 11, 'tall'), f('amphorae', 2, 12, 'low'),
    f('amphorae', 27, 11, 'low'), f('barrel', 28, 18, 'low'),
    f('chest', 33, 17, 'low'),
    f('bed', 29, 23, 'low', 2), f('table', 21, 25, 'low'),
    f('lampstand', 18, 10, 'tall'),
  ],
  lights: [
    lamp(14, 24, 4, true), lamp(16, 20, 3.5), lamp(14, 11, 4.5), lamp(23, 18, 4), lamp(7, 11, 4),
    lamp(13, 6, 4), lamp(22, 6, 4.5), lamp(27, 13, 4), lamp(24, 22, 4), lamp(6, 18, 3.5),
  ],
  hides: [
    hide('jar', 'big jar', 12, 22, SMALL),
    hide('bush', 'reed clump', 16, 27, NOT_BIG),
    hide('hay', 'straw heap', 20, 11, ALL),
    hide('basket', 'basket', 13, 18, SMALL),
    hide('curtain', 'rock cleft', 25, 16, ALL),
    hide('curtain', 'rock cleft', 11, 15, ALL),
    hide('jar', 'old jar', 2, 16, SMALL),
    hide('hay', 'heap of sacking', 5, 9, ALL),
    hide('lowtable', 'rock shelf', 9, 8, NOT_BIG, 2),
    hide('curtain', 'rock cleft', 15, 3, ALL),
    hide('basket', 'fish basket', 21, 3, SMALL),
    hide('bush', 'cave fern', 29, 8, NOT_BIG),
    hide('hay', 'straw heap', 30, 5, ALL),
    hide('jar', 'tall jar', 29, 12, SMALL),
    hide('curtain', 'goat-hair hanging', 22, 27, ALL),
    hide('lowtable', 'low table', 30, 26, NOT_BIG),
    hide('jar', 'big jar', 23, 22, SMALL),
  ],
  start: [[5, 24], [7, 24], [6, 25], [5, 26], [7, 26]],
  people: {
    sosthenes: person('Lampman Sosthenes', 'man', '#8a5a30', 1.5, 85, 6.5, 0.9, '"My lamps tell me everything!"', [
      stop(23, 12, 2, 175), stop(4, 5, 6, 300), stop(14, 28, 3, 300), stop(25, 22, 2, 199), stop(21, 8, 6, 281),
      stop(4, 16, 3, 180), stop(10, 5, 5, 210),
    ], { lighter: true, lamp: 3 }),
    tryphosa: person('Water-bearer Tryphosa', 'woman', '#8e4b5d', 1.35, 90, 6.5, 1, '"Who is that, drawing water in the dark?"', [
      stop(10, 7, 6, 131), stop(29, 6, 7, 300), stop(25, 4, 5, 198), stop(3, 13, 3, 90), stop(2, 13, 4, 210),
      stop(28, 21, 5, 30), stop(14, 28, 5, 207), stop(8, 21, 6, 300), stop(5, 17, 3, 27),
    ], { lamp: 2.8 }),
    obed: person('Hermit Obed', 'elder', '#6d6290', 1.1, 80, 5.5, 1.35, '"The dark has never fooled my ears."',
      [stop(27, 3, 999, 0)], { nap: { sleep: 14, wake: 9 } }),
    rufus: person('Digger Rufus', 'youth', '#3d7c86', 1.95, 75, 7, 0.85, '"Gotcha! Echoes give you away."', [
      stop(9, 2, 7, 112), stop(20, 4, 3, 90), stop(6, 7, 6, 0), stop(6, 14, 5, 278), stop(28, 14, 6, 122),
      stop(10, 2, 3, 169), stop(19, 12, 4, 300), stop(5, 7, 6, 347), stop(30, 25, 5, 243),
    ]),
    crescens: person('Foreman Crescens', 'man', '#4f6a52', 1.6, 85, 7, 0.9, '"Halt there! A helper in my cave?"', [
      stop(21, 8, 3, 204), stop(22, 18, 3, 330), stop(18, 20, 2, 15), stop(20, 27, 6, 193), stop(3, 16, 4, 330),
      stop(14, 23, 5, 127), stop(27, 22, 4, 27), stop(29, 6, 7, 210), stop(15, 5, 5, 198),
    ], { lamp: 2.6 }),
    phoebe: person('Phoebe the cheesemaker', 'woman', '#9a7a2f', 1.3, 90, 6.5, 1, '"Sweet child! The cave is no secret from me."', [
      stop(27, 23, 7, 0), stop(28, 8, 4, 180), stop(26, 26, 7, 223), stop(27, 25, 5, 240), stop(14, 28, 5, 198),
      stop(3, 12, 4, 90), stop(22, 25, 4, 150),
    ], { lighter: true }),
    mnason: person('Shepherd Mnason', 'man', '#5a5470', 1.55, 90, 7, 1, '"Even a lost lamb is not so quiet."', [
      stop(7, 14, 3, 240), stop(9, 15, 3, 210), stop(23, 2, 3, 112), stop(5, 10, 2, 43), stop(17, 11, 4, 315),
      stop(27, 9, 6, 90), stop(22, 9, 3, 243), stop(16, 25, 3, 0), stop(26, 4, 6, 143),
    ], { lamp: 2.4 }),
    dog: person('Shadow the dog', 'dog', '#6b5844', 1.9, 120, 5.2, 1.6, 'Woof!', [
      stop(12, 6, 6, 300), stop(27, 14, 7, 240), stop(27, 14, 7, 270),
    ]),
  },
  tasks: {
    jars: {
      short: 'Six jars', name: 'Bring six jars up from the deep', type: 'carry',
      items: [
        item('waterjar', 'water jar', 'medium', 5, 3), item('waterjar', 'water jar', 'medium', 4, 5),
        item('waterjar', 'water jar', 'medium', 12, 4), item('waterjar', 'water jar', 'medium', 3, 15),
        item('waterjar', 'water jar', 'medium', 6, 14), item('waterjar', 'water jar', 'medium', 22, 3),
      ],
      dest: { x: 11, z: 27, name: 'mouth cistern' },
      hint: 'They wait by the pools. Tobiah can carry three at once.',
    },
    moss: {
      short: 'Cave herbs', name: 'Gather four bunches of cave herbs', type: 'carry',
      items: [
        item('herbs', 'bunch of herbs', 'small', 7, 7), item('herbs', 'bunch of herbs', 'small', 2, 14),
        item('herbs', 'bunch of herbs', 'small', 21, 7), item('herbs', 'bunch of herbs', 'small', 29, 3),
      ],
      dest: { x: 21, z: 25, name: "healer's table" },
    },
    shelf: {
      short: 'High lamp', name: 'Fill the high lamp in Echo Hall', verb: 'Fill the lamp', type: 'work', high: true,
      at: [{ x: 18, z: 10 }], time: 5, noise: 1.5, who: ['dalia'], needs: ['dalia'],
    },
    winch: {
      short: 'Mend winch', name: 'Mend the cistern winch', verb: 'Mend', type: 'work', at: [{ x: 12, z: 7 }], time: 6, noise: 3,
      who: ['tirzah'], needs: ['tirzah'],
    },
    blankets: {
      short: 'Tuck blankets', name: "Spread the sleepers' blankets", verb: 'Spread', type: 'work', at: [{ x: 29, z: 23 }], time: 5, noise: 1,
    },
    rake: {
      short: 'Sweep hall', name: 'Sweep out Echo Hall', verb: 'Sweep', type: 'work', at: [{ x: 12, z: 13 }], time: 5, noise: 2.5,
      dust: { stages: [
        [[[12, 13], [17, 13]], [[18, 11], [17, 13]]],
        [[[14, 18], [17, 19]], [[21, 18], [17, 19]]],
        [[[17, 13], [17, 19]]],
        [[[17, 19], [9, 13]]],
      ], out: [9, 13] },
    },

    coins: {
      short: 'Lost coins', name: "Rescue the widow's coins from the cleft", type: 'carry', needs: ['neri'],
      items: [item('coins', "widow's coins", 'small', 34, 25)], dest: { x: 29, z: 23, name: "widow's bed" },
      hint: 'Only someone tiny fits through the crack beside the grotto.',
    },
    oil: {
      short: 'Cellar oil', name: 'Take oil from the sealed cellar', type: 'carry', needs: ['tirzah'], who: ['tirzah'],
      refusal: 'The seal is delicate. Let Tirzah handle it.',
      items: [item('oil', 'oil flask', 'small', 32, 13)], dest: { x: 15, z: 23, name: 'mouth lamp jars' },
      hint: 'The cellar behind the Jar Vault is locked.',
    },
    amphora: {
      short: 'Great jar', name: 'Haul the great jar up to the mouth', type: 'carry', needs: ['tobiah'],
      items: [item('amphora', 'great jar', 'heavy', 27, 12)], dest: { x: 12, z: 27, name: 'mouth cistern' },
    },
    broth: {
      short: 'Warm bread', name: 'Warm bread to the digger in the deep', type: 'carry', warm: 28, who: ['lucius'], needs: ['lucius'],
      refusal: 'Only Lucius is quick enough to deliver it warm.',
      items: [item('bread', 'warm bread', 'small', 11, 25)], dest: { x: 28, z: 4, name: "digger's mat" },
      hint: 'It must cross the whole cave in 28 seconds.',
    },
  },
};

// C. The vineyard terraces: climb from the village foot to the watch tower. Grown-ups zig-zag by the
// stairs; children cut straight up through plate gates and over low walls. Animals must be herded home.
const TERRACES = {
  theme: 'orchard',
  thicket: 'vines',
  rows: [
    '           ##################       ',
    '           #,,,,,,,,,,#.....#       ',
    '           #,,,",,",,,o.....#       ',
    '           #,,,",,",,,##==###       ',
    '           #,,,",,",,,,,,,,,#       ',
    '           #,P,,,P,,,,,,,,,,#       ',
    '       ########G####==#,,########   ',
    '       #,,,,,,,,,,,,,,,,,#......#   ',
    '       #,,",,"P,,",,",,,,#......#   ',
    '       #,,",,",,,",,",,,,L......#   ',
    '       #,,",,",,,",,",,,,#......#   ',
    '       #,,,,,,,,,,,,,,P,,#......#   ',
    '   #######,,#######==#GG########### ',
    '   #,,,,,,,,,,,,,,,,,,,,P,,,,,,,,,# ',
    '   #,,,""""""",,,""""",,,""""",,,,# ',
    '   #,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,# ',
    '   #,,,""""""",,,""""",,,""""",,,,# ',
    '   #,,,,,,,,,P,,,,,,,,,,,,,,,,,,,,# ',
    '#######==######GG#############,,####',
    '#,,,,,,,,,,,,,,,,,P,,,,,,,,,,,,,,,,#',
    '#,,,t,,,t,,,t,,,,,,,,,,,,,,,,,,,,,,#',
    '#,,,,,t,,,t,,,,,,,""",,,,,,"",,,,,,#',
    '#,,,t,,,t,,,t,,,,,,,,,,P,,,"",,,,,,#',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#########,,########==####GG#########',
    '#""""",,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#hhhh",,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#hhhh",,,,,,,,""",,,,,,,,,,,,""",,,#',
    '#hhhh",P,,,,,,,,,,,,,,,P,,,,,,,,,,,#',
    '#hhhh",,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '####################################',
  ],
  rooms: [
    { name: 'Watch Terrace', x: 15, z: 1.8 },
    { name: 'Tower', x: 25.5, z: 1.6 },
    { name: 'Press Terrace', x: 12, z: 7.6 },
    { name: 'Press House', x: 29, z: 9 },
    { name: 'Vine Terrace', x: 17, z: 15.4 },
    { name: 'Orchard', x: 8, z: 23 },
    { name: 'Village Foot', x: 19, z: 27.6 },
    { name: 'Hideout', x: 3, z: 27.8 },
  ],
  rugs: [
    { x: 28.5, z: 9.5, w: 3.4, d: 2.4, color: '#7a3f5a' },
  ],
  decor: [
    { type: 'goat', x: 33.2, z: 28.6, rot: 3.6 },
    { type: 'gatepost', x: 9.2, z: 24.5, rot: 0 },
    { type: 'gatepost', x: 30.2, z: 18.5, rot: 0 },
    { type: 'gatepost', x: 10.2, z: 12.5, rot: 0 },
    { type: 'gatepost', x: 23.2, z: 6.5, rot: 0 },
  ],
  furniture: [
    f('lampstand', 26, 1, 'tall'), f('chest', 23, 1, 'low'),
    f('barrel', 12, 4, 'low'), f('bench', 19, 1, 'low', 2),
    f('mill', 29, 7, 'low', 2), f('barrel', 31, 11, 'low'), f('amphorae', 26, 11, 'low', 2),
    f('cart', 8, 11, 'low', 2), f('crates', 23, 8, 'tall'),
    f('crates', 15, 15, 'tall'), f('barrel', 32, 15, 'low'), f('cart', 4, 15, 'low'),
    f('well', 25, 19, 'low'), f('manger', 33, 22, 'low'),
    f('oven', 33, 25, 'low'), f('manger', 12, 29, 'low', 2), f('trough', 20, 29, 'low', 2),
    f('stall', 21, 26, 'tall'), f('cart', 26, 29, 'low', 2), f('door', 6, 29, 'low'), f('palm', 11, 26, 'tall'),
    f('olive', 24, 26, 'tall'),
  ],
  hides: [
    hide('bush', 'laurel bush', 12, 1, NOT_BIG),
    hide('hay', 'straw heap', 27, 5, ALL),
    hide('jar', 'wine jar', 20, 4, SMALL),
    hide('curtain', 'drying cloth', 8, 7, ALL),
    hide('basket', 'grape basket', 15, 10, SMALL),
    hide('hay', 'straw heap', 24, 11, ALL),
    hide('jar', 'wine jar', 31, 7, SMALL),
    hide('curtain', 'sacking curtain', 26, 7, ALL),
    hide('bush', 'myrtle bush', 4, 13, NOT_BIG),
    hide('basket', 'grape basket', 24, 15, SMALL),
    hide('hay', 'straw heap', 33, 17, ALL),
    hide('basket', 'fruit basket', 1, 23, SMALL),
    hide('hay', 'hay pile', 15, 23, ALL),
    hide('bush', 'myrtle bush', 34, 19, NOT_BIG),
    hide('bush', 'myrtle bush', 8, 26, NOT_BIG),
    hide('jar', 'feed jar', 14, 29, SMALL), // beside the roost
    hide('jar', 'big jar', 18, 29, SMALL),
    hide('hay', 'hay pile', 34, 29, ALL),
    hide('curtain', 'awning cloth', 28, 25, ALL),
  ],
  start: [[1, 26], [3, 26], [2, 27], [1, 28], [3, 28]],
  people: {
    jason: person('Farmer Jason', 'man', '#4f6a52', 1.65, 85, 7, 0.9, '"Between my vines! I see those feet."', [
      stop(6, 15, 4, 341), stop(23, 15, 4, 120), stop(31, 15, 6, 300), stop(24, 28, 6, 27), stop(28, 29, 6, 240),
      stop(31, 21, 3, 180),
    ]),
    lois: person('Grandmother Lois', 'elder', '#6d6290', 1.1, 75, 5, 1.3, '"I raised nine; I know that tiptoe."',
      [stop(27, 7, 999, 90)], { nap: { sleep: 13, wake: 9 } }),
    junia: person('Picker Junia', 'woman', '#8e4b5d', 1.45, 90, 6.5, 1, '"Sweet as grapes, and twice as sneaky!"', [
      stop(11, 15, 4, 150), stop(15, 17, 5, 10), stop(23, 13, 3, 90), stop(30, 19, 2, 330), stop(15, 13, 3, 72),
    ]),
    demas: person('Press-master Demas', 'man', '#8a5a30', 1.55, 85, 7, 0.9, '"My press never turns by itself!"', [
      stop(30, 19, 5, 27), stop(22, 5, 4, 240), stop(30, 16, 6, 63), stop(25, 13, 6, 0), stop(29, 21, 5, 342),
    ]),
    ruth: person('Neighbor Ruth', 'woman', '#9a7a2f', 1.35, 95, 6.5, 1, '"Wait till your mother hears how good you are!"', [
      stop(30, 25, 3, 214), stop(22, 27, 2, 30), stop(10, 28, 7, 90),
    ]),
    timon: person('Shepherd Timon', 'youth', '#3d7c86', 2.0, 80, 7, 0.9, '"Ha! You herd worse than my goats."', [
      stop(2, 19, 2, 11), stop(11, 28, 5, 169), stop(27, 20, 6, 0), stop(9, 23, 3, 150), stop(9, 27, 6, 30),
    ]),
    silvan: person('Watchman Silvan', 'man', '#5a5470', 1.5, 90, 7.5, 1, '"From up here nothing is secret!"', [
      stop(14, 1, 6, 0), stop(25, 5, 4, 300), stop(14, 5, 3, 150), stop(14, 28, 3, 120), stop(12, 23, 4, 319),
      stop(17, 20, 5, 300), stop(31, 19, 6, 270), stop(26, 28, 7, 150), stop(23, 7, 7, 300),
    ]),
    dog: person('Barley the dog', 'dog', '#a8753f', 1.9, 120, 5.4, 1.5, 'Woof!', [
      stop(14, 23, 7, 270), stop(16, 22, 6, 180), stop(16, 22, 3, 120),
    ]),
  },
  tasks: {
    hens: {
      short: 'Herd hens', name: 'Carry the stray hens home to roost', type: 'carry',
      items: [
        item('hen', 'speckled hen', 'small', 6, 23, { noisy: 3.5 }), item('hen', 'brown hen', 'small', 23, 15, { noisy: 3.5 }),
        item('hen', 'white hen', 'small', 32, 20, { noisy: 3.5 }),
      ],
      dest: { x: 12, z: 29, name: 'roost' },
      hint: 'Hens cluck as you carry them. Go while nobody is near.',
    },
    lambs: {
      short: 'Lost lambs', name: 'Bring the lost lambs to the fold', type: 'carry', needs: ['tobiah'], who: ['tobiah'],
      refusal: 'The lambs kick. Only Tobiah can hold them still.',
      items: [
        item('lamb', 'spotted lamb', 'medium', 2, 20, { noisy: 4 }), item('lamb', 'woolly lamb', 'medium', 14, 22, { noisy: 4 }),
      ],
      dest: { x: 20, z: 29, name: 'fold' },
      hint: 'They bleat all the way down.',
    },
    towerlamp: {
      short: 'Tower lamp', name: 'Fill the high lamp in the watch tower', verb: 'Fill the lamp', type: 'work', high: true,
      at: [{ x: 26, z: 1 }], time: 5, noise: 1.5, who: ['dalia'], needs: ['dalia'],
      hint: 'Only a climber gets over the tower sill.',
    },
    leaves: {
      short: 'Sweep leaves', name: 'Sweep the leaves out through the gate', verb: 'Sweep', type: 'work', at: [{ x: 9, z: 21 }], time: 5, noise: 2.5,
      dust: { stages: [
        [[[9, 21], [17, 21]], [[25, 22], [17, 21]]],
        [[[17, 21], [15, 17]]],
      ], out: [15, 17] },
    },

    vines: {
      short: 'Tie vines', name: 'Tie up the drooping vines', verb: 'Tie', type: 'work', at: [{ x: 15, z: 15 }], time: 6, noise: 1.5,
    },
    press: {
      short: 'Mend press', name: 'Mend the wine press', verb: 'Mend', type: 'work', at: [{ x: 30, z: 7 }], time: 7, noise: 2,
      who: ['tirzah'], needs: ['tirzah'], hint: 'The press house is locked.',
    },
    grapes: {
      short: 'Grapes in', name: 'Take three grape baskets to the press', type: 'carry', after: ['press'],
      items: [
        item('figs', 'grape basket', 'medium', 8, 15), item('figs', 'grape basket', 'medium', 19, 17),
        item('figs', 'grape basket', 'medium', 31, 13),
      ],
      dest: { x: 28, z: 9, name: 'press floor' },
      hint: 'There is no pressing until the press is mended.',
    },
    ledger: {
      short: 'Tower tally', name: "Fetch the watchman's tally from the tower", type: 'carry', needs: ['neri'], who: ['neri'],
      refusal: 'It slipped under the floor boards. Neri can reach it.',
      items: [item('scroll', 'tally scroll', 'small', 24, 1)], dest: { x: 6, z: 29, name: "owner's door" },
      hint: 'A drain hole leads into the tower.',
    },
    jar: {
      short: 'Oil jar', name: 'Haul the new oil down to the cart', type: 'carry', needs: ['tobiah'],
      items: [item('amphora', 'oil jar', 'heavy', 28, 11)], dest: { x: 26, z: 29, name: "oil seller's cart" },
    },
    bread: {
      short: 'Warm bread', name: 'Warm bread up to the watch terrace', type: 'carry', warm: 42, who: ['lucius'], needs: ['lucius'],
      refusal: 'Only Lucius can run it up all the terraces warm.',
      items: [item('bread', 'warm bread', 'small', 32, 25)], dest: { x: 19, z: 1, name: "watchman's bench" },
      hint: 'Four terraces up in 42 seconds. A held gate saves the long stairs.',
    },
  },
};

// D. The governor's fort: rings inside rings round a keep. Sentries orbit; children cross outward and
// inward through plate gates, a broken stretch of wall and an old drain.
const FORT = {
  theme: 'fort',
  thicket: 'bush',
  rows: [
    '####################################',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#,,,,,,,,,,,,",,,,,,,,,,,,,,,,,,,,,#',
    '#,,,,,,,,,,,,",,,,,,,,,,,,,,,,,,,,,#',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#,,,,,###..#####==#########o##,,,,,#',
    '#,,,,,#...................#..#,,,,,#',
    '#,,,,,#...................####,,,,,#',
    '#,,,,,#......................#,,,,,#',
    '#,,,,,#......................#,,,,,#',
    '#,,,,,##..####..########.....#,,,,,#',
    '#,"",,#.....#wwwwww#www#.....#,,,,,#',
    '#,,,,,#.....#wwwwww#www#..P..#,,P,,#',
    '#,,,,,#.....#wwwwwwLwww#.....#,,,,,#',
    '#,,,,,G.....#wwwwww#www#.....G,,,,,#',
    '#,,,,,G.....#wwwwww#####.....G,,,,,#',
    '#,,,,,#.....#wwwwwwwwww#.....#,,,,,#',
    '#,,P,,#..P..DwwwwwwwPww#.....#,,,,,#',
    '#,,,,,#.....Dwwwwwwwwww#.....#,,"",#',
    '#,,,,,#.....#wwwwwwwwww#.....#,,,,,#',
    '#,,,,,#.....#####GG#######..##,,,,,#',
    '#,,,,,#......................#,,,,,#',
    '#,,,,,#......................#,,,,,#',
    '#,,,,,#......................#,,,,,#',
    '#,,,,,#......................#,,,,,#',
    '#,,,,,###########..###########,,,,,#',
    '#""""",,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#hhhh",,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#hhhh",,,,,,",,,,,,,,P,,",,,,,,,,,,#',
    '#hhhh",,,,,,",,,,,,,,,,,",,,,,,,,,,#',
    '#hhhh",,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '####################################',
  ],
  rooms: [
    { name: 'Outer Yard', x: 17, z: 2.2 },
    { name: 'West Gate', x: 3, z: 14 },
    { name: 'East Gate', x: 32, z: 15.5 },
    { name: 'North Ward', x: 17, z: 8 },
    { name: 'South Ward', x: 17, z: 22.5 },
    { name: 'Keep Hall', x: 16, z: 15.5 },
    { name: 'Armoury', x: 21.5, z: 12 },
    { name: 'Barracks', x: 9, z: 7.6 },
    { name: 'Old Drain', x: 27.8, z: 6 },
    { name: 'Kind Cell', x: 26, z: 23 },
    { name: 'Hideout', x: 3, z: 28.8 },
  ],
  rugs: [
    { x: 16, z: 14, w: 3.6, d: 3, color: '#8f3b34' },
    { x: 26, z: 23, w: 3, d: 1.8, color: '#5d6d3a' },
  ],
  decor: [
    { type: 'gatepost', x: 16.8, z: 25.5, rot: 0 },
    { type: 'gatepost', x: 19.2, z: 25.5, rot: 0 },
    { type: 'fishmark', x: 27.5, z: 23.5, rot: 0 },
  ],
  furniture: [
    f('lampstand', 13, 11, 'tall'), f('desk', 18, 11, 'low'), f('table', 15, 15, 'low', 2),
    f('chest', 13, 19, 'low'), f('shelf', 22, 11, 'tall'), f('barrel', 22, 19, 'low'),
    f('pillar', 15, 13, 'tall'), f('pillar', 18, 17, 'tall'),
    f('bed', 7, 6, 'low', 2), f('chest', 11, 6, 'low'), f('barrel', 20, 6, 'low', 2), f('crates', 14, 7, 'tall', 1, 2),
    f('crates', 22, 6, 'tall', 1, 2), f('cart', 8, 20, 'low', 2), f('crates', 10, 14, 'tall'), f('sacks', 24, 17, 'low'),
    f('bench', 27, 24, 'low', 2), f('well', 12, 22, 'low'), f('statue', 22, 22, 'tall'),
    f('anvil', 4, 5, 'low'), f('crates', 1, 8, 'tall', 2), f('cart', 8, 2, 'low', 2), f('heap', 34, 1, 'low'),
    f('barrel', 34, 8, 'low'), f('sacks', 20, 30, 'low', 2), f('stall', 28, 28, 'tall'), f('oven', 34, 30, 'low'),
    f('palm', 9, 29, 'tall'), f('well', 32, 24, 'low'), f('lampstand', 24, 1, 'tall'),
  ],
  hides: [
    hide('bush', 'laurel bush', 1, 1, NOT_BIG),
    hide('hay', 'straw heap', 19, 1, ALL),
    hide('jar', 'big jar', 31, 3, SMALL),
    hide('curtain', 'banner', 34, 11, ALL),
    hide('basket', 'basket', 5, 22, SMALL),
    hide('hay', 'straw heap', 1, 20, ALL),
    hide('curtain', 'banner', 16, 26, ALL),
    hide('basket', 'basket', 34, 22, SMALL),
    hide('hay', 'straw heap', 30, 30, ALL),
    hide('curtain', 'tent flap', 7, 8, ALL),
    hide('jar', 'big jar', 18, 6, SMALL),
    hide('lowtable', 'mess table', 20, 8, NOT_BIG, 2),
    hide('curtain', 'banner', 28, 10, ALL),
    hide('hay', 'straw heap', 7, 24, ALL),
    hide('jar', 'big jar', 21, 24, SMALL),
    hide('curtain', 'banner', 11, 17, ALL),
    hide('basket', 'basket', 24, 12, SMALL),
    hide('curtain', 'wall hanging', 13, 16, ALL),
    hide('lowtable', 'map table', 21, 17, NOT_BIG, 2),
    hide('jar', 'big jar', 17, 11, SMALL),
  ],
  start: [[1, 27], [3, 27], [2, 28], [1, 29], [3, 29]],
  people: {
    priscus: person('Sentry Priscus', 'man', '#8f3b34', 1.7, 80, 7, 0.9, '"Halt! A secret helper on my rounds?"', [
      stop(3, 2, 6, 56), stop(31, 6, 7, 300), stop(31, 26, 5, 45), stop(21, 27, 4, 72), stop(8, 28, 2, 150),
      stop(3, 22, 6, 312),
    ]),
    aulus: person('Sentry Aulus', 'youth', '#3d7c86', 1.7, 80, 6.5, 0.9, '"Round and round, and there you are!"', [
      stop(9, 23, 5, 90), stop(26, 23, 6, 300), stop(15, 6, 5, 180), stop(9, 8, 6, 300),
    ]),
    gaius: person('Captain Gaius', 'man', '#5a5470', 1.5, 85, 6.5, 1, '"Well! Not even my keep is safe from kindness."', [
      stop(14, 18, 5, 317), stop(17, 13, 7, 297), stop(17, 12, 4, 30), stop(15, 19, 3, 150),
    ]),
    varro: person('Quartermaster Varro', 'elder', '#6d6290', 1.1, 80, 5, 1.3, '"I count every strap, and every child."',
      [stop(13, 9, 999, 236)], { nap: { sleep: 13, wake: 9 } }),
    claudia: person('Cook Claudia', 'woman', '#8e4b5d', 1.4, 90, 6.5, 1, '"Hands off... oh! Helping hands."', [
      stop(23, 27, 4, 240), stop(18, 27, 2, 239), stop(20, 28, 5, 0), stop(31, 28, 6, 0),
    ]),
    felix: person('Stable boy Felix', 'youth', '#9a7a2f', 2.0, 85, 7, 0.9, '"Beat you to it! No, you beat me."', [
      stop(9, 13, 3, 321), stop(10, 22, 3, 274), stop(13, 6, 6, 180), stop(22, 21, 3, 22), stop(26, 19, 6, 76),
      stop(9, 6, 2, 0), stop(9, 7, 2, 333),
    ]),
    marta: person('Laundress Marta', 'woman', '#a3586c', 1.35, 95, 6.5, 1.05, '"Clean hearts and muddy knees!"', [
      stop(2, 6, 2, 210), stop(4, 7, 6, 259), stop(2, 6, 6, 300), stop(7, 3, 4, 194), stop(3, 24, 4, 294),
      stop(4, 3, 2, 42),
    ]),
    optio: person('Optio Brutus', 'man', '#6f4a34', 1.6, 85, 7, 0.95, '"Stand still, little recruit!"', [
      stop(33, 4, 4, 270), stop(33, 25, 3, 60), stop(30, 24, 6, 53), stop(33, 25, 2, 330),
    ]),
    dog: person('Brutus the hound', 'dog', '#a8753f', 1.9, 120, 5.8, 1.5, 'Woof!', [
      stop(24, 30, 6, 180), stop(24, 30, 4, 150), stop(24, 30, 5, 180),
    ]),
  },
  tasks: {
    beacon: {
      short: 'Keep beacon', name: "Fill the keep's high beacon lamp", verb: 'Fill the lamp', type: 'work', high: true,
      at: [{ x: 13, z: 11 }], time: 6, noise: 1.5, who: ['dalia'], needs: ['dalia'],
    },
    straps: {
      short: 'Mend straps', name: 'Mend the sentries’ straps', verb: 'Mend', type: 'work', at: [{ x: 4, z: 5 }], time: 6, noise: 3,
      who: ['tirzah'], needs: ['tirzah'],
    },
    cot: {
      short: 'Make cots', name: 'Make up the barracks cots', verb: 'Make', type: 'work', at: [{ x: 7, z: 6 }], time: 5, noise: 1.5,
    },
    sweep: {
      short: 'Sweep hall', name: 'Sweep the keep hall out of the side door', verb: 'Sweep', type: 'work', at: [{ x: 17, z: 12 }], time: 5, noise: 2.5,
      dust: { stages: [
        [[[17, 12], [9, 18]], [[21, 18], [9, 18]]],
      ], out: [9, 18] },
    },

    cloaks: {
      short: 'Four cloaks', name: 'Gather four cloaks to the barracks chest', type: 'carry',
      items: [
        item('cloth', 'wool cloak', 'medium', 3, 2), item('cloth', 'wool cloak', 'medium', 33, 2),
        item('cloth', 'wool cloak', 'medium', 33, 28), item('cloth', 'wool cloak', 'medium', 3, 19),
      ],
      dest: { x: 11, z: 6, name: 'barracks chest' },
      hint: 'One was left near each corner of the Outer Yard.',
    },
    petition: {
      short: 'Pardon scroll', name: 'Take the lost pardon from the armoury', type: 'carry', needs: ['tirzah'], who: ['tirzah'],
      refusal: 'The seal is cracked. Tirzah must carry it carefully.',
      items: [item('scroll', 'pardon scroll', 'small', 21, 14)], dest: { x: 18, z: 11, name: "captain's desk" },
      hint: 'The armoury is locked.',
    },
    key: {
      short: 'Seal ring', name: "Find the captain's seal ring", type: 'carry', needs: ['neri'], who: ['neri'],
      refusal: 'It lies deep in the old drain. Neri should fetch it.',
      items: [item('coins', 'seal ring', 'small', 27, 6)], dest: { x: 18, z: 11, name: "captain's desk" },
      hint: 'It washed in by the drain in the north-east wall.',
    },
    grain: {
      short: 'Grain store', name: 'Bring the grain sack into the keep', type: 'carry', needs: ['tobiah'],
      items: [item('grain', 'grain sack', 'heavy', 22, 30)], dest: { x: 13, z: 19, name: 'keep bin' },
    },
    supper: {
      short: 'Warm supper', name: 'Warm bread for the jailed elder', type: 'carry', warm: 24, who: ['lucius'], needs: ['lucius'],
      after: ['petition'],
      refusal: 'Only Lucius can get it to him still warm.',
      items: [item('bread', 'warm bread', 'small', 33, 30)], dest: { x: 27, z: 23, name: "elder's window" },
      hint: 'Once the pardon is found, take supper from the oven to his cell in 24 seconds.',
    },
    lights: {
      short: 'Hope lamp', name: 'Set the lamp of good news on high', verb: 'Light', type: 'work', high: true,
      at: [{ x: 24, z: 1 }], time: 5, noise: 1.5, who: ['dalia'], needs: ['dalia'], after: ['supper'],
      hint: 'Last of all: it tells his friends outside that all is well.',
    },
  },
};

export default {
  id: 'tarsus',
  name: 'Tarsus',
  blurb: "Paul's home city: lanes of hanging tent cloth, lamp-lit caves, terraced vineyards and a ringed fort, all in need of secret helpers.",
  maps: { rows: ROWS, caves: CAVES, terraces: TERRACES, fort: FORT },
  locations: [
    {
      id: 'tarsus-rows', name: "Tentmakers' Rows", map: 'rows', start: true, pos: [50, 80], links: ['tarsus-caves', 'tarsus-terraces'],
      missions: [
        {
          id: 'tarsus-rows-1', name: 'Between the Cloths', difficulty: 60, par: 280, light: 'morning',
          story: 'The tentmakers have a great order to finish and no time to tidy. Their lanes are walls of hanging cloth, which stop a grown-up but not a child.',
          intro: 'Push straight through the cloth to change lanes.',
          kids: ['dalia', 'lucius'], people: ['hanan', 'keturah', 'ittai', 'perez', 'orpah'],
          tasks: ['spools', 'highlamp', 'bread', 'dye', 'lint'],
        },
        {
          id: 'tarsus-rows-2', name: 'The Broken Loom', difficulty: 76, par: 300, light: 'noon',
          story: 'A loom has snapped and the sail order has stopped. Mend it quietly, and the heavy bolts can be on their way. A night weaver is hungry too.',
          intro: 'The tent bolts can only leave once the loom is mended.',
          kids: ['dalia', 'tobiah', 'tirzah', 'lucius'], people: ['hanan', 'keturah', 'ittai', 'orpah', 'zadok', 'dog'],
          tasks: ['loom', 'bolts', 'wool', 'awning', 'water', 'bread'],
        },
        {
          id: 'tarsus-rows-3', name: 'The Sail Order', difficulty: 92, par: 380, light: 'evening',
          story: 'The ship sails at dawn and every weaver is rushing about. All five helpers will have to thread their way between them.',
          intro: 'Busy lanes: cross through the cloth and look down each lane first.',
          kids: ['dalia', 'neri', 'tobiah', 'tirzah', 'lucius'],
          people: ['hanan', 'keturah', 'ittai', 'orpah', 'zadok', 'shifra', 'perez', 'dog'],
          tasks: ['spools', 'highlamp', 'loom', 'bolts', 'thread', 'wool', 'bread', 'awning'],
        },
      ],
    },
    {
      id: 'tarsus-caves', name: 'The Cave Cisterns', map: 'caves', pos: [20, 54], links: ['tarsus-rows', 'tarsus-fort'],
      missions: [
        {
          id: 'tarsus-caves-1', name: 'Water from the Deep', difficulty: 63, par: 375, light: 'evening',
          story: 'Poor families shelter in the caves above the river, and the old water carriers can hardly manage the climb. Bring the jars up from the deep.',
          intro: 'In the dark you are hard to see. Snuff a lamp to make more dark.',
          kids: ['dalia', 'tobiah'], people: ['tryphosa', 'obed', 'rufus', 'crescens', 'mnason'],
          tasks: ['jars', 'shelf', 'amphora', 'blankets', 'rake'],
        },
        {
          id: 'tarsus-caves-2', name: 'Herbs for the Healer', difficulty: 79, par: 330, light: 'evening',
          story: 'Fever has reached the grotto. The healer needs herbs and oil, and someone must get warm bread to the digger far inside.',
          intro: 'The lamplighter relights a snuffed lamp he can see, or one he is called to. Lamp carriers bring their own light.',
          kids: ['tirzah', 'lucius', 'neri'], people: ['sosthenes', 'tryphosa', 'obed', 'rufus', 'crescens', 'phoebe'],
          tasks: ['moss', 'oil', 'winch', 'broth', 'coins', 'blankets'],
        },
        {
          id: 'tarsus-caves-3', name: 'Lamps in the Dark', difficulty: 95, par: 450, light: 'evening',
          story: 'The whole cave is awake and searching with lamps. Everything must still be done, from the deepest pool to the mouth.',
          intro: 'Watch the moving lamps. Where they are not, the dark is your friend.',
          kids: ['dalia', 'neri', 'tobiah', 'tirzah', 'lucius'],
          people: ['sosthenes', 'tryphosa', 'obed', 'rufus', 'crescens', 'phoebe', 'mnason', 'dog'],
          tasks: ['jars', 'shelf', 'winch', 'oil', 'coins', 'broth', 'amphora', 'moss'],
        },
      ],
    },
    {
      id: 'tarsus-terraces', name: 'Vineyard Terraces', map: 'terraces', pos: [80, 52], links: ['tarsus-rows', 'tarsus-fort'],
      missions: [
        {
          id: 'tarsus-terraces-1', name: 'Hens on the Loose', difficulty: 65, par: 325, light: 'morning',
          story: "A widow's hens have scattered up the vineyard terraces. Take them home before the pickers notice, and light the watchman's lamp on the way.",
          intro: 'A child on a plate opens every gate. The stairs are the long way round.',
          kids: ['dalia', 'neri', 'tirzah'], people: ['jason', 'lois', 'junia', 'ruth', 'silvan'],
          tasks: ['hens', 'towerlamp', 'ledger', 'press', 'leaves'],
        },
        {
          id: 'tarsus-terraces-2', name: 'The Lambs Come Down', difficulty: 81, par: 330, light: 'noon',
          story: 'The fold wall fell in the night, and lambs are bleating all over the orchard. The press also waits for its grapes.',
          intro: 'Lambs bleat as you carry them. The oil jar left on a plate holds every gate.',
          kids: ['neri', 'tobiah', 'tirzah', 'lucius'], people: ['jason', 'junia', 'demas', 'ruth', 'timon', 'lois'],
          tasks: ['lambs', 'press', 'grapes', 'jar', 'bread', 'ledger'],
        },
        {
          id: 'tarsus-terraces-3', name: 'Vintage Night', difficulty: 97, par: 450, light: 'evening',
          story: 'It is the last night of the vintage and every terrace is full of people. Help from the village foot to the top of the tower.',
          intro: 'Grown-ups must use the stairs. You have gates, low walls and vines.',
          kids: ['dalia', 'neri', 'tobiah', 'tirzah', 'lucius'],
          people: ['jason', 'junia', 'demas', 'ruth', 'timon', 'silvan', 'lois', 'dog'],
          tasks: ['hens', 'lambs', 'towerlamp', 'ledger', 'press', 'grapes', 'jar', 'bread'],
        },
      ],
    },
    {
      id: 'tarsus-fort', name: "The Governor's Fort", map: 'fort', pos: [50, 18], links: ['tarsus-caves', 'tarsus-terraces'],
      missions: [
        {
          id: 'tarsus-fort-1', name: 'Rings of Stone', difficulty: 68, par: 325, light: 'noon',
          story: "A kind old elder is held in the governor's fort, and the soldiers have chores nobody does. Begin by slipping inside the rings and making yourselves useful.",
          intro: 'Sentries walk in circles. Follow behind one, or hold a plate and cut across.',
          kids: ['dalia', 'neri', 'tobiah'], people: ['priscus', 'aulus', 'gaius', 'varro', 'claudia'],
          tasks: ['beacon', 'key', 'grain', 'cot', 'sweep'],
        },
        {
          id: 'tarsus-fort-2', name: 'The Four Cloaks', difficulty: 84, par: 360, light: 'evening',
          story: 'The night will be cold for the sentries. Gather their cloaks, mend their straps, fill the beacon and find the paper everyone has lost.',
          intro: 'A cloak lies near each corner of the Outer Yard. The armoury is locked.',
          kids: ['dalia', 'neri', 'tobiah', 'tirzah'], people: ['priscus', 'aulus', 'gaius', 'claudia', 'felix', 'marta'],
          tasks: ['cloaks', 'straps', 'petition', 'key', 'grain', 'beacon'],
        },
        {
          id: 'tarsus-fort-3', name: 'Good News at Night', difficulty: 100, par: 480, light: 'evening',
          story: "The elder's pardon is somewhere in the armoury. Find it, set it on the captain's desk, feed him, and hang the lamp that tells his friends. This is the greatest secret of all.",
          intro: 'In order: the pardon, then supper, and the high lamp last.',
          kids: ['dalia', 'neri', 'tobiah', 'tirzah', 'lucius'],
          people: ['priscus', 'aulus', 'gaius', 'claudia', 'felix', 'marta', 'optio', 'dog'],
          tasks: ['petition', 'supper', 'lights', 'beacon', 'key', 'grain', 'straps', 'cloaks'],
        },
      ],
    },
  ],
};
