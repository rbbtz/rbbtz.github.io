// The browser needs the shape of a project but not the validator, so this file imports the type alone.
export type { Project } from './project';
export const FIELDS = { lead: 'Leadership', dev: 'Software', ai: 'AI', money: 'Fintech', health: 'Health', product: 'Product', art: 'Design', place: 'City' } as const;
export const GROUNDS = ['ink', 'green', 'coral', 'blue', 'pale'] as const;
// These live in this repository, under public. The rest have their own.
const HERE = ['real-date', 'sign-off', 'what-moved', 'stop-list', 'set-the-bar', 'seen-before', 'plain-text', 'still-standing', 'color-trade'];
export const urlOf = (id: string) => `https://rbbtz.github.io/${id}/`;
export const codeOf = (id: string) => HERE.includes(id) ? `https://github.com/rbbtz/rbbtz.github.io/tree/main/public/${id}` : `https://github.com/rbbtz/${id}`;
