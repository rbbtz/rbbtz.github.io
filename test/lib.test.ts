import { describe, expect, it } from 'vitest';
import featured from '../src/content/featured.json';
import raw from '../src/content/projects.json';
import { contrast, use } from '../src/lib/contrast';
import { fit, splits, stretch } from '../src/lib/fit';
import { disc, drop, step } from '../src/lib/pile';
import { projectSchema } from '../src/lib/project';
import { rank } from '../src/lib/search';

describe('content', () => {
  const projects = raw.map((p) => projectSchema.parse(p));
  it('holds thirty-four different projects', () => expect(new Set(projects.map((p) => p.id)).size).toBe(34));
  it('features only projects that exist', () => { for (const f of featured) expect(projects.some((p) => p.id === f.id)).toBe(true); });
  it('uses no long dashes', () => expect(JSON.stringify([raw, featured])).not.toMatch(/[\u2013\u2014]/));
});

describe('contrast', () => {
  it('matches the WCAG extremes', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 1);
    expect(contrast('#437742', '#437742')).toBe(1);
  });
  it('gives the same answer in either order', () => expect(contrast('#f48067', '#253122')).toBe(contrast('#253122', '#f48067')));
  it('says what a pair is good for', () => expect([4.5, 4.49, 3, 2.99].map(use)).toEqual(['text', 'large', 'large', 'shape']));
});

describe('stretching type', () => {
  const measure = (line: string) => [1, 2, 3, 4, 5, 6].map((k) => (line.length * k) / 10);
  it('finds the width between two measured steps', () => expect(stretch([1, 2, 3, 4, 5, 6], 2.5)).toBe(62.5));
  it('stays inside the range of the typeface', () => expect([stretch([1, 2, 3, 4, 5, 6], 0), stretch([1, 2, 3, 4, 5, 6], 99)]).toEqual([25, 151]));
  it('tries every way to break the words', () => expect(splits(['a', 'b', 'c', 'd'], 2)).toHaveLength(3));
  it('never makes a line wider than the page', () => {
    const f = fit('Can a stranger send email as you', 900, 400, measure);
    for (const line of f.lines) expect(measure(line)[0] * f.size).toBeLessThanOrEqual(900.001);
  });
  it('measures each line by its words alone', () => {
    const calls: unknown[][] = [];
    fit('one two', 100, 100, (...a: unknown[]) => { calls.push(a); return measure(String(a[0])); });
    for (const c of calls) expect(c).toHaveLength(1);
  });
});

describe('the pile', () => {
  const settle = (W: number, H: number) => {
    const discs = Array.from({ length: 30 }, (_, i) => disc(i));
    for (const d of discs) d.r = 40 * d.k;
    discs.forEach((d, i) => { drop(d, i, W, 30); });
    let fast = 9;
    for (let i = 0; i < 1500; i++) fast = step(discs, W, H);
    return { discs, fast };
  };
  it.each([[1400, 900], [390, 844]])('comes to rest inside a %i by %i page', (W, H) => {
    const { discs, fast } = settle(W, H);
    expect(fast).toBeLessThan(1);
    for (const d of discs) {
      expect(d.x).toBeGreaterThan(0);
      expect(d.x).toBeLessThan(W);
      expect(d.y).toBeLessThan(H);
    }
  });
  it('lets a leaving disc fall through the floor', () => {
    const d = Object.assign(disc(0), { x: 100, y: 100, leaving: true });
    for (let i = 0; i < 300; i++) step([d], 500, 400);
    expect(d.gone).toBe(true);
  });
});

describe('search', () => {
  it('needs every word', () => expect(rank('Model Bill', 'model zebra', ['cost'])).toBe(0));
  it('puts names above descriptions', () => expect(rank('Recall Match', 'recall')).toBeGreaterThan(rank('Second Look', 'recall', ['Which recall first?'])));
  it('does not match scattered letters', () => expect(rank('Already There', 'fintech', ['A person feels it near the tech'])).toBe(0));
});
