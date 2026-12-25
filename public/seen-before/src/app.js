import { caught, closest, unit, verdict } from './core.js';
import { $, asset, el, load, num, plural } from './kit.js';
const LIST = await load('photos/list.json'), R = await load('data/results.json');
const EDITS = [['As it was', (g, i, w, h) => g.drawImage(i, 0, 0, w, h)], ['Flipped', (g, i, w, h) => { g.translate(w, 0); g.scale(-1, 1); g.drawImage(i, 0, 0, w, h); }], ['Cropped by a quarter', (g, i, w, h) => g.drawImage(i, i.width * 0.125, i.height * 0.125, i.width * 0.75, i.height * 0.75, 0, 0, w, h)], ['Black and white', (g, i, w, h) => { g.drawImage(i, 0, 0, w, h); const d = g.getImageData(0, 0, w, h); for (let k = 0; k < d.data.length; k += 4) { const v = 0.299 * d.data[k] + 0.587 * d.data[k + 1] + 0.114 * d.data[k + 2]; d.data[k] = d.data[k + 1] = d.data[k + 2] = v; } g.putImageData(d, 0, 0); }], ['Turned a little', (g, i, w, h) => { g.translate(w / 2, h / 2); g.rotate(Math.PI / 36); g.scale(1.14, 1.14); g.drawImage(i, -w / 2, -h / 2, w, h); }], ['Screenshot of it', (g, i, w, h) => { g.fillStyle = '#fafafa'; g.fillRect(0, 0, w, h); g.fillStyle = '#283237'; g.fillRect(0, 0, w, h * 0.07); const k = Math.min((w * 0.9) / i.width, (h * 0.7) / i.height); g.drawImage(i, (w - i.width * k) / 2, h * 0.14, i.width * k, i.height * k); }]];
const pic = async (src) => { const i = new Image(); i.src = src; await i.decode(); const k = Math.min(1, 640 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c; };
const shelf = await Promise.all(LIST.map(async (p) => ({ name: p.name, src: asset(`photos/${p.file}`), c: await pic(asset(`photos/${p.file}`)) })));
$('credits').textContent = 'Sample rooms: '; $('credits').append(...LIST.flatMap((p, i) => [i ? ', ' : '', el('a', { href: p.link, text: p.name.toLowerCase() }), ` (${p.license})`]), '.');
let eye, pick = 0, edit = 2, mine = null, busy = 0;
async function start() {
  const { ImageEmbedder } = await import(asset('../set-the-bar/vendor/vision.mjs').startsWith('blob:') ? asset('../set-the-bar/vendor/vision.mjs') : '../../set-the-bar/vendor/vision.mjs');
  return ImageEmbedder.createFromOptions({ wasmLoaderPath: asset('../set-the-bar/vendor/vision_wasm_internal.js'), wasmBinaryPath: asset('../set-the-bar/vendor/vision_wasm_internal.wasm') }, { baseOptions: { modelAssetPath: asset('vendor/photo.tflite') }, l2Normalize: true, quantize: false, runningMode: 'IMAGE' });
}
const read = async (c) => { eye ??= start(); return unit((await eye).embed(c).embeddings[0].floatEmbedding); };
function changed() { const i = mine ?? shelf[pick].c, c = $('mine'), shot = edit === 5; c.width = i.width; c.height = shot ? Math.round(i.width * 1.25) : i.height; const g = c.getContext('2d'); g.save(); EDITS[edit][1](g, i, c.width, c.height); g.restore(); return c; }
const SAY = { same: ['Seen before', 'It matches a photo on file.'], look: ['Ask a person', 'It is close to a photo on file, but not close enough to be sure.'], new: ['Looks new', 'Nothing on file is close.'] };
async function check() {
  const me = ++busy, c = changed(); $('mine').setAttribute('aria-label', `${mine ? 'Your photo' : shelf[pick].name}, ${EDITS[edit][0].toLowerCase()}`);
  [...$('edits').children].forEach((b, i) => b.setAttribute('aria-pressed', i === edit)); [...$('shelf').children].forEach((b, i) => b.setAttribute('aria-pressed', !mine && i === pick));
  if (!eye) $('found').replaceChildren(el('p', { class: 'wait', text: 'Loading Google\'s model. It is about 18 MB the first time.' }));
  try {
    for (const p of shelf) p.v ??= await read(p.c);
    const v = await read(c); if (me !== busy) return; const r = closest(v, shelf), k = verdict(r);
    $('found').dataset.v = k; $('found').replaceChildren(el('h2', { text: SAY[k][0] }), el('p', { text: SAY[k][1] }), el('ol', {}, ...r.all.slice(0, 4).map((p, i) => el('li', {}, el('img', { src: p.src, alt: '', width: 74, height: 54 }), el('div', {}, el('b', { text: p.name }), el('i', { style: `width:${Math.max(2, p.score * 100)}%`, class: i ? '' : 'first' })), el('span', { text: `${Math.round(p.score * 100)}%` })))));
  } catch (e) { if (me === busy) $('found').replaceChildren(el('p', { text: `The model did not start here. ${e.message}` })); }
}
$('edits').append(...EDITS.map(([t], i) => el('button', { type: 'button', class: 'btn', onclick: () => { edit = i; check(); }, text: t })));
const tile = (p, i) => el('button', { type: 'button', 'aria-label': `Use ${p.name.toLowerCase()}`, onclick: () => { mine = null; pick = i; check(); } }, el('img', { src: p.src, alt: '', loading: 'lazy' }));
$('shelf').append(...shelf.map(tile));
$('file').addEventListener('change', async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { mine = await pic(URL.createObjectURL(f)); edit = 0; check(); } catch { $('found').replaceChildren(el('p', { text: 'That file did not open as a photo. Try a JPEG or PNG.' })); } });
$('add').addEventListener('change', async (e) => { const fs = [...e.target.files]; e.target.value = ''; for (const f of fs) { try { const src = URL.createObjectURL(f), p = { name: f.name.replace(/\.\w+$/, '').slice(0, 40), src, c: await pic(src) }; shelf.push(p); $('shelf').append(tile(p, shelf.length - 1)); } catch { /* not a photo */ } } check(); });
const E = Object.entries(R.edits), tries = E.length * R.tried, first = E.reduce((s, [, x]) => s + x.first, 0);
$('testsay').textContent = `I changed ${R.tried} photos in eight ways and looked for each among ${num(R.photos)}. The right photo came first ${num(first)} times out of ${num(tries)}. A single cut-off does much worse, because a screenshot scores lower than a plain copy.`;
function lines() {
  const t = Number($('line').value) / 100; $('lineval').textContent = `${Math.round(t * 100)}%`; $('line').setAttribute('aria-valuetext', `${Math.round(t * 100)} percent`);
  $('lines').replaceChildren(...E.map(([k, x]) => ({ k, p: caught(x.scores, t), f: x.first / R.tried })).sort((a, b) => b.p - a.p).map(({ k, p, f }) => el('div', {}, el('span', { text: k[0].toUpperCase() + k.slice(1) }), el('div', { class: 'track' }, el('i', { style: `width:${Math.max(1, p * 100)}%` })), el('b', { text: `${Math.round(p * 100)}%` }), el('em', { text: `${f === 1 ? 'always' : `${(f * 100).toFixed(1)}%`}` }))), );
  const w = R.unrelated.filter((s) => s >= t).length; $('linesay').textContent = `Bars show the copies this cut-off would catch. The last column shows how often the right photo came first. ${w ? `${plural(w, 'photo')} of ${R.tried} would also be flagged against a different one.` : 'No unrelated photo would be flagged.'}`;
}
$('line').addEventListener('input', lines); lines(); check();
