import { need } from './dom';

// The four panels on the home page. Each one lets a visitor try the method behind the story next to it.
type Child = Node | string;
function el<T extends HTMLElement = HTMLElement>(tag: string, attrs: Record<string, string> = {}, ...kids: Child[]): T {
  const node = document.createElement(tag) as T;
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  node.append(...kids);
  return node;
}
const whole = (n: number) => Math.round(n).toLocaleString('en-US');
const count = (n: number, one: string) => `${whole(n)} ${n === 1 ? one : `${one}s`}`;

interface Dial { id: string; label: string; min: number; max: number; value: number; show: (n: number) => string; step?: number }
/** A labeled slider. Returns the element and a way to read it. */
function slider({ id, label, min, max, value, show, step = 1 }: Dial, changed: () => void): [HTMLElement, () => number] {
  const input = el<HTMLInputElement>('input', { type: 'range', id, min: `${min}`, max: `${max}`, step: `${step}`, value: `${value}` });
  const output = el('output', { for: id }, show(value));
  const read = () => Number(input.value);
  input.addEventListener('input', () => {
    output.textContent = show(read());
    changed();
  });
  return [el('label', { class: 'f', for: id }, el('span', {}, label, output), input), read];
}

function minutesSaved(panel: HTMLElement) {
  const SAVED = 20 - 12;
  const big = el('p', { class: 'big' }), say = el('p', { role: 'status' });
  const draw = () => {
    const hours = (works() * SAVED) / 60;
    big.textContent = count(Math.round(hours), 'hour');
    say.textContent = `saved each month at ${whole(works())} new artworks. That is worth $${whole(hours * pay())} of staff time.`;
  };
  const [volume, works] = slider({ id: 'works', label: 'Artworks added a month', min: 10, max: 600, value: 150, step: 10, show: whole }, () => draw());
  const [cost, pay] = slider({ id: 'pay', label: 'Hourly cost of staff', min: 15, max: 80, value: 30, show: (n) => `$${n}` }, () => draw());
  const pill = (name: string, minutes: number) => el('div', { class: name.toLowerCase(), style: `width:${(minutes / 20) * 100}%` }, name, el('b', {}, `${minutes} min`));
  panel.append(el('h3', {}, 'What eight minutes is worth'), el('div', { class: 'pills' }, pill('Before', 20), pill('After', 12)), el('div', {}, big, say), volume, cost, el('p', { class: 'note' }, 'The 20 and 12 are real. The volume and the pay are yours to set.'));
  draw();
}

function demoGate(panel: HTMLElement) {
  const checks = [
    { name: 'Test setup matches the standard', team: 'Hardware', done: true },
    { name: 'Fit and strap checked on a person', team: 'Hardware', done: true },
    { name: 'Sensor readings match a known reference', team: 'Sensors', done: true },
    { name: 'No gaps or repeats in the recorded data', team: 'Sensors', done: false },
    { name: 'App shows the same reading as the sensor', team: 'Software', done: false },
    { name: 'Last build passed every test step', team: 'Software', done: true },
  ];
  const call = el('div', { role: 'status' });
  const draw = () => {
    const left = checks.filter((c) => !c.done), teams = [...new Set(left.map((c) => c.team))];
    const names = teams.map((t, i) => (i ? t.toLowerCase() : t));
    const who = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
    call.className = left.length ? 'call' : 'call go';
    call.replaceChildren(el('b', {}, left.length ? 'Not ready to demo' : 'Ready to demo'), left.length ? `${count(left.length, 'check')} left, for ${who?.toLowerCase()}.` : 'All three teams tested the same setup.');
  };
  const rows = checks.map((check) => {
    const row = el('button', { type: 'button', 'aria-pressed': `${check.done}` }, el('i', { 'aria-hidden': 'true' }), el('span', {}, `${check.name} `), el('small', {}, check.team));
    row.addEventListener('click', () => {
      check.done = !check.done;
      row.setAttribute('aria-pressed', `${check.done}`);
      draw();
    });
    return row;
  });
  panel.append(el('h3', {}, 'No demo until every check passes'), el('div', { class: 'checks' }, ...rows), call, el('p', { class: 'note' }, "A sample of the method, not the company's own checklist. Select a check to change it."));
  draw();
}

function launchPlan(panel: HTMLElement) {
  const SPARE = 4, REVIEW = 2, MOST = 15;
  const steps: [string, number][] = [['Outline agreed', 5], ['Authors build the modules', 15], ['Medical faculty review', 10], ['Agency review', 5], ['Final fixes', 5]];
  const span = steps.reduce((sum, [, days]) => sum + days, 0) + MOST;
  const big = el('p', { class: 'big' }), say = el('p', { role: 'status' });
  const bars = steps.map(([name]) => ({ name, plan: el('i'), late: el('i', { class: 'late' }) }));
  const place = (bar: HTMLElement, from: number, days: number) => {
    bar.style.left = `${(from / span) * 100}%`;
    bar.style.width = `${(days / span) * 100}%`;
  };
  const draw = () => {
    const late = by(), slip = Math.max(0, late - SPARE);
    let day = 0;
    steps.forEach(([, days], i) => {
      const extra = i === REVIEW ? late : 0;
      place(bars[i].plan, day, days);
      place(bars[i].late, day + days, extra);
      day += days + extra;
    });
    big.textContent = slip ? `${count(slip, 'day')} late` : 'On time';
    if (!late) say.textContent = 'The plan has four spare days.';
    else if (late < SPARE) say.textContent = `The spare days cover it, with ${count(SPARE - late, 'day')} left.`;
    else if (late === SPARE) say.textContent = 'That uses up every spare day.';
    else say.textContent = 'The four spare days are gone. A weekly check-in shows a delay within five working days, while later steps can still move.';
  };
  const [dial, by] = slider({ id: 'late', label: 'Faculty review runs late by', min: 0, max: MOST, value: 7, show: (n) => count(n, 'day') }, () => draw());
  const plan = el('div', { class: 'plan', 'aria-hidden': 'true' }, ...bars.map((b) => el('div', {}, b.name, el('span', { class: 'track' }, b.plan, b.late))));
  panel.append(el('h3', {}, 'Move the review and watch the launch'), el('div', {}, big, say), dial, plan, el('p', { class: 'note' }, 'A sample 40 day plan. Days are working days.'));
  draw();
}

function gapCauses(panel: HTMLElement) {
  const gaps = [
    { tab: 'Filter', figure: '78,687', what: 'artworks a filter by type would drop', looks: 'Four departments with no object type at all.', is: 'Those four never use the field. The other 15 always do. Fix the filter and leave the records alone.' },
    { tab: 'Titles', figure: '28,653', what: 'Asian Art records with no title', looks: 'Artworks nobody named.', is: 'All 44 records I could check have titles in the live system. The export drops them.' },
    { tab: 'Sizes', figure: '31,652', what: 'costume records with no size', looks: 'Measuring left undone.', is: 'In a sample of 25, 17 had measurements the export leaves out.' },
    { tab: 'Names', figure: '80.3%', what: 'of works by a named artist link to a shared ID', looks: 'A good score.', is: 'It runs from 23% to 94% by department. This one is real work still to do.' },
    { tab: 'Dates', figure: '205', what: 'records that end before they begin', looks: 'Too few to matter.', is: 'Most are wrong at the source. It is a short list one person can correct.' },
  ];
  const USED = 15, DEPARTMENTS = 19;
  const big = el('p', { class: 'big' }), what = el('p'), pair = el('div', { class: 'pair', role: 'status' });
  const dots = el('div', { class: 'depts', role: 'img', 'aria-label': '19 departments. 15 use the field and 4 do not.' }, ...Array.from({ length: DEPARTMENTS }, (_, i) => el('i', i < USED ? {} : { class: 'off' })));
  const tabs = gaps.map((gap, i) => {
    const tab = el('button', { type: 'button', class: 'btn' }, gap.tab);
    tab.addEventListener('click', () => pick(i));
    return tab;
  });
  function pick(at: number) {
    const gap = gaps[at];
    tabs.forEach((tab, i) => { tab.setAttribute('aria-pressed', `${i === at}`); });
    big.textContent = gap.figure;
    what.textContent = gap.what;
    dots.hidden = at !== 0;
    pair.replaceChildren(el('div', {}, el('b', {}, 'It looks like'), gap.looks), el('div', {}, el('b', {}, 'It is'), gap.is));
  }
  panel.append(el('h3', {}, 'What each gap turned out to be'), el('div', { class: 'tabs', role: 'group', 'aria-label': 'Findings' }, ...tabs), el('div', {}, big, what), dots, pair, el('p', { class: 'note' }, 'Counts from the public file I audited.'));
  pick(0);
}

minutesSaved(need('#p-records'));
demoGate(need('#p-headgear'));
launchPlan(need('#p-courses'));
gapCauses(need('#p-audit'));
