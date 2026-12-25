import { z } from 'astro/zod';

import { FIELDS, GROUNDS } from './project-shape';

export { codeOf, FIELDS, GROUNDS, urlOf } from './project-shape';

export const projectSchema = z.object({
  id: z.string().regex(/^[a-z-]+$/),
  name: z.string(),
  ground: z.enum(GROUNDS),
  fields: z.array(z.enum(Object.keys(FIELDS) as [keyof typeof FIELDS, ...(keyof typeof FIELDS)[]])).min(1),
  question: z.string().max(60),
  answer: z.string().max(130),
  glyph: z.string(),
  notes: z.object({ problem: z.string(), choice: z.string(), limit: z.string(), measure: z.string(), stack: z.string() }),
  tools: z.array(z.object({ name: z.string(), href: z.string() })).optional(),
});
export type Project = z.infer<typeof projectSchema>;
