import { every, need } from './dom';

const dock = need('.dock'), hero = need('.hero'), all = need('#all');
const links = every<HTMLAnchorElement>('a', dock);
const cards = every('.card');
function place() {
  dock.classList.toggle('away', hero.getBoundingClientRect().bottom > innerHeight * 0.4);
  // Cards stack, so the current one is the last whose top has passed the middle of the screen.
  const now = [...cards, all].filter((c) => c.getBoundingClientRect().top < innerHeight * 0.5).at(-1);
  for (const a of links) {
    if (now && a.hash === `#${now.id}`) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  }
}
addEventListener('scroll', place, { passive: true });
addEventListener('resize', place);
place();

/** A stacked card is already on screen, so the browser cannot scroll to it. This works out where it really sits. */
function reach(card: HTMLElement) {
  const main = card.parentElement;
  if (!main) return;
  const gap = Number.parseFloat(getComputedStyle(main).rowGap);
  let y = main.getBoundingClientRect().top + scrollY;
  for (const c of cards.slice(0, cards.indexOf(card))) y += c.offsetHeight + gap;
  scrollTo({ top: y - gap });
}
for (const a of links.filter((l) => !l.matches('.every')))
  a.addEventListener('click', (e) => {
    const card = document.querySelector<HTMLElement>(a.hash);
    if (!card || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    reach(card);
    history.replaceState(null, '', a.hash);
    card.setAttribute('tabindex', '-1');
    card.focus({ preventScroll: true });
  });
// Someone moving by keyboard can land on a card that another one covers. Bring it back into view.
for (const card of cards)
  card.addEventListener('focusin', (e) => { if (e.target !== card && (e.target as Element).matches(':focus-visible')) requestAnimationFrame(() => reach(card)); });

const seen = new IntersectionObserver((es) => {
  for (const e of es)
    if (e.isIntersecting) {
      e.target.classList.add('in');
      seen.unobserve(e.target);
    }
}, { threshold: 0.35 });
for (const c of cards) seen.observe(c);
