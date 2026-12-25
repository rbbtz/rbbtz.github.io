import { getViteConfig } from 'astro/config';
export default getViteConfig({ test: { include: ['test/**/*.test.ts'] } } as Parameters<typeof getViteConfig>[0]);
