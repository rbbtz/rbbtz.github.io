/** A pile of circles with gravity and a floor. No page code, so it can be tested. */
export interface Disc { k: number; r: number; x: number; y: number; px: number; py: number; vx: number; vy: number; a: number; leaving: boolean; gone: boolean }
export const disc = (i: number): Disc => ({ k: 0.86 + ((i * 37) % 30) / 100, r: 40, x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, a: 0, leaving: false, gone: false });
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Moves the pile on by one tick and returns the fastest speed left in it. */
export function step(discs: Disc[], W: number, H: number, held: Disc | null = null): number {
  for (const d of discs) {
    if (d.gone || d === held) continue;
    d.vy += 0.55;
    d.vx *= 0.995;
    d.px = d.x;
    d.py = d.y;
    d.x += d.vx;
    d.y += d.vy;
  }
  for (let round = 0; round < 7; round++) {
    for (let i = 0; i < discs.length; i++) {
      const p = discs[i];
      if (p.gone || p.leaving) continue;
      for (let j = i + 1; j < discs.length; j++) {
        const q = discs[j];
        if (q.gone || q.leaving) continue;
        const [dx, dy, min] = [q.x - p.x, q.y - p.y, p.r + q.r + 1];
        const dd = dx * dx + dy * dy;
        if (dd >= min * min || dd === 0) continue;
        const l = Math.sqrt(dd), push = (min - l) / l, share = p === held ? 0 : q === held ? 1 : 0.5;
        p.x -= dx * push * share;
        p.y -= dy * push * share;
        q.x += dx * push * (1 - share);
        q.y += dy * push * (1 - share);
      }
    }
    for (const d of discs) {
      if (d.gone) continue;
      d.x = clamp(d.x, d.r + 2, W - d.r - 2);
      if (!d.leaving && d.y > H - d.r - 4) d.y = H - d.r - 4;
    }
  }
  let fast = 0;
  for (const d of discs) {
    if (d.gone || d === held) continue;
    // Speed comes from where each disc really went, with a little lost in every knock.
    const free = d.vy;
    d.vx = clamp((d.x - d.px) * 0.985, -16, 16);
    d.vy = Math.max(d.y - d.py, Math.min(free, 0) - 7);
    if (free > 5 && d.vy < free * 0.5) d.vy = -free * 0.22;
    const speed = Math.abs(d.vx) + Math.abs(d.vy);
    if (speed < 0.35) {
      d.vx *= 0.6;
      d.vy *= 0.6;
    }
    d.a = (d.a + d.vx / d.r) * 0.985;
    fast = Math.max(fast, speed);
    if (d.leaving && d.y > H + d.r * 2) d.gone = true;
  }
  return fast;
}
/** Puts a disc above the page in loose rows, far enough apart that none starts inside another. */
export function drop(d: Disc, i: number, W: number, total: number) {
  const pitch = (d.r / d.k) * 2.5, cols = Math.max(3, Math.floor(W / pitch)), k = (i * 17) % total, row = Math.floor(k / cols);
  Object.assign(d, { gone: false, leaving: false, x: ((k % cols) + 0.5 + (row % 2 ? 0.16 : -0.16)) * (W / cols), y: -d.r * 1.3 - row * pitch - (i % 3) * 6, vx: ((i % 5) - 2) * 0.8, vy: 0, a: ((i % 7) - 3) * 0.5 });
}
