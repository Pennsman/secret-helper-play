// The helpers, in the order they join the crew. Pure data (no three.js), so the simulation can run in Node.

export const KIDS = [
  {
    id: 'dalia', name: 'Dalia', title: 'The Climber', color: '#3f69b0',
    radius: 0.27, speed: 3.9, noise: 0.85, carry: 1, canCarry: ['small', 'medium'],
    perk: 'Started it all. Vaults low walls and reaches high places.',
    ability: { id: 'pebble', name: 'Throw pebble', cooldown: 4, help: 'Tap the house to aim. People go to check the clack.' },
  },
  {
    id: 'neri', name: 'Neri', title: 'The Little One', color: '#6a3f73',
    radius: 0.22, speed: 3.4, noise: 0.55, carry: 1, canCarry: ['small'],
    perk: 'Crawls through holes in walls and hides in jars and baskets. Very quiet. Small things only.',
    ability: { id: 'meow', name: 'Meow', cooldown: 6, help: 'Nearby people turn to look, but stay put.' },
  },
  {
    id: 'tobiah', name: 'Tobiah', title: 'The Strong One', color: '#b86a24',
    radius: 0.36, speed: 3.0, noise: 1.35, carry: 3, canCarry: ['small', 'medium', 'heavy'],
    perk: 'Lifts heavy jars and sacks, and carries three things at once. Slow and loud.',
    ability: { id: 'fig', name: 'Toss a fig', cooldown: 8, help: 'Distracts a dog. The soft plop turns heads.' },
  },
  {
    id: 'tirzah', name: 'Tirzah', title: 'The Tinkerer', color: '#5f7a32',
    radius: 0.28, speed: 3.4, noise: 1, carry: 1, canCarry: ['small', 'medium'],
    perk: 'Picks locks and mends broken contraptions.',
    ability: { id: 'rattle', name: 'Clay rattler', cooldown: 12, help: 'Set it down, slip away. It clatters after 3 seconds.' },
  },
  {
    id: 'lucius', name: 'Lucius', title: 'The Swift Roman', color: '#ad342f',
    radius: 0.28, speed: 4.5, noise: 1, carry: 1, canCarry: ['small', 'medium'],
    perk: 'A new believer from Rome. The fastest: only Lucius can deliver warm bread.',
    ability: { id: 'dash', name: 'Dash', cooldown: 8, help: 'A silent burst of great speed.' },
  },
];
