import { bySize, cheapest, cost, count, fromCloud } from './core.js';
import { $, asset, el, load, num, plural } from './kit.js';
const D = await load('data/scores.json'), P = D.people.length, N = D.none.length; let bar = 0.5;
// One dot per photo. Above the middle: photos with people. Below: photos without. Left to right: how sure the model was.
const dots = (() => { const place = (scores, dir) => { const bins = {}; return scores.map((s) => { const b = Math.floor(s * 125), k = (bins[b] = (bins[b] ?? 0) + 1); return { s, k, dir }; }); }; return [...place(D.people.map((p) => p[0]), 1), ...place(D.none, -1)]; })();
const tallest = [1, -1].map((d) => Math.max(...dots.filter((x) => x.dir === d && x.s >= 0.05).map((x) => x.k)));
function chart() {
  const c = $('dots'), w = c.clientWidth, h = c.clientHeight, k = Math.min(2, devicePixelRatio || 1); if (!w) return; c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.scale(k, k);
  const X = (s) => ((Math.min(s, 0.965) - 0.05) / 0.92) * (w - 30) + 15, mid = h * (tallest[0] ** 0.62 / (tallest[0] ** 0.62 + tallest[1] ** 0.62)) * 0.86 + h * 0.05, up = (mid - 26) / tallest[0] ** 0.72, down = (h - mid - 26) / tallest[1] ** 0.72, r = Math.max(1.2, w / 460);
  for (const d of dots) { if (d.s < 0.05) continue; const y = d.dir > 0 ? mid - 6 - d.k ** 0.72 * up : mid + 6 + d.k ** 0.72 * down, wrong = d.dir > 0 ? d.s < bar : d.s >= bar; g.fillStyle = wrong ? '#f48067' : d.dir > 0 ? '#a5c8d1' : '#77826f'; g.beginPath(); g.arc(X(d.s) + ((d.k * 7) % 5 - 2) * (w / 900), y, wrong ? r * 1.25 : r, 0, 7); g.fill(); }
  g.fillStyle = '#fff'; g.fillRect(X(bar) - 2, 0, 4, h); g.font = `600 ${w < 560 ? 14 : 17}px "Google Sans Flex", system-ui`; const right = bar > 0.5; g.textAlign = right ? 'right' : 'left'; const tx = X(bar) + (right ? -12 : 12); g.fillText('Someone is there', tx, 18); g.fillText('Nobody is there', tx, h - 8);
}
function draw() {
  const c = count(D, bar), one = P / c.missed; $('bar').value = Math.round(bar * 100); $('bar').setAttribute('aria-valuetext', `${Math.round(bar * 100)} percent sure`);
  $('headline').textContent = `At ${Math.round(bar * 100)}% sure, it misses ${one < 1.95 ? `${Math.round((c.missed / P) * 100)}% of people` : `1 in ${num(one)}`}`;
  $('tally').replaceChildren(el('div', {}, el('b', { text: num(c.missed) }), el('span', { text: `missed, out of ${num(P)} photos with people` })), el('div', {}, el('b', { text: num(c.alarms) }), el('span', { text: `false alarms, out of ${num(N)} photos without` })));
  chart(); price(); sizes(); boxes();
}
$('bar').addEventListener('input', (e) => { bar = Number(e.target.value) / 100; draw(); });
const JOBS = [['Stop a machine', 500, 5], ['Watch a loading dock', 50, 5], ['Count shoppers', 1, 1], ['Wake a guard at night', 40, 25]];
$('jobs').append(...JOBS.map(([t, m, a], i) => el('button', { type: 'button', class: 'btn', 'aria-pressed': String(i === 0), onclick: (e) => { for (const b of $('jobs').children) b.setAttribute('aria-pressed', b === e.currentTarget); $('miss').value = m; $('alarm').value = a; price(); }, text: t })));
$('miss').value = JOBS[0][1]; $('alarm').value = JOBS[0][2];
const val = (id) => { const v = Number($(id).value.replace(/[$,\s]/g, '')); return Number.isFinite(v) && v >= 0 ? v : null; };
let top;
function price() {
  const m = val('miss'), a = val('alarm'); $('use').disabled = m === null || a === null || (!m && !a); if ($('use').disabled) { $('best').textContent = 'Type two numbers, zero or more.'; return; }
  top = cheapest(D, m, a); const now = cost(count(D, bar), m, a);
  $('best').replaceChildren(el('b', { text: `${Math.round(top.bar * 100)}%` }), ` is the cheapest line. It misses ${num(top.missed)} and raises ${plural(top.alarms, 'false alarm')}.`, Math.abs(top.bar - bar) < 0.005 ? ' The line is there now.' : ` Your line at ${Math.round(bar * 100)}% costs ${top.v ? `${(now / top.v).toFixed(1)} times as much` : 'more'}.`);
}
$('miss').addEventListener('input', price); $('alarm').addEventListener('input', price); $('use').addEventListener('click', () => { bar = top.bar; draw(); $('dots').scrollIntoView({ block: 'center' }); });
function sizes() { $('sizes').replaceChildren(...bySize(D, bar).map((g) => { const p = g.missed / g.n; return el('div', {}, el('span', { text: g.name }), el('div', { class: 'track' }, el('i', { style: `width:${Math.max(1, p * 100)}%` })), el('b', { text: `${Math.round(p * 100)}% missed` })); })); }
// The live test.
const LIST = await load('photos/list.json'); let finder, pic, found = [], cloud = [];
$('credits').textContent = `Sample photos: ${LIST.map((p) => `${p.name} (${p.license})`).join(', ')}. `; $('credits').append(...LIST.flatMap((p, i) => [i ? ', ' : '', el('a', { href: p.link, text: `original ${i + 1}` })]));
async function start() {
  if (finder) return finder;
  $('say').textContent = 'Loading Google\'s model. It is about 20 MB the first time.';
  const { FilesetResolver, ObjectDetector } = await import(asset('./vendor/vision.mjs').startsWith('blob:') ? asset('./vendor/vision.mjs') : '../vendor/vision.mjs'); void FilesetResolver;
  finder = await ObjectDetector.createFromOptions({ wasmLoaderPath: asset('vendor/vision_wasm_internal.js'), wasmBinaryPath: asset('vendor/vision_wasm_internal.wasm') }, { baseOptions: { modelAssetPath: asset('vendor/person.tflite') }, scoreThreshold: 0.05, categoryAllowlist: ['person'], maxResults: 60, runningMode: 'IMAGE' });
  return finder;
}
async function look(src) {
  try {
    const img = new Image(); img.src = src; await img.decode(); const k = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    pic = c; found = []; cloud = []; boxes(); const f = await start(), t = performance.now(), r = f.detect(c);
    found = r.detections.map((d) => ({ score: d.categories[0].score, x: d.boundingBox.originX, y: d.boundingBox.originY, w: d.boundingBox.width, h: d.boundingBox.height })); look.ms = Math.round(performance.now() - t); boxes();
  } catch (e) { $('say').textContent = pic ? `The model did not start here. ${e.message}` : 'That file did not open as a photo. Try a JPEG or PNG.'; }
}
function boxes() {
  if (!pic) return; const c = $('view'); c.width = pic.width; c.height = pic.height; const g = c.getContext('2d'), u = Math.max(2, pic.width / 260); g.drawImage(pic, 0, 0); g.font = `700 ${Math.max(13, pic.width / 38)}px "Google Sans Flex", system-ui`;
  const put = (l, col, dash) => { for (const b of l) { const on = b.score >= bar; g.lineWidth = on ? u * 1.5 : u; g.strokeStyle = col; g.setLineDash(on ? dash : [u * 2, u * 2.5]); g.globalAlpha = on ? 1 : 0.75; g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, Math.min(b.w, b.h) / 5); g.stroke(); g.setLineDash([]); if (on || b.score > bar - 0.25) { const t = `${Math.round(b.score * 100)}%`, w = g.measureText(t).width + u * 5, hh = pic.width / 26, y = Math.max(0, b.y - hh - u); g.fillStyle = col; g.beginPath(); g.roundRect(b.x, y, w, hh, hh / 2); g.fill(); g.fillStyle = '#253122'; g.fillText(t, b.x + u * 2.5, y + hh * 0.74); } g.globalAlpha = 1; } };
  put(found.filter((b) => b.score >= Math.min(bar, 0.12)), '#f48067', []); put(cloud, '#f5ecc2', []);
  if (look.ms) { const on = found.filter((b) => b.score >= bar).length, off = found.filter((b) => b.score < bar && b.score >= Math.min(bar, 0.12)).length; $('say').textContent = `${on ? `It would speak up for ${plural(on, 'person', 'people')}.` : 'It would stay quiet.'}${off ? ` It has ${plural(off, 'weaker guess', 'weaker guesses')}, drawn with dashes.` : ''} It took ${look.ms < 1000 ? 'less than a second' : `${(look.ms / 1000).toFixed(1)} seconds`}.${cloud.length ? ` Cloud Vision found ${plural(cloud.length, 'person', 'people')}, in yellow.` : ''}`; }
}
$('samples').append(...LIST.map((p, i) => el('button', { type: 'button', class: 'btn', 'aria-pressed': 'false', onclick: (e) => { for (const b of $('samples').children) b.setAttribute('aria-pressed', b === e.currentTarget); look(asset(`photos/${p.file}`)); }, text: p.name })));
$('file').addEventListener('change', (e) => { const f = e.target.files[0]; if (!f) return; for (const b of $('samples').children) b.setAttribute('aria-pressed', 'false'); look(URL.createObjectURL(f)); e.target.value = ''; });
$('cloud').addEventListener('click', async () => {
  const key = $('key').value.trim(); if (!pic) { $('say').textContent = 'Pick a photo first.'; return; } if (!key) { $('say').textContent = 'Paste a Cloud Vision key first.'; $('key').focus(); return; }
  $('say').textContent = 'Asking Cloud Vision.';
  try {
    const r = await fetch('https://vision.googleapis.com/v1/images:annotate', { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ requests: [{ image: { content: pic.toDataURL('image/jpeg', 0.9).split(',')[1] }, features: [{ type: 'OBJECT_LOCALIZATION', maxResults: 60 }] }] }) }), a = await r.json();
    if (!r.ok) throw new Error(a.error?.message ?? `Error ${r.status}`); cloud = fromCloud(a, pic.width, pic.height); boxes(); if (!cloud.length) $('say').textContent += ' Cloud Vision found no people.';
  } catch (e) { $('say').textContent = `Cloud Vision did not answer. ${e.message}`; }
});
new ResizeObserver(chart).observe($('dots')); document.fonts?.ready.then(chart); draw();
{ const img = new Image(); img.src = asset(`photos/${LIST[0].file}`); img.decode().then(() => { const c = $('view'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0); }); $('say').textContent = 'Pick a photo to start the model.'; }
