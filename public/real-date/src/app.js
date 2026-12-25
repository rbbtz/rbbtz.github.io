import { days, judge, kept, plus, readOwn } from './core.js';
import { $, day, load, num, plural } from './kit.js';
const H = await load('data/history.json');
const CITY = H.rows.map(([agency, name, stage, lead, done, dur, seen]) => ({ agency, name, stage, lead, done, dur, seen }));
const due = CITY.map((r) => ({ r, k: kept(r), late: (r.dur - r.lead) / 365 })).filter((x) => x.k !== null), good = due.filter((x) => x.k).length;
$('headline').textContent = `${Math.round((good / due.length) * 100)}% of these dates held`;
let rows = CITY, own = false;
// Each dot is one project, placed by how late it was.
const LO = -2, HI = 6, INK = '#253122';
function field() {
  const box = $('field'), w = box.clientWidth, h = Math.max(230, Math.min(420, innerHeight * 0.42)), c = document.createElement('canvas'), k = Math.min(2, devicePixelRatio || 1);
  c.width = w * k; c.height = h * k; c.style.cssText = `width:${w}px;height:${h}px;display:block`;
  const g = c.getContext('2d'); g.scale(k, k);
  const n = Math.max(16, Math.min(48, Math.floor(w / 26))), size = w / n, bins = Array.from({ length: n }, () => []);
  for (const x of due) bins[Math.max(0, Math.min(n - 1, Math.floor(((x.late - LO) / (HI - LO)) * n)))].push(x);
  const tall = Math.max(...bins.map((b) => b.length)), per = Math.max(1, Math.ceil(Math.sqrt((tall * (size - 3)) / (h - 60)))), d = (size - 3) / per, step = d;
  bins.forEach((b, i) => { b.sort((a, z) => a.k - z.k || a.r.done - z.r.done).reverse().forEach((x, j) => {
    const px = i * size + 1.5 + (j % per + 0.5) * d, py = h - 40 - (Math.floor(j / per) + 0.5) * step, r = Math.max(1, Math.min(d, step) / 2 - 0.4);
    g.beginPath(); g.arc(px, py, r, 0, 7);
    if (x.k) { g.fillStyle = INK; g.fill(); } else if (x.r.done) { g.fillStyle = '#fff'; g.fill(); } else { g.lineWidth = Math.max(0.9, r * 0.45); g.strokeStyle = INK; g.arc(px, py, Math.max(0.6, r - g.lineWidth / 2), 0, 7); g.beginPath(); g.arc(px, py, Math.max(0.6, r - g.lineWidth / 2), 0, 7); g.stroke(); }
  }); });
  const zero = ((0 - LO) / (HI - LO)) * w; g.fillStyle = INK; g.fillRect(zero - 1.5, 0, 3, h - 34); g.font = `600 ${w < 500 ? 14 : 16}px "Google Sans Flex", system-ui`;
  g.textAlign = 'center'; g.fillText('The date', zero, h - 12);
  for (const y of w < 500 ? [2, 4] : [1, 2, 3, 4, 5]) g.fillText(w < 500 ? `+${y} years` : `${y} year${y > 1 ? 's' : ''} late`, ((y - LO) / (HI - LO)) * w, h - 12);
  box.replaceChildren(c);
  box.setAttribute('aria-label', `${due.length} projects by how late they were. ${good} were on time or within 30 days. ${due.filter((x) => !x.k && x.r.done).length} finished late. ${due.filter((x) => !x.k && !x.r.done).length} are late and still not finished.`);
}
let was = 0;
new ResizeObserver(() => { if (innerWidth !== was) { was = innerWidth; field(); } }).observe($('field'));
document.fonts?.ready.then(field);

const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
$('start').value = today; $('due').value = plus(today, 180);
function answer() {
  const a = $('start').value, b = $('due').value, box = $('answer');
  if (!a || !b || days(a, b) < 14) { box.innerHTML = ''; const p = document.createElement('p'); p.className = 'big'; p.textContent = 'Pick a date at least two weeks after the start.'; box.append(p); return; }
  const j = judge(rows, a, b, own ? null : Number($('stage').value)), pct = Math.round(j.onTime * 100), who = own ? 'your finished and open work' : 'projects like it';
  const out = [`<p class="big"><b>${pct}%</b> of ${who} finish by the date they promised</p>`];
  out.push(j.half ? `<p class="plan">An even chance by <b>${day(j.half)}</b></p>` : '<p class="plan">Fewer than half have finished, so there is no honest date to give yet.</p>');
  if (j.half) out.push(j.most ? `<p class="plan">Four in five by <b>${day(j.most)}</b></p>` : '<p class="plan">A safer date is not in the record. Too few have got that far.</p>');
  const W = 600, max = Math.min(6, Math.max(2.5, (j.curve.at(-1)?.x ?? 2))), X = (x) => (Math.min(x, max) / max) * W, Y = (p) => 150 - p * 140;
  let path = `M0 ${Y(0)}`, prev = 0;
  for (const c of j.curve) { if (c.x > max) break; path += ` H${X(c.x).toFixed(1)} V${Y(c.p).toFixed(1)}`; prev = c.p; }
  path += ` H${W}`;
  out.push(`<svg viewBox="0 0 ${W} 190" role="img" aria-label="Share finished as time passes. ${pct}% by the promised date and ${Math.round(prev * 100)}% by ${max.toFixed(1)} times the planned length."><path d="${path} V150 H0Z" fill="#a5c8d1"/><path d="${path}" fill="none" stroke="#253122" stroke-width="4" stroke-linejoin="round"/><path d="M${X(1)} 6V156" stroke="#a63a22" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 9"/><text x="${X(1) + 8}" y="24" text-anchor="start" font-size="19" font-weight="600">Promised</text><text x="${X(2)}" y="180" text-anchor="middle" font-size="19" font-weight="600">Twice as long</text><text x="0" y="180" font-size="19" font-weight="600">Start</text></svg>`);
  out.push(`<p class="note">Based on ${plural(j.like, own ? 'line' : 'project')}. Your plan is ${num(j.lead)} days. A date counts as kept if the work finished within 30 days of it.</p>`);
  box.innerHTML = out.join('');
}
$('form').addEventListener('input', answer); $('form').addEventListener('submit', (e) => e.preventDefault());
const SAMPLE = 'name, start, promised, finished\nCheckout redesign, 2025-01-13, 2025-03-31, 2025-05-02\nLogin change, 2025-02-03, 2025-02-28, 2025-03-04\nReport export, 2025-03-10, 2025-04-30, 2025-08-15\nNew pricing page, 2025-04-07, 2025-05-16, 2025-05-15\nPhone app 3.0, 2025-04-14, 2025-09-01, 2026-01-20\nHelp center move, 2025-06-02, 2025-07-31, 2025-10-10\nSearch upgrade, 2025-07-07, 2025-09-30, 2025-12-12\nBilling switch, 2025-08-04, 2025-12-01, 2026-05-29\nEmail templates, 2025-09-08, 2025-10-10, 2025-10-24\nAdmin roles, 2025-10-06, 2025-12-19, 2026-03-06\nData warehouse, 2025-11-03, 2026-03-31, \nPartner portal, 2026-01-12, 2026-04-30, 2026-08-21\nAudit log, 2026-02-02, 2026-03-20, 2026-04-17\nOffline mode, 2026-03-02, 2026-06-30, \nInvoice emails, 2026-04-06, 2026-05-08, 2026-05-20\nTwo-step login, 2026-04-20, 2026-06-12, 2026-07-31\nTeam settings, 2026-05-11, 2026-07-03, 2026-08-28\nCSV import, 2026-06-01, 2026-07-10, 2026-08-04\nUsage alerts, 2026-07-06, 2026-08-21, 2026-10-02\nNew sign-up, 2026-08-03, 2026-09-25, 2026-11-13';
function read() {
  const t = $('own').value.trim();
  if (!t) { rows = CITY; own = false; $('ownsay').textContent = 'Nothing leaves this browser.'; } else {
    const o = readOwn(t, today), bad = o.bad.length ? ` I could not read line ${o.bad.join(', ')}. Dates look like 2026-03-30.` : '';
    if (o.rows.length < 8) { rows = CITY; own = false; $('ownsay').textContent = `${plural(o.rows.length, 'line')} read. It takes at least 8 to say anything useful, so this still uses the city.${bad}`; } else { rows = o.rows; own = true; $('ownsay').textContent = `Now judging by your ${o.rows.length} lines.${o.rows.length < 30 ? ' With so few, treat the dates as rough.' : ''}${bad}`; }
  }
  $('city').hidden = !own; $('stage').disabled = own; answer();
}
$('own').addEventListener('input', read); $('sample').addEventListener('click', () => { $('own').value = SAMPLE; read(); }); $('city').addEventListener('click', () => { $('own').value = ''; read(); });
answer();
