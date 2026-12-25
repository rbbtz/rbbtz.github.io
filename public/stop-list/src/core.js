// Picks the work a team can finish, then says what a new project would push out.
export const SKILLS = ['eng', 'design', 'data'];
export const room = (p, team, used) => SKILLS.every((k) => used[k] + p[k] <= team[k]);
/** The best set that fits, found by checking every combination that could still win. Exact for the sizes this page allows. */
export function best(items, team, value = (p) => p.value) {
  const must = items.filter((p) => p.must), free = items.filter((p) => !p.must).map((p) => ({ p, v: value(p) })).filter((x) => x.v > 0).sort((a, b) => b.v / size(b.p) - a.v / size(a.p));
  const used = Object.fromEntries(SKILLS.map((k) => [k, must.reduce((s, p) => s + p[k], 0)]));
  if (SKILLS.some((k) => used[k] > team[k])) return { fits: false, ids: new Set(must.map((p) => p.id)), value: must.reduce((s, p) => s + value(p), 0), used };
  const rest = new Array(free.length + 1).fill(0);
  for (let i = free.length - 1; i >= 0; i--) rest[i] = rest[i + 1] + free[i].v;
  const total = SKILLS.reduce((s, k) => s + team[k], 0);
  let top = -1, pick = [];
  const now = [];
  (function walk(i, v, u) {
    if (v > top) { top = v; pick = [...now]; }
    if (i === free.length || v + rest[i] <= top) return;
    // The most the space left could be worth if work could be cut into slices.
    let space = total - SKILLS.reduce((s, k) => s + u[k], 0), cap = v;
    for (let j = i; j < free.length && space > 0; j++) { const s = size(free[j].p), f = s ? Math.min(1, space / s) : 1; cap += f * free[j].v; space -= f * s; }
    if (cap <= top) return;
    const { p, v: worth } = free[i];
    if (room(p, team, u)) { now.push(p); walk(i + 1, v + worth, add(u, p)); now.pop(); }
    walk(i + 1, v, u);
  })(0, 0, used);
  const all = [...must, ...pick];
  return { fits: true, ids: new Set(all.map((p) => p.id)), value: all.reduce((s, p) => s + value(p), 0), used: all.reduce(add, { eng: 0, design: 0, data: 0 }) };
}
export const size = (p) => SKILLS.reduce((s, k) => s + p[k], 0);
const add = (u, p) => ({ eng: u.eng + p.eng, design: u.design + p.design, data: u.data + p.data });
export function dice(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Replays the choice with each value landing somewhere in its range, and counts how often each project still makes the cut. */
export function steady(items, team, runs = 400, seed = 11) {
  const r = dice(seed), hits = new Map(items.map((p) => [p.id, 0]));
  for (let i = 0; i < runs; i++) {
    const v = new Map(items.map((p) => [p.id, p.value * (1 + (r() + r() - 1) * p.doubt)]));
    for (const id of best(items, team, (p) => v.get(p.id)).ids) hits.set(id, hits.get(id) + 1);
  }
  return new Map([...hits].map(([k, n]) => [k, n / runs]));
}
export function change(items, team, bet) {
  const now = best(items, team), next = best([...items, { ...bet, must: true }], team);
  return { now, next, stop: items.filter((p) => now.ids.has(p.id) && !next.ids.has(p.id)), start: items.filter((p) => !now.ids.has(p.id) && next.ids.has(p.id)), gain: next.value - now.value };
}
