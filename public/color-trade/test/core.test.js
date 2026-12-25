import test from 'node:test'; import assert from 'node:assert/strict';
import { COLORS, THEMES } from '../data/colors.js'; import { contrast, inkFor, rounds } from '../src/core.js';
test('fourteen colors, each with a source', () => { assert.equal(COLORS.length, 14); for (const c of COLORS) { assert.match(c.hex, /^#[0-9a-f]{6}$/); assert.match(c.src[1], /^https:/); } });
test('text on every color passes AA', () => { for (const c of COLORS) assert.ok(contrast(c.hex, inkFor(c.hex)) >= 4.5, `${c.name} ${contrast(c.hex, inkFor(c.hex)).toFixed(2)}`); });
test('four were accidents', () => assert.equal(COLORS.filter((c) => c.tags.includes('accident')).length, 4));
test('every theme has a color and every tag a theme', () => { for (const t of THEMES) assert.ok(COLORS.some((c) => c.tags.includes(t.id))); for (const c of COLORS) for (const t of c.tags) assert.ok(THEMES.some((x) => x.id === t)); });
test('each round has four different answers and one is right', () => { for (const r of rounds(COLORS, 3)) { assert.equal(new Set(r.options.map((o) => o.made)).size, 4); assert.ok(r.options.includes(r.c)); } });
