// Where should the bar sit? Every choice trades missed people for false alarms.
export function count(d, bar) {
  let missed = 0, alarms = 0;
  for (const [s] of d.people) if (s < bar) missed++;
  for (const s of d.none) if (s >= bar) alarms++;
  return { missed, alarms, caught: d.people.length - missed, quiet: d.none.length - alarms };
}
export const BARS = Array.from({ length: 91 }, (_, i) => Math.round((0.05 + i * 0.01) * 100) / 100);
export const cost = (c, miss, alarm) => c.missed * miss + c.alarms * alarm;
/** The cheapest bar for what each mistake costs. */
export function cheapest(d, miss, alarm) {
  let top = null;
  for (const bar of BARS) { const c = count(d, bar), v = cost(c, miss, alarm); if (!top || v < top.v) top = { bar, v, ...c }; }
  return top;
}
/** How often people are missed, by how much of the picture they fill. */
export function bySize(d, bar) {
  return [['Tiny, under 0.5% of the picture', 0, 0.5], ['Small, up to 2%', 0.5, 2], ['Medium, up to 10%', 2, 10], ['Large, over 10%', 10, 101]].map(([name, lo, hi]) => {
    const g = d.people.filter(([, a]) => a >= lo && a < hi);
    return { name, n: g.length, missed: g.filter(([s]) => s < bar).length };
  });
}
/** Turns Google Cloud Vision's answer into the same boxes the page draws. */
export function fromCloud(answer, w, h) {
  const r = answer.responses?.[0] ?? {};
  if (r.error) throw new Error(r.error.message);
  return (r.localizedObjectAnnotations ?? []).filter((o) => o.name === 'Person').map((o) => {
    const v = o.boundingPoly.normalizedVertices, xs = v.map((p) => p.x ?? 0), ys = v.map((p) => p.y ?? 0), x = Math.min(...xs), y = Math.min(...ys);
    return { score: o.score, x: x * w, y: y * h, w: (Math.max(...xs) - x) * w, h: (Math.max(...ys) - y) * h };
  });
}
