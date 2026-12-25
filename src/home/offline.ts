import { need } from './dom';

// Take it offline. sw.js answers when the network cannot, and this fills its shelf.
const button = need<HTMLButtonElement>('#save'), say = need('#offline-say');
const FONTS = 'fonts.googleapis.com';
interface Shelf { mb: number; files: string[] }
const remember = (v?: string) => {
  try {
    if (v) localStorage.setItem('offline', v);
    return localStorage.getItem('offline');
  } catch {
    return null;
  }
};
const shelf = async (init?: RequestInit): Promise<Shelf> => (await fetch('/offline.json', init)).json();

async function fill(): Promise<number> {
  const { files } = await shelf({ cache: 'no-cache' });
  const store = await caches.open('portfolio');
  const jobs = new Set([...files, '/offline.json'].map((f) => new URL(f, location.origin).href));
  // Read each page as it is today, in case a project has changed since the list was made.
  await Promise.all(files.filter((f) => f.endsWith('/') || f.endsWith('.html')).map(async (f) => {
    const url = new URL(f, location.origin).href;
    const page = new DOMParser().parseFromString(await (await fetch(url)).text(), 'text/html');
    for (const el of page.querySelectorAll('script[src], link[rel="stylesheet"], link[rel="modulepreload"], link[rel="preload"], img[src]')) {
      const at = new URL(el.getAttribute('src') ?? el.getAttribute('href') ?? '', url);
      if (at.origin === location.origin || at.hostname === FONTS) jobs.add(at.href);
    }
  }));
  const queue = [...jobs];
  let done = 0, missed = 0;
  const grab = async (url: string) => {
    const r = await fetch(url, { cache: 'no-cache', mode: 'cors' });
    if (!r.ok) throw new Error(url);
    if (new URL(url).hostname === FONTS)
      for (const face of (await r.clone().text()).split('@font-face').slice(1))
        if (!face.includes('unicode-range') || face.includes('U+0000'))
          for (const [, file] of face.matchAll(/url\((https:[^)]+)\)/g))
            if (!jobs.has(file)) {
              jobs.add(file);
              queue.push(file);
            }
    await store.put(url, r);
  };
  const worker = async () => {
    for (let url = queue.shift(); url; url = queue.shift()) {
      await grab(url).catch(() => grab(url as string)).catch(() => {
        missed++;
        console.warn('Not saved:', url);
      });
      done++;
      button.textContent = `${Math.floor((done / jobs.size) * 100)}%`;
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  return missed;
}
function rest() {
  const had = remember();
  button.disabled = false;
  button.textContent = had ? 'Save again' : 'Save';
  if (had) say.textContent = 'Saved on this device. All thirty projects open without internet.';
}
if ('serviceWorker' in navigator && 'caches' in window && location.protocol !== 'file:') {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
  shelf().then((l) => { if (!remember()) say.textContent = `Save all thirty projects to this device and open them without internet. About ${l.mb} MB.`; }).catch(() => {});
  button.hidden = false;
  rest();
  button.addEventListener('click', async () => {
    button.disabled = true;
    button.textContent = '0%';
    try {
      const missed = await fill();
      navigator.storage?.persist?.().catch(() => {});
      if (missed) throw new Error('missed');
      remember('yes');
      rest();
    } catch {
      rest();
      say.textContent = navigator.onLine ? 'Some files did not arrive. Save again to finish.' : 'There is no connection right now. Try again online.';
    }
  });
}
