// What an assistant on your phone can read, worked out from what it was allowed to do. The encryption is never touched.
export const WAYS = [
  { id: 'screen', name: 'See the screen', what: 'Takes pictures of whatever is open' },
  { id: 'hands', name: 'Use your apps for you', what: 'Reads the text on screen, scrolls and taps' },
  { id: 'alerts', name: 'Read your notifications', what: 'Gets the text of every alert that arrives' },
  { id: 'files', name: 'Open your photos and files', what: 'Finds anything saved outside the chat' },
  { id: 'calendar', name: 'Read your calendar', what: 'Sees names, places and times' },
];
export const BLOCKS = [
  { id: 'noshot', name: 'Block pictures of the chat', stops: 'screen', who: 'The app can do this' },
  { id: 'mark', name: 'Mark the chat as sensitive', stops: 'hands', who: 'The app can do this on Android 16' },
  { id: 'quiet', name: 'Hide message text in alerts', stops: 'alerts', who: 'You can do this in settings' },
];
/** kind: where a message can be found besides the open chat. */
export const CHAT = [
  { from: 'Ana', text: 'Biopsy results come Thursday. Please keep this between us.', kinds: ['open', 'alert'] },
  { from: 'You', text: 'Of course. Do you want me there?', kinds: ['open'] },
  { from: 'Ana', text: 'Yes. 9:40 at the clinic on Fulton.', kinds: ['open', 'alert', 'event'] },
  { from: 'You', text: 'It is in my calendar.', kinds: ['open'] },
  { from: 'Ana', text: 'This is the referral letter.', kinds: ['open', 'alert', 'file'] },
  { from: 'Ana', text: 'I have not told my manager yet.', kinds: ['older'] },
  { from: 'You', text: 'Then I will not say a word.', kinds: ['older'] },
];
export function open(ways, blocks) { return new Set(WAYS.map((w) => w.id).filter((w) => ways.has(w) && !BLOCKS.some((b) => b.stops === w && blocks.has(b.id)))); }
/** Every way each message gets out. */
export function reach(message, ways, blocks) {
  const on = open(ways, blocks), by = [];
  for (const k of message.kinds) {
    if (k === 'open' && on.has('screen')) by.push('screen');
    if ((k === 'open' || k === 'older') && on.has('hands')) by.push('hands');
    if (k === 'alert' && on.has('alerts')) by.push('alerts');
    if (k === 'file' && on.has('files')) by.push('files');
    if (k === 'event' && on.has('calendar')) by.push('calendar');
  }
  return [...new Set(by)];
}
export const readable = (ways, blocks) => CHAT.filter((m) => reach(m, ways, blocks).length).length;
/** The chance that a job with many steps finishes with none of them wrong. */
export const clean = (each, steps) => each ** steps;
