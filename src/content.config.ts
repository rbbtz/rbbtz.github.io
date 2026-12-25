import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { projectSchema } from './lib/project';

// Every project is one record. The build stops if a field is missing or a color is not in the set.
export const collections = { projects: defineCollection({ loader: file('src/content/projects.json'), schema: projectSchema }) };
