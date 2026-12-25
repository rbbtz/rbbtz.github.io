/** Finds one element and fails loudly if the page changed under it. */
export function need<T extends Element = HTMLElement>(selector: string, from: ParentNode = document): T {
  const el = from.querySelector<T>(selector);
  if (!el) throw new Error(`Missing ${selector}`);
  return el;
}
export const every = <T extends Element = HTMLElement>(selector: string, from: ParentNode = document) => [...from.querySelectorAll<T>(selector)];
export const still = matchMedia('(prefers-reduced-motion: reduce)');
export const ready = Promise.race([document.fonts.load('720 40px "Google Sans Flex"').catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
