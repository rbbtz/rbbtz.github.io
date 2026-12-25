import { defineConfig } from 'astro/config';
export default defineConfig({ site: 'https://rbbtz.github.io', build: { assets: 'assets', inlineStylesheets: 'never' }, devToolbar: { enabled: false } });
