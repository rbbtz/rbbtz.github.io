// A photo becomes a list of numbers. Photos of the same thing get lists that point the same way.
export function unit(v) { const n = Math.hypot(...v) || 1; return Float32Array.from(v, (x) => x / n); }
export function alike(a, b) { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; }
/** The closest photo, and how far ahead of the runner-up it is. */
export function closest(v, shelf) {
  const all = shelf.map((p) => ({ ...p, score: alike(v, p.v) })).sort((a, b) => b.score - a.score);
  return { all, first: all[0], gap: all.length > 1 ? all[0].score - all[1].score : all[0]?.score ?? 0 };
}
/** Three answers, because "maybe" is the one a person should look at. Lines come from the 2,000-photo test. */
export function verdict({ first, gap }) {
  if (!first || first.score < 0.45) return 'new';
  if (first.score >= 0.77) return 'same';
  return gap >= 0.08 || first.score >= 0.62 ? 'look' : 'new';
}
/** Share of altered copies caught, and unrelated photos wrongly flagged, for a single cut-off. */
export const caught = (scores, line) => scores.filter((s) => s >= line).length / scores.length;
