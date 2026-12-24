import { defineConfig } from 'vite';
import { resolve } from 'node:path';
export default defineConfig({
  esbuild: { jsx: 'automatic' },
  build: { rollupOptions: { input: { library: resolve('index.html'), family: resolve('family.html') } } }
});
