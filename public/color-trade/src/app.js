import { COLORS, THEMES } from '../data/colors.js';
import { dice, inkFor, rounds } from './core.js';
import { $, el } from './kit.js';
const still = matchMedia('(prefers-reduced-motion: reduce)'), GRAIN = { earth: 3.4, animal: 2.2, lab: 1.3 };
let at = 4, frame = 0;
const shade = (hex, k) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return `rgb(${c.map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)).join(' ')})`; };
// A heap of powder: grains fall and settle on a slope, lit from the left.
function pour(c) {
  const cv = $('powder'), w = cv.clientWidth, h = cv.clientHeight, k = Math.min(2, devicePixelRatio || 1); if (!w) return;
  cv.width = w * k; cv.height = h * k; const g = cv.getContext('2d'); g.scale(k, k); cancelAnimationFrame(frame);
  const r = dice(c.id.length * 97 + c.hex.charCodeAt(3)), size = GRAIN[c.from], n = Math.round((w * h) / (size * size * 9)), wide = Math.min(w * 0.94, h * 1.7), cx = w * 0.5, floor = h - 14, tall = Math.min(h * 0.72, wide * 0.42), dark = shade(c.hex, -0.5), tones = [-0.42, -0.24, -0.08, 0.06, 0.2, 0.36, 0.55].map((t) => shade(c.hex, t));
  const top = (x) => { const u = (x - cx) / (wide / 2); return Math.abs(u) >= 1 ? 0 : tall * (Math.cos(u * Math.PI) * 0.5 + 0.5) ** 0.82 * (1 + 0.05 * Math.sin(x * 0.045) + 0.03 * Math.sin(x * 0.13)); };
  g.fillStyle = dark; g.globalAlpha = 0.35; g.beginPath(); g.ellipse(cx, floor, wide * 0.52, 11, 0, 0, 7); g.fill(); g.globalAlpha = 1;
  let i = 0; const total = Math.min(n, 26000), per = still.matches ? total : Math.ceil(total / 42);
  const body = (f) => { g.fillStyle = shade(c.hex, -0.2); g.beginPath(); g.moveTo(cx - wide / 2, floor); for (let x = cx - wide / 2; x <= cx + wide / 2; x += 4) g.lineTo(x, floor - top(x) * f); g.lineTo(cx + wide / 2, floor); g.fill(); };
  (function fall() {
    const f = Math.min(1, (i + per) / total); body(f);
    for (let j = 0; j < per && i < total; j++, i++) { const x = cx + (r() + r() - 1) * wide * 0.52, t = top(x) * f, y = floor - t * r() ** 0.55, lit = (x - cx) / wide + (floor - y) / (tall * 2.6), tone = Math.max(0, Math.min(6, Math.floor(3.4 - lit * -1.2 - ((x - cx) / wide) * 5 + (r() - 0.5) * 3.4))), s = size * (0.5 + r() * 0.9); g.fillStyle = tones[tone]; g.beginPath(); if (c.from === 'earth') { g.moveTo(x - s, y); g.lineTo(x - s * 0.2, y - s); g.lineTo(x + s, y - s * 0.3); g.lineTo(x + s * 0.4, y + s * 0.8); g.fill(); } else { g.arc(x, y, s * 0.72, 0, 7); g.fill(); } if (r() < 0.05) { const a = x + (r() - 0.5) * wide * 0.3; g.beginPath(); g.arc(a, floor + (r() - 0.3) * 8, s * 0.6, 0, 7); g.fill(); } }
    if (i < total) frame = requestAnimationFrame(fall);
  })();
}
function show(i, pourIt = true) {
  at = (i + COLORS.length) % COLORS.length; const c = COLORS[at], ink = inkFor(c.hex), st = $('stage');
  st.style.setProperty('--ground', c.hex); st.style.setProperty('--on', ink); st.dataset.ink = ink === '#ffffff' ? 'light' : 'dark';
  $('tell').replaceChildren(el('p', { class: 'when', text: `${c.when}. ${c.where}.` }), el('h1', { style: `--len:${Math.max(...c.name.split(' ').map((w) => w.length))}`, text: c.name }), el('p', { class: 'lede', text: c.story }), el('dl', {}, el('div', {}, el('dt', { text: 'Made from' }), el('dd', { text: c.made })), el('div', {}, el('dt', { text: 'What it cost' }), el('dd', { text: c.cost })), el('div', { class: 'wide' }, el('dt', { text: 'What it teaches' }), el('dd', { text: c.lesson }))), el('p', { class: 'src' }, el('a', { href: c.src[1], text: `Source: ${c.src[0]}` })));
  [...$('rail').children].forEach((b, j) => { b.setAttribute('aria-current', String(j === at)); b.tabIndex = j === at ? 0 : -1; });
  if (pourIt) pour(c);
}
$('rail').append(...COLORS.map((c, i) => el('button', { type: 'button', style: `background:${c.hex};color:${inkFor(c.hex)}`, 'aria-label': `${c.name}, ${c.when}`, onclick: () => show(i), onkeydown: (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); show(at + d); $('rail').children[at].focus(); } }, el('span', { text: c.name }))));
let was = 0; new ResizeObserver(() => { if ($('powder').clientWidth !== was) { was = $('powder').clientWidth; pour(COLORS[at]); } }).observe($('powder'));
show(at, false);
function theme(t, b) {
  for (const x of $('themes').children) x.setAttribute('aria-pressed', x === b);
  const l = COLORS.filter((c) => c.tags.includes(t.id));
  $('set').replaceChildren(...l.map((c) => el('button', { type: 'button', style: `background:${c.hex};color:${inkFor(c.hex)}`, onclick: () => { show(COLORS.indexOf(c)); $('stage').scrollIntoView({ block: 'start' }); } }, el('b', { text: c.name }), el('span', { text: c.when })))); $('themesay').textContent = t.say;
}
$('themes').append(...THEMES.map((t) => { const b = el('button', { type: 'button', class: 'btn', 'aria-pressed': 'false', onclick: () => theme(t, b), text: `${t.name}, ${COLORS.filter((c) => c.tags.includes(t.id)).length}` }); return b; })); theme(THEMES[0], $('themes').children[0]);
let game, k, score;
function play() { game = rounds(COLORS, Math.floor(Math.random() * 1e9)); k = 0; score = 0; round(); }
function round() {
  if (k === game.length) { $('ask').textContent = `You got ${score} of ${game.length}.`; $('opts').replaceChildren(el('button', { type: 'button', class: 'btn full', onclick: play, text: 'Play again' })); return; }
  const { c, options } = game[k]; $('chip').style.background = c.hex; $('chip').style.color = inkFor(c.hex); $('chip').textContent = ''; $('ask').textContent = `${k + 1} of ${game.length}. What is this one made from?`;
  $('opts').replaceChildren(...options.map((o) => el('button', { type: 'button', class: 'btn', text: o.made, onclick: (e) => { const ok = o === c; score += ok; $('ask').textContent = ok ? `Yes. This is ${c.name}.` : `No. This is ${c.name}, made from ${c.made[0].toLowerCase()}${c.made.slice(1)}.`; $('chip').textContent = c.name; for (const b of $('opts').children) { b.disabled = true; if (b.textContent === c.made) b.classList.add('right'); } if (!ok) e.currentTarget.classList.add('wrong'); k++; $('opts').append(el('button', { type: 'button', class: 'btn full', onclick: round, text: k === game.length ? 'See your score' : 'Next' })); $('opts').lastChild.focus(); } })));
}
play();
