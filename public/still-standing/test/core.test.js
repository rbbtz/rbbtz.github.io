import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { betterMix, cityMix, lost, range, rank } from '../src/core.js';
const D = JSON.parse(readFileSync(new URL('../data/trees.json', import.meta.url))), L = rank(D);
test('84,215 planted and 12,653 lost', () => assert.deepEqual(D.all.map((a) => a.reduce((s, x) => s + x, 0)), [84215, 12653]));
test('best is American elm and worst is scarlet oak', () => { assert.equal(L[0].name, 'American elm'); assert.equal(L.at(-1).name, 'Scarlet oak'); assert.ok(L.at(-1).ratio / L[0].ratio > 3); });
test('no kind lost more than it had', () => { for (const s of D.species) s[2].forEach((n, i) => assert.ok(s[3][i] <= n)); });
test('the range holds the share', () => { const [a, b] = range(20, 200); assert.ok(a < 0.1 && b > 0.1 && a > 0.06 && b < 0.16); });
test('a mix adds up to the order and keeps the cap', () => { const m = betterMix(L, 1000, 0.1); assert.equal(m.reduce((s, x) => s + x.n, 0), 1000); assert.ok(m.every((x) => x.n <= 100)); });
test('the better mix loses fewer', () => assert.ok(lost(betterMix(L, 1000, 0.1)) < lost(cityMix(L, 1000))));
