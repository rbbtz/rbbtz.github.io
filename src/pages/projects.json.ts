import projects from '../content/projects.json';
/** The search box and the notes on every project page read this. */
export const GET = () => new Response(JSON.stringify(projects));
