// The screens between missions: title, the road, town maps, briefings and results. Each returns HTML.
import { KIDS } from '../sim/kids.js?v=d990b70';
import { CAMPAIGN } from '../levels/index.js?v=d990b70';
import * as rules from '../sim/campaign.js?v=d990b70';
import { parFor } from '../sim/game.js?v=d990b70';
import { pic } from './icons.js?v=d990b70';

const lock = pic('padlock', '🔒');

export const kidDef = (id) => KIDS.find((k) => k.id === id);
// The painted faces (assets/art, made by tools/gen_art.py). The colour ring keeps the colour coding.
export const face = (id) => `./assets/art/portrait-${id}.jpg`;
export const badge = (id) => `<i class="who pic" style="--c:${kidDef(id).color};background-color:${kidDef(id).color};background-image:url(${face(id)})" title="${kidDef(id).name}">${kidDef(id).name[0]}</i>`;
// A painted scene at the top of a screen, hidden if the file is missing.
const scene = (name) => `<img class="scene" src="./assets/art/${name}.jpg" alt="" onerror="this.remove()">`;
export const clockText = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const starText = (n) => `<span class="starline">${'★'.repeat(n)}${'☆'.repeat(3 - n)}</span>`;
const button = (act, arg, label, cls = '') => `<button class="${cls}" data-act="${act}"${arg === null ? '' : ` data-arg="${arg}"`}>${label}</button>`;

export const controls = `<dl class="keys">
    <dt>Pad</dt><dd>Walk</dd>
    <dt>Big button</dt><dd>It says <b>tap</b> or <b>hold</b>. To sweep, hold it and walk the dust to the pile</dd>
    <dt><i class="key hold">${pic('hammer', '🔧')}</i></dt><dd>Hold here</dd>
    <dt><i class="key tap">${pic('bread', '🍞')}</i></dt><dd>Tap to pick this up</dd>
    <dt><i class="key drop">${pic('bread', '🍞')}</i></dt><dd>Take it here</dd>
    <dt>Chores</dt><dd>Tap one in the list to be shown where it is. ${pic('hourglass', '⏳')} means another chore comes first</dd>
    <dt>Leaves</dt><dd>Children can push through bushes and hangings, and are hidden inside them</dd>
    <dt>Dark</dt><dd>People see far only into lamplight. Snuff lamps, but some folk light them again</dd>
    <dt>Gates</dt><dd>Open while a child or a heavy load rests on a floor plate</dd>
    <dt>Holes</dt><dd>${pic('crawl', '🕳️')} Only Neri fits through a mouse hole in a wall</dd>
    <dt>Loose floor</dt><dd>Creaks even when sneaking, except under Neri</dd>
    <dt>Sneak</dt><dd>On/off: silent, harder to see, hidden behind low things</dd>
    <dt>Trick</dt><dd>The kid's special trick (Dalia can also tap the house to aim)</dd>
    <dt>Names</dt><dd>Switch kid</dd>
    <dt>Noise ${pic('ear', '👂')}</dt><dd>If a sound ring touches someone, or their listening circle, they come to look. Sneaking is silent, except inside a dog's orange circle. A dog that hears you barks for help</dd><dt>Zoom</dt><dd>Pinch with two fingers (or use the mouse wheel)</dd>
  </dl>
  <p class="fine center">Finish every chore, then bring everyone back to the hideout. The clock starts when someone leaves it.<br>Yellow cones show what people see. In the faint part, only a standing child is visible.
  Kids you are not controlling wait where you leave them. Keyboard: WASD or arrows, E or Space, C, Q, numbers, Esc.</p>`;

// Music and effects, each switched on its own.
const switches = (on) => `${button('audio', 'music', `Music: ${on.music ? 'on' : 'off'}`)}${button('audio', 'sound', `Sounds: ${on.sound ? 'on' : 'off'}`)}`;

export function title(stars, on) {
  const started = Object.keys(stars).length > 0;
  const cast = KIDS.map((k, i) => `<i class="cast" style="--c:${k.color};--d:${i * 0.25}s;background-image:url(${face(k.id)})" title="${k.name}"><small>${k.name}</small></i>`).join('');
  return `<div class="sun"></div>
    <p class="kicker">A game of quiet kindness</p>
    <h1><span>Secret</span> Helper</h1>
    <div class="cast-row">${cast}</div>
    <p class="verse">“Let not thy left hand know what thy right hand doeth.” <span>Matthew 6:3</span></p>
    <p class="tale">Long ago, a girl named Dalia decides to do good where nobody can thank her for it. She will need friends.</p>
    <div class="stack">${button('road', null, started ? 'Continue' : 'Begin', 'primary big')}${button('how', null, 'How to play')}</div>
    <div class="row center">${switches(on)}</div>`;
}

export function how() {
  const roster = KIDS.map((k) => `<li style="--c:${k.color}"><img class="mug" src="${face(k.id)}" alt=""><b>${k.name}</b> ${k.perk} <u>${k.ability.name}:</u> ${k.ability.help}</li>`).join('');
  return `<h1>How to play</h1>${controls}<h2>The helpers</h2><ul class="roster">${roster}</ul>
    <div class="row center">${button('home', null, 'Back')}</div>`;
}

// The opening path, then the towns.
export function road(stars, confirmReset, owned = true) {
  const { prologue, towns } = CAMPAIGN;
  const steps = prologue.missions.map((m, i) => {
    const open = rules.prologueOpen(CAMPAIGN, stars, i);
    // Past the demo, a mission shows a lock that leads to the unlock screen.
    if (!owned && !rules.inDemo(CAMPAIGN, m.id)) {
      return `<li>${button('unlock', null, `<i class="step">${i + 1}</i><span><b>${lock} ${m.name}</b><small>Full game</small></span>${starText(0)}`, 'mission locked-full')}</li>`;
    }
    const joins = m.join ? ` ${badge(m.join)} joins` : '';
    return `<li>${button('brief', m.id, `<i class="step">${i + 1}</i><span><b>${open ? m.name : 'Locked'}</b><small>${open ? joins : ''}</small></span>${starText(stars[m.id] || 0)}`,
      `mission${open ? '' : ' locked'}${open && !stars[m.id] ? ' next' : ''}`)}</li>`;
  }).join('');
  const cards = towns.map((town, i) => {
    if (!owned) return button('unlock', null, `<b>${lock} ${town.name}</b><small>Full game</small>`, 'town locked-full');
    const s = rules.townStatus(CAMPAIGN, stars, i);
    const total = rules.townMissions(town).length * rules.MAX_STARS;
    const detail = s.open ? `★ ${rules.townStars(town, stars)} / ${total}`
      : !s.previousOpen ? (i ? `Open ${towns[i - 1].name} first` : 'Finish the opening missions') + ` · needs ${s.need} ★`
        : `Needs ${s.need} ★ in all (you have ${s.have})`;
    return button('town', i, `<b>${s.open ? '' : lock + ' '}${town.name}</b><small>${detail}</small>`, `town${s.open ? '' : ' locked'}`);
  }).join('');
  const demo = owned ? '' : `<p class="blurb">Free demo: the first ${rules.DEMO_MISSIONS} missions. ${button('unlock', null, 'Unlock the full game', 'primary')}</p>`;
  return `<h1>The Road</h1><p class="tally">★ ${rules.totalStars(CAMPAIGN, stars)}</p>${demo}
    <h2>Dalia's beginning</h2><ol class="path">${steps}</ol>
    <h2>The towns</h2><div class="stack">${cards}</div>
    <div class="row center">${button('home', null, 'Title')}${button('reset', null, confirmReset ? 'Tap again to erase all stars' : 'Start over')}</div>`;
}

export function town(stars, townIndex, placeId) {
  const t = CAMPAIGN.towns[townIndex];
  const open = (l) => rules.locationOpen(t, stars, l);
  const chosen = t.locations.find((l) => l.id === placeId) || t.locations.find((l) => open(l) && !stars[l.missions[0].id]) || t.locations.find(open);
  const byId = Object.fromEntries(t.locations.map((l) => [l.id, l]));
  const roads = t.locations.flatMap((l) => (l.links || []).map((id) => {
    const o = byId[id];
    const walked = stars[l.missions[0].id] || stars[o.missions[0].id];
    return `<line x1="${l.pos[0]}" y1="${l.pos[1]}" x2="${o.pos[0]}" y2="${o.pos[1]}" class="${walked ? 'walked' : ''}"/>`;
  })).join('');
  const places = t.locations.map((l) => {
    const have = l.missions.reduce((sum, m) => sum + (stars[m.id] || 0), 0);
    const cls = `place${open(l) ? '' : ' locked'}${l === chosen ? ' chosen' : ''}`;
    return `<button class="${cls}" style="left:${l.pos[0]}%;top:${l.pos[1]}%" data-act="place" data-arg="${l.id}"><b>${open(l) ? l.name : lock + ' ' + l.name}</b><small>★ ${have}/${l.missions.length * 3}</small></button>`;
  }).join('');
  const missions = chosen.missions.map((m, tier) => {
    const s = rules.missionStatus(t, stars, chosen, tier);
    const label = `<i class="step">${['I', 'II', 'III'][tier]}</i><span><b>${m.name}</b><small>${s.open ? m.kids.map(badge).join('') : s.why}</small></span>${starText(stars[m.id] || 0)}`;
    return button('brief', m.id, label, `mission${s.open ? '' : ' locked'}`);
  }).join('');
  return `<h1>${t.name}</h1><p class="blurb">${t.blurb}</p><p class="tally">★ ${rules.townStars(t, stars)} / ${rules.townMissions(t).length * 3}</p>
    <div class="web" style="background-image:url(./assets/art/town-${t.id}.jpg)"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${roads}</svg>${places}</div>
    <h2>${chosen.name}</h2><div class="stack">${missions}</div>
    <div class="row center">${button('road', null, 'Back to the road')}</div>`;
}

export function briefing(level, best) {
  const join = level.join ? `<p class="join" style="--c:${kidDef(level.join).color}"><b>${kidDef(level.join).name} joins the crew.</b> ${kidDef(level.join).perk}</p>` : '';
  const chores = level.tasks.map((id) => `<li>${level.map.tasks[id].name}</li>`).join('');
  const team = KIDS.filter((k) => level.kids.includes(k.id)).map((k) => `<li style="--c:${k.color}"><b>${k.name}</b> <u>${k.ability.name}:</u> ${k.ability.help}</li>`).join('');
  return `${scene(`splash-${level.id}`)}<h1>${level.name}</h1>${starText(best)}
    ${level.story ? `<p>${level.story}</p>` : ''}${join}
    <p class="verse">${level.intro}</p>
    <h2>Chores</h2><ul class="chorelist">${chores}<li><b>Then get everyone back out to the hideout</b></li></ul>
    <h2>Who is coming</h2><ul class="roster">${team}</ul>
    <p class="fine center">★ chores done and everyone out · ★ never caught · ★ under ${clockText(parFor(level))}<br>The clock starts when someone leaves the hideout.</p>
    <div class="row center">${button('leave', null, 'Back')}${button('start', level.id, 'Start', 'primary')}</div>`;
}

// The sales page for the full game. note: a line about how the last try went. price: from the store, if known.
export function unlock(price = '', note = '') {
  const towns = CAMPAIGN.towns.map((t) => `<li><b>${t.name}</b> ${rules.townMissions(t).length} missions</li>`).join('');
  const more = CAMPAIGN.prologue.missions.length - rules.DEMO_MISSIONS;
  return `<h1>The full game</h1>
    ${note ? `<p class="verse"><b>${note}</b></p>` : ''}
    <p>You have played the free demo. Unlock the rest with one purchase: no ads, no subscription, and it is yours on every phone you sign in to.</p>
    <ul class="roster" style="--c:#8a6335"><li>${more} more opening missions, with Tobiah, Tirzah and Lucius</li>${towns}</ul>
    <div class="stack">${button('ask', null, `Unlock full game${price ? ` · ${price}` : ''}`, 'primary')}${button('restore', null, 'Restore a purchase')}${button('road', null, 'Back to the road')}</div>
    <p class="fine center">A grown-up has to confirm before anything is bought. A one-time purchase.</p>`;
}

// A question for a grown-up, before any purchase. choices: three numbers, one of them right.
export function parentGate(a, b, choices, wrong = false) {
  return `<h1>Ask a grown-up</h1><p>${wrong ? 'Not quite. Try again: ' : 'To go on, answer this: '}<b>${a} × ${b}</b> = ?</p>
    <div class="row center">${choices.map((n) => button('gate', n, String(n), 'primary')).join('')}</div>
    <div class="row center">${button('unlock', null, 'Back')}</div>`;
}

export function thanks(again = false) {
  return `<h1>${again ? 'Welcome back!' : 'Thank you!'}</h1><p>The full game is unlocked. Everyone is waiting on the road.</p>
    <div class="row center">${button('road', null, 'On to the road', 'primary')}</div>`;
}

// What is worth remembering about each helper, beyond what is on their card.
const TIPS = {
  dalia: ['Tap the house to throw a pebble there. People go to check the clack, which pulls them away from a chore.',
    'She vaults low walls. At a high spot, tap to climb up, then hold the big button.', 'Carries one small or medium thing.'],
  neri: ['Meow makes nearby people turn to look, but they stay put.',
    'Crawls through holes in walls, and fits in jars and baskets: tap to hide there. Hiding in view of someone who is already wary will not fool them.',
    'The quietest: loose floor does not creak under her. Small things only.'],
  tobiah: ['Toss a fig to distract a dog: the soft plop turns heads.',
    'Holds the heavy gate up: stand at it and tap, then switch to a friend and go through.',
    'Carries three things, or one heavy one. He is loud, so sneak near people.'],
  tirzah: ['Hold the big button at a lock to pick it. Locked doors show a padlock when she is chosen.',
    'Set the rattler down near a guarded chore, then slip away: whoever is watching goes to the clatter.', 'Mends contraptions and broken things.'],
  lucius: ['Dash is a silent burst of speed that cannot be heard. Use it to cross a watched gap.',
    'Only he can run the warm things, so his chores have a clock: it keeps running if you put it down.', 'Carries one small or medium thing.'],
};
const GENERAL = ['Sneak to be silent. Standing in shadow, behind low things or in leaves hides a sneaking child.',
  'Yellow cones show what people see. In the faint stripes only a standing child is seen.',
  'Tap a chore in the list to be shown where it is. Pinch to zoom.'];

// kid: the helper being controlled, so their own tricks come first.
export function pause(on, kid = KIDS[0]) {
  const own = (TIPS[kid.id] || []).map((t) => `<li>${t}</li>`).join('');
  const all = GENERAL.map((t) => `<li>${t}</li>`).join('');
  return `<h1>Paused</h1><div class="row center">${switches(on)}</div>
    <div class="tips"><h2 style="color:${kid.color}">${kid.name}, ${kid.title.toLowerCase()}</h2>
    <p class="fine"><u>${kid.ability.name}:</u> ${kid.ability.help}</p><ul class="fine">${own}</ul>
    <h2>Tips</h2><ul class="fine">${all}</ul></div>
    <div class="row center">${button('resume', null, 'Keep playing', 'primary')}${button('restart', null, 'Restart')}${button('leave', null, 'Leave mission')}</div>`;
}

export function caught(e) {
  return `<h1>Caught!</h1><p class="verse">${e.line}</p><p>${e.who} found ${e.kid}. ${e.kid} is back in the hideout, and anything ${e.kid} carried is back where it was.</p>
    <div class="stack">${button('resume', null, 'Keep trying', 'primary')}${button('restart', null, 'Come back tomorrow')}${button('leave', null, 'Back to the map')}</div>
    <p class="fine center">Keep trying carries on from here. Come back tomorrow starts the mission over.</p>`;
}

// news: what this result unlocked. next: id of the mission to offer straight away.
export function result(game, news, next, locked = false) {
  const o = game.over;
  if (!o.won) {
    return `<h1>The secret is out</h1><p>Caught three times. Everyone is thanking you, which is exactly what you were avoiding.</p>
      <div class="row center">${button('restart', null, 'Try again', 'primary')}${button('leave', null, 'Back')}</div>`;
  }
  const { par } = game;
  return `${scene('splash-together')}<h1>All done, and nobody knows!</h1><p class="stars">${[0, 1, 2].map((i) => `<span class="${i < o.stars ? 'got' : 'miss'}" style="--i:${i}">${i < o.stars ? '★' : '☆'}</span>`).join('')}</p>
    <p>★ Chores done, everyone out<br>${game.caughtCount === 0 ? '★' : '☆'} Never caught (${game.caughtCount} ${game.caughtCount === 1 ? 'time' : 'times'})<br>${o.time <= par ? '★' : '☆'} Under ${clockText(par)} (you took ${clockText(o.time)})</p>
    ${news.length ? `<ul class="news">${news.map((n) => `<li>${n}</li>`).join('')}</ul>` : ''}
    <p class="verse">“Thy Father which seeth in secret shall reward thee.” <span>Matthew 6:4</span></p>
    <div class="row center">${button('restart', null, 'Play again')}${button('leave', null, 'Map')}${locked ? button('unlock', null, 'Unlock the full game', 'primary') : next ? button('brief', next, 'Next mission', 'primary') : ''}</div>`;
}

// What opened up between two sets of stars.
export function unlocked(before, after) {
  const news = [];
  CAMPAIGN.towns.forEach((t, i) => {
    const was = rules.townStatus(CAMPAIGN, before, i).open;
    const is = rules.townStatus(CAMPAIGN, after, i).open;
    if (is && !was) { news.push(`New town: ${t.name}`); return; }
    if (!is) return;
    for (const l of t.locations) {
      if (rules.locationOpen(t, after, l) && !rules.locationOpen(t, before, l)) news.push(`New place: ${l.name}`);
    }
    for (const tier of [1, 2]) {
      const newly = t.locations.filter((l) => rules.missionStatus(t, after, l, tier).open && !rules.missionStatus(t, before, l, tier).open);
      if (newly.length) news.push(`Harder mission at ${newly.map((l) => l.name).join(', ')}`);
    }
  });
  return news;
}
