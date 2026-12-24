import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

const src = fileURLToPath(new URL('./src/', import.meta.url));

// one entry per visual; dist/<visual>/index.html is served at /geoplatform-hub/<visual>/
export default defineConfig({
  base: '/geoplatform-hub/',
  root: src,
  publicDir: fileURLToPath(new URL('./public/', import.meta.url)),
  // root is src/, so the plugin would not find svelte.config.js on its own
  plugins: [svelte({ configFile: fileURLToPath(new URL('./svelte.config.js', import.meta.url)) })],
  build: {
    outDir: fileURLToPath(new URL('./dist/', import.meta.url)),
    emptyOutDir: true,
    rolldownOptions: {
      input: {
        'theme-explorer': `${src}theme-explorer/index.html`,
      },
    },
  },
});
