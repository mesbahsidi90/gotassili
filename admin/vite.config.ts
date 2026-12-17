import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const appSrc = fileURLToPath(new URL('../src', import.meta.url));

/** The app's content file loads its images with require(); the dashboard only needs the text. */
const stripImages: Plugin = {
  name: 'strip-app-images',
  transform(code, id) {
    if (id.replace(/\\/g, '/').endsWith('/src/data/sites.ts')) return code.replace(/require\([^)]*\)/g, '0');
  },
};

export default defineConfig({
  base: '/admin/',
  plugins: [react(), stripImages],
  resolve: { alias: { '@': appSrc } },
  // firebase auth + firestore make one ~250 kB (gzip) bundle: fine for an admin tool
  build: { outDir: '../hosting/admin', emptyOutDir: true, chunkSizeWarningLimit: 1000 },
  server: { port: 5174 },
});
