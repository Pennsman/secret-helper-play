// One picture per chore, used on the chore list, the badges over the world and the action button.
const ITEMS = {
  waterjar: '💧', spindle: '🧵', ashes: '🪣', wood: '🪵', bread: '🍞', grain: '🌾', fodder: '🌿', oil: '🫒', cloth: '👕',
  fish: '🐟', scroll: '📜', amphora: '🏺', coins: '💰', figs: '🍇', herbs: '🌱', rope: '🪢', lamp: '🪔', lamb: '🐑', hen: '🐔',
};

// Matched against the chore's verb, first hit wins.
const VERBS = [
  [/lamp|lantern|^light|^trim/i, '🏮'], [/^(sweep|rake)/i, '🧹'], [/^(mend|fix|patch)/i, '🔧'], [/^(knead|roll)/i, '🥖'],
  [/^shake/i, '🌳'], [/^(lift|unbar)/i, '🔓'], [/^stir/i, '🥣'], [/^(stitch|sew)/i, '🪡'], [/^(scrub|polish|dust)/i, '🧽'], [/^water/i, '🚿'], [/^coil/i, '🪢'],
  [/^sift/i, '🌾'], [/^(set|lay)/i, '🍽️'], [/^draw/i, '💧'], [/^pick/i, '🫒'], [/^turn/i, '⚙️'], [/^count/i, '🧮'], [/^tie/i, '🌿'], [/^(spread|make)/i, '🛏️'], [/^(hang|tidy)/i, '🧺'], [/^(stack|sort|clear)/i, '📦'], [/^fill/i, '🏺'],
];

export const itemIcon = (kind) => ITEMS[kind] || '📦';

export function taskIcon(def) {
  if (def.type === 'carry') return itemIcon(def.items[0].kind);
  return (VERBS.find(([pattern]) => pattern.test(def.verb)) || [null, '✋'])[1];
}
