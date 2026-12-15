import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// Baut das Oberflächenpaket des Docker-Plugins als eine einzige Datei (ES-Modul, Styles im Element).
// Ergebnis: packaging/plugins/docker/ui/index.js. Der Kern liefert sie unter /plugins/docker/ui/index.js aus.
export default defineConfig({
  plugins: [svelte({ compilerOptions: { customElement: true, css: 'injected' } })],
  build: {
    outDir: '../packaging/plugins/docker/ui',
    emptyOutDir: true,
    target: 'es2022',
    minify: true,
    cssCodeSplit: false,
    lib: { entry: 'plugins/docker/main.ts', formats: ['es'], fileName: () => 'index.js' },
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
