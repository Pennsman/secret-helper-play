// One set of pictures for the whole game: assets/icons/<id>.png (made by tools/gen_icons.py, all in one painted style).
// Every function returns a bit of HTML. If a PNG cannot load, the emoji beside it is shown instead, so nothing is ever blank.
const DIR = new URL('../../assets/icons/', import.meta.url).href;

// pic('broom', 'x') -> <img> that falls back to the emoji.
export const pic = (id, emoji = '') =>
  `<img class="ic" src="${DIR}${id}.png" alt="" draggable="false" data-e="${emoji}" onerror="this.outerHTML=this.dataset.e">`;

// What a child carries, by item kind. Anything big (crates, barrels, benches...) that only Tobiah can lift shows the anvil.
const ITEMS = {
  waterjar: ['waterjar', '💧'], scroll: ['scroll', '📜'], cloth: ['cloth', '👕'], bread: ['bread', '🍞'], coins: ['coins', '💰'],
  lamp: ['lamp', '🪔'], oil: ['oil', '🫒'], herbs: ['herbs', '🌱'], wood: ['wood', '🪵'], spindle: ['spindle', '🧵'], rope: ['rope', '🪢'],
  figs: ['figs', '🍇'], grain: ['grain', '🌾'], fish: ['fish', '🐟'], fodder: ['fodder', '🌿'], ashes: ['ashes', '🪣'],
  hen: ['hen', '🐔'], lamb: ['lamb', '🐑'], amphora: ['amphora', '🏺'],
};
const HEAVY = ['crates', 'barrel', 'shelf', 'pillar', 'chest', 'nets', 'boat', 'amphorae', 'table', 'palm', 'cart', 'well', 'oven', 'lampstand', 'desk', 'bed', 'statue', 'stall', 'olive', 'heap', 'bench', 'sacks'];

// Matched against the chore's verb, first hit wins. Each says what you do, so the picture shows the doing.
const VERBS = [
  [/^fill the lamp/i, 'lampfill', '🪔'], [/^light/i, 'flame', '🔥'], [/^fill/i, 'pour', '🏺'], [/^draw/i, 'bucketwell', '💧'], [/^water/i, 'wateringcan', '🚿'],
  [/^(sweep|rake)/i, 'broom', '🧹'], [/^(mend|fix|patch)/i, 'hammer', '🔧'], [/^(knead|roll)/i, 'dough', '🥖'], [/^shake/i, 'shake', '🌳'],
  [/^(lift|unbar)/i, 'bar', '🔓'], [/^stir/i, 'stir', '🥣'], [/^scrub|^polish/i, 'scrub', '🧽'], [/^dust/i, 'duster', '🪶'],
  [/^(set|lay)/i, 'setout', '🍽️'], [/^pick/i, 'pick', '🫒'], [/^turn/i, 'press', '⚙️'], [/^count/i, 'abacus', '🧮'], [/^(tie|coil)/i, 'tie', '🌿'],
  [/^(spread|make|tuck)/i, 'bed', '🛏️'], [/^(hang|tidy)/i, 'hang', '🧺'], [/^(stack|sort)/i, 'stack', '📦'], [/^clear/i, 'shovel', '⛏️'],
];

// The big button and the markers over the world.
const ACTIONS = {
  hide: ['hide', '🙈'], unhide: ['peek', '👀'], lock: ['lockpick', '🗝️'], drop: ['putdown', '⬇️'], down: ['down', '⬇️'], climb: ['ladder', '🪜'],
  snuff: ['snuff', '💨'], lift: ['strong', '💪'], letgo: ['letgo', '✋'],
};

const ABILITIES = { pebble: ['pebble', '🪨'], meow: ['meow', '🐱'], fig: ['figs', '🍇'], rattle: ['rattle', '🥁'], dash: ['dash', '👟'] };

// Corner badge for a chore that is up high (Dalia climbs a ladder).
const withBadge = (html, badge) => (badge ? `<span class="icw">${html}${pic(badge[0], badge[1]).replace('class="ic"', 'class="ic up"')}</span>` : html);

export function itemIcon(kind, warm) {
  if (warm && kind === 'bread') return pic('warmbread', '🍞');
  const [id, emoji] = ITEMS[kind] || (HEAVY.includes(kind) ? ['heavy', '🏋️'] : ['hand', '📦']);
  return pic(id, emoji);
}

export function taskIcon(def) {
  const high = def.high ? ['ladder', '🪜'] : null;
  if (def.type === 'carry') return itemIcon(def.items[0].kind, def.warm);
  const [, id, emoji] = VERBS.find(([pattern]) => pattern.test(def.verb)) || [null, 'hand', '✋'];
  return withBadge(pic(id, emoji), high);
}

export const actionIcon = (kind) => (ACTIONS[kind] ? pic(...ACTIONS[kind]) : '');
export const abilityIcon = (id) => (ABILITIES[id] ? pic(...ABILITIES[id]) : '');
export const handIcon = () => pic('hand', '✋');
