import { every, need, still } from './dom';
import { sift } from './pile';

// Sorts the wall by field. Where the browser can, tiles glide to their new places.
const hero = need('.hero'), wall = need('.wall'), count = need('#count');
const tiles = every('.tile[data-f]', wall);
const buttons = every<HTMLButtonElement>('.pick button');
for (const p of every('.pick')) p.hidden = false;

function show(field: string) {
  let shown = 0;
  for (const t of tiles) {
    t.hidden = field !== '' && !(t.dataset.f ?? '').split(' ').includes(field);
    if (!t.hidden) shown++;
  }
  wall.classList.toggle('picked', field !== '');
  for (const b of buttons) {
    const on = b.dataset.f === field;
    b.setAttribute('aria-pressed', String(on));
    if (on && b.parentElement) b.parentElement.scrollLeft = b.offsetLeft - b.parentElement.offsetLeft - 60;
  }
  count.textContent = `${shown} projects shown`;
  sift(field);
}
for (const b of buttons)
  b.addEventListener('click', () => {
    const field = b.dataset.f ?? '';
    if (!document.startViewTransition || still.matches || hero.contains(b)) return show(field);
    const name = (on: boolean) => tiles.forEach((t, i) => { t.style.viewTransitionName = on ? `tile-${i}` : ''; });
    name(true);
    document.startViewTransition(() => show(field)).finished.finally(() => name(false));
  });

const pupils = every<SVGElement>('.pupil');
addEventListener('pointermove', (e) => {
  if (still.matches || e.pointerType === 'touch') return;
  for (const p of pupils) {
    const b = p.closest('svg')?.getBoundingClientRect();
    if (!b?.width) continue;
    const x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2, d = Math.hypot(x, y) || 1, reach = Math.min(1, d / 300);
    p.style.translate = `${(x / d) * 18 * reach}px ${(y / d) * 8 * reach}px`;
  }
});
