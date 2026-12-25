import { BET, PLAN, TEAM } from '../data/plan.js';
import { SKILLS, change, size, steady } from './core.js';
import { $, copy, el } from './kit.js';
const start = () => ({ team: { ...TEAM }, bet: { ...BET }, plan: PLAN.map((p) => ({ ...p })), on: true });
let s = start();
const cash = (k) => (Math.abs(k) >= 1000 ? `$${(Math.abs(k) / 1000).toFixed(2)} million` : `$${Math.round(Math.abs(k))},000`), list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
const KNOBS = [['value', 'Worth in a year, in thousands', 100, 3000, 50, (v) => cash(v)], ['eng', 'Engineers it needs', 0, 20, 1, String], ['design', 'Designers it needs', 0, 7, 1, String], ['data', 'Data people it needs', 0, 7, 1, String], ['team', 'Engineers on the team', 16, 48, 1, String]];
for (const [k, label, lo, hi, step] of KNOBS) { const out = el('b', { id: `o-${k}` }); $('sliders').append(el('div', {}, el('label', { for: `k-${k}` }, `${label} `, out), el('input', { type: 'range', id: `k-${k}`, min: lo, max: hi, step, oninput: (e) => { const v = Number(e.target.value); if (k === 'team') s.team.eng = v; else s.bet[k] = v; draw(); } }))); }
function block(p, cls) { return el('div', { class: `block ${cls}`, style: `--w:${size(p)}`, title: p.why }, el('b', { text: p.name }), el('span', { text: `${size(p)} ${size(p) === 1 ? 'person' : 'people'}` })); }
let timer;
function draw() {
  for (const [k, , , , , say] of KNOBS) { const v = k === 'team' ? s.team.eng : s.bet[k]; $(`k-${k}`).value = v; $(`o-${k}`).textContent = say(v); $(`k-${k}`).setAttribute('aria-valuetext', say(v)); }
  const c = change(s.plan, s.team, s.bet), names = (l) => list(l.map((p) => p.name.toLowerCase())), lostV = c.stop.reduce((a, p) => a + p.value, 0) - c.start.reduce((a, p) => a + p.value, 0);
  let say;
  if (!c.next.fits) { $('headline').textContent = 'It does not fit'; say = 'The new project and the promised work need more people than there are. No choice of what to stop can fix that.'; }
  else if (!c.stop.length) { $('headline').textContent = 'Nothing has to stop'; say = `There is room for the ${s.bet.name} as things are.`; }
  else { $('headline').textContent = c.gain < 0 ? 'It pushes out more than it brings' : c.gain ? 'It is worth the trade' : 'It changes nothing'; say = `The ${s.bet.name} is worth ${cash(s.bet.value)} a year. To staff it, ${names(c.stop)} ${c.stop.length > 1 ? 'have' : 'has'} to stop${c.start.length ? `, which frees people for ${names(c.start)}` : ''}. That is worth ${cash(lostV)}. The plan ends up ${cash(c.gain)} ${c.gain < 0 ? 'worse' : 'better'} off.`; }
  $('lede').textContent = say;
  const kept = s.plan.filter((p) => c.next.ids.has(p.id)).sort((a, b) => size(b) - size(a)), never = s.plan.filter((p) => !c.now.ids.has(p.id) && !c.next.ids.has(p.id));
  $('lanes').replaceChildren(...[['Keep', [s.bet, ...kept], (p) => (p.id === 'bet' ? 'bet' : 'keep')], ['Stop', c.stop, () => 'stop'], ['Not this quarter', never, () => 'never']].filter((l) => l[1].length).map(([t, l, f]) => el('div', { class: 'lane' }, el('h2', { text: t }), el('div', { class: 'blocks' }, ...l.map((p) => block(p, f(p)))))));
  clearTimeout(timer); timer = setTimeout(() => table(c), 120);
  $('copy').onclick = (e) => copy(`${$('headline').textContent}. ${say}`, e.currentTarget);
}
function table(c) {
  const all = [{ ...s.bet, must: false }, ...s.plan], st = steady(all, s.team, 400);
  $('table').replaceChildren(el('thead', {}, el('tr', {}, ...['Project', 'Why', 'People', 'Worth', 'Could be', 'Stays in'].map((t, i) => el('th', { scope: 'col', class: i > 1 ? 'n' : null, text: t })))), el('tbody', {}, ...all.sort((a, b) => st.get(b.id) - st.get(a.id)).map((p) => el('tr', { class: p.id === 'bet' ? 'isbet' : null }, el('th', { scope: 'row', text: p.name }), el('td', { text: p.must ? `${p.why}, so it always stays` : p.why }), el('td', { class: 'n', text: SKILLS.filter((k) => p[k]).map((k) => `${p[k]} ${{ eng: 'eng', design: 'design', data: 'data' }[k]}`).join(', ') }), el('td', { class: 'n', text: `$${Math.round(p.value)}K` }), el('td', { class: 'n', text: `$${Math.round(p.value * (1 - p.doubt))}K to $${Math.round(p.value * (1 + p.doubt))}K` }), el('td', { class: 'n' }, el('span', { class: 'meter' }, el('i', { style: `width:${st.get(p.id) * 100}%` })), `${Math.round(st.get(p.id) * 100)}%`)))));
}
$('reset').addEventListener('click', () => { s = start(); draw(); });
draw();
