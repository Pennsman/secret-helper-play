// The screens between missions: title, the road, town maps, briefings and results. Each returns HTML.
import { KIDS } from '../sim/kids.js?v=2af3a41';
import { CAMPAIGN } from '../levels/index.js?v=2af3a41';
import * as rules from '../sim/campaign.js?v=2af3a41';
import { parFor } from '../sim/game.js?v=2af3a41';
import { pic, taskIcon, abilityIcon } from './icons.js?v=2af3a41';
import { settings } from './settings.js?v=2af3a41';

const SPLASHES = ['p-first-secret', 'p-little-neri', 'p-strong-tobiah', 'p-clever-tirzah', 'p-warm-bread'];
const lock = pic('padlock', '🔒');

export const kidDef = (id) => KIDS.find((k) => k.id === id);
// The painted faces (assets/art, made by tools/gen_art.py). The colour ring keeps the colour coding.
export const face = (id) => `./assets/art/portrait-${id}.jpg`;
export const badge = (id) => `<i class="who pic" style="--c:${kidDef(id).color};background-color:${kidDef(id).color};background-image:url(${face(id)})" title="${kidDef(id).name}">${kidDef(id).name[0]}</i>`;
// A painted scene at the top of a screen, hidden if the file is missing.
const scene = (name) => `<img class="scene" src="./assets/art/${name}.jpg" alt="" onerror="this.remove()">`;
export const clockText = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const STAR = '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.800l3.100 6.600 7.200.9-5.300 5 1.400 7.100L12 17.900l-6.400 3.500L7 14.300l-5.300-5 7.200-.9z"/></svg>';
const starText = (n) => `<span class="starline" aria-label="${n} of 3 stars">${[0, 1, 2].map((i) => `<i class="${i < n ? 'got' : ''}">${STAR}</i>`).join('')}</span>`;
const tally = (n, of = 0) => `<span class="tally">${STAR}${n}${of ? `<small>/${of}</small>` : ''}</span>`;
// The painted plan of a place, by mission.
const planOf = (level) => (level.locationId ? `map-${level.locationId}` : `map-p-${CAMPAIGN.prologue.missions.find((m) => m.id === level.id)?.map}`);
// A whole-screen page: a bar with the way back, what is on it, and what to press at the foot.
const page = (name, back, body, { right = '', foot = '' } = {}) => `<header class="bar-top"><button class="round" data-act="${back}" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg></button><h1>${name}</h1>${right || '<i class="gap"></i>'}</header>
  <div class="body">${body}</div>${foot ? `<footer class="foot">${foot}</footer>` : ''}`;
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

// Everything that can be switched on or off. on: music and sound.
const toggle = (act, arg, name, state, note = '') => `<button class="toggle${state ? ' on' : ''}" role="switch" aria-checked="${!!state}" data-act="${act}" data-arg="${arg}"><span>${name}${note ? `<small>${note}</small>` : ''}</span><i></i></button>`;
const switches = (on) => `<div class="toggles">${toggle('audio', 'music', 'Music', on.music)}${toggle('audio', 'sound', 'Sounds', on.sound)}</div>`;

export function options(on, confirmReset) {
  return page('Settings', 'home', `<div class="toggles">
      ${toggle('audio', 'music', 'Music', on.music)}${toggle('audio', 'sound', 'Sounds', on.sound)}
      ${toggle('option', 'buzz', 'Buzz', settings.buzz, 'The phone shakes a little when something happens')}
      ${toggle('option', 'lefty', 'Swap sides', settings.lefty, 'Walk with the right thumb, act with the left')}
      ${toggle('option', 'saver', 'Battery saver', settings.saver, 'Plainer pictures, cooler phone')}</div>
    <h2>Stars</h2><p class="fine">Your stars are kept on this phone only. Nothing is sent anywhere.</p>
    ${button('reset', null, confirmReset ? 'Tap again to erase all stars' : 'Erase all stars', confirmReset ? 'danger' : '')}`);
}

export function title(stars, on) {
  const started = Object.keys(stars).length > 0;
  const cast = KIDS.map((k, i) => `<i class="cast" style="--c:${k.color};--d:${i * 0.25}s;background-image:url(${face(k.id)})" title="${k.name}"><small>${k.name}</small></i>`).join('');
  const gear = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M10.300 2h3.400l.5 2.700 1.900.8 2.300-1.600 2.400 2.400-1.600 2.300.8 1.900 2.700.5v3.400l-2.700.5-.8 1.900 1.600 2.300-2.400 2.400-2.300-1.600-1.900.8-.5 2.700h-3.400l-.5-2.700-1.900-.8-2.300 1.600-2.400-2.400 1.600-2.300-.8-1.900L1.300 14.400V11l2.700-.5.8-1.900-1.600-2.300 2.400-2.400 2.300 1.600 1.900-.8zM12 8.700a3.900 3.900 0 100 7.800 3.900 3.900 0 000-7.800z"/></svg>';
  return `<div class="logo"><p class="kicker">A game of quiet kindness</p>
      <h1><span>Secret</span>Helper</h1></div>
    <div class="deck">
      <p class="verse">“Let not thy left hand know what thy right hand doeth.” <span>Matthew 6:3</span></p>
      <div class="cast-row">${cast}</div>
      ${button('road', null, started ? 'Continue' : 'Begin', 'primary big')}
      <div class="pair">${button('how', null, 'How to play')}${button('settings', null, `${gear} Settings`)}</div>
    </div>`;
}

export function how() {
  const roster = KIDS.map((k) => `<li style="--c:${k.color}"><img class="mug" src="${face(k.id)}" alt=""><b>${k.name}</b> ${k.perk} <u>${k.ability.name}:</u> ${k.ability.help}</li>`).join('');
  return page('How to play', 'home', `<h2>The helpers</h2><ul class="roster">${roster}</ul><h2>Controls and rules</h2>${controls}`);
}

// The opening path, then the towns.
const BEND = [30, 52, 70, 48]; // how far across the page each stop on the path lies, in percent
export function road(stars, owned = true) {
  const { prologue, towns } = CAMPAIGN;
  const last = prologue.missions.length - 1;
  let here = false; // the first thing still to be done has been marked
  const steps = prologue.missions.map((m, i) => {
    const sold = !owned && !rules.inDemo(CAMPAIGN, m.id);
    const open = !sold && rules.prologueOpen(CAMPAIGN, stars, i);
    const next = open && !stars[m.id] && !here;
    here ||= next;
    const x = BEND[i % 4];
    const to = BEND[(i + 1) % 4];
    const line = i === last ? '' : `<svg class="trail${stars[m.id] ? ' walked' : ''}" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M${x} 0C${x} 50 ${to} 50 ${to} 100"/></svg>`;
    const words = `<span class="words"><b>${open || sold ? m.name : 'Locked'}</b>${open ? (stars[m.id] ? starText(stars[m.id]) : m.join ? `<small>${badge(m.join)} joins</small>` : '') : sold ? '<small>Full game</small>' : ''}</span>`;
    const stop = `<span class="stop" style="background-image:url(./assets/art/map-p-${m.map}.jpg)">${open ? '' : lock}<i>${i + 1}</i></span>`;
    return `<li style="--x:${x}%"${next ? ' data-here' : ''}>${line}${button(sold ? 'unlock' : 'brief', sold ? null : m.id, stop + words, `node${x > 50 ? ' flip' : ''}${open ? '' : ' locked'}${sold ? ' sold' : ''}${next ? ' next' : ''}`)}</li>`;
  }).join('');
  const cards = towns.map((town, i) => {
    const art = ` style="background-image:url(./assets/art/town-${town.id}.jpg)"`;
    const card = (act, arg, cls, detail, extra = '') => `<button class="town ${cls}"${art} data-act="${act}"${arg === null ? '' : ` data-arg="${arg}"`}${extra}><span><b>${town.name}</b><small>${detail}</small></span>${cls.includes('locked') ? lock : ''}</button>`;
    if (!owned) return card('unlock', null, 'locked sold', 'Full game');
    const s = rules.townStatus(CAMPAIGN, stars, i);
    const total = rules.townMissions(town).length * rules.MAX_STARS;
    const have = rules.townStars(town, stars);
    if (s.open) {
      const now = !here && have < total;
      here ||= now;
      return card('town', i, now ? 'now' : '', `${tally(have, total)}<i class="meter"><i style="width:${(have / total) * 100}%"></i></i>`, now ? ' data-here' : '');
    }
    const why = !s.previousOpen ? (i ? `Open ${towns[i - 1].name} first` : 'Finish the opening missions') : `Needs ${s.need} stars in all (you have ${s.have})`;
    return card('town', i, 'locked', why);
  }).join('');
  const demo = owned ? '' : `<div class="offer"><p>Free demo: the first ${rules.DEMO_MISSIONS} missions.</p>${button('unlock', null, 'Unlock the full game', 'primary')}</div>`;
  return page('The Road', 'home', `${demo}<h2>Dalia's beginning</h2><ol class="path">${steps}</ol><h2>The towns</h2><div class="towns">${cards}</div>`,
    { right: tally(rules.totalStars(CAMPAIGN, stars)) });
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
    return `<button class="${cls}" style="left:${l.pos[0]}%;top:${l.pos[1]}%" data-act="place" data-arg="${l.id}"><b>${l.name}</b><small>${open(l) ? `${STAR}${have}/${l.missions.length * 3}` : lock}</small></button>`;
  }).join('');
  const missions = chosen.missions.map((m, tier) => {
    const s = rules.missionStatus(t, stars, chosen, tier);
    const label = `<i class="step">${s.open ? ['I', 'II', 'III'][tier] : lock}</i><span><b>${m.name}</b><small>${s.open ? m.kids.map(badge).join('') : s.why}</small></span>${s.open ? starText(stars[m.id] || 0) : ''}`;
    return button('brief', m.id, label, `mission${s.open ? '' : ' locked'}${s.open && !stars[m.id] ? ' next' : ''}`);
  }).join('');
  return page(t.name, 'road', `<p class="blurb">${t.blurb}</p>
    <div class="web" style="background-image:url(./assets/art/town-${t.id}.jpg)"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${roads}</svg>${places}</div>
    <section class="spot"><div class="plan" style="background-image:url(./assets/art/map-${chosen.id}.jpg)"><h2>${chosen.name}</h2></div><div class="stack">${missions}</div></section>`,
  { right: tally(rules.townStars(t, stars), rules.townMissions(t).length * 3) });
}

export function briefing(level, best) {
  const joins = level.join && kidDef(level.join);
  const join = joins ? `<p class="join" style="--c:${joins.color}"><img src="${face(joins.id)}" alt=""><span><b>${joins.name} joins!</b> ${joins.perk}</span></p>` : '';
  const chores = level.tasks.map((id) => { const def = level.map.tasks[id]; return `<li>${taskIcon(def)}<span>${def.name}</span></li>`; }).join('');
  const team = KIDS.filter((k) => level.kids.includes(k.id)).map((k) => `<li style="--c:${k.color}"><img class="mug" src="${face(k.id)}" alt=""><b>${k.name}</b><small>${abilityIcon(k.ability.id)} ${k.ability.name}</small></li>`).join('');
  const splash = SPLASHES.includes(level.id) ? `url(./assets/art/splash-${level.id}.jpg), ` : '';
  return `<div class="hero" style="background-image:${splash}url(./assets/art/${planOf(level)}.jpg)"><button class="round" data-act="leave" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg></button><h1>${level.name}</h1>${starText(best)}</div>
    <div class="body">${level.story ? `<p class="story">${level.story}</p>` : ''}${join}
    <p class="tip">${level.intro}</p>
    <h2>Chores</h2><ul class="chorelist">${chores}<li>${pic('home', '🏠')}<span>Everyone back to the hideout</span></li></ul>
    <h2>Who is coming</h2><ul class="crew">${team}</ul>
    <h2>Three stars</h2><ul class="goals"><li>${STAR}Chores done, everyone out</li><li>${STAR}Never caught</li><li>${STAR}Under ${clockText(parFor(level))}<small>The clock starts when someone leaves the hideout</small></li></ul></div>
    <footer class="foot">${button('start', level.id, 'Start', 'primary big')}</footer>`;
}

// The sales page for the full game. note: a line about how the last try went. price: from the store, if known.
export function unlock(price = '', note = '') {
  const towns = CAMPAIGN.towns.map((t) => `<li><b>${t.name}</b> ${rules.townMissions(t).length} missions</li>`).join('');
  const more = CAMPAIGN.prologue.missions.length - rules.DEMO_MISSIONS;
  return page('The full game', 'road', `
    ${note ? `<p class="tip"><b>${note}</b></p>` : ''}
    <div class="gallery">${CAMPAIGN.towns.slice(0, 6).map((t) => `<i style="background-image:url(./assets/art/town-${t.id}.jpg)"></i>`).join('')}</div>
    <p>You have played the free demo. Unlock the rest with one purchase: no ads, no subscription, and it is yours on every phone you sign in to.</p>
    <ul class="roster plain"><li>${more} more opening missions, with Tobiah, Tirzah and Lucius</li>${towns}</ul>
    <p class="fine center">A grown-up has to confirm before anything is bought. A one-time purchase.</p>`,
  { foot: `${button('ask', null, `Unlock full game${price ? ` · ${price}` : ''}`, 'primary big')}${button('restore', null, 'Restore a purchase', 'quiet')}` });
}

// A question for a grown-up, before any purchase. choices: three numbers, one of them right.
export function parentGate(a, b, choices, wrong = false) {
  return page('Ask a grown-up', 'unlock', `<p class="ask">${wrong ? 'Not quite. Try again: ' : 'To go on, answer this:'}<b>${a} × ${b} = ?</b></p>
    <div class="answers">${choices.map((n) => button('gate', n, String(n), 'primary')).join('')}</div>`);
}

export function thanks(again = false) {
  return page(again ? 'Welcome back!' : 'Thank you!', 'road', `<div class="hero flat" style="background-image:url(./assets/art/splash-together.jpg)"></div><p class="center">The full game is unlocked. Everyone is waiting on the road.</p>`,
    { foot: button('road', null, 'On to the road', 'primary big') });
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
  return `<h1>Paused</h1>${button('resume', null, 'Keep playing', 'primary big')}
    <div class="pair">${button('restart', null, 'Restart')}${button('leave', null, 'Leave')}</div>${switches(on)}
    <div class="tips"><div class="who-now" style="--c:${kid.color}"><img src="${face(kid.id)}" alt=""><span><b>${kid.name}, ${kid.title.toLowerCase()}</b>${kid.ability.name}: ${kid.ability.help}</span></div>
    <ul>${own}</ul><h2>Tips</h2><ul>${all}</ul></div>`;
}

export function caught(e) {
  return `<h1>Caught!</h1><p class="tip">${e.line}</p><p>${e.who} found ${e.kid}. ${e.kid} is back in the hideout, and anything ${e.kid} carried is back where it was.</p>
    ${button('resume', null, 'Keep trying', 'primary big')}
    <div class="pair">${button('restart', null, 'Start over')}${button('leave', null, 'Leave')}</div>`;
}

// news: what this result unlocked. next: id of the mission to offer straight away.
export function result(game, news, next, locked = false) {
  const o = game.over;
  if (!o.won) {
    return `<h1>The secret is out</h1><p>Caught three times. Everyone is thanking you, which is exactly what you were avoiding.</p>
      ${button('restart', null, 'Try again', 'primary big')}<div class="pair">${button('leave', null, 'Leave')}</div>`;
  }
  const { par } = game;
  const goal = (got, text) => `<li class="${got ? '' : 'missed'}">${STAR}${text}</li>`;
  const go = locked ? button('unlock', null, 'Unlock the full game', 'primary big') : next ? button('brief', next, 'Next mission', 'primary big') : button('leave', null, 'Back to the map', 'primary big');
  return `${scene('splash-together')}<h1>All done, and nobody knows!</h1><p class="stars">${[0, 1, 2].map((i) => `<span class="${i < o.stars ? 'got' : 'miss'}" style="--i:${i}">${STAR}</span>`).join('')}</p>
    <ul class="goals">${goal(true, 'Chores done, everyone out')}${goal(game.caughtCount === 0, game.caughtCount ? `Never caught (${game.caughtCount} ${game.caughtCount === 1 ? 'time' : 'times'})` : 'Never caught')}${goal(o.time <= par, `Under ${clockText(par)} (you took ${clockText(o.time)})`)}</ul>
    ${news.length ? `<ul class="news">${news.map((n) => `<li>${n}</li>`).join('')}</ul>` : ''}
    <p class="verse">“Thy Father which seeth in secret shall reward thee.” <span>Matthew 6:4</span></p>
    ${go}<div class="pair">${button('restart', null, 'Play again')}${next || locked ? button('leave', null, 'Map') : ''}</div>`;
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
