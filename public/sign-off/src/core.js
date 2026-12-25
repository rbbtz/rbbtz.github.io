// Eight safeguards, taken from the minimum practices in OMB memorandum M-25-21.
export const GUARDS = [
  { id: 'test', name: 'Tested first', ask: 'Was it tested on real cases before people relied on it?', fix: 'test it on real cases' },
  { id: 'assess', name: 'Harm assessed', ask: 'Has someone written down who could be hurt, and how?', fix: 'write down who it could hurt' },
  { id: 'review', name: 'Independent review', ask: 'Did someone outside the team review it?', fix: 'get a review from outside the team' },
  { id: 'watch', name: 'Watched', ask: 'Is anyone watching it after launch?', fix: 'name who watches it after launch' },
  { id: 'train', name: 'Staff trained', ask: 'Were the people who use it trained?', fix: 'train the people who use it' },
  { id: 'stop', name: 'Can be stopped', ask: 'Can a person step in before it does harm?', fix: 'let a person step in' },
  { id: 'appeal', name: 'Can be appealed', ask: 'Can someone it affects challenge the result?', fix: 'give people a way to challenge it' },
  { id: 'listen', name: 'Public asked', ask: 'Were the people it affects asked about it?', fix: 'ask the people it affects' },
];
export const SAY = { y: 'In place', n: 'Not needed', '~': 'Still working on it', '?': 'Left blank' };
export function state(marks) {
  if (/^[yn]+$/.test(marks)) return 'ready';
  if (/^\?+$/.test(marks)) return 'blank';
  return 'open';
}
/** A decision, not a score. Three gaps stop a launch by themselves. */
export function decide({ high, live, marks }) {
  const gaps = GUARDS.filter((_, i) => !'yn'.includes(marks[i])), hard = gaps.filter((g) => ['test', 'watch', 'stop'].includes(g.id));
  if (!high) return { call: 'go', title: 'No sign off needed', gaps: [], why: 'It does not decide anything important about a person, so the usual review is enough.' };
  if (!gaps.length) return { call: 'go', title: live ? 'Keep it running' : 'Ready to launch', gaps, why: 'Every safeguard is in place or does not apply.' };
  if (hard.length) return { call: 'stop', title: live ? 'Pause it' : 'Do not launch yet', gaps, why: `${hard.length === 1 ? 'One gap' : `${hard.length} gaps`} could let harm happen with nobody there to see or stop it.` };
  return { call: 'wait', title: live ? 'Keep it running, with a deadline' : 'Launch with a deadline', gaps, why: 'It is tested, watched and can be stopped. The rest needs an owner and a date.' };
}
const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
export function brief(name, d) {
  return `${name || 'This AI use'}: ${d.title.toLowerCase()}. ${d.why}${d.gaps.length ? ` To close: ${list(d.gaps.map((g) => g.fix))}.` : ''}`;
}
