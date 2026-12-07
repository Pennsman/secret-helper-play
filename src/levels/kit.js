// Small helpers shared by the newer level files, so that map data stays readable.
export const stop = (x, z, wait, face) => ({ x, z, wait, face });
export const person = (name, kind, color, speed, fov, range, hearing, line, route, extra) =>
  ({ name, kind, color, speed, fov, range, hearing, line, route, ...extra });
export const f = (type, x, z, block, w, d) => ({ type, x, z, block, ...(w && { w }), ...(d && { d }) });
export const hide = (type, name, x, z, fits, w, d) => ({ type, name, x, z, fits, ...(w && { w }), ...(d && { d }) });
export const item = (kind, name, size, x, z, extra) => ({ kind, name, size, x, z, ...extra });
export const lamp = (x, z, r, fixed) => ({ x, z, r, ...(fixed && { fixed }) });
// A work chore, with the common fields filled in.
export const work = (short, name, verb, x, z, time, noise, extra) => ({ short, name, verb, type: 'work', at: [{ x, z }], time, noise, ...extra });
// A soldier of Rome: sharp eyes, a horn, and a habit of searching every hiding place.
export const soldier = (name, color, route, extra) => person(name, 'man', color, 1.5, 70, 8.5, 0.95, '"In the name of Caesar, halt!"', route, { alarm: true, ...extra });

// A map from drawing operations. The edge is walled (or whatever `edge` says) after the drawing is done.
export function plan(W, H, fill, ops, edge = '#') {
  const g = Array.from({ length: H }, () => Array(W).fill(fill));
  const api = {
    put: (x, z, c) => { if (g[z]?.[x] !== undefined) g[z][x] = c; },
    rect(x0, z0, x1, z1, c) { for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) api.put(x, z, c); },
    box(x0, z0, x1, z1, c) { api.rect(x0, z0, x1, z0, c); api.rect(x0, z1, x1, z1, c); api.rect(x0, z0, x0, z1, c); api.rect(x1, z0, x1, z1, c); },
    at: (x, z) => g[z]?.[x],
  };
  ops(api);
  api.box(0, 0, W - 1, H - 1, edge);
  return g.map((r) => r.join(''));
}

// Common chores, so the newer towns stay short.
export const warmBread = (x, z, dest, warm = 28) => ({
  short: 'Warm bread', name: `Warm bread for ${dest.for}`, type: 'carry', warm, who: ['lucius'], needs: ['lucius'],
  refusal: 'Only Lucius is quick enough to bring it warm.',
  items: [item('bread', 'warm bread', 'small', x, z)], dest: { x: dest.x, z: dest.z, name: dest.name },
});
export const crawler = (short, name, it, dest, why) => ({
  short, name, type: 'carry', who: ['neri'], needs: ['neri'], refusal: why || 'Only Neri fits through the crawl hole.', items: [it], dest,
});
export const heavy = (short, name, it, dest, hint) => ({ short, name, type: 'carry', needs: ['tobiah'], items: [it], dest, ...(hint && { hint }) });
export const high = (short, name, verb, x, z) => work(short, name, verb, x, z, 5, 1.5, { high: true, who: ['dalia'], needs: ['dalia'] });
export const mend = (short, name, x, z) => work(short, name, 'Mend', x, z, 6, 3, { who: ['tirzah'], needs: ['tirzah'] });
export const mission = (id, name, difficulty, par, light, story, intro, kids, people, tasks) => ({ id, name, difficulty, par, light, story, intro, kids, people, tasks });
// A 3x3 hideout whose four sides are screened by leaves. Returns the five start spots.
export function hideout(m, x, z) {
  m.rect(x, z, x + 2, z + 2, 'h');
  m.rect(x - 1, z - 1, x + 3, z - 1, '"'); m.rect(x - 1, z + 3, x + 3, z + 3, '"');
  m.rect(x - 1, z, x - 1, z + 2, '"'); m.rect(x + 3, z, x + 3, z + 2, '"');
  return [[x, z], [x + 2, z], [x + 1, z + 1], [x, z + 2], [x + 2, z + 2]];
}
