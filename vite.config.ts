import { defineConfig } from 'vite';

// base relativa: el build funciona en cualquier subruta (intranet, demo, Vercel…).
// Si se despliega en una ruta fija, se puede cambiar por '/adviento/'.
export default defineConfig({
  base: './',
  server: { port: 5174 },
  build: { outDir: 'dist', emptyOutDir: true },
});
