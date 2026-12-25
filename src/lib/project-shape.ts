// The browser needs the shape of a project but not the validator, so this file imports the type alone.
export type { Project } from './project';
export const FIELDS = { dev: 'Software', ai: 'AI', money: 'Fintech', health: 'Health', product: 'Product', art: 'Design', place: 'City' } as const;
export const GROUNDS = ['ink', 'green', 'coral', 'blue', 'pale'] as const;
export const urlOf = (id: string) => `https://rbbtz.github.io/${id}/`;
export const codeOf = (id: string) => `https://github.com/rbbtz/${id}`;
