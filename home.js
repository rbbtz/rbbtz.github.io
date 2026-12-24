/* The page works without this file. It adds the field filter, an eye that follows the pointer and a dock that knows where you are. */
(() => {
  const dock = document.querySelector('.dock');
  const links = [...dock.querySelectorAll('a')];
  const cards = [...document.querySelectorAll('.card')];
  const beads = document.querySelector('.beads');
  const all = document.querySelector('#all');
  const place = () => {
    dock.classList.toggle('away', beads.getBoundingClientRect().bottom > 40);
    // Cards stack, so the current one is the last whose top has passed the middle of the screen.
    const now = [...cards, all].filter((c) => c.getBoundingClientRect().top < innerHeight * 0.5).at(-1);
    for (const a of links) {
      if (now && a.hash === `#${now.id}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  };
  addEventListener('scroll', place, { passive: true });
  addEventListener('resize', place);
  place();

  // A stacked card is already on screen, so a plain link would not move the page. Work out where it really sits.
  for (const a of document.querySelectorAll('.beads a, .dock a:not(.every)'))
    a.addEventListener('click', (e) => {
      const card = document.querySelector(a.hash);
      if (!card || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      const main = card.parentElement;
      const gap = Number.parseFloat(getComputedStyle(main).rowGap);
      let y = main.getBoundingClientRect().top + scrollY;
      for (const c of cards.slice(0, cards.indexOf(card))) y += c.offsetHeight + gap;
      scrollTo({ top: y - gap });
      history.replaceState(null, '', a.hash);
      card.setAttribute('tabindex', '-1');
      card.focus({ preventScroll: true });
    });

  const still = matchMedia('(prefers-reduced-motion: reduce)');

  // Sort the wall by field. Where the browser can, tiles glide to their new places.
  const wall = all.querySelector('.wall');
  const tiles = [...wall.querySelectorAll('.tile[data-f]')];
  const buttons = [...all.querySelectorAll('.pick button')];
  const count = document.querySelector('#count');
  all.querySelector('.pick').hidden = false;
  const show = (field) => {
    let shown = 0;
    for (const t of tiles) {
      t.hidden = field !== '' && !t.dataset.f.split(' ').includes(field);
      if (!t.hidden) shown++;
    }
    wall.classList.toggle('picked', field !== '');
    for (const b of buttons) {
      const on = b.dataset.f === field;
      b.setAttribute('aria-pressed', String(on));
      if (on) b.parentElement.scrollLeft = b.offsetLeft - b.parentElement.offsetLeft - 60;
    }
    count.textContent = `${shown} projects shown`;
  };
  for (const b of buttons)
    b.addEventListener('click', () => {
      if (!document.startViewTransition || still.matches) return show(b.dataset.f);
      const name = (on) => tiles.forEach((t, i) => { t.style.viewTransitionName = on ? `tile-${i}` : ''; });
      name(true);
      document.startViewTransition(() => show(b.dataset.f)).finished.finally(() => name(false));
    });
  for (const a of document.querySelectorAll('.fields a')) a.addEventListener('click', () => show(a.dataset.f));

  const pupils = [...document.querySelectorAll('.pupil')];
  addEventListener('pointermove', (e) => {
    if (still.matches || e.pointerType === 'touch') return;
    for (const p of pupils) {
      const b = p.ownerSVGElement.getBoundingClientRect();
      if (!b.width) continue;
      const [x, y] = [e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2];
      const d = Math.hypot(x, y) || 1;
      const reach = Math.min(1, d / 300);
      p.style.translate = `${(x / d) * 18 * reach}px ${(y / d) * 8 * reach}px`;
    }
  });
})();
