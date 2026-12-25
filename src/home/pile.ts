import { type Disc, disc, drop, step } from '../lib/pile';
import { every, need, ready, still } from './dom';
import { figures, print, reprint, title } from './poster';

const hero = need('.hero');
const now = need('.now');
type Item = Disc & { el: HTMLAnchorElement; fields: string[] };
const items: Item[] = every<HTMLAnchorElement>('.pile a').map((el, i) => Object.assign(disc(i), { el, fields: (el.dataset.f ?? '').split(' ') }));
let W = 0, H = 0, calm = 0, last = 0, running = false;
let held: Item | null = null, up: Item | null = null, tapped = false;
let leaving: ReturnType<typeof setTimeout> | undefined;

/** Points at a circle: its question fills the poster and its color fills the page. */
function point(d: Item | null) {
  clearTimeout(leaving);
  if (up === d) return;
  up?.el.classList.remove('up');
  up = d;
  tapped = false;
  if (!d) {
    delete hero.dataset.g;
    print(title);
    return;
  }
  d.el.classList.add('up');
  hero.dataset.g = d.el.dataset.g;
  const b = document.createElement('b');
  b.textContent = `${d.el.dataset.n}. `;
  now.replaceChildren(b, d.el.dataset.a ?? '');
  print(d.el.getAttribute('aria-label') ?? '');
}
/** On a touch screen the first tap asks the question and the second opens the answer. */
function ask(d: Item) {
  point(d);
  tapped = true;
  now.append(' Tap again to open.');
}
function draw() {
  for (const d of items) {
    d.el.classList.toggle('out', d.gone);
    if (!d.gone) d.el.style.transform = `translate(${(d.x - d.r).toFixed(1)}px,${(d.y - d.r).toFixed(1)}px) rotate(${d.a.toFixed(3)}rad)`;
  }
}
function run(t: number) {
  if (!running) return;
  // Slow computers draw fewer frames, so take more steps in each one.
  const n = Math.max(1, Math.min(5, Math.round((t - last) / 14)));
  last = t;
  let fast = 0;
  for (let i = 0; i < n; i++) fast = step(items, W, H, held);
  draw();
  calm = fast < 0.5 && !held ? calm + 1 : 0;
  if (calm > 50 || hero.getBoundingClientRect().bottom < 0) running = false;
  else requestAnimationFrame(run);
}
function wake() {
  calm = 0;
  if (still.matches) {
    for (let i = 0; i < 500; i++) step(items, W, H);
    for (const d of items) d.a = 0;
    draw();
  } else if (!running) {
    running = true;
    last = performance.now();
    requestAnimationFrame(run);
  }
}
/** Keeps the circles of one field and lets the rest fall away. */
export function sift(field: string) {
  if (!W) return;
  point(null);
  items.forEach((d, i) => {
    const keep = field === '' || d.fields.includes(field);
    if (keep && (d.gone || d.leaving)) drop(d, i, W, items.length);
    else if (!keep && !d.gone) {
      d.leaving = true;
      d.vy = -5 - (i % 4);
    }
  });
  wake();
}
function size() {
  W = hero.clientWidth;
  H = hero.clientHeight;
  const row = need('.row', hero);
  const room = Math.max(120, H - (row.offsetTop + row.offsetHeight) - 12);
  // Narrow pages stack higher in places, so leave more air under the buttons.
  const fill = W < 700 ? 0.46 : 0.54;
  const r = Math.min(86, Math.sqrt((W * room * fill) / (items.length * Math.PI)));
  for (const d of items) {
    d.r = r * d.k;
    d.el.style.setProperty('--d', `${(d.r * 2).toFixed(1)}px`);
  }
}

// A phone can hand a tap to a circle the finger only came close to, so listen for touch on the whole page.
let touch = matchMedia('(hover: none)').matches;
addEventListener('pointerdown', (e) => { touch = e.pointerType === 'touch'; }, true);

for (const d of items) {
  const { el } = d;
  let start: { x: number; y: number; dx: number; dy: number } | null = null, moved = false;
  el.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch' && !held) point(d); });
  el.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch' && !held) leaving = setTimeout(point, 160, null); });
  el.addEventListener('focus', () => { if (el.matches(':focus-visible')) point(d); });
  el.addEventListener('blur', () => { leaving = setTimeout(point, 60, null); });
  el.addEventListener('dragstart', (e) => e.preventDefault());
  el.addEventListener('pointerdown', (e) => {
    moved = false;
    if (e.pointerType === 'touch' || still.matches || e.button) return;
    start = { x: e.clientX, y: e.clientY, dx: d.x - e.clientX, dy: d.y - e.clientY };
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', (e) => {
    if (!start || (!moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 7)) return;
    moved = true;
    held = d;
    const x = Math.max(d.r, Math.min(W - d.r, e.clientX + start.dx)), y = Math.min(H - d.r, e.clientY + start.dy);
    d.vx = d.vx * 0.5 + (x - d.x) * 0.5;
    d.vy = d.vy * 0.5 + (y - d.y) * 0.5;
    d.x = x;
    d.y = y;
    wake();
  });
  const release = () => {
    start = null;
    if (held !== d) return;
    held = null;
    d.vx = Math.max(-28, Math.min(28, d.vx));
    d.vy = Math.max(-28, Math.min(28, d.vy));
    point(null);
    wake();
  };
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);
  el.addEventListener('click', (e) => {
    if (moved) {
      e.preventDefault();
      moved = false;
    } else if (touch && e.detail && !(tapped && up === d)) {
      e.preventDefault();
      ask(d);
    }
  });
}
hero.addEventListener('click', (e) => {
  const on = e.target as Element;
  if (on.closest('.pile a')) return;
  if (!tapped || !up) return point(null);
  // The second tap can land anywhere but the buttons. A near miss on another circle still counts as that circle.
  if (on.closest('.row')) return;
  const box = hero.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
  const near = items.find((d) => !d.gone && Math.hypot(d.x - x, d.y - y) < d.r + 10);
  if (near && near !== up) ask(near);
  else location.assign(up.el.href);
});
// Coming back from a project starts fresh.
addEventListener('pageshow', (e) => { if (e.persisted) point(null); });
// In a background tab or after a long scroll the pile sleeps. Wake it only if something is still in the air.
new IntersectionObserver(([e]) => { if (e.isIntersecting && W && calm <= 50) wake(); }).observe(hero);

let width = 0;
function lay() {
  figures();
  if (innerWidth === width && W && hero.clientHeight === H) return;
  const first = !W;
  width = innerWidth;
  reprint();
  size();
  if (first) items.forEach((d, i) => { drop(d, i, W, items.length); });
  wake();
}
ready.then(() => {
  reprint({ font: true });
  lay();
  addEventListener('resize', lay);
  // Phone toolbars change the height without a resize event, and the floor has to follow.
  new ResizeObserver(lay).observe(hero);
});
// A font that lands after the first layout changes every width, so measure again.
const remeasure = () => {
  if (!W) return;
  reprint({ font: true });
  figures();
};
document.fonts.ready.then(() => requestAnimationFrame(remeasure));
document.fonts.addEventListener('loadingdone', remeasure);
