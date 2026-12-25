import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const projects = JSON.parse(readFileSync('src/content/projects.json', 'utf8')) as { id: string; name: string }[];

// The dock keeps one fixed address, because thirty other repositories point at it.
export default defineConfig({
  plugins: [react()],
  define: { PROJECTS: JSON.stringify(projects.map(({ id, name }) => ({ id, name }))), 'process.env.NODE_ENV': '"production"' },
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    copyPublicDir: false,
    target: 'es2022',
    rollupOptions: { input: { shell: 'src/shell/shell.ts', 'shell-css': 'src/shell/shell.css' }, output: { entryFileNames: '[name].js', chunkFileNames: 'assets/[name]-[hash].js', assetFileNames: (a) => (a.names[0]?.startsWith('shell') ? 'shell.css' : 'assets/[name]-[hash][extname]') }, preserveEntrySignatures: false },
  },
});
