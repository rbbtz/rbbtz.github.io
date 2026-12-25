// Splits a change in sales into price, volume, mix, new products and dropped products. The parts always add up to the change.
export function total(items, months) {
  const want = new Set(months), out = new Map();
  for (const [code, [, sales]] of Object.entries(items)) {
    let q = 0, r = 0;
    for (const [m, a, b] of sales) if (want.has(m)) { q += a; r += b; }
    if (q > 0 && r > 0) out.set(code, { q, r });
  }
  return out;
}
export function split(before, after) {
  const both = [], added = [], gone = [];
  for (const [code, a] of after) (before.has(code) ? both : added).push({ code, b: before.get(code), a });
  for (const [code, b] of before) if (!after.has(code)) gone.push({ code, b });
  const sum = (l, f) => l.reduce((s, x) => s + f(x), 0);
  const q0 = sum(both, (x) => x.b.q), q1 = sum(both, (x) => x.a.q), avg = q0 ? sum(both, (x) => x.b.r) / q0 : 0;
  for (const x of both) { x.price = x.a.r - x.a.q * (x.b.r / x.b.q); x.volume = (x.a.q - x.b.q) * (x.b.r / x.b.q); }
  const start = sum([...before.values()], (x) => x.r), end = sum([...after.values()], (x) => x.r);
  const price = sum(both, (x) => x.price), units = (q1 - q0) * avg, mix = sum(both, (x) => x.a.q * (x.b.r / x.b.q)) - q1 * avg;
  return { start, end, parts: { price, volume: units, mix, added: sum(added, (x) => x.a.r), gone: -sum(gone, (x) => x.b.r) }, both, addedList: added, goneList: gone };
}
/** Same months, one year apart. */
export const pair = (from, to) => { const a = []; for (let i = from; i <= to; i++) a.push(i); return [a, a.map((i) => i + 12)]; };
/** "code, name, units before, sales before, units after, sales after" */
export function readOwn(text) {
  const before = new Map(), after = new Map(), names = {}, bad = [];
  text.split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return;
    const c = line.split(/[,\t]/).map((x) => x.trim()), n = c.slice(-4).map((x) => (x === '' ? 0 : Number(x.replace(/[$£€]/g, ''))));
    if (c.length < 5 || n.some((x) => !Number.isFinite(x))) { if (i) bad.push(i + 1); return; }
    const code = c[0]; names[code] = c.length > 5 ? c.slice(1, -4).join(' ') : code;
    if (n[0] > 0 && n[1] > 0) before.set(code, { q: n[0], r: n[1] });
    if (n[2] > 0 && n[3] > 0) after.set(code, { q: n[2], r: n[3] });
  });
  return { before, after, names, bad };
}
/** The sentence a chief executive would want first. */
export function headline(s, money) {
  const d = s.end - s.start, p = s.parts, same = p.price + p.volume + p.mix;
  if (!s.start) return 'There is nothing to compare with yet';
  if (d > 0 && same < 0 && p.added > 0) return `Sales rose ${money(d)}. Without new products they fell`;
  const big = Object.entries({ price: p.price, volume: p.volume, mix: p.mix, added: p.added, gone: p.gone }).filter(([, v]) => Math.sign(v) === Math.sign(d)).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0];
  const why = { price: 'price', volume: d > 0 ? 'selling more' : 'selling less', mix: 'what people chose', added: 'new products', gone: 'dropped products' };
  if (!d || !big) return 'Sales did not move';
  return `Sales ${d > 0 ? 'rose' : 'fell'} ${money(Math.abs(d))}, mostly from ${why[big[0]]}`;
}
