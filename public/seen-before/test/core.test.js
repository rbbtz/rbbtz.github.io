import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { alike, caught, closest, unit, verdict } from '../src/core.js';
const D = JSON.parse(readFileSync(new URL('../data/results.json', import.meta.url)));
test('a photo matches itself', () => { const v = unit([1, 2, 3]); assert.ok(Math.abs(alike(v, v) - 1) < 1e-6); });
test('finds the closest and the gap', () => { const s = [{ id: 'a', v: unit([1, 0]) }, { id: 'b', v: unit([0, 1]) }], c = closest(unit([0.9, 0.1]), s); assert.equal(c.first.id, 'a'); assert.ok(c.gap > 0.8); });
test('the right photo came first in 3,978 of 4,000 tries', () => { const e = Object.values(D.edits); assert.equal(e.length, 8); assert.equal(e.reduce((s, x) => s + x.first, 0), 3978); });
test('one cut-off misses most screenshots', () => assert.ok(caught(D.edits['screenshot of it'].scores, 0.77) < 0.2));
test('no unrelated pair in the test passed the line for the same photo', () => assert.ok(Math.max(...D.unrelated) < 0.77));
test('three answers', () => { const f = (score) => ({ first: { score }, gap: 0.2 }); assert.deepEqual([verdict(f(0.9)), verdict(f(0.6)), verdict(f(0.2)), verdict({ first: undefined, gap: 0 })], ['same', 'look', 'new', 'new']); });
