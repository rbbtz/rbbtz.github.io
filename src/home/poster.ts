import { type Fit, fit, STEPS, stretch } from '../lib/fit';
import { every, need } from './dom';

const drawer = document.createElement('div');
drawer.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;overflow:hidden;visibility:hidden';
drawer.setAttribute('aria-hidden', 'true');
const ruler = document.createElement('span');
ruler.style.cssText = 'display:inline-block;white-space:nowrap;font-size:100px';
drawer.append(ruler);
document.body.append(drawer);

const known = new Map<string, number[]>();
function measure(text: string, weight = '720', spacing = '-.02em'): number[] {
  const key = weight + spacing + text;
  let m = known.get(key);
  if (!m) {
    ruler.textContent = text;
    ruler.style.fontWeight = weight;
    ruler.style.letterSpacing = spacing;
    m = STEPS.map((w) => {
      ruler.style.fontStretch = `${w}%`;
      return ruler.getBoundingClientRect().width / 100;
    });
    known.set(key, m);
  }
  return m;
}

/** The real width of a line at 100px. Between the measured steps the font does not grow in a straight line. */
function exact(text: string, stretch: number): number {
  ruler.textContent = text;
  ruler.style.fontWeight = '720';
  ruler.style.letterSpacing = '-.02em';
  ruler.style.fontStretch = `${stretch.toFixed(1)}%`;
  return ruler.getBoundingClientRect().width / 100;
}

const poster = need('.poster');
export const title = need('h1').textContent?.trim() ?? '';
const cache = new Map<string, Fit>();
let shown = '';
/** Sets a sentence as large as the poster allows. */
export function print(text: string) {
  if (text === shown) return;
  shown = text;
  const l = cache.get(text) ?? fit(text, poster.clientWidth, poster.clientHeight, measure);
  cache.set(text, l);
  const widest = Math.max(...l.lines.map((line, i) => exact(line, l.widths[i])));
  poster.style.fontSize = `${Math.min(l.size, (poster.clientWidth - 1) / widest)}px`;
  poster.replaceChildren(...l.lines.map((line, i) => {
    const b = document.createElement('b');
    b.textContent = line;
    b.style.setProperty('--w', `${l.widths[i].toFixed(1)}%`);
    return b;
  }));
}
/** Stretches the big figure on each card to the width of its column. */
export function figures() {
  for (const el of every('.num')) {
    const m = measure(el.textContent ?? '', '740', '-.03em');
    const size = Math.min(el.clientHeight / 0.8, el.clientWidth / m[0]);
    el.style.fontSize = `${size}px`;
    el.style.setProperty('--w', `${stretch(m, (el.clientWidth - 2) / size).toFixed(1)}%`);
  }
}
export function reprint({ font = false } = {}) {
  if (font) known.clear();
  cache.clear();
  const text = shown || title;
  shown = '';
  print(text);
}
