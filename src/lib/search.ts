/** How well a project answers a search, from 0 to 1. Every word typed has to appear somewhere. */
export function rank(name: string, search: string, keywords: string[] = []): number {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const title = name.toLowerCase(), rest = keywords.join(' ').toLowerCase();
  const starts = (text: string, w: string) => text.startsWith(w) || text.includes(` ${w}`);
  let score = 1;
  for (const w of words) {
    const s = starts(title, w) ? 1 : starts(rest, w) ? 0.7 : title.includes(w) || (w.length > 2 && rest.includes(w)) ? 0.4 : 0;
    if (!s) return 0;
    score = Math.min(score, s);
  }
  return score;
}
