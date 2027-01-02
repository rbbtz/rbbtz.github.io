import { betterMix, cityMix, lost, rank } from './core.js';
import { $, el, load, num } from './kit.js';
const D = await load('data/trees.json'), L = rank(D), all = D.all.map((a) => a.reduce((s, x) => s + x, 0)), base = all[1] / all[0], pct = (v) => `${Math.round(v * 100)}%`, best = L[0], worst = L.at(-1);
$('headline').textContent = `A ${worst.name.toLowerCase()} is ${(worst.risk / best.risk).toFixed(1)} times as likely to die as an ${best.name}`;
$('lede').textContent = `New York planted ${num(all[0])} trees from 2016 to 2023. ${num(all[1])} are already gone. Which kind was planted made a big difference.`;
let cur = null;
$('grove').append(...L.map((s, i) => { const h = 1 - (s.risk - best.risk) / (worst.risk - best.risk), b = el('button', { type: 'button', tabindex: i ? '-1' : '0', 'aria-label': `${s.name}, ${pct(s.risk)} lost`, style: `--h:${(0.3 + h * 0.7).toFixed(3)};--c:${(0.35 + 0.65 * h).toFixed(3)}`, onclick: () => show(s, b), onkeydown: (e) => { const to = { ArrowRight: b.nextElementSibling, ArrowLeft: b.previousElementSibling }[e.key]; if (!to) return; e.preventDefault(); b.tabIndex = -1; to.tabIndex = 0; to.focus(); to.click(); } }, el('i', { class: s.ratio < 0.85 ? 'good' : s.ratio > 1.15 ? 'bad' : '' }), el('u')); return b; }));
function show(s, b) {
  cur?.removeAttribute('aria-current'); cur = b; b.setAttribute('aria-current', 'true');
  const d = s.ratio - 1;
  $('one').replaceChildren(el('div', {}, el('h2', { text: s.name }), el('p', { class: 'latin', text: s.latin })), el('div', {}, el('p', { class: 'big', text: pct(s.risk) }), el('p', { text: `lost, after allowing for age. The city average is ${pct(base)}.` })), el('div', {}, el('p', { class: 'say', text: Math.abs(d) < 0.05 ? 'About the same as the average tree.' : d < 0 ? `It dies ${pct(-d)} less often than the average tree planted in the same years.` : `It dies ${pct(d)} more often than the average tree planted in the same years.` }), el('p', { class: 'note', text: `${num(s.lost)} of ${num(s.planted)} are gone. The true figure is probably between ${pct(s.lo)} and ${pct(s.hi)}.` })));
}
show(best, $('grove').children[0]);
// The strips are thinner than a finger, so sliding along them picks each one in turn.
$('grove').addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') return; const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('#grove button'); if (b && b !== cur) b.click(); });
function plan() {
  const n = Number($('trees').value), c = Number($('cost').value), m = Number($('most').value) / 100; $('o-trees').textContent = num(n); $('o-cost').textContent = `$${num(c)}`; $('o-most').textContent = pct(m);
  const a = lost(cityMix(L, n)), mix = betterMix(L, n, m), b = lost(mix), left = n - mix.reduce((s, x) => s + x.n, 0), save = a - b;
  $('save').replaceChildren(...[el('p', { class: 'big', text: num(save) }), el('p', { class: 'say', text: `more trees standing, worth $${save * c >= 1e6 ? `${((save * c) / 1e6).toFixed(1)} million` : num(Math.round((save * c) / 1000) * 1000)} in replacements` }), el('p', { text: `Planting the city's usual mix would lose about ${num(a)}. This list would lose about ${num(b)}.` }), el('ul', {}, ...mix.slice(0, 40).map(({ s, n: k }) => el('li', {}, el('b', { text: num(k) }), ` ${s.name}`))), left > 0 ? el('p', { text: `${num(left)} trees have no place under this cap.` }) : null].filter(Boolean));
}
for (const k of ['trees', 'cost', 'most']) $(k).addEventListener('input', plan); plan();
$('table').replaceChildren(el('thead', {}, el('tr', {}, ...['Tree', 'Planted', 'Gone', 'Lost, allowing for age', 'Probably between'].map((t, i) => el('th', { scope: 'col', class: i ? 'n' : null, text: t })))), el('tbody', {}, ...L.map((s) => el('tr', {}, el('th', { scope: 'row', text: s.name }), el('td', { class: 'n', text: num(s.planted) }), el('td', { class: 'n', text: num(s.lost) }), el('td', { class: 'n', text: pct(s.risk) }), el('td', { class: 'n', text: `${pct(s.lo)} and ${pct(s.hi)}` })))));
