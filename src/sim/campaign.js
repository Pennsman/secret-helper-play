// Which missions are open, given the stars earned. Pure logic.
//
// campaign: { prologue: { maps, missions }, towns: [{ id, name, blurb, maps, locations }] }
// stars:    { missionId: 0..3 }

export const TOWN_SHARE = 0.75; // of all the stars on offer before a town, to unlock it
export const MAX_STARS = 3;
export const DEMO_MISSIONS = 5; // the free demo: this many of the opening missions, in order

// Is this mission part of the free demo? Everything else needs the full game.
export function inDemo(campaign, id) {
  const i = campaign.prologue.missions.findIndex((m) => m.id === id);
  return i >= 0 && i < DEMO_MISSIONS;
}

const earned = (stars, missions) => missions.reduce((sum, m) => sum + (stars[m.id] || 0), 0);
export const townMissions = (town) => town.locations.flatMap((l) => l.missions);

export function allMissions(campaign) {
  return [...campaign.prologue.missions, ...campaign.towns.flatMap(townMissions)];
}

// A mission ready to play: the mission itself plus its map object.
export function resolve(campaign, id) {
  const first = campaign.prologue.missions.find((m) => m.id === id);
  if (first) return { ...first, map: campaign.prologue.maps[first.map] };
  for (const town of campaign.towns) {
    for (const location of town.locations) {
      const tier = location.missions.findIndex((m) => m.id === id);
      if (tier >= 0) return { ...location.missions[tier], map: town.maps[location.map], townId: town.id, locationId: location.id, tier };
    }
  }
  return null;
}

export const prologueStars = (campaign, stars) => earned(stars, campaign.prologue.missions);
export const totalStars = (campaign, stars) => earned(stars, allMissions(campaign));
export const townStars = (town, stars) => earned(stars, townMissions(town));
export const prologueDone = (campaign, stars) => campaign.prologue.missions.every((m) => stars[m.id] > 0);

// The opening missions are played in order.
export function prologueOpen(campaign, stars, index) {
  return cheat.on || index === 0 || stars[campaign.prologue.missions[index - 1].id] > 0;
}

export function townStatus(campaign, stars, index) {
  if (cheat.on) return { open: true, previousOpen: true, need: 0, have: 0 };
  const before = [...campaign.prologue.missions, ...campaign.towns.slice(0, index).flatMap(townMissions)];
  const need = Math.ceil(before.length * MAX_STARS * TOWN_SHARE);
  const have = totalStars(campaign, stars);
  const previousOpen = index === 0 ? prologueDone(campaign, stars) : townStatus(campaign, stars, index - 1).open;
  return { open: previousOpen && have >= need, need, have, previousOpen };
}

// A place opens when it is a starting place, or a linked place has had its first mission done.
// The owner's cheat: set on by main.js when the secret unlock link is used. Everything opens, nothing is saved.
export const cheat = { on: false };

export function locationOpen(town, stars, location) {
  if (cheat.on || location.start) return true;
  return town.locations.some((other) => {
    const linked = other.links?.includes(location.id) || location.links?.includes(other.id);
    return linked && stars[other.missions[0].id] > 0;
  });
}

// Stars needed in a town before its harder missions (second and third) open.
export function tierNeed(town, tier) {
  const n = town.locations.length;
  return [0, Math.ceil(n * 1.5), Math.ceil(n * 4)][tier];
}

export function missionStatus(town, stars, location, tier) {
  if (cheat.on) return { open: true };
  if (!locationOpen(town, stars, location)) return { open: false, why: 'Finish a neighbouring place first' };
  if (tier === 0) return { open: true };
  if (!(stars[location.missions[tier - 1].id] > 0)) return { open: false, why: 'Finish the mission before this one' };
  const need = tierNeed(town, tier);
  const have = townStars(town, stars);
  return have >= need ? { open: true } : { open: false, why: `Needs ${need} stars in ${town.name} (you have ${have})` };
}
