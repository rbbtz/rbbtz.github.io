// How long work really takes, learned from promises that already came due.
export const DAY = 86400000;
export const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
export const plus = (iso, n) => new Date(Date.parse(iso) + Math.round(n) * DAY).toISOString().slice(0, 10);
export const GRACE = 30;
/** A promise counts as kept when the work finished no more than 30 days after its date. */
export function kept(r) {
  if (r.done) return r.dur <= r.lead + GRACE;
  return r.dur > r.lead + GRACE ? false : null; // null: still open and not yet overdue, so nobody knows
}
/** Share finished by each point, counting unfinished work as "not yet" instead of dropping it (Kaplan and Meier, 1958). */
export function curve(rows) {
  const s = rows.map((r) => ({ x: r.dur / r.lead, done: r.done })).sort((a, b) => a.x - b.x);
  const out = [];
  let left = s.length, open = 1;
  for (let i = 0; i < s.length;) {
    let j = i, ended = 0;
    while (j < s.length && s[j].x === s[i].x) { ended += s[j].done; j++; }
    if (ended) { open *= 1 - ended / left; out.push({ x: s[i].x, p: 1 - open, left }); }
    left -= j - i;
    i = j;
  }
  return out;
}
export const at = (c, x) => { let p = 0; for (const k of c) { if (k.x > x) break; p = k.p; } return p; };
/** The point by which a share of the work is done, or null once too few projects are left to say. */
export function when(c, p, enough = 15) {
  const k = c.find((q) => q.p >= p);
  return k && k.left >= enough ? k.x : null;
}
/** Projects at the same stage with a plan of similar length. Widens the net until there are enough. */
export function similar(rows, lead, stage) {
  for (const [f, same] of [[1.5, true], [2.2, true], [4, true], [2.2, false], [99, false]]) {
    const hit = rows.filter((r) => r.lead >= lead / f && r.lead <= lead * f && (!same || stage === null || r.stage === stage));
    if (hit.length >= 60 || (f === 99)) return hit;
  }
}
export function judge(rows, start, due, stage) {
  const lead = days(start, due), like = rows.length < 60 ? rows : similar(rows, lead, stage), c = curve(like), enough = rows.length < 60 ? 3 : 15;
  const q = (p) => { const x = when(c, p, enough); return x === null ? null : plus(start, x * lead); };
  return { lead, like: like.length, onTime: at(c, (lead + GRACE) / lead), half: q(0.5), most: q(0.8), curve: c };
}
/** Reads "name, start, planned, finished". A blank finish means it is still open. */
export function readOwn(text, today) {
  const rows = [], bad = [];
  text.split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return;
    const c = line.split(/[,\t]/).map((x) => x.trim()), [name, start, due, end] = c.length === 3 && /^\d{4}-/.test(c[0]) ? ['', ...c] : c;
    if (i === 0 && !/^\d{4}-\d\d-\d\d$/.test(start ?? '')) return;
    const ok = (d) => /^\d{4}-\d\d-\d\d$/.test(d ?? '') && !Number.isNaN(Date.parse(d)), lead = ok(start) && ok(due) ? days(start, due) : 0;
    const dur = ok(start) ? days(start, ok(end) ? end : today) : 0;
    if (lead < 1 || dur < 1 || (end && !ok(end))) { bad.push(i + 1); return; }
    rows.push({ name, lead, dur, done: end ? 1 : 0, stage: null });
  });
  return { rows, bad };
}
