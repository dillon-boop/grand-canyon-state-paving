import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
export default defineConfig({
  root: path.resolve(root, 'handoff'),
  publicDir: false,
  plugins: [
    { name: 'portable-quote-api', enforce: 'pre', resolveId(id, importer) {
      if (id === '@/lib/trpc' && importer?.endsWith('/components/QuoteForm.tsx')) return path.resolve(root, 'handoff/src/quoteApi.ts');
    } },
    react(), tailwindcss(),
  ],
  resolve: { alias: [ { find: '@/components/QuoteForm', replacement: path.resolve(root, 'handoff/src/QuoteForm.tsx') }, { find: '@', replacement: path.resolve(root, 'client/src') }, { find: '@shared', replacement: path.resolve(root, 'shared') } ] },
  base: '/',
  build: { outDir: path.resolve(root, 'handoff/build'), emptyOutDir: true },
});
