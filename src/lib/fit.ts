/** Choosing a width for variable type, so a line fills the space it is given. */
export const STEPS = [25, 50, 75, 100, 125, 151];
export const LEAD = 0.94;

/** The width axis value at which a line measured at each step would be `want` wide. */
export function stretch(measured: number[], want: number): number {
  if (want <= measured[0]) return STEPS[0];
  for (let i = 1; i < measured.length; i++)
    if (want <= measured[i]) return STEPS[i - 1] + ((want - measured[i - 1]) / (measured[i] - measured[i - 1])) * (STEPS[i] - STEPS[i - 1]);
  return STEPS[STEPS.length - 1];
}
/** Every way to break words into n lines. */
export function splits(words: string[], n: number): string[][] {
  if (n === 1) return [[words.join(' ')]];
  const out: string[][] = [];
  for (let i = 1; i <= words.length - n + 1; i++) for (const rest of splits(words.slice(i), n - 1)) out.push([words.slice(0, i).join(' '), ...rest]);
  return out;
}
export interface Fit { size: number; lines: string[]; widths: number[] }
/** The line breaks and size that leave the least empty space in a W by H box. */
export function fit(text: string, W: number, H: number, measure: (line: string) => number[]): Fit {
  const words = text.split(' ');
  let best: (Fit & { score: number }) | null = null;
  for (let n = 1; n <= Math.min(5, words.length); n++)
    for (const lines of splits(words, n)) {
      const m = lines.map((line) => measure(line));
      const size = Math.min(H / (n * LEAD), ...m.map((x) => W / x[0]));
      const filled = m.map((x) => Math.min(W, x[5] * size));
      const score = filled.reduce((sum, w) => sum + w * size - (W - w) * size * 0.6, 0);
      if (!best || score > best.score) best = { score, size, lines, widths: m.map((x) => stretch(x, W / size)) };
    }
  if (!best) throw new Error('Nothing to fit');
  return best;
}
