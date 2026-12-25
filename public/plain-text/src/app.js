import { BLOCKS, CHAT, WAYS, clean, reach, readable } from './core.js';
import { $, copy, el } from './kit.js';
const ways = new Set(['screen']), blocks = new Set(), SHORT = { screen: 'the screen', hands: 'using the app', alerts: 'an alert', files: 'a saved file', calendar: 'your calendar' };
const GLYPHS = 'ABCDEFGHKLMNPQRSTUVXYZ23456789#%&';
const scramble = (t, seed) => { let a = seed * 7919 + 13; return [...t].map((c) => { a = (a * 1103515245 + 12345) & 0x7fffffff; return c === ' ' ? ' ' : GLYPHS[a % GLYPHS.length]; }).join(''); };
function draw() {
  const n = readable(ways, blocks);
  $('headline').textContent = n === 0 ? 'It can read none of it' : n === CHAT.length ? 'It can read every message' : `It can read ${n} of ${CHAT.length} messages`;
  $('chat').replaceChildren(...CHAT.map((m, i) => { const by = reach(m, ways, blocks), on = by.length > 0; return el('li', { class: `${m.from === 'You' ? 'me' : ''} ${on ? 'seen' : 'shut'}` }, el('p', {}, el('span', { 'aria-hidden': on ? null : 'true', text: on ? m.text : scramble(m.text, i + 1) }), on ? null : el('span', { class: 'sr', text: 'The assistant cannot read this message.' })), el('small', { text: on ? `Read from ${by.map((b) => SHORT[b]).join(' and ')}` : m.kinds.includes('older') ? 'Older message, still private' : 'Still private' })); }));
}
const opt = (o, set, sub) => el('button', { type: 'button', 'aria-pressed': String(set.has(o.id)), onclick: (e) => { set.has(o.id) ? set.delete(o.id) : set.add(o.id); e.currentTarget.setAttribute('aria-pressed', set.has(o.id)); draw(); } }, el('i'), el('span', {}, el('b', { text: o.name }), el('small', { text: sub })));
$('ways').append(...WAYS.map((w) => opt(w, ways, w.what)));
$('blocks').append(...BLOCKS.map((b) => opt(b, blocks, b.who)));
draw();
function odds() { const e = Number($('each').value) / 100, n = Number($('steps').value), p = clean(e, n); $('eachval').textContent = `${(e * 100).toFixed(e * 100 % 1 ? 1 : 0)}%`; $('stepsval').textContent = n; $('odds').replaceChildren(el('b', { text: `${Math.round(p * 100)}%` }), ' chance that nothing goes wrong'); $('each').setAttribute('aria-valuetext', $('eachval').textContent); }
$('each').addEventListener('input', odds); $('steps').addEventListener('input', odds); odds();
const TALK = ['Talk with Udbhav Tiwari, 39C3, December 2025', 'https://media.ccc.de/v/39c3-ai-agent-ai-spy'], DEC = ['Decoder interview, reported by Pivot News, December 2026', 'https://pivotnews.ai/security/signal-s-whittaker-warns-os-level-ai-agents-could-gut-its'];
$('points').append(...[
  ['The encryption still holds', 'Nobody has to break it. An assistant built into the phone can read a message once it is unlocked for you.', DEC],
  ['The wall is between the app and the phone', 'She calls what is happening breaking the blood-brain barrier between the operating system and the apps on it.', DEC],
  ['Once it is out, it is out', 'A message the assistant copies loses the app\'s protection. It could be stored, sent to a server or tricked out of the assistant.', DEC],
  ['Time is short', 'If nothing changes, she says Signal may not be able to offer real privacy within a year or two.', DEC],
  ['Small errors add up', 'Her talk makes this point about jobs with many steps. At 95% a step, 30 steps all go right 21% of the time.', ['Internet Safety Labs on the talk, January 2026', 'https://internetsafetylabs.org/?p=4457']],
  ['Let apps say no', 'She wants a switch that any app maker can turn on to keep AI out, with access off by default for sensitive apps.', TALK],
].map(([h, t, s]) => el('li', {}, el('h3', { text: h }), el('p', { text: t }), el('a', { href: s[1], text: s[0] }))));
const Q = ['Which apps can it read, and can I turn each one off?', 'Is access off until I turn it on?', 'What leaves the phone, and who keeps it?', 'Can an app refuse to be read?', 'If a web page or message tells it what to do, does it obey?', 'Where is the log of what it read and did?'];
$('asks').append(...Q.map((q) => el('li', { text: q }))); $('copy').addEventListener('click', (e) => copy(Q.map((q) => `- ${q}`).join('\n'), e.currentTarget));
