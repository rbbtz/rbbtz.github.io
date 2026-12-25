/**
 * The dock on every project page: home, notes, search and the next project.
 * It is a web component, so thirty pages with thirty stylesheets cannot restyle it.
 * React and the search box load only when someone asks for them.
 */
declare const PROJECTS: { id: string; name: string }[];
export type Ask = { view: 'search' } | { view: 'notes'; id: string };

const CSS = `
:host { all: initial; position: fixed; z-index: 2147483000; inset: auto 0 max(14px, env(safe-area-inset-bottom)); display: grid; place-items: center; pointer-events: none; font: 600 16px/1 "Portfolio Sans", "Google Sans Flex", system-ui, sans-serif; }
nav { pointer-events: auto; display: flex; gap: 4px; padding: 6px; border-radius: 99px; background: #fff; color: #253122; box-shadow: 0 0 0 1px #0002, 0 10px 34px #0003; transition: translate .5s cubic-bezier(.2, 1.2, .3, 1), visibility .5s; }
nav.away { translate: 0 110px; visibility: hidden; }
a, button { all: unset; box-sizing: border-box; display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 16px; border-radius: 99px; cursor: pointer; white-space: nowrap; transition: border-radius .35s, background .2s; }
a:hover, button:hover { background: #edefe8; border-radius: 14px; }
:is(a, button):focus-visible { outline: 3px solid #253122; outline-offset: 2px; }
svg { width: 24px; height: 24px; flex: none; }
.next { background: #253122; color: #fff; }
.next:hover { background: #437742; }
kbd { font: inherit; font-weight: 430; opacity: .75; }
@media (max-width: 480px) { :host { font-size: 15px; } a, button { padding: 0 13px; } kbd { display: none; } }
@media (max-width: 340px) { a, button { padding: 0 10px; } .home svg { display: none; } }
@media (prefers-reduced-motion: reduce) { nav, a, button { transition: none; } }
`;
const HOME = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="28" cy="28" r="21" fill="#f48067"/><circle cx="72" cy="28" r="21" fill="#253122"/><circle cx="28" cy="72" r="21" fill="#a5c8d1"/><circle cx="72" cy="72" r="21" fill="#437742"/></svg>';
const here = PROJECTS.findIndex((p) => location.pathname.startsWith(`/${p.id}/`));
// The memo is not a project, but it still needs a way home.
const plain = here < 0 && location.pathname.startsWith('/memo/');
const mac = /Mac|iP(hone|ad)/.test(navigator.platform);
export const KEY = mac ? '\u2318K' : 'Ctrl K';

let panel: Promise<typeof import('./panel')> | undefined;
const load = () => {
  panel ??= import('./panel');
  return panel;
};
async function ask(want: Ask) {
  try {
    (await load()).open(want);
  } catch {
    panel = undefined;
    // Without a connection the search box may be missing. The home page always works.
    if (want.view === 'search' && here >= 0) location.href = '/#all';
  }
}

class Shell extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot || (here < 0 && !plain) || window.top !== window) return;
    const root = this.attachShadow({ mode: 'open' });
    const next = PROJECTS[(here + 1) % PROJECTS.length];
    root.innerHTML = `<style>${CSS}</style><nav aria-label="Portfolio"><a class="home" href="/">${HOME}Home</a>${plain ? '' : '<button type="button" data-view="notes" aria-haspopup="dialog">Notes</button>'}<button type="button" data-view="search" aria-haspopup="dialog" aria-keyshortcuts="${mac ? 'Meta' : 'Control'}+K">Search <kbd aria-hidden="true">${KEY}</kbd></button>${plain ? '' : `<a class="next" href="/${next.id}/" aria-label="Next project, ${next.name}">Next</a>`}</nav>`;
    const nav = root.querySelector('nav') as HTMLElement;
    for (const b of root.querySelectorAll<HTMLButtonElement>('button')) {
      b.addEventListener('pointerenter', load, { once: true });
      b.addEventListener('click', () => ask(b.dataset.view === 'notes' ? { view: 'notes', id: PROJECTS[here].id } : { view: 'search' }));
    }
    // Step aside while someone reads down the page, and come back when they turn around.
    let y = scrollY;
    addEventListener('scroll', () => {
      const down = scrollY > y + 6, end = scrollY + innerHeight > document.documentElement.scrollHeight - 120;
      if (Math.abs(scrollY - y) > 6) {
        nav.classList.toggle('away', down && !end && scrollY > 80);
        y = scrollY;
      }
    }, { passive: true });
    this.addEventListener('focusin', () => nav.classList.remove('away'));
  }
}
customElements.define('portfolio-shell', Shell);

const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
addEventListener('keydown', (e) => {
  if ((e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing(e.composedPath()[0]) && here < 0)) {
    e.preventDefault();
    ask({ view: 'search' });
  }
});
const start = () => {
  document.body.append(document.createElement('portfolio-shell'));
  for (const b of document.querySelectorAll<HTMLElement>('[data-search]')) {
    b.hidden = false;
    const k = b.querySelector('kbd');
    if (k) k.textContent = matchMedia('(hover: hover)').matches ? KEY : '';
    b.addEventListener('pointerenter', load, { once: true });
    b.addEventListener('click', () => ask({ view: 'search' }));
  }
  for (const b of document.querySelectorAll<HTMLElement>('[data-notes]')) {
    b.addEventListener('pointerenter', load, { once: true });
    b.addEventListener('click', () => ask({ view: 'notes', id: b.dataset.notes ?? '' }));
  }
};
if (document.body) start();
else addEventListener('DOMContentLoaded', start);
