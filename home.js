/* The page works without this file. It adds the falling pile, the stretching type, the field filter and a dock that knows where you are. */
(() => {
  const dock = document.querySelector('.dock');
  const links = [...dock.querySelectorAll('a')];
  const cards = [...document.querySelectorAll('.card')];
  const hero = document.querySelector('.hero');
  const all = document.querySelector('#all');
  const place = () => {
    dock.classList.toggle('away', hero.getBoundingClientRect().bottom > innerHeight * 0.4);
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
  for (const a of document.querySelectorAll('.dock a:not(.every)'))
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
  const buttons = [...document.querySelectorAll('.pick button')];
  const count = document.querySelector('#count');
  for (const p of document.querySelectorAll('.pick')) p.hidden = false;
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
    sift(field);
  };
  for (const b of buttons)
    b.addEventListener('click', () => {
      if (!document.startViewTransition || still.matches || hero.contains(b)) return show(b.dataset.f);
      const name = (on) => tiles.forEach((t, i) => { t.style.viewTransitionName = on ? `tile-${i}` : ''; });
      name(true);
      document.startViewTransition(() => show(b.dataset.f)).finished.finally(() => name(false));
    });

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

  // Stretching type. Measure a line at six widths, then find the width that fills the space.
  const STEPS = [25, 50, 75, 100, 125, 151];
  const ruler = document.createElement('span');
  const drawer = document.createElement('div');
  drawer.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;overflow:hidden;visibility:hidden';
  drawer.setAttribute('aria-hidden', 'true');
  ruler.style.cssText = 'display:inline-block;white-space:nowrap;font-size:100px';
  drawer.append(ruler);
  document.body.append(drawer);
  const known = new Map();
  const widths = (text, weight, spacing) => {
    const key = `${weight}${spacing}${text}`;
    if (!known.has(key)) {
      ruler.textContent = text;
      ruler.style.fontWeight = weight;
      ruler.style.letterSpacing = spacing;
      known.set(key, STEPS.map((w) => {
        ruler.style.fontStretch = `${w}%`;
        return ruler.getBoundingClientRect().width / 100;
      }));
    }
    return known.get(key);
  };
  const stretch = (m, need) => {
    if (need <= m[0]) return 25;
    for (let i = 1; i < m.length; i++)
      if (need <= m[i]) return STEPS[i - 1] + ((need - m[i - 1]) / (m[i] - m[i - 1])) * (STEPS[i] - STEPS[i - 1]);
    return 151;
  };
  const splits = (words, n) => {
    if (n === 1) return [[words.join(' ')]];
    const out = [];
    for (let i = 1; i <= words.length - n + 1; i++)
      for (const rest of splits(words.slice(i), n - 1)) out.push([words.slice(0, i).join(' '), ...rest]);
    return out;
  };
  const LEAD = 0.94;
  const layout = (text, W, H) => {
    const words = text.split(' ');
    let best = null;
    for (let n = 1; n <= Math.min(5, words.length); n++)
      for (const lines of splits(words, n)) {
        const m = lines.map((l) => widths(l, 720, '-.02em'));
        const size = Math.min(H / (n * LEAD), ...m.map((x) => W / x[0]));
        const filled = m.map((x) => Math.min(W, x[5] * size));
        const score = filled.reduce((a, b) => a + b * size, 0) - filled.reduce((a, b) => a + (W - b) * size, 0) * 0.6;
        if (!best || score > best.score) best = { score, size, lines, w: m.map((x) => stretch(x, W / size)) };
      }
    return best;
  };
  const poster = hero.querySelector('.poster');
  const title = hero.querySelector('h1').textContent;
  const cache = new Map();
  let shownText = '';
  const print = (text) => {
    if (text === shownText) return;
    shownText = text;
    if (!cache.has(text)) cache.set(text, layout(text, poster.clientWidth, poster.clientHeight));
    const l = cache.get(text);
    poster.style.fontSize = `${l.size}px`;
    poster.replaceChildren(...l.lines.map((line, i) => {
      const b = document.createElement('b');
      b.textContent = line;
      b.style.setProperty('--w', `${l.w[i].toFixed(1)}%`);
      return b;
    }));
  };
  const figures = () => {
    for (const el of document.querySelectorAll('.num')) {
      const m = widths(el.textContent, 740, '-.03em');
      const size = Math.min(el.clientHeight / 0.8, el.clientWidth / m[0]);
      el.style.fontSize = `${size}px`;
      el.style.setProperty('--w', `${stretch(m, (el.clientWidth - 2) / size).toFixed(1)}%`);
    }
  };
  const seen = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
  }, { threshold: 0.35 });
  for (const c of cards) seen.observe(c);

  // The pile. Thirty circles, gravity and a floor.
  const now = hero.querySelector('.now');
  const pile = hero.querySelector('.pile');
  const discs = [...pile.querySelectorAll('a')].map((el, i) => ({ el, f: el.dataset.f.split(' '), k: 0.86 + ((i * 37) % 30) / 100, x: 0, y: 0, vx: 0, vy: 0, a: 0, r: 40, out: false }));
  let W = 0, H = 0, held = null, calm = 0, running = false;
  let hover = null, leaving = 0;
  const point = (d) => {
    clearTimeout(leaving);
    if (hover === d) return;
    hover?.el.classList.remove('up');
    hover = d;
    if (!d) { hero.removeAttribute('data-g'); print(title); return; }
    d.el.classList.add('up');
    hero.dataset.g = d.el.dataset.g;
    const b = document.createElement('b');
    b.textContent = `${d.el.dataset.n}. `;
    now.replaceChildren(b, d.el.dataset.a);
    print(d.el.getAttribute('aria-label'));
  };
  const drawPile = () => { for (const d of discs) if (!d.gone) d.el.style.transform = `translate(${(d.x - d.r).toFixed(1)}px,${(d.y - d.r).toFixed(1)}px) rotate(${d.a.toFixed(3)}rad)`; };
  const step = () => {
    let fast = 0;
    for (const d of discs) {
      if (d.gone || d === held) continue;
      d.vy += 0.55;
      d.vx *= 0.995;
      d.px = d.x; d.py = d.y;
      d.x += d.vx; d.y += d.vy;
    }
    for (let it = 0; it < 7; it++) {
      for (let i = 0; i < discs.length; i++) {
        const p = discs[i];
        if (p.gone || p.out) continue;
        for (let j = i + 1; j < discs.length; j++) {
          const q = discs[j];
          if (q.gone || q.out) continue;
          const dx = q.x - p.x, dy = q.y - p.y, min = p.r + q.r + 1;
          const dd = dx * dx + dy * dy;
          if (dd >= min * min || dd === 0) continue;
          const l = Math.sqrt(dd), push = (min - l) / l;
          const wp = p === held ? 0 : q === held ? 1 : 0.5;
          p.x -= dx * push * wp; p.y -= dy * push * wp;
          q.x += dx * push * (1 - wp); q.y += dy * push * (1 - wp);
        }
      }
      for (const d of discs) {
        if (d.gone) continue;
        d.x = Math.max(d.r + 2, Math.min(W - d.r - 2, d.x));
        if (!d.out && d.y > H - d.r - 4) d.y = H - d.r - 4;
      }
    }
    for (const d of discs) {
      if (d.gone || d === held) continue;
      // Speed comes from where each disc really went, with a little lost in every knock.
      const free = d.vy;
      d.vx = (d.x - d.px) * 0.985;
      d.vy = d.y - d.py;
      d.vy = Math.max(d.vy, Math.min(free, 0) - 7);
      d.vx = Math.max(-16, Math.min(16, d.vx));
      if (free > 5 && d.vy < free * 0.5) d.vy = -free * 0.22;
      const s = Math.abs(d.vx) + Math.abs(d.vy);
      if (s < 0.35) { d.vx *= 0.6; d.vy *= 0.6; }
      d.a = (d.a + d.vx / d.r) * 0.985;
      if (s > fast) fast = s;
      if (d.out && d.y > H + d.r * 2) { d.gone = true; d.el.classList.add('out'); }
    }
    return fast;
  };
  let last = 0;
  const run = (t) => {
    if (!running) return;
    // Slow computers draw fewer frames, so take more steps in each one.
    const n = Math.max(1, Math.min(5, Math.round((t - last) / 14)));
    last = t;
    let fast = 0;
    for (let i = 0; i < n; i++) fast = step();
    drawPile();
    calm = fast < 0.5 && !held ? calm + 1 : 0;
    if (calm > 50 || hero.getBoundingClientRect().bottom < 0) { running = false; return; }
    requestAnimationFrame(run);
  };
  const wake = () => {
    calm = 0;
    if (still.matches) { for (let i = 0; i < 500; i++) step(); for (const d of discs) d.a = 0; drawPile(); return; }
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(run); }
  };
  const size = () => {
    W = hero.clientWidth;
    H = hero.clientHeight;
    const pick = hero.querySelector('.pick');
    const room = Math.max(120, H - (pick.offsetTop + pick.offsetHeight) - 12);
    const r = Math.min(86, Math.sqrt((W * room * 0.6) / (30 * Math.PI)));
    for (const d of discs) { d.r = r * d.k; d.el.style.setProperty('--d', `${(d.r * 2).toFixed(1)}px`); }
  };
  const drop = (d, i) => {
    d.gone = false; d.out = false;
    d.el.classList.remove('out');
    // Enter in loose rows, far enough apart that nobody starts inside a neighbor.
    const pitch = d.r / d.k * 2.5, cols = Math.max(3, Math.floor(W / pitch)), k = (i * 17) % 30, row = Math.floor(k / cols);
    d.x = ((k % cols) + 0.5 + (row % 2 ? 0.16 : -0.16)) * (W / cols);
    d.y = -d.r * 1.3 - row * pitch - (i % 3) * 6;
    d.vx = ((i % 5) - 2) * 0.8; d.vy = 0; d.a = ((i % 7) - 3) * 0.5;
  };
  function sift(field) {
    if (!W) return;
    point(null);
    discs.forEach((d, i) => {
      const keep = field === '' || d.f.includes(field);
      if (keep && (d.gone || d.out)) drop(d, i);
      else if (!keep && !d.gone) { d.out = true; d.vy = -5 - (i % 4); }
    });
    wake();
  }
  for (const d of discs) {
    let start = null, moved = false, touch = false, was = null;
    d.el.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch' && !held) point(d); });
    d.el.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch' && !held) leaving = setTimeout(() => point(null), 160); });
    d.el.addEventListener('focus', () => { if (d.el.matches(':focus-visible')) point(d); });
    d.el.addEventListener('blur', () => { leaving = setTimeout(() => point(null), 60); });
    d.el.addEventListener('dragstart', (e) => e.preventDefault());
    d.el.addEventListener('pointerdown', (e) => {
      touch = e.pointerType === 'touch';
      was = hover;
      moved = false;
      if (touch || still.matches || e.button) return;
      start = { x: e.clientX, y: e.clientY, dx: d.x - e.clientX, dy: d.y - e.clientY };
      d.el.setPointerCapture(e.pointerId);
    });
    d.el.addEventListener('pointermove', (e) => {
      if (!start) return;
      if (!moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 7) return;
      moved = true;
      held = d;
      const x = Math.max(d.r, Math.min(W - d.r, e.clientX + start.dx)), y = Math.min(H - d.r, e.clientY + start.dy);
      d.vx = d.vx * 0.5 + (x - d.x) * 0.5; d.vy = d.vy * 0.5 + (y - d.y) * 0.5;
      d.x = x; d.y = y;
      wake();
    });
    const release = () => {
      start = null;
      if (held !== d) return;
      held = null;
      d.vx = Math.max(-28, Math.min(28, d.vx)); d.vy = Math.max(-28, Math.min(28, d.vy));
      point(null);
      wake();
    };
    d.el.addEventListener('pointerup', release);
    d.el.addEventListener('pointercancel', release);
    d.el.addEventListener('click', (e) => {
      if (moved) { e.preventDefault(); moved = false; return; }
      // On a touch screen the first tap asks the question and the second opens the answer.
      if (touch && was !== d) { e.preventDefault(); point(d); now.append(' Tap again to open.'); }
    });
  }
  hero.addEventListener('click', (e) => { if (!e.target.closest('.pile a')) point(null); });
  // In a background tab or after a long scroll the pile sleeps. Wake it only if something is still in the air.
  new IntersectionObserver(([e]) => { if (e.isIntersecting && W && calm <= 50) wake(); }).observe(hero);

  let lastW = 0;
  const fit = () => {
    figures();
    if (innerWidth === lastW && W && Math.abs(hero.clientHeight - H) < 90) return;
    const first = !W;
    lastW = innerWidth;
    cache.clear();
    const text = shownText || title;
    shownText = '';
    print(text);
    size();
    if (first) discs.forEach(drop);
    wake();
  };
  const ready = Promise.race([document.fonts.load('720 40px "Google Sans Flex"').catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
  ready.then(() => { known.clear(); fit(); addEventListener('resize', fit); });
  document.fonts.ready.then(() => { known.clear(); cache.clear(); if (W) { const t = shownText; shownText = ''; print(t); figures(); } });

  // Take it offline. sw.js answers when the network cannot; this fills its shelf.
  const saveButton = document.querySelector('#save');
  const say = document.querySelector('#offline-say');
  const remember = (v) => { try { if (v) localStorage.setItem('offline', v); return localStorage.getItem('offline'); } catch { return null; } };
  const fetchAll = async () => {
    const list = await (await fetch('/offline.json', { cache: 'no-cache' })).json();
    const store = await caches.open('portfolio');
    list.files.push('/offline.json');
    const jobs = new Set(list.files.map((f) => new URL(f, location.origin).href));
    // Read each page as it is today, in case a project has changed since the list was made.
    await Promise.all(list.files.filter((f) => f.endsWith('/') || f.endsWith('.html')).map(async (f) => {
      const url = new URL(f, location.origin).href;
      const page = new DOMParser().parseFromString(await (await fetch(url)).text(), 'text/html');
      for (const el of page.querySelectorAll('script[src], link[rel="stylesheet"], link[rel="modulepreload"], link[rel="preload"], img[src]')) {
        const at = new URL(el.getAttribute('src') || el.getAttribute('href'), url);
        if (at.origin === location.origin || at.hostname === 'fonts.googleapis.com') jobs.add(at.href);
      }
    }));
    const queue = [...jobs];
    let done = 0, missed = 0;
    const grab = async (url) => {
      const r = await fetch(url, { cache: 'no-cache', mode: 'cors' });
      if (!r.ok) throw new Error(url);
      if (new URL(url).hostname === 'fonts.googleapis.com') {
        const css = await r.clone().text();
        for (const block of css.split('@font-face').slice(1))
          if (!block.includes('unicode-range') || block.includes('U+0000')) for (const m of block.matchAll(/url\((https:[^)]+)\)/g)) if (!jobs.has(m[1])) { jobs.add(m[1]); queue.push(m[1]); }
      }
      await store.put(url, r);
    };
    const worker = async () => {
      while (queue.length) {
        const url = queue.shift();
        try { await grab(url); } catch { try { await grab(url); } catch { missed++; console.warn('Not saved:', url); } }
        done++;
        saveButton.textContent = `${Math.floor((done / jobs.size) * 100)}%`;
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
    return missed;
  };
  if ('serviceWorker' in navigator && 'caches' in window && location.protocol !== 'file:') {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
    const rest = () => {
      const had = remember();
      saveButton.disabled = false;
      saveButton.textContent = had ? 'Save again' : 'Save';
      if (had) say.textContent = 'Saved on this device. All thirty projects open without internet.';
    };
    fetch('/offline.json').then((r) => r.json()).then((l) => {
      if (!remember()) say.textContent = `Save all thirty projects to this device and open them without internet. About ${l.mb} MB.`;
    }).catch(() => {});
    saveButton.hidden = false;
    rest();
    saveButton.addEventListener('click', async () => {
      saveButton.disabled = true;
      saveButton.textContent = '0%';
      try {
        const missed = await fetchAll();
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
})();
