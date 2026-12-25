import { headline, pair, readOwn, split, total } from './core.js';
import { $, el, load, num, plural } from './kit.js';
const D = await load('data/sales.json');
let unit = '£', S = null, names = (c) => D.items[c]?.[0] ?? c, own = false;
const money = (v) => { const a = Math.abs(v), t = a >= 1e6 ? `${(a / 1e6).toFixed(2)} million` : a >= 1e4 ? num(Math.round(a / 1000) * 1000) : num(a); return `${unit}${t}`; }, sign = (v) => `${v < 0 ? '-' : '+'}${short(Math.abs(v))}`, short = (v) => `${unit}${v >= 1e6 ? `${(v / 1e6).toFixed(2)}M` : v >= 1e4 ? `${Math.round(v / 1000)}K` : v >= 1000 ? `${(v / 1000).toFixed(1)}K` : num(v)}`;
const SETS = [['September to November', 9, 11], ['The full year', 0, 11], ['January to June', 1, 6]];
const PART = { price: ['Price', 'What the same items sold for'], volume: ['Volume', 'How many the same items sold'], mix: ['Mix', 'Which of them people chose'], added: ['New', 'Items not sold in the same months a year before'], gone: ['Dropped', 'Items sold a year before and not since'] };
const COLOR = { price: 'var(--coral)', volume: 'var(--blue)', mix: '#fff', added: 'var(--green)', gone: 'var(--rust)' };
let part = 'volume';
function bridge() {
  const P = S.parts; let run = S.start; const bars = [];
  bars.push({ id: 'start', a: 0, b: S.start }); for (const k of ['price', 'volume', 'mix', 'gone', 'added']) { bars.push({ id: k, a: run, b: run + P[k] }); run += P[k]; } bars.push({ id: 'end', a: 0, b: S.end });
  const lo = Math.min(...bars.filter((b) => !['start', 'end'].includes(b.id)).flatMap((b) => [b.a, b.b]), S.start, S.end), hi = Math.max(...bars.flatMap((b) => [b.a, b.b])), base = Math.max(0, lo - (hi - lo) * 0.45), Y = (v) => `${Math.max(0, ((Math.max(v, base) - base) / (hi - base || 1)) * 100)}%`;
  $('bridge').replaceChildren(...bars.map((b) => { const end = ['start', 'end'].includes(b.id), t = Math.max(b.a, b.b), u = end ? base : Math.min(b.a, b.b), n = end ? (b.id === 'start' ? 'Before' : 'After') : PART[b.id][0], v = end ? short(b.b) : sign(b.b - b.a);
    const inner = [el('span', { class: 'slab', style: `bottom:${Y(u)};height:calc(${Y(t)} - ${Y(u)});background:${end ? 'var(--ink)' : COLOR[b.id]}` }), el('b', { style: `bottom:calc(${Y(t)} + 8px)`, text: v }), ' ', el('em', { text: n })];
    return end ? el('div', { class: 'col' }, ...inner) : el('button', { type: 'button', class: 'col', 'aria-pressed': String(part === b.id), 'aria-label': `${v} ${n}. ${PART[b.id][1]}`, onclick: () => { part = b.id; bridge(); who(); } }, ...inner); }));
}
function who() {
  const get = { price: () => S.both.map((x) => [x.code, x.price]), volume: () => S.both.map((x) => [x.code, x.volume]), mix: () => null, added: () => S.addedList.map((x) => [x.code, x.a.r]), gone: () => S.goneList.map((x) => [x.code, -x.b.r]) }[part]();
  const head = el('div', {}, el('h2', { text: PART[part][0] }), el('p', { text: `${PART[part][1]}. It moved sales by ${sign(S.parts[part])}.` }));
  if (!get) { $('who').replaceChildren(head, el('div', {}, el('p', { class: 'mixsay', text: S.parts.mix >= 0 ? 'People moved toward dearer items. The average one they picked was worth more, even at last year\'s prices.' : 'People moved toward cheaper items. The average one they picked was worth less, even at last year\'s prices.' }))); return; }
  const s = get.sort((a, b) => a[1] - b[1]), down = s.filter((x) => x[1] < 0).slice(0, 5), up = s.filter((x) => x[1] > 0).reverse().slice(0, 5), top = Math.max(...[...down, ...up].map((x) => Math.abs(x[1])), 1);
  const col = (t, l) => l.length ? el('div', {}, el('h3', { text: t }), el('ol', {}, ...l.map(([c, v]) => el('li', {}, el('span', { text: names(c) }), el('b', { text: sign(v) }), el('i', { style: `width:${Math.max(1, (Math.abs(v) / top) * 100)}%;background:${v < 0 ? 'var(--rust)' : 'var(--green)'}` }))))) : null;
  $('who').replaceChildren(head, el('div', { class: 'cols' }, col('Pulled sales down most', down), col('Pushed sales up most', up)));
}
function draw() {
  const same = S.parts.price + S.parts.volume + S.parts.mix;
  $('headline').textContent = headline(S, money);
  $('lede').textContent = S.start ? `${own ? 'Your products' : 'A real online gift shop'}: ${money(S.start)} became ${money(S.end)}. The ${plural(S.both.length, 'product')} sold in both periods ${same < 0 ? 'lost' : 'gained'} ${money(same)} between them.` : 'Add products with sales in the first period.';
  bridge(); who();
}
function months([label, a, b], btn) { const [x, y] = pair(a, b); own = false; unit = '£'; names = (c) => D.items[c]?.[0] ?? c; S = split(total(D.items, x), total(D.items, y)); for (const k of $('when').querySelectorAll('button')) k.setAttribute('aria-pressed', k === btn); draw(); }
const nice = (m) => { const [y, k] = D.months[m].split('-'); return `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][k - 1]} ${y}`; };
$('when').append(...SETS.map((s) => { const b = el('button', { type: 'button', class: 'btn', 'aria-pressed': 'false', title: `${nice(s[1])} to ${nice(s[2])}, against ${nice(s[1] + 12)} to ${nice(s[2] + 12)}`, onclick: () => { $('own').value = ''; $('shop').hidden = true; $('ownsay').textContent = 'Nothing leaves this browser.'; months(s, b); }, text: s[0] }); return b; }), el('span', { class: 'yr', text: '2011 against 2010' }));
months(SETS[0], $('when').children[0]);
function read() {
  const t = $('own').value.trim(); if (!t) { $('shop').hidden = true; $('ownsay').textContent = 'Nothing leaves this browser.'; months(SETS[0], $('when').children[0]); return; }
  const o = readOwn(t), n = new Set([...o.before.keys(), ...o.after.keys()]).size, bad = o.bad.length ? ` I could not read line ${o.bad.join(', ')}.` : '';
  if (!n) { $('ownsay').textContent = `Nothing to compare yet.${bad}`; return; }
  own = true; unit = '$'; names = (c) => o.names[c] ?? c; S = split(o.before, o.after); $('shop').hidden = false; $('ownsay').textContent = `${plural(n, 'product')} read.${bad} The chart above now shows them.`; for (const k of $('when').querySelectorAll('button')) k.setAttribute('aria-pressed', 'false'); draw();
}
$('own').addEventListener('input', read); $('shop').addEventListener('click', () => { $('own').value = ''; read(); });
$('sample').addEventListener('click', () => { $('own').value = 'code, name, units before, sales before, units after, sales after\nS1, Starter plan, 400, 12000, 380, 13300\nS2, Team plan, 150, 22500, 210, 31500\nS3, Business plan, 40, 24000, 38, 24700\nS4, Phone support, 60, 6000, 0, 0\nS5, AI add-on, 0, 0, 95, 9500'; read(); });
