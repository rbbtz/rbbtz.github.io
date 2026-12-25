/** Light or dark text, whichever reads better on a color (WCAG contrast). */
export function lum(hex) { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
export function contrast(a, b) { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); }
export const inkFor = (hex) => (contrast(hex, '#253122') >= contrast(hex, '#ffffff') ? '#253122' : '#ffffff');
export function dice(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** A round of the guessing game: one color, four recipes, one right. */
export function rounds(colors, seed, n = 6) {
  const r = dice(seed), mix = (a) => a.map((x) => [r(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
  return mix(colors).slice(0, n).map((c) => ({ c, options: mix([c, ...mix(colors.filter((x) => x.id !== c.id)).slice(0, 3)]) }));
}
