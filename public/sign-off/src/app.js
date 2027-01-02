import { GUARDS, SAY, brief, decide, state } from './core.js';
import { $, copy, el, load } from './kit.js';
const D = await load('data/uses.json'), ROWS = D.rows.map(([agency, full, name, what, kind, marks]) => ({ agency, full, name, what, kind, marks, state: state(marks) }));
const RANK = { ready: 0, open: 1, blank: 2 }, CLS = { y: 'y', n: 'n', '~': 'w', '?': 'b' }, done = (m) => [...m].filter((c) => 'yn'.includes(c)).length;
const count = (l) => l.filter((r) => r.state === 'ready').length;
$('headline').textContent = `Only ${count(ROWS)} of ${ROWS.length} report every safeguard`;
const AG = [...new Set(ROWS.map((r) => r.agency))].map((a) => [a, ROWS.filter((r) => r.agency === a).length]).sort((a, b) => b[1] - a[1]);
const NICE = { VA: 'Veterans Affairs', DOJ: 'Justice', DHS: 'Homeland Security', SSA: 'Social Security' };
let pick = '', list = [], cur = null;
$('pick').append(...[['', ROWS.length], ...AG.filter((a) => NICE[a[0]])].map(([a, n]) => el('button', { type: 'button', class: 'btn', 'aria-pressed': String(a === ''), onclick: (e) => { pick = a; for (const b of $('pick').children) b.setAttribute('aria-pressed', b === e.currentTarget); grid(); } }, a ? NICE[a] : 'All', el('span', { text: ` ${n}` }))));
function grid() {
  list = ROWS.filter((r) => !pick || r.agency === pick).sort((a, b) => RANK[a.state] - RANK[b.state] || done(b.marks) - done(a.marks));
  $('grid').style.setProperty('--n', list.length);
  $('grid').setAttribute('role', 'group'); $('grid').setAttribute('aria-label', 'AI uses. Use the left and right arrow keys.');
  $('grid').replaceChildren(...list.map((r, i) => { const b = el('button', { type: 'button', tabindex: i ? '-1' : '0', 'aria-label': `${r.name}, ${r.agency}. ${done(r.marks)} of 8 in place or not needed`, onclick: () => show(r, b), onkeydown: (e) => { const to = { ArrowRight: b.nextElementSibling, ArrowLeft: b.previousElementSibling }[e.key]; if (!to) return; e.preventDefault(); b.tabIndex = -1; to.tabIndex = 0; to.focus(); to.click(); } }, ...[...r.marks].map((m) => el('i', { class: CLS[m] }))); return b; }));
  show(list.find((r) => r.state === 'open') ?? list[0], [...$('grid').children][Math.max(0, list.findIndex((r) => r.state === 'open'))]);
}
function show(r, b) {
  cur?.removeAttribute('aria-current'); cur = b; b?.setAttribute('aria-current', 'true');
  $('one').replaceChildren(el('div', {}, el('h2', { text: r.name }), el('p', { class: 'by', text: `${r.full}${r.kind ? `. ${r.kind}` : ''}` }), r.what ? el('p', { text: r.what + (/[.!?]$/.test(r.what) ? '' : r.what.length > 415 ? '...' : '.') }) : null, el('p', { class: 'note', text: r.what ? 'Description as the agency wrote it.' : '' })), el('ul', { class: 'marks' }, ...GUARDS.map((g, i) => el('li', {}, el('i', { class: CLS[r.marks[i]] }), el('b', { text: g.name }), el('span', { text: SAY[r.marks[i]] })))));
}
grid();
// The strips are thinner than a finger, so sliding along them picks each one in turn.
$('grid').addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') return; const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('#grid button'); if (b && b !== cur) b.click(); });
const mine = { high: true, live: false, marks: [...'yy~yynyy'] };
mine.marks = [...'yyyy~y~?'];
$('asks').append(...GUARDS.map((g, i) => el('fieldset', {}, el('legend', { text: g.ask }), el('div', { class: 'three' }, ...[['y', 'Yes'], ['~', 'Not yet'], ['n', 'Not needed']].map(([v, t]) => el('label', {}, el('input', { type: 'radio', name: g.id, value: v, checked: mine.marks[i] === v || (v === '~' && mine.marks[i] === '?'), onchange: () => { mine.marks[i] = v; judge(); } }), el('span', { text: t })))))));
for (const k of ['high', 'live']) $(k).addEventListener('click', () => { mine[k] = !mine[k]; $(k).setAttribute('aria-pressed', mine[k]); judge(); });
$('name').addEventListener('input', judge); $('form').addEventListener('submit', (e) => e.preventDefault());
function judge() {
  const d = decide({ high: mine.high, live: mine.live, marks: mine.marks.join('').replaceAll('?', '~') });
  $('asks').hidden = !mine.high; $('call').dataset.call = d.call;
  const text = brief($('name').value.trim(), d);
  $('call').replaceChildren(...[el('h3', { text: d.title }), el('p', { text: d.why }), d.gaps.length ? el('ul', {}, ...d.gaps.map((g) => el('li', { text: g.fix[0].toUpperCase() + g.fix.slice(1) }))) : null, el('button', { type: 'button', class: 'btn', onclick: (e) => copy(text, e.currentTarget), text: 'Copy the decision' })].filter(Boolean));
}
judge();
