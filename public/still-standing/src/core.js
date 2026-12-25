// Compares each kind of tree with the city average for trees planted in the same years, so a kind planted long ago is not blamed for its age.
const sum = (a) => a.reduce((s, x) => s + x, 0);
export function rates(d) { return d.all[0].map((n, i) => d.all[1][i] / n); }
export function rank(d) {
  const r = rates(d), base = sum(d.all[1]) / sum(d.all[0]);
  return d.species.map(([name, latin, planted, lost]) => {
    const n = sum(planted), l = sum(lost), expected = sum(planted.map((x, i) => x * r[i])), ratio = l / expected, [lo, hi] = range(l, n);
    return { name, latin, planted: n, lost: l, share: l / n, ratio, risk: ratio * base, lo: (lo / (l / n || 1)) * ratio * base, hi: (hi / (l / n || 1)) * ratio * base };
  }).sort((a, b) => a.ratio - b.ratio);
}
/** Wilson's range for a share, 95 times out of 100. */
export function range(k, n, z = 1.96) { const p = k / n, d = 1 + z * z / n, m = p + z * z / (2 * n), w = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return [(m - w) / d, (m + w) / d]; }
/** What the city planted, scaled to the size of the order. */
export function cityMix(list, trees) { const all = sum(list.map((s) => s.planted)); return list.map((s) => ({ s, n: (s.planted / all) * trees })); }
/** The kinds that last best, with no kind taking more than its share. A single pest can take a whole street of one kind. */
export function betterMix(list, trees, most) {
  let left = trees; const out = [];
  for (const s of list) { if (left <= 0) break; const n = Math.min(left, Math.floor(trees * most)); out.push({ s, n }); left -= n; }
  return out;
}
export const lost = (mix) => sum(mix.map(({ s, n }) => n * s.risk));
